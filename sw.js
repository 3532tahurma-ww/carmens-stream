// Her güncellemede VERSION'ı bir artır.
const VERSION = 7;
const CACHE = 'carmens-stream-v' + VERSION;
const ASSETS = [
  './',
  'index.html',
  'css/style.css',
  'css/panels.css',
  'js/vendor/figure.js',
  'js/data/outfits.js',
  'js/data/upgrades.js',
  'js/data/photos.js',
  'js/data/chat.js',
  'js/data/costumes.js',
  'js/data/extras.js',
  'js/game.js',
  'manifest.json',
  'icon.svg'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => req.mode === 'navigate' ? caches.match('index.html') : Response.error()))
  );
});
