import { Hono } from 'hono';
import { secureHeaders } from 'hono/secure-headers';
import { cors } from 'hono/cors';
import { content } from './routes/content';
import { files } from './routes/files';
import { pollYouTube } from './youtube';

export type AppEnv = { Bindings: Env };

const app = new Hono<AppEnv>();
app.use('*', secureHeaders({ crossOriginResourcePolicy: 'cross-origin' }));
// Public read-only content may be fetched cross-origin (local dev, native WebViews). Admin routes get their own policy.
app.use('/api/*', cors({ origin: '*', allowMethods: ['GET', 'HEAD', 'OPTIONS'] }));
app.use('/files/*', cors({ origin: '*', allowMethods: ['GET', 'HEAD', 'OPTIONS'], exposeHeaders: ['content-range', 'accept-ranges', 'content-length'] }));

app.get('/api/health', c => c.json({ ok: true, service: 'drmushtaque', time: new Date().toISOString() }));
app.route('/api', content);
app.route('/files', files);

// Hashed build chunks: a missing one must be a real 404, never the SPA index.html
// (otherwise a stale page gets "Unexpected token '<'" and renders blank).
app.get('/_expo/*', async c => {
  const res = await c.env.ASSETS.fetch(c.req.raw);
  if (res.headers.get('content-type')?.includes('text/html')) return c.text('Not found', 404);
  return new Response(res.body, res); // asset responses have immutable headers
});

// Legacy WordPress URL → new URL (301), falls back to static assets.
app.all('*', async c => {
  const path = decodeURIComponent(new URL(c.req.url).pathname).replace(/\/+$/, '') || '/';
  if (path.startsWith('/wp-content/uploads/')) {
    return c.redirect(`${c.env.FILES_BASE_URL}/legacy/${path.slice('/wp-content/uploads/'.length)}`, 301);
  }
  const row = await c.env.DB.prepare('SELECT to_path FROM redirects WHERE from_path = ?').bind(path).first<{ to_path: string }>();
  if (row) return c.redirect(row.to_path, 301);
  const res = await c.env.ASSETS.fetch(c.req.raw);
  return new Response(res.body, res);
});

export default {
  fetch: app.fetch,
  scheduled: async (_event, env, ctx) => { ctx.waitUntil(pollYouTube(env)); },
} satisfies ExportedHandler<Env>;
