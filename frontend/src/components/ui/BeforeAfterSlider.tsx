'use client';

import { useState } from 'react';
import { MediaAsset, MediaAssetType } from '@/components/ui/MediaAsset';

interface BeforeAfterSliderProps {
  beforeImage: string;
  afterImage: string;
  beforeType?: MediaAssetType;
  afterType?: MediaAssetType;
  beforeLabel: string;
  afterLabel: string;
}

export function BeforeAfterSlider({
  beforeImage,
  afterImage,
  beforeType,
  afterType,
  beforeLabel,
  afterLabel,
}: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(50);

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden select-none">
      <MediaAsset
        url={afterImage}
        type={afterType}
        alt={afterLabel}
        fill
        sizes="100vw"
        muted
        loop
        autoPlay
      />

      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <MediaAsset
          url={beforeImage}
          type={beforeType}
          alt={beforeLabel}
          fill
          sizes="100vw"
          muted
          loop
          autoPlay
        />
      </div>

      <div
        className="absolute top-0 bottom-0 z-10 w-0.5 bg-warm-white shadow-lg"
        style={{ left: `${position}%` }}
      >
        <div className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-warm-white shadow-md">
          <div className="flex gap-0.5">
            <div className="h-3 w-0.5 bg-charcoal" />
            <div className="h-3 w-0.5 bg-charcoal" />
          </div>
        </div>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        value={position}
        onChange={(e) => setPosition(Number(e.target.value))}
        className="absolute inset-0 z-20 w-full cursor-ew-resize opacity-0"
        aria-label="Before and after comparison slider"
      />

      <span className="absolute top-4 left-4 bg-charcoal/70 px-3 py-1 text-xs tracking-widest text-warm-white uppercase">
        {beforeLabel}
      </span>
      <span className="absolute top-4 right-4 bg-charcoal/70 px-3 py-1 text-xs tracking-widest text-warm-white uppercase">
        {afterLabel}
      </span>
    </div>
  );
}
