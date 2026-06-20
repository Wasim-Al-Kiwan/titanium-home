import { setRequestLocale, getTranslations } from 'next-intl/server';
import { redirect } from '@/i18n/navigation';
import { Link } from '@/i18n/navigation';
import { fetchProductBySlug } from '@/lib/api';
import { ensureLocalizedSlug, alternatePathsFromSlugs, resolveSlugForMetadata } from '@/lib/content-page';
import { createSiteMetadata } from '@/lib/metadata';
import { SITE_NAME } from '@/lib/site';
import type { Locale } from '@/i18n/routing';
import { ProductMediaGallery } from '@/components/products/ProductMediaGallery';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const resolvedSlug = await resolveSlugForMetadata('products', slug, locale as Locale);
  const product = resolvedSlug
    ? await fetchProductBySlug(resolvedSlug, locale)
    : null;
  const alternatePaths = product?.alternateSlugs
    ? alternatePathsFromSlugs('products', product.alternateSlugs)
    : undefined;

  if (!product) {
    return createSiteMetadata({
      title: `Product | ${SITE_NAME}`,
      description: SITE_NAME,
      locale,
      path: `/${locale}/products/${resolvedSlug}`,
    });
  }
  return createSiteMetadata({
    title: `${product.title} | ${SITE_NAME}`,
    description: product.description ?? SITE_NAME,
    locale,
    path: `/${locale}/products/${product.slug}`,
    image: product.coverImage || undefined,
    imageAlt: product.title,
    alternatePaths,
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('products');

  const { slug: resolvedSlug } = await ensureLocalizedSlug(
    'products',
    slug,
    locale as Locale,
  );
  const product = await fetchProductBySlug(resolvedSlug, locale);
  if (!product) {
    redirect({ href: '/unavailable', locale: locale as Locale });
    return null;
  }

  const media = product.media ?? [];

  return (
    <>
      <section className="bg-warm-white pt-28 pb-8 md:pt-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <nav className="type-section-label mb-8 flex flex-wrap items-center gap-2 text-soft-gray uppercase">
            <Link href="/products" className="transition-colors hover:text-gold">
              {t('backToProducts')}
            </Link>
            {product.collection && (
              <>
                <span aria-hidden>/</span>
                <Link
                  href={`/categories/${product.collection.slug}`}
                  className="transition-colors hover:text-gold"
                >
                  {product.collection.title}
                </Link>
              </>
            )}
          </nav>
          <h1 className="type-page-title font-display text-charcoal">{product.title}</h1>
        </div>
      </section>

      <section className="bg-warm-white pb-16 md:pb-24">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <ProductMediaGallery
            media={media}
            title={product.title}
            fallbackImage={product.coverImage ?? undefined}
          />
        </div>
      </section>

      {(product.description || product.story) && (
        <section className="bg-beige/20 py-16 md:py-24">
          <div className="mx-auto max-w-3xl px-6 lg:px-8">
            {product.description && (
              <div className="mb-12">
                <h2 className="type-section-title font-display mb-6 text-center text-charcoal">
                  {t('description')}
                </h2>
                <p className="type-body-lead text-center text-charcoal/90">
                  {product.description}
                </p>
              </div>
            )}
            {product.story && (
              <div>
                <h2 className="type-section-title font-display mb-6 text-center text-charcoal">
                  {t('story')}
                </h2>
                <p className="leading-relaxed text-charcoal/80 italic">{product.story}</p>
              </div>
            )}
          </div>
        </section>
      )}

      {product.collection && (
        <section className="border-t border-beige/40 bg-warm-white py-12">
          <div className="mx-auto max-w-7xl px-6 text-center lg:px-8">
            <Link
              href={`/categories/${product.collection.slug}`}
              className="type-section-label text-charcoal uppercase transition-colors hover:text-gold"
            >
              ← {t('backToCategory')}: {product.collection.title}
            </Link>
          </div>
        </section>
      )}
    </>
  );
}
