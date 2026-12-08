// One-off: tidies the migrated kitab list (titles, authors, categories) and hides byte-identical copies.
// Nothing is deleted; hidden copies are drafts that can be published again from the admin panel.
// A book is only touched while its title is still the migrated one, so office edits are never overwritten.
// Usage: node tools/migrate/book-cleanup.mjs [--rollback] > _private/book-cleanup.sql
//        cd apps/api && npx wrangler d1 execute DB --remote --file ../../_private/book-cleanup.sql
import fs from 'node:fs';

const root = new URL('../../', import.meta.url);
const load = p => JSON.parse(fs.readFileSync(new URL(p, root), 'utf8'));
const { newCategories, books: changes } = load('tools/migrate/book-cleanup.json');
const books = load('content/seed/books.json');
const categories = [...load('content/seed/categories.json'), ...newCategories];
const rollback = process.argv.includes('--rollback');
const q = v => (v === null || v === undefined ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`);

const known = new Set(books.map(b => b.slug));
for (const [slug, x] of Object.entries(changes)) {
  if (!known.has(slug)) throw new Error(`unknown book ${slug}`);
  if (x.c && !categories.some(c => c.slug === x.c)) throw new Error(`unknown category ${x.c} on ${slug}`);
  if (x.hide && (!known.has(x.hide) || changes[x.hide]?.hide)) throw new Error(`${slug}: kept copy ${x.hide} is missing or hidden`);
}

const out = [];
if (!rollback) {
  for (const c of newCategories) out.push(`INSERT OR IGNORE INTO categories (slug, name, sort_order) VALUES (${q(c.slug)}, ${q(c.name)}, ${c.sortOrder});`);
}
for (const b of books) {
  const x = changes[b.slug];
  if (!x) continue;
  const before = { title: b.title, author: b.author, category: b.category, status: 'published' };
  const after = { title: x.t ?? b.title, author: x.a ?? b.author, category: x.c ?? b.category, status: x.hide ? 'draft' : 'published' };
  const changed = Object.keys(after).filter(k => after[k] !== before[k]);
  if (!changed.length) continue;
  const [from, to] = rollback ? [after, before] : [before, after];
  const where = `slug = ${q(b.slug)} AND ${changed.map(k => `${k} IS ${q(from[k])}`).join(' AND ')}`;
  const diff = JSON.stringify(Object.fromEntries(changed.map(k => [k, [from[k], to[k]]])));
  out.push(`INSERT INTO audit_log (actor_id, action, entity, entity_id, diff) SELECT 'migration:book-cleanup', 'update', 'books', id, ${q(diff)} FROM books WHERE ${where};`);
  out.push(`UPDATE books SET ${changed.map(k => `${k} = ${q(to[k])}`).join(', ')}, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE ${where};`);
}
process.stdout.write(out.join('\n') + '\n');
