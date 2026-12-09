import { useEffect, useState } from 'react';
import { load, save } from './storage';
import { privateApi, useSession } from './session';

export type LastRead = { slug: string; title: string; at: number };

/** Remembers the opened book on the device and, when signed in, on the account. */
export function useMarkRead(book: { slug: string; title: string } | undefined) {
  const signedIn = !!useSession().data?.user?.id;
  useEffect(() => {
    if (!book) return;
    const entry: LastRead = { slug: book.slug, title: book.title.slice(0, 300), at: Date.now() };
    save('lastRead', entry);
    if (signedIn) privateApi('/me/last-read', { method: 'PUT', body: JSON.stringify(entry) }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book?.slug, signedIn]);
}

/** The newest of this device's and the account's last-read book. */
export function useLastRead() {
  const [v, setV] = useState<LastRead | null>(null);
  const signedIn = !!useSession().data?.user?.id;
  useEffect(() => {
    let live = true;
    const newer = (x: LastRead | null) => { if (live && x) setV(prev => (!prev || x.at > prev.at ? x : prev)); };
    load<LastRead | null>('lastRead', null).then(newer);
    if (signedIn) privateApi<{ item: LastRead | null }>('/me/last-read').then(r => newer(r.item)).catch(() => {});
    return () => { live = false; };
  }, [signedIn]);
  return v;
}
