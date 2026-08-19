/* 字帖 · service worker
   - vocabolario.js: NETWORK-FIRST, così appena sostituisci il file l'app lo prende subito
   - tutto il resto: CACHE-FIRST, per funzionare offline
   Quando aggiorni l'app, alza il numero di CACHE. */
const CACHE = 'zitie-v5-1';
const FILES = ['./','./index.html','./app.js','./hanzi-writer.min.js','./vocabolario.js','./sync.js',
               './manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png','./icon-mask-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if(e.request.method !== 'GET') return;
  const fresh = e.request.url.indexOf('vocabolario.js') !== -1;
  if(fresh){
    e.respondWith(fetch(e.request).then(res => {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res;
    }).catch(() => caches.match(e.request)));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res;
  }).catch(() => caches.match('./index.html'))));
});
