import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { SetLocaleAttributes } from '@/components/layout/SetLocaleAttributes';
import { createSiteMetadata } from '@/lib/metadata';

import { LocaleFade } from '@/components/layout/LocaleFade';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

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

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as 'en' | 'ar')) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <NextIntlClientProvider messages={messages}>
      <SetLocaleAttributes />
      <Header />
      <LocaleFade>
        <main>{children}</main>
      </LocaleFade>
      <Footer />
    </NextIntlClientProvider>
  );
}
