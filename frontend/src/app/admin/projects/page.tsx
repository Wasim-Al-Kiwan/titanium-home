'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/components/admin/AuthProvider';
import { useAdminToast } from '@/components/admin/AdminToast';
import {
  GalleryMediaItem,
  mapProjectMediaFromApi,
  MediaGalleryEditor,
} from '@/components/admin/MediaGalleryEditor';
import { getApiErrorMessage } from '@/lib/admin-api';
import { adminAr } from '@/lib/admin-i18n';
import { api, setAuthToken } from '@/lib/api';
import { Pencil, Plus } from 'lucide-react';

type ContentLang = 'en' | 'ar';

const emptyForm = {
  type: 'VILLA',
  location: '',
  year: new Date().getFullYear(),
  titleEn: '',
  titleAr: '',
  descEn: '',
  descAr: '',
  isFeatured: false,
  media: [] as GalleryMediaItem[],
};

export default function AdminProjectsPage() {
  const { token } = useAuth();
  const { showToast } = useAdminToast();
  const [lang, setLang] = useState<ContentLang>('ar');
  const [projects, setProjects] = useState<
    Array<{ id: string; title: string; slug: string; type: string; isFeatured: boolean }>
  >([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const load = useCallback(async () => {
    if (!token) return;
    setAuthToken(token);
    const { data } = await api.get('/projects/admin/all', { params: { lang } });
    setProjects(data);
  }, [token, lang]);

  useEffect(() => {
    load().catch(() => showToast(adminAr.messages.genericError, 'error'));
  }, [load, showToast]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const openCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const openEdit = async (id: string) => {
    if (!token) return;
    setAuthToken(token);
    try {
      const { data } = await api.get(`/projects/admin/${id}`);
      const ar = data.translations.find(
        (tr: { languageCode: string }) => tr.languageCode === 'ar',
      );
      const en = data.translations.find(
        (tr: { languageCode: string }) => tr.languageCode === 'en',
      );
      setForm({
        type: data.type,
        location: data.location ?? '',
        year: data.year ?? new Date().getFullYear(),
        titleAr: ar?.title ?? '',
        titleEn: en?.title ?? '',
        descAr: ar?.description ?? '',
        descEn: en?.description ?? '',
        isFeatured: data.isFeatured ?? false,
        media: mapProjectMediaFromApi(data.images),
      });
      setEditingId(id);
      setShowForm(true);
    } catch {
      showToast(adminAr.messages.genericError, 'error');
    }
  };

  const buildPayload = () => ({
    type: form.type,
    location: form.location || undefined,
    year: form.year,
    isPublished: true,
    isFeatured: form.isFeatured,
    images: form.media.map((item, index) => ({
      url: item.url,
      type: item.type,
      sortOrder: index,
      isPrimary: item.isPrimary,
      isBefore: item.isBefore ?? false,
      isAfter: item.isAfter ?? false,
    })),
    translations: [
      {
        languageCode: 'en',
        title: form.titleEn,
        description: form.descEn || undefined,
      },
      {
        languageCode: 'ar',
        title: form.titleAr,
        description: form.descAr || undefined,
      },
    ],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    if (form.media.length === 0) {
      showToast(adminAr.media.empty, 'error');
      return;
    }
    setAuthToken(token);
    try {
      if (editingId) {
        await api.patch(`/projects/${editingId}`, buildPayload());
        showToast('تم تحديث المشروع بنجاح');
      } else {
        await api.post('/projects', buildPayload());
        showToast('تم إضافة المشروع بنجاح');
      }
      resetForm();
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, adminAr.messages.genericError), 'error');
    }
  };

  const handleToggleFeatured = async (id: string, isFeatured: boolean) => {
    if (!token) return;
    setAuthToken(token);
    try {
      await api.patch(`/projects/${id}`, { isFeatured: !isFeatured });
      setProjects((prev) =>
        prev.map((p) =>
          p.id === id ? { ...p, isFeatured: !isFeatured } : p,
        ),
      );
      showToast(adminAr.messages.featuredUpdated);
    } catch (err) {
      showToast(getApiErrorMessage(err, adminAr.messages.genericError), 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!token || !confirm('هل أنت متأكد من الحذف؟')) return;
    setAuthToken(token);
    try {
      await api.delete(`/projects/${id}`);
      if (editingId === id) resetForm();
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, adminAr.messages.genericError), 'error');
    }
  };

  return (
    <div dir="rtl" lang="ar">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="admin-section-title mb-0 font-arabic">
          {adminAr.nav.projects}
        </h1>
        <div className="flex gap-3">
          <div className="flex rounded border border-beige">
            {(['ar', 'en'] as ContentLang[]).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                className={`px-4 py-2 text-xs ${
                  lang === l ? 'bg-charcoal text-warm-white' : 'text-charcoal'
                }`}
              >
                {l === 'ar' ? 'عربي' : 'EN'}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="flex items-center gap-2 bg-charcoal px-5 py-2.5 text-sm text-warm-white"
          >
            <Plus size={16} />
            {adminAr.add}
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="admin-card mb-8 space-y-4">
          <h2 className="font-arabic text-lg text-charcoal">
            {editingId ? adminAr.edit : adminAr.add}
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs text-soft-gray">العنوان (عربي)</label>
              <input
                required
                value={form.titleAr}
                onChange={(e) => setForm({ ...form, titleAr: e.target.value })}
                className="admin-input font-arabic"
              />
            </div>
            <div>
              <label className="mb-2 block text-xs text-soft-gray">Title (EN)</label>
              <input
                required
                dir="ltr"
                value={form.titleEn}
                onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
                className="admin-input text-left"
              />
            </div>
            <div className="md:col-span-2">
              <label className="mb-2 block text-xs text-soft-gray">الوصف (عربي)</label>
              <textarea
                rows={2}
                value={form.descAr}
                onChange={(e) => setForm({ ...form, descAr: e.target.value })}
                className="admin-input font-arabic resize-none"
              />
            </div>
            <div className="md:col-span-2">
              <label className="mb-2 block text-xs text-soft-gray">Description (EN)</label>
              <textarea
                rows={2}
                dir="ltr"
                value={form.descEn}
                onChange={(e) => setForm({ ...form, descEn: e.target.value })}
                className="admin-input resize-none text-left"
              />
            </div>
            <div>
              <label className="mb-2 block text-xs text-soft-gray">النوع</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="admin-input w-full border border-beige px-3 py-2"
              >
                <option value="VILLA">Villa</option>
                <option value="APARTMENT">Apartment</option>
                <option value="OFFICE">Office</option>
                <option value="COMMERCIAL">Commercial</option>
              </select>
            </div>
            <div>
              <label className="mb-2 block text-xs text-soft-gray">الموقع</label>
              <input
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="admin-input"
              />
            </div>
            <div>
              <label className="mb-2 block text-xs text-soft-gray">السنة</label>
              <input
                type="number"
                value={form.year}
                onChange={(e) =>
                  setForm({ ...form, year: Number(e.target.value) })
                }
                className="admin-input"
              />
            </div>
            <div className="md:col-span-2">
              <label className="flex cursor-pointer items-center gap-3 text-sm text-charcoal">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) =>
                    setForm({ ...form, isFeatured: e.target.checked })
                  }
                  className="h-4 w-4 accent-gold"
                />
                {adminAr.featured} — {adminAr.projects.featuredHint}
              </label>
            </div>
          </div>
          <div>
            <label className="mb-2 block text-xs text-soft-gray">
              {adminAr.media.title}
            </label>
            {token && (
              <MediaGalleryEditor
                items={form.media}
                onChange={(media) => setForm({ ...form, media })}
                token={token}
                showBeforeAfter
                onError={(msg) => showToast(msg, 'error')}
              />
            )}
          </div>
          <div className="flex gap-3">
            <button type="submit" className="bg-gold px-8 py-2.5 text-sm text-charcoal">
              {adminAr.save}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="border border-beige px-6 py-2.5 text-sm"
            >
              {adminAr.cancel}
            </button>
          </div>
        </form>
      )}

      <p className="mb-4 text-xs text-soft-gray">{adminAr.projects.featuredHint}</p>

      <div className="admin-card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-beige bg-beige/10 text-xs text-soft-gray">
              <th className="py-3 pr-4 text-right">العنوان</th>
              <th className="py-3 pr-4 text-right">النوع</th>
              <th className="py-3 pr-4 text-right">{adminAr.featured}</th>
              <th className="py-3 pr-4 text-right">{adminAr.actions}</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((p) => (
              <tr key={p.id} className="border-b border-beige/40">
                <td className="py-3 pr-4">{p.title}</td>
                <td className="py-3 pr-4 text-soft-gray">{p.type}</td>
                <td className="py-3 pr-4">
                  <button
                    type="button"
                    onClick={() => handleToggleFeatured(p.id, p.isFeatured)}
                    className={`rounded-full px-3 py-1 text-xs ${
                      p.isFeatured
                        ? 'bg-gold/20 text-charcoal'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {p.isFeatured ? adminAr.featuredOn : adminAr.featuredOff}
                  </button>
                </td>
                <td className="py-3 pr-4">
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => openEdit(p.id)}
                      className="inline-flex items-center gap-1 text-xs text-gold"
                    >
                      <Pencil size={12} />
                      {adminAr.edit}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id)}
                      className="text-xs text-red-600"
                    >
                      {adminAr.delete}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
