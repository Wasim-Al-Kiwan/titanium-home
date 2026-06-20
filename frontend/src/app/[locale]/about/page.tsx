import { getTranslations, setRequestLocale } from 'next-intl/server';
import { createSiteMetadata } from '@/lib/metadata';
import { SITE_NAME } from '@/lib/site';
import AboutPage from './AboutPage';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'about' });
  return createSiteMetadata({
    title: `${t('title')} | ${SITE_NAME}`,
    description: t('subtitle'),
    locale,
    path: `/${locale}/about`,
  });
}

export default async function AboutRoute({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AboutPage />;
}
