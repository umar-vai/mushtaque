import { sqliteTable, text, integer, index, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

const now = sql`(strftime('%Y-%m-%dT%H:%M:%fZ','now'))`;
const timestamps = {
  createdAt: text('created_at').notNull().default(now),
  updatedAt: text('updated_at').notNull().default(now),
};

export const pages = sqliteTable('pages', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  status: text('status', { enum: ['draft', 'published'] }).notNull().default('published'),
  legacyWpId: integer('legacy_wp_id'),
  legacyPath: text('legacy_path'),
  ...timestamps,
});

export const categories = sqliteTable('categories', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const articles = sqliteTable('articles', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  excerpt: text('excerpt'),
  body: text('body').notNull(),
  categoryId: integer('category_id').references(() => categories.id),
  status: text('status', { enum: ['draft', 'published'] }).notNull().default('published'),
  publishedAt: text('published_at').notNull().default(now),
  legacyWpId: integer('legacy_wp_id'),
  legacyPath: text('legacy_path'),
  ...timestamps,
}, t => [index('articles_published_idx').on(t.status, t.publishedAt)]);

export const books = sqliteTable('books', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  author: text('author'),
  category: text('category'),
  fileKey: text('file_key').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  pageCount: integer('page_count'),
  coverKey: text('cover_key'),
  sortOrder: integer('sort_order').notNull().default(0),
  status: text('status', { enum: ['draft', 'published'] }).notNull().default('published'),
  legacyUrl: text('legacy_url'),
  ...timestamps,
});

export const bayans = sqliteTable('bayans', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  kind: text('kind', { enum: ['video', 'audio'] }).notNull(),
  title: text('title').notNull(),
  youtubeId: text('youtube_id').unique(),
  audioKey: text('audio_key'),
  durationSec: integer('duration_sec'),
  place: text('place'),
  recordedAt: text('recorded_at'),
  topic: text('topic'),
  summary: text('summary'),
  featured: integer('featured', { mode: 'boolean' }).notNull().default(false),
  popular: integer('popular', { mode: 'boolean' }).notNull().default(false),
  publishedAt: text('published_at').notNull().default(now),
  isLive: integer('is_live', { mode: 'boolean' }).notNull().default(false),
  status: text('status', { enum: ['draft', 'published'] }).notNull().default('published'),
  ...timestamps,
}, t => [index('bayans_published_idx').on(t.status, t.publishedAt)]);

export const duas = sqliteTable('duas', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  arabic: text('arabic').notNull(),
  transliteration: text('transliteration'),
  meaning: text('meaning').notNull(),
  source: text('source'),
  audioKey: text('audio_key'),
  category: text('category'),
  sortOrder: integer('sort_order').notNull().default(0),
  ...timestamps,
});

export const scheduleEvents = sqliteTable('schedule_events', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  kind: text('kind', { enum: ['bayan', 'mahfil', 'travel', 'other'] }).notNull().default('bayan'),
  place: text('place').notNull(),
  startsAt: text('starts_at').notNull(),
  endsAt: text('ends_at'),
  note: text('note'),
  ...timestamps,
}, t => [index('schedule_starts_idx').on(t.startsAt)]);

export const notices = sqliteTable('notices', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  body: text('body').notNull(),
  pushedAt: text('pushed_at'),
  ...timestamps,
});

export const zikrDefinitions = sqliteTable('zikr_definitions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  arabic: text('arabic'),
  meaning: text('meaning'),
  dailyTarget: integer('daily_target').notNull().default(100),
  sortOrder: integer('sort_order').notNull().default(0),
  /** Stable id used in progress rows for the six built-in zikr; null for ones the office adds. */
  refKey: text('ref_key').unique(),
});

/** A signed-in user's saved books, bayans and articles. Removal is kept as a flag so it reaches other devices. */
export const bookmarks = sqliteTable('bookmarks', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  kind: text('kind', { enum: ['book', 'bayan', 'article'] }).notNull(),
  refId: text('ref_id').notNull(), // book/article slug, bayan id
  title: text('title').notNull(),
  removed: integer('removed', { mode: 'boolean' }).notNull().default(false),
  changedAt: integer('changed_at').notNull(), // ms, set by the device; newest wins
}, t => [uniqueIndex('bookmarks_unique').on(t.userId, t.kind, t.refId)]);

/** Who may use the admin panel, keyed by Google e-mail so a person can be added before their first sign-in. */
export const teamMembers = sqliteTable('team_members', {
  email: text('email').primaryKey(), // lower case
  role: text('role', { enum: ['editor', 'admin'] }).notNull(),
  sections: text('sections', { mode: 'json' }).$type<string[]>().notNull(),
  canAdd: integer('can_add', { mode: 'boolean' }).notNull().default(true),
  canEdit: integer('can_edit', { mode: 'boolean' }).notNull().default(true),
  canRemove: integer('can_remove', { mode: 'boolean' }).notNull().default(false),
  addedBy: text('added_by'),
  ...timestamps,
});

/** Users are owned by the auth library (Better Auth) — added in Phase 3 migration. */
export const userProgress = sqliteTable('user_progress', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull(),
  day: text('day').notNull(), // YYYY-MM-DD in user's timezone
  kind: text('kind', { enum: ['zikr', 'amal', 'reading'] }).notNull(),
  refId: text('ref_id').notNull(), // zikr id / amal key / book id
  value: integer('value').notNull().default(0),
  meta: text('meta'), // JSON (e.g. last page)
  ...timestamps,
}, t => [uniqueIndex('progress_unique').on(t.userId, t.day, t.kind, t.refId)]);

export const pushTokens = sqliteTable('push_tokens', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id'),
  platform: text('platform', { enum: ['expo', 'web'] }).notNull(),
  token: text('token').notNull().unique(),
  ...timestamps,
});

export const redirects = sqliteTable('redirects', {
  fromPath: text('from_path').primaryKey(),
  toPath: text('to_path').notNull(),
});

export const auditLog = sqliteTable('audit_log', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  actorId: text('actor_id').notNull(),
  action: text('action').notNull(),
  entity: text('entity').notNull(),
  entityId: text('entity_id'),
  diff: text('diff'),
  at: text('at').notNull().default(now),
});

// ── Auth (Better Auth core tables; field names must match the library's model) ──
const ts = (name: string) => integer(name, { mode: 'timestamp_ms' });

export const user = sqliteTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: integer('email_verified', { mode: 'boolean' }).notNull().default(false),
  image: text('image'),
  role: text('role', { enum: ['user', 'editor', 'admin'] }).notNull().default('user'),
  createdAt: ts('created_at').notNull(),
  updatedAt: ts('updated_at').notNull(),
});

export const session = sqliteTable('session', {
  id: text('id').primaryKey(),
  expiresAt: ts('expires_at').notNull(),
  token: text('token').notNull().unique(),
  createdAt: ts('created_at').notNull(),
  updatedAt: ts('updated_at').notNull(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
}, t => [index('session_user_idx').on(t.userId)]);

export const account = sqliteTable('account', {
  id: text('id').primaryKey(),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: ts('access_token_expires_at'),
  refreshTokenExpiresAt: ts('refresh_token_expires_at'),
  scope: text('scope'),
  password: text('password'),
  createdAt: ts('created_at').notNull(),
  updatedAt: ts('updated_at').notNull(),
}, t => [index('account_user_idx').on(t.userId)]);

export const verification = sqliteTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: ts('expires_at').notNull(),
  createdAt: ts('created_at').notNull(),
  updatedAt: ts('updated_at').notNull(),
}, t => [index('verification_identifier_idx').on(t.identifier)]);
