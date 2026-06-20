import { setRequestLocale, getTranslations } from 'next-intl/server';
import { redirect } from '@/i18n/navigation';
import { Link } from '@/i18n/navigation';
import { fetchProjectBySlug } from '@/lib/api';
import { images } from '@/lib/images';
import { BeforeAfterSlider } from '@/components/ui/BeforeAfterSlider';
import { MediaAsset, MediaAssetType } from '@/components/ui/MediaAsset';
import { projectTypeLabels } from '@/lib/utils';
import { createSiteMetadata } from '@/lib/metadata';
import { SITE_NAME } from '@/lib/site';
import { ensureLocalizedSlug, alternatePathsFromSlugs, resolveSlugForMetadata } from '@/lib/content-page';
import type { Locale } from '@/i18n/routing';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const resolvedSlug = await resolveSlugForMetadata('projects', slug, locale as Locale);
  const project = resolvedSlug
    ? await fetchProjectBySlug(resolvedSlug, locale)
    : null;
  const alternatePaths = project?.alternateSlugs
    ? alternatePathsFromSlugs('projects', project.alternateSlugs)
    : undefined;

  if (!project) {
    return createSiteMetadata({
      title: `Project | ${SITE_NAME}`,
      description: SITE_NAME,
      locale,
      path: `/${locale}/projects/${resolvedSlug}`,
    });
  }
  return createSiteMetadata({
    title: `${project.title} | ${SITE_NAME}`,
    description: project.description ?? SITE_NAME,
    locale,
    path: `/${locale}/projects/${project.slug}`,
    image: project.coverImage || undefined,
    imageAlt: project.title,
    alternatePaths,
  });
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('projects');

  const { slug: resolvedSlug } = await ensureLocalizedSlug(
    'projects',
    slug,
    locale as Locale,
  );
  const project = await fetchProjectBySlug(resolvedSlug, locale);
  if (!project) {
    redirect({ href: '/unavailable', locale: locale as Locale });
    return null;
  }

  const before = project.beforeImages?.[0];
  const after = project.afterImages?.[0];
  const beforeImage = before?.url ?? images.before;
  const afterImage = after?.url ?? project.coverImage ?? images.after;
  const heroMedia = project.primaryMedia ?? {
    url: project.coverImage ?? afterImage,
    type: 'IMAGE' as MediaAssetType,
  };

  return (
    <>
      <section className="relative h-[70vh] min-h-[500px]">
        <MediaAsset
          url={heroMedia.url}
          type={heroMedia.type as MediaAssetType}
          alt={project.title}
          fill
          priority
          sizes="100vw"
          muted
          loop
          autoPlay={heroMedia.type === 'VIDEO'}
        />
        <div className="absolute inset-0 bg-charcoal/40" />
        <div className="absolute inset-0 flex items-end">
          <div className="mx-auto w-full max-w-7xl px-6 pb-16 lg:px-8">
            <Link
              href="/projects"
              className="type-section-label mb-8 inline-block text-beige uppercase hover:text-gold"
            >
              ← {t('backToProjects')}
            </Link>
            <span className="type-section-label mb-4 block text-gold uppercase">
              {projectTypeLabels[project.type]?.[locale as 'en' | 'ar'] ?? project.type}
            </span>
            <h1 className="type-page-title font-display text-warm-white">
              {project.title}
            </h1>
            <div className="type-body-lead mt-6 flex gap-8 text-beige/85">
              {project.location && (
                <span>
                  {t('location')}: {project.location}
                </span>
              )}
              {project.year && (
                <span>
                  {t('year')}: {project.year}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {project.description && (
        <section className="bg-warm-white py-16 md:py-24">
          <div className="mx-auto max-w-3xl px-6 text-center lg:px-8">
            <p className="text-lg leading-relaxed text-charcoal/90 md:text-xl">
              {project.description}
            </p>
          </div>
        </section>
      )}

      <section className="bg-beige/20 py-16 md:py-24">
        <div className="mx-auto max-w-5xl px-6 lg:px-8">
          <h2 className="type-section-title font-display mb-10 text-center text-charcoal">
            {t('beforeAfter')}
          </h2>
          <BeforeAfterSlider
            beforeImage={beforeImage}
            afterImage={afterImage}
            beforeType={before?.type as MediaAssetType | undefined}
            afterType={after?.type as MediaAssetType | undefined}
            beforeLabel={t('before')}
            afterLabel={t('after')}
          />
        </div>
      </section>

      {project.story && (
        <section className="bg-warm-white py-16 md:py-24">
          <div className="mx-auto max-w-3xl px-6 lg:px-8">
            <h2 className="type-section-title font-display mb-8 text-center text-charcoal">
              {t('storyTitle')}
            </h2>
            <p className="text-lg leading-relaxed text-charcoal/80">{project.story}</p>
          </div>
        </section>
      )}

      {project.images?.length > 0 && (
        <section className="bg-charcoal py-16 md:py-24">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <h2 className="type-section-title font-display mb-16 text-center text-warm-white">
              {t('galleryTitle')}
            </h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {project.images.map((img: {
                id: string;
                url: string;
                type?: MediaAssetType;
                caption?: string;
              }) => (
                <div key={img.id} className="relative aspect-[4/3] overflow-hidden">
                  <MediaAsset
                    url={img.url}
                    type={img.type}
                    alt={img.caption ?? project.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    controls={img.type === 'VIDEO'}
                    muted
                    loop
                    autoPlay={img.type === 'VIDEO'}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
