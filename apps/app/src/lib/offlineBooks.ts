import { useEffect, useState } from 'react';
import { Directory, File, Paths } from 'expo-file-system';
import { load, save } from './storage';

/**
 * Books kept on the phone. "পড়ুন" downloads the PDF once (with progress) into the app's own storage,
 * then opens it in the phone's PDF viewer (Android: an installed PDF app, iOS: Quick Look). After that
 * it opens without internet. Android browsers cannot show PDFs inline anyway, so this is also the
 * normal way to read on a phone.
 */
export const offlineSupported = true;

export type SavedBook = { slug: string; title: string; size: number; savedAt: number };
type State = { saved: Record<string, SavedBook>; progress: Record<string, number> };

const KEY = 'offline.books';
const dir = new Directory(Paths.document, 'books');
// File names from a hash: slugs are Bangla and can be long.
const fileFor = (slug: string) => {
  let h = 5381;
  for (const ch of slug) h = ((h * 33) ^ ch.codePointAt(0)!) >>> 0;
  return new File(dir, `${h.toString(36)}.pdf`);
};

let state: State = { saved: {}, progress: {} };
const subs = new Set<(s: State) => void>();
const emit = (next: Partial<State>) => { state = { ...state, ...next }; subs.forEach(f => f(state)); };
const ready = load<Record<string, SavedBook>>(KEY, {}).then(saved => {
  // Drop entries whose file is gone (user cleared storage, OS freed space).
  const ok = Object.fromEntries(Object.entries(saved).filter(([slug]) => fileFor(slug).exists));
  emit({ saved: ok });
});
const persist = () => save(KEY, state.saved);
const tasks = new Map<string, { cancel: () => void }>();

export function useOfflineBooks() {
  const [s, set] = useState(state);
  useEffect(() => { subs.add(set); set(state); return () => { subs.delete(set); }; }, []);
  return s;
}

/** Downloads (once) and opens. Resolves false if the download failed or was cancelled. */
export async function openBook(book: { slug: string; title: string }, url: string): Promise<boolean> {
  await ready;
  const file = fileFor(book.slug);
  if (!state.saved[book.slug] || !file.exists) {
    if (!(await download(book, url))) return false;
  }
  await file.preview({ title: book.title });
  return true;
}

async function download(book: { slug: string; title: string }, url: string) {
  if (tasks.has(book.slug)) return false;
  dir.create({ idempotent: true, intermediates: true });
  const file = fileFor(book.slug);
  if (file.exists) file.delete(); // leftover from an interrupted download
  emit({ progress: { ...state.progress, [book.slug]: 0 } });
  const task = File.createDownloadTask(url, file, {
    onProgress: ({ bytesWritten, totalBytes }) => {
      if (totalBytes <= 0) return;
      const p = Math.floor((bytesWritten / totalBytes) * 100) / 100; // 1% steps: no re-render per chunk
      if (p !== state.progress[book.slug]) emit({ progress: { ...state.progress, [book.slug]: p } });
    },
  });
  tasks.set(book.slug, task);
  try {
    const out = await task.downloadAsync();
    if (!out) throw new Error('paused');
    emit({ saved: { ...state.saved, [book.slug]: { slug: book.slug, title: book.title, size: file.size ?? 0, savedAt: Date.now() } } });
    await persist();
    return true;
  } catch {
    try { if (file.exists) file.delete(); } catch { /* ignore */ }
    return false;
  } finally {
    tasks.delete(book.slug);
    const { [book.slug]: _, ...rest } = state.progress;
    emit({ progress: rest });
  }
}

export function cancelDownload(slug: string) { tasks.get(slug)?.cancel(); }

export async function removeBook(slug: string) {
  await ready;
  try { const f = fileFor(slug); if (f.exists) f.delete(); } catch { /* ignore */ }
  const { [slug]: _, ...rest } = state.saved;
  emit({ saved: rest });
  await persist();
}
