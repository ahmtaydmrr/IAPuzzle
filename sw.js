/* İnternetsiz oynama: dosyaları saklar, bağlantı varsa arkada yeniler. */
const CACHE = 'kelime-yapbozu-8';
const FILES = ['./', 'index.html', 'css/style.css', 'fonts/andika-400-latin-ext.woff2', 'fonts/andika-400-latin.woff2', 'fonts/andika-700-latin-ext.woff2', 'fonts/andika-700-latin.woff2', 'fonts/baloo2-600-latin-ext.woff2', 'fonts/baloo2-600-latin.woff2', 'js/words.js', 'js/glyphs.js', 'js/scenes.js', 'js/scenes-learn.js', 'js/things-daily.js', 'js/kid.js', 'js/lessons.js', 'js/games.js', 'js/lines.js', 'js/cihaz.js', 'js/paint.js', 'js/stories.js', 'js/quest.js', 'js/jigsaw.js', 'js/store.js', 'js/sound.js', 'js/app.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png'];
addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => skipWaiting())); });
addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('kelime-yapbozu-') && n !== CACHE).map(n => caches.delete(n)))).then(() => clients.claim())); });
addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const old = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (old) { e.waitUntil(net.catch(() => {})); return old; }
    return net;
  }));
});
