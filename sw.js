/* İnternetsiz oynama: dosyaları saklar, bağlantı varsa arkada yeniler. */
const CACHE = 'kelime-yapbozu-6';
const FILES = ['./', 'index.html', 'css/style.css', 'js/words.js', 'js/glyphs.js', 'js/scenes.js', 'js/scenes-learn.js', 'js/things-daily.js', 'js/kid.js', 'js/lessons.js', 'js/games.js', 'js/paint.js', 'js/stories.js', 'js/quest.js', 'js/jigsaw.js', 'js/store.js', 'js/sound.js', 'js/app.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png'];
addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => skipWaiting())); });
addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('kelime-yapbozu-') && n !== CACHE).map(n => caches.delete(n)))).then(() => clients.claim())); });
addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const old = await c.match(e.request, { ignoreSearch: u.origin === location.origin });
    const net = fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; });
    if (old) { e.waitUntil(net.catch(() => {})); return old; }
    return net;
  }));
});
