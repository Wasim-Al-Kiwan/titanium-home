'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { LuxuryImage } from '@/components/ui/LuxuryImage';
import { SectionLabel, SectionHeading } from '@/components/ui/SectionReveal';
import { getMediaUrl, type InspirationItem } from '@/lib/api';
import { images } from '@/lib/images';
import { luxuryEase } from '@/lib/motion';
import { cn } from '@/lib/utils';

const heights = [
  'aspect-[3/4]',
  'aspect-[4/5]',
  'aspect-[3/5]',
  'aspect-square',
  'aspect-[4/3]',
  'aspect-[3/4]',
];

function GalleryMedia({
  item,
  isHovered,
}: {
  item: InspirationItem;
  isHovered: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const isVideo = item.type === 'VIDEO';
  const src = getMediaUrl(item.url);

  useEffect(() => {
    if (!isVideo) return;
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          void video.play().catch(() => {
            window.requestAnimationFrame(() => {
              void video.play().catch(() => {});
            });
          });
        } else {
          video.pause();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(video);

    return () => {
      observer.disconnect();
      video.pause();
    };
  }, [isVideo, src]);

  if (isVideo) {
    return (
      <video
        ref={videoRef}
        src={src}
        className={cn(
          'absolute inset-0 h-full w-full object-cover transition-transform duration-[1.8s] ease-[cubic-bezier(0.22,1,0.36,1)]',
          isHovered && 'scale-110',
        )}
        muted
        loop
        playsInline
        autoPlay
        preload="metadata"
      />
    );
  }

  return (
    <LuxuryImage
      src={src}
      alt=""
      fill
      sizes="(max-width: 768px) 50vw, 33vw"
      className="transition-transform duration-[1.8s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
    />
  );
}

interface InspirationGalleryProps {
  items?: InspirationItem[];
}

export function InspirationGallery({ items = [] }: InspirationGalleryProps) {
  const t = useTranslations('home');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const displayItems: InspirationItem[] =
    items.length > 0
      ? items
      : images.inspiration.map((url, index) => ({
          id: `fallback-${index}`,
          url,
          type: 'IMAGE' as const,
          sortOrder: index,
        }));

  return (
    <section className="relative overflow-hidden bg-charcoal section-spacing">
      <div className="absolute inset-0 luxury-lighting pointer-events-none opacity-30" />

      <div className="relative mx-auto max-w-[90rem] px-8">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 1.4, ease: luxuryEase }}
          className="mb-12 text-center md:mb-16"
        >
          <SectionLabel className="text-gold">{t('inspirationTitle')}</SectionLabel>
          <SectionHeading className="text-warm-white">
            {t('inspirationSubtitle')}
          </SectionHeading>
        </motion.div>

        <div className="masonry-luxury">
          {displayItems.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 1.2, ease: luxuryEase, delay: i * 0.08 }}
              className="masonry-item"
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <div
                className={cn(
                  'group relative overflow-hidden transition-all duration-[0.9s] ease-[cubic-bezier(0.22,1,0.36,1)]',
                  heights[i % heights.length],
                  hoveredIndex !== null &&
                    hoveredIndex !== i &&
                    'scale-[0.97] opacity-60',
                  hoveredIndex === i && 'z-10 scale-[1.02]',
                )}
              >
                <GalleryMedia
                  item={item}
                  isHovered={hoveredIndex === i}
                />
                <div className="absolute inset-0 bg-charcoal/0 transition-colors duration-700 group-hover:bg-charcoal/20" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
