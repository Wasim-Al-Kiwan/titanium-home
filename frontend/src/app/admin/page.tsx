'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/admin/AuthProvider';
import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { luxuryEase } from '@/lib/motion';
import { adminAr } from '@/lib/admin-i18n';

export default function AdminLoginPage() {
  const { login, user, isLoading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isLoading && user) router.push('/admin/dashboard');
  }, [user, isLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(email, password);
    } catch {
      setError(adminAr.invalidCredentials);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      dir="rtl"
      lang="ar"
      className="flex min-h-screen items-center justify-center bg-charcoal px-6 font-arabic"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: luxuryEase }}
        className="w-full max-w-md border border-beige/20 bg-warm-white p-12"
      >
        <h1 className="admin-section-title text-center font-arabic">
          {adminAr.appName}
        </h1>
        <p className="mb-10 text-center text-sm text-soft-gray">
          {adminAr.appSubtitle}
        </p>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <label className="mb-3 block text-[0.65rem] tracking-[0.35em] text-soft-gray">
              {adminAr.email}
            </label>
            <input
              type="email"
              required
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="admin-input text-left"
            />
          </div>
          <div>
            <label className="mb-3 block text-[0.65rem] tracking-[0.35em] text-soft-gray">
              {adminAr.password}
            </label>
            <input
              type="password"
              required
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="admin-input text-left"
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="btn-luxury btn-luxury-dark w-full disabled:opacity-50"
          >
            {loading ? adminAr.signingIn : adminAr.login}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
