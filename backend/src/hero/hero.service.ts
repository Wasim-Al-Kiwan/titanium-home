import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LanguagesService } from '../languages/languages.service';
import {
  CreateHeroSlideDto,
  UpdateHeroSlideDto,
  ReorderHeroSlidesDto,
} from './dto/hero.dto';
import { mapTranslation } from '../common/translation.util';

@Injectable()
export class HeroService {
  constructor(
    private prisma: PrismaService,
    private languages: LanguagesService,
  ) {}

  async findAll(lang: string, publishedOnly = true) {
    await this.languages.validateLanguageCode(lang);
    const slides = await this.prisma.heroSlide.findMany({
      where: publishedOnly ? { isPublished: true } : undefined,
      include: { translations: true },
      orderBy: { sortOrder: 'asc' },
    });
    return slides.map((s) => this.localize(s, lang));
  }

  async findAllAdmin() {
    const slides = await this.prisma.heroSlide.findMany({
      include: {
        translations: true,
        imageMedia: true,
        videoMedia: true,
      },
      orderBy: { sortOrder: 'asc' },
    });
    return slides.map((s) => this.toAdminSlide(s));
  }

  async findOne(id: string) {
    const slide = await this.prisma.heroSlide.findUnique({
      where: { id },
      include: {
        translations: true,
        imageMedia: true,
        videoMedia: true,
      },
    });
    if (!slide) throw new NotFoundException('الشريحة غير موجودة');
    return this.toAdminSlide(slide);
  }

  async create(dto: CreateHeroSlideDto) {
    for (const t of dto.translations) {
      await this.languages.validateLanguageCode(t.languageCode);
    }
    this.validateSlideMedia(dto.image, dto.videoUrl);

    const maxOrder = await this.prisma.heroSlide.aggregate({
      _max: { sortOrder: true },
    });

    const image = dto.image?.trim() || null;
    const videoUrl = dto.videoUrl?.trim() || null;

    return this.prisma.heroSlide.create({
      data: {
        image,
        imageMediaId: image ? dto.imageMediaId : null,
        videoUrl,
        videoMediaId: videoUrl ? dto.videoMediaId : null,
        ctaUrl: dto.ctaUrl,
        sortOrder: dto.sortOrder ?? (maxOrder._max.sortOrder ?? -1) + 1,
        isPublished: dto.isPublished ?? true,
        translations: {
          create: dto.translations.map((t) => ({
            languageCode: t.languageCode,
            title: t.title,
            subtitle: t.subtitle,
            description: t.description,
            ctaText: t.ctaText,
          })),
        },
      },
      include: {
        translations: true,
        imageMedia: true,
        videoMedia: true,
      },
    }).then((s) => this.toAdminSlide(s));
  }

  async update(id: string, dto: UpdateHeroSlideDto) {
    const existing = await this.findOne(id);
    if (dto.translations) {
      for (const t of dto.translations) {
        await this.languages.validateLanguageCode(t.languageCode);
      }
      await this.prisma.heroSlideTranslation.deleteMany({
        where: { heroSlideId: id },
      });
    }

    const image =
      dto.image !== undefined ? dto.image?.trim() || null : existing.image;
    const videoUrl =
      dto.videoUrl !== undefined
        ? dto.videoUrl?.trim() || null
        : existing.videoUrl;
    this.validateSlideMedia(image, videoUrl);

    const slide = await this.prisma.heroSlide.update({
      where: { id },
      data: {
        image,
        imageMediaId:
          dto.imageMediaId !== undefined
            ? dto.imageMediaId
            : image
              ? existing.imageMediaId
              : null,
        videoUrl,
        videoMediaId:
          dto.videoMediaId !== undefined
            ? dto.videoMediaId
            : videoUrl
              ? existing.videoMediaId
              : null,
        ctaUrl: dto.ctaUrl,
        sortOrder: dto.sortOrder,
        isPublished: dto.isPublished,
        translations: dto.translations
          ? {
              create: dto.translations.map((t) => ({
                languageCode: t.languageCode,
                title: t.title,
                subtitle: t.subtitle,
                description: t.description,
                ctaText: t.ctaText,
              })),
            }
          : undefined,
      },
      include: {
        translations: true,
        imageMedia: true,
        videoMedia: true,
      },
    });

    return this.toAdminSlide(slide);
  }

  async reorder(dto: ReorderHeroSlidesDto) {
    await this.prisma.$transaction(
      dto.orderedIds.map((id, index) =>
        this.prisma.heroSlide.update({
          where: { id },
          data: { sortOrder: index },
        }),
      ),
    );
    return this.findAllAdmin();
  }

  async togglePublished(id: string, isPublished: boolean) {
    await this.findOne(id);
    const slide = await this.prisma.heroSlide.update({
      where: { id },
      data: { isPublished },
      include: {
        translations: true,
        imageMedia: true,
        videoMedia: true,
      },
    });
    return this.toAdminSlide(slide);
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.heroSlide.delete({ where: { id } });
  }

  private validateSlideMedia(
    image?: string | null,
    videoUrl?: string | null,
  ) {
    const hasImage = Boolean(image?.trim());
    const hasVideo = Boolean(videoUrl?.trim());
    if (!hasImage && !hasVideo) {
      throw new BadRequestException('يجب اختيار صورة أو فيديو للشريحة');
    }
    if (hasImage && hasVideo) {
      throw new BadRequestException('اختر صورة أو فيديو فقط، وليس الاثنين معاً');
    }
  }

  private localize(
    slide: {
      id: string;
      image: string | null;
      videoUrl: string | null;
      ctaUrl: string | null;
      translations: Array<{
        languageCode: string;
        title: string;
        subtitle: string | null;
        description: string | null;
        ctaText: string | null;
      }>;
    },
    lang: string,
  ) {
    const t = mapTranslation(slide.translations, lang)!;
    return {
      id: slide.id,
      image: slide.image,
      videoUrl: slide.videoUrl,
      ctaUrl: slide.ctaUrl,
      title: t.title,
      subtitle: t.subtitle,
      description: t.description,
      ctaText: t.ctaText,
    };
  }

  private toAdminSlide(slide: {
    id: string;
    image: string | null;
    imageMediaId: string | null;
    videoUrl: string | null;
    videoMediaId: string | null;
    ctaUrl: string | null;
    sortOrder: number;
    isPublished: boolean;
    createdAt: Date;
    updatedAt: Date;
    translations: Array<{
      languageCode: string;
      title: string;
      subtitle: string | null;
      description: string | null;
      ctaText: string | null;
    }>;
    imageMedia?: { id: string; url: string } | null;
    videoMedia?: { id: string; url: string } | null;
  }) {
    const ar = mapTranslation(slide.translations, 'ar');
    const en = mapTranslation(slide.translations, 'en');
    return {
      id: slide.id,
      image: slide.image,
      imageMediaId: slide.imageMediaId,
      videoUrl: slide.videoUrl,
      videoMediaId: slide.videoMediaId,
      ctaUrl: slide.ctaUrl,
      sortOrder: slide.sortOrder,
      isPublished: slide.isPublished,
      createdAt: slide.createdAt,
      updatedAt: slide.updatedAt,
      titleAr: ar?.title ?? '',
      titleEn: en?.title ?? '',
      subtitleAr: ar?.subtitle ?? '',
      subtitleEn: en?.subtitle ?? '',
      descriptionAr: ar?.description ?? '',
      descriptionEn: en?.description ?? '',
      ctaTextAr: ar?.ctaText ?? '',
      ctaTextEn: en?.ctaText ?? '',
      translations: slide.translations,
      imageMedia: slide.imageMedia,
      videoMedia: slide.videoMedia,
    };
  }
}
