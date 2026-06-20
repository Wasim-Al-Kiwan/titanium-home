import type { Metadata } from 'next';
import { createSiteMetadata } from '@/lib/metadata';
import { SITE_NAME } from '@/lib/site';
import AdminLayoutClient from './AdminLayoutClient';

export const metadata: Metadata = createSiteMetadata({
  title: `${SITE_NAME} Admin`,
  description: 'TITANIUM HOME administration dashboard',
  path: '/admin',
});

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminLayoutClient>{children}</AdminLayoutClient>;
}
