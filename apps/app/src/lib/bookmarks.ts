import { useEffect, useSyncExternalStore } from 'react';
import type { BookmarkItem } from '@drmushtaque/shared';
import { load, save } from './storage';
import { privateApi, useSession } from './session';

/**
 * Saved books, bayans and articles. Works without signing in (kept on the device); when signed in it is
 * also synced to the account. For each item the newest change wins, including removal.
 */
type Store = Record<string, BookmarkItem>;
const keyOf = (b: Pick<BookmarkItem, 'kind' | 'refId'>) => `${b.kind}:${b.refId}`;

let store: Store = {};
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
const publish = (next: Store) => { store = next; listeners.forEach(fn => fn()); };
const ready = load<Store>('bookmarks', {}).then(kept => publish({ ...kept, ...store }));

function merge(items: BookmarkItem[]) {
  const next = { ...store };
  for (const i of items) if (!next[keyOf(i)] || next[keyOf(i)].changedAt < i.changedAt) next[keyOf(i)] = i;
  publish(next);
  save('bookmarks', next);
}

const push = (items: BookmarkItem[]) => privateApi('/me/bookmarks', { method: 'PUT', body: JSON.stringify({ items }) });

async function sync() {
  await ready;
  const { items } = await privateApi<{ items: BookmarkItem[] }>('/me/bookmarks');
  merge(items);
  const server = new Map(items.map(i => [keyOf(i), i.changedAt]));
  const newer = Object.values(store).filter(i => i.changedAt > (server.get(keyOf(i)) ?? -1)).slice(0, 500);
  if (newer.length) await push(newer);
}

export function useBookmarks() {
  const all = useSyncExternalStore(subscribe, () => store, () => store);
  const userId = useSession().data?.user?.id;
  // Offline or signed out: the device copy is still shown; the next visit syncs again.
  useEffect(() => { if (userId) sync().catch(() => {}); }, [userId]);
  const items = Object.values(all).filter(i => !i.removed).sort((a, b) => b.changedAt - a.changedAt);
  const isSaved = (kind: BookmarkItem['kind'], refId: string) => { const i = all[keyOf({ kind, refId })]; return !!i && !i.removed; };
  const toggle = (kind: BookmarkItem['kind'], refId: string, title: string) => {
    const item: BookmarkItem = { kind, refId, title: title.slice(0, 300), removed: isSaved(kind, refId), changedAt: Date.now() };
    merge([item]);
    if (userId) push([item]).catch(() => {});
  };
  return { items, isSaved, toggle, signedIn: !!userId };
}
