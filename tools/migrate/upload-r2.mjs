// Uploads verified media from the download dir to R2 as legacy/<path>, via wrangler (resumable).
// Usage: node tools/migrate/upload-r2.mjs <uploadsDir> [bucket] [concurrency]
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const run = promisify(execFile);

const [dir, bucket = 'drmushtaque-media', conc = '6'] = process.argv.slice(2);
const manifest = JSON.parse(fs.readFileSync(path.join(dir, '_manifest.json'), 'utf8'));
const donePath = path.join(dir, '_r2_uploaded.json');
const done = fs.existsSync(donePath) ? JSON.parse(fs.readFileSync(donePath, 'utf8')) : {};
const TYPES = { '.pdf': 'application/pdf', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
const wrangler = path.resolve('node_modules/wrangler/bin/wrangler.js'); // run via node: no shell, safe quoting
const queue = Object.entries(manifest).filter(([p, m]) => m.ok && !done[p]).map(([p]) => p);
console.log('to upload', queue.length);
let n = 0, fail = 0;
await Promise.all(Array.from({ length: +conc }, async () => {
  while (queue.length) {
    const rel = queue.shift();
    const file = path.resolve(dir, rel);
    const type = TYPES[path.extname(rel).toLowerCase()] ?? 'application/octet-stream';
    try {
      await run(process.execPath, [wrangler, 'r2', 'object', 'put', `${bucket}/legacy/${rel}`, '--file', file, '--content-type', type,
        '--cache-control', 'public, max-age=31536000, immutable', '--remote'],
        { cwd: path.resolve('apps/api'), maxBuffer: 1 << 24, timeout: 15 * 60_000 });
      done[rel] = true; n++;
      if (n % 25 === 0) { fs.writeFileSync(donePath, JSON.stringify(done)); console.log('uploaded', n, 'left', queue.length); }
    } catch (e) { fail++; console.error('FAIL', rel, String(e.stderr || e).slice(0, 300)); }
  }
}));
fs.writeFileSync(donePath, JSON.stringify(done));
console.log(`FINISHED uploaded ${n}, failed ${fail}`);
