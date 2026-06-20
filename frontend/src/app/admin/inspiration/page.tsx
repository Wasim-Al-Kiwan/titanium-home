'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/components/admin/AuthProvider';
import { useAdminToast } from '@/components/admin/AdminToast';
import { MediaField } from '@/components/admin/MediaPicker';
import {
  createInspirationItem,
  deleteInspirationItem,
  fetchAdminInspirationItems,
  getApiErrorMessage,
  reorderInspirationItems,
  toggleInspirationPublished,
  updateInspirationItem,
  type AdminInspirationItem,
} from '@/lib/admin-api';
import { adminAr } from '@/lib/admin-i18n';
import { getMediaUrl } from '@/lib/api';
import { cn } from '@/lib/utils';
import { GripVertical, Pencil, Plus, Power, Trash2 } from 'lucide-react';

const t = adminAr.inspiration;
const m = adminAr.messages;

function inferType(url: string): 'IMAGE' | 'VIDEO' {
  return /\.(mp4|webm|mov)(\?|$)/i.test(url) ? 'VIDEO' : 'IMAGE';
}

export default function AdminInspirationPage() {
  const { token } = useAuth();
  const { showToast } = useAdminToast();
  const [items, setItems] = useState<AdminInspirationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    url: '',
    mediaId: null as string | null,
    isPublished: true,
  });
  const [saving, setSaving] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminInspirationItem | null>(
    null,
  );

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const data = await fetchAdminInspirationItems(token);
      setItems(data);
    } catch {
      showToast(m.genericError, 'error');
    } finally {
      setLoading(false);
    }
  }, [token, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ url: '', mediaId: null, isPublished: true });
    setShowForm(true);
  };

  const openEdit = (item: AdminInspirationItem) => {
    setEditingId(item.id);
    setForm({
      url: item.url,
      mediaId: item.mediaId,
      isPublished: item.isPublished,
    });
    setShowForm(true);
  };

  const handleMediaChange = (url: string, mediaId?: string | null) => {
    setForm((f) => ({ ...f, url, mediaId: mediaId ?? null }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    const url = form.url.trim();
    if (!url) {
      showToast(t.mediaRequired, 'error');
      return;
    }

    setSaving(true);
    const payload = {
      url,
      mediaId: form.mediaId,
      type: inferType(url),
      isPublished: form.isPublished,
    };

    try {
      if (editingId) {
        await updateInspirationItem(token, editingId, payload);
        showToast(m.inspirationUpdated);
      } else {
        await createInspirationItem(token, payload);
        showToast(m.inspirationCreated);
      }
      setShowForm(false);
      setEditingId(null);
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, m.genericError), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleReorder = async (targetId: string) => {
    if (!dragId || !token || dragId === targetId) return;
    const current = [...items];
    const fromIndex = current.findIndex((item) => item.id === dragId);
    const toIndex = current.findIndex((item) => item.id === targetId);
    if (fromIndex < 0 || toIndex < 0) return;

    const [moved] = current.splice(fromIndex, 1);
    current.splice(toIndex, 0, moved);

    setItems(current);
    setDragId(null);

    try {
      await reorderInspirationItems(
        token,
        current.map((item) => item.id),
      );
      showToast(m.inspirationReordered);
    } catch {
      showToast(m.genericError, 'error');
      load();
    }
  };

  const handleToggle = async (item: AdminInspirationItem) => {
    if (!token) return;
    try {
      await toggleInspirationPublished(token, item.id, !item.isPublished);
      showToast(m.inspirationPublished);
      load();
    } catch {
      showToast(m.genericError, 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || !token) return;
    try {
      await deleteInspirationItem(token, deleteTarget.id);
      showToast(m.inspirationDeleted);
      setDeleteTarget(null);
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, m.genericError), 'error');
    }
  };

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-charcoal">{t.title}</h1>
          <p className="mt-2 text-soft-gray">{t.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded bg-charcoal px-5 py-2.5 text-sm text-warm-white hover:bg-charcoal/90"
        >
          <Plus size={18} />
          {t.addNew}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="admin-card mb-8 space-y-6"
        >
          <h2 className="font-display text-xl text-charcoal">
            {editingId ? t.editItem : t.addNew}
          </h2>

          <MediaField
            token={token!}
            label={t.media}
            value={form.url}
            mediaId={form.mediaId}
            onChange={handleMediaChange}
            accept="all"
            onToast={showToast}
          />

          <label className="flex items-center gap-3 text-sm text-charcoal">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) =>
                setForm((f) => ({ ...f, isPublished: e.target.checked }))
              }
              className="accent-gold"
            />
            {t.published}
          </label>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded bg-gold px-6 py-2 text-sm text-charcoal disabled:opacity-60"
            >
              {adminAr.save}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
              }}
              className="rounded border border-beige px-6 py-2 text-sm text-charcoal"
            >
              {adminAr.cancel}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-soft-gray">{adminAr.loading}</p>
      ) : items.length === 0 ? (
        <p className="text-soft-gray">{t.empty}</p>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-soft-gray">{adminAr.dragToReorder}</p>
          {items.map((item) => (
            <div
              key={item.id}
              draggable
              onDragStart={() => setDragId(item.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleReorder(item.id)}
              className={cn(
                'admin-card flex items-center gap-4',
                dragId === item.id && 'opacity-50',
              )}
            >
              <GripVertical
                size={20}
                className="shrink-0 cursor-grab text-soft-gray"
              />

              <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded bg-beige/20">
                {item.type === 'VIDEO' ? (
                  <video
                    src={getMediaUrl(item.url)}
                    className="h-full w-full object-cover"
                    muted
                    playsInline
                    preload="metadata"
                  />
                ) : (
                  <div
                    className="h-full w-full bg-cover bg-center"
                    style={{ backgroundImage: `url(${getMediaUrl(item.url)})` }}
                  />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-charcoal" dir="ltr">
                  {item.url}
                </p>
                <p className="mt-1 text-xs text-soft-gray">
                  {item.type === 'VIDEO'
                    ? adminAr.media.video
                    : adminAr.media.image}
                  {' · '}
                  {item.isPublished ? t.published : t.draft}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggle(item)}
                  title={t.togglePublished}
                  className={cn(
                    'rounded p-2 transition-colors',
                    item.isPublished
                      ? 'text-gold hover:bg-gold/10'
                      : 'text-soft-gray hover:bg-beige/30',
                  )}
                >
                  <Power size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="rounded p-2 text-charcoal hover:bg-beige/30"
                >
                  <Pencil size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="rounded p-2 text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4">
          <div className="w-full max-w-md rounded bg-warm-white p-6 shadow-xl">
            <h3 className="font-display text-xl text-charcoal">{t.deleteTitle}</h3>
            <p className="mt-3 text-soft-gray">{t.deleteConfirm}</p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded border border-beige px-4 py-2 text-sm"
              >
                {adminAr.cancel}
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="rounded bg-red-600 px-4 py-2 text-sm text-warm-white"
              >
                {adminAr.delete}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
