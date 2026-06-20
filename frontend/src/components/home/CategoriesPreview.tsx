'use client';

import { useRef } from 'react';
import { motion, useTransform } from 'framer-motion';
import { Link } from '@/i18n/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { LuxuryImage } from '@/components/ui/LuxuryImage';
import { SectionLabel, SectionHeading } from '@/components/ui/SectionReveal';
import { defaultCategoryImage } from '@/lib/images';
import { luxuryEase } from '@/lib/motion';
import { useSafeScroll } from '@/lib/use-safe-scroll';
import { cn } from '@/lib/utils';

interface Category {
  id: string;
  title: string;
  slug: string;
  coverImage?: string | null;
  shortDescription?: string | null;
}

interface CategoriesPreviewProps {
  categories: Category[];
}

function EditorialBlock({
  category,
  index,
  locale,
  exploreLabel,
}: {
  category: Category;
  index: number;
  locale: string;
  exploreLabel: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useSafeScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const imageAtStart = index % 2 === 0;

  const textX = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    imageAtStart
      ? locale === 'ar'
        ? [24, 0, -24]
        : [-24, 0, 24]
      : locale === 'ar'
        ? [-24, 0, 24]
        : [24, 0, -24],
  );

  return (
    <section
      ref={ref}
      className={cn(
        'relative flex items-center py-16 md:py-20 lg:py-24',
        index > 0 && 'border-t border-beige/30',
      )}
    >
      <div className="mx-auto grid w-full max-w-[90rem] items-center gap-10 px-8 lg:grid-cols-12 lg:gap-12">
        <div
          className={cn(
            'relative lg:col-span-7',
            imageAtStart ? 'lg:order-1' : 'lg:order-2',
          )}
        >
          <Link href={`/categories/${category.slug}`} className="group block">
            <div className="relative aspect-[3/4] overflow-hidden md:aspect-[4/5] lg:aspect-[3/4]">
              <LuxuryImage
                src={category.coverImage ?? defaultCategoryImage}
                alt={category.title}
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                parallax
                parallaxStrength={30}
                overlay
                className="transition-transform duration-[2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
              />
            </div>
          </Link>
        </div>

        <motion.div
          style={{ x: textX }}
          className={cn(
            'flex flex-col justify-center lg:col-span-5 lg:px-4 xl:px-10',
            imageAtStart ? 'lg:order-2' : 'lg:order-1',
          )}
        >
          <span className="type-section-label mb-4 text-gold uppercase">
            {String(index + 1).padStart(2, '0')}
          </span>
          <Link href={`/categories/${category.slug}`} className="group">
            <h3 className="type-editorial-title font-display mb-6 font-light text-charcoal transition-colors duration-700 group-hover:text-gold">
              {category.title}
            </h3>
          </Link>
          {category.shortDescription && (
            <p className="type-body-lead font-body mb-8 max-w-md text-soft-gray">
              {category.shortDescription}
            </p>
          )}
          <Link
            href={`/categories/${category.slug}`}
            className="btn-luxury btn-luxury-dark w-fit"
          >
            {exploreLabel}
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

export function CategoriesPreview({ categories }: CategoriesPreviewProps) {
  const t = useTranslations('home');
  const tc = useTranslations('categories');
  const locale = useLocale();

  const items = categories;

  return (
    <div className="bg-warm-white">
      <div className="section-spacing-intro mx-auto max-w-[90rem] px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 1.4, ease: luxuryEase }}
        >
          <SectionLabel>{t('categoriesTitle')}</SectionLabel>
          <SectionHeading className="mx-auto max-w-4xl">
            {t('categoriesSubtitle')}
          </SectionHeading>
        </motion.div>
      </div>

      {items.map((category, index) => (
        <EditorialBlock
          key={category.id}
          category={category}
          index={index}
          locale={locale}
          exploreLabel={tc('explore')}
        />
      ))}

      <div className="section-spacing-tight pb-4 text-center">
        <Link href="/categories" className="btn-luxury btn-luxury-dark">
          {t('viewAll')}
        </Link>
      </div>
    </div>
  );
}
