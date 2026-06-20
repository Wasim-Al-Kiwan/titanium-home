import { setRequestLocale, getTranslations } from 'next-intl/server';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { PageHero } from '@/components/ui/PageHero';
import { fetchCategories } from '@/lib/api';
import { defaultCategoryImage } from '@/lib/images';
import { createSiteMetadata } from '@/lib/metadata';
import { SITE_NAME } from '@/lib/site';
import { ArrowUpRight } from 'lucide-react';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'categories' });
  const title = `${t('title')} | ${SITE_NAME}`;
  return createSiteMetadata({
    title,
    description: t('subtitle'),
    locale,
    path: `/${locale}/categories`,
  });
}

export default async function CategoriesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('categories');
  const categories = await fetchCategories(locale);

  return (
    <>
      <PageHero title={t('title')} subtitle={t('subtitle')} />
      <section className="bg-warm-white py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2">
            {categories.map((category: {
              id: string;
              title: string;
              slug: string;
              coverImage?: string;
              shortDescription?: string;
              itemCount?: number;
            }) => (
              <Link
                key={category.id}
                href={`/categories/${category.slug}`}
                className="group block"
              >
                <div className="relative mb-4 aspect-[16/10] overflow-hidden">
                  <Image
                    src={category.coverImage ?? defaultCategoryImage}
                    alt={category.title}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                </div>
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="type-editorial-title font-display text-charcoal transition-colors group-hover:text-gold">
                      {category.title}
                    </h2>
                    {category.shortDescription && (
                      <p className="type-body-lead mt-4 text-soft-gray">{category.shortDescription}</p>
                    )}
                    {category.itemCount !== undefined && (
                      <p className="type-section-label mt-4 text-gold uppercase">
                        {category.itemCount} {t('pieces')}
                      </p>
                    )}
                  </div>
                  <ArrowUpRight
                    size={20}
                    className="text-charcoal opacity-0 transition-all group-hover:opacity-100"
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
