import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LanguagesService } from '../languages/languages.service';
import { ContentType } from './dto/resolve-slug.dto';

export type ResolveSlugResult = {
  entityId: string | null;
  slug: string | null;
  alternateSlugs: Record<string, string>;
  available: boolean;
};

type TranslationRow = { languageCode: string; slug: string };

@Injectable()
export class I18nService {
  constructor(
    private prisma: PrismaService,
    private languages: LanguagesService,
  ) {}

  async resolveSlug(
    type: ContentType,
    slug: string,
    options: { lang?: string; fromLang?: string; toLang?: string },
  ): Promise<ResolveSlugResult> {
    const decodedSlug = decodeURIComponent(slug);
    const targetLang = options.toLang ?? options.lang;
    const sourceLang = options.fromLang;

    if (targetLang) {
      await this.languages.validateLanguageCode(targetLang);
    }
    if (sourceLang) {
      await this.languages.validateLanguageCode(sourceLang);
    }

    const match = await this.findBySlug(type, decodedSlug, sourceLang);
    if (!match) {
      return {
        entityId: null,
        slug: null,
        alternateSlugs: {},
        available: false,
      };
    }

    const { entityId, translations, isPublished } = match;
    const alternateSlugs = this.buildAlternateSlugs(translations);

    if (!isPublished) {
      return { entityId, slug: null, alternateSlugs, available: false };
    }

    if (!targetLang) {
      return { entityId, slug: null, alternateSlugs, available: true };
    }

    const targetSlug = alternateSlugs[targetLang] ?? null;
    return {
      entityId,
      slug: targetSlug,
      alternateSlugs,
      available: targetSlug !== null,
    };
  }

  private buildAlternateSlugs(translations: TranslationRow[]): Record<string, string> {
    return translations.reduce<Record<string, string>>((acc, t) => {
      acc[t.languageCode] = t.slug;
      return acc;
    }, {});
  }

  private async findBySlug(
    type: ContentType,
    slug: string,
    preferredLang?: string,
  ): Promise<{
    entityId: string;
    translations: TranslationRow[];
    isPublished: boolean;
  } | null> {
    if (type === 'categories') {
      const translation = await this.prisma.collectionTranslation.findFirst({
        where: preferredLang ? { slug, languageCode: preferredLang } : { slug },
        include: {
          collection: {
            include: {
              translations: { select: { languageCode: true, slug: true } },
            },
          },
        },
      });
      if (!translation) return null;
      const collection = translation.collection;
      return {
        entityId: collection.id,
        translations: collection.translations,
        isPublished: collection.isPublished && collection.isActive,
      };
    }

    if (type === 'products') {
      const translation = await this.prisma.furnitureItemTranslation.findFirst({
        where: preferredLang ? { slug, languageCode: preferredLang } : { slug },
        include: {
          furnitureItem: {
            include: {
              translations: { select: { languageCode: true, slug: true } },
            },
          },
        },
      });
      if (!translation) return null;
      const item = translation.furnitureItem;
      return {
        entityId: item.id,
        translations: item.translations,
        isPublished: item.isPublished,
      };
    }

    if (type === 'projects') {
      const translation = await this.prisma.projectTranslation.findFirst({
        where: preferredLang ? { slug, languageCode: preferredLang } : { slug },
        include: {
          project: {
            include: {
              translations: { select: { languageCode: true, slug: true } },
            },
          },
        },
      });
      if (!translation) return null;
      const project = translation.project;
      return {
        entityId: project.id,
        translations: project.translations,
        isPublished: project.isPublished,
      };
    }

    throw new NotFoundException('Unknown content type');
  }
}
