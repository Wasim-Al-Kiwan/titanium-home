'use client';

import { useTranslations } from 'next-intl';
import { MessageCircle, Phone } from 'lucide-react';
import { SITE_PHONES, SITE_WHATSAPP } from '@/lib/site';

export function ContactActions() {
  const t = useTranslations('contact');
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP ?? SITE_WHATSAPP;
  const phoneLabels = [t('phone1Label'), t('phone2Label')] as const;

  return (
    <div className="rounded-sm border border-beige/60 bg-warm-white p-5 md:p-6">
      <h3 className="font-display mb-1 text-xl text-charcoal md:text-2xl">
        {t('contactDirectTitle')}
      </h3>
      <p className="type-body-lead font-body mb-5 text-charcoal/65">
        {t('contactDirectSubtitle')}
      </p>

      <div className="mb-5 grid gap-3 md:grid-cols-2">
        {SITE_PHONES.map((phone, index) => (
          <a
            key={phoneLabels[index]}
            href={`tel:${phone.tel}`}
            className="group flex items-center gap-3 rounded-sm border border-beige/40 px-4 py-3 transition-colors hover:border-gold/50 hover:bg-beige/20"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-charcoal/5 text-gold transition-colors group-hover:bg-gold/10">
              <Phone size={16} strokeWidth={1.5} />
            </span>
            <span className="flex min-w-0 flex-col gap-0.5 md:flex-row md:items-center md:gap-2">
              <span className="type-section-label shrink-0 text-soft-gray uppercase">
                {phoneLabels[index]}
              </span>
              <span className="font-display text-lg text-charcoal transition-colors group-hover:text-gold md:text-xl">
                {phone.display}
              </span>
            </span>
          </a>
        ))}
      </div>

      <div className="flex justify-center">
        <a
          href={`https://wa.me/${whatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-luxury btn-luxury-dark inline-flex items-center justify-center gap-2"
        >
          <MessageCircle size={18} />
          {t('whatsapp')}
        </a>
      </div>
    </div>
  );
}
