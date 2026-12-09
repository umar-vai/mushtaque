/** Helpers without zod: the app imports runtime values from here so zod stays out of its bundle. */
export { sanitizeHtml, textToHtml } from './sanitize';

const entities = ['pages', 'articles', 'categories', 'books', 'bayans', 'duas', 'schedule', 'notices', 'zikr'] as const;
export type AdminEntity = (typeof entities)[number];
export const ADMIN_ENTITIES: AdminEntity[] = [...entities];

/** YouTube video id from a pasted link (watch, youtu.be, shorts, live, embed, m.) or a bare 11-character id. */
export function parseYouTubeId(input: string | null | undefined): string | null {
  const s = (input ?? '').trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  const m = s.match(/(?:[?&]v=|youtu\.be\/|\/shorts\/|\/live\/|\/embed\/)([\w-]{11})(?![\w-])/);
  return m ? m[1] : null;
}

/** What the admin sees after pasting a link: YouTube's own title and thumbnail. */
export type YouTubeMeta = { id: string; title: string; channel: string; thumbnail: string };
