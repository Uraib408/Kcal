const CACHE = 'kcal-v4';
const SHELL = ['./', 'index.html', 'loading.gif', 'manifest.json', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png',
  'splash-1179x2556.jpg', 'splash-1290x2796.jpg', 'splash-1170x2532.jpg', 'splash-1284x2778.jpg'];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(SHELL); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); })); }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var u = new URL(e.request.url);
  if(e.request.method !== 'GET') return;
  var same = u.origin === self.location.origin, cdn = u.hostname === 'cdn.jsdelivr.net';
  if(!same && !cdn) return;
  var isPage = e.request.mode === 'navigate' || u.pathname.endsWith('/') || /index\.html$/.test(u.pathname) || u.pathname.endsWith('/Kcal');
  if(isPage){
    // the app page: always the newest version when online, saved copy only when offline
    e.respondWith(fetch(e.request).then(function(r){ var copy = r.clone(); caches.open(CACHE).then(function(c){ c.put(e.request, copy); }); return r; }).catch(function(){ return caches.match(e.request); }));
    return;
  }
  e.respondWith(caches.open(CACHE).then(function(c){
    return c.match(e.request).then(function(hit){
      var net = fetch(e.request).then(function(r){ if(r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; }).catch(function(){ return hit; });
      return hit || net;
    });
  }));
});
