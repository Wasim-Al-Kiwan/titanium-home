import type { Metadata } from 'next';
import { routing, type Locale } from '@/i18n/routing';
import { SITE_NAME, SITE_OG_IMAGE, SITE_URL } from './site';

type SiteMetadataOptions = {
  title: string;
  description: string;
  locale?: string;
  path?: string;
  image?: string;
  imageAlt?: string;
  alternatePaths?: Partial<Record<Locale, string>>;
};

function normalizePath(path: string): string {
  if (!path || path === '/') return '';
  return path.startsWith('/') ? path : `/${path}`;
}

function localePath(locale: Locale, path: string): string {
  const normalized = normalizePath(path);
  return normalized ? `/${locale}${normalized}` : `/${locale}`;
}

export function createSiteMetadata({
  title,
  description,
  locale,
  path = '',
  image = SITE_OG_IMAGE,
  imageAlt = SITE_NAME,
  alternatePaths,
}: SiteMetadataOptions): Metadata {
  const normalizedPath = normalizePath(path);
  const url = `${SITE_URL}${normalizedPath}`;

  const languages: Record<string, string> = {};
  if (alternatePaths) {
    for (const loc of routing.locales) {
      const altPath = alternatePaths[loc];
      if (altPath) {
        languages[loc] = `${SITE_URL}${localePath(loc, altPath)}`;
      }
    }
  } else if (locale) {
    languages[locale] = url;
  }

  return {
    title,
    description,
    applicationName: SITE_NAME,
    alternates: {
      canonical: url,
      ...(Object.keys(languages).length > 0 ? { languages } : {}),
    },
    openGraph: {
      type: 'website',
      url,
      title,
      description,
      siteName: SITE_NAME,
      locale: locale === 'ar' ? 'ar_SY' : 'en_US',
      images: [
        {
          url: image,
          alt: imageAlt,
        },
      ],
    },
    twitter: {
      card: 'summary',
      title,
      description,
      images: [image],
    },
  };
}

export const rootMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  icons: {
    icon: [{ url: '/logo.png', type: 'image/png' }],
    apple: [{ url: '/logo.png', type: 'image/png' }],
    shortcut: ['/logo.png'],
  },
  manifest: '/manifest.webmanifest',
};
