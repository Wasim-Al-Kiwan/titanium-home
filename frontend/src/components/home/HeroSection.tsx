'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useTransform } from 'framer-motion';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { Swiper, SwiperSlide } from 'swiper/react';
import {
  Autoplay,
  Navigation,
  Pagination,
  A11y,
} from 'swiper/modules';
import type { Swiper as SwiperType } from 'swiper';
import { images } from '@/lib/images';
import { getMediaUrl } from '@/lib/api';
import { luxuryEase } from '@/lib/motion';
import { SITE_NAME } from '@/lib/site';
import { useSafeScroll } from '@/lib/use-safe-scroll';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

interface HeroSlide {
  id?: string;
  image?: string | null;
  videoUrl?: string | null;
  ctaUrl?: string | null;
  title?: string;
  subtitle?: string | null;
  description?: string | null;
  ctaText?: string | null;
}

interface HeroSectionProps {
  slides: HeroSlide[];
}

function resolveImageSrc(slide: HeroSlide) {
  if (!slide.image?.trim()) return images.hero;
  return slide.image.startsWith('http') ? slide.image : getMediaUrl(slide.image);
}

function HeroSlideVideo({
  src,
  poster,
  shouldPlay,
}: {
  src: string;
  poster?: string;
  shouldPlay: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  const playVideo = useCallback(() => {
    const video = videoRef.current;
    if (!video || !shouldPlay) return;

    video.muted = true;
    video.defaultMuted = true;

    if (!video.paused && !video.ended) return;

    const attempt = video.play();
    if (attempt) {
      void attempt.catch(() => {
        window.requestAnimationFrame(() => {
          void video.play().catch(() => {});
        });
      });
    }
  }, [shouldPlay]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (shouldPlay) {
      playVideo();
    } else {
      video.pause();
    }
  }, [shouldPlay, src, playVideo]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onCanPlay = () => {
      if (shouldPlay && video.paused) playVideo();
    };

    video.addEventListener('canplay', onCanPlay);
    video.addEventListener('loadeddata', onCanPlay);

    return () => {
      video.removeEventListener('canplay', onCanPlay);
      video.removeEventListener('loadeddata', onCanPlay);
    };
  }, [shouldPlay, src, playVideo]);

  return (
    <div className="absolute inset-0 h-full w-full bg-charcoal">
      <video
        ref={videoRef}
        src={src}
        className="h-full w-full object-cover"
        muted
        loop
        playsInline
        autoPlay
        preload="auto"
        poster={poster}
      />
    </div>
  );
}

function HeroSlideBackground({
  slide,
  title,
  priority,
  shouldPlayVideo,
}: {
  slide: HeroSlide;
  title: string;
  priority?: boolean;
  shouldPlayVideo: boolean;
}) {
  const isVideo = Boolean(slide.videoUrl?.trim());
  const videoSrc = isVideo ? getMediaUrl(slide.videoUrl!) : null;
  const imageSrc = resolveImageSrc(slide);
  const poster = slide.image?.trim() ? imageSrc : undefined;

  if (isVideo && videoSrc) {
    return (
      <HeroSlideVideo src={videoSrc} poster={poster} shouldPlay={shouldPlayVideo} />
    );
  }

  return (
    <div className="absolute inset-0 h-full w-full bg-charcoal">
      <Image
        src={imageSrc}
        alt={title}
        fill
        priority={priority}
        className="object-cover"
        sizes="100vw"
        quality={90}
      />
    </div>
  );
}

export function HeroSection({ slides }: HeroSectionProps) {
  const t = useTranslations('hero');
  const ref = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [videoPlaybackReady, setVideoPlaybackReady] = useState(false);

  const { scrollYProgress } = useSafeScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });

  const contentY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  const displaySlides: HeroSlide[] =
    slides.length > 0
      ? slides
      : [
          {
            image: images.hero,
            title: t('defaultTitle'),
            subtitle: t('defaultSubtitle'),
            ctaText: t('explore'),
            ctaUrl: '/categories',
          },
        ];

  const hasMultiple = displaySlides.length > 1;
  const hasVideo = displaySlides.some((slide) => Boolean(slide.videoUrl?.trim()));
  const activeSlide = displaySlides[activeIndex] ?? displaySlides[0];
  const activeIsVideo = Boolean(activeSlide.videoUrl?.trim());
  const title = activeSlide.title ?? t('defaultTitle');
  const subtitle = activeSlide.subtitle ?? t('defaultSubtitle');
  const description = activeSlide.description;
  const ctaText = activeSlide.ctaText ?? t('explore');
  const ctaHref = activeSlide.ctaUrl?.startsWith('/')
    ? activeSlide.ctaUrl
    : activeSlide.ctaUrl
      ? `/${activeSlide.ctaUrl}`
      : '/categories';

  const handleSlideChange = (swiper: SwiperType) => {
    setActiveIndex(swiper.realIndex);
  };

  useEffect(() => {
    if (!activeIsVideo) {
      setVideoPlaybackReady(false);
      return;
    }

    setVideoPlaybackReady(false);
    const delay = hasMultiple ? 450 : 0;
    const timer = window.setTimeout(() => setVideoPlaybackReady(true), delay);
    return () => window.clearTimeout(timer);
  }, [activeIndex, activeIsVideo, hasMultiple]);

  return (
    <section
      ref={ref}
      className="hero-section relative h-[100svh] min-h-[640px] w-full overflow-hidden bg-charcoal"
    >
      <div className="absolute inset-0 z-0">
        <AnimatePresence initial={false} mode="wait">
          <motion.div
            key={activeSlide.id ?? `hero-bg-${activeIndex}`}
            className="absolute inset-0"
            initial={activeIsVideo ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: activeIsVideo ? 0.4 : 1.4,
              ease: luxuryEase,
            }}
          >
            <HeroSlideBackground
              slide={activeSlide}
              title={title}
              priority={activeIndex === 0}
              shouldPlayVideo={activeIsVideo && videoPlaybackReady}
            />
            <div className="absolute inset-0 luxury-overlay" />
            <div className="absolute inset-0 luxury-vignette pointer-events-none" />
            <div className="absolute inset-0 luxury-lighting pointer-events-none" />
          </motion.div>
        </AnimatePresence>
      </div>

      {hasMultiple && (
        <Swiper
          modules={[Autoplay, Navigation, Pagination, A11y]}
          speed={0}
          autoplay={{
            delay: hasVideo ? 15000 : 10000,
            disableOnInteraction: true,
            pauseOnMouseEnter: true,
          }}
          loop={!hasVideo}
          navigation
          pagination={{ clickable: true, dynamicBullets: true }}
          className="hero-swiper hero-swiper--controls absolute inset-0 z-10 h-full w-full"
          onSwiper={handleSlideChange}
          onSlideChange={handleSlideChange}
        >
          {displaySlides.map((slide, index) => (
            <SwiperSlide
              key={slide.id ?? `hero-${index}`}
              className="hero-swiper-slide !bg-transparent"
            />
          ))}
        </Swiper>
      )}

      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-8 text-center"
      >
        <motion.p
          key={`eyebrow-${activeIndex}`}
          initial={{ opacity: 0, letterSpacing: '0.7em' }}
          animate={{ opacity: 1, letterSpacing: '0.55em' }}
          transition={{ duration: 1.2, ease: luxuryEase }}
          className="type-hero-eyebrow hero-text-shadow mb-8 text-gold uppercase"
        >
          {SITE_NAME}
        </motion.p>

        <motion.h1
          key={`title-${activeIndex}`}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: luxuryEase, delay: 0.15 }}
          className="type-hero-title font-display hero-text-shadow max-w-[min(100%,56rem)] font-light text-warm-white"
        >
          {title}
        </motion.h1>

        {subtitle && (
          <motion.p
            key={`subtitle-${activeIndex}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, ease: luxuryEase, delay: 0.3 }}
            className="type-hero-lead font-body hero-text-shadow mx-auto mt-8 text-warm-white/90"
          >
            {subtitle}
          </motion.p>
        )}

        {description && (
          <motion.p
            key={`desc-${activeIndex}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: luxuryEase, delay: 0.4 }}
            className="mx-auto mt-4 max-w-xl text-base text-warm-white/75"
          >
            {description}
          </motion.p>
        )}

        <motion.div
          key={`cta-${activeIndex}`}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: luxuryEase, delay: 0.5 }}
          className="pointer-events-auto mt-10"
        >
          <Link
            href={ctaHref}
            className="btn-luxury border-warm-white/85 text-warm-white backdrop-blur-sm hover:bg-warm-white hover:text-charcoal"
          >
            {ctaText}
          </Link>
        </motion.div>
      </motion.div>

    </section>
  );
}
