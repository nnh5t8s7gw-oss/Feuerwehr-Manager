import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from './engine.js';
import * as F from './economy.js';
import {vehicles,items,D,VEHICLE_DELIVERY_MS,incidents} from './data.js';
import {variantFor,categories} from './vehicle-catalog.js';
import {vehicleSpriteFor} from './vehicle-graphics.js';

test('96 Typen, 113 eindeutige grafische Ausführungen und gültige technische Spieldaten',()=>{
 assert.equal(vehicles.length,96);const all=vehicles.flatMap(d=>d.variants);
 assert.equal(all.length,113);assert.equal(new Set(all.map(v=>v.art)).size,all.length);
 assert.equal(new Set(vehicles.map(d=>d.id)).size,vehicles.length);
 for(const d of vehicles){assert.ok(categories[d.category]);assert.ok(d.price>0);assert.ok(d.seats>=0&&d.water>=0&&d.kg>0&&d.l>0);assert.equal(!d.seats,!!d.trailer);
  for(const [k,n] of Object.entries(d.default)){assert.ok(items.some(i=>i.id===k));assert.ok(n>0&&Number.isInteger(n));}
  for(const dim of ['kg','l'])assert.ok(Object.entries(d.default).reduce((a,[k,n])=>a+items.find(i=>i.id===k)[dim]*n,0)<=d[dim],d.id);
  for(const m of d.variants)assert.ok(vehicleSpriteFor(m.art),m.art);
 }
});
test('DDR-Übernahme hat genau zwei Fahrzeuge, Altbestand, zwei Hallen und startet pausiert',()=>{
 const s=E.createGame('Teststadt',[51.5,11.4],'takeover-old');
 assert.equal(s.active,false);assert.equal(s.money,100000);assert.equal(s.vehicles.length,2);
 assert.deepEqual(s.vehicles.map(v=>v.type),['w50-tlf16','barkas-klf']);
 assert.ok(s.vehicles.every(v=>v.source==='inherited'&&v.condition<70&&v.garageId));
 assert.equal(new Set(s.vehicles.map(v=>v.garageId)).size,2);assert.equal(E.usedOffers(s).filter(o=>variantFor(vehicles.find(v=>v.id===o.type),o.variant).era==='ddr').length,8);
});
test('Gebrauchtangebote wechseln je Spieltag, bleiben bei Reload gleich, einmaliger Kauf mit exakt angebotenem Zustand und Preis',()=>{
 const s=E.createGame('Test',undefined,'new'),st=s.stations[0],offers=E.usedOffers(s),o=offers.find(o=>vehicles.find(d=>d.id===o.type).era==='ddr');
 assert.ok(o);assert.equal(offers.length,34);assert.deepEqual(E.usedOffers(s),offers);
 const t=E.migrateGame(JSON.parse(JSON.stringify(s)));assert.deepEqual(E.usedOffers(t),offers);
 let before=s.money;const v=E.buyUsedOffer(s,st,o.id);assert.equal(s.money,before-o.price);assert.equal(v.condition,o.condition);assert.equal(v.source,'used');assert.equal(v.variant,o.variant);assert.equal(o.sold,true);assert.equal(v.status,'ordered');assert.ok(v.until-E.time(s)<=VEHICLE_DELIVERY_MS);
 assert.throws(()=>E.buyUsedOffer(s,st,o.id),/Angebot/);E.tick(s,v.until,false);assert.equal(v.status,'ready');
 const next=E.usedOffers(s,(s.vehicleMarket.day+1)*D);assert.notDeepEqual(next.map(x=>x.id),offers.map(x=>x.id));assert.ok(next.every(x=>!x.sold));
});
test('Neufahrzeug mit ausgewähltem Fahrgestell und Erbe früherer Spielstände',()=>{
 const s=E.createGame('Test',undefined,'new'),st=s.stations[0];assert.throws(()=>E.buyVehicle(s,st,'w50-lf16'),/nur gebraucht/);
 assert.throws(()=>E.buyVehicle(s,st,'tsf0',true,false,'v1'),/nur gebraucht/);
 const v=E.buyVehicle(s,st,'lf',true,false,'v1');assert.equal(v.chassis,'Mercedes-Benz Atego');assert.equal(v.condition,100);assert.equal(v.source,'new');
 assert.equal(variantFor(E.vdef(v),v.variant).art,'extras:2');assert.equal(E.migrateGame(JSON.parse(JSON.stringify(s))).vehicles[0].variant,'v1');
 const old=E.createGame(),a=old.vehicles[0];delete a.variant;delete a.source;delete a.chassis;delete a.boughtPrice;const money=old.money;
 E.migrateGame(old);assert.equal(a.source,'legacy');assert.equal(a.variant,'standard');assert.equal(old.money,money);assert.equal(a.type,'hlf');
});
test('Sortierung grenzt Hallen zusammen ein, ohne Raum-IDs, Koordinaten oder Stellplatzzuordnung zu verändern',()=>{
 const s=E.createGame(),st=s.stations[0];E.addRoom(s,st,'halle',5,4);const original=JSON.stringify(st.rooms),v=s.vehicles[0],garage=v.garageId;
 const ordered=E.orderedRooms(st);assert.deepEqual(ordered.slice(0,3).map(r=>r.type),['halle','halle','halle']);assert.equal(JSON.stringify(st.rooms),original);assert.equal(v.garageId,garage);
});
test('Neue Hubrettungs- und Rüstfahrzeuge werden von bestehenden Spezialfahrzeug-Anforderungen berücksichtigt',()=>{
 assert.ok(incidents.find(d=>d.id==='roof').vehicleGroups[0].types.includes('dlk2312'));assert.ok(incidents.find(d=>d.id==='roof').vehicleGroups[0].types.includes('w50-dl30'));
 assert.ok(incidents.find(d=>d.id==='truck').vehicleGroups[0].types.includes('rw1'));
 assert.ok(incidents.find(d=>d.id==='industrial').vehicleGroups[0].types.includes('elw2'));
});
test('Fahrzeugmarkt-UI: drei Bereiche, Auswahl der Variante und Kauf erscheinen im Bestand',async()=>{
 const nodes=new Map(), listeners={};let saved=JSON.stringify(E.createGame('Test',undefined,'new'));
 const node=()=>({innerHTML:'',textContent:'',className:'',classList:{add(){},remove(){},toggle(){}},clientWidth:800,clientHeight:450,open:false,showModal(){this.open=true},close(){this.open=false}});
 globalThis.document={querySelector(q){if(!nodes.has(q))nodes.set(q,node());return nodes.get(q)},addEventListener(n,f){listeners[n]=f},activeElement:null};
 globalThis.localStorage={getItem(){return saved},setItem(k,v){saved=v}};
 const timer=globalThis.setInterval;globalThis.setInterval=()=>{};
 function click(kind,dataset){listeners.click({target:{closest(q){return q===kind?{dataset}:null}}});}
 function action(html,label){const m=[...html.matchAll(/data-act="([^"]+)"[^>]*>([^<]+)<\/button>/g)].find(m=>m[2]===label);assert.ok(m,label);click('[data-act]',{act:m[1]});}
 try{await import('./app.js');click('[data-page]',{page:'fleet'});
 action(nodes.get('#main').innerHTML,'Fahrzeug kaufen');assert.match(nodes.get('#modal').innerHTML,/Neufahrzeuge/);assert.match(nodes.get('#modal').innerHTML,/Gebrauchtfahrzeuge/);assert.match(nodes.get('#modal').innerHTML,/Altbestand/);
 action(nodes.get('#modal').innerHTML,'Gebrauchtfahrzeuge');assert.match(nodes.get('#modal').innerHTML,/Täglich wechselnde/);assert.equal(JSON.parse(saved).vehicleMarket.offers.length,34);
 action(nodes.get('#modal').innerHTML,'Altbestand');assert.match(nodes.get('#modal').innerHTML,/Keine passenden Angebote/);
 action(nodes.get('#modal').innerHTML,'Neufahrzeuge');document.querySelector('#marketCategory').value='fire';document.querySelector('#marketSearch').value='Mercedes-Benz Atego';action(nodes.get('#modal').innerHTML,'Filtern');
 assert.match(nodes.get('#modal').innerHTML,/Mercedes-Benz Atego/);
 const m=nodes.get('#modal').innerHTML.match(/data-act="([^"]+)"[^>]*>40\.000 €<\/button>/);assert.ok(m);click('[data-act]',{act:m[1]});
 const s=JSON.parse(saved);assert.equal(s.vehicles.length,1);assert.equal(s.vehicles[0].variant,'v1');assert.equal(s.vehicles[0].type,'lf');assert.equal(s.money,160000);assert.match(nodes.get('#main').innerHTML,/Mercedes-Benz Atego/);
 }finally{globalThis.setInterval=timer}
});
