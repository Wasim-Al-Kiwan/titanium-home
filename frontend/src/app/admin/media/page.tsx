'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/components/admin/AuthProvider';
import { useAdminToast } from '@/components/admin/AdminToast';
import {
  deleteMedia,
  fetchMediaLibrary,
  updateMediaAlt,
  uploadMultipleMedia,
  type MediaItem,
} from '@/lib/admin-api';
import { adminAr } from '@/lib/admin-i18n';
import { getMediaUrl } from '@/lib/api';
import { getApiErrorMessage } from '@/lib/admin-api';
import { cn } from '@/lib/utils';
import { Copy, Search, Trash2, Upload, X } from 'lucide-react';

const t = adminAr.media;
const m = adminAr.messages;

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('ar-SY', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function AdminMediaPage() {
  const { token } = useAuth();
  const { showToast } = useAdminToast();
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'image' | 'video'>('all');
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<MediaItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaItem | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const data = await fetchMediaLibrary(token, {
        search: search || undefined,
        type: filter,
      });
      setItems(data);
    } catch {
      showToast(m.genericError, 'error');
    } finally {
      setLoading(false);
    }
  }, [token, search, filter, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpload = async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (!list.length || !token) return;
    setUploading(true);
    try {
      await uploadMultipleMedia(token, list);
      showToast(m.uploadSuccess);
      load();
    } catch {
      showToast(m.uploadError, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || !token) return;
    try {
      await deleteMedia(token, deleteTarget.id);
      showToast(m.mediaDeleted);
      setDeleteTarget(null);
      setPreview(null);
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, m.mediaInUse), 'error');
    }
  };

  const copyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(getMediaUrl(url));
      showToast(adminAr.copied);
    } catch {
      showToast(m.genericError, 'error');
    }
  };

  const saveAlt = async (item: MediaItem, alt: string) => {
    if (!token) return;
    try {
      await updateMediaAlt(token, item.id, alt);
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, altText: alt, alt } : i)),
      );
      if (preview?.id === item.id) {
        setPreview({ ...preview, altText: alt, alt });
      }
    } catch {
      showToast(m.genericError, 'error');
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-3xl text-charcoal">{t.title}</h1>
        <p className="mt-2 text-soft-gray">{t.subtitle}</p>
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
        <div className="flex rounded border border-beige">
          {(['all', 'image', 'video'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={cn(
                'px-4 py-2 text-xs',
                filter === f && 'bg-charcoal text-warm-white',
              )}
            >
              {f === 'all'
                ? t.filterAll
                : f === 'image'
                  ? t.filterImages
                  : t.filterVideos}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-2 rounded bg-charcoal px-5 py-2.5 text-sm text-warm-white hover:bg-charcoal/90"
        >
          <Upload size={16} />
          {uploading ? adminAr.loading : t.uploadFiles}
        </button>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
          className="hidden"
          onChange={(e) => e.target.files && handleUpload(e.target.files)}
        />
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (e.dataTransfer.files?.length) handleUpload(e.dataTransfer.files);
        }}
        className={cn(
          'admin-card min-h-[320px] p-6 transition',
          dragOver && 'ring-2 ring-gold/40',
        )}
      >
        {loading ? (
          <p className="py-20 text-center text-soft-gray">{adminAr.loading}</p>
        ) : items.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-soft-gray">{t.empty}</p>
            <p className="mt-2 text-sm text-soft-gray">{adminAr.dropFiles}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {items.map((item) => (
              <div
                key={item.id}
                className="group overflow-hidden rounded-lg border border-beige/60 bg-warm-white shadow-sm transition hover:border-gold/50 hover:shadow-md"
              >
                <button
                  type="button"
                  onClick={() => setPreview(item)}
                  className="block w-full"
                >
                  <div className="relative aspect-square bg-beige/20">
                    {item.type === 'VIDEO' ? (
                      <video
                        src={getMediaUrl(item.url)}
                        className="h-full w-full object-cover"
                        muted
                        playsInline
                      />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={getMediaUrl(item.url)}
                        alt={item.altText ?? item.originalName}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    )}
                  </div>
                </button>
                <div className="space-y-1 p-3 text-right">
                  <p className="truncate text-sm font-medium text-charcoal">
                    {item.originalName}
                  </p>
                  <p className="text-xs text-soft-gray">
                    {formatFileSize(item.fileSize)}
                    {item.width && item.height
                      ? ` · ${item.width}×${item.height}`
                      : ''}
                  </p>
                  <p className="text-[10px] text-soft-gray">
                    {formatDate(item.createdAt)}
                  </p>
                  <div className="flex gap-1 pt-1">
                    <button
                      type="button"
                      onClick={() => copyUrl(item.url)}
                      className="rounded p-1.5 text-soft-gray hover:bg-beige/30 hover:text-charcoal"
                      title={adminAr.copyUrl}
                    >
                      <Copy size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="rounded p-1.5 text-soft-gray hover:bg-red-50 hover:text-red-600"
                      title={adminAr.delete}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/70 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg bg-warm-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-beige/40 px-6 py-4">
              <h3 className="font-display text-xl text-charcoal">
                {preview.originalName}
              </h3>
              <button
                type="button"
                onClick={() => setPreview(null)}
                className="rounded p-2 hover:bg-beige/20"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6">
              <div className="mb-6 overflow-hidden rounded-lg bg-charcoal/5">
                {preview.type === 'VIDEO' ? (
                  <video
                    src={getMediaUrl(preview.url)}
                    className="mx-auto max-h-[50vh] w-full object-contain"
                    controls
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={getMediaUrl(preview.url)}
                    alt={preview.altText ?? ''}
                    className="mx-auto max-h-[50vh] w-full object-contain"
                  />
                )}
              </div>
              <dl className="mb-6 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-soft-gray">{t.fileSize}</dt>
                  <dd className="font-medium">{formatFileSize(preview.fileSize)}</dd>
                </div>
                <div>
                  <dt className="text-soft-gray">{t.dimensions}</dt>
                  <dd className="font-medium">
                    {preview.width && preview.height
                      ? `${preview.width} × ${preview.height}`
                      : '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-soft-gray">{t.uploadDate}</dt>
                  <dd className="font-medium">{formatDate(preview.createdAt)}</dd>
                </div>
                <div>
                  <dt className="text-soft-gray">{t.fileName}</dt>
                  <dd className="truncate font-medium">{preview.filename}</dd>
                </div>
              </dl>
              <label className="mb-4 block text-sm">
                <span className="mb-1 block text-soft-gray">{t.altText}</span>
                <input
                  type="text"
                  defaultValue={preview.altText ?? ''}
                  onBlur={(e) => saveAlt(preview, e.target.value)}
                  className="admin-input w-full"
                />
              </label>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => copyUrl(preview.url)}
                  className="inline-flex items-center gap-2 rounded border border-beige px-4 py-2 text-sm hover:bg-beige/10"
                >
                  <Copy size={16} />
                  {adminAr.copyUrl}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDeleteTarget(preview);
                    setPreview(null);
                  }}
                  className="inline-flex items-center gap-2 rounded border border-red-200 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={16} />
                  {adminAr.delete}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-charcoal/50 p-4">
          <div className="w-full max-w-md rounded-lg bg-warm-white p-6 shadow-xl">
            <h3 className="font-display text-xl text-charcoal">{t.deleteTitle}</h3>
            <p className="mt-3 text-soft-gray">{t.deleteConfirm}</p>
            <p className="mt-2 text-sm text-charcoal">{deleteTarget.originalName}</p>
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
                className="rounded bg-red-600 px-5 py-2 text-sm text-warm-white hover:bg-red-700"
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
