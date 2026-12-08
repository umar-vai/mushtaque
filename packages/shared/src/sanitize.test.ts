import { describe, expect, it } from 'vitest';
import { sanitizeHtml, textToHtml } from './sanitize';

describe('sanitizeHtml', () => {
  it('drops scripts, handlers, iframes and unknown tags', () => {
    const out = sanitizeHtml('<p onclick="x()">হ্যাঁ<script>alert(1)</script></p><iframe src="https://e.vil"></iframe><div class="a">ক</div><img src=x onerror=alert(1)>');
    expect(out).toBe('<p>হ্যাঁ</p>ক');
  });

  it('keeps safe links, removes javascript: and protocol-relative links', () => {
    expect(sanitizeHtml('<a href="https://drmushtaque.com/x">ক</a>')).toBe('<a href="https://drmushtaque.com/x">ক</a>');
    expect(sanitizeHtml('<a href="javascript:alert(1)">ক</a>')).toBe('<a>ক</a>');
    expect(sanitizeHtml('<a href="//evil.com">ক</a>')).toBe('<a>ক</a>');
  });

  it('keeps images from our files or https only, escaping attributes', () => {
    expect(sanitizeHtml(`<img src="/files/legacy/a.jpg" alt='সে "বলল"'>`)).toBe('<img src="/files/legacy/a.jpg" alt="সে &quot;বলল&quot;">');
    expect(sanitizeHtml('<img src="data:image/png;base64,AAA">')).toBe('');
  });

  it('maps h1 to h2', () => {
    expect(sanitizeHtml('<h1>শিরোনাম</h1>')).toBe('<h2>শিরোনাম</h2>');
  });
});

describe('textToHtml', () => {
  it('turns blank-line separated text into escaped paragraphs', () => {
    expect(textToHtml('প্রথম <b>\nলাইন\n\nদ্বিতীয়')).toBe('<p>প্রথম &lt;b&gt;<br>লাইন</p>\n<p>দ্বিতীয়</p>');
  });
});
