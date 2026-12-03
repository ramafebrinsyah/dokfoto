const C='dokfoto-v4';
const F=['./', 'index.html', 'manifest.webmanifest', 'icon.svg'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(C).then(c=>c.addAll(F)));
  self.skipWaiting();
});

self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(k=>k!==C).map(k=>caches.delete(k))))
      .then(()=>clients.claim())
  );
});

self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  
  e.respondWith(
    fetch(e.request).then(r=>{
      if(r.ok || r.type === 'opaque'){
        const k=r.clone(); 
        caches.open(C).then(c=>c.put(e.request,k)).catch(()=>{});
      }
      return r;
    }).catch(()=>caches.match(e.request).then(r=>r|| (e.request.mode === 'navigate' ? caches.match('index.html') : null)))
  );
});
