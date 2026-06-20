import { setRequestLocale, getTranslations } from 'next-intl/server';
import { PageHero } from '@/components/ui/PageHero';
import { ContactActions } from '@/components/contact/ContactActions';
import { BranchLocation } from '@/components/contact/BranchLocation';
import { createSiteMetadata } from '@/lib/metadata';
import { SITE_NAME, SITE_BRANCHES } from '@/lib/site';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'contact' });
  const title = `${t('title')} | ${SITE_NAME}`;
  return createSiteMetadata({
    title,
    description: t('subtitle'),
    locale,
    path: `/${locale}/contact`,
  });
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('contact');

  const branches = [
    {
      ...SITE_BRANCHES[0],
      name: t('branchMidan'),
      address: t('addressMidan'),
    },
    {
      ...SITE_BRANCHES[1],
      name: t('branchAirport'),
      address: t('addressAirport'),
    },
  ];

  return (
    <>
      <PageHero title={t('title')} subtitle={t('subtitle')} compactBottom />
      <section className="bg-warm-white pb-10 md:pb-14">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto mb-8 max-w-4xl">
            <ContactActions />
          </div>

          <div>
            <h2 className="font-display mb-5 text-center text-2xl text-charcoal md:mb-6">
              {t('branchesTitle')}
            </h2>
            <div className="grid gap-5 lg:grid-cols-2 lg:gap-6">
              {branches.map((branch) => (
                <BranchLocation
                  key={branch.id}
                  name={branch.name}
                  address={branch.address}
                  mapEmbed={branch.mapEmbed}
                  mapLink={branch.mapLink}
                  openInMapsLabel={t('openInMaps')}
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
