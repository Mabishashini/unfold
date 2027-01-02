// Keeps a copy of Unfold on the device, so it opens without internet.
const CACHE = 'unfold-v4';
const FONTS = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];

/** Saves a page and the files it uses, and drops files from older versions. */
async function keep(page) {
  const cache = await caches.open(CACHE);
  const html = await page.clone().text();
  const files = [...new Set([...html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map((m) => new URL(m[1], registration.scope).href))];
  const have = (await cache.keys()).map((r) => r.url);
  await cache.addAll(files.filter((url) => !have.includes(url)));
  await cache.put(registration.scope, page);
  // Stories someone opened stay, as long as this version of Unfold still uses the same file.
  const list = await fetch(new URL('files.json', registration.scope), { cache: 'no-cache' }).then((r) => r.json());
  const used = new Set(list.map((file) => new URL(file, registration.scope).href));
  await Promise.all(have.filter((url) => url.includes('/assets/') && !used.has(url)).map((url) => cache.delete(url)));
}

self.addEventListener('install', (e) => {
  e.waitUntil(
    fetch(registration.scope, { cache: 'no-cache' })
      .then(keep)
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((n) => n.startsWith('unfold-') && n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.pathname.endsWith('/files.json')) return;
  // Pages: newest first, saved copy when offline.
  if (request.mode === 'navigate') {
    const fresh = fetch(request);
    e.respondWith(fresh.then((r) => r.clone()).catch(() => caches.match(registration.scope)));
    e.waitUntil(fresh.then((r) => r.ok && keep(r)).catch(() => {}));
    return;
  }
  // Files with a version in their name, and fonts: saved copy first.
  if (url.href.startsWith(registration.scope) || FONTS.includes(url.origin)) {
    e.respondWith(
      caches.match(request).then(
        (hit) =>
          hit ||
          fetch(request).then((r) => {
            // Some hosts answer a missing file with a web page. That must not be saved as a story.
            const page = url.pathname.includes('/assets/') && (r.headers.get('content-type') ?? '').includes('html');
            if (r.ok && !page) {
              const copy = r.clone();
              e.waitUntil(caches.open(CACHE).then((c) => c.put(request, copy)));
            }
            return r;
          }),
      ),
    );
  }
});
