/*
 * Service worker: the site opens at once on repeat visits and still opens without internet.
 * - Build files and fonts (content-hashed names) are served from the cache.
 * - Pages go to the network first, so a new version shows immediately; the saved shell is the offline fallback.
 * - API data is not handled here: the app keeps its own copies. PDFs and audio are not touched.
 */
const SHELL = 'shell-v1';
const FILES = 'files-v1';
const MAX_FILES = 150;
const PAGE_TIMEOUT = 5000;

async function saveShell() {
  const res = await fetch('/', { cache: 'no-cache' });
  if (!res.ok) return;
  const html = await res.clone().text();
  const files = await caches.open(FILES);
  const scripts = html.match(/\/_expo\/static\/[^"']+/g) || [];
  await Promise.all(scripts.map(async url => { if (!(await files.match(url))) await files.add(url); }));
  await (await caches.open(SHELL)).put('/', res);
}

self.addEventListener('install', event => {
  event.waitUntil(saveShell().catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name !== SHELL && name !== FILES) await caches.delete(name);
    await self.clients.claim();
  })());
});

async function fromCache(request) {
  const cache = await caches.open(FILES);
  const hit = await cache.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) {
    await cache.put(request, res.clone());
    const keys = await cache.keys();
    for (const old of keys.slice(0, Math.max(0, keys.length - MAX_FILES))) await cache.delete(old);
  }
  return res;
}

async function page(event) {
  const shell = await caches.match('/', { cacheName: SHELL });
  const network = fetch(event.request);
  event.waitUntil(network.then(() => saveShell()).catch(() => {}));
  if (!shell) return network;
  const slow = new Promise(resolve => setTimeout(() => resolve(shell.clone()), PAGE_TIMEOUT));
  return Promise.race([network.catch(() => shell.clone()), slow]);
}

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.startsWith('/_expo/static/') || url.pathname.startsWith('/assets/')) event.respondWith(fromCache(request));
  else if (request.mode === 'navigate' && !/^\/(api|files)\//.test(url.pathname)) event.respondWith(page(event));
});
