'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  fetchMediaLibrary,
  uploadMedia,
  uploadMultipleMedia,
  type MediaItem,
} from '@/lib/admin-api';
import { getMediaUrl } from '@/lib/api';
import { adminAr } from '@/lib/admin-i18n';
import { cn } from '@/lib/utils';
import { Search, Upload, X } from 'lucide-react';

const t = adminAr.media;

type MediaPickerProps = {
  token: string;
  open: boolean;
  onClose: () => void;
  onSelect: (media: MediaItem) => void;
  accept?: 'image' | 'video' | 'all';
  onError?: (message: string) => void;
};

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function MediaPicker({
  token,
  open,
  onClose,
  onSelect,
  accept = 'image',
  onError,
}: MediaPickerProps) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'image' | 'video'>(
    accept === 'video' ? 'video' : accept === 'image' ? 'image' : 'all',
  );
  const [preview, setPreview] = useState<MediaItem | null>(null);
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
      onError?.(adminAr.messages.genericError);
    } finally {
      setLoading(false);
    }
  }, [token, search, filter, onError]);

  useEffect(() => {
    if (open) load();
  }, [open, load]);

  const handleFiles = async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (!list.length) return;
    setUploading(true);
    try {
      const results =
        list.length === 1
          ? [await uploadMedia(token, list[0])]
          : await uploadMultipleMedia(token, list);
      setItems((prev) => [...results, ...prev]);
      onError?.(adminAr.messages.uploadSuccess);
    } catch {
      onError?.(adminAr.messages.uploadError);
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files?.length) {
      handleFiles(e.dataTransfer.files);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/60 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-lg bg-warm-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-beige/40 px-6 py-4">
          <h2 className="font-display text-2xl text-charcoal">{t.pickerTitle}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-2 text-soft-gray hover:bg-beige/20 hover:text-charcoal"
            aria-label={adminAr.close}
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-b border-beige/30 px-6 py-4">
          <div className="relative min-w-[200px] flex-1">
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
          {accept === 'all' && (
            <div className="flex rounded border border-beige">
              {(['all', 'image', 'video'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={cn(
                    'px-3 py-2 text-xs',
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
          )}
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-2 rounded border border-beige px-4 py-2 text-sm hover:bg-beige/10"
          >
            <Upload size={16} />
            {uploading ? adminAr.loading : adminAr.uploadNew}
          </button>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept={
              accept === 'video'
                ? 'video/*'
                : accept === 'image'
                  ? 'image/jpeg,image/png,image/webp'
                  : 'image/jpeg,image/png,image/webp,video/*'
            }
            className="hidden"
            onChange={(e) => e.target.files && handleFiles(e.target.files)}
          />
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={cn(
            'flex-1 overflow-y-auto p-6',
            dragOver && 'bg-gold/5 ring-2 ring-inset ring-gold/30',
          )}
        >
          {loading ? (
            <p className="text-center text-soft-gray">{adminAr.loading}</p>
          ) : items.length === 0 ? (
            <div className="rounded border border-dashed border-beige py-16 text-center">
              <p className="text-soft-gray">{t.empty}</p>
              <p className="mt-2 text-xs text-soft-gray">{adminAr.dropFiles}</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPreview(item)}
                  onDoubleClick={() => {
                    onSelect(item);
                    onClose();
                  }}
                  className="group overflow-hidden rounded border border-beige/60 bg-beige/5 text-right transition hover:border-gold hover:shadow-md"
                >
                  <div className="relative aspect-[4/3] bg-charcoal/5">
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
                        className="h-full w-full object-cover transition group-hover:scale-105"
                      />
                    )}
                  </div>
                  <div className="p-2">
                    <p className="truncate text-xs font-medium text-charcoal">
                      {item.originalName}
                    </p>
                    <p className="text-[10px] text-soft-gray">
                      {formatFileSize(item.fileSize)}
                      {item.width && item.height
                        ? ` · ${item.width}×${item.height}`
                        : ''}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {preview && (
          <div className="border-t border-beige/40 bg-beige/10 px-6 py-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="relative h-20 w-32 shrink-0 overflow-hidden rounded bg-charcoal/5">
                {preview.type === 'VIDEO' ? (
                  <video
                    src={getMediaUrl(preview.url)}
                    className="h-full w-full object-cover"
                    controls
                    muted
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={getMediaUrl(preview.url)}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-medium text-charcoal">{preview.originalName}</p>
                <p className="text-soft-gray">
                  {formatFileSize(preview.fileSize)}
                  {preview.width && preview.height
                    ? ` · ${preview.width}×${preview.height}`
                    : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSelect(preview);
                  onClose();
                }}
                className="rounded bg-charcoal px-6 py-2 text-sm text-warm-white hover:bg-charcoal/90"
              >
                {adminAr.select}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

type MediaFieldProps = {
  token: string;
  label: string;
  value: string;
  mediaId?: string | null;
  onChange: (url: string, mediaId?: string | null) => void;
  accept?: 'image' | 'video' | 'all';
  onToast?: (message: string, type?: 'success' | 'error') => void;
};

export function MediaField({
  token,
  label,
  value,
  onChange,
  accept = 'image',
  onToast,
}: MediaFieldProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const result = await uploadMedia(token, file);
      onChange(result.url, result.id);
      onToast?.(adminAr.messages.uploadSuccess);
    } catch {
      onToast?.(adminAr.messages.uploadError, 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-charcoal">{label}</label>
      {value && (
        <div className="relative mb-2 aspect-video max-w-md overflow-hidden rounded border border-beige bg-beige/10">
          {accept === 'video' || value.match(/\.(mp4|webm|mov)$/i) ? (
            <video
              src={getMediaUrl(value)}
              className="h-full w-full object-cover"
              controls
              muted
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={getMediaUrl(value)}
              alt=""
              className="h-full w-full object-cover"
            />
          )}
          <button
            type="button"
            onClick={() => onChange('', null)}
            className="absolute top-2 left-2 rounded bg-charcoal/70 p-1 text-warm-white hover:bg-charcoal"
          >
            <X size={14} />
          </button>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="rounded border border-beige px-4 py-2 text-sm hover:bg-beige/10"
        >
          {adminAr.selectFromLibrary}
        </button>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded border border-beige px-4 py-2 text-sm hover:bg-beige/10">
          <Upload size={16} />
          {uploading ? adminAr.loading : adminAr.uploadNew}
          <input
            ref={inputRef}
            type="file"
            accept={
              accept === 'video'
                ? 'video/*'
                : accept === 'image'
                  ? 'image/jpeg,image/png,image/webp'
                  : 'image/jpeg,image/png,image/webp,video/*'
            }
            className="hidden"
            onChange={handleUpload}
            disabled={uploading}
          />
        </label>
      </div>
      <MediaPicker
        token={token}
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(media) => onChange(media.url, media.id)}
        accept={accept}
        onError={(msg) =>
          onToast?.(msg, msg.includes('فشل') ? 'error' : 'success')
        }
      />
    </div>
  );
}
