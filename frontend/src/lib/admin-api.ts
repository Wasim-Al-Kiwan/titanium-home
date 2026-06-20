import axios from 'axios';
import { api, setAuthToken } from './api';

export interface AdminCategory {
  id: string;
  coverImage: string | null;
  sortOrder: number;
  isPublished: boolean;
  isActive: boolean;
  isFeatured: boolean;
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  slugAr: string;
  slugEn: string;
  itemCount: number;
}

export interface CategoryListParams {
  search?: string;
  status?: 'all' | 'active' | 'inactive';
  sort?: 'order' | 'name' | 'items';
}

function authHeaders(token: string) {
  setAuthToken(token);
}

export async function fetchAdminCategories(
  token: string,
  params?: CategoryListParams,
): Promise<AdminCategory[]> {
  authHeaders(token);
  const { data } = await api.get('/categories/admin/list', { params });
  return data;
}

export async function createCategory(
  token: string,
  body: {
    coverImage?: string;
    isPublished?: boolean;
    isActive?: boolean;
    isFeatured?: boolean;
    translations: Array<{
      languageCode: string;
      title: string;
      description?: string;
      slug?: string;
    }>;
  },
) {
  authHeaders(token);
  const { data } = await api.post('/categories', body);
  return data;
}

export async function updateCategory(
  token: string,
  id: string,
  body: {
    coverImage?: string;
    isPublished?: boolean;
    isActive?: boolean;
    translations?: Array<{
      languageCode: string;
      title: string;
      description?: string;
      slug?: string;
    }>;
  },
) {
  authHeaders(token);
  const { data } = await api.patch(`/categories/${id}`, body);
  return data;
}

export async function deleteCategory(
  token: string,
  id: string,
  moveToCategoryId?: string,
) {
  authHeaders(token);
  const { data } = await api.delete(`/categories/${id}`, {
    data: moveToCategoryId ? { moveToCategoryId } : undefined,
  });
  return data;
}

export async function reorderCategories(token: string, orderedIds: string[]) {
  authHeaders(token);
  const { data } = await api.patch('/categories/reorder', { orderedIds });
  return data;
}

export async function toggleCategoryActive(
  token: string,
  id: string,
  isActive: boolean,
) {
  authHeaders(token);
  const { data } = await api.patch(`/categories/${id}/toggle-active`, {
    isActive,
  });
  return data;
}

export async function toggleCategoryFeatured(
  token: string,
  id: string,
  isFeatured: boolean,
) {
  authHeaders(token);
  const { data } = await api.patch(`/categories/${id}/toggle-featured`, {
    isFeatured,
  });
  return data;
}

export async function uploadMedia(token: string, file: File, alt?: string) {
  authHeaders(token);
  const form = new FormData();
  form.append('file', file);
  if (alt) form.append('alt', alt);
  const { data } = await api.post('/media/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data as MediaItem;
}

export async function uploadMultipleMedia(token: string, files: File[]) {
  authHeaders(token);
  const form = new FormData();
  files.forEach((file) => form.append('files', file));
  const { data } = await api.post('/media/upload-multiple', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data as MediaItem[];
}

export interface MediaItem {
  id: string;
  filename: string;
  originalName: string;
  path: string;
  url: string;
  mimeType: string;
  fileSize: number;
  size: number;
  width: number | null;
  height: number | null;
  altText: string | null;
  alt: string | null;
  type: 'IMAGE' | 'VIDEO';
  createdAt: string;
}

export async function fetchMediaLibrary(
  token: string,
  params?: { search?: string; type?: 'image' | 'video' | 'all' },
): Promise<MediaItem[]> {
  authHeaders(token);
  const { data } = await api.get('/media', { params });
  return data;
}

export async function deleteMedia(token: string, id: string) {
  authHeaders(token);
  const { data } = await api.delete(`/media/${id}`);
  return data;
}

export async function updateMediaAlt(token: string, id: string, alt: string) {
  authHeaders(token);
  const { data } = await api.patch(`/media/${id}/alt`, { alt });
  return data as MediaItem;
}

export interface AdminHeroSlide {
  id: string;
  image: string | null;
  imageMediaId: string | null;
  videoUrl: string | null;
  videoMediaId: string | null;
  ctaUrl: string | null;
  sortOrder: number;
  isPublished: boolean;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  ctaTextAr: string;
  ctaTextEn: string;
}

export async function fetchAdminHeroSlides(token: string): Promise<AdminHeroSlide[]> {
  authHeaders(token);
  const { data } = await api.get('/hero/admin/all');
  return data;
}

export async function createHeroSlide(
  token: string,
  body: {
    image?: string | null;
    imageMediaId?: string | null;
    videoUrl?: string | null;
    videoMediaId?: string | null;
    ctaUrl?: string;
    isPublished?: boolean;
    translations: Array<{
      languageCode: string;
      title: string;
      subtitle?: string;
      description?: string;
      ctaText?: string;
    }>;
  },
) {
  authHeaders(token);
  const { data } = await api.post('/hero', body);
  return data as AdminHeroSlide;
}

export async function updateHeroSlide(
  token: string,
  id: string,
  body: {
    image?: string | null;
    imageMediaId?: string | null;
    videoUrl?: string | null;
    videoMediaId?: string | null;
    ctaUrl?: string | null;
    isPublished?: boolean;
    translations?: Array<{
      languageCode: string;
      title: string;
      subtitle?: string;
      description?: string;
      ctaText?: string;
    }>;
  },
) {
  authHeaders(token);
  const { data } = await api.patch(`/hero/${id}`, body);
  return data as AdminHeroSlide;
}

export async function deleteHeroSlide(token: string, id: string) {
  authHeaders(token);
  const { data } = await api.delete(`/hero/${id}`);
  return data;
}

export async function reorderHeroSlides(token: string, orderedIds: string[]) {
  authHeaders(token);
  const { data } = await api.patch('/hero/reorder', { orderedIds });
  return data as AdminHeroSlide[];
}

export async function toggleHeroPublished(
  token: string,
  id: string,
  isPublished: boolean,
) {
  authHeaders(token);
  const { data } = await api.patch(`/hero/${id}/toggle-published`, {
    isPublished,
  });
  return data as AdminHeroSlide;
}

export interface AdminInspirationItem {
  id: string;
  url: string;
  mediaId: string | null;
  type: 'IMAGE' | 'VIDEO';
  sortOrder: number;
  isPublished: boolean;
}

export async function fetchAdminInspirationItems(
  token: string,
): Promise<AdminInspirationItem[]> {
  authHeaders(token);
  const { data } = await api.get('/inspiration/admin/all');
  return data;
}

export async function createInspirationItem(
  token: string,
  body: {
    url: string;
    mediaId?: string | null;
    type?: 'IMAGE' | 'VIDEO';
    isPublished?: boolean;
  },
) {
  authHeaders(token);
  const { data } = await api.post('/inspiration', body);
  return data as AdminInspirationItem;
}

export async function updateInspirationItem(
  token: string,
  id: string,
  body: {
    url?: string;
    mediaId?: string | null;
    type?: 'IMAGE' | 'VIDEO';
    isPublished?: boolean;
  },
) {
  authHeaders(token);
  const { data } = await api.patch(`/inspiration/${id}`, body);
  return data as AdminInspirationItem;
}

export async function deleteInspirationItem(token: string, id: string) {
  authHeaders(token);
  const { data } = await api.delete(`/inspiration/${id}`);
  return data;
}

export async function reorderInspirationItems(
  token: string,
  orderedIds: string[],
) {
  authHeaders(token);
  const { data } = await api.patch('/inspiration/reorder', { orderedIds });
  return data as AdminInspirationItem[];
}

export async function toggleInspirationPublished(
  token: string,
  id: string,
  isPublished: boolean,
) {
  authHeaders(token);
  const { data } = await api.patch(`/inspiration/${id}/toggle-published`, {
    isPublished,
  });
  return data as AdminInspirationItem;
}

/** @deprecated Use uploadMedia return type MediaItem */
export type UploadMediaResult = MediaItem;

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | string
      | { message?: string | string[] | { message?: string } }
      | undefined;
    if (typeof data === 'string') return data;
    if (data?.message) {
      if (typeof data.message === 'string') return data.message;
      if (Array.isArray(data.message)) return data.message.join('، ');
      if (typeof data.message === 'object' && data.message.message) {
        return data.message.message;
      }
    }
  }
  return fallback;
}
