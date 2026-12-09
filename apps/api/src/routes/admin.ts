import { Hono, type Context } from 'hono';
import { createMiddleware } from 'hono/factory';
import { drizzle } from 'drizzle-orm/d1';
import { desc, eq, getTableColumns, like, or, sql } from 'drizzle-orm';
import type { SQLiteTable } from 'drizzle-orm/sqlite-core';
import { z } from 'zod';
import { AdminInput, TeamMemberInput, adminPatch, parseYouTubeId, sanitizeHtml, type AdminEntity } from '@drmushtaque/shared';
import { can, grantFor } from '../access';
import { adminEmails } from '../auth';
import { youtubeMeta } from '../youtube';
import * as s from '../db/schema';
import { requireRole, type AuthedEnv } from '../session';
import { isDevOrigin } from '../auth';

/**
 * Admin API. Every route needs a team member (checked server-side, per section and action); every successful write is
 * followed by an audit_log row (who, what, which row, the submitted data; deletes keep the full row).
 */
export const admin = new Hono<AuthedEnv>();
admin.use('*', requireRole('editor'));
admin.use('*', async (c, next) => {
  // Cookie-authenticated writes must come from our own origin (CSRF). Native clients send no Origin.
  const origin = c.req.header('origin');
  if (c.req.method !== 'GET' && origin && origin !== new URL(c.env.BETTER_AUTH_URL).origin && !isDevOrigin(c.env, origin))
    return c.json({ error: 'bad_origin' }, 403);
  await next();
});

admin.get('/me', c => c.json(c.get('user')));

/** Paste a YouTube link → its title and thumbnail (admin form preview). */
admin.get('/youtube', async c => {
  if (!can(c.get('user'), 'bayans', 'view')) return c.json({ error: 'forbidden' }, 403);
  const id = parseYouTubeId(c.req.query('url'));
  if (!id) return c.json({ error: 'bad_link' }, 400);
  const r = await youtubeMeta(id);
  return r.ok ? c.json(r.meta) : c.json({ error: r.error, id }, r.error === 'unavailable' ? 502 : 422);
});

/** Video bayans: accept a full link and fill a missing title from YouTube, so a link alone is enough. */
async function prepareBayan(body: unknown) {
  if (!body || typeof body !== 'object') return body;
  const b = { ...(body as Record<string, unknown>) };
  if (b.kind !== 'video' || b.youtubeId == null) return b;
  b.youtubeId = parseYouTubeId(String(b.youtubeId)) ?? b.youtubeId;
  if (!String(b.title ?? '').trim() && typeof b.youtubeId === 'string') {
    const r = await youtubeMeta(b.youtubeId).catch(() => null);
    if (r?.ok) b.title = r.meta.title;
  }
  return b;
}

type Entity = { table: SQLiteTable & { id: any }; search: any[]; order: any; html?: string[] };
const entities: Record<AdminEntity, Entity> = {
  pages: { table: s.pages, search: [s.pages.title, s.pages.slug], order: desc(s.pages.updatedAt), html: ['body'] },
  articles: { table: s.articles, search: [s.articles.title, s.articles.slug], order: desc(s.articles.publishedAt), html: ['body'] },
  categories: { table: s.categories, search: [s.categories.name, s.categories.slug], order: s.categories.sortOrder },
  books: { table: s.books, search: [s.books.title, s.books.author], order: desc(s.books.updatedAt) },
  bayans: { table: s.bayans, search: [s.bayans.title, s.bayans.place], order: desc(s.bayans.publishedAt) },
  duas: { table: s.duas, search: [s.duas.title, s.duas.meaning], order: s.duas.sortOrder },
  schedule: { table: s.scheduleEvents, search: [s.scheduleEvents.title, s.scheduleEvents.place], order: desc(s.scheduleEvents.startsAt) },
  notices: { table: s.notices, search: [s.notices.title], order: desc(s.notices.createdAt) },
  zikr: { table: s.zikrDefinitions, search: [s.zikrDefinitions.title, s.zikrDefinitions.meaning], order: s.zikrDefinitions.sortOrder },
};

const audit = (c: Context<AuthedEnv>, action: string, entity: string, entityId: string | number | null, diff: unknown) =>
  drizzle(c.env.DB).insert(s.auditLog).values({ actorId: c.get('user').id, action, entity, entityId: entityId == null ? null : String(entityId), diff: diff == null ? null : JSON.stringify(diff).slice(0, 20_000) });

function parse(name: AdminEntity, body: unknown, partial: boolean) {
  const res = partial ? adminPatch(name, body) : (AdminInput[name] as z.ZodTypeAny).safeParse(body);
  if (!res.success) return { error: res.error.issues };
  const data = { ...(res.data as Record<string, unknown>) };
  for (const f of entities[name].html ?? []) if (typeof data[f] === 'string') data[f] = sanitizeHtml(data[f] as string);
  const cols = getTableColumns(entities[name].table);
  if ('updatedAt' in cols) data.updatedAt = new Date().toISOString();
  return { data };
}

const allow = (section: AdminEntity, action: 'view' | 'add' | 'edit' | 'remove') =>
  createMiddleware<AuthedEnv>(async (c, next) => {
    const g = c.get('user');
    // Article and book forms need the category list even without the right to manage categories.
    const readsCategories = section === 'categories' && action === 'view' && (can(g, 'articles', 'view') || can(g, 'books', 'view'));
    if (!can(g, section, action) && !readsCategories) return c.json({ error: 'forbidden' }, 403);
    await next();
  });

const idParam = (c: Context) => { const n = Number(c.req.param('id')); return Number.isInteger(n) && n > 0 ? n : null; };
const conflict = (e: unknown) => /UNIQUE constraint failed/.test(String((e as Error)?.message ?? e));

for (const name of Object.keys(entities) as AdminEntity[]) {
  const { table, search, order } = entities[name];

  admin.get(`/${name}`, allow(name, 'view'), async c => {
    const q = c.req.query('q')?.trim();
    const limit = Math.min(Number(c.req.query('limit')) || 50, 200);
    const offset = Math.max(Number(c.req.query('offset')) || 0, 0);
    const db = drizzle(c.env.DB);
    const where = q ? or(...search.map(col => like(col, `%${q}%`))) : undefined;
    const [items, [{ n }]] = await Promise.all([
      db.select().from(table).where(where).orderBy(order).limit(limit).offset(offset),
      db.select({ n: sql<number>`count(*)` }).from(table).where(where),
    ]);
    return c.json({ items, total: n });
  });

  admin.get(`/${name}/:id`, allow(name, 'view'), async c => {
    const id = idParam(c);
    if (!id) return c.json({ error: 'bad_id' }, 400);
    const [row] = await drizzle(c.env.DB).select().from(table).where(eq(table.id, id)).limit(1);
    return row ? c.json(row) : c.json({ error: 'not_found' }, 404);
  });

  admin.post(`/${name}`, allow(name, 'add'), async c => {
    let body = await c.req.json().catch(() => null);
    if (name === 'bayans') body = await prepareBayan(body);
    const p = parse(name, body, false);
    if (p.error) return c.json({ error: 'invalid', issues: p.error }, 400);
    const db = drizzle(c.env.DB);
    try {
      const [row] = await db.insert(table).values(p.data as any).returning();
      await audit(c, 'create', name, (row as any).id, p.data);
      return c.json(row, 201);
    } catch (e) {
      if (conflict(e)) return c.json({ error: 'duplicate' }, 409);
      throw e;
    }
  });

  admin.put(`/${name}/:id`, allow(name, 'edit'), async c => {
    const id = idParam(c);
    if (!id) return c.json({ error: 'bad_id' }, 400);
    let body = await c.req.json().catch(() => null);
    if (name === 'bayans') body = await prepareBayan(body);
    const p = parse(name, body, true);
    if (p.error) return c.json({ error: 'invalid', issues: p.error }, 400);
    const db = drizzle(c.env.DB);
    try {
      const [row] = await db.update(table).set(p.data as any).where(eq(table.id, id)).returning();
      if (!row) return c.json({ error: 'not_found' }, 404);
      await audit(c, 'update', name, id, p.data);
      return c.json(row);
    } catch (e) {
      if (conflict(e)) return c.json({ error: 'duplicate' }, 409);
      throw e;
    }
  });

  if ('status' in getTableColumns(table)) {
    /** One tap in the list: make a draft visible. */
    admin.post(`/${name}/:id/publish`, allow(name, 'edit'), async c => {
      const id = idParam(c);
      if (!id) return c.json({ error: 'bad_id' }, 400);
      const [row] = await drizzle(c.env.DB).update(table).set({ status: 'published', updatedAt: new Date().toISOString() } as any).where(eq(table.id, id)).returning();
      if (!row) return c.json({ error: 'not_found' }, 404);
      await audit(c, 'update', name, id, { status: 'published' });
      return c.json(row);
    });
  }

  admin.delete(`/${name}/:id`, allow(name, 'remove'), async c => {
    const id = idParam(c);
    if (!id) return c.json({ error: 'bad_id' }, 400);
    const db = drizzle(c.env.DB);
    const [row] = await db.delete(table).where(eq(table.id, id)).returning();
    if (!row) return c.json({ error: 'not_found' }, 404);
    await audit(c, 'delete', name, id, row); // full row kept so a deletion can be restored by hand
    return c.json({ ok: true });
  });
}

// ── Files: multipart upload to R2 (PDFs up to a few hundred MB, sent in 20 MB parts) ──
const KEY_RE = /^(books|audio|images|covers)\/[\p{L}\p{M}\p{N}._ -]{1,200}$/u;
const TYPES: Record<string, string> = { pdf: 'application/pdf', mp3: 'audio/mpeg', m4a: 'audio/mp4', opus: 'audio/ogg', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
const contentType = (key: string) => TYPES[key.split('.').pop()?.toLowerCase() ?? ''];

/** Uploading needs the right to add or edit in the section the folder belongs to. */
const FOLDER_SECTIONS: Record<string, AdminEntity[]> = { books: ['books'], covers: ['books'], audio: ['bayans'], images: ['pages', 'articles'] };
const mayUpload = (c: Context<AuthedEnv>, key: string) =>
  (FOLDER_SECTIONS[key.split('/')[0]] ?? []).some(sec => can(c.get('user'), sec, 'add') || can(c.get('user'), sec, 'edit'));

admin.post('/upload/start', async c => {
  const body = z.object({ key: z.string() }).safeParse(await c.req.json().catch(() => null));
  const key = body.success ? body.data.key.normalize('NFC') : '';
  if (!KEY_RE.test(key) || !contentType(key)) return c.json({ error: 'bad_key' }, 400);
  if (!mayUpload(c, key)) return c.json({ error: 'forbidden' }, 403);
  if (await c.env.MEDIA.head(key)) return c.json({ error: 'exists' }, 409);
  const up = await c.env.MEDIA.createMultipartUpload(key, { httpMetadata: { contentType: contentType(key), cacheControl: 'public, max-age=31536000, immutable' } });
  return c.json({ key, uploadId: up.uploadId });
});

admin.put('/upload/part', async c => {
  const key = c.req.query('key') ?? '', uploadId = c.req.query('uploadId') ?? '', part = Number(c.req.query('part'));
  if (!KEY_RE.test(key) || !uploadId || !Number.isInteger(part) || part < 1 || part > 10_000 || !c.req.raw.body) return c.json({ error: 'bad_request' }, 400);
  if (!mayUpload(c, key)) return c.json({ error: 'forbidden' }, 403);
  const p = await c.env.MEDIA.resumeMultipartUpload(key, uploadId).uploadPart(part, c.req.raw.body);
  return c.json({ partNumber: p.partNumber, etag: p.etag });
});

admin.post('/upload/complete', async c => {
  const body = z.object({ key: z.string(), uploadId: z.string(), parts: z.array(z.object({ partNumber: z.number().int(), etag: z.string() })).min(1) })
    .safeParse(await c.req.json().catch(() => null));
  if (!body.success || !KEY_RE.test(body.data.key)) return c.json({ error: 'bad_request' }, 400);
  if (!mayUpload(c, body.data.key)) return c.json({ error: 'forbidden' }, 403);
  const obj = await c.env.MEDIA.resumeMultipartUpload(body.data.key, body.data.uploadId).complete(body.data.parts);
  await audit(c, 'upload', 'file', obj.key, { size: obj.size });
  return c.json({ key: obj.key, size: obj.size });
});

admin.post('/upload/abort', async c => {
  const body = z.object({ key: z.string(), uploadId: z.string() }).safeParse(await c.req.json().catch(() => null));
  if (!body.success || !KEY_RE.test(body.data.key)) return c.json({ error: 'bad_request' }, 400);
  if (!mayUpload(c, body.data.key)) return c.json({ error: 'forbidden' }, 403);
  await c.env.MEDIA.resumeMultipartUpload(body.data.key, body.data.uploadId).abort();
  return c.json({ ok: true });
});

// ── Team & audit (admin only) ──
/** Team members (with their name once they have signed in), legacy role rows and the fixed bootstrap admins. */
admin.get('/team', requireRole('admin'), async c => {
  const db = drizzle(c.env.DB);
  const [rows, users] = await Promise.all([
    db.select().from(s.teamMembers),
    db.select({ name: s.user.name, email: s.user.email, image: s.user.image, role: s.user.role }).from(s.user).limit(2000),
  ]);
  const byEmail = new Map(users.map(u => [u.email.toLowerCase(), u]));
  const fixed = adminEmails(c.env);
  const team = new Map(rows.map(r => [r.email, r]));
  const emails = new Set([...fixed, ...team.keys(), ...users.filter(u => u.role !== 'user').map(u => u.email.toLowerCase())]);
  const items = [...emails].map(email => {
    const u = byEmail.get(email);
    const grant = grantFor(fixed.has(email), team.get(email), u?.role);
    return { email, name: u?.name ?? null, image: u?.image ?? null, signedIn: !!u, fixed: fixed.has(email), ...grant };
  }).sort((a, b) => Number(b.role === 'admin') - Number(a.role === 'admin') || a.email.localeCompare(b.email));
  return c.json({ items });
});

admin.put('/team', requireRole('admin'), async c => {
  const body = TeamMemberInput.safeParse(await c.req.json().catch(() => null));
  if (!body.success) return c.json({ error: 'invalid', issues: body.error.issues }, 400);
  const m = body.data;
  if (m.email === c.get('user').email.toLowerCase()) return c.json({ error: 'cannot_change_self' }, 400);
  if (adminEmails(c.env).has(m.email)) return c.json({ error: 'fixed_admin' }, 400);
  const db = drizzle(c.env.DB);
  const values = { role: m.role, sections: m.sections, canAdd: m.add, canEdit: m.edit, canRemove: m.remove, updatedAt: new Date().toISOString() };
  await db.batch([
    db.insert(s.teamMembers).values({ email: m.email, addedBy: c.get('user').id, ...values }).onConflictDoUpdate({ target: s.teamMembers.email, set: values }),
    db.update(s.user).set({ role: m.role, updatedAt: new Date() }).where(sql`lower(${s.user.email}) = ${m.email}`),
  ]);
  await audit(c, 'set_role', 'user', m.email, m);
  return c.json({ ok: true });
});

admin.delete('/team/:email', requireRole('admin'), async c => {
  const email = c.req.param('email').trim().toLowerCase();
  if (email === c.get('user').email.toLowerCase()) return c.json({ error: 'cannot_change_self' }, 400);
  if (adminEmails(c.env).has(email)) return c.json({ error: 'fixed_admin' }, 400);
  const db = drizzle(c.env.DB);
  await db.batch([
    db.delete(s.teamMembers).where(eq(s.teamMembers.email, email)),
    db.update(s.user).set({ role: 'user', updatedAt: new Date() }).where(sql`lower(${s.user.email}) = ${email}`),
  ]);
  await audit(c, 'remove_member', 'user', email, null);
  return c.json({ ok: true });
});

admin.get('/audit', requireRole('admin'), async c => {
  const db = drizzle(c.env.DB);
  const items = await db.select({ id: s.auditLog.id, action: s.auditLog.action, entity: s.auditLog.entity, entityId: s.auditLog.entityId, at: s.auditLog.at, actor: s.user.name, actorEmail: s.user.email })
    .from(s.auditLog).leftJoin(s.user, eq(s.user.id, s.auditLog.actorId)).orderBy(desc(s.auditLog.id)).limit(200);
  return c.json({ items });
});
