import { setRequestLocale, getTranslations } from 'next-intl/server';
import Image from 'next/image';
import { redirect } from '@/i18n/navigation';
import { Link } from '@/i18n/navigation';
import { fetchCategoryBySlug } from '@/lib/api';
import { defaultCategoryImage } from '@/lib/images';
import { createSiteMetadata } from '@/lib/metadata';
import { SITE_NAME } from '@/lib/site';
import { ensureLocalizedSlug, alternatePathsFromSlugs, resolveSlugForMetadata } from '@/lib/content-page';
import type { Locale } from '@/i18n/routing';
import { ProductGridCard } from '@/components/products/ProductGridCard';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const resolvedSlug = await resolveSlugForMetadata('categories', slug, locale as Locale);
  const category = resolvedSlug
    ? await fetchCategoryBySlug(resolvedSlug, locale)
    : null;
  const alternatePaths = category?.alternateSlugs
    ? alternatePathsFromSlugs('categories', category.alternateSlugs)
    : undefined;

  if (!category) {
    return createSiteMetadata({
      title: `Category | ${SITE_NAME}`,
      description: SITE_NAME,
      locale,
      path: `/${locale}/categories/${resolvedSlug}`,
    });
  }
  return createSiteMetadata({
    title: `${category.title} | ${SITE_NAME}`,
    description: category.description ?? category.shortDescription ?? SITE_NAME,
    locale,
    path: `/${locale}/categories/${category.slug}`,
    image: category.coverImage || undefined,
    imageAlt: category.title,
    alternatePaths,
  });
}

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('categories');
  const tProducts = await getTranslations('products');

  const { slug: resolvedSlug } = await ensureLocalizedSlug(
    'categories',
    slug,
    locale as Locale,
  );
  const category = await fetchCategoryBySlug(resolvedSlug, locale);
  if (!category) {
    redirect({ href: '/unavailable', locale: locale as Locale });
    return null;
  }

  return (
    <>
      <section className="relative h-[70vh] min-h-[500px]">
        <Image
          src={category.coverImage ?? defaultCategoryImage}
          alt={category.title}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-charcoal/40" />
        <div className="absolute inset-0 flex items-end">
          <div className="mx-auto w-full max-w-7xl px-6 pb-16 lg:px-8">
            <Link
              href="/categories"
              className="type-section-label mb-8 inline-block text-beige uppercase hover:text-gold"
            >
              ← {t('backToCategories')}
            </Link>
            <h1 className="type-page-title font-display text-warm-white">
              {category.title}
            </h1>
          </div>
        </div>
      </section>

      {category.description && (
        <section className="bg-warm-white py-16 md:py-24">
          <div className="mx-auto max-w-3xl px-6 text-center lg:px-8">
            <p className="type-section-label mb-6 text-gold uppercase">
              {t('storyTitle')}
            </p>
            <p className="type-hero-lead mx-auto text-charcoal/90">
              {category.description}
            </p>
          </div>
        </section>
      )}

      {category.items?.length > 0 && (
        <section className="bg-beige/20 py-16 md:py-24">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <h2 className="type-section-title font-display mb-16 text-center text-charcoal">
              {t('productsInCategory')}
            </h2>
            <div className="grid grid-cols-2 gap-8 md:grid-cols-3 lg:grid-cols-4 lg:gap-10">
              {category.items.map((item: {
                id: string;
                title: string;
                slug: string;
                coverImage?: string;
                media?: Array<{ url: string; type?: 'IMAGE' | 'VIDEO'; isPrimary?: boolean }>;
                primaryMedia?: { url: string; type?: 'IMAGE' | 'VIDEO'; isPrimary?: boolean };
              }) => (
                <ProductGridCard
                  key={item.id}
                  product={item}
                  viewLabel={tProducts('viewProduct')}
                  fallbackImage={category.coverImage ?? defaultCategoryImage}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
