import { Hono } from 'hono';
import { drizzle } from 'drizzle-orm/d1';
import { and, eq, gte, sql } from 'drizzle-orm';
import { z } from 'zod';
import { BookmarkItem, ProgressItem } from '@drmushtaque/shared';
import * as s from '../db/schema';
import { requireRole, type AuthedEnv } from '../session';

/** Signed-in user's own data: profile + progress sync (zikr counts, amal checklist, reading position). */
export const me = new Hono<AuthedEnv>();
me.use('*', requireRole('user'));

me.get('/', c => c.json(c.get('user')));

me.get('/progress', async c => {
  const since = c.req.query('since') ?? new Date(Date.now() - 60 * 86400_000).toISOString().slice(0, 10);
  const rows = await drizzle(c.env.DB).select({ day: s.userProgress.day, kind: s.userProgress.kind, refId: s.userProgress.refId, value: s.userProgress.value, meta: s.userProgress.meta })
    .from(s.userProgress).where(and(eq(s.userProgress.userId, c.get('user').id), gte(s.userProgress.day, since)));
  return c.json({ items: rows });
});

/**
 * Upsert a batch. Counters merge by max so two devices never lose taps; an explicit undo/reset sends
 * meta "set" and overwrites. Reading position is last-write-wins.
 */
me.put('/progress', async c => {
  const parsed = z.object({ items: z.array(ProgressItem).max(500) }).safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: 'invalid', issues: parsed.error.issues }, 400);
  const userId = c.get('user').id;
  const db = drizzle(c.env.DB);
  const stmts = parsed.data.items.map(i => db.insert(s.userProgress)
    .values({ userId, day: i.day, kind: i.kind, refId: i.refId, value: i.value, meta: i.meta ?? null })
    .onConflictDoUpdate({
      target: [s.userProgress.userId, s.userProgress.day, s.userProgress.kind, s.userProgress.refId],
      set: i.kind === 'reading' || i.meta === 'set'
        ? { value: i.value, meta: i.meta ?? null, updatedAt: sql`(strftime('%Y-%m-%dT%H:%M:%fZ','now'))` }
        : { value: sql`max(${s.userProgress.value}, ${i.value})`, updatedAt: sql`(strftime('%Y-%m-%dT%H:%M:%fZ','now'))` },
    }));
  if (stmts.length) await db.batch(stmts as [typeof stmts[0], ...typeof stmts]);
  return c.json({ ok: true, saved: stmts.length });
});

me.get('/bookmarks', async c => {
  const rows = await drizzle(c.env.DB)
    .select({ kind: s.bookmarks.kind, refId: s.bookmarks.refId, title: s.bookmarks.title, removed: s.bookmarks.removed, changedAt: s.bookmarks.changedAt })
    .from(s.bookmarks).where(eq(s.bookmarks.userId, c.get('user').id)).limit(1000);
  return c.json({ items: rows });
});

/** Upsert a batch; for each item the newest change wins, so a removal on one device is not undone by another. */
me.put('/bookmarks', async c => {
  const parsed = z.object({ items: z.array(BookmarkItem).max(500) }).safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: 'invalid', issues: parsed.error.issues }, 400);
  const userId = c.get('user').id;
  const db = drizzle(c.env.DB);
  const now = Date.now();
  const stmts = parsed.data.items.map(i => {
    const changedAt = Math.min(i.changedAt, now); // a phone with a fast clock must not win forever
    return db.insert(s.bookmarks).values({ ...i, userId, changedAt }).onConflictDoUpdate({
      target: [s.bookmarks.userId, s.bookmarks.kind, s.bookmarks.refId],
      set: { title: i.title, removed: i.removed, changedAt },
      setWhere: sql`${s.bookmarks.changedAt} <= ${changedAt}`,
    });
  });
  if (stmts.length) await db.batch(stmts as [typeof stmts[0], ...typeof stmts]);
  return c.json({ ok: true, saved: stmts.length });
});

/** The last book the user opened, so another device can offer "continue reading". */
const LastRead = z.object({ slug: z.string().min(1).max(200), title: z.string().min(1).max(300), at: z.number().int().nonnegative() });
const lastReadKey = { day: '0000-00-00', kind: 'reading' as const, refId: 'last-book' };

me.get('/last-read', async c => {
  const row = await drizzle(c.env.DB).select({ meta: s.userProgress.meta }).from(s.userProgress)
    .where(and(eq(s.userProgress.userId, c.get('user').id), eq(s.userProgress.day, lastReadKey.day), eq(s.userProgress.kind, 'reading'), eq(s.userProgress.refId, lastReadKey.refId))).get();
  const parsed = LastRead.safeParse(row?.meta ? JSON.parse(row.meta) : null);
  return c.json({ item: parsed.success ? parsed.data : null });
});

me.put('/last-read', async c => {
  const parsed = LastRead.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: 'invalid' }, 400);
  const meta = JSON.stringify(parsed.data);
  await drizzle(c.env.DB).insert(s.userProgress).values({ userId: c.get('user').id, ...lastReadKey, value: 0, meta })
    .onConflictDoUpdate({ target: [s.userProgress.userId, s.userProgress.day, s.userProgress.kind, s.userProgress.refId], set: { meta } });
  return c.json({ ok: true });
});
