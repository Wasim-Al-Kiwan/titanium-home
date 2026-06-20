import { redirect } from 'next/navigation';

export default async function CollectionsRedirectPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  redirect(`/${locale}/categories`);
}
