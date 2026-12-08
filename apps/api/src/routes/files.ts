import { Hono } from 'hono';
import type { AppEnv } from '../index';

/**
 * Fallback file delivery from R2 through the Worker (used for local dev and before the
 * files.drmushtaque.com R2 custom domain is attached). Supports HTTP Range for PDF/audio seeking.
 */
export const files = new Hono<AppEnv>();

files.get('/*', async c => {
  const key = decodeURIComponent(new URL(c.req.url).pathname.slice('/files/'.length));
  if (!key || key.includes('..')) return c.json({ error: 'bad_key' }, 400);
  const obj = await c.env.MEDIA.get(key, { range: c.req.raw.headers, onlyIf: c.req.raw.headers });
  if (!obj) return c.json({ error: 'not_found' }, 404);
  const headers = new Headers();
  obj.writeHttpMetadata(headers);
  headers.set('etag', obj.httpEtag);
  headers.set('accept-ranges', 'bytes');
  headers.set('cache-control', 'public, max-age=31536000, immutable');
  if (!('body' in obj)) return new Response(null, { status: 304, headers });
  const range = obj.range as { offset: number; length?: number } | undefined;
  if (range && c.req.header('range')) {
    const end = range.offset + (range.length ?? obj.size - range.offset) - 1;
    headers.set('content-range', `bytes ${range.offset}-${end}/${obj.size}`);
    return new Response(obj.body, { status: 206, headers });
  }
  return new Response(obj.body, { headers });
});
