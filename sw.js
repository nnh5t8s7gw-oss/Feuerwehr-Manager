const CACHE='einsatzbereit-alpha-0111-v1';
const ASSETS=['./','./index.html','./style.css','./style.css?v=0.1.11','./app.js','./app.js?v=0.1.11','./data.js','./economy.js','./economy.js?v=0.1.11','./dynamics.js','./dynamics.js?v=0.1.11','./personnel.js','./personnel.js?v=0.1.11','./engine.js','./routing.js','./radio.js','./vehicle-graphics.js','./locations.js','./locations.js?v=0.1.11','./data.js?v=0.1.11','./engine.js?v=0.1.11','./routing.js?v=0.1.11','./radio.js?v=0.1.11','./vehicle-graphics.js?v=0.1.11','./manifest.webmanifest','./manifest.webmanifest?v=0.1.11','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('einsatzbereit-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  if(e.request.mode==='navigate'){
    e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>r.ok?r:caches.match('./index.html')).catch(()=>caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.open(CACHE).then(c=>c.match(e.request).then(r=>r||fetch(e.request))));
});
