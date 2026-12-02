/* Husuun — offline service worker */
const V = 'husuun-20261203022413';
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./pages.json", "./tafsir.json", "./tafsir_tr.json", "./heart.webp", "./assets/hero-day.webp", "./assets/hero-day_lit.webp", "./assets/hero-night.webp", "./assets/hero-night_lit.webp", "./assets/mini1-day.webp", "./assets/mini1-day_lit.webp", "./assets/mini2-day.webp", "./assets/mini2-day_lit.webp", "./assets/mini3-day.webp", "./assets/mini3-day_lit.webp", "./assets/mini4-day.webp", "./assets/mini4-day_lit.webp", "./assets/mini5-day.webp", "./assets/mini5-day_lit.webp", "./icons/apple-touch-icon.png", "./icons/icon-192.png", "./icons/icon-32.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png"];
const RUNTIME = 'husuun-runtime';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== V && k !== RUNTIME).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const isAudio = u => /\.(mp3|m4a|ogg)$/i.test(u.pathname);
const isFont = u => u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';

self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (isAudio(u)) return;                                   // recitations stream from the network
  if (isFont(u)) {                                          // fonts: cache once, reuse offline
    e.respondWith(caches.open(RUNTIME).then(c => c.match(req).then(hit => hit || fetch(req).then(r => { c.put(req, r.clone()); return r; }))));
    return;
  }
  if (u.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {                            // page: cached copy now, fresh copy in background
    e.respondWith(caches.open(V).then(c => c.match('./index.html').then(hit => {
      const net = fetch(req).then(r => { if (r.ok) c.put('./index.html', r.clone()); return r; }).catch(() => hit);
      return hit || net;
    })));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(r => {
    if (r.ok) caches.open(V).then(c => c.put(req, r.clone()));
    return r;
  })));
});
