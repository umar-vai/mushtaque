import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import type { Bayan, Book, ScheduleEvent } from '@drmushtaque/shared';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { save } from './storage';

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
const raws = new Map<string, string>();
const fetchedAt = new Map<string, number>();
const inflight = new Map<string, Promise<unknown>>();
/** Responses up to this size are also kept on the device, so content opens instantly and offline. */
const KEEP_MAX = 600_000;
/** Within this time a screen shows what it has without asking the server again. */
const FRESH_MS = 60_000;
const keepKey = (path: string) => `api:${path}`;

/** Reads the device copies into memory at start-up, so screens draw their content on the first frame. */
export async function hydrateApiCache() {
  try {
    const keys = (await AsyncStorage.getAllKeys()).filter(k => k.startsWith('api:'));
    await Promise.all(keys.map(async k => {
      const raw = await AsyncStorage.getItem(k);
      const path = k.slice(4);
      if (raw == null || memo.has(path)) return;
      memo.set(path, JSON.parse(raw));
      raws.set(path, raw);
    }));
  } catch {
    /* blocked or broken storage: the network still works */
  }
}

/** Fetches once even when several screens ask; unchanged data keeps its identity (no re-render). */
function fetchFresh<T>(path: string): Promise<T> {
  let p = inflight.get(path) as Promise<T> | undefined;
  if (!p) {
    p = api<T>(path).then(d => {
      fetchedAt.set(path, Date.now());
      const raw = JSON.stringify(d);
      if (raws.get(path) !== raw) {
        memo.set(path, d);
        raws.set(path, raw);
        if (raw.length <= KEEP_MAX) save(keepKey(path), d);
      }
      return memo.get(path) as T;
    }).finally(() => { inflight.delete(path); });
    inflight.set(path, p);
  }
  return p;
}

/** Loads the main lists in the background, so the first visit to a tab is already filled. */
export function prefetch(paths: string[]) {
  for (const path of paths) if (!fetchedAt.has(path)) fetchFresh(path).catch(() => {});
}

type State<T> = { path: string | null; data?: T; error: Error | null; loading: boolean; offline: boolean };
const initial = <T,>(path: string | null): State<T> => {
  const data = path ? (memo.get(path) as T | undefined) : undefined;
  return { path, data, error: null, loading: !!path && data === undefined, offline: false };
};

/**
 * Fetch hook, stale-while-revalidate: show the copy in memory (filled from the device at start-up), then
 * refresh from the network. Offline, the last copy stays on screen and `offline` says it may be old.
 */
export function useApi<T>(path: string | null) {
  const [state, setState] = useState<State<T>>(() => initial<T>(path));
  const current = state.path === path ? state : initial<T>(path);
  const run = useCallback((force: boolean) => {
    if (!path) return;
    let live = true;
    const done = (data: T) => { if (live) setState({ path, data, error: null, loading: false, offline: false }); };
    if (!force && Date.now() - (fetchedAt.get(path) ?? 0) < FRESH_MS) done(memo.get(path) as T);
    else {
      fetchFresh<T>(path).then(done).catch((error: Error) => {
        if (live) setState({ path, data: memo.get(path) as T | undefined, error, loading: false, offline: true });
      });
    }
    return () => { live = false; };
  }, [path]);
  useEffect(() => run(false), [run]);
  const reload = useCallback(() => { run(true); }, [run]);
  return { data: current.data, error: current.error, loading: current.loading, offline: current.offline, reload };
}

export type BooksResponse = { items: (Book & { legacyUrl?: string | null })[]; filesBaseUrl: string };
export type BayansResponse = { items: Bayan[] };
export type ScheduleResponse = { items: ScheduleEvent[] };
export type PageResponse = { slug: string; title: string; body: string; updatedAt: string };
export type ArticleListItem = { id: number; slug: string; title: string; excerpt: string | null; publishedAt: string; categoryId: number | null };
export type ArticleResponse = ArticleListItem & { body: string };
export type Category = { id: number; slug: string; name: string };
