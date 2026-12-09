import { Hono } from 'hono';
import { drizzle } from 'drizzle-orm/d1';
import { and, desc, eq, gte, asc } from 'drizzle-orm';
import * as s from '../db/schema';
import type { AppEnv } from '../index';

export const content = new Hono<AppEnv>();
const cache = (seconds: number) => `public, max-age=${seconds}, s-maxage=${seconds * 5}`;

content.get('/pages/:slug', async c => {
  const db = drizzle(c.env.DB);
  const [page] = await db.select().from(s.pages)
    .where(and(eq(s.pages.slug, c.req.param('slug')), eq(s.pages.status, 'published'))).limit(1);
  if (!page) return c.json({ error: 'not_found' }, 404);
  c.header('cache-control', cache(60));
  return c.json(page);
});

content.get('/articles', async c => {
  const db = drizzle(c.env.DB);
  const rows = await db.select({ id: s.articles.id, slug: s.articles.slug, title: s.articles.title, excerpt: s.articles.excerpt, publishedAt: s.articles.publishedAt, categoryId: s.articles.categoryId })
    .from(s.articles).where(eq(s.articles.status, 'published')).orderBy(desc(s.articles.publishedAt)).limit(100);
  c.header('cache-control', cache(60));
  return c.json({ items: rows, nextCursor: null });
});

content.get('/articles/:slug', async c => {
  const db = drizzle(c.env.DB);
  const [row] = await db.select().from(s.articles)
    .where(and(eq(s.articles.slug, c.req.param('slug')), eq(s.articles.status, 'published'))).limit(1);
  if (!row) return c.json({ error: 'not_found' }, 404);
  c.header('cache-control', cache(60));
  return c.json(row);
});

content.get('/categories', async c => {
  const db = drizzle(c.env.DB);
  c.header('cache-control', cache(300));
  return c.json({ items: await db.select().from(s.categories).orderBy(asc(s.categories.sortOrder)) });
});

content.get('/books', async c => {
  const db = drizzle(c.env.DB);
  const rows = await db.select().from(s.books).where(eq(s.books.status, 'published')).orderBy(asc(s.books.sortOrder), asc(s.books.title));
  c.header('cache-control', cache(300));
  return c.json({ items: rows, filesBaseUrl: c.env.FILES_BASE_URL });
});

content.get('/bayans', async c => {
  const db = drizzle(c.env.DB);
  const kind = c.req.query('kind');
  const where = kind === 'video' || kind === 'audio'
    ? and(eq(s.bayans.status, 'published'), eq(s.bayans.kind, kind)) : eq(s.bayans.status, 'published');
  const rows = await db.select().from(s.bayans).where(where).orderBy(desc(s.bayans.publishedAt)).limit(60);
  c.header('cache-control', cache(60));
  return c.json({ items: rows, nextCursor: null });
});

content.get('/bayans/:id', async c => {
  const id = Number(c.req.param('id'));
  const row = Number.isInteger(id) ? await drizzle(c.env.DB).select().from(s.bayans).where(and(eq(s.bayans.id, id), eq(s.bayans.status, 'published'))).get() : undefined;
  if (!row) return c.json({ error: 'not_found' }, 404);
  c.header('cache-control', cache(60));
  return c.json(row);
});

content.get('/duas', async c => {
  const db = drizzle(c.env.DB);
  c.header('cache-control', cache(300));
  return c.json({ items: await db.select().from(s.duas).orderBy(asc(s.duas.sortOrder)) });
});

content.get('/zikr', async c => {
  const db = drizzle(c.env.DB);
  c.header('cache-control', cache(60));
  return c.json({ items: await db.select().from(s.zikrDefinitions).orderBy(asc(s.zikrDefinitions.sortOrder), asc(s.zikrDefinitions.id)) });
});

/** Old WordPress path → new path, for links inside migrated content that the app opens itself. */
content.get('/resolve', async c => {
  const path = (c.req.query('path') ?? '').replace(/\/+$/, '');
  const row = path ? await drizzle(c.env.DB).select({ to: s.redirects.toPath }).from(s.redirects).where(eq(s.redirects.fromPath, path)).get() : undefined;
  c.header('cache-control', cache(300));
  return c.json({ to: row?.to ?? null });
});

/** Notices from the last 30 days, newest first (home banner). */
content.get('/notices', async c => {
  const db = drizzle(c.env.DB);
  const from = new Date(Date.now() - 30 * 86400_000).toISOString();
  const rows = await db.select({ id: s.notices.id, title: s.notices.title, body: s.notices.body, createdAt: s.notices.createdAt })
    .from(s.notices).where(gte(s.notices.createdAt, from)).orderBy(desc(s.notices.createdAt)).limit(5);
  c.header('cache-control', cache(60));
  return c.json({ items: rows });
});

content.get('/schedule', async c => {
  const db = drizzle(c.env.DB);
  const from = new Date(Date.now() - 6 * 3600_000).toISOString();
  const rows = await db.select().from(s.scheduleEvents).where(gte(s.scheduleEvents.startsAt, from)).orderBy(asc(s.scheduleEvents.startsAt)).limit(50);
  c.header('cache-control', cache(60));
  return c.json({ items: rows });
});
