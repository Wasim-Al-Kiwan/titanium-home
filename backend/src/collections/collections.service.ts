import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LanguagesService } from '../languages/languages.service';
import {
  CreateCollectionDto,
  UpdateCollectionDto,
  ReorderCategoriesDto,
  DeleteCategoryDto,
} from './dto/collection.dto';
import { mapTranslation, slugify, buildAlternateSlugs } from '../common/translation.util';
import { AdminMessages } from '../common/admin-messages';

@Injectable()
export class CollectionsService {
  constructor(
    private prisma: PrismaService,
    private languages: LanguagesService,
  ) {}

  async findAll(lang: string, publishedOnly = true, featuredOnly = false) {
    await this.languages.validateLanguageCode(lang);

    const collections = await this.prisma.collection.findMany({
      where: {
        ...(publishedOnly ? { isPublished: true, isActive: true } : {}),
        ...(featuredOnly ? { isFeatured: true } : {}),
      },
      include: {
        translations: true,
        items: { where: publishedOnly ? { isPublished: true } : undefined },
      },
      orderBy: { sortOrder: 'asc' },
    });

    return collections.map((c) => this.localizeCollection(c, lang));
  }

  async findBySlug(slug: string, lang: string) {
    await this.languages.validateLanguageCode(lang);

    const translation = await this.prisma.collectionTranslation.findFirst({
      where: { slug, languageCode: lang },
      include: {
        collection: {
          include: {
            translations: true,
            items: {
              where: { isPublished: true },
              include: {
                translations: true,
                media: { orderBy: { sortOrder: 'asc' } },
              },
              orderBy: { sortOrder: 'asc' },
            },
          },
        },
      },
    });

    if (!translation) {
      throw new NotFoundException('Collection not found');
    }

    const collection = translation.collection;
    if (!collection.isPublished || !collection.isActive) {
      throw new NotFoundException('Collection not found');
    }

    return {
      ...this.localizeCollection(collection, lang),
      alternateSlugs: buildAlternateSlugs(collection.translations),
      items: collection.items.map((item) => this.localizeItem(item, lang)),
    };
  }

  async findOne(id: string) {
    const collection = await this.prisma.collection.findUnique({
      where: { id },
      include: {
        translations: true,
        items: { include: { translations: true } },
        _count: { select: { items: true } },
      },
    });
    if (!collection) {
      throw new NotFoundException(AdminMessages.CATEGORY_NOT_FOUND);
    }
    return collection;
  }

  async findAllAdminList(params?: {
    search?: string;
    status?: 'all' | 'active' | 'inactive';
    sort?: 'order' | 'name' | 'items';
  }) {
    const collections = await this.prisma.collection.findMany({
      include: {
        translations: true,
        _count: { select: { items: true } },
      },
      orderBy: { sortOrder: 'asc' },
    });

    let result = collections.map((c) => this.toAdminCategory(c));

    if (params?.search) {
      const q = params.search.toLowerCase();
      result = result.filter(
        (c) =>
          c.nameAr.toLowerCase().includes(q) ||
          c.nameEn.toLowerCase().includes(q),
      );
    }

    if (params?.status === 'active') {
      result = result.filter((c) => c.isActive);
    } else if (params?.status === 'inactive') {
      result = result.filter((c) => !c.isActive);
    }

    if (params?.sort === 'name') {
      result.sort((a, b) => a.nameAr.localeCompare(b.nameAr, 'ar'));
    } else if (params?.sort === 'items') {
      result.sort((a, b) => b.itemCount - a.itemCount);
    }

    return result;
  }

  async create(dto: CreateCollectionDto) {
    this.validateBilingualTranslations(dto.translations);

    for (const t of dto.translations) {
      await this.languages.validateLanguageCode(t.languageCode);
    }

    const maxOrder = await this.prisma.collection.aggregate({
      _max: { sortOrder: true },
    });

    const collection = await this.prisma.collection.create({
      data: {
        coverImage: dto.coverImage,
        sortOrder: dto.sortOrder ?? (maxOrder._max.sortOrder ?? 0) + 1,
        isPublished: dto.isPublished ?? false,
        isActive: dto.isActive ?? true,
        isFeatured: dto.isFeatured ?? false,
        translations: {
          create: dto.translations.map((t) => ({
            languageCode: t.languageCode,
            title: t.title,
            slug: t.slug ?? slugify(t.title),
            description: t.description,
            shortDescription: t.shortDescription,
            metaTitle: t.metaTitle,
            metaDescription: t.metaDescription,
          })),
        },
      },
      include: { translations: true, _count: { select: { items: true } } },
    });

    return {
      message: AdminMessages.CATEGORY_CREATED,
      category: this.toAdminCategory(collection),
    };
  }

  async update(id: string, dto: UpdateCollectionDto) {
    await this.findOne(id);

    if (dto.translations) {
      this.validateBilingualTranslations(dto.translations);
      for (const t of dto.translations) {
        await this.languages.validateLanguageCode(t.languageCode);
      }
      await this.prisma.collectionTranslation.deleteMany({
        where: { collectionId: id },
      });
    }

    const collection = await this.prisma.collection.update({
      where: { id },
      data: {
        coverImage: dto.coverImage,
        sortOrder: dto.sortOrder,
        isPublished: dto.isPublished,
        isActive: dto.isActive,
        isFeatured: dto.isFeatured,
        translations: dto.translations
          ? {
              create: dto.translations.map((t) => ({
                languageCode: t.languageCode,
                title: t.title,
                slug: t.slug ?? slugify(t.title),
                description: t.description,
                shortDescription: t.shortDescription,
                metaTitle: t.metaTitle,
                metaDescription: t.metaDescription,
              })),
            }
          : undefined,
      },
      include: { translations: true, _count: { select: { items: true } } },
    });

    return {
      message: AdminMessages.CATEGORY_UPDATED,
      category: this.toAdminCategory(collection),
    };
  }

  async toggleActive(id: string, isActive: boolean) {
    await this.findOne(id);
    const collection = await this.prisma.collection.update({
      where: { id },
      data: { isActive },
      include: { translations: true, _count: { select: { items: true } } },
    });
    return {
      message: AdminMessages.CATEGORY_UPDATED,
      category: this.toAdminCategory(collection),
    };
  }

  async toggleFeatured(id: string, isFeatured: boolean) {
    await this.findOne(id);
    const collection = await this.prisma.collection.update({
      where: { id },
      data: { isFeatured },
      include: { translations: true, _count: { select: { items: true } } },
    });
    return {
      message: AdminMessages.CATEGORY_UPDATED,
      category: this.toAdminCategory(collection),
    };
  }

  async reorder(dto: ReorderCategoriesDto) {
    await this.prisma.$transaction(
      dto.orderedIds.map((id, index) =>
        this.prisma.collection.update({
          where: { id },
          data: { sortOrder: index },
        }),
      ),
    );
    return { message: AdminMessages.CATEGORY_REORDERED };
  }

  async remove(id: string, dto: DeleteCategoryDto = {}) {
    const collection = await this.prisma.collection.findUnique({
      where: { id },
      include: { _count: { select: { items: true } } },
    });

    if (!collection) {
      throw new NotFoundException(AdminMessages.CATEGORY_NOT_FOUND);
    }

    const itemCount = collection._count.items;

    if (itemCount > 0) {
      if (!dto.moveToCategoryId) {
        throw new BadRequestException({
          message: AdminMessages.CATEGORY_HAS_ITEMS,
          itemCount,
          requiresMove: true,
        });
      }

      if (dto.moveToCategoryId === id) {
        throw new BadRequestException(AdminMessages.MOVE_TARGET_INVALID);
      }

      const target = await this.prisma.collection.findUnique({
        where: { id: dto.moveToCategoryId },
      });

      if (!target) {
        throw new BadRequestException(AdminMessages.MOVE_TARGET_INVALID);
      }

      await this.prisma.$transaction([
        this.prisma.furnitureItem.updateMany({
          where: { collectionId: id },
          data: { collectionId: dto.moveToCategoryId },
        }),
        this.prisma.collection.delete({ where: { id } }),
      ]);
    } else {
      await this.prisma.collection.delete({ where: { id } });
    }

    return { message: AdminMessages.CATEGORY_DELETED };
  }

  private validateBilingualTranslations(
    translations: Array<{ languageCode: string; title: string }>,
  ) {
    const ar = translations.find((t) => t.languageCode === 'ar');
    const en = translations.find((t) => t.languageCode === 'en');

    if (!ar?.title?.trim() || !en?.title?.trim()) {
      throw new BadRequestException(AdminMessages.TRANSLATIONS_REQUIRED);
    }
  }

  private toAdminCategory(collection: {
    id: string;
    coverImage: string | null;
    sortOrder: number;
    isPublished: boolean;
    isActive: boolean;
    isFeatured: boolean;
    translations: Array<{
      languageCode: string;
      title: string;
      slug: string;
      description: string | null;
      shortDescription: string | null;
    }>;
    _count?: { items: number };
  }) {
    const ar = mapTranslation(collection.translations, 'ar');
    const en = mapTranslation(collection.translations, 'en');
    return {
      id: collection.id,
      coverImage: collection.coverImage,
      sortOrder: collection.sortOrder,
      isPublished: collection.isPublished,
      isActive: collection.isActive,
      isFeatured: collection.isFeatured,
      nameAr: ar?.title ?? '',
      nameEn: en?.title ?? '',
      descAr: ar?.description ?? '',
      descEn: en?.description ?? '',
      slugAr: ar?.slug ?? '',
      slugEn: en?.slug ?? '',
      itemCount: collection._count?.items ?? 0,
      translations: collection.translations,
    };
  }

  private localizeCollection(
    collection: {
      id: string;
      coverImage: string | null;
      sortOrder: number;
      isPublished: boolean;
      isActive?: boolean;
      translations: Array<{
        languageCode: string;
        title: string;
        slug: string;
        description: string | null;
        shortDescription: string | null;
        metaTitle: string | null;
        metaDescription: string | null;
      }>;
      items?: unknown[];
    },
    lang: string,
  ) {
    const t = mapTranslation(collection.translations, lang)!;
    return {
      id: collection.id,
      coverImage: collection.coverImage,
      sortOrder: collection.sortOrder,
      title: t.title,
      slug: t.slug,
      description: t.description,
      shortDescription: t.shortDescription,
      metaTitle: t.metaTitle,
      metaDescription: t.metaDescription,
      itemCount: collection.items?.length ?? 0,
    };
  }

  private localizeItem(
    item: {
      id: string;
      coverImage: string | null;
      gallery: string[];
      sortOrder: number;
      translations: Array<{
        languageCode: string;
        title: string;
        slug: string;
        description: string | null;
        story: string | null;
      }>;
      media?: Array<{
        id: string;
        url: string;
        type: string;
        sortOrder: number;
        isPrimary: boolean;
      }>;
    },
    lang: string,
  ) {
    const t = mapTranslation(item.translations, lang)!;
    const media = (item.media ?? []).map((m) => ({
      id: m.id,
      url: m.url,
      type: m.type,
      sortOrder: m.sortOrder,
      isPrimary: m.isPrimary,
    }));
    const primaryMedia = media.find((m) => m.isPrimary) ?? media[0] ?? null;

    return {
      id: item.id,
      coverImage: primaryMedia?.url ?? item.coverImage,
      gallery: media.length ? media.map((m) => m.url) : item.gallery,
      media,
      primaryMedia,
      sortOrder: item.sortOrder,
      title: t.title,
      slug: t.slug,
      description: t.description,
      story: t.story,
    };
  }
}
