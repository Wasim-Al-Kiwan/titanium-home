export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function mapTranslation<T extends { languageCode: string }>(
  translations: T[],
  languageCode: string,
): T | undefined {
  return (
    translations.find((t) => t.languageCode === languageCode) ??
    translations.find((t) => t.languageCode === 'en') ??
    translations[0]
  );
}

export function buildAlternateSlugs(
  translations: Array<{ languageCode: string; slug: string }>,
): Record<string, string> {
  return translations.reduce<Record<string, string>>((acc, t) => {
    acc[t.languageCode] = t.slug;
    return acc;
  }, {});
}
