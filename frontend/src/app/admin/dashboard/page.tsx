'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/components/admin/AuthProvider';
import {
  adminFetchProjects,
  adminFetchMessages,
  adminFetchTestimonials,
  api,
  setAuthToken,
} from '@/lib/api';
import { adminAr } from '@/lib/admin-i18n';
import { fetchAdminHeroSlides, fetchMediaLibrary } from '@/lib/admin-api';
import { Layers, FolderOpen, Mail, Star, Armchair, Image, Images } from 'lucide-react';

export default function AdminDashboard() {
  const { token } = useAuth();
  const d = adminAr.dashboard;
  const [stats, setStats] = useState({
    categories: 0,
    furniture: 0,
    projects: 0,
    messages: 0,
    testimonials: 0,
    hero: 0,
    media: 0,
  });

  useEffect(() => {
    if (!token) return;
    setAuthToken(token);
    Promise.all([
      api.get('/categories/admin/list'),
      api.get('/furniture/admin/all', { params: { lang: 'ar' } }),
      adminFetchProjects('ar', token),
      adminFetchMessages(token),
      adminFetchTestimonials('ar', token),
      fetchAdminHeroSlides(token),
      fetchMediaLibrary(token),
    ])
      .then(([categories, furniture, projects, messages, testimonials, hero, media]) => {
        setStats({
          categories: categories.data.length,
          furniture: furniture.data.length,
          projects: projects.length,
          messages: messages.length,
          testimonials: testimonials.length,
          hero: hero.length,
          media: media.length,
        });
      })
      .catch(() => {});
  }, [token]);

  const cards = [
    { label: d.categories, value: stats.categories, icon: Layers, href: '/admin/categories' },
    { label: d.furniture, value: stats.furniture, icon: Armchair, href: '/admin/furniture' },
    { label: d.projects, value: stats.projects, icon: FolderOpen, href: '/admin/projects' },
    { label: d.hero, value: stats.hero, icon: Image, href: '/admin/hero' },
    { label: d.media, value: stats.media, icon: Images, href: '/admin/media' },
    { label: d.messages, value: stats.messages, icon: Mail, href: '/admin/messages' },
    { label: d.testimonials, value: stats.testimonials, icon: Star, href: '/admin/testimonials' },
  ];

  return (
    <div dir="rtl" lang="ar">
      <h1 className="admin-section-title font-arabic">{d.title}</h1>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <a
              key={card.label}
              href={card.href}
              className="admin-card transition-shadow hover:shadow-md"
            >
              <div className="mb-4 flex items-center justify-between">
                <Icon size={24} className="text-gold" />
                <span className="font-display text-3xl text-charcoal">{card.value}</span>
              </div>
              <p className="text-sm text-soft-gray">{card.label}</p>
            </a>
          );
        })}
      </div>
    </div>
  );
}
