'use client';

import { useState } from 'react';
import { useLocale } from 'next-intl';
import { useRouter, usePathname } from '@/i18n/navigation';
import { routing, type Locale } from '@/i18n/routing';
import { resolveLocaleSwitchPath } from '@/lib/locale-switch';
import { cn } from '@/lib/utils';

const LOCALE_KEY = 'preferred-locale';

interface LanguageSwitcherProps {
  variant?: 'light' | 'dark';
}

export function LanguageSwitcher({ variant = 'dark' }: LanguageSwitcherProps) {
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const [switching, setSwitching] = useState(false);
  const isLight = variant === 'light';

  const persistLocale = (newLocale: Locale) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(LOCALE_KEY, newLocale);
      document.cookie = `NEXT_LOCALE=${newLocale};path=/;max-age=31536000;SameSite=Lax`;
    }
  };

  const switchLocale = async (newLocale: Locale) => {
    if (newLocale === locale || switching) return;

    setSwitching(true);
    try {
      persistLocale(newLocale);

      const result = await resolveLocaleSwitchPath(pathname, locale, newLocale);

      switch (result.kind) {
        case 'unavailable':
          router.replace('/unavailable', { locale: newLocale });
          break;
        case 'home':
          router.replace('/', { locale: newLocale });
          break;
        case 'dynamic':
        case 'static':
          router.replace(result.path, { locale: newLocale });
          break;
      }
    } finally {
      setSwitching(false);
    }
  };

  return (
    <div
      className={cn(
        'flex items-center gap-1 rounded-full border p-1 backdrop-blur-sm',
        isLight
          ? 'border-warm-white/30 bg-charcoal/30'
          : 'border-charcoal/10 bg-warm-white/80',
        switching && 'pointer-events-none opacity-70',
      )}
      aria-busy={switching}
    >
      {routing.locales.map((loc) => (
        <button
          key={loc}
          type="button"
          disabled={switching}
          onClick={() => switchLocale(loc)}
          className={cn(
            'rounded-full px-4 py-1.5 text-sm font-medium tracking-wider uppercase transition-all duration-300',
            locale === loc
              ? isLight
                ? 'bg-warm-white text-charcoal'
                : 'bg-charcoal text-warm-white'
              : isLight
                ? 'text-warm-white/80 hover:text-warm-white'
                : 'text-soft-gray hover:text-charcoal',
          )}
          aria-label={loc === 'en' ? 'English' : 'العربية'}
          aria-pressed={locale === loc}
        >
          {loc === 'en' ? 'EN' : 'AR'}
        </button>
      ))}
    </div>
  );
}
