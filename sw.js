/* 极简离线缓存：stale-while-revalidate。
   首次联网打开后，同源 GET（含导航到本 HTML 与 assets/ 下的 GLB）即被缓存，之后可离线运行。
   仅 http(s) 下由页面注册，file:// 直开不会加载本文件。 */
var CACHE = 'zs-scrapyard-v13'; // v13：BUILD 38 手机适配修复（菜单/暂停/引导/商店/军械库/HUD 短横屏布局）；换缓存名让已安装的离线版拿到新版本

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (k) {
    return k.addAll(['./']).catch(function () {});
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET') return;
  try { if (new URL(r.url).origin !== location.origin) return; } catch (err) { return; }
  e.respondWith(caches.match(r).then(function (cached) {
    var net = fetch(r).then(function (res) {
      if (res && res.ok && res.type === 'basic') {
        var copy = res.clone();
        caches.open(CACHE).then(function (k) { k.put(r, copy); });
      }
      return res;
    }).catch(function () { return cached; });
    return cached || net;
  }));
});
