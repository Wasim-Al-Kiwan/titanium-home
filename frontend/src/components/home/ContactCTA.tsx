'use client';

import { motion } from 'framer-motion';
import { Link } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { luxuryEase } from '@/lib/motion';
import { SITE_NAME } from '@/lib/site';

export function ContactCTA() {
  const t = useTranslations('home');

  return (
    <section className="relative overflow-hidden bg-charcoal section-spacing-tight">
      <div className="absolute inset-0 luxury-lighting opacity-40" />
      <div className="absolute inset-0 bg-gradient-to-br from-charcoal via-charcoal to-charcoal/90" />

      <div className="relative mx-auto max-w-3xl px-8 py-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1.6, ease: luxuryEase }}
        >
          <p className="type-section-label mb-6 text-gold uppercase">
            {SITE_NAME}
          </p>
          <h2 className="type-section-title font-display mb-8 font-light text-warm-white">
            {t('ctaTitle')}
          </h2>
          <p className="type-body-lead font-body mx-auto mb-10 text-beige/80">
            {t('ctaSubtitle')}
          </p>
          <Link href="/contact" className="btn-luxury border-gold text-gold hover:bg-gold hover:text-charcoal">
            {t('ctaButton')}
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
