'use client';

import { useLocale } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { luxuryEase } from '@/lib/motion';

export function LocaleFade({ children }: { children: React.ReactNode }) {
  const locale = useLocale();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={locale}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.55, ease: luxuryEase }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
