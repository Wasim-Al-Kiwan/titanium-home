import {
  Injectable,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import {
  validateUploadMime,
  ALLOWED_IMAGE_MIMES,
  ALLOWED_VIDEO_MIMES,
  inferMediaType,
} from '../common/media.util';
import { readImageDimensions } from '../common/image-dimensions.util';

export const MEDIA_IN_USE_MESSAGE =
  'لا يمكن حذف هذا الملف لأنه مستخدم في محتوى آخر.';

@Injectable()
export class MediaService {
  private uploadDir: string;

  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
  ) {
    this.uploadDir = this.config.get<string>('UPLOAD_DIR') ?? './uploads';
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async uploadFile(file: Express.Multer.File, alt?: string) {
    if (!file) {
      throw new BadRequestException('لم يتم توفير ملف');
    }

    try {
      validateUploadMime(file.mimetype, file.size);
    } catch (err) {
      throw new BadRequestException(
        err instanceof Error ? err.message : 'ملف غير صالح',
      );
    }

    const ext = path.extname(file.originalname);
    const filename = `${uuidv4()}${ext}`;
    const filepath = path.join(this.uploadDir, filename);

    fs.writeFileSync(filepath, file.buffer);

    const dimensions = ALLOWED_IMAGE_MIMES.includes(file.mimetype)
      ? readImageDimensions(file.buffer, file.mimetype)
      : null;

    const url = `/uploads/${filename}`;
    const media = await this.prisma.media.create({
      data: {
        filename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        url,
        alt,
        width: dimensions?.width ?? null,
        height: dimensions?.height ?? null,
      },
    });

    return this.formatMedia(media);
  }

  async uploadFiles(files: Express.Multer.File[], alt?: string) {
    if (!files?.length) {
      throw new BadRequestException('لم يتم توفير ملفات');
    }
    const results = [];
    for (const file of files) {
      results.push(await this.uploadFile(file, alt));
    }
    return results;
  }

  async findAll(params?: {
    search?: string;
    type?: 'image' | 'video' | 'all';
  }) {
    const items = await this.prisma.media.findMany({
      orderBy: { createdAt: 'desc' },
    });

    let filtered = items;

    if (params?.type === 'image') {
      filtered = filtered.filter((m) =>
        ALLOWED_IMAGE_MIMES.includes(m.mimeType),
      );
    } else if (params?.type === 'video') {
      filtered = filtered.filter((m) =>
        ALLOWED_VIDEO_MIMES.includes(m.mimeType),
      );
    }

    if (params?.search?.trim()) {
      const q = params.search.trim().toLowerCase();
      filtered = filtered.filter(
        (m) =>
          m.originalName.toLowerCase().includes(q) ||
          (m.alt?.toLowerCase().includes(q) ?? false) ||
          m.filename.toLowerCase().includes(q),
      );
    }

    return filtered.map((m) => this.formatMedia(m));
  }

  async findOne(id: string) {
    const media = await this.prisma.media.findUnique({ where: { id } });
    if (!media) {
      throw new BadRequestException('الملف غير موجود');
    }
    return this.formatMedia(media);
  }

  async updateAlt(id: string, alt: string) {
    await this.findOne(id);
    const media = await this.prisma.media.update({
      where: { id },
      data: { alt },
    });
    return this.formatMedia(media);
  }

  async getUsage(id: string) {
    const media = await this.prisma.media.findUnique({ where: { id } });
    if (!media) {
      throw new BadRequestException('الملف غير موجود');
    }
    return this.checkUsage(media.url, id);
  }

  async remove(id: string) {
    const media = await this.prisma.media.findUnique({ where: { id } });
    if (!media) {
      throw new BadRequestException('الملف غير موجود');
    }

    const usage = await this.checkUsage(media.url, id);
    if (usage.inUse) {
      throw new ConflictException({
        message: MEDIA_IN_USE_MESSAGE,
        usage: usage.locations,
      });
    }

    const filepath = path.join(this.uploadDir, media.filename);
    if (fs.existsSync(filepath)) {
      fs.unlinkSync(filepath);
    }

    await this.prisma.media.delete({ where: { id } });
    return { success: true };
  }

  private async checkUsage(url: string, mediaId: string) {
    const locations: string[] = [];

    const heroImage = await this.prisma.heroSlide.count({
      where: {
        OR: [{ image: url }, { imageMediaId: mediaId }],
      },
    });
    if (heroImage) locations.push('شرائح البطل (صورة)');

    const heroVideo = await this.prisma.heroSlide.count({
      where: {
        OR: [{ videoUrl: url }, { videoMediaId: mediaId }],
      },
    });
    if (heroVideo) locations.push('شرائح البطل (فيديو)');

    const collections = await this.prisma.collection.count({
      where: { coverImage: url },
    });
    if (collections) locations.push('الفئات');

    const furnitureCover = await this.prisma.furnitureItem.count({
      where: { coverImage: url },
    });
    if (furnitureCover) locations.push('الأثاث');

    const furnitureMedia = await this.prisma.furnitureMedia.count({
      where: { url },
    });
    if (furnitureMedia) locations.push('وسائط الأثاث');

    const furnitureGallery = await this.prisma.furnitureItem.count({
      where: { gallery: { has: url } },
    });
    if (furnitureGallery) locations.push('معرض الأثاث');

    const projects = await this.prisma.project.count({
      where: { coverImage: url },
    });
    if (projects) locations.push('المشاريع');

    const projectImages = await this.prisma.projectImage.count({
      where: { url },
    });
    if (projectImages) locations.push('صور المشاريع');

    const testimonials = await this.prisma.testimonial.count({
      where: { avatar: url },
    });
    if (testimonials) locations.push('آراء العملاء');

    const inspiration = await this.prisma.inspirationItem.count({
      where: {
        OR: [{ url }, { mediaId }],
      },
    });
    if (inspiration) locations.push('معرض الإلهام');

    return { inUse: locations.length > 0, locations };
  }

  private formatMedia(media: {
    id: string;
    filename: string;
    originalName: string;
    mimeType: string;
    size: number;
    url: string;
    width: number | null;
    height: number | null;
    alt: string | null;
    createdAt: Date;
  }) {
    const type = inferMediaType(media.mimeType);
    return {
      id: media.id,
      filename: media.filename,
      originalName: media.originalName,
      path: media.url,
      url: media.url,
      mimeType: media.mimeType,
      fileSize: media.size,
      size: media.size,
      width: media.width,
      height: media.height,
      altText: media.alt,
      alt: media.alt,
      type,
      createdAt: media.createdAt,
    };
  }
}
