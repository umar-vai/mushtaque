import { describe, expect, it } from 'vitest';
import { adminPatch } from './index';

describe('adminPatch (admin updates)', () => {
  it('keeps only the fields that were sent', () => {
    const r = adminPatch('books', { title: 'নতুন নাম' });
    expect(r.success && r.data).toEqual({ title: 'নতুন নাম' });
  });
  it('works for bayans, whose full schema has a cross-field rule', () => {
    const r = adminPatch('bayans', { status: 'published' });
    expect(r.success && r.data).toEqual({ status: 'published' });
  });
  it('can update or clear bayan editorial fields independently of playback data', () => {
    const r = adminPatch('bayans', { topic: ' তাওবা ', summary: ' ', featured: true, popular: false });
    expect(r.success && r.data).toEqual({ topic: 'তাওবা', summary: null, featured: true, popular: false });
  });
  it('still validates the values', () => {
    expect(adminPatch('bayans', { youtubeId: 'bad' }).success).toBe(false);
  });
});
