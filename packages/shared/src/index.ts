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
