'use client';

import { motion, useInView } from 'framer-motion';
import { useRef, type ReactNode } from 'react';
import { fadeUp, luxuryReveal } from '@/lib/motion';
import { cn } from '@/lib/utils';

interface SectionRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  once?: boolean;
}

export function SectionReveal({
  children,
  className,
  delay = 0,
  once = true,
}: SectionRevealProps) {
  const ref = useRef(null);
  const inView = useInView(ref, { once, margin: '-80px' });

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      variants={fadeUp}
      transition={{ ...luxuryReveal, delay }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}

interface SectionLabelProps {
  children: ReactNode;
  className?: string;
}

export function SectionLabel({ children, className }: SectionLabelProps) {
  return (
    <p
      className={cn(
        'type-section-label mb-5 text-gold uppercase',
        className,
      )}
    >
      {children}
    </p>
  );
}

interface SectionHeadingProps {
  children: ReactNode;
  className?: string;
  as?: 'h2' | 'h3';
}

export function SectionHeading({
  children,
  className,
  as: Tag = 'h2',
}: SectionHeadingProps) {
  return (
    <Tag
      className={cn(
        'type-section-title font-display font-light text-charcoal',
        className,
      )}
    >
      {children}
    </Tag>
  );
}
