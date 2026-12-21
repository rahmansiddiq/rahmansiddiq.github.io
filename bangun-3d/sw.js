/* Service worker R3D Mobile: simpan semua file supaya bisa dipakai tanpa internet */
const CACHE = 'bangun3d-v4';
const FILES = ['./', 'index.html', 'app.js', 'app.js?v=11', 'geom.js', 'materials.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'logo-r3d-96.png',
  'vendor/three.module.min.js', 'vendor/Sky.js', 'vendor/lines/LineSegments2.js', 'vendor/lines/LineSegmentsGeometry.js', 'vendor/lines/LineMaterial.js',
  'vendor/GLTFExporter.js', 'vendor/OBJExporter.js', 'vendor/STLExporter.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('bangun3d') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.url.includes('/vendor/')) { e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(n => { const c = n.clone(); caches.open(CACHE).then(cc => cc.put(e.request, c)); return n; }))); return; }
  // jaringan dulu supaya versi baru masuk, cadangan dari cache saat offline
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(cc => cc.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
