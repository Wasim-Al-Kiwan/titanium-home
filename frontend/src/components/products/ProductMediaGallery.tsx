'use client';

import { useState } from 'react';
import { MediaAsset, MediaAssetType } from '@/components/ui/MediaAsset';
import { cn } from '@/lib/utils';
import type { ProductMedia } from '@/lib/api';

type ProductMediaGalleryProps = {
  media: ProductMedia[];
  title: string;
  fallbackImage?: string;
};

function normalizeMedia(
  media: ProductMedia[],
  fallbackImage?: string,
): ProductMedia[] {
  if (media.length > 0) return media;
  if (fallbackImage) {
    return [{ url: fallbackImage, type: 'IMAGE', isPrimary: true }];
  }
  return [];
}

export function ProductMediaGallery({
  media,
  title,
  fallbackImage,
}: ProductMediaGalleryProps) {
  const items = normalizeMedia(media, fallbackImage);
  const [activeIndex, setActiveIndex] = useState(
    Math.max(
      0,
      items.findIndex((m) => m.isPrimary),
    ),
  );

  if (items.length === 0) return null;

  const active = items[activeIndex] ?? items[0];
  const activeType = active.type as MediaAssetType | undefined;
  const isVideo = activeType === 'VIDEO';

  return (
    <div className="space-y-6">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-charcoal md:aspect-[16/10]">
        {isVideo ? (
          <MediaAsset
            key={active.url}
            url={active.url}
            type="VIDEO"
            alt={title}
            fill
            className="!object-contain"
            videoClassName="!object-contain"
            controls
            autoPlay
            muted={false}
          />
        ) : (
          <MediaAsset
            key={active.url}
            url={active.url}
            type="IMAGE"
            alt={title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 80vw"
            className="!object-contain"
          />
        )}
      </div>

      {items.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {items.map((item, index) => {
            const itemType = item.type as MediaAssetType | undefined;
            const isActive = index === activeIndex;

            return (
              <button
                key={item.id ?? `${item.url}-${index}`}
                type="button"
                onClick={() => setActiveIndex(index)}
                className={cn(
                  'relative h-20 w-20 shrink-0 overflow-hidden border-2 transition-colors duration-300 md:h-24 md:w-24',
                  isActive ? 'border-gold' : 'border-transparent opacity-70 hover:opacity-100',
                )}
                aria-label={`${title} ${index + 1}`}
                aria-pressed={isActive}
              >
                <MediaAsset
                  url={item.url}
                  type={itemType}
                  alt=""
                  fill
                  sizes="96px"
                  className="object-cover"
                  muted
                />
                {itemType === 'VIDEO' && (
                  <span className="absolute inset-0 flex items-center justify-center bg-charcoal/40 text-xs uppercase tracking-wider text-warm-white">
                    ▶
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
