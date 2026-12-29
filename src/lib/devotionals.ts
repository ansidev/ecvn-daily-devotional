import { getCollection, type CollectionEntry } from 'astro:content';
import type { Locale } from '../i18n/ui';

const dateFormatters: Record<Locale, Intl.DateTimeFormat> = {
  en: new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }),
  vi: new Intl.DateTimeFormat('vi-VN', { dateStyle: 'long', timeZone: 'UTC' }),
};

const monthFormatters: Record<Locale, Intl.DateTimeFormat> = {
  en: new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }),
  vi: new Intl.DateTimeFormat('vi-VN', { month: 'long', year: 'numeric', timeZone: 'UTC' }),
};

export type Devotional = CollectionEntry<'devotionals'>;

export async function getDevotionals() {
  const entries = await getCollection('devotionals');
  return entries.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function getDevotionalStaticPaths() {
  const devotionals = await getDevotionals();

  return devotionals.map((devotional, index) => ({
    params: { id: devotional.id },
    props: {
      devotional,
      newer: devotionals[index - 1],
      older: devotionals[index + 1],
    },
  }));
}

export function formatDevotionalDate(date: Date, locale: Locale) {
  return dateFormatters[locale].format(date);
}
export function formatDevotionalDateShort(date: Date) {
  const day = String(date.getUTCDate()).padStart(2, '0');
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const year = String(date.getUTCFullYear()).padStart(4, '0');
  return `${day}-${month}-${year}`;
}

export function formatDevotionalMonth(date: Date, locale: Locale) {
  const label = monthFormatters[locale].format(date);
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function devotionalMonthKey(date: Date) {
  return date.toISOString().slice(0, 7);
}
