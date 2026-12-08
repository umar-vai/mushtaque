import { describe, expect, it } from 'vitest';
import { cleanTitle, parseFeed, youtubeMeta } from './youtube';

const feed = `<?xml version="1.0"?><feed>
<title>Channel</title>
<entry><id>yt:video:abc123</id><yt:videoId>abc123</yt:videoId><title>জুমার বয়ান &amp; দোয়া</title>
<published>2026-12-01T10:00:00+00:00</published></entry>
<entry><title>no id here</title></entry>
<entry><yt:videoId>def456</yt:videoId><title>দ্বিতীয়</title></entry>
</feed>`;

describe('parseFeed', () => {
  it('reads video id, decoded title and date; skips entries without an id', () => {
    expect(parseFeed(feed)).toEqual([
      { id: 'abc123', title: 'জুমার বয়ান & দোয়া', published: '2026-12-01T10:00:00+00:00', short: false },
      { id: 'def456', title: 'দ্বিতীয়', published: null, short: false },
    ]);
  });

  it('does not take the channel title as a video', () => {
    expect(parseFeed('<feed><title>Channel</title></feed>')).toEqual([]);
  });
});

describe('cleanTitle', () => {
  it('drops the channel name at the end, keeps the rest', () => {
    expect(cleanTitle('মানুষের মনোজগৎ ঠিক করার উপায় | মানসিক প্রশান্তি | ড. মুশতাক আহমাদ')).toBe('মানুষের মনোজগৎ ঠিক করার উপায় | মানসিক প্রশান্তি');
    expect(cleanTitle('কারা বিনা হিসাবে জান্নাতে যাবে! | Dr. Mushtaq Ahmed')).toBe('কারা বিনা হিসাবে জান্নাতে যাবে!');
    expect(cleanTitle('কেন আসমানে  রুহ বানাতে হবে')).toBe('কেন আসমানে রুহ বানাতে হবে');
  });
  it('never empties a title that is only the name', () => {
    expect(cleanTitle('Dr. Mushtaque Ahmad')).toBe('Dr. Mushtaque Ahmad');
  });
});

describe('shorts', () => {
  it('marks entries linked as /shorts/', () => {
    const xml = `<entry><yt:videoId>s1</yt:videoId><title>ক্লিপ</title><link rel="alternate" href="https://www.youtube.com/shorts/s1"/></entry>
<entry><yt:videoId>v1</yt:videoId><title>বয়ান</title><link rel="alternate" href="https://www.youtube.com/watch?v=v1"/></entry>`;
    expect(parseFeed(xml).map(e => [e.id, e.short])).toEqual([['s1', true], ['v1', false]]);
  });
});

describe('youtubeMeta', () => {
  const mock = (status: number, body: unknown = {}) => {
    globalThis.fetch = (async () => new Response(JSON.stringify(body), { status })) as typeof fetch;
  };
  it('returns cleaned title, channel and thumbnail', async () => {
    mock(200, { title: 'জিকিরের ফজিলত | ড. মুশতাক আহমাদ', author_name: 'Dr. Mushtaque Ahmad' });
    expect(await youtubeMeta('KWHjCk1C1rc')).toEqual({ ok: true, meta: {
      id: 'KWHjCk1C1rc', title: 'জিকিরের ফজিলত', channel: 'Dr. Mushtaque Ahmad', thumbnail: 'https://i.ytimg.com/vi/KWHjCk1C1rc/hqdefault.jpg',
    } });
  });
  it('maps YouTube refusals to clear errors', async () => {
    mock(401); expect(await youtubeMeta('x')).toEqual({ ok: false, error: 'not_embeddable' });
    mock(404); expect(await youtubeMeta('x')).toEqual({ ok: false, error: 'not_found' });
    mock(500); expect(await youtubeMeta('x')).toEqual({ ok: false, error: 'unavailable' });
  });
});
