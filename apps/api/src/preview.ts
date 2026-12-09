import { drizzle } from 'drizzle-orm/d1';
import { and, eq } from 'drizzle-orm';
import * as s from './db/schema';

/**
 * Link previews (Facebook, WhatsApp, Google): the web app is one HTML shell, so the title, description and
 * picture of a shared page are written into that shell on the way out.
 */
export type Preview = { title: string; description: string; image?: string };

const SITE = 'ড. মুশতাক আহমদ';
const DEFAULT: Preview = { title: SITE, description: 'বয়ান, কিতাব, দৈনিক আমল, নামাজের সময় ও সফরসূচি।' };

const plain = (html: string | null | undefined) => (html ?? '').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim().slice(0, 180);
const titled = (title: string, description?: string, image?: string): Preview => ({ title: `${title} · ${SITE}`, description: description || DEFAULT.description, image });

export async function previewFor(env: Env, path: string): Promise<Preview> {
  const [, section, key] = path.split('/');
  if (!key) return DEFAULT;
  const db = drizzle(env.DB);
  if (section === 'articles') {
    const r = await db.select().from(s.articles).where(and(eq(s.articles.slug, key), eq(s.articles.status, 'published'))).get();
    if (r) return titled(r.title, r.excerpt || plain(r.body));
  } else if (section === 'page') {
    const r = await db.select().from(s.pages).where(and(eq(s.pages.slug, key), eq(s.pages.status, 'published'))).get();
    if (r) return titled(r.title, plain(r.body));
  } else if (section === 'kitab') {
    const r = await db.select().from(s.books).where(and(eq(s.books.slug, key), eq(s.books.status, 'published'))).get();
    if (r) return titled(r.title, [r.author, 'পিডিএফ কিতাব'].filter(Boolean).join(' · '));
  } else if (section === 'bayan' && /^\d+$/.test(key)) {
    const r = await db.select().from(s.bayans).where(and(eq(s.bayans.id, Number(key)), eq(s.bayans.status, 'published'))).get();
    if (r) return titled(r.title, r.place ?? 'বয়ান', r.youtubeId ? `https://i.ytimg.com/vi/${r.youtubeId}/hqdefault.jpg` : undefined);
  }
  return DEFAULT;
}

const attr = (v: string) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function withPreview(res: Response, p: Preview, url: string): Response {
  const meta = [
    ['name', 'description', p.description],
    ['property', 'og:site_name', SITE],
    ['property', 'og:type', 'website'],
    ['property', 'og:title', p.title],
    ['property', 'og:description', p.description],
    ['property', 'og:url', url],
    ...(p.image ? [['property', 'og:image', p.image]] : []),
  ].map(([k, n, v]) => `<meta ${k}="${n}" content="${attr(v)}">`).join('');
  return new HTMLRewriter()
    .on('title', { element: e => { e.setInnerContent(p.title); } })
    .on('head', { element: e => { e.append(meta, { html: true }); } })
    .transform(res);
}
