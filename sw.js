/* 束苇·书阁 离线缓存 v7 · 线上优先（2026-12-27）
   - 页面外壳（本站文件）：改为【网络优先】——有网先取最新 UI，断网才回退缓存。
     从此守阁人改 UI，推上 GitHub 后小主人重新打开 app 就能见到，无需重装。
   - 章节正文（本站「章节/」与外站）：网络优先，失败回退缓存（离线也能读）
   - v7：外壳全面线上优先 + 小屋列入预缓存 + 清掉 v6 旧壳缓存 */
const CACHE = 'shuge-v7';
const SHELL = ['./', './index.html', './xiaowu.html', './manifest.json', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-512-maskable.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin === location.origin) {
    // 本站外壳：网络优先，断网回退缓存（缓存同时当离线底座）
    e.respondWith(
      fetch(e.request).then(r => {
        if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); }
        return r;
      }).catch(() => caches.match(e.request).then(hit => hit || caches.match('./index.html')))
    );
  } else {
    // 章节正文与外站资源：网络优先，失败回退缓存（离线也能读）
    e.respondWith(fetch(e.request).then(r => {
      if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); }
      return r;
    }).catch(() => caches.match(e.request)));
  }
});
