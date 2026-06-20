'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { AuthProvider, useAuth } from '@/components/admin/AuthProvider';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminToastProvider } from '@/components/admin/AdminToast';
import { adminAr } from '@/lib/admin-i18n';

function AdminLayoutInner({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const isLoginPage = pathname === '/admin';

  useEffect(() => {
    if (!isLoading && !user && !isLoginPage) {
      router.push('/admin');
    }
  }, [user, isLoading, router, isLoginPage]);

  if (isLoading) {
    return (
      <div
        dir="rtl"
        lang="ar"
        className="flex min-h-screen items-center justify-center bg-warm-white font-arabic"
      >
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-gold border-t-transparent" />
        <span className="sr-only">{adminAr.loading}</span>
      </div>
    );
  }

  if (!user) {
    return (
      <div dir="rtl" lang="ar" className="font-arabic">
        {children}
      </div>
    );
  }

  return (
    <div dir="rtl" lang="ar" className="min-h-screen bg-warm-white font-arabic">
      <AdminSidebar />
      <main className="mr-64 min-h-screen p-8">{children}</main>
    </div>
  );
}

export default function AdminLayoutClient({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <AdminToastProvider>
        <AdminLayoutInner>{children}</AdminLayoutInner>
      </AdminToastProvider>
    </AuthProvider>
  );
}
