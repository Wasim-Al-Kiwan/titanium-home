import { api } from './api';
import type { ParsedDynamicRoute } from './content-routes';

export type ResolveSlugResult = {
  entityId: string | null;
  slug: string | null;
  alternateSlugs: Record<string, string>;
  available: boolean;
};

export type AlternateSlugs = Record<string, string>;

export async function resolveContentSlug(
  type: ParsedDynamicRoute['type'],
  slug: string,
  options: { lang?: string; fromLang?: string; toLang?: string },
): Promise<ResolveSlugResult> {
  try {
    const { data } = await api.get<ResolveSlugResult>('/i18n/resolve', {
      params: {
        type,
        slug,
        ...(options.lang ? { lang: options.lang } : {}),
        ...(options.fromLang ? { fromLang: options.fromLang } : {}),
        ...(options.toLang ? { toLang: options.toLang } : {}),
      },
    });
    return data;
  } catch {
    return {
      entityId: null,
      slug: null,
      alternateSlugs: {},
      available: false,
    };
  }
}
