import { routing, type Locale } from '@/i18n/routing';

export const DYNAMIC_CONTENT_SEGMENTS = {
  products: 'products',
  projects: 'projects',
  categories: 'categories',
  collections: 'categories',
} as const;

export type DynamicContentSegment = keyof typeof DYNAMIC_CONTENT_SEGMENTS;

export type ParsedDynamicRoute = {
  type: 'products' | 'projects' | 'categories';
  slug: string;
};

const DYNAMIC_PATTERN = /^\/(products|projects|categories|collections)\/([^/]+)\/?$/;

export function parseDynamicRoute(pathname: string): ParsedDynamicRoute | null {
  const normalized = pathname.split('?')[0].replace(/\/$/, '') || '/';
  const match = normalized.match(DYNAMIC_PATTERN);
  if (!match) return null;

  const segment = match[1] as DynamicContentSegment;
  const slug = decodeURIComponent(match[2]);
  const type = DYNAMIC_CONTENT_SEGMENTS[segment];

  return { type, slug };
}

export function buildDynamicPath(
  type: ParsedDynamicRoute['type'],
  slug: string,
): string {
  const encoded = encodeURIComponent(slug);
  return `/${type}/${encoded}`;
}

export function isLocale(value: string): value is Locale {
  return routing.locales.includes(value as Locale);
}
