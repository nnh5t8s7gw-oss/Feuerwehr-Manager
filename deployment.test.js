import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync, statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
const root=new URL('./',import.meta.url);
const base=new URL('https://example.github.io/Feuerwehr-Manager/');
const read=name=>readFileSync(new URL(name,root),'utf8');
function check(path){
  const u=new URL(path,base);
  assert.equal(u.origin,base.origin);
  assert.ok(u.pathname.startsWith(base.pathname),'Pfad bleibt im Projekt');
  const name=u.pathname.slice(base.pathname.length)||'index.html';
  assert.ok(!name.includes('/'),'Keine Unterordner: '+path);
  assert.ok(statSync(fileURLToPath(new URL(name,root))).isFile(),'Datei existiert: '+path);
}
test('Alle HTML-, Manifest- und Modulreferenzen liegen im Hauptverzeichnis',()=>{
  for(const entry of readdirSync(root,{withFileTypes:true}))assert.ok(entry.isFile());
  const html=read('index.html');
  for(const match of html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g))check(match[1]);
  const manifest=JSON.parse(read('manifest.webmanifest'));
  [manifest.start_url,manifest.scope,manifest.id,...manifest.icons.map(i=>i.src)].forEach(check);
  for(const name of ['notifications.js','logistics.js','app.js','engine.js','data.js','routing.js','radio.js','vehicle-graphics.js','locations.js','economy.js','dynamics.js','personnel.js','station-graphics.js','vehicle-catalog.js','side-vehicle-atlases.js','item-graphics.js','view-refresh.js']){
    for(const match of read(name).matchAll(/from\s+['"](\.\/[^'"]+)['"]/g))check(match[1]);
  }
  check('./sw.js');
});
test('Service Worker installiert alle flachen Ressourcen einschließlich Versionspfaden',async()=>{
  const handlers={};let precached=[];let skipped=false;
  const sandbox={
    self:{addEventListener:(name,fn)=>handlers[name]=fn,skipWaiting:()=>{skipped=true}},
    Request:class{constructor(url,options){this.url=url;this.options=options}},
    caches:{open:async()=>({addAll:async requests=>{precached=requests.map(r=>r.url)}})}
  };
  vm.runInNewContext(read('sw.js'),sandbox);
  let pending;handlers.install({waitUntil:p=>{pending=p}});await pending;
  assert.ok(skipped);
  precached.forEach(check);for(const n of readdirSync(root).filter(n=>n.startsWith('seite-fahrzeuge-')&&n.endsWith('.webp')))assert.ok(precached.includes('./'+n+'?v=0.1.18'),n);
  for(const path of ['./notifications.js?v=0.1.18','./notifications.js','./item-graphics.js?v=0.1.18','./material-brand.webp?v=0.1.18','./material-th.webp?v=0.1.18','./material-korrektur.webp?v=0.1.18','./view-refresh.js?v=0.1.18','./app.js?v=0.1.18','./economy.js?v=0.1.18','./dynamics.js?v=0.1.18','./personnel.js?v=0.1.18','./personnel.js','./dynamics.js','./economy.js','./engine.js?v=0.1.18','./routing.js?v=0.1.18','./radio.js?v=0.1.18','./vehicle-graphics.js?v=0.1.18','./locations.js?v=0.1.18','./data.js?v=0.1.18','./engine.js','./data.js','./icon-192.png','./icon-512.png','./manifest.webmanifest?v=0.1.18','./style.css?v=0.1.18','./room-art.png?v=0.1.18','./halle-seitenansicht.webp?v=0.1.18','./side-vehicle-atlases.js?v=0.1.18','./station-graphics.js?v=0.1.18'])assert.ok(precached.includes(path),path);
});
