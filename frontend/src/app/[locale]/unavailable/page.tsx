import { setRequestLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';

export default async function UnavailableContentPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('unavailable');

  return (
    <section className="flex min-h-[70vh] items-center bg-warm-white pt-28 pb-24 md:pt-32">
      <div className="mx-auto max-w-2xl px-6 text-center lg:px-8">
        <p className="type-section-label mb-6 text-gold uppercase">{t('label')}</p>
        <h1 className="type-page-title font-display mb-8 text-charcoal">{t('title')}</h1>
        <p className="type-body-lead mb-12 text-charcoal/80">{t('description')}</p>
        <Link href="/" className="btn-luxury btn-luxury-dark">
          {t('backHome')}
        </Link>
      </div>
    </section>
  );
}
