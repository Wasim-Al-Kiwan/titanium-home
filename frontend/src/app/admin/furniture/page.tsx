'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/components/admin/AuthProvider';
import { useAdminToast } from '@/components/admin/AdminToast';
import {
  GalleryMediaItem,
  mapFurnitureMediaFromApi,
  MediaGalleryEditor,
} from '@/components/admin/MediaGalleryEditor';
import { fetchAdminCategories, getApiErrorMessage } from '@/lib/admin-api';
import { adminAr } from '@/lib/admin-i18n';
import { api, setAuthToken } from '@/lib/api';
import { Pencil, Plus } from 'lucide-react';

const t = adminAr.furniture;
const m = adminAr.messages;

const emptyForm = {
  collectionId: '',
  titleAr: '',
  titleEn: '',
  descAr: '',
  descEn: '',
  media: [] as GalleryMediaItem[],
};

export default function AdminFurniturePage() {
  const { token } = useAuth();
  const { showToast } = useAdminToast();
  const [lang, setLang] = useState<'ar' | 'en'>('ar');
  const [items, setItems] = useState<
    Array<{ id: string; title: string; slug: string }>
  >([]);
  const [categories, setCategories] = useState<
    Array<{ id: string; nameAr: string; nameEn: string }>
  >([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const load = useCallback(async () => {
    if (!token) return;
    setAuthToken(token);
    const [furnitureRes, cats] = await Promise.all([
      api.get('/furniture/admin/all', { params: { lang } }),
      fetchAdminCategories(token, { status: 'active', sort: 'name' }),
    ]);
    setItems(furnitureRes.data);
    setCategories(
      cats.map((c) => ({ id: c.id, nameAr: c.nameAr, nameEn: c.nameEn })),
    );
  }, [token, lang]);

  useEffect(() => {
    load().catch(() => showToast(m.genericError, 'error'));
  }, [load, showToast]);

  const resetForm = () => {
    setForm({ ...emptyForm, collectionId: categories[0]?.id ?? '' });
    setEditingId(null);
    setShowForm(false);
  };

  const openCreate = () => {
    setForm({ ...emptyForm, collectionId: categories[0]?.id ?? '' });
    setEditingId(null);
    setShowForm(true);
  };

  const openEdit = async (id: string) => {
    if (!token) return;
    setAuthToken(token);
    try {
      const { data } = await api.get(`/furniture/admin/${id}`);
      const ar = data.translations.find(
        (tr: { languageCode: string }) => tr.languageCode === 'ar',
      );
      const en = data.translations.find(
        (tr: { languageCode: string }) => tr.languageCode === 'en',
      );
      setForm({
        collectionId: data.collectionId,
        titleAr: ar?.title ?? '',
        titleEn: en?.title ?? '',
        descAr: ar?.description ?? '',
        descEn: en?.description ?? '',
        media: mapFurnitureMediaFromApi(data.media),
      });
      setEditingId(id);
      setShowForm(true);
    } catch {
      showToast(m.genericError, 'error');
    }
  };

  const buildPayload = () => ({
    collectionId: form.collectionId,
    isPublished: true,
    media: form.media.map((item, index) => ({
      url: item.url,
      type: item.type,
      sortOrder: index,
      isPrimary: item.isPrimary,
    })),
    translations: [
      {
        languageCode: 'ar',
        title: form.titleAr,
        description: form.descAr || undefined,
      },
      {
        languageCode: 'en',
        title: form.titleEn,
        description: form.descEn || undefined,
      },
    ],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !form.collectionId) return;
    if (form.media.length === 0) {
      showToast(adminAr.media.empty, 'error');
      return;
    }
    setAuthToken(token);
    try {
      if (editingId) {
        await api.patch(`/furniture/${editingId}`, buildPayload());
        showToast('تم تحديث قطعة الأثاث بنجاح');
      } else {
        await api.post('/furniture', buildPayload());
        showToast('تم إضافة قطعة الأثاث بنجاح');
      }
      resetForm();
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, m.genericError), 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!token || !confirm('هل أنت متأكد من الحذف؟')) return;
    setAuthToken(token);
    try {
      await api.delete(`/furniture/${id}`);
      if (editingId === id) resetForm();
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, m.genericError), 'error');
    }
  };

  return (
    <div dir="rtl" lang="ar">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="admin-section-title mb-0 font-arabic">{t.title}</h1>
        <div className="flex gap-3">
          <div className="flex rounded border border-beige">
            {(['ar', 'en'] as const).map((l) => (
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
            disabled={categories.length === 0}
            className="flex items-center gap-2 bg-charcoal px-5 py-2.5 text-sm text-warm-white disabled:opacity-50"
          >
            <Plus size={16} />
            {t.addNew}
          </button>
        </div>
      </div>

      {categories.length === 0 && (
        <p className="mb-6 rounded border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {t.noCategories}
        </p>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="admin-card mb-8 space-y-4">
          <h2 className="font-arabic text-lg text-charcoal">
            {editingId ? adminAr.edit : t.addNew}
          </h2>
          <div>
            <label className="mb-2 block text-xs text-soft-gray">{t.category}</label>
            <select
              required
              value={form.collectionId}
              onChange={(e) =>
                setForm({ ...form, collectionId: e.target.value })
              }
              className="admin-input w-full border border-beige px-3 py-2"
            >
              <option value="">{t.selectCategory}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nameAr} — {c.nameEn}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs text-soft-gray">{t.titleAr}</label>
              <input
                required
                value={form.titleAr}
                onChange={(e) =>
                  setForm({ ...form, titleAr: e.target.value })
                }
                className="admin-input font-arabic"
              />
            </div>
            <div>
              <label className="mb-2 block text-xs text-soft-gray">{t.titleEn}</label>
              <input
                required
                dir="ltr"
                value={form.titleEn}
                onChange={(e) =>
                  setForm({ ...form, titleEn: e.target.value })
                }
                className="admin-input text-left"
              />
            </div>
            <div className="md:col-span-2">
              <label className="mb-2 block text-xs text-soft-gray">{t.descAr}</label>
              <textarea
                rows={2}
                value={form.descAr}
                onChange={(e) =>
                  setForm({ ...form, descAr: e.target.value })
                }
                className="admin-input font-arabic resize-none"
              />
            </div>
            <div className="md:col-span-2">
              <label className="mb-2 block text-xs text-soft-gray">{t.descEn}</label>
              <textarea
                rows={2}
                dir="ltr"
                value={form.descEn}
                onChange={(e) =>
                  setForm({ ...form, descEn: e.target.value })
                }
                className="admin-input resize-none text-left"
              />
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

      <div className="admin-card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-beige bg-beige/10 text-xs text-soft-gray">
              <th className="py-3 pr-4 text-right">العنوان</th>
              <th className="py-3 pr-4 text-right">{adminAr.actions}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-b border-beige/40">
                <td className="py-3 pr-4">{item.title}</td>
                <td className="py-3 pr-4">
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => openEdit(item.id)}
                      className="inline-flex items-center gap-1 text-xs text-gold"
                    >
                      <Pencil size={12} />
                      {adminAr.edit}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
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
