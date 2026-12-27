// Service worker: simpan file aplikasi agar bisa dibuka tanpa internet.
// Naikkan angka versi setiap kali file aplikasi diganti, supaya HP pengguna memuat versi baru.
const VERSI = 'imbang-v5';
const FILE = ['./', './index.html', './pustaka-menu.json', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSI).then(c => c.addAll(FILE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== VERSI).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
// Ambil versi terbaru dari internet bila ada; bila offline, pakai simpanan.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => {
      const salin = r.clone();
      caches.open(VERSI).then(c => c.put(e.request, salin));
      return r;
    }).catch(() => caches.match(e.request, {ignoreSearch: true}))
  );
});

// Ketuk notifikasi: buka aplikasi
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window' }).then(l => l.length ? l[0].focus() : clients.openWindow('./')));
});
