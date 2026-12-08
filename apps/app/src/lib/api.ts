import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import type { Bayan, Book, ScheduleEvent } from '@drmushtaque/shared';

/**
 * API base. Web: same origin as the Worker (empty), unless EXPO_PUBLIC_API_BASE is set (local dev).
 * Native: the deployed site.
 */
export const API_BASE =
  process.env.EXPO_PUBLIC_API_BASE ?? (Platform.OS === 'web' ? '' : 'https://drmushtaque.com');

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}/api${path}`, init);
  if (!res.ok) throw new Error(`API ${res.status} ${path}`);
  return res.json() as Promise<T>;
}

/** File URL for an R2 key (served by the Worker's /files route or the files.* custom domain). */
export const fileUrl = (key: string) => `${API_BASE}/files/${key.split('/').map(encodeURIComponent).join('/')}`;

const memo = new Map<string, unknown>();

/** Minimal fetch hook with in-memory cache (stale-while-revalidate). */
export function useApi<T>(path: string | null) {
  const [data, setData] = useState<T | undefined>(() => (path ? (memo.get(path) as T | undefined) : undefined));
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(!data && !!path);
  const reload = useCallback(() => {
    if (!path) return;
    setLoading(true);
    api<T>(path)
      .then(d => { memo.set(path, d); setData(d); setError(null); })
      .catch(e => setError(e))
      .finally(() => setLoading(false));
  }, [path]);
  useEffect(reload, [reload]);
  return { data, error, loading, reload };
}

export type BooksResponse = { items: (Book & { legacyUrl?: string | null })[]; filesBaseUrl: string };
export type BayansResponse = { items: Bayan[] };
export type ScheduleResponse = { items: ScheduleEvent[] };
export type PageResponse = { slug: string; title: string; body: string; updatedAt: string };
export type ArticleListItem = { id: number; slug: string; title: string; excerpt: string | null; publishedAt: string; categoryId: number | null };
export type ArticleResponse = ArticleListItem & { body: string };
