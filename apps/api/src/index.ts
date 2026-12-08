import { Hono } from 'hono';
import { secureHeaders } from 'hono/secure-headers';
import { content } from './routes/content';
import { files } from './routes/files';
import { pollYouTube } from './youtube';

export type AppEnv = { Bindings: Env };

const app = new Hono<AppEnv>();
app.use('*', secureHeaders());

app.get('/api/health', c => c.json({ ok: true, service: 'drmushtaque', time: new Date().toISOString() }));
app.route('/api', content);
app.route('/files', files);

// Legacy WordPress URL → new URL (301), falls back to static assets.
app.all('*', async c => {
  const path = decodeURIComponent(new URL(c.req.url).pathname).replace(/\/+$/, '') || '/';
  if (path.startsWith('/wp-content/uploads/')) {
    return c.redirect(`${c.env.FILES_BASE_URL}/legacy/${path.slice('/wp-content/uploads/'.length)}`, 301);
  }
  const row = await c.env.DB.prepare('SELECT to_path FROM redirects WHERE from_path = ?').bind(path).first<{ to_path: string }>();
  if (row) return c.redirect(row.to_path, 301);
  return c.env.ASSETS.fetch(c.req.raw);
});

export default {
  fetch: app.fetch,
  scheduled: async (_event, env, ctx) => { ctx.waitUntil(pollYouTube(env)); },
} satisfies ExportedHandler<Env>;
