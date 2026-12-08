/** Web: books are read inline in the browser (PdfView.web); nothing is kept on the device. */
export const offlineSupported = false;
export type SavedBook = { slug: string; title: string; size: number; savedAt: number };
const empty = { saved: {} as Record<string, SavedBook>, progress: {} as Record<string, number> };
export const useOfflineBooks = () => empty;
export const openBook = async (_b: { slug: string; title: string }, url: string) => { window.open(url, '_blank', 'noopener'); return true; };
export const cancelDownload = (_slug: string) => {};
export const removeBook = async (_slug: string) => {};
