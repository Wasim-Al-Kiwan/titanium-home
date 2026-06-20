'use client';

import Image from 'next/image';
import { getMediaUrl } from '@/lib/api';
import { cn } from '@/lib/utils';

export type MediaAssetType = 'IMAGE' | 'VIDEO';

interface MediaAssetProps {
  url: string;
  type?: MediaAssetType;
  alt?: string;
  fill?: boolean;
  className?: string;
  priority?: boolean;
  sizes?: string;
  videoClassName?: string;
  controls?: boolean;
  autoPlay?: boolean;
  muted?: boolean;
  loop?: boolean;
}

function inferType(url: string, type?: MediaAssetType): MediaAssetType {
  if (type) return type;
  return /\.(mp4|webm|mov)(\?|$)/i.test(url) ? 'VIDEO' : 'IMAGE';
}

export function MediaAsset({
  url,
  type,
  alt = '',
  fill = false,
  className,
  priority,
  sizes,
  videoClassName,
  controls = false,
  autoPlay = false,
  muted = true,
  loop = false,
}: MediaAssetProps) {
  const resolved = getMediaUrl(url);
  const mediaType = inferType(url, type);

  if (mediaType === 'VIDEO') {
    return (
      <video
        src={resolved}
        className={cn(
          fill ? 'absolute inset-0 h-full w-full object-cover' : 'h-full w-full object-cover',
          videoClassName,
          className,
        )}
        controls={controls}
        autoPlay={autoPlay}
        muted={muted}
        loop={loop}
        playsInline
        aria-label={alt}
      />
    );
  }

  if (fill) {
    return (
      <Image
        src={resolved}
        alt={alt}
        fill
        priority={priority}
        sizes={sizes}
        className={cn('object-cover', className)}
      />
    );
  }

  return (
    <Image
      src={resolved}
      alt={alt}
      width={1200}
      height={800}
      priority={priority}
      sizes={sizes}
      className={cn('h-full w-full object-cover', className)}
    />
  );
}
