import { Injectable, NotFoundException } from '@nestjs/common';
import { MediaAssetType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { LanguagesService } from '../languages/languages.service';
import { CreateProjectDto, UpdateProjectDto } from './dto/project.dto';
import { mapTranslation, slugify, buildAlternateSlugs } from '../common/translation.util';
import { normalizeMediaList, primaryMediaUrl } from '../common/media.util';

const projectInclude = {
  translations: true,
  images: { orderBy: { sortOrder: 'asc' as const } },
};

@Injectable()
export class ProjectsService {
  constructor(
    private prisma: PrismaService,
    private languages: LanguagesService,
  ) {}

  async findAll(lang: string, publishedOnly = true, featuredOnly = false) {
    await this.languages.validateLanguageCode(lang);
    const projects = await this.prisma.project.findMany({
      where: {
        ...(publishedOnly ? { isPublished: true } : {}),
        ...(featuredOnly ? { isFeatured: true } : {}),
      },
      include: projectInclude,
      orderBy: { sortOrder: 'asc' },
    });
    return projects.map((p) => this.localize(p, lang));
  }

  async findBySlug(slug: string, lang: string) {
    await this.languages.validateLanguageCode(lang);
    const translation = await this.prisma.projectTranslation.findFirst({
      where: { slug, languageCode: lang },
      include: {
        project: { include: projectInclude },
      },
    });
    if (!translation || !translation.project.isPublished) {
      throw new NotFoundException('Project not found');
    }
    return this.localize(translation.project, lang, true);
  }

  async findOne(id: string) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: projectInclude,
    });
    if (!project) throw new NotFoundException('Project not found');
    return project;
  }

  async create(dto: CreateProjectDto) {
    for (const t of dto.translations) {
      await this.languages.validateLanguageCode(t.languageCode);
    }
    const images = normalizeMediaList(dto.images);
    const coverImage = primaryMediaUrl(images) ?? dto.coverImage;

    return this.prisma.project.create({
      data: {
        type: dto.type,
        coverImage,
        location: dto.location,
        year: dto.year,
        sortOrder: dto.sortOrder ?? 0,
        isPublished: dto.isPublished ?? false,
        isFeatured: dto.isFeatured ?? false,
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
        images: images.length
          ? {
              create: images.map((img, i) => ({
                url: img.url,
                type: img.type ?? MediaAssetType.IMAGE,
                isPrimary: img.isPrimary ?? false,
                caption: img.caption,
                sortOrder: img.sortOrder ?? i,
                isBefore: img.isBefore ?? false,
                isAfter: img.isAfter ?? false,
              })),
            }
          : undefined,
      },
      include: projectInclude,
    });
  }

  async update(id: string, dto: UpdateProjectDto) {
    await this.findOne(id);
    if (dto.translations) {
      for (const t of dto.translations) {
        await this.languages.validateLanguageCode(t.languageCode);
      }
      await this.prisma.projectTranslation.deleteMany({ where: { projectId: id } });
    }

    const images = dto.images ? normalizeMediaList(dto.images) : undefined;
    const coverImage =
      images !== undefined ? primaryMediaUrl(images) : dto.coverImage;

    if (dto.images) {
      await this.prisma.projectImage.deleteMany({ where: { projectId: id } });
    }

    return this.prisma.project.update({
      where: { id },
      data: {
        type: dto.type,
        coverImage,
        location: dto.location,
        year: dto.year,
        sortOrder: dto.sortOrder,
        isPublished: dto.isPublished,
        isFeatured: dto.isFeatured,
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
        images: images?.length
          ? {
              create: images.map((img, i) => ({
                url: img.url,
                type: img.type ?? MediaAssetType.IMAGE,
                isPrimary: img.isPrimary ?? false,
                caption: img.caption,
                sortOrder: img.sortOrder ?? i,
                isBefore: img.isBefore ?? false,
                isAfter: img.isAfter ?? false,
              })),
            }
          : undefined,
      },
      include: projectInclude,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.project.delete({ where: { id } });
  }

  private mapImages(images: Array<{
    id: string;
    url: string;
    type: MediaAssetType;
    isPrimary: boolean;
    caption: string | null;
    sortOrder: number;
    isBefore: boolean;
    isAfter: boolean;
  }>) {
    return images.map((img) => ({
      id: img.id,
      url: img.url,
      type: img.type,
      isPrimary: img.isPrimary,
      caption: img.caption,
      sortOrder: img.sortOrder,
      isBefore: img.isBefore,
      isAfter: img.isAfter,
    }));
  }

  private localize(
    project: {
      id: string;
      type: string;
      coverImage: string | null;
      location: string | null;
      year: number | null;
      isFeatured: boolean;
      translations: Array<{
        languageCode: string;
        title: string;
        slug: string;
        description: string | null;
        story: string | null;
        metaTitle: string | null;
        metaDescription: string | null;
      }>;
      images?: Array<{
        id: string;
        url: string;
        type: MediaAssetType;
        isPrimary: boolean;
        caption: string | null;
        sortOrder: number;
        isBefore: boolean;
        isAfter: boolean;
      }>;
    },
    lang: string,
    detailed = false,
  ) {
    const t = mapTranslation(project.translations, lang)!;
    const images = this.mapImages(project.images ?? []);
    const primaryMedia = images.find((i) => i.isPrimary) ?? images[0] ?? null;

    const result: Record<string, unknown> = {
      id: project.id,
      type: project.type,
      coverImage: primaryMedia?.url ?? project.coverImage,
      primaryMedia,
      location: project.location,
      year: project.year,
      isFeatured: project.isFeatured,
      title: t.title,
      slug: t.slug,
      description: t.description,
    };
    if (detailed) {
      result.story = t.story;
      result.metaTitle = t.metaTitle;
      result.metaDescription = t.metaDescription;
      result.alternateSlugs = buildAlternateSlugs(project.translations);
      result.images = images;
      result.media = images;
      result.beforeImages = images.filter((i) => i.isBefore);
      result.afterImages = images.filter((i) => i.isAfter);
    }
    return result;
  }
}
