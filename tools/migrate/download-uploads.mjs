// Downloads WordPress media from the live site over HTTPS, file by file (resumable).
// Input: Hostinger file listing JSON (hosting_files_list-website-and-directories on wp-content/uploads).
// Usage: node tools/migrate/download-uploads.mjs <listing.json> <outDir> [concurrency]
import fs from 'node:fs';
import path from 'node:path';

const [listingPath, outDir, conc = '4'] = process.argv.slice(2);
if (!listingPath || !outDir) { console.error('usage: <listing.json> <outDir> [concurrency]'); process.exit(1); }
const BASE = 'https://drmushtaque.com/wp-content/uploads/';
const ALLOWED = new Set(['.pdf', '.jpg', '.jpeg', '.png', '.webp', '.docx']);
const MAGIC = {
  '.pdf': b => b.subarray(0, 4).toString() === '%PDF',
  '.png': b => b[0] === 0x89 && b.subarray(1, 4).toString() === 'PNG',
  '.jpg': b => b[0] === 0xff && b[1] === 0xd8,
  '.jpeg': b => b[0] === 0xff && b[1] === 0xd8,
  '.webp': b => b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP',
  '.docx': b => b[0] === 0x50 && b[1] === 0x4b,
};

const listing = JSON.parse(fs.readFileSync(listingPath, 'utf8'));
const items = listing.items.filter(i => i.type === 'file'
  && /^\d{4}\/\d{2}\//.test(i.path)
  && ALLOWED.has(path.extname(i.name).toLowerCase()));
const manifestPath = path.join(outDir, '_manifest.json');
fs.mkdirSync(outDir, { recursive: true });
const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};
let done = 0, failed = 0, skipped = 0;
const totalBytes = items.reduce((a, i) => a + (i.size_bytes || 0), 0);
console.log(`files: ${items.length}, ${(totalBytes / 1e6).toFixed(1)} MB`);

async function fetchOne(item) {
  const dest = path.join(outDir, item.path);
  if (fs.existsSync(dest) && fs.statSync(dest).size === item.size_bytes && manifest[item.path]?.ok) { skipped++; return; }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const url = BASE + item.path.split('/').map(encodeURIComponent).join('/');
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'user-agent': 'site-migration/1.0' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const tmp = dest + '.part';
      const ws = fs.createWriteStream(tmp);
      for await (const chunk of res.body) { if (!ws.write(chunk)) await new Promise(r => ws.once('drain', r)); }
      await new Promise((r, j) => ws.end(e => e ? j(e) : r()));
      const size = fs.statSync(tmp).size;
      if (size !== item.size_bytes) throw new Error(`size ${size} != ${item.size_bytes}`);
      const fd = fs.openSync(tmp, 'r'); const head = Buffer.alloc(16); fs.readSync(fd, head, 0, 16, 0); fs.closeSync(fd);
      const ext = path.extname(item.name).toLowerCase();
      const magicOk = MAGIC[ext] ? MAGIC[ext](head) : true;
      fs.renameSync(tmp, dest);
      manifest[item.path] = { ok: magicOk, size, url };
      if (!magicOk) console.warn('MAGIC MISMATCH', item.path);
      done++;
      return;
    } catch (e) {
      if (attempt === 5) { failed++; manifest[item.path] = { ok: false, error: String(e), url }; console.error('FAIL', item.path, e.message); }
      else await new Promise(r => setTimeout(r, 2000 * attempt));
    }
  }
}

const queue = [...items].sort((a, b) => (a.size_bytes || 0) - (b.size_bytes || 0));
let lastSave = Date.now();
await Promise.all(Array.from({ length: Number(conc) }, async () => {
  while (queue.length) {
    await fetchOne(queue.shift());
    if (Date.now() - lastSave > 15000) { fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 1)); lastSave = Date.now();
      console.log(`progress: done ${done}, skipped ${skipped}, failed ${failed}, left ${queue.length}`); }
  }
}));
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 1));
console.log(`FINISHED: done ${done}, skipped ${skipped}, failed ${failed}`);
