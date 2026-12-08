import { privateApi } from './session';

const PART = 20 * 1024 * 1024; // R2 parts must be ≥5 MB (except the last); 20 MB stays under Worker body limits

/** Uploads a File/Blob to R2 through /api/admin/upload in parts. Returns the R2 key and size. */
export async function uploadFile(file: Blob, key: string, onProgress?: (fraction: number) => void) {
  const { uploadId } = await privateApi<{ key: string; uploadId: string }>('/admin/upload/start', { method: 'POST', body: JSON.stringify({ key }) });
  const parts: { partNumber: number; etag: string }[] = [];
  try {
    for (let i = 0, n = 1; i < file.size; i += PART, n++) {
      const qs = `key=${encodeURIComponent(key)}&uploadId=${encodeURIComponent(uploadId)}&part=${n}`;
      parts.push(await privateApi(`/admin/upload/part?${qs}`, { method: 'PUT', body: file.slice(i, i + PART) }));
      onProgress?.(Math.min(1, (i + PART) / file.size));
    }
    return await privateApi<{ key: string; size: number }>('/admin/upload/complete', { method: 'POST', body: JSON.stringify({ key, uploadId, parts }) });
  } catch (e) {
    privateApi('/admin/upload/abort', { method: 'POST', body: JSON.stringify({ key, uploadId }) }).catch(() => {});
    throw e;
  }
}

/** Safe R2 key from a file name: keeps Bangla letters, adds a short date stamp so names never collide. */
export function keyFor(folder: string, fileName: string) {
  const dot = fileName.lastIndexOf('.');
  const ext = dot > 0 ? fileName.slice(dot + 1).toLowerCase() : '';
  const base = (dot > 0 ? fileName.slice(0, dot) : fileName).normalize('NFC').replace(/[^\p{L}\p{M}\p{N}._ -]+/gu, ' ').replace(/\s+/g, '-').slice(0, 120) || 'file';
  const stamp = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '');
  return `${folder}/${base}-${stamp}.${ext}`;
}
