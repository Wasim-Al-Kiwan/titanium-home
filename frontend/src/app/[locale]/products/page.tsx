import { setRequestLocale, getTranslations } from 'next-intl/server';
import { PageHero } from '@/components/ui/PageHero';
import { ProductGridCard } from '@/components/products/ProductGridCard';
import { fetchProducts } from '@/lib/api';
import { createSiteMetadata } from '@/lib/metadata';
import { SITE_NAME } from '@/lib/site';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'products' });
  const title = `${t('title')} | ${SITE_NAME}`;
  return createSiteMetadata({
    title,
    description: t('subtitle'),
    locale,
    path: `/${locale}/products`,
  });
}

export default async function ProductsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('products');
  const products = await fetchProducts(locale);

  return (
    <>
      <PageHero title={t('title')} subtitle={t('subtitle')} />
      <section className="bg-warm-white py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          {products.length === 0 ? (
            <p className="type-body-lead text-center text-soft-gray">{t('empty')}</p>
          ) : (
            <div className="grid grid-cols-2 gap-8 md:grid-cols-3 lg:grid-cols-4 lg:gap-10">
              {products.map((product) => (
                <ProductGridCard
                  key={product.id}
                  product={product}
                  viewLabel={t('viewProduct')}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
