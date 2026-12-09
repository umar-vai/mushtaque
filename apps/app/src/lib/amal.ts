import { useCallback, useEffect, useState } from 'react';
import { load, save } from './storage';
import { privateApi, useSession } from './session';
import { useApi } from './api';
import type { ZikrDefinition } from '@drmushtaque/shared';

/**
 * Daily amal / zikr list. Stored on the device per day; when signed in, also synced to the account
 * (merged by max, so taps on two devices are never lost).
 * The list is managed in the admin panel (zikr_definitions); DEFAULT_AMAL is only shown before the first
 * successful load on a device that has never been online.
 */
export type AmalItem = { id: string; title: string; arabic?: string; meaning?: string; target: number; unit?: string };

export const DEFAULT_AMAL: AmalItem[] = [
  { id: 'subhanallah', title: 'সুবহানাল্লাহ', arabic: 'سُبْحَانَ اللّٰهِ', meaning: 'আল্লাহ পবিত্র', target: 100 },
  { id: 'alhamdulillah', title: 'আলহামদুলিল্লাহ', arabic: 'اَلْحَمْدُ لِلّٰهِ', meaning: 'সমস্ত প্রশংসা আল্লাহর', target: 100 },
  { id: 'allahuakbar', title: 'আল্লাহু আকবার', arabic: 'اَللّٰهُ أَكْبَرُ', meaning: 'আল্লাহ সবচেয়ে বড়', target: 100 },
  { id: 'istighfar', title: 'ইস্তিগফার', arabic: 'أَسْتَغْفِرُ اللّٰهَ', meaning: 'আমি আল্লাহর কাছে ক্ষমা চাই', target: 100 },
  { id: 'durood', title: 'দরূদ শরীফ', arabic: 'اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ', meaning: 'হে আল্লাহ, মুহাম্মদ ﷺ-এর উপর রহমত বর্ষণ করুন', target: 300 },
  { id: 'kalima', title: 'কালিমা তাইয়্যিবা', arabic: 'لَا إِلٰهَ إِلَّا اللّٰهُ', meaning: 'আল্লাহ ছাড়া কোনো উপাস্য নেই', target: 100 },
];

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const pending = new Map<string, { value: number; set: boolean }>();
let timer: ReturnType<typeof setTimeout> | undefined;
const pkey = (day: string, id: string) => `${day}|${id}`;

/** Batches counter changes and sends them 1.5 s after the last tap; failed sends are retried with the next tap. */
function queueSync(day: string, id: string, value: number, set = false) {
  const prev = pending.get(pkey(day, id));
  pending.set(pkey(day, id), { value, set: set || !!prev?.set });
  clearTimeout(timer);
  timer = setTimeout(() => {
    const items = [...pending].map(([k, v]) => { const [d, refId] = k.split('|'); return { day: d, kind: 'zikr' as const, refId, value: v.value, meta: v.set ? 'set' : null }; });
    pending.clear();
    privateApi('/me/progress', { method: 'PUT', body: JSON.stringify({ items }) }).catch(() => {
      for (const i of items) if (!pending.has(pkey(i.day, i.refId))) pending.set(pkey(i.day, i.refId), { value: i.value, set: i.meta === 'set' });
    });
  }, 1500);
}

type ProgressRow = { day: string; kind: string; refId: string; value: number };

export function useAmal() {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [ready, setReady] = useState(false);
  const day = today();
  const key = `amal:${day}`;
  const signedIn = !!useSession().data?.user?.id;
  useEffect(() => { load<Record<string, number>>(key, {}).then(v => { setCounts(v); setReady(true); }); }, [key]);
  // Signed in: pull today's counts from the account, keep the larger value per zikr, push back what the device has more of.
  useEffect(() => {
    if (!signedIn || !ready) return;
    privateApi<{ items: ProgressRow[] }>(`/me/progress?since=${day}`).then(r => {
      const server = new Map(r.items.filter(i => i.kind === 'zikr' && i.day === day).map(i => [i.refId, i.value]));
      setCounts(prev => {
        const next = { ...prev };
        for (const [id, v] of server) next[id] = Math.max(next[id] ?? 0, v);
        for (const [id, v] of Object.entries(next)) if (v > (server.get(id) ?? 0)) queueSync(day, id, v);
        save(key, next);
        return next;
      });
    }).catch(() => {});
  }, [signedIn, ready, day, key]);
  const update = useCallback((id: string, fn: (n: number) => number) => {
    setCounts(prev => {
      const next = { ...prev, [id]: Math.max(0, fn(prev[id] ?? 0)) };
      save(key, next);
      if (signedIn) queueSync(day, id, next[id], next[id] < (prev[id] ?? 0)); // a decrease is an undo/reset
      return next;
    });
  }, [key, day, signedIn]);
  const defs = useApi<{ items: ZikrDefinition[] }>('/zikr').data?.items;
  const list: AmalItem[] = defs?.length
    ? defs.map(z => ({ id: z.refKey ?? `zikr-${z.id}`, title: z.title, arabic: z.arabic ?? undefined, meaning: z.meaning ?? undefined, target: z.dailyTarget }))
    : DEFAULT_AMAL;
  const items = list.map(a => ({ ...a, count: counts[a.id] ?? 0, done: (counts[a.id] ?? 0) >= a.target }));
  return { items, ready, doneCount: items.filter(i => i.done).length, update };
}
