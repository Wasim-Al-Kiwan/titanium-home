import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateInspirationItemDto,
  UpdateInspirationItemDto,
  ReorderInspirationDto,
} from './dto/inspiration.dto';
import { MediaAssetType } from '@prisma/client';

@Injectable()
export class InspirationService {
  constructor(private prisma: PrismaService) {}

  async findAll(publishedOnly = true) {
    const items = await this.prisma.inspirationItem.findMany({
      where: publishedOnly ? { isPublished: true } : undefined,
      include: { media: true },
      orderBy: { sortOrder: 'asc' },
    });
    return items.map((item) => this.toPublicItem(item));
  }

  async findAllAdmin() {
    const items = await this.prisma.inspirationItem.findMany({
      include: { media: true },
      orderBy: { sortOrder: 'asc' },
    });
    return items.map((item) => this.toAdminItem(item));
  }

  async findOne(id: string) {
    const item = await this.prisma.inspirationItem.findUnique({
      where: { id },
      include: { media: true },
    });
    if (!item) throw new NotFoundException('العنصر غير موجود');
    return this.toAdminItem(item);
  }

  async create(dto: CreateInspirationItemDto) {
    const url = dto.url?.trim();
    if (!url) {
      throw new BadRequestException('يجب اختيار صورة أو فيديو');
    }

    const maxOrder = await this.prisma.inspirationItem.aggregate({
      _max: { sortOrder: true },
    });

    const type =
      dto.type ??
      (inferMediaTypeFromUrl(url) as MediaAssetType) ??
      MediaAssetType.IMAGE;

    const item = await this.prisma.inspirationItem.create({
      data: {
        url,
        mediaId: dto.mediaId ?? null,
        type,
        sortOrder: dto.sortOrder ?? (maxOrder._max.sortOrder ?? -1) + 1,
        isPublished: dto.isPublished ?? true,
      },
      include: { media: true },
    });

    return this.toAdminItem(item);
  }

  async update(id: string, dto: UpdateInspirationItemDto) {
    await this.findOne(id);

    const url = dto.url !== undefined ? dto.url?.trim() || null : undefined;
    if (url === null) {
      throw new BadRequestException('يجب اختيار صورة أو فيديو');
    }

    const type =
      dto.type ??
      (url ? (inferMediaTypeFromUrl(url) as MediaAssetType) : undefined);

    const item = await this.prisma.inspirationItem.update({
      where: { id },
      data: {
        url: url ?? undefined,
        mediaId: dto.mediaId !== undefined ? dto.mediaId : undefined,
        type,
        sortOrder: dto.sortOrder,
        isPublished: dto.isPublished,
      },
      include: { media: true },
    });

    return this.toAdminItem(item);
  }

  async reorder(dto: ReorderInspirationDto) {
    await this.prisma.$transaction(
      dto.orderedIds.map((id, index) =>
        this.prisma.inspirationItem.update({
          where: { id },
          data: { sortOrder: index },
        }),
      ),
    );
    return this.findAllAdmin();
  }

  async togglePublished(id: string, isPublished: boolean) {
    await this.findOne(id);
    const item = await this.prisma.inspirationItem.update({
      where: { id },
      data: { isPublished },
      include: { media: true },
    });
    return this.toAdminItem(item);
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.inspirationItem.delete({ where: { id } });
  }

  private toPublicItem(item: {
    id: string;
    url: string;
    type: MediaAssetType;
    sortOrder: number;
  }) {
    return {
      id: item.id,
      url: item.url,
      type: item.type,
      sortOrder: item.sortOrder,
    };
  }

  private toAdminItem(item: {
    id: string;
    url: string;
    mediaId: string | null;
    type: MediaAssetType;
    sortOrder: number;
    isPublished: boolean;
    createdAt: Date;
    updatedAt: Date;
    media?: {
      id: string;
      url: string;
      mimeType: string;
      originalName: string;
    } | null;
  }) {
    return {
      id: item.id,
      url: item.url,
      mediaId: item.mediaId,
      type: item.type,
      sortOrder: item.sortOrder,
      isPublished: item.isPublished,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      media: item.media,
    };
  }
}

function inferMediaTypeFromUrl(url: string): MediaAssetType {
  return /\.(mp4|webm|mov)(\?|$)/i.test(url)
    ? MediaAssetType.VIDEO
    : MediaAssetType.IMAGE;
}
