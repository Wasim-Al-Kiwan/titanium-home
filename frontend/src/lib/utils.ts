import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getDirection(locale: string): 'ltr' | 'rtl' {
  return locale === 'ar' ? 'rtl' : 'ltr';
}

export const categoryLabels: Record<string, { en: string; ar: string }> = {
  LIVING_ROOM: { en: 'Living Room', ar: 'غرفة المعيشة' },
  BEDROOM: { en: 'Bedroom', ar: 'غرفة النوم' },
  DINING_ROOM: { en: 'Dining Room', ar: 'غرفة الطعام' },
  OFFICE: { en: 'Office Furniture', ar: 'أثاث المكتب' },
};

export const projectTypeLabels: Record<string, { en: string; ar: string }> = {
  VILLA: { en: 'Villa', ar: 'فيلا' },
  APARTMENT: { en: 'Apartment', ar: 'شقة' },
  OFFICE: { en: 'Office', ar: 'مكتب' },
  COMMERCIAL: { en: 'Commercial', ar: 'تجاري' },
};
