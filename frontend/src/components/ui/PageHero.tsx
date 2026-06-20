'use client';

import { motion } from 'framer-motion';
import { luxuryEase } from '@/lib/motion';
import { cn } from '@/lib/utils';

interface PageHeroProps {
  title: string;
  subtitle?: string;
  dark?: boolean;
  compactBottom?: boolean;
}

export function PageHero({ title, subtitle, dark = false, compactBottom = false }: PageHeroProps) {
  return (
    <section
      className={cn(
        'page-header-offset',
        compactBottom
          ? 'pb-4 md:pb-5'
          : 'section-spacing-tight',
        dark ? 'bg-charcoal text-warm-white' : 'bg-warm-white text-charcoal',
      )}
    >
      <div className="mx-auto max-w-[90rem] px-8">
        <motion.div
          initial={{ opacity: 0, y: 48 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.4, ease: luxuryEase }}
        >
          <h1 className="type-page-title font-display font-light">
            {title}
          </h1>
          {subtitle && (
            <p
              className={cn(
                'type-body-lead font-body',
                compactBottom ? 'mt-4' : 'mt-8',
                dark ? 'text-beige/80' : 'text-soft-gray',
              )}
            >
              {subtitle}
            </p>
          )}
        </motion.div>
      </div>
    </section>
  );
}
