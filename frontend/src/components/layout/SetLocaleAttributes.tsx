'use client';

import { useEffect } from 'react';
import { useLocale } from 'next-intl';
import { getDirection } from '@/lib/utils';

export function SetLocaleAttributes() {
  const locale = useLocale();

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = getDirection(locale);
  }, [locale]);

  return null;
}
