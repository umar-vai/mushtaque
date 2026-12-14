import { z } from 'zod';

/** Roles: `user` (signed-in public), `editor` (manages content), `admin` (also manages users/settings). */
export const Role = z.enum(['user', 'editor', 'admin']);
export type Role = z.infer<typeof Role>;

export const Page = z.object({
  slug: z.string(),
  title: z.string(),
  body: z.string(), // sanitized HTML subset (p, h2-h4, ul/ol/li, a, strong, em, blockquote, img)
  updatedAt: z.string(),
});
export type Page = z.infer<typeof Page>;

export const Article = z.object({
  id: z.number(),
  slug: z.string(),
  title: z.string(),
  excerpt: z.string().nullable(),
  body: z.string(),
  categorySlug: z.string().nullable(),
  publishedAt: z.string(),
});
export type Article = z.infer<typeof Article>;

export const Book = z.object({
  id: z.number(),
  slug: z.string(),
  title: z.string(),
  author: z.string().nullable(),
  fileKey: z.string(), // R2 key, served at FILES_BASE_URL/<fileKey>
  sizeBytes: z.number(),
  coverKey: z.string().nullable(),
  category: z.string().nullable(),
});
export type Book = z.infer<typeof Book>;

export const Bayan = z.object({
  id: z.number(),
  kind: z.enum(['video', 'audio']),
  title: z.string(),
  youtubeId: z.string().nullable(),
  audioKey: z.string().nullable(),
  durationSec: z.number().nullable(),
  place: z.string().nullable(),
  recordedAt: z.string().nullable(),
  topic: z.string().nullable().optional(),
  summary: z.string().nullable().optional(),
  featured: z.boolean().optional(),
  popular: z.boolean().optional(),
  publishedAt: z.string(),
});
export type Bayan = z.infer<typeof Bayan>;

export const Dua = z.object({
  id: z.number(),
  title: z.string(),
  arabic: z.string(),
  transliteration: z.string().nullable(),
  meaning: z.string(),
  source: z.string().nullable(),
  audioKey: z.string().nullable(),
});
export type Dua = z.infer<typeof Dua>;

export const ScheduleEvent = z.object({
  id: z.number(),
  title: z.string(),
  kind: z.enum(['bayan', 'mahfil', 'travel', 'other']),
  place: z.string(),
  startsAt: z.string(),
  endsAt: z.string().nullable(),
  note: z.string().nullable(),
});
export type ScheduleEvent = z.infer<typeof ScheduleEvent>;

export const Paginated = <T extends z.ZodTypeAny>(item: T) =>
  z.object({ items: z.array(item), nextCursor: z.string().nullable() });

export * from './pure';
import { ADMIN_ENTITIES, type AdminEntity } from './pure';

// ── Admin inputs (validated on the server; reused by the admin forms) ──
const str = (max: number) => z.string().trim().min(1).max(max);
const opt = (max: number) => z.string().trim().max(max).nullish().transform(v => v || null);
const status = z.enum(['draft', 'published']).default('published');
const slug = z.string().trim().min(1).max(120).regex(/^[\p{L}\p{M}\p{N}-]+$/u, 'slug: letters, digits and - only');
const isoDate = z.string().trim().refine(v => !Number.isNaN(Date.parse(v)), 'invalid date');

const bayanFields = z.object({ kind: z.enum(['video', 'audio']), title: str(300), youtubeId: z.string().trim().regex(/^[\w-]{11}$/).nullish(), audioKey: opt(500), durationSec: z.number().int().nonnegative().nullish(), place: opt(200), recordedAt: isoDate.nullish(), topic: opt(100).optional(), summary: opt(6000).optional(), featured: z.boolean().optional(), popular: z.boolean().optional(), isLive: z.boolean().default(false), status });

export const AdminInput = {
  pages: z.object({ slug, title: str(200), body: z.string().max(400_000), status }),
  articles: z.object({ slug, title: str(200), excerpt: opt(400), body: z.string().max(400_000), categoryId: z.number().int().nullish(), status, publishedAt: isoDate.optional() }),
  categories: z.object({ slug, name: str(100), sortOrder: z.number().int().default(0) }),
  books: z.object({ slug, title: str(300), author: opt(200), category: opt(100), fileKey: str(500), sizeBytes: z.number().int().nonnegative(), pageCount: z.number().int().positive().nullish(), coverKey: opt(500), sortOrder: z.number().int().default(0), status }),
  bayans: bayanFields
    .refine(b => (b.kind === 'video' ? !!b.youtubeId : !!b.audioKey), 'video needs youtubeId, audio needs audioKey'),
  duas: z.object({ title: str(200), arabic: str(5000), transliteration: opt(5000), meaning: str(5000), source: opt(300), audioKey: opt(500), category: opt(100), sortOrder: z.number().int().default(0) }),
  schedule: z.object({ title: str(200), kind: z.enum(['bayan', 'mahfil', 'travel', 'other']).default('bayan'), place: str(300), startsAt: isoDate, endsAt: isoDate.nullish(), note: opt(1000) }),
  notices: z.object({ title: str(200), body: str(5000) }),
  zikr: z.object({ title: str(100), arabic: opt(500), meaning: opt(500), dailyTarget: z.number().int().min(1).max(100_000), sortOrder: z.number().int().default(0) }),
} as const satisfies Record<AdminEntity, z.ZodTypeAny>;

/**
 * Validation for an update: every field optional, and only the fields that were sent are returned
 * (zod's own `partial()` refuses refined schemas and would fill in defaults such as status = published).
 */
export function adminPatch(entity: AdminEntity, body: unknown) {
  const object = (entity === 'bayans' ? bayanFields : AdminInput[entity]) as z.ZodObject;
  const res = object.partial().safeParse(body);
  if (!res.success) return res;
  const sent = new Set(Object.keys((body ?? {}) as object));
  return { success: true as const, data: Object.fromEntries(Object.entries(res.data).filter(([k]) => sent.has(k))) as Record<string, unknown> };
}

/** What a team member may do. Admins can do everything, including managing the team. */
export type Access = { sections: AdminEntity[]; add: boolean; edit: boolean; remove: boolean };

export const TeamMemberInput = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  role: z.enum(['editor', 'admin']),
  sections: z.array(z.enum(ADMIN_ENTITIES as [AdminEntity, ...AdminEntity[]])).max(20),
  add: z.boolean(),
  edit: z.boolean(),
  remove: z.boolean(),
}).refine(m => m.role === 'admin' || m.sections.length > 0, { message: 'sections required', path: ['sections'] });
export type TeamMemberInput = z.infer<typeof TeamMemberInput>;

export const ProgressItem = z.object({
  day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  kind: z.enum(['zikr', 'amal', 'reading']),
  refId: z.string().min(1).max(100),
  value: z.number().int().min(0).max(10_000_000),
  meta: z.string().max(2000).nullish(),
});
export type ProgressItem = z.infer<typeof ProgressItem>;

export type ZikrDefinition = { id: number; refKey: string | null; title: string; arabic: string | null; meaning: string | null; dailyTarget: number; sortOrder: number };

export const BookmarkItem = z.object({
  kind: z.enum(['book', 'bayan', 'article']),
  refId: z.string().min(1).max(200),
  title: z.string().min(1).max(300),
  removed: z.boolean(),
  changedAt: z.number().int().nonnegative(),
});
export type BookmarkItem = z.infer<typeof BookmarkItem>;
