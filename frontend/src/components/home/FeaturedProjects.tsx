'use client';

import { useRef } from 'react';
import { motion, useTransform } from 'framer-motion';
import { Link } from '@/i18n/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { LuxuryImage } from '@/components/ui/LuxuryImage';
import { MediaAsset, MediaAssetType } from '@/components/ui/MediaAsset';
import { SectionLabel, SectionHeading } from '@/components/ui/SectionReveal';
import { images, defaultProjectImage } from '@/lib/images';
import { projectTypeLabels } from '@/lib/utils';
import { luxuryEase } from '@/lib/motion';
import { useSafeScroll } from '@/lib/use-safe-scroll';

interface Project {
  id: string;
  title: string;
  slug: string;
  coverImage?: string | null;
  primaryMedia?: { url: string; type: MediaAssetType } | null;
  description?: string | null;
  type: string;
  location?: string | null;
}

interface FeaturedProjectsProps {
  projects: Project[];
}

const fallbackProjects = [
  {
    id: '1',
    title: 'Al-Malki Villa',
    slug: 'al-malki-villa',
    coverImage: images.project1,
    description:
      'A complete interior transformation of a luxury villa in the heart of Damascus — where Mediterranean light meets bespoke craftsmanship.',
    type: 'VILLA',
    location: 'Damascus, Syria',
  },
  {
    id: '2',
    title: 'Old Aleppo Penthouse',
    slug: 'old-aleppo-penthouse',
    coverImage: images.project2,
    description:
      'Modern penthouse overlooking the historic citadel, curated textures, and furniture that frames Aleppo\'s timeless skyline.',
    type: 'APARTMENT',
    location: 'Aleppo, Syria',
  },
];

function CaseStudyBlock({
  project,
  index,
  locale,
  t,
}: {
  project: Project;
  index: number;
  locale: 'en' | 'ar';
  t: ReturnType<typeof useTranslations>;
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useSafeScroll({
    target: ref,
    offset: ['start end', 'center center'],
  });
  const opacity = useTransform(scrollYProgress, [0, 0.4, 1], [0.4, 1, 1]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [0.95, 1]);
  const hero = project.primaryMedia ?? {
    url: project.coverImage ?? defaultProjectImage,
    type: 'IMAGE' as MediaAssetType,
  };
  const isVideo = hero.type === 'VIDEO';

  return (
    <motion.article
      ref={ref}
      style={{ opacity, scale }}
      className="relative overflow-hidden"
    >
      <Link href={`/projects/${project.slug}`} className="group block h-full">
        <div className="relative h-[55svh] min-h-[380px] w-full overflow-hidden md:h-[60svh] md:min-h-[420px]">
          {isVideo ? (
            <MediaAsset
              url={hero.url}
              type="VIDEO"
              alt={project.title}
              fill
              sizes="100vw"
              muted
              loop
              autoPlay
            />
          ) : (
            <LuxuryImage
              src={hero.url}
              alt={project.title}
              fill
              sizes="100vw"
              parallax
              parallaxStrength={50}
              overlay
              className="transition-transform duration-[2.5s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/30 to-transparent" />
        </div>

        <div className="relative -mt-24 mx-auto max-w-[90rem] px-8 pb-16 md:-mt-28">
          <div className="max-w-2xl bg-warm-white/95 p-8 backdrop-blur-md md:p-12">
            <span className="type-section-label mb-4 block text-gold uppercase">
              {projectTypeLabels[project.type]?.[locale] ?? project.type}
              {project.location && ` · ${project.location}`}
            </span>
            <h3 className="type-editorial-title font-display mb-5 font-light text-charcoal transition-colors duration-700 group-hover:text-gold">
              {project.title}
            </h3>
            {project.description && (
              <p className="type-body-lead font-body mb-6 text-soft-gray">
                {project.description}
              </p>
            )}
            <span className="type-section-label text-charcoal uppercase transition-colors duration-500 group-hover:text-gold">
              {t('viewProject')} {locale === 'ar' ? '←' : '→'}
            </span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}

export function FeaturedProjects({ projects }: FeaturedProjectsProps) {
  const t = useTranslations('home');
  const locale = useLocale() as 'en' | 'ar';
  const items = projects.length > 0 ? projects : fallbackProjects;

  return (
    <section className="bg-beige/20">
      <div className="section-spacing-intro mx-auto max-w-[90rem] px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1.4, ease: luxuryEase }}
        >
          <SectionLabel>{t('projectsTitle')}</SectionLabel>
          <SectionHeading className="mx-auto max-w-4xl">{t('projectsSubtitle')}</SectionHeading>
        </motion.div>
      </div>

      <div className="space-y-12 md:space-y-16">
        {items.map((project, index) => (
          <CaseStudyBlock
            key={project.id}
            project={project}
            index={index}
            locale={locale}
            t={t}
          />
        ))}
      </div>
    </section>
  );
}
