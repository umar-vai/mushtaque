import { useEffect, useState } from 'react';
import { load, save } from './storage';

export type LastRead = { slug: string; title: string; at: number };
export const markRead = (r: Omit<LastRead, 'at'>) => save('lastRead', { ...r, at: Date.now() });
export function useLastRead() {
  const [v, setV] = useState<LastRead | null>(null);
  useEffect(() => { load<LastRead | null>('lastRead', null).then(setV); }, []);
  return v;
}
