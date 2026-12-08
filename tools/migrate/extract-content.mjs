// Extracts public content from the WordPress SQL dump into clean JSON seed files.
// Never extracts users, options, comments or secrets.
// Usage: node tools/migrate/extract-content.mjs <dump.sql> <outDir> [uploadsManifest.json]
import fs from 'node:fs';
import path from 'node:path';

const [dumpPath, outDir, manifestPath] = process.argv.slice(2);
const sql = fs.readFileSync(dumpPath, 'utf8');

function parseValues(s, i) {
  const rows = [];
  for (;;) {
    while (' \n\r\t,'.includes(s[i])) i++;
    if (s[i] === ';' || i >= s.length) return rows;
    if (s[i] !== '(') throw new Error('parse at ' + i);
    i++;
    const row = [];
    for (;;) {
      while (' \n\r\t'.includes(s[i])) i++;
      if (s[i] === "'") {
        i++; let buf = '';
        for (;;) {
          const ch = s[i];
          if (ch === '\\') { const n = s[i + 1]; buf += ({ n: '\n', r: '\r', t: '\t', '0': '\0' })[n] ?? n; i += 2; }
          else if (ch === "'") { if (s[i + 1] === "'") { buf += "'"; i += 2; } else { i++; break; } }
          else { buf += ch; i++; }
        }
        row.push(buf);
      } else {
        let j = i; while (s[j] !== ',' && s[j] !== ')') j++;
        const v = s.slice(i, j).trim(); row.push(v === 'NULL' ? null : v); i = j;
      }
      while (' \n\r\t'.includes(s[i])) i++;
      if (s[i] === ',') { i++; continue; }
      if (s[i] === ')') { i++; break; }
    }
    rows.push(row);
  }
}
function table(name) {
  const re = new RegExp('INSERT INTO `' + name + '` \\(([^)]*)\\) VALUES\\s*', 'g');
  let m, cols, out = [];
  while ((m = re.exec(sql))) {
    cols = m[1].split(',').map(c => c.trim().replace(/`/g, ''));
    out.push(...parseValues(sql, m.index + m[0].length).map(r => Object.fromEntries(cols.map((c, k) => [c, r[k]]))));
  }
  return out;
}

// ---------- HTML sanitizer (allow-list) ----------
const ALLOWED = new Set(['p', 'br', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'blockquote', 'a', 'img', 'hr', 'table', 'thead', 'tbody', 'tr', 'td', 'th', 'figure', 'figcaption']);
const suspicious = [];
function sanitize(html, ctx) {
  const sm = html.match(/.{0,40}(<script[^>]*>|\son[a-z]+\s*=\s*"[^"]{0,60}|javascript:|eval\(|atob\(|fromCharCode).{0,40}/i);
  if (sm) suspicious.push(`${ctx} :: ${sm[0].replace(/\s+/g, ' ')}`);
  let h = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|noscript|template|svg|head|title)[\s\S]*?<\/\1>/gi, '')
    .replace(/<iframe[^>]*>[\s\S]*?<\/iframe>/gi, '')
    .replace(/\[\/?[a-z_-]+[^\]]*\]/gi, ''); // shortcodes
  h = h.replace(/<\/?([a-z0-9]+)([^>]*)>/gi, (tag, name, attrs) => {
    name = name.toLowerCase();
    if (name === 'h1') name = 'h2';
    if (name === 'h5' || name === 'h6') name = 'h4';
    if (!ALLOWED.has(name)) return '';
    if (tag.startsWith('</')) return `</${name}>`;
    let keep = '';
    if (name === 'a') { const href = attrs.match(/href\s*=\s*"([^"]*)"/i)?.[1]; if (href && /^(https?:|mailto:|tel:|\/)/i.test(href)) keep = ` href="${rewriteUrl(href)}"`; }
    if (name === 'img') { const src = attrs.match(/src\s*=\s*"([^"]*)"/i)?.[1]; const alt = attrs.match(/alt\s*=\s*"([^"]*)"/i)?.[1] ?? ''; if (!src || !/^https?:/i.test(src)) return ''; keep = ` src="${rewriteUrl(src)}" alt="${alt}"`; }
    return `<${name}${keep}>`;
  });
  return h.replace(/&nbsp;/g, ' ').replace(/\n{3,}/g, '\n\n').replace(/<p>\s*<\/p>/g, '').trim();
}
const UPLOAD_RE = /https?:\/\/(?:www\.)?drmushtaque\.com\/wp-content\/uploads\//i;
function rewriteUrl(u) { return u.replace(UPLOAD_RE, '/files/legacy/'); }
const decodeSlug = s => { try { return decodeURIComponent(s); } catch { return s; } };
const text = h => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

// ---------- Elementor: pull text out of widget tree ----------
function elementorHtml(json) {
  let data; try { data = JSON.parse(json); } catch { return ''; }
  const parts = [];
  const walk = nodes => { for (const n of nodes || []) {
    const st = n.settings || {};
    if (n.widgetType === 'heading' && st.title) parts.push(`<h3>${st.title}</h3>`);
    else if (n.widgetType === 'text-editor' && st.editor) parts.push(st.editor);
    else if (n.widgetType === 'html' && st.html) parts.push(st.html);
    else if (n.widgetType === 'button' && st.text) parts.push(`<p><a href="${st.link?.url ?? '#'}">${st.text}</a></p>`);
    else if (n.widgetType === 'image' && st.image?.url) parts.push(`<img src="${st.image.url}" alt="">`);
    walk(n.elements);
  } };
  walk(data);
  return parts.join('\n');
}

const posts = table('wp_posts');
const meta = table('wp_postmeta');
const metaBy = new Map();
for (const m of meta) { if (!metaBy.has(m.post_id)) metaBy.set(m.post_id, {}); metaBy.get(m.post_id)[m.meta_key] = m.meta_value; }
const terms = new Map(table('wp_terms').map(t => [t.term_id, t]));
const tax = table('wp_term_taxonomy');
const taxById = new Map(tax.map(t => [t.term_taxonomy_id, t]));
const rel = table('wp_term_relationships');

// WordPress category names were English slugs; Bangla names taken from the matching category pages.
const PAGE_TITLE_BN = {"home": "হোম", "recommended-books": "পরামর্শকৃত কিতাব", "fatwa-and-qa": "ফতোয়া ও প্রশ্নোত্তর", "daily-amal": "দৈনিক আমল", "demra-paiti-madrasa": "ডেমরা পাইটি মাদ্রাসা", "about": "হযরতের পরিচিতি"};
const CATEGORY_BN = {"fatwa": "ফতোয়া", "kurbani": "কুরবানি", "attoshuddhi": "আত্মশুদ্ধি", "shariat-marifat": "শরীঅত ও মারিফত", "deoband": "দেওবন্দ", "haq-batil": "হক ও বাতিল", "madrasa-khanqah": "মাদ্রাসা ও খানকা", "navi-sahaba": "নবী ও সাহাবী", "mashayekh-akabir": "মাশায়েখ ও আকাবির", "mawt-akhirat": "মওত ও আখিরাত", "jannat-jahannam": "জান্নাত ও জাহান্নাম", "dampatya-jibon": "দাম্পত্য জীবন", "adarsho-poribar": "আদর্শ পরিবার", "mamulat": "মামূলাত ও আসবাক", "zikr-morakaba": "যিকির ও মোরাকাবা", "akhlaq-adab": "আখলাক ও আদাব", "islahe-nafs": "ইসলাহে নফস", "allah-muhabbat": "আল্লাহর মুহাব্বত", "zat-sifat": "যাত ও সিফাত", "iman-aqeeda": "ঈমান ও আকীদা", "peer-muridi": "পীর-মুরীদী", "tariqah-silsila": "তরীকতের সিলসিলা", "namaz": "নামায", "ibadat": "ইবাদত", "masla-masail": "মাসআলা-মাসায়েল"};
const categories = tax.filter(t => t.taxonomy === 'category' && t.term_id !== '1').map((t, k) => ({
  slug: terms.get(t.term_id).slug, name: CATEGORY_BN[terms.get(t.term_id).slug] ?? decodeHtml(terms.get(t.term_id).name), sortOrder: k,
}));
function decodeHtml(s) { return s.replace(/&amp;/g, '&').replace(/&#8217;/g, '’').replace(/&#039;/g, "'").replace(/&quot;/g, '"'); }
const catOf = id => { for (const r of rel) if (r.object_id === id) { const t = taxById.get(r.term_taxonomy_id); if (t?.taxonomy === 'category' && t.term_id !== '1') return terms.get(t.term_id).slug; } return null; };

const published = posts.filter(p => p.post_status === 'publish' && (p.post_type === 'page' || p.post_type === 'post'));
const attachments = posts.filter(p => p.post_type === 'attachment');
const pdfByUrl = new Map(attachments.filter(a => a.post_mime_type === 'application/pdf').map(a => [a.guid, a]));

const pages = [], articles = [], redirects = [], embeds = new Map();
for (const p of published) {
  const slug = decodeSlug(p.post_name);
  const m = metaBy.get(p.ID) || {};
  const raw = p.post_content.trim() || (m._elementor_data ? elementorHtml(m._elementor_data) : '');
  // Remember which PDF each post embeds (EmbedPress viewer URL contains file=...)
  for (const e of raw.matchAll(/viewer\.html\?[^"]*?file=([^"&]+)/g)) {
    const url = decodeURIComponent(e[1].replace(/&#038;/g, '&'));
    embeds.set(decodeSlug(url.replace(UPLOAD_RE, '')), { postId: p.ID, title: p.post_title, category: catOf(p.ID) });
  }
  const body = sanitize(raw, `${p.post_type} ${p.ID}`);
  const legacyPath = p.post_type === 'page' ? '/' + slug : '/' + slug; // WP permalinks here are /%postname%/
  if (p.post_type === 'page') pages.push({ legacyWpId: +p.ID, slug, title: PAGE_TITLE_BN[slug] ?? decodeHtml(p.post_title), body, legacyPath, updatedAt: p.post_modified_gmt });
  else articles.push({ legacyWpId: +p.ID, slug, title: decodeHtml(p.post_title).replace(/_/g, ' '), excerpt: text(body).slice(0, 200) || null, body, categorySlug: catOf(p.ID), publishedAt: p.post_date_gmt, legacyPath });
}

const manifest = manifestPath && fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};
const books = attachments.filter(a => a.post_mime_type === 'application/pdf').map((a, k) => {
  const rel = (metaBy.get(a.ID) || {})._wp_attached_file || a.guid.replace(UPLOAD_RE, '');
  const e = embeds.get(decodeSlug(rel));
  const fname = decodeSlug(path.basename(rel, '.pdf'));
  const title = decodeHtml(e ? e.title : (a.post_title || fname)).replace(/[_-]+/g, ' ').replace(/^\s*[০-৯0-9]+\.\s*/, '').trim();
  return {
    legacyWpId: +a.ID, slug: `book-${a.ID}`, title,
    author: null, category: e?.category ?? null,
    fileKey: `legacy/${rel}`, sizeBytes: manifest[rel]?.size ?? null, legacyUrl: `https://drmushtaque.com/wp-content/uploads/${rel}`,
    embeddedInPostId: e ? +e.postId : null, sortOrder: k,
  };
});

fs.mkdirSync(outDir, { recursive: true });
const write = (f, d) => fs.writeFileSync(path.join(outDir, f), JSON.stringify(d, null, 2));
write('pages.json', pages); write('articles.json', articles); write('categories.json', categories); write('books.json', books);
console.log({ pages: pages.length, articles: articles.length, categories: categories.length, books: books.length, booksWithEmbed: books.filter(b => b.embeddedInPostId).length, suspicious });
