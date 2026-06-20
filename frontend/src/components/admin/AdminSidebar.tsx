'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from './AuthProvider';
import { adminAr } from '@/lib/admin-i18n';
import {
  LayoutDashboard,
  Layers,
  Armchair,
  FolderOpen,
  Star,
  Image,
  Images,
  Sparkles,
  LogOut,
  Mail,
  ExternalLink,
} from 'lucide-react';

const navItems = [
  { href: '/admin/dashboard', icon: LayoutDashboard, label: adminAr.nav.dashboard },
  { href: '/admin/categories', icon: Layers, label: adminAr.nav.categories },
  { href: '/admin/furniture', icon: Armchair, label: adminAr.nav.furniture },
  { href: '/admin/projects', icon: FolderOpen, label: adminAr.nav.projects },
  { href: '/admin/hero', icon: Image, label: adminAr.nav.hero },
  { href: '/admin/inspiration', icon: Sparkles, label: adminAr.nav.inspiration },
  { href: '/admin/media', icon: Images, label: adminAr.nav.media },
  { href: '/admin/testimonials', icon: Star, label: adminAr.nav.testimonials },
  { href: '/admin/messages', icon: Mail, label: adminAr.nav.messages },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { logout, user } = useAuth();

  return (
    <aside className="fixed top-0 right-0 z-40 flex h-screen w-64 flex-col border-l border-beige/10 bg-charcoal text-warm-white">
      <div className="border-b border-beige/10 p-6 text-right">
        <Link
          href="/admin/dashboard"
          className="font-arabic text-xl font-semibold tracking-wide text-warm-white"
        >
          {adminAr.appName}
        </Link>
        {user && (
          <p className="mt-2 truncate text-xs text-beige/60" dir="ltr">
            {user.email}
          </p>
        )}
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href ||
            (item.href === '/admin/categories' &&
              pathname === '/admin/collections');
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded px-4 py-3 text-sm transition-colors ${
                active
                  ? 'bg-gold/20 text-gold'
                  : 'text-beige/70 hover:bg-beige/5 hover:text-warm-white'
              }`}
            >
              <Icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-beige/10 p-4">
        <Link
          href="/ar"
          className="mb-2 flex items-center gap-3 rounded px-4 py-3 text-sm text-beige/70 hover:text-warm-white"
        >
          <ExternalLink size={18} />
          {adminAr.viewSite}
        </Link>
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded px-4 py-3 text-sm text-beige/70 hover:text-red-400"
        >
          <LogOut size={18} />
          {adminAr.logout}
        </button>
      </div>
    </aside>
  );
}
