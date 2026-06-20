import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api/v1';

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

export function setAuthToken(token: string | null) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

export async function fetchCategories(lang: string, featured?: boolean) {
  try {
    const { data } = await api.get('/collections', {
      params: { lang, ...(featured ? { featured: 'true' } : {}) },
    });
    return data;
  } catch {
    return [];
  }
}

export async function fetchCategoryBySlug(slug: string, lang: string) {
  try {
    const { data } = await api.get(`/collections/slug/${slug}`, { params: { lang } });
    return data;
  } catch {
    return null;
  }
}

/** @deprecated Use fetchCategories */
export const fetchCollections = fetchCategories;

/** @deprecated Use fetchCategoryBySlug */
export const fetchCollectionBySlug = fetchCategoryBySlug;

export async function fetchProjects(lang: string, featured?: boolean) {
  try {
    const { data } = await api.get('/projects', {
      params: { lang, ...(featured ? { featured: 'true' } : {}) },
    });
    return data;
  } catch {
    return [];
  }
}

export async function fetchProjectBySlug(slug: string, lang: string) {
  try {
    const { data } = await api.get(`/projects/slug/${slug}`, { params: { lang } });
    return data;
  } catch {
    return null;
  }
}

export type ProductMedia = {
  id?: string;
  url: string;
  type?: 'IMAGE' | 'VIDEO';
  isPrimary?: boolean;
  sortOrder?: number;
};

export type ProductSummary = {
  id: string;
  title: string;
  slug: string;
  coverImage?: string | null;
  media?: ProductMedia[];
  primaryMedia?: ProductMedia | null;
};

export type ProductDetail = ProductSummary & {
  description?: string | null;
  story?: string | null;
  gallery?: string[];
  alternateSlugs?: Record<string, string>;
  collection?: {
    id: string;
    title: string;
    slug: string;
  };
};

export async function fetchProducts(lang: string): Promise<ProductSummary[]> {
  try {
    const { data } = await api.get('/furniture', { params: { lang } });
    return data;
  } catch {
    return [];
  }
}

export async function fetchProductBySlug(
  slug: string,
  lang: string,
): Promise<ProductDetail | null> {
  try {
    const { data } = await api.get(`/furniture/slug/${slug}`, { params: { lang } });
    return data;
  } catch {
    return null;
  }
}

export async function fetchTestimonials(lang: string) {
  try {
    const { data } = await api.get('/testimonials', { params: { lang } });
    return data;
  } catch {
    return [];
  }
}

export async function fetchHeroSlides(lang: string) {
  try {
    const { data } = await api.get('/hero', { params: { lang } });
    return data;
  } catch {
    return [];
  }
}

export type InspirationItem = {
  id: string;
  url: string;
  type: 'IMAGE' | 'VIDEO';
  sortOrder: number;
};

export async function fetchInspirationItems(): Promise<InspirationItem[]> {
  try {
    const { data } = await api.get('/inspiration');
    return data;
  } catch {
    return [];
  }
}

export async function submitContact(form: {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
}) {
  const { data } = await api.post('/contact', form);
  return data;
}

export async function adminLogin(email: string, password: string) {
  const { data } = await api.post('/auth/login', { email, password });
  return data;
}

export async function adminFetchCollections(lang: string, token: string) {
  setAuthToken(token);
  const { data } = await api.get('/collections/admin/all', { params: { lang } });
  return data;
}

export async function adminFetchProjects(lang: string, token: string) {
  setAuthToken(token);
  const { data } = await api.get('/projects/admin/all', { params: { lang } });
  return data;
}

export async function adminFetchMessages(token: string) {
  setAuthToken(token);
  const { data } = await api.get('/contact/admin/messages');
  return data;
}

export async function adminFetchTestimonials(lang: string, token: string) {
  setAuthToken(token);
  const { data } = await api.get('/testimonials/admin/all', { params: { lang } });
  return data;
}

export function getMediaUrl(url: string) {
  if (url.startsWith('http')) return url;
  const base = API_URL.replace('/api/v1', '');
  return `${base}${url}`;
}
