import './globals.css';
import type { Metadata } from 'next';
import {
  Cormorant_Garamond,
  Inter,
  Noto_Sans_Arabic,
  Amiri,
} from 'next/font/google';
import { rootMetadata } from '@/lib/metadata';

export const metadata: Metadata = rootMetadata;

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-display-en',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-body-en',
  display: 'swap',
});

const notoArabic = Noto_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['300', '400', '500'],
  variable: '--font-body-ar',
  display: 'swap',
});

const amiri = Amiri({
  subsets: ['arabic'],
  weight: ['400', '700'],
  variable: '--font-display-ar',
  display: 'swap',
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${cormorant.variable} ${inter.variable} ${notoArabic.variable} ${amiri.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
