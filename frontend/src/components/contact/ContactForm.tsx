'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { submitContact } from '@/lib/api';
import { SITE_WHATSAPP } from '@/lib/site';
import { MessageCircle } from 'lucide-react';

export function ContactForm() {
  const t = useTranslations('contact');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    try {
      await submitContact(form);
      setStatus('success');
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch {
      setStatus('error');
    }
  };

  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP ?? SITE_WHATSAPP;

  return (
    <div>
      <form onSubmit={handleSubmit} className="space-y-6">
        <h3 className="font-display mb-6 text-2xl text-charcoal">{t('formTitle')}</h3>

        <div className="grid gap-6 md:grid-cols-2">
          {[
            { key: 'name', type: 'text', label: t('name'), required: true },
            { key: 'email', type: 'email', label: t('email'), required: true },
            { key: 'phone', type: 'tel', label: t('phone'), required: false },
            { key: 'subject', type: 'text', label: t('subject'), required: false },
          ].map((field) => (
            <div key={field.key} className={field.key === 'subject' ? 'md:col-span-2' : ''}>
              <label className="mb-2 block text-xs tracking-widest text-soft-gray uppercase">
                {field.label}
              </label>
              <input
                type={field.type}
                required={field.required}
                value={form[field.key as keyof typeof form]}
                onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                className="w-full border-b border-beige bg-transparent py-3 text-charcoal outline-none transition-colors focus:border-gold"
              />
            </div>
          ))}
        </div>

        <div>
          <label className="mb-2 block text-xs tracking-widest text-soft-gray uppercase">
            {t('message')}
          </label>
          <textarea
            required
            rows={5}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="w-full resize-none border-b border-beige bg-transparent py-3 text-charcoal outline-none transition-colors focus:border-gold"
          />
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <button
            type="submit"
            disabled={status === 'loading'}
            className="btn-luxury btn-luxury-dark disabled:opacity-50"
          >
            {status === 'loading' ? t('submitting') : t('submit')}
          </button>

          <a
            href={`https://wa.me/${whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-luxury inline-flex items-center gap-2"
          >
            <MessageCircle size={16} />
            {t('whatsapp')}
          </a>
        </div>

        {status === 'success' && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-gold">
            {t('success')}
          </motion.p>
        )}
        {status === 'error' && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-600">
            {t('error')}
          </motion.p>
        )}
      </form>
    </div>
  );
}
