const CACHE='einsatzbereit-alpha-0118-logistics-v1';
const FILES=['index.html', 'notifications.js', 'logistics.js', 'style.css', 'app.js', 'data.js', 'engine.js', 'routing.js', 'radio.js', 'vehicle-graphics.js', 'locations.js', 'economy.js', 'dynamics.js', 'personnel.js', 'station-graphics.js', 'view-refresh.js', 'vehicle-catalog.js', 'side-vehicle-atlases.js', 'item-graphics.js', 'material-brand.webp', 'material-th.webp', 'material-korrektur.webp', 'manifest.webmanifest', 'room-art.png', 'halle-seitenansicht.webp', 'seite-fahrzeuge-01.webp', 'seite-fahrzeuge-02.webp', 'seite-fahrzeuge-03.webp', 'seite-fahrzeuge-04.webp', 'seite-fahrzeuge-05.webp', 'seite-fahrzeuge-06.webp', 'seite-fahrzeuge-07.webp', 'seite-fahrzeuge-08.webp', 'seite-fahrzeuge-09.webp', 'seite-fahrzeuge-10.webp', 'seite-fahrzeuge-w50.webp'];
const ASSETS=['./','./icon-192.png','./icon-512.png',...FILES.flatMap(n=>/\.(?:png|webp)$/.test(n)?['./'+n+'?v=0.1.18']:['./'+n,'./'+n+'?v=0.1.18'])];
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
