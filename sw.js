/* 束苇·书阁 离线缓存 v4
   - 页面外壳（本站文件）：缓存优先，离线可开；换版本号即可强制刷新
   - 章节正文（本站「章节/」与老书库 gist）：先网络后缓存，断网时读上一版
   - v4：全书十章上线，chapters.json 改网络优先，强刷外壳缓存
   - v5：上架《ai——Agent》观片笔记，阅读器网址可点（linkify），强刷外壳
   - v6：书内播放键——章节内直接嵌B站播放器开播，强刷外壳 */
const CACHE = 'shuge-v6';
const SHELL = ['./', './index.html', './manifest.json', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-512-maskable.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const isChapter = url.pathname.indexOf('/章节/') !== -1 || url.pathname.indexOf('/chapters.json') !== -1;
  if (url.origin === location.origin && !isChapter) {
    // 本站外壳：缓存优先
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
      if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); }
      return r;
    })));
  } else {
    // 章节正文与章节数据（chapters.json）：网络优先，失败回退缓存（离线也能读）
    e.respondWith(fetch(e.request).then(r => {
      if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); }
      return r;
    }).catch(() => caches.match(e.request)));
  }
});