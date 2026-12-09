import { Hono } from 'hono';
import { secureHeaders } from 'hono/secure-headers';
import { cors } from 'hono/cors';
import { content } from './routes/content';
import { files } from './routes/files';
import { pollYouTube } from './youtube';
import { createAuth, isDevOrigin } from './auth';
import { seo } from './routes/seo';
import { previewFor, withPreview } from './preview';
import { me } from './routes/me';
import { admin } from './routes/admin';

export type AppEnv = { Bindings: Env };

const app = new Hono<AppEnv>();
// One canonical host: www.drmushtaque.com → drmushtaque.com (keeps path and query).
app.use('*', async (c, next) => {
  const url = new URL(c.req.url);
  if (url.hostname.startsWith('www.')) { url.hostname = url.hostname.slice(4); return c.redirect(url.toString(), 301); }
  await next();
});
app.use('*', secureHeaders({ crossOriginResourcePolicy: 'cross-origin' }));
// Public read-only content may be fetched cross-origin (local dev, native WebViews). Admin routes get their own policy.
const PRIVATE = /^\/api\/(auth|me|admin)(\/|$)/;
const publicCors = cors({ origin: '*', allowMethods: ['GET', 'HEAD', 'OPTIONS'] });
// Signed-in routes: same origin in production; localhost only for the Expo web dev server.
const privateCors = cors({ origin: (o, c) => (isDevOrigin(c.env as Env, o) ? o : null), credentials: true, allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'], allowHeaders: ['content-type', 'authorization', 'expo-origin'] });
app.use('/api/*', (c, next) => (PRIVATE.test(c.req.path) ? privateCors(c, next) : publicCors(c, next)));
app.use('/files/*', cors({ origin: '*', allowMethods: ['GET', 'HEAD', 'OPTIONS'], exposeHeaders: ['content-range', 'accept-ranges', 'content-length'] }));

app.get('/api/health', c => c.json({ ok: true, service: 'drmushtaque', time: new Date().toISOString() }));
app.on(['GET', 'POST'], '/api/auth/*', c => createAuth(c.env).handler(c.req.raw));
app.route('/api/me', me);
app.route('/api/admin', admin);
app.route('/api', content);
// Unknown API paths answer with JSON, not the app's HTML shell.
app.all('/api/*', c => c.json({ error: 'not_found' }, 404));
app.route('/files', files);
app.route('/', seo);

// Hashed build chunks: a missing one must be a real 404, never the SPA index.html
// (otherwise a stale page gets "Unexpected token '<'" and renders blank).
app.get('/_expo/*', async c => {
  const res = await c.env.ASSETS.fetch(c.req.raw);
  if (res.headers.get('content-type')?.includes('text/html')) return c.text('Not found', 404);
  const out = new Response(res.body, res); // asset responses have immutable headers
  // File names carry a content hash, so a phone never needs to ask about the same file twice.
  if (res.ok) out.headers.set('cache-control', 'public, max-age=31536000, immutable');
  return out;
});

// Paths the app itself owns: never look these up in the legacy redirect table.
const APP_ROUTE = /^\/(?:$|bayan|kitab|amal|more|page\/|articles|duas|schedule|settings|saved|search|account|admin)/;

// Legacy WordPress URL → new URL (301), falls back to the app (static assets / SPA shell).
app.all('*', async c => {
  const url = new URL(c.req.url);
  let path: string;
  try { path = decodeURIComponent(url.pathname); } catch { path = url.pathname; }
  path = path.replace(/\/+$/, '') || '/';
  if (path.startsWith('/wp-content/uploads/')) {
    return c.redirect(`${c.env.FILES_BASE_URL}/legacy/${url.pathname.replace(/\/+$/, '').slice('/wp-content/uploads/'.length)}`, 301);
  }
  if (path.startsWith('/wp-') || path === '/xmlrpc.php' || path.endsWith('.php')) return c.text('Gone', 410); // WordPress is retired
  if (!APP_ROUTE.test(path)) {
    const row = await c.env.DB.prepare('SELECT to_path FROM redirects WHERE from_path = ?').bind(path).first<{ to_path: string }>();
    if (row) return c.redirect(encodeURI(row.to_path), 301);
  }
  const res = await c.env.ASSETS.fetch(c.req.raw);
  if (c.req.method === 'GET' && res.ok && res.headers.get('content-type')?.includes('text/html')) {
    // A failed lookup must never break the page: fall back to the plain shell.
    const preview = await previewFor(c.env, path).catch(() => null);
    if (preview) {
      const out = withPreview(new Response(res.body, res), preview, url.toString());
      out.headers.delete('etag'); // the shell's ETag no longer describes the rewritten page
      return out;
    }
  }
  return new Response(res.body, res);
});

export default {
  fetch: app.fetch,
  scheduled: async (_event, env, ctx) => { ctx.waitUntil(pollYouTube(env)); },
} satisfies ExportedHandler<Env>;
