import { useCallback, useEffect, useState } from 'react';
import { load, save } from './storage';

/**
 * Daily amal / zikr list. Stored on the device per day; synced to the account once login exists (Phase 3).
 * Default list mirrors the old site's daily amal tracker; admins will manage it from zikr_definitions.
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

const todayKey = () => {
  const d = new Date();
  return `amal:${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export function useAmal() {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [ready, setReady] = useState(false);
  const key = todayKey();
  useEffect(() => { load<Record<string, number>>(key, {}).then(v => { setCounts(v); setReady(true); }); }, [key]);
  const update = useCallback((id: string, fn: (n: number) => number) => {
    setCounts(prev => { const next = { ...prev, [id]: Math.max(0, fn(prev[id] ?? 0)) }; save(key, next); return next; });
  }, [key]);
  const items = DEFAULT_AMAL.map(a => ({ ...a, count: counts[a.id] ?? 0, done: (counts[a.id] ?? 0) >= a.target }));
  return { items, ready, doneCount: items.filter(i => i.done).length, update };
}
