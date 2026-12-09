import { Hono } from 'hono';
import { drizzle } from 'drizzle-orm/d1';
import { eq } from 'drizzle-orm';
import * as s from '../db/schema';
import type { AppEnv } from '../index';

/** robots.txt and sitemap.xml (without these the app shell was served for both). */
export const seo = new Hono<AppEnv>();

seo.get('/robots.txt', c => c.text(`User-agent: *\nDisallow: /admin\nDisallow: /account\nDisallow: /api/\nSitemap: ${c.env.BETTER_AUTH_URL}/sitemap.xml\n`));

seo.get('/sitemap.xml', async c => {
  const db = drizzle(c.env.DB);
  const [pages, articles, books, bayans] = await Promise.all([
    db.select({ slug: s.pages.slug }).from(s.pages).where(eq(s.pages.status, 'published')),
    db.select({ slug: s.articles.slug }).from(s.articles).where(eq(s.articles.status, 'published')),
    db.select({ slug: s.books.slug }).from(s.books).where(eq(s.books.status, 'published')),
    db.select({ id: s.bayans.id }).from(s.bayans).where(eq(s.bayans.status, 'published')),
  ]);
  const paths = [
    '/', '/bayan', '/kitab', '/amal', '/duas', '/schedule', '/articles', '/more',
    ...pages.map(p => `/page/${p.slug}`), ...articles.map(a => `/articles/${a.slug}`),
    ...books.map(b => `/kitab/${b.slug}`), ...bayans.map(b => `/bayan/${b.id}`),
  ];
  const urls = paths.map(p => `<url><loc>${c.env.BETTER_AUTH_URL}${p.split('/').map(encodeURIComponent).join('/')}</loc></url>`).join('');
  c.header('content-type', 'application/xml; charset=utf-8');
  c.header('cache-control', 'public, max-age=3600');
  return c.body(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
});
