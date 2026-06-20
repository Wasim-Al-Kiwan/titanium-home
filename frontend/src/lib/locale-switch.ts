import { routing, type Locale } from '@/i18n/routing';
import {
  buildDynamicPath,
  parseDynamicRoute,
  type ParsedDynamicRoute,
} from './content-routes';
import { resolveContentSlug } from './i18n-resolve';

export type LocaleSwitchResult =
  | { kind: 'static'; path: string }
  | { kind: 'dynamic'; path: string }
  | { kind: 'unavailable' }
  | { kind: 'home' };

export async function resolveLocaleSwitchPath(
  pathname: string,
  fromLocale: Locale,
  toLocale: Locale,
): Promise<LocaleSwitchResult> {
  const dynamic = parseDynamicRoute(pathname);

  if (!dynamic) {
    return { kind: 'static', path: pathname || '/' };
  }

  const result = await resolveContentSlug(dynamic.type, dynamic.slug, {
    fromLang: fromLocale,
    toLang: toLocale,
  });

  if (!result.entityId) {
    return { kind: 'home' };
  }

  if (!result.available || !result.slug) {
    return { kind: 'unavailable' };
  }

  return {
    kind: 'dynamic',
    path: buildDynamicPath(dynamic.type, result.slug),
  };
}

export async function resolveContentForLocale(
  type: ParsedDynamicRoute['type'],
  slug: string,
  locale: Locale,
): Promise<{
  resolvedSlug: string | null;
  alternateSlugs: Record<string, string>;
  shouldRedirect: boolean;
  unavailable: boolean;
}> {
  const direct = await resolveContentSlug(type, slug, {
    fromLang: locale,
    lang: locale,
  });

  if (direct.available && direct.slug) {
    return {
      resolvedSlug: direct.slug,
      alternateSlugs: direct.alternateSlugs,
      shouldRedirect: direct.slug !== decodeURIComponent(slug),
      unavailable: false,
    };
  }

  const crossLang = await resolveContentSlug(type, slug, { lang: locale });

  if (!crossLang.entityId) {
    return {
      resolvedSlug: null,
      alternateSlugs: {},
      shouldRedirect: false,
      unavailable: true,
    };
  }

  if (!crossLang.available || !crossLang.slug) {
    return {
      resolvedSlug: null,
      alternateSlugs: crossLang.alternateSlugs,
      shouldRedirect: false,
      unavailable: true,
    };
  }

  return {
    resolvedSlug: crossLang.slug,
    alternateSlugs: crossLang.alternateSlugs,
    shouldRedirect: true,
    unavailable: false,
  };
}

export function buildHreflangAlternates(
  type: ParsedDynamicRoute['type'],
  alternateSlugs: Record<string, string>,
): Array<{ locale: Locale; path: string }> {
  return routing.locales
    .filter((locale) => alternateSlugs[locale])
    .map((locale) => ({
      locale,
      path: buildDynamicPath(type, alternateSlugs[locale]),
    }));
}
