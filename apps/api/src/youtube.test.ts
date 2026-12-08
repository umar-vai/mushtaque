import { describe, expect, it } from 'vitest';
import { cleanTitle, parseFeed } from './youtube';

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
      { id: 'abc123', title: 'জুমার বয়ান & দোয়া', published: '2026-12-01T10:00:00+00:00' },
      { id: 'def456', title: 'দ্বিতীয়', published: null },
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
