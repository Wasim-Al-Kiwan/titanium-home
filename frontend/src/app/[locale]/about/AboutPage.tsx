'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { PageHero } from '@/components/ui/PageHero';
import Image from 'next/image';
import { images } from '@/lib/images';

export default function AboutPage() {
  const t = useTranslations('about');

  const values = [
    { title: t('value1Title'), text: t('value1Text') },
    { title: t('value2Title'), text: t('value2Text') },
    { title: t('value3Title'), text: t('value3Text') },
    { title: t('value4Title'), text: t('value4Text') },
  ];

  return (
    <>
      <PageHero title={t('title')} subtitle={t('subtitle')} />

      <section className="bg-warm-white py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="type-section-title mb-6 text-charcoal">{t('storyTitle')}</h2>
              <p className="type-body-lead mb-6 text-soft-gray">{t('storyP1')}</p>
              <p className="type-body-lead text-soft-gray">{t('storyP2')}</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative aspect-[4/3] overflow-hidden"
            >
              <Image
                src={images.about}
                alt={t('title')}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </motion.div>
          </div>
        </div>
      </section>

      <section className="bg-beige/20 py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="type-section-title mb-12 text-center text-charcoal"
          >
            {t('valuesTitle')}
          </motion.h2>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="border border-beige/40 bg-warm-white p-8"
              >
                <h3 className="type-card-title mb-4 text-charcoal">{value.title}</h3>
                <p className="type-body text-soft-gray">{value.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-charcoal py-16 text-warm-white md:py-24">
        <div className="mx-auto max-w-4xl px-6 text-center lg:px-8">
          <motion.blockquote
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="type-display-quote font-display italic text-beige"
          >
            &ldquo;{t('quote')}&rdquo;
          </motion.blockquote>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="type-section-label mt-8 text-gold uppercase"
          >
            {t('quoteAuthor')}
          </motion.p>
        </div>
      </section>
    </>
  );
}
