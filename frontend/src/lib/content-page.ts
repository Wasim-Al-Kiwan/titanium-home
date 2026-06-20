import { redirect } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import type { ParsedDynamicRoute } from './content-routes';
import { buildDynamicPath } from './content-routes';
import { resolveContentForLocale } from './locale-switch';

export async function resolveSlugForMetadata(
  type: ParsedDynamicRoute['type'],
  slug: string,
  locale: Locale,
): Promise<string | null> {
  const resolution = await resolveContentForLocale(type, slug, locale);
  if (resolution.unavailable) return null;
  return resolution.resolvedSlug ?? decodeURIComponent(slug);
}

export async function ensureLocalizedSlug(
  type: ParsedDynamicRoute['type'],
  slug: string,
  locale: Locale,
): Promise<{
  slug: string;
  alternateSlugs: Record<string, string>;
}> {
  const resolution = await resolveContentForLocale(type, slug, locale);

  if (resolution.unavailable) {
    redirect({ href: '/unavailable', locale });
  }

  if (resolution.shouldRedirect && resolution.resolvedSlug) {
    redirect({
      href: buildDynamicPath(type, resolution.resolvedSlug),
      locale,
    });
  }

  return {
    slug: resolution.resolvedSlug ?? decodeURIComponent(slug),
    alternateSlugs: resolution.alternateSlugs,
  };
}

export function alternatePathsFromSlugs(
  type: ParsedDynamicRoute['type'],
  alternateSlugs: Record<string, string>,
): Partial<Record<Locale, string>> {
  const paths: Partial<Record<Locale, string>> = {};
  for (const [locale, altSlug] of Object.entries(alternateSlugs)) {
    if (locale === 'en' || locale === 'ar') {
      paths[locale] = buildDynamicPath(type, altSlug);
    }
  }
  return paths;
}
