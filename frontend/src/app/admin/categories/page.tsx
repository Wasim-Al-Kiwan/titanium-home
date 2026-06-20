'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/components/admin/AuthProvider';
import { useAdminToast } from '@/components/admin/AdminToast';
import { MediaField } from '@/components/admin/MediaPicker';
import {
  type AdminCategory,
  createCategory,
  deleteCategory,
  fetchAdminCategories,
  getApiErrorMessage,
  reorderCategories,
  toggleCategoryActive,
  toggleCategoryFeatured,
  updateCategory,
} from '@/lib/admin-api';
import { adminAr } from '@/lib/admin-i18n';
import {
  GripVertical,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const t = adminAr.categories;
const m = adminAr.messages;

const emptyForm = {
  nameAr: '',
  nameEn: '',
  descAr: '',
  descEn: '',
  coverImage: '',
};

export default function AdminCategoriesPage() {
  const { token } = useAuth();
  const { showToast } = useAdminToast();
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [sort, setSort] = useState<'order' | 'name' | 'items'>('order');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminCategory | null>(null);
  const [moveToId, setMoveToId] = useState('');

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const data = await fetchAdminCategories(token, { search, status, sort });
      setCategories(data);
    } catch {
      showToast(m.genericError, 'error');
    } finally {
      setLoading(false);
    }
  }, [token, search, status, sort, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEdit = (cat: AdminCategory) => {
    setEditingId(cat.id);
    setForm({
      nameAr: cat.nameAr,
      nameEn: cat.nameEn,
      descAr: cat.descAr,
      descEn: cat.descEn,
      coverImage: cat.coverImage ?? '',
    });
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    if (!form.nameAr.trim() || !form.nameEn.trim()) {
      showToast(m.nameRequired, 'error');
      return;
    }
    setSaving(true);
    const payload = {
      coverImage: form.coverImage || undefined,
      isPublished: true,
      isActive: true,
      translations: [
        {
          languageCode: 'ar',
          title: form.nameAr.trim(),
          description: form.descAr.trim() || undefined,
        },
        {
          languageCode: 'en',
          title: form.nameEn.trim(),
          description: form.descEn.trim() || undefined,
        },
      ],
    };
    try {
      if (editingId) {
        const res = await updateCategory(token, editingId, payload);
        showToast(res.message ?? m.categoryUpdated);
      } else {
        const res = await createCategory(token, payload);
        showToast(res.message ?? m.categoryCreated);
      }
      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, m.genericError), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFeatured = async (cat: AdminCategory) => {
    if (!token) return;
    if (!cat.isActive) {
      showToast('يجب أن تكون الفئة نشطة لتظهر في الصفحة الرئيسية', 'error');
      return;
    }
    try {
      await toggleCategoryFeatured(token, cat.id, !cat.isFeatured);
      setCategories((prev) =>
        prev.map((c) =>
          c.id === cat.id ? { ...c, isFeatured: !c.isFeatured } : c,
        ),
      );
      showToast(m.featuredUpdated);
    } catch (err) {
      showToast(getApiErrorMessage(err, m.genericError), 'error');
    }
  };

  const handleToggle = async (cat: AdminCategory) => {
    if (!token) return;
    try {
      await toggleCategoryActive(token, cat.id, !cat.isActive);
      setCategories((prev) =>
        prev.map((c) =>
          c.id === cat.id ? { ...c, isActive: !c.isActive } : c,
        ),
      );
    } catch (err) {
      showToast(getApiErrorMessage(err, m.genericError), 'error');
    }
  };

  const handleDelete = async () => {
    if (!token || !deleteTarget) return;
    setSaving(true);
    try {
      const res = await deleteCategory(
        token,
        deleteTarget.id,
        deleteTarget.itemCount > 0 ? moveToId : undefined,
      );
      showToast(res.message ?? m.categoryDeleted);
      setDeleteTarget(null);
      setMoveToId('');
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, m.genericError), 'error');
    } finally {
      setSaving(false);
    }
  };

  const onDragStart = (id: string) => setDragId(id);

  const onDragOver = (e: React.DragEvent, overId: string) => {
    e.preventDefault();
    if (!dragId || dragId === overId) return;
    setCategories((prev) => {
      const items = [...prev];
      const from = items.findIndex((c) => c.id === dragId);
      const to = items.findIndex((c) => c.id === overId);
      if (from < 0 || to < 0) return prev;
      const [moved] = items.splice(from, 1);
      items.splice(to, 0, moved);
      return items;
    });
  };

  const onDragEnd = async () => {
    if (!token || !dragId) return;
    const orderedIds = categories.map((c) => c.id);
    setDragId(null);
    try {
      const res = await reorderCategories(token, orderedIds);
      showToast(res.message ?? m.categoryReordered);
    } catch (err) {
      showToast(getApiErrorMessage(err, m.genericError), 'error');
      load();
    }
  };

  const otherCategories = deleteTarget
    ? categories.filter((c) => c.id !== deleteTarget.id)
    : [];

  return (
    <div dir="rtl" lang="ar">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="admin-section-title mb-0 font-arabic">{t.title}</h1>
        <button
          type="button"
          onClick={openCreate}
          className="flex items-center gap-2 bg-charcoal px-5 py-2.5 text-sm text-warm-white"
        >
          <Plus size={16} />
          {t.addNew}
        </button>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search
            size={16}
            className="absolute top-1/2 right-3 -translate-y-1/2 text-soft-gray"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={adminAr.search}
            className="admin-input w-full pr-10"
          />
        </div>
        <select
          value={status}
          onChange={(e) =>
            setStatus(e.target.value as 'all' | 'active' | 'inactive')
          }
          className="admin-input w-auto min-w-[140px] border border-beige px-3 py-2"
        >
          <option value="all">{adminAr.all}</option>
          <option value="active">{adminAr.active}</option>
          <option value="inactive">{adminAr.inactive}</option>
        </select>
        <select
          value={sort}
          onChange={(e) =>
            setSort(e.target.value as 'order' | 'name' | 'items')
          }
          className="admin-input w-auto min-w-[140px] border border-beige px-3 py-2"
        >
          <option value="order">{t.sortByOrder}</option>
          <option value="name">{t.sortByName}</option>
          <option value="items">{t.sortByItems}</option>
        </select>
      </div>

      <p className="mb-4 text-xs text-soft-gray">
        {adminAr.dragToReorder} — {t.featuredHint}
      </p>

      <div className="admin-card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-beige bg-beige/10 text-xs text-soft-gray">
              <th className="w-10 py-3" />
              <th className="py-3 pr-4 text-right">{t.nameArCol}</th>
              <th className="py-3 pr-4 text-right">{t.nameEnCol}</th>
              <th className="py-3 pr-4 text-right">{t.itemCount}</th>
              <th className="py-3 pr-4 text-right">{adminAr.featured}</th>
              <th className="py-3 pr-4 text-right">{adminAr.status}</th>
              <th className="py-3 pr-4 text-right">{adminAr.actions}</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-soft-gray">
                  {adminAr.loading}
                </td>
              </tr>
            ) : categories.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-soft-gray">
                  {adminAr.noResults}
                </td>
              </tr>
            ) : (
              categories.map((cat) => (
                <tr
                  key={cat.id}
                  draggable
                  onDragStart={() => onDragStart(cat.id)}
                  onDragOver={(e) => onDragOver(e, cat.id)}
                  onDragEnd={onDragEnd}
                  className={cn(
                    'border-b border-beige/40 transition-colors',
                    dragId === cat.id && 'bg-gold/5',
                  )}
                >
                  <td className="py-3 pr-2 text-soft-gray">
                    <GripVertical size={16} className="cursor-grab" />
                  </td>
                  <td className="py-3 pr-4 font-medium">{cat.nameAr}</td>
                  <td className="py-3 pr-4 text-soft-gray" dir="ltr">
                    {cat.nameEn}
                  </td>
                  <td className="py-3 pr-4">{cat.itemCount}</td>
                  <td className="py-3 pr-4">
                    <button
                      type="button"
                      onClick={() => handleToggleFeatured(cat)}
                      disabled={!cat.isActive}
                      className={cn(
                        'rounded-full px-3 py-1 text-xs',
                        !cat.isActive && 'cursor-not-allowed opacity-50',
                        cat.isFeatured
                          ? 'bg-gold/20 text-charcoal'
                          : 'bg-gray-100 text-gray-600',
                      )}
                      title={
                        !cat.isActive
                          ? 'فعّل الفئة أولاً لتظهر في الصفحة الرئيسية'
                          : undefined
                      }
                    >
                      {cat.isFeatured ? adminAr.featuredOn : adminAr.featuredOff}
                    </button>
                  </td>
                  <td className="py-3 pr-4">
                    <button
                      type="button"
                      onClick={() => handleToggle(cat)}
                      className={cn(
                        'rounded-full px-3 py-1 text-xs',
                        cat.isActive
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-600',
                      )}
                    >
                      {cat.isActive ? adminAr.active : adminAr.inactive}
                    </button>
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(cat)}
                        className="rounded p-1.5 text-charcoal hover:bg-beige/30"
                        title={adminAr.edit}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteTarget(cat);
                          setMoveToId('');
                        }}
                        className="rounded p-1.5 text-red-600 hover:bg-red-50"
                        title={adminAr.delete}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/40 p-4">
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded border border-beige bg-warm-white p-6 shadow-xl"
            dir="rtl"
            lang="ar"
          >
            <h2 className="mb-6 font-arabic text-xl text-charcoal">
              {editingId ? t.editCategory : t.addNew}
            </h2>
            <form onSubmit={handleSave} className="space-y-5">
              <div>
                <label className="mb-2 block text-xs text-soft-gray">
                  {t.nameAr}
                </label>
                <input
                  required
                  value={form.nameAr}
                  onChange={(e) =>
                    setForm({ ...form, nameAr: e.target.value })
                  }
                  className="admin-input font-arabic"
                />
              </div>
              <div>
                <label className="mb-2 block text-xs text-soft-gray">
                  {t.nameEn}
                </label>
                <input
                  required
                  dir="ltr"
                  value={form.nameEn}
                  onChange={(e) =>
                    setForm({ ...form, nameEn: e.target.value })
                  }
                  className="admin-input text-left"
                />
              </div>
              <div>
                <label className="mb-2 block text-xs text-soft-gray">
                  {t.descAr}
                </label>
                <textarea
                  rows={3}
                  value={form.descAr}
                  onChange={(e) =>
                    setForm({ ...form, descAr: e.target.value })
                  }
                  className="admin-input font-arabic resize-none"
                />
              </div>
              <div>
                <label className="mb-2 block text-xs text-soft-gray">
                  {t.descEn}
                </label>
                <textarea
                  rows={3}
                  dir="ltr"
                  value={form.descEn}
                  onChange={(e) =>
                    setForm({ ...form, descEn: e.target.value })
                  }
                  className="admin-input resize-none text-left"
                />
              </div>
              {token && (
                <MediaField
                  token={token}
                  label={t.coverImage}
                  value={form.coverImage}
                  onChange={(url) => setForm({ ...form, coverImage: url })}
                  accept="image"
                  onToast={(msg, type) => showToast(msg, type)}
                />
              )}
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-charcoal py-2.5 text-sm text-warm-white disabled:opacity-50"
                >
                  {saving ? adminAr.loading : adminAr.save}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 border border-beige py-2.5 text-sm"
                >
                  {adminAr.cancel}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/40 p-4">
          <div
            className="w-full max-w-md rounded border border-beige bg-warm-white p-6 shadow-xl"
            dir="rtl"
            lang="ar"
          >
            <h2 className="mb-4 font-arabic text-lg text-charcoal">
              {t.deleteTitle}
            </h2>
            {deleteTarget.itemCount > 0 ? (
              <>
                <p className="mb-4 text-sm leading-relaxed text-red-700">
                  {t.deleteHasItems}
                </p>
                <p className="mb-2 text-sm text-soft-gray">
                  {t.moveToCategory} ({deleteTarget.itemCount} {t.itemCount})
                </p>
                <select
                  value={moveToId}
                  onChange={(e) => setMoveToId(e.target.value)}
                  className="admin-input mb-4 w-full border border-beige px-3 py-2"
                  required
                >
                  <option value="">{t.selectTarget}</option>
                  {otherCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameAr}
                    </option>
                  ))}
                </select>
                <div className="flex gap-3">
                  <button
                    type="button"
                    disabled={!moveToId || saving}
                    onClick={handleDelete}
                    className="flex-1 bg-red-600 py-2.5 text-sm text-white disabled:opacity-50"
                  >
                    {t.deleteAndMove}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(null)}
                    className="flex-1 border border-beige py-2.5 text-sm"
                  >
                    {adminAr.cancel}
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="mb-6 text-sm text-soft-gray">{t.deleteConfirm}</p>
                <div className="flex gap-3">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleDelete}
                    className="flex-1 bg-red-600 py-2.5 text-sm text-white disabled:opacity-50"
                  >
                    {adminAr.delete}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(null)}
                    className="flex-1 border border-beige py-2.5 text-sm"
                  >
                    {adminAr.cancel}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
