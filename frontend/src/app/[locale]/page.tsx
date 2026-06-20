import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { HeroSection } from '@/components/home/HeroSection';
import { CategoriesPreview } from '@/components/home/CategoriesPreview';
import { InspirationGallery } from '@/components/home/InspirationGallery';
import { FeaturedProjects } from '@/components/home/FeaturedProjects';
import { TestimonialsSection } from '@/components/home/TestimonialsSection';
import { ContactCTA } from '@/components/home/ContactCTA';
import { createSiteMetadata } from '@/lib/metadata';
import {
  fetchCategories,
  fetchHeroSlides,
  fetchInspirationItems,
  fetchProjects,
  fetchTestimonials,
} from '@/lib/api';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'metadata' });
  return createSiteMetadata({
    title: t('title'),
    description: t('description'),
    locale,
    path: `/${locale}`,
  });
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [heroSlides, categories, projects, testimonials, inspirationItems] =
    await Promise.all([
      fetchHeroSlides(locale),
      fetchCategories(locale, true),
      fetchProjects(locale, true),
      fetchTestimonials(locale),
      fetchInspirationItems(),
    ]);

  return (
    <>
      <HeroSection slides={heroSlides} />
      <CategoriesPreview categories={categories} />
      <InspirationGallery items={inspirationItems} />
      <FeaturedProjects projects={projects} />
      <TestimonialsSection testimonials={testimonials} />
      <ContactCTA />
    </>
  );
}
