'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { SITE_NAME } from '@/lib/site';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { luxuryEase } from '@/lib/motion';

export function Header() {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const isHome = pathname === '/';
  const overHero = isHome && !scrolled;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const links = [
    { href: '/', label: t('home') },
    { href: '/categories', label: t('categories') },
    { href: '/products', label: t('products') },
    { href: '/projects', label: t('projects') },
    { href: '/about', label: t('about') },
    { href: '/contact', label: t('contact') },
  ];

  return (
    <header
      className={cn(
        'fixed top-0 right-0 left-0 z-50 transition-all duration-700',
        scrolled
          ? 'bg-warm-white/90 py-4 shadow-[0_1px_0_rgba(30,30,30,0.06)] backdrop-blur-xl'
          : 'bg-transparent py-6 md:py-8',
      )}
    >
      <div className="mx-auto flex max-w-[90rem] items-center justify-between px-8">
        <Link href="/" className="group">
          <Image
            src="/logo.png"
            alt={SITE_NAME}
            width={160}
            height={48}
            priority
            className="h-10 w-auto transition-opacity duration-700 group-hover:opacity-80 md:h-12"
          />
        </Link>

        <nav className="hidden items-center gap-8 xl:gap-10 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'type-nav-link uppercase transition-colors duration-500 hover:text-gold',
                overHero
                  ? pathname === link.href
                    ? 'nav-hero-readable text-gold'
                    : 'nav-hero-readable text-warm-white/95'
                  : pathname === link.href
                    ? 'text-gold'
                    : 'text-charcoal/75',
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-8 lg:flex">
          <LanguageSwitcher variant={overHero ? 'light' : 'dark'} />
          <Link
            href="/contact"
            className={cn(
              'btn-luxury uppercase transition-all duration-700',
              overHero
                ? 'nav-hero-readable border-warm-white/80 text-warm-white hover:bg-warm-white hover:text-charcoal'
                : 'btn-luxury-dark',
            )}
          >
            {t('visitShowroom')}
          </Link>
        </div>

        <div className="flex items-center gap-4 lg:hidden">
          <LanguageSwitcher variant={overHero ? 'light' : 'dark'} />
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className={cn(overHero ? 'text-warm-white' : 'text-charcoal')}
            aria-label="Menu"
          >
            {mobileOpen ? <X size={22} strokeWidth={1} /> : <Menu size={22} strokeWidth={1} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.6, ease: luxuryEase }}
            className="overflow-hidden bg-warm-white lg:hidden"
          >
            <nav className="flex flex-col gap-6 px-8 py-10">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="font-display text-2xl font-light text-charcoal md:text-3xl"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/contact"
                onClick={() => setMobileOpen(false)}
                className="btn-luxury btn-luxury-dark mt-4 text-center"
              >
                {t('visitShowroom')}
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
