/* Dilinin Ucu — çevrimdışı desteği.
   Strateji: uygulama kabuğu için "önce ağ, olmazsa önbellek".
   Böylece kullanıcı her zaman en güncel sürümü görür, internet yoksa da
   kitap açılmaya devam eder. Piper ses modelleri buraya girmez; onları
   kütüphane kendi deposunda (OPFS) tutuyor. */

const CACHE = 'dilinin-ucu-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './simge.svg',
  './simge-180.png',
  './simge-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(ASSETS))
      .catch(() => {})          // tek bir dosya inmezse kurulumu düşürme
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   // yazı tipleri vb. tarayıcıya kalsın

  e.respondWith(
    fetch(req)
      .then(res => {
        if (res && res.ok){
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then(hit => hit || caches.match('./index.html')))
  );
});
