import { setRequestLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { PageHero } from '@/components/ui/PageHero';
import { fetchProjects } from '@/lib/api';
import { defaultProjectImage } from '@/lib/images';
import { projectTypeLabels } from '@/lib/utils';
import { createSiteMetadata } from '@/lib/metadata';
import { SITE_NAME } from '@/lib/site';
import { MediaAsset, MediaAssetType } from '@/components/ui/MediaAsset';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'projects' });
  const title = `${t('title')} | ${SITE_NAME}`;
  return createSiteMetadata({
    title,
    description: t('subtitle'),
    locale,
    path: `/${locale}/projects`,
  });
}

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('projects');
  const projects = await fetchProjects(locale);

  return (
    <>
      <PageHero title={t('title')} subtitle={t('subtitle')} />
      <section className="bg-warm-white py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project: {
              id: string;
              title: string;
              slug: string;
              coverImage?: string;
              primaryMedia?: { url: string; type: MediaAssetType } | null;
              description?: string;
              type: string;
              location?: string;
              year?: number;
            }) => {
              const hero = project.primaryMedia ?? {
                url: project.coverImage ?? defaultProjectImage,
                type: 'IMAGE' as MediaAssetType,
              };
              return (
              <Link
                key={project.id}
                href={`/projects/${project.slug}`}
                className="group block"
              >
                <div className="relative mb-4 aspect-[4/5] overflow-hidden">
                  <MediaAsset
                    url={hero.url}
                    type={hero.type}
                    alt={project.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="transition-transform duration-700 group-hover:scale-105"
                    muted
                    loop
                    autoPlay={hero.type === 'VIDEO'}
                  />
                </div>
                <span className="type-section-label text-gold uppercase">
                  {projectTypeLabels[project.type]?.[locale as 'en' | 'ar'] ?? project.type}
                </span>
                <h2 className="type-editorial-title font-display mt-3 text-charcoal transition-colors group-hover:text-gold">
                  {project.title}
                </h2>
                {project.location && (
                  <p className="type-body-lead mt-2 text-soft-gray">{project.location}</p>
                )}
                {project.year && (
                  <p className="text-xs text-soft-gray">{project.year}</p>
                )}
              </Link>
            );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
