'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import {
  SITE_NAME,
  SITE_PHONE,
  SITE_PHONE_TEL,
  SITE_EMAIL,
  DEVELOPER_URL,
} from '@/lib/site';

export function Footer() {
  const t = useTranslations('footer');
  const tContact = useTranslations('contact');
  const nav = useTranslations('nav');

  const links = [
    { href: '/', label: nav('home') },
    { href: '/categories', label: nav('categories') },
    { href: '/projects', label: nav('projects') },
    { href: '/about', label: nav('about') },
    { href: '/contact', label: nav('contact') },
  ];

  return (
    <footer className="bg-charcoal text-warm-white">
      <div className="section-spacing mx-auto max-w-[90rem] px-8 pb-12">
        <div className="grid gap-16 md:grid-cols-12">
          <div className="md:col-span-5">
            <Image
              src="/logo.png"
              alt={SITE_NAME}
              width={140}
              height={42}
              className="mb-8 h-10 w-auto"
            />
            <p className="type-body-lead font-body max-w-sm text-beige/65">
              {t('tagline')}
            </p>
          </div>

          <div className="md:col-span-3">
            <h4 className="type-section-label mb-8 text-gold uppercase">
              {t('quickLinks')}
            </h4>
            <ul className="space-y-5">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="type-body-lead font-body text-beige/65 transition-colors duration-500 hover:text-gold"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h4 className="type-section-label mb-8 text-gold uppercase">
              {t('contactInfo')}
            </h4>
            <ul className="type-body-lead font-body space-y-4 text-beige/65">
              <li>
                <span className="type-section-label mb-1 block text-gold uppercase">
                  {tContact('branchMidan')}
                </span>
                {tContact('addressMidan')}
              </li>
              <li>
                <span className="type-section-label mb-1 block text-gold uppercase">
                  {tContact('branchAirport')}
                </span>
                {tContact('addressAirport')}
              </li>
              <li>
                <a
                  href={`tel:${SITE_PHONE_TEL}`}
                  className="transition-colors hover:text-gold"
                >
                  {SITE_PHONE}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${SITE_EMAIL}`}
                  className="transition-colors hover:text-gold"
                >
                  {SITE_EMAIL}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-20 border-t border-beige/10 pt-10">
          <div className="flex flex-col items-center gap-2 text-center md:items-start md:text-start">
            <p className="type-section-label text-beige/45 uppercase">
              &copy; {new Date().getFullYear()} {SITE_NAME} · {t('rights')}
            </p>
            <p className="type-section-label text-beige/45">
              {t('developedByPrefix')}{' '}
              <a
                href={DEVELOPER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gold transition-colors hover:text-beige"
              >
                {t('developerName')}
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
