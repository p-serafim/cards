/* Service worker do App Cards PRF — cache offline (v6).
   A página (index.html) usa network-first: atualizações aparecem na
   próxima abertura; o resto é cache-first com fallback offline. */
const CACHE = 'prf-cards-v6';
const ASSETS = ['./', 'index.html', 'manifest.json', 'icons/icon.svg'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  var isPage = e.request.mode === 'navigate' || url.pathname.endsWith('index.html') || url.pathname === '/cards/' || url.pathname === '/cards';
  if (isPage) {
    e.respondWith(fetch(e.request).then((res) => {
      var copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request).then((hit) => hit || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
    var copy = res.clone();
    caches.open(CACHE).then((c) => c.put(e.request, copy));
    return res;
  }).catch(() => caches.match('index.html'))));
});
