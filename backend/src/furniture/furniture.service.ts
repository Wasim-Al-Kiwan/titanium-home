import { Injectable, NotFoundException } from '@nestjs/common';
import { MediaAssetType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { LanguagesService } from '../languages/languages.service';
import { CreateFurnitureDto, UpdateFurnitureDto } from './dto/furniture.dto';
import { mapTranslation, slugify, buildAlternateSlugs } from '../common/translation.util';
import { normalizeMediaList, primaryMediaUrl } from '../common/media.util';

const furnitureInclude = {
  translations: true,
  collection: { include: { translations: true } },
  media: { orderBy: { sortOrder: 'asc' as const } },
};

@Injectable()
export class FurnitureService {
  constructor(
    private prisma: PrismaService,
    private languages: LanguagesService,
  ) {}

  async findAll(lang: string, publishedOnly = true) {
    await this.languages.validateLanguageCode(lang);
    const items = await this.prisma.furnitureItem.findMany({
      where: publishedOnly ? { isPublished: true } : undefined,
      include: furnitureInclude,
      orderBy: { sortOrder: 'asc' },
    });
    return items.map((item) => this.localize(item, lang));
  }

  async findBySlug(slug: string, lang: string) {
    await this.languages.validateLanguageCode(lang);
    const translation = await this.prisma.furnitureItemTranslation.findFirst({
      where: { slug, languageCode: lang },
      include: {
        furnitureItem: { include: furnitureInclude },
      },
    });
    if (!translation || !translation.furnitureItem.isPublished) {
      throw new NotFoundException('Furniture item not found');
    }
    return this.localize(translation.furnitureItem, lang, true);
  }

  async findOne(id: string) {
    const item = await this.prisma.furnitureItem.findUnique({
      where: { id },
      include: furnitureInclude,
    });
    if (!item) throw new NotFoundException('Furniture item not found');
    return item;
  }

  async create(dto: CreateFurnitureDto) {
    for (const t of dto.translations) {
      await this.languages.validateLanguageCode(t.languageCode);
    }
    const media = normalizeMediaList(dto.media);
    const coverImage = primaryMediaUrl(media) ?? dto.coverImage;
    const gallery = media.filter((m) => !m.isPrimary).map((m) => m.url);

    return this.prisma.furnitureItem.create({
      data: {
        collectionId: dto.collectionId,
        coverImage,
        gallery,
        sortOrder: dto.sortOrder ?? 0,
        isPublished: dto.isPublished ?? false,
        translations: {
          create: dto.translations.map((t) => ({
            languageCode: t.languageCode,
            title: t.title,
            slug: t.slug ?? slugify(t.title),
            description: t.description,
            story: t.story,
            metaTitle: t.metaTitle,
            metaDescription: t.metaDescription,
          })),
        },
        media: media.length
          ? {
              create: media.map((m, i) => ({
                url: m.url,
                type: m.type ?? MediaAssetType.IMAGE,
                sortOrder: m.sortOrder ?? i,
                isPrimary: m.isPrimary ?? false,
              })),
            }
          : undefined,
      },
      include: furnitureInclude,
    });
  }

  async update(id: string, dto: UpdateFurnitureDto) {
    await this.findOne(id);
    if (dto.translations) {
      for (const t of dto.translations) {
        await this.languages.validateLanguageCode(t.languageCode);
      }
      await this.prisma.furnitureItemTranslation.deleteMany({
        where: { furnitureItemId: id },
      });
    }

    const media = dto.media ? normalizeMediaList(dto.media) : undefined;
    const coverImage =
      media !== undefined
        ? primaryMediaUrl(media)
        : dto.coverImage;
    const gallery =
      media !== undefined
        ? media.filter((m) => !m.isPrimary).map((m) => m.url)
        : dto.gallery;

    if (dto.media) {
      await this.prisma.furnitureMedia.deleteMany({ where: { furnitureItemId: id } });
    }

    return this.prisma.furnitureItem.update({
      where: { id },
      data: {
        collectionId: dto.collectionId,
        coverImage,
        gallery,
        sortOrder: dto.sortOrder,
        isPublished: dto.isPublished,
        translations: dto.translations
          ? {
              create: dto.translations.map((t) => ({
                languageCode: t.languageCode,
                title: t.title,
                slug: t.slug ?? slugify(t.title),
                description: t.description,
                story: t.story,
                metaTitle: t.metaTitle,
                metaDescription: t.metaDescription,
              })),
            }
          : undefined,
        media: media?.length
          ? {
              create: media.map((m, i) => ({
                url: m.url,
                type: m.type ?? MediaAssetType.IMAGE,
                sortOrder: m.sortOrder ?? i,
                isPrimary: m.isPrimary ?? false,
              })),
            }
          : undefined,
      },
      include: furnitureInclude,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.furnitureItem.delete({ where: { id } });
  }

  private mapMedia(media: Array<{
    id: string;
    url: string;
    type: MediaAssetType;
    sortOrder: number;
    isPrimary: boolean;
  }>) {
    return media.map((m) => ({
      id: m.id,
      url: m.url,
      type: m.type,
      sortOrder: m.sortOrder,
      isPrimary: m.isPrimary,
    }));
  }

  private localize(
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
        metaTitle: string | null;
        metaDescription: string | null;
      }>;
      media?: Array<{
        id: string;
        url: string;
        type: MediaAssetType;
        sortOrder: number;
        isPrimary: boolean;
      }>;
      collection?: {
        id: string;
        translations: Array<{ languageCode: string; title: string; slug: string }>;
      };
    },
    lang: string,
    detailed = false,
  ) {
    const t = mapTranslation(item.translations, lang)!;
    const media = this.mapMedia(item.media ?? []);
    const primaryMedia = media.find((m) => m.isPrimary) ?? media[0] ?? null;

    const result: Record<string, unknown> = {
      id: item.id,
      coverImage: primaryMedia?.url ?? item.coverImage,
      gallery: media.length ? media.map((m) => m.url) : item.gallery,
      media,
      primaryMedia,
      sortOrder: item.sortOrder,
      title: t.title,
      slug: t.slug,
      description: t.description,
    };
    if (detailed) {
      result.story = t.story;
      result.metaTitle = t.metaTitle;
      result.metaDescription = t.metaDescription;
      result.alternateSlugs = buildAlternateSlugs(item.translations);
      if (item.collection) {
        const ct = mapTranslation(item.collection.translations, lang)!;
        result.collection = {
          id: item.collection.id,
          title: ct.title,
          slug: ct.slug,
        };
      }
    }
    return result;
  }
}
