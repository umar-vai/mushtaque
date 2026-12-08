/**
 * Allow-list HTML sanitizer for rich text (pages, articles). Runs on the server before every write,
 * so the app's renderer only ever sees this small subset. Same rules as tools/migrate/extract-content.mjs.
 */
const ALLOWED = new Set(['p', 'br', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'blockquote', 'a', 'img', 'hr', 'table', 'thead', 'tbody', 'tr', 'td', 'th', 'figure', 'figcaption']);
const SAFE_HREF = /^(https?:|mailto:|tel:|\/(?!\/))/i;
const SAFE_SRC = /^(https:|\/files\/)/i;

const attr = (attrs: string, name: string) =>
  attrs.match(new RegExp(`${name}\\s*=\\s*"([^"]*)"`, 'i'))?.[1] ?? attrs.match(new RegExp(`${name}\\s*=\\s*'([^']*)'`, 'i'))?.[1];
const esc = (s: string) => s.replace(/&(?!(?:[a-z]+|#\d+);)/gi, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function sanitizeHtml(html: string): string {
  let h = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|noscript|template|svg|math|head|title|iframe|object|embed)[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<(script|style|iframe|object|embed)[^>]*>/gi, '');
  h = h.replace(/<\/?([a-z0-9]+)([^>]*)>/gi, (tag, raw: string, attrs: string) => {
    let name = raw.toLowerCase();
    if (name === 'h1') name = 'h2';
    if (name === 'h5' || name === 'h6') name = 'h4';
    if (!ALLOWED.has(name)) return '';
    if (tag.startsWith('</')) return `</${name}>`;
    if (name === 'a') {
      const href = attr(attrs, 'href')?.trim();
      return href && SAFE_HREF.test(href) ? `<a href="${esc(href)}">` : '<a>';
    }
    if (name === 'img') {
      const src = attr(attrs, 'src')?.trim();
      if (!src || !SAFE_SRC.test(src)) return '';
      return `<img src="${esc(src)}" alt="${esc(attr(attrs, 'alt') ?? '')}">`;
    }
    return `<${name}>`;
  });
  return h.replace(/&nbsp;/g, ' ').replace(/\n{3,}/g, '\n\n').replace(/<p>\s*<\/p>/g, '').trim();
}

/** Plain text → paragraphs, for editors who type without formatting. */
export function textToHtml(text: string): string {
  return text.split(/\n{2,}/).map(p => p.trim()).filter(Boolean)
    .map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('\n');
}
