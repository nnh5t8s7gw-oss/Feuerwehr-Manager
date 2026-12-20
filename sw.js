const CACHE='einsatzbereit-alpha-011122-v1';
const ASSETS=['./view-refresh.js','./view-refresh.js?v=0.1.12.2','./vehicle-catalog.js','./vehicle-catalog.js?v=0.1.12.2','./vehicle-atlases.js','./vehicle-atlases.js?v=0.1.12.2',...['historic','engines','special','support','modules','extras','barkas','containers','corrections','supportfix'].map(n=>'./art-'+n+'.png?v=0.1.12.2'),'./','./index.html','./style.css','./style.css?v=0.1.12.2','./app.js','./app.js?v=0.1.12.2','./data.js','./economy.js','./economy.js?v=0.1.12.2','./dynamics.js','./dynamics.js?v=0.1.12.2','./personnel.js','./personnel.js?v=0.1.12.2','./engine.js','./routing.js','./radio.js','./vehicle-graphics.js','./locations.js','./locations.js?v=0.1.12.2','./data.js?v=0.1.12.2','./engine.js?v=0.1.12.2','./routing.js?v=0.1.12.2','./radio.js?v=0.1.12.2','./vehicle-graphics.js?v=0.1.12.2','./manifest.webmanifest','./manifest.webmanifest?v=0.1.12.2','./icon-192.png','./icon-512.png','./room-art.png','./room-art.png?v=0.1.12.2','./vehicle-art.png','./vehicle-art.png?v=0.1.12.2','./station-graphics.js','./station-graphics.js?v=0.1.12.2'];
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
