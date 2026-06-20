'use client';

import { useRef, useState } from 'react';
import Image, { type ImageProps } from 'next/image';
import { motion, useTransform } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useSafeScroll } from '@/lib/use-safe-scroll';

const BLUR =
  'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAn/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCwAA8A/9k=';

interface LuxuryImageProps extends Omit<ImageProps, 'placeholder'> {
  parallax?: boolean;
  parallaxStrength?: number;
  overlay?: boolean;
  containerClassName?: string;
}

function ImageCore({
  className,
  alt,
  overlay,
  loaded,
  setLoaded,
  ...props
}: Omit<LuxuryImageProps, 'parallax' | 'parallaxStrength' | 'containerClassName'> & {
  loaded: boolean;
  setLoaded: (v: boolean) => void;
}) {
  return (
    <>
      <div
        className={cn(
          'absolute inset-0 bg-beige/40 transition-opacity duration-1000',
          loaded ? 'opacity-0' : 'opacity-100',
        )}
      />
      <Image
        {...props}
        alt={alt ?? ''}
        placeholder="blur"
        blurDataURL={BLUR}
        onLoad={() => setLoaded(true)}
        className={cn(
          'object-cover transition-transform duration-[1.8s] ease-[cubic-bezier(0.22,1,0.36,1)]',
          className,
        )}
      />
      {overlay && (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal/50 via-charcoal/10 to-charcoal/20" />
      )}
    </>
  );
}

function StaticLuxuryImage({
  overlay = false,
  containerClassName,
  className,
  alt,
  ...props
}: LuxuryImageProps) {
  const [loaded, setLoaded] = useState(false);
  const isFill = 'fill' in props && props.fill;

  return (
    <div
      className={cn(
        'relative overflow-hidden',
        isFill && 'absolute inset-0',
        containerClassName,
      )}
    >
      <ImageCore
        {...props}
        alt={alt}
        className={className}
        overlay={overlay}
        loaded={loaded}
        setLoaded={setLoaded}
      />
    </div>
  );
}

function ParallaxLuxuryImage({
  parallaxStrength = 40,
  overlay = false,
  containerClassName,
  className,
  alt,
  ...props
}: LuxuryImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  const isFill = 'fill' in props && props.fill;

  const { scrollYProgress } = useSafeScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [parallaxStrength, -parallaxStrength]);

  return (
    <div
      ref={ref}
      className={cn(
        'relative overflow-hidden',
        isFill && 'absolute inset-0',
        containerClassName,
      )}
    >
      <motion.div className="absolute inset-0 scale-110" style={{ y }}>
        <ImageCore
          {...props}
          alt={alt}
          className={className}
          overlay={overlay}
          loaded={loaded}
          setLoaded={setLoaded}
        />
      </motion.div>
    </div>
  );
}

export function LuxuryImage({ parallax = false, ...props }: LuxuryImageProps) {
  if (parallax) {
    return <ParallaxLuxuryImage {...props} />;
  }
  return <StaticLuxuryImage {...props} />;
}
