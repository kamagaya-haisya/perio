// 美浦GC クラブナビ：電波が弱くても開けるよう、ページと文字・地図ライブラリを端末に保存する
const CACHE = 'miho-navi-v1';
const CORE = ['./', './index.html'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('miho-navi-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const scope = () => self.registration.scope;
const cacheable = url =>
  url.startsWith(scope()) ||
  url.startsWith('https://fonts.googleapis.com/') ||
  url.startsWith('https://fonts.gstatic.com/') ||
  url.startsWith('https://cdnjs.cloudflare.com/ajax/libs/leaflet/') ||
  url.startsWith('https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/');

// 保存済みを即表示し、電波があれば裏で更新（stale-while-revalidate）
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !cacheable(req.url)) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req).then(res => {
      if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone());
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
