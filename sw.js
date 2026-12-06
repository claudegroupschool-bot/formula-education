// Formula Education: works like an app, keeps opened materials for weak internet.
const V = 'fe-v2';
const SHELL = ['./', 'index.html', 'fe.js', 'config.js', 'vendor/supabase.js', 'manifest.webmanifest', 'icons/icon-192.png', '_blob/a0b853b4984e9a32ce30b0038944fcf6', '_blob/f8d0e1ac134c544efc3c746aa189b615'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== 'fe-files').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  // lesson files never change: cache first
  if ((u.origin === location.origin && u.pathname.includes('/_blob/')) || u.pathname.includes('/storage/v1/object/public/files/')) {
    if (r.headers.has('range')) return;
    e.respondWith(caches.open('fe-files').then(async c => { const hit = await c.match(r); if (hit) return hit; const res = await fetch(r); if (res.ok && res.status === 200) c.put(r, res.clone()); return res; }));
    return;
  }
  // the site itself: network first, cache when offline
  if (u.origin === location.origin) {
    e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; }).catch(() => caches.match(r).then(m => m || caches.match('index.html'))));
  }
});
