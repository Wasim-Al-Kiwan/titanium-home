'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, ImageIcon, Star, Trash2, Upload } from 'lucide-react';
import { uploadMedia } from '@/lib/admin-api';
import { getMediaUrl } from '@/lib/api';
import { adminAr } from '@/lib/admin-i18n';
import { MediaPicker } from '@/components/admin/MediaPicker';

export type GalleryMediaItem = {
  url: string;
  type: 'IMAGE' | 'VIDEO';
  sortOrder: number;
  isPrimary: boolean;
  isBefore?: boolean;
  isAfter?: boolean;
};

interface MediaGalleryEditorProps {
  items: GalleryMediaItem[];
  onChange: (items: GalleryMediaItem[]) => void;
  token: string;
  showBeforeAfter?: boolean;
  onError?: (message: string) => void;
}

function fileMediaType(file: File): 'IMAGE' | 'VIDEO' {
  return file.type.startsWith('video/') ? 'VIDEO' : 'IMAGE';
}

function reindex(items: GalleryMediaItem[]): GalleryMediaItem[] {
  return items.map((item, index) => ({ ...item, sortOrder: index }));
}

function ensurePrimary(items: GalleryMediaItem[]): GalleryMediaItem[] {
  if (items.length === 0) return items;
  const primaryIndex = items.findIndex((i) => i.isPrimary);
  if (primaryIndex === -1) {
    return items.map((item, index) => ({ ...item, isPrimary: index === 0 }));
  }
  return items.map((item, index) => ({ ...item, isPrimary: index === primaryIndex }));
}

export function MediaGalleryEditor({
  items,
  onChange,
  token,
  showBeforeAfter = false,
  onError,
}: MediaGalleryEditorProps) {
  const [uploading, setUploading] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const m = adminAr.media;

  const updateItems = (next: GalleryMediaItem[]) => {
    onChange(reindex(ensurePrimary(next)));
  };

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;

    setUploading(true);
    const added: GalleryMediaItem[] = [];

    try {
      for (const file of Array.from(files)) {
        const result = await uploadMedia(token, file);
        added.push({
          url: result.url,
          type: fileMediaType(file),
          sortOrder: items.length + added.length,
          isPrimary: items.length === 0 && added.length === 0,
        });
      }
      updateItems([...items, ...added]);
    } catch {
      onError?.(adminAr.messages.uploadError);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const setPrimary = (index: number) => {
    updateItems(items.map((item, i) => ({ ...item, isPrimary: i === index })));
  };

  const removeItem = (index: number) => {
    updateItems(items.filter((_, i) => i !== index));
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    updateItems(next);
  };

  const toggleFlag = (
    index: number,
    key: 'isBefore' | 'isAfter',
  ) => {
    updateItems(
      items.map((item, i) =>
        i === index ? { ...item, [key]: !item[key] } : item,
      ),
    );
  };

  const addFromLibrary = (media: { url: string; type: 'IMAGE' | 'VIDEO' }) => {
    updateItems([
      ...items,
      {
        url: media.url,
        type: media.type,
        sortOrder: items.length,
        isPrimary: items.length === 0,
      },
    ]);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="flex items-center gap-2 rounded border border-beige px-4 py-2 text-sm hover:bg-beige/10"
        >
          <ImageIcon size={16} />
          {adminAr.selectFromLibrary}
        </button>
        <label className="flex cursor-pointer items-center gap-2 rounded border border-beige px-4 py-2 text-sm hover:bg-beige/10">
          <Upload size={16} />
          {uploading ? adminAr.loading : m.uploadFiles}
          <input
            type="file"
            multiple
            accept="image/*,video/*"
            className="hidden"
            onChange={handleFiles}
            disabled={uploading}
          />
        </label>
        <span className="text-xs text-soft-gray">{m.uploadHint}</span>
      </div>

      <MediaPicker
        token={token}
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(media) => addFromLibrary(media)}
        accept="all"
        onError={onError}
      />

      {items.length === 0 ? (
        <p className="rounded border border-dashed border-beige px-4 py-6 text-center text-sm text-soft-gray">
          {m.empty}
        </p>
      ) : (
        <ul className="space-y-3">
          {items.map((item, index) => (
            <li
              key={`${item.url}-${index}`}
              className="flex flex-wrap items-start gap-4 rounded border border-beige/60 bg-beige/5 p-3"
            >
              <div className="relative h-24 w-36 shrink-0 overflow-hidden rounded bg-charcoal/5">
                {item.type === 'VIDEO' ? (
                  <video
                    src={getMediaUrl(item.url)}
                    className="h-full w-full object-cover"
                    muted
                    playsInline
                    controls
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={getMediaUrl(item.url)}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded bg-charcoal/5 px-2 py-1 uppercase">
                    {item.type === 'VIDEO' ? m.video : m.image}
                  </span>
                  {item.isPrimary && (
                    <span className="rounded bg-gold/20 px-2 py-1 text-gold">
                      {m.primary}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {!item.isPrimary && (
                    <button
                      type="button"
                      onClick={() => setPrimary(index)}
                      className="inline-flex items-center gap-1 rounded border border-beige px-2 py-1 text-xs hover:bg-beige/20"
                    >
                      <Star size={12} />
                      {m.setPrimary}
                    </button>
                  )}
                  {showBeforeAfter && (
                    <>
                      <button
                        type="button"
                        onClick={() => toggleFlag(index, 'isBefore')}
                        className={`rounded border px-2 py-1 text-xs ${
                          item.isBefore
                            ? 'border-gold bg-gold/10 text-gold'
                            : 'border-beige hover:bg-beige/20'
                        }`}
                      >
                        {m.before}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFlag(index, 'isAfter')}
                        className={`rounded border px-2 py-1 text-xs ${
                          item.isAfter
                            ? 'border-gold bg-gold/10 text-gold'
                            : 'border-beige hover:bg-beige/20'
                        }`}
                      >
                        {m.after}
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => moveItem(index, -1)}
                    disabled={index === 0}
                    className="rounded border border-beige p-1 disabled:opacity-40"
                    aria-label={m.moveUp}
                  >
                    <ChevronUp size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(index, 1)}
                    disabled={index === items.length - 1}
                    className="rounded border border-beige p-1 disabled:opacity-40"
                    aria-label={m.moveDown}
                  >
                    <ChevronDown size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    className="inline-flex items-center gap-1 rounded border border-red-200 px-2 py-1 text-xs text-red-600 hover:bg-red-50"
                  >
                    <Trash2 size={12} />
                    {adminAr.delete}
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function mapFurnitureMediaFromApi(
  media: Array<{
    url: string;
    type: string;
    sortOrder: number;
    isPrimary: boolean;
  }> = [],
): GalleryMediaItem[] {
  return media.map((m) => ({
    url: m.url,
    type: m.type === 'VIDEO' ? 'VIDEO' : 'IMAGE',
    sortOrder: m.sortOrder,
    isPrimary: m.isPrimary,
  }));
}

export function mapProjectMediaFromApi(
  images: Array<{
    url: string;
    type?: string;
    sortOrder: number;
    isPrimary: boolean;
    isBefore?: boolean;
    isAfter?: boolean;
  }> = [],
): GalleryMediaItem[] {
  return images.map((img) => ({
    url: img.url,
    type: img.type === 'VIDEO' ? 'VIDEO' : 'IMAGE',
    sortOrder: img.sortOrder,
    isPrimary: img.isPrimary,
    isBefore: img.isBefore,
    isAfter: img.isAfter,
  }));
}
