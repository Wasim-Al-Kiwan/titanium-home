import { MediaAssetType } from '@prisma/client';

export interface MediaInput {
  url: string;
  type?: MediaAssetType;
  sortOrder?: number;
  isPrimary?: boolean;
  isBefore?: boolean;
  isAfter?: boolean;
  caption?: string;
}

export function normalizeMediaList<T extends MediaInput>(
  media: T[] | undefined,
): Array<T & { type: MediaAssetType; sortOrder: number; isPrimary: boolean }> {
  if (!media?.length) return [];

  const sorted = media.map((item, index) => ({
    ...item,
    type: item.type ?? MediaAssetType.IMAGE,
    sortOrder: item.sortOrder ?? index,
    isPrimary: item.isPrimary ?? false,
  }));

  const primaryIndex = sorted.findIndex((m) => m.isPrimary);
  if (primaryIndex === -1) {
    sorted[0].isPrimary = true;
  } else {
    sorted.forEach((m, i) => {
      m.isPrimary = i === primaryIndex;
    });
  }

  return sorted.sort((a, b) => a.sortOrder - b.sortOrder);
}

export function primaryMediaUrl(
  media: Array<{ url: string; isPrimary: boolean }>,
): string | undefined {
  return media.find((m) => m.isPrimary)?.url ?? media[0]?.url;
}

export function inferMediaType(mimeType: string): MediaAssetType {
  return mimeType.startsWith('video/') ? MediaAssetType.VIDEO : MediaAssetType.IMAGE;
}

export const ALLOWED_IMAGE_MIMES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
];

export const ALLOWED_VIDEO_MIMES = [
  'video/mp4',
  'video/webm',
  'video/quicktime',
];

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

export function validateUploadMime(mimeType: string, size: number): void {
  const isImage = ALLOWED_IMAGE_MIMES.includes(mimeType);
  const isVideo = ALLOWED_VIDEO_MIMES.includes(mimeType);

  if (!isImage && !isVideo) {
    throw new Error('Unsupported file type. Use JPG, PNG, WebP, GIF, MP4, WebM, or MOV.');
  }

  if (isImage && size > MAX_IMAGE_BYTES) {
    throw new Error('Image must be 10MB or smaller.');
  }

  if (isVideo && size > MAX_VIDEO_BYTES) {
    throw new Error('Video must be 50MB or smaller.');
  }
}
