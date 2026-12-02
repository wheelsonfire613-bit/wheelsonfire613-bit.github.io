// Melt Machine VR Player: offline copy. Cache first (opens with Wi-Fi off); when online, refresh the copy in the background.
const CACHE = 'mm-player-v1';
const FILES = ['./', './index.html', './manifest.webmanifest'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;   // videos (blob: / other places) are never touched
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const hit = await c.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' ? await c.match('./index.html') : null);
    const fresh = fetch(req).then((r) => { if (r && r.ok) c.put(req, r.clone()); return r; }).catch(() => null);
    return hit || (await fresh) || new Response('Offline and not saved yet: open the player once with Wi-Fi on.', { status: 503 });
  }));
});
