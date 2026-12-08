// Builds a SQL seed from content/seed/*.json (idempotent: INSERT OR REPLACE on unique slugs).
// Usage: node tools/migrate/seed-d1.mjs content/seed > _private/seed.sql
//        cd apps/api && npx wrangler d1 execute DB --remote --file ../../_private/seed.sql
import fs from 'node:fs';
import path from 'node:path';
const dir = process.argv[2] ?? 'content/seed';
const load = f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
const q = v => v === null || v === undefined ? 'NULL' : typeof v === 'number' ? String(v) : `'${String(v).replace(/'/g, "''")}'`;
const out = [];
const cats = load('categories.json');
for (const c of cats) out.push(`INSERT INTO categories (slug, name, sort_order) VALUES (${q(c.slug)}, ${q(c.name)}, ${c.sortOrder}) ON CONFLICT(slug) DO UPDATE SET name=excluded.name, sort_order=excluded.sort_order;`);
for (const p of load('pages.json')) out.push(`INSERT INTO pages (slug, title, body, legacy_wp_id, legacy_path, updated_at) VALUES (${q(p.slug)}, ${q(p.title)}, ${q(p.body)}, ${p.legacyWpId}, ${q(p.legacyPath)}, ${q(p.updatedAt?.replace(' ', 'T') + 'Z')}) ON CONFLICT(slug) DO UPDATE SET title=excluded.title, body=excluded.body;`);
for (const a of load('articles.json')) out.push(`INSERT INTO articles (slug, title, excerpt, body, category_id, published_at, legacy_wp_id, legacy_path) VALUES (${q(a.slug)}, ${q(a.title)}, ${q(a.excerpt)}, ${q(a.body)}, (SELECT id FROM categories WHERE slug = ${q(a.categorySlug)}), ${q(a.publishedAt?.replace(' ', 'T') + 'Z')}, ${a.legacyWpId}, ${q(a.legacyPath)}) ON CONFLICT(slug) DO UPDATE SET title=excluded.title, body=excluded.body, excerpt=excluded.excerpt;`);
for (const b of load('books.json')) out.push(`INSERT INTO books (slug, title, author, category, file_key, size_bytes, sort_order, legacy_url) VALUES (${q(b.slug)}, ${q(b.title)}, ${q(b.author)}, ${q(b.category)}, ${q(b.fileKey)}, ${b.sizeBytes ?? 0}, ${b.sortOrder}, ${q(b.legacyUrl)}) ON CONFLICT(slug) DO UPDATE SET file_key=excluded.file_key, size_bytes=excluded.size_bytes;`); // keep titles tidied later
// Legacy permalinks → new routes
for (const p of load('pages.json')) out.push(`INSERT OR REPLACE INTO redirects (from_path, to_path) VALUES (${q(p.legacyPath)}, ${q('/page/' + p.slug)});`);
for (const a of load('articles.json')) out.push(`INSERT OR REPLACE INTO redirects (from_path, to_path) VALUES (${q(a.legacyPath)}, ${q('/articles/' + a.slug)});`);
process.stdout.write(out.join('\n') + '\n');
