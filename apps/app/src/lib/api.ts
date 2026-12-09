import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import type { Bayan, Book, ScheduleEvent } from '@drmushtaque/shared';
import { load, save } from './storage';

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
/** Responses up to this size are also kept on the device, so content (duas, lists, pages) opens offline. */
const KEEP_MAX = 300_000;
const keepKey = (path: string) => `api:${path}`;

/**
 * Fetch hook, stale-while-revalidate: memory cache → copy saved on the device → network.
 * Offline, the last saved copy stays on screen; `offline` tells the screen it may be out of date.
 */
export function useApi<T>(path: string | null) {
  const [data, setData] = useState<T | undefined>(() => (path ? (memo.get(path) as T | undefined) : undefined));
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(!data && !!path);
  const [offline, setOffline] = useState(false);
  const reload = useCallback(() => {
    if (!path) return;
    let live = true;
    setLoading(true);
    if (!memo.has(path)) {
      load<T | null>(keepKey(path), null).then(kept => { if (live && kept != null && !memo.has(path)) setData(kept); });
    }
    api<T>(path)
      .then(d => {
        memo.set(path, d);
        if (!live) return;
        setData(d); setError(null); setOffline(false);
        const raw = JSON.stringify(d);
        if (raw.length <= KEEP_MAX) save(keepKey(path), d);
      })
      .catch(e => { if (live) { setError(e); setOffline(true); } })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [path]);
  useEffect(reload, [reload]);
  return { data, error, loading, offline, reload };
}

export type BooksResponse = { items: (Book & { legacyUrl?: string | null })[]; filesBaseUrl: string };
export type BayansResponse = { items: Bayan[] };
export type ScheduleResponse = { items: ScheduleEvent[] };
export type PageResponse = { slug: string; title: string; body: string; updatedAt: string };
export type ArticleListItem = { id: number; slug: string; title: string; excerpt: string | null; publishedAt: string; categoryId: number | null };
export type ArticleResponse = ArticleListItem & { body: string };
export type Category = { id: number; slug: string; name: string };
