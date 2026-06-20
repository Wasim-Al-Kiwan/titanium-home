'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/components/admin/AuthProvider';
import { useAdminToast } from '@/components/admin/AdminToast';
import { MediaField } from '@/components/admin/MediaPicker';
import {
  createHeroSlide,
  deleteHeroSlide,
  fetchAdminHeroSlides,
  getApiErrorMessage,
  reorderHeroSlides,
  toggleHeroPublished,
  updateHeroSlide,
  type AdminHeroSlide,
} from '@/lib/admin-api';
import { adminAr } from '@/lib/admin-i18n';
import { getMediaUrl } from '@/lib/api';
import { cn } from '@/lib/utils';
import {
  Eye,
  GripVertical,
  Pencil,
  Plus,
  Power,
  Trash2,
} from 'lucide-react';

const t = adminAr.hero;
const m = adminAr.messages;

const emptyForm = {
  mediaType: 'image' as 'image' | 'video',
  titleAr: '',
  titleEn: '',
  subtitleAr: '',
  subtitleEn: '',
  descriptionAr: '',
  descriptionEn: '',
  ctaTextAr: '',
  ctaTextEn: '',
  image: '',
  imageMediaId: null as string | null,
  videoUrl: '',
  videoMediaId: null as string | null,
  ctaUrl: '/categories',
  isPublished: true,
};

export default function AdminHeroPage() {
  const { token } = useAuth();
  const { showToast } = useAdminToast();
  const [slides, setSlides] = useState<AdminHeroSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminHeroSlide | null>(null);
  const [previewLang, setPreviewLang] = useState<'ar' | 'en'>('ar');

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const data = await fetchAdminHeroSlides(token);
      setSlides(data);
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
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEdit = (slide: AdminHeroSlide) => {
    const isVideo = Boolean(slide.videoUrl?.trim());
    setEditingId(slide.id);
    setForm({
      mediaType: isVideo ? 'video' : 'image',
      titleAr: slide.titleAr,
      titleEn: slide.titleEn,
      subtitleAr: slide.subtitleAr,
      subtitleEn: slide.subtitleEn,
      descriptionAr: slide.descriptionAr,
      descriptionEn: slide.descriptionEn,
      ctaTextAr: slide.ctaTextAr,
      ctaTextEn: slide.ctaTextEn,
      image: slide.image ?? '',
      imageMediaId: slide.imageMediaId,
      videoUrl: slide.videoUrl ?? '',
      videoMediaId: slide.videoMediaId,
      ctaUrl: slide.ctaUrl ?? '/categories',
      isPublished: slide.isPublished,
    });
    setShowForm(true);
  };

  const setMediaType = (mediaType: 'image' | 'video') => {
    setForm((f) => ({
      ...f,
      mediaType,
      ...(mediaType === 'image'
        ? { videoUrl: '', videoMediaId: null }
        : { image: '', imageMediaId: null }),
    }));
  };

  const handleVideoChange = (url: string, mediaId?: string | null) => {
    setForm((f) => ({
      ...f,
      mediaType: 'video',
      videoUrl: url,
      videoMediaId: mediaId ?? null,
      image: '',
      imageMediaId: null,
    }));
  };

  const handleImageChange = (url: string, mediaId?: string | null) => {
    setForm((f) => ({
      ...f,
      mediaType: 'image',
      image: url,
      imageMediaId: mediaId ?? null,
      videoUrl: '',
      videoMediaId: null,
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    const image = form.image.trim();
    const videoUrl = form.videoUrl.trim();

    let mediaType = form.mediaType;
    if (videoUrl && !image) mediaType = 'video';
    else if (image && !videoUrl) mediaType = 'image';
    else if (videoUrl && image) {
      showToast(t.mediaExclusive, 'error');
      return;
    }

    if (!image && !videoUrl) {
      showToast(t.mediaRequired, 'error');
      return;
    }
    if (!form.titleAr.trim() || !form.titleEn.trim()) {
      showToast(t.titleRequired, 'error');
      return;
    }

    setSaving(true);
    const payload = {
      image: mediaType === 'image' ? image : null,
      imageMediaId: mediaType === 'image' ? form.imageMediaId : null,
      videoUrl: mediaType === 'video' ? videoUrl : null,
      videoMediaId: mediaType === 'video' ? form.videoMediaId : null,
      ctaUrl: form.ctaUrl || undefined,
      isPublished: form.isPublished,
      translations: [
        {
          languageCode: 'ar',
          title: form.titleAr,
          subtitle: form.subtitleAr || undefined,
          description: form.descriptionAr || undefined,
          ctaText: form.ctaTextAr || undefined,
        },
        {
          languageCode: 'en',
          title: form.titleEn,
          subtitle: form.subtitleEn || undefined,
          description: form.descriptionEn || undefined,
          ctaText: form.ctaTextEn || undefined,
        },
      ],
    };

    try {
      if (editingId) {
        await updateHeroSlide(token, editingId, payload);
        showToast(m.heroUpdated);
      } else {
        await createHeroSlide(token, payload);
        showToast(m.heroCreated);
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
    const current = [...slides];
    const fromIndex = current.findIndex((s) => s.id === dragId);
    const toIndex = current.findIndex((s) => s.id === targetId);
    if (fromIndex < 0 || toIndex < 0) return;

    const [moved] = current.splice(fromIndex, 1);
    current.splice(toIndex, 0, moved);

    setSlides(current);
    setDragId(null);

    try {
      await reorderHeroSlides(
        token,
        current.map((s) => s.id),
      );
      showToast(m.heroReordered);
    } catch {
      showToast(m.genericError, 'error');
      load();
    }
  };

  const handleToggle = async (slide: AdminHeroSlide) => {
    if (!token) return;
    try {
      await toggleHeroPublished(token, slide.id, !slide.isPublished);
      showToast(m.heroPublished);
      load();
    } catch {
      showToast(m.genericError, 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || !token) return;
    try {
      await deleteHeroSlide(token, deleteTarget.id);
      showToast(m.heroDeleted);
      setDeleteTarget(null);
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, m.genericError), 'error');
    }
  };

  const previewTitle = previewLang === 'ar' ? form.titleAr : form.titleEn;
  const previewSubtitle = previewLang === 'ar' ? form.subtitleAr : form.subtitleEn;
  const previewDescription =
    previewLang === 'ar' ? form.descriptionAr : form.descriptionEn;
  const previewCta = previewLang === 'ar' ? form.ctaTextAr : form.ctaTextEn;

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

      {loading ? (
        <p className="text-soft-gray">{adminAr.loading}</p>
      ) : slides.length === 0 ? (
        <div className="admin-card py-16 text-center text-soft-gray">{t.empty}</div>
      ) : (
        <div className="space-y-4">
          {slides.map((slide) => (
            <div
              key={slide.id}
              draggable
              onDragStart={() => setDragId(slide.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleReorder(slide.id)}
              onDragEnd={() => setDragId(null)}
              className={cn(
                'admin-card flex flex-wrap items-center gap-4 p-4 transition',
                dragId === slide.id && 'opacity-50',
              )}
            >
              <GripVertical
                size={20}
                className="cursor-grab text-soft-gray"
                aria-label={adminAr.dragToReorder}
              />
              <div
                className="h-20 w-36 shrink-0 overflow-hidden rounded bg-beige/30"
              >
                {slide.videoUrl?.trim() ? (
                  <video
                    src={getMediaUrl(slide.videoUrl)}
                    className="h-full w-full object-cover"
                    muted
                    playsInline
                    preload="metadata"
                  />
                ) : slide.image ? (
                  <div
                    className="h-full w-full bg-cover bg-center"
                    style={{ backgroundImage: `url(${getMediaUrl(slide.image)})` }}
                  />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-charcoal">{slide.titleAr}</p>
                <p className="text-sm text-soft-gray" dir="ltr">
                  {slide.titleEn}
                </p>
                <span
                  className={cn(
                    'mt-2 inline-block rounded px-2 py-0.5 text-xs',
                    slide.isPublished
                      ? 'bg-green-100 text-green-800'
                      : 'bg-beige/50 text-soft-gray',
                  )}
                >
                  {slide.isPublished ? t.published : t.draft}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleToggle(slide)}
                  className="rounded border border-beige p-2 hover:bg-beige/20"
                  title={t.togglePublished}
                >
                  <Power size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(slide)}
                  className="rounded border border-beige p-2 hover:bg-beige/20"
                >
                  <Pencil size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(slide)}
                  className="rounded border border-red-200 p-2 text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && token && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-charcoal/50 p-4 pt-10">
          <form
            onSubmit={handleSave}
            className="w-full max-w-3xl rounded-lg bg-warm-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-beige/40 px-6 py-4">
              <h2 className="font-display text-2xl text-charcoal">
                {editingId ? t.editSlide : t.addNew}
              </h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowPreview(true)}
                  className="inline-flex items-center gap-1 rounded border border-beige px-3 py-1.5 text-sm hover:bg-beige/10"
                >
                  <Eye size={16} />
                  {adminAr.preview}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded border border-beige px-4 py-1.5 text-sm"
                >
                  {adminAr.cancel}
                </button>
              </div>
            </div>

            <div className="max-h-[70vh] space-y-6 overflow-y-auto p-6">
              <div>
                <p className="mb-3 text-sm font-medium text-charcoal">{t.mediaType}</p>
                <div className="flex rounded border border-beige">
                  {(['image', 'video'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setMediaType(type)}
                      className={cn(
                        'flex-1 px-4 py-2.5 text-sm transition',
                        form.mediaType === type
                          ? 'bg-charcoal text-warm-white'
                          : 'text-charcoal hover:bg-beige/10',
                      )}
                    >
                      {type === 'image' ? t.mediaTypeImage : t.mediaTypeVideo}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-xs text-soft-gray">{t.mediaExclusive}</p>
              </div>

              {form.mediaType === 'image' ? (
                <MediaField
                  token={token}
                  label={t.backgroundImage}
                  value={form.image}
                  mediaId={form.imageMediaId}
                  onChange={handleImageChange}
                  accept="image"
                  onToast={(msg, type) => showToast(msg, type)}
                />
              ) : (
                <MediaField
                  token={token}
                  label={t.backgroundVideo}
                  value={form.videoUrl}
                  mediaId={form.videoMediaId}
                  onChange={handleVideoChange}
                  accept="video"
                  onToast={(msg, type) => showToast(msg, type)}
                />
              )}

              <label className="block text-sm">
                <span className="mb-1 block font-medium text-charcoal">
                  {t.ctaUrl}
                </span>
                <input
                  type="text"
                  value={form.ctaUrl}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, ctaUrl: e.target.value }))
                  }
                  className="admin-input w-full"
                  dir="ltr"
                  placeholder="/categories"
                />
              </label>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, isPublished: e.target.checked }))
                  }
                  className="rounded"
                />
                <span>{t.published}</span>
              </label>

              <div className="grid gap-6 md:grid-cols-2">
                <fieldset className="space-y-3 rounded border border-beige/50 p-4">
                  <legend className="px-2 text-sm font-medium text-gold">
                    العربية
                  </legend>
                  <input
                    type="text"
                    value={form.titleAr}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, titleAr: e.target.value }))
                    }
                    placeholder={t.titleAr}
                    className="admin-input w-full"
                    required
                  />
                  <input
                    type="text"
                    value={form.subtitleAr}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, subtitleAr: e.target.value }))
                    }
                    placeholder={t.subtitleAr}
                    className="admin-input w-full"
                  />
                  <textarea
                    value={form.descriptionAr}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, descriptionAr: e.target.value }))
                    }
                    placeholder={t.descriptionAr}
                    rows={3}
                    className="admin-input w-full"
                  />
                  <input
                    type="text"
                    value={form.ctaTextAr}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, ctaTextAr: e.target.value }))
                    }
                    placeholder={t.ctaTextAr}
                    className="admin-input w-full"
                  />
                </fieldset>

                <fieldset className="space-y-3 rounded border border-beige/50 p-4">
                  <legend className="px-2 text-sm font-medium text-gold">
                    English
                  </legend>
                  <input
                    type="text"
                    value={form.titleEn}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, titleEn: e.target.value }))
                    }
                    placeholder={t.titleEn}
                    className="admin-input w-full"
                    dir="ltr"
                    required
                  />
                  <input
                    type="text"
                    value={form.subtitleEn}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, subtitleEn: e.target.value }))
                    }
                    placeholder={t.subtitleEn}
                    className="admin-input w-full"
                    dir="ltr"
                  />
                  <textarea
                    value={form.descriptionEn}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, descriptionEn: e.target.value }))
                    }
                    placeholder={t.descriptionEn}
                    rows={3}
                    className="admin-input w-full"
                    dir="ltr"
                  />
                  <input
                    type="text"
                    value={form.ctaTextEn}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, ctaTextEn: e.target.value }))
                    }
                    placeholder={t.ctaTextEn}
                    className="admin-input w-full"
                    dir="ltr"
                  />
                </fieldset>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-beige/40 px-6 py-4">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded border border-beige px-5 py-2 text-sm"
              >
                {adminAr.cancel}
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded bg-charcoal px-6 py-2 text-sm text-warm-white hover:bg-charcoal/90 disabled:opacity-60"
              >
                {saving ? adminAr.loading : adminAr.save}
              </button>
            </div>
          </form>
        </div>
      )}

      {showPreview && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-charcoal/80 p-4">
          <div className="relative h-[80vh] w-full max-w-5xl overflow-hidden rounded-lg">
            {form.mediaType === 'video' && form.videoUrl ? (
              <video
                src={getMediaUrl(form.videoUrl)}
                className="absolute inset-0 h-full w-full object-cover"
                autoPlay
                muted
                loop
                playsInline
              />
            ) : form.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={getMediaUrl(form.image)}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 bg-charcoal" />
            )}
            <div className="absolute inset-0 bg-charcoal/45" />
            <div className="relative z-10 flex h-full flex-col items-center justify-center px-8 text-center">
              <div className="mb-6 flex gap-2">
                {(['ar', 'en'] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setPreviewLang(l)}
                    className={cn(
                      'rounded px-3 py-1 text-xs uppercase',
                      previewLang === l
                        ? 'bg-warm-white text-charcoal'
                        : 'bg-charcoal/40 text-warm-white',
                    )}
                  >
                    {l}
                  </button>
                ))}
              </div>
              <h2 className="font-display text-4xl text-warm-white md:text-5xl">
                {previewTitle || '—'}
              </h2>
              {previewSubtitle && (
                <p className="mt-4 max-w-xl text-lg text-beige/90">{previewSubtitle}</p>
              )}
              {previewDescription && (
                <p className="mt-4 max-w-lg text-sm text-beige/75">{previewDescription}</p>
              )}
              {previewCta && (
                <span className="btn-luxury mt-8 border-warm-white/80 text-warm-white">
                  {previewCta}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowPreview(false)}
              className="absolute top-4 left-4 z-20 rounded bg-charcoal/60 px-4 py-2 text-sm text-warm-white hover:bg-charcoal"
            >
              {adminAr.close}
            </button>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-charcoal/50 p-4">
          <div className="w-full max-w-md rounded-lg bg-warm-white p-6 shadow-xl">
            <h3 className="font-display text-xl text-charcoal">{t.deleteTitle}</h3>
            <p className="mt-3 text-soft-gray">{t.deleteConfirm}</p>
            <p className="mt-2 font-medium text-charcoal">{deleteTarget.titleAr}</p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded border border-beige px-5 py-2 text-sm"
              >
                {adminAr.cancel}
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="rounded bg-red-600 px-5 py-2 text-sm text-warm-white"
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
