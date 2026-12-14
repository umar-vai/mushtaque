import { parseYouTubeId } from '@drmushtaque/shared/pure';
import type { AdminEntity } from '@drmushtaque/shared';

export type FieldType = 'text' | 'textarea' | 'richtext' | 'arabic' | 'number' | 'select' | 'datetime' | 'bool' | 'file' | 'youtube';
export type Field = {
  name: string; label: string; type: FieldType; required?: boolean; hint?: string;
  options?: { value: string | number | null; label: string }[];
  /** select fields whose options are the article categories (value = category id or slug). */
  fromCategories?: 'id' | 'slug';
  /** file fields: R2 folder and allowed extensions; sets `sizeField` too. */
  folder?: 'books' | 'audio' | 'images' | 'covers'; accept?: string; sizeField?: string;
  /** Show only when another field has a value. */
  when?: { field: string; is: string };
};
export type EntityConfig = { title: string; singular: string; listTitle: (row: any) => string; listMeta?: (row: any) => string; fields: Field[] };

const status: Field = { name: 'status', label: 'স্ট্যাটাস', type: 'select', options: [{ value: 'published', label: 'পাবলিশড' }, { value: 'draft', label: 'ড্রাফট (হাইড)' }] };
const slug: Field = { name: 'slug', label: 'লিংক (slug)', type: 'text', required: true, hint: 'ওয়েব লিংকের শেষ অংশ। বাংলা বা ইংরেজি অক্ষর, সংখ্যা ও - চিহ্ন।' };

export const ENTITIES: Record<AdminEntity, EntityConfig> = {
  schedule: {
    title: 'সফরসূচি', singular: 'মজলিস', listTitle: r => r.title, listMeta: r => `${r.place} · ${r.startsAt?.slice(0, 16).replace('T', ' ')}`,
    fields: [
      { name: 'title', label: 'টাইটেল', type: 'text', required: true },
      { name: 'kind', label: 'টাইপ', type: 'select', options: [{ value: 'bayan', label: 'বয়ান' }, { value: 'mahfil', label: 'মাহফিল' }, { value: 'travel', label: 'সফর' }, { value: 'other', label: 'অন্যান্য' }] },
      { name: 'place', label: 'স্থান', type: 'text', required: true },
      { name: 'startsAt', label: 'শুরু', type: 'datetime', required: true },
      { name: 'endsAt', label: 'শেষ (ঐচ্ছিক)', type: 'datetime' },
      { name: 'note', label: 'নোট', type: 'textarea' },
    ],
  },
  bayans: {
    title: 'বয়ান', singular: 'বয়ান', listTitle: r => r.title, listMeta: r => [r.kind === 'video' ? 'ভিডিও' : 'অডিও', r.place, r.status === 'draft' ? 'ড্রাফট' : ''].filter(Boolean).join(' · '),
    fields: [
      { name: 'kind', label: 'টাইপ', type: 'select', required: true, options: [{ value: 'video', label: 'ভিডিও (YouTube)' }, { value: 'audio', label: 'অডিও ফাইল' }] },
      { name: 'youtubeId', label: 'YouTube ভিডিওর লিংক', type: 'youtube', required: true, when: { field: 'kind', is: 'video' }, hint: 'শুধু লিংকটি দিন: টাইটেল ও ছবি YouTube থেকে নিজে থেকেই আসবে, ভিডিও চলবে আমাদের প্লেয়ারে। চ্যানেলের নতুন ভিডিও এখানে "ড্রাফট" হয়ে জমা থাকে; যেগুলো চান সেগুলো খুলে "পাবলিশড" করুন।' },
      { name: 'title', label: 'টাইটেল', type: 'text', required: true, hint: 'লিংক দিলে YouTube-এর টাইটেল বসে যায়; চাইলে বদলে নিন।' },
      { name: 'audioKey', label: 'অডিও ফাইল', type: 'file', folder: 'audio', accept: '.mp3,.m4a,.opus', when: { field: 'kind', is: 'audio' } },
      { name: 'place', label: 'স্থান', type: 'text' },
      { name: 'recordedAt', label: 'রেকর্ডের তারিখ', type: 'datetime' },
      { name: 'topic', label: 'বিষয়', type: 'text', hint: 'একই বিষয়ের বয়ানগুলোতে একই নাম দিন।' },
      { name: 'summary', label: 'বয়ানের সারাংশ', type: 'textarea', hint: 'প্রতিটি মূল কথা আলাদা লাইনে লিখুন।' },
      { name: 'featured', label: 'নির্বাচিত বয়ান হিসেবে দেখান', type: 'bool' },
      { name: 'popular', label: 'জনপ্রিয় তালিকায় রাখুন (সম্পাদকের বাছাই)', type: 'bool' },
      { name: 'isLive', label: 'এখন লাইভ চলছে', type: 'bool' },
      status,
    ],
  },
  books: {
    title: 'কিতাব', singular: 'কিতাব', listTitle: r => r.title, listMeta: r => [r.author, r.category, r.status === 'draft' ? 'ড্রাফট' : ''].filter(Boolean).join(' · '),
    fields: [
      { name: 'title', label: 'নাম', type: 'text', required: true },
      { name: 'author', label: 'লেখক', type: 'text' },
      { name: 'category', label: 'ক্যাটাগরি', type: 'select', fromCategories: 'slug' },
      { name: 'fileKey', label: 'PDF ফাইল', type: 'file', required: true, folder: 'books', accept: '.pdf', sizeField: 'sizeBytes' },
      slug,
      { name: 'sortOrder', label: 'সিরিয়াল (ছোট নম্বর আগে)', type: 'number' },
      status,
    ],
  },
  duas: {
    title: 'দোয়া', singular: 'দোয়া', listTitle: r => r.title, listMeta: r => r.category ?? '',
    fields: [
      { name: 'title', label: 'টাইটেল', type: 'text', required: true },
      { name: 'arabic', label: 'আরবি', type: 'arabic', required: true },
      { name: 'transliteration', label: 'বাংলা উচ্চারণ', type: 'textarea' },
      { name: 'meaning', label: 'অর্থ', type: 'textarea', required: true },
      { name: 'source', label: 'রেফারেন্স', type: 'text' },
      { name: 'category', label: 'ক্যাটাগরি', type: 'text' },
      { name: 'sortOrder', label: 'সিরিয়াল', type: 'number' },
    ],
  },
  notices: {
    title: 'নোটিশ', singular: 'নোটিশ', listTitle: r => r.title, listMeta: r => r.createdAt?.slice(0, 10),
    fields: [
      { name: 'title', label: 'টাইটেল', type: 'text', required: true },
      { name: 'body', label: 'বিস্তারিত', type: 'textarea', required: true },
    ],
  },
  articles: {
    title: 'প্রবন্ধ', singular: 'প্রবন্ধ', listTitle: r => r.title, listMeta: r => [r.publishedAt?.slice(0, 10), r.status === 'draft' ? 'ড্রাফট' : ''].filter(Boolean).join(' · '),
    fields: [
      { name: 'title', label: 'টাইটেল', type: 'text', required: true },
      slug,
      { name: 'categoryId', label: 'ক্যাটাগরি', type: 'select', fromCategories: 'id' },
      { name: 'excerpt', label: 'সংক্ষেপ', type: 'textarea' },
      { name: 'body', label: 'লেখা', type: 'richtext', required: true },
      { name: 'publishedAt', label: 'পাবলিশের তারিখ', type: 'datetime' },
      status,
    ],
  },
  pages: {
    title: 'পেজ', singular: 'পেজ', listTitle: r => r.title, listMeta: r => `/page/${r.slug}`,
    fields: [{ name: 'title', label: 'টাইটেল', type: 'text', required: true }, slug, { name: 'body', label: 'লেখা', type: 'richtext', required: true }, status],
  },
  zikr: {
    title: 'যিকির (দৈনিক আমল)', singular: 'যিকির', listTitle: r => r.title, listMeta: r => `দিনে ${r.dailyTarget} বার`,
    fields: [
      { name: 'title', label: 'নাম', type: 'text', required: true },
      { name: 'arabic', label: 'আরবি', type: 'arabic' },
      { name: 'meaning', label: 'অর্থ', type: 'textarea' },
      { name: 'dailyTarget', label: 'দিনে কত বার', type: 'number', required: true },
      { name: 'sortOrder', label: 'সিরিয়াল (ছোট নম্বর আগে)', type: 'number' },
    ],
  },
  categories: {
    title: 'প্রবন্ধের ক্যাটাগরি', singular: 'ক্যাটাগরি', listTitle: r => r.name, listMeta: r => r.slug,
    fields: [{ name: 'name', label: 'নাম', type: 'text', required: true }, slug, { name: 'sortOrder', label: 'সিরিয়াল', type: 'number' }],
  },
};

export const ENTITY_ORDER: AdminEntity[] = ['schedule', 'bayans', 'books', 'duas', 'zikr', 'notices', 'articles', 'pages', 'categories'];

/** Accepts a full YouTube URL or a bare 11-character id (unparseable input is sent as-is and rejected). */
export function youtubeId(input: string): string {
  return parseYouTubeId(input) ?? input.trim();
}

/** "2026-12-20 18:30" or "২০২৬-১২-২০ ১৮:৩০" (device time) ⇄ ISO string. */
export const toLocalInput = (iso?: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(+d)) return iso;
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
};
export const fromLocalInput = (s: string) => {
  const ascii = s.trim().replace(/[০-৯]/g, ch => String('০১২৩৪৫৬৭৮৯'.indexOf(ch))); // Bangla digits are fine
  const d = new Date(ascii.replace(/\s+/, 'T'));
  return Number.isNaN(+d) ? null : d.toISOString();
};
