'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { SectionLabel, SectionHeading } from '@/components/ui/SectionReveal';
import { luxuryEase, staggerContainer, fadeUp } from '@/lib/motion';

interface Testimonial {
  id: string;
  clientName: string;
  clientTitle?: string | null;
  content: string;
  rating: number;
}

interface TestimonialsSectionProps {
  testimonials: Testimonial[];
}

const fallbackTestimonials: Testimonial[] = [
  {
    id: '1',
    clientName: 'Sarah Al-Rashid',
    clientTitle: 'Interior Design Enthusiast',
    content:
      'An extraordinary experience from consultation to installation. The attention to detail exceeded all expectations.',
    rating: 5,
  },
  {
    id: '2',
    clientName: 'Mohammed Al-Farsi',
    clientTitle: 'Villa Owner, Dubai',
    content:
      'They transformed our villa into a masterpiece. Every piece of furniture tells a story.',
    rating: 5,
  },
];

export function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  const t = useTranslations('home');
  const items = testimonials.length > 0 ? testimonials : fallbackTestimonials;

  return (
    <section className="section-spacing bg-warm-white">
      <div className="mx-auto max-w-[90rem] px-8">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1.4, ease: luxuryEase }}
          className="mb-12 text-center md:mb-16"
        >
          <SectionLabel>{t('testimonialsTitle')}</SectionLabel>
          <SectionHeading className="mx-auto max-w-3xl">{t('testimonialsSubtitle')}</SectionHeading>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          className="grid gap-10 md:grid-cols-2 md:gap-12"
        >
          {items.map((item) => (
            <motion.blockquote
              key={item.id}
              variants={fadeUp}
              className="relative border-t border-beige pt-10"
            >
              <span className="font-display mb-6 block text-5xl leading-none text-gold/30 md:text-6xl">
                &ldquo;
              </span>
              <p className="type-body-lead font-body mb-8 text-lg font-light text-charcoal/85 md:text-xl">
                {item.content}
              </p>
              <footer className="border-t border-beige/50 pt-6">
                <cite className="font-display block text-xl not-italic text-charcoal md:text-2xl">
                  {item.clientName}
                </cite>
                {item.clientTitle && (
                  <p className="type-section-label mt-3 text-soft-gray uppercase">
                    {item.clientTitle}
                  </p>
                )}
              </footer>
            </motion.blockquote>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
