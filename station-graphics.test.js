import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as E from './engine.js';
import {rooms,vehicles,H} from './data.js';
import {roomSprites,roomSpriteStyle} from './station-graphics.js';
import {vehicleSprites,vehicleSpriteFor,spriteStyle,VEHICLE_ATLAS} from './vehicle-graphics.js';
const file=n=>readFileSync(new URL(n,import.meta.url));
test('Jeder Raumtyp und alle Fahrzeugtypen und Ausführungen haben gültige, einheitliche Bildausschnitte',()=>{
 assert.equal(Object.keys(roomSprites).length,rooms.length);
 for(const r of rooms){assert.ok(Number.isInteger(roomSprites[r.id]));assert.match(roomSpriteStyle(r.id),/background-position:/)}
 assert.equal(Object.keys(vehicleSprites).length,vehicles.length);
 for(const v of vehicles)for(const model of v.variants){const a=vehicleSpriteFor(model.art),atlas=a?.atlas||VEHICLE_ATLAS;assert.ok(a,v.id+' '+model.id);assert.ok(a.x>=0&&a.y>=0&&a.x+a.w<=atlas.width&&a.y+a.h<=atlas.height);assert.ok(a.w>a.h,model.art+' Seitenansicht');assert.ok(a.garageWidth>0&&a.garageWidth<=76,model.art);const webp=file(atlas.src);assert.equal(webp.subarray(0,4).toString(),'RIFF');assert.equal(webp.subarray(8,12).toString(),'WEBP');assert.match(spriteStyle(model.art),/background-image:.*background-size:.*background-position:.*--sprite-ratio:/);}
 const room=file('room-art.png'),hall=file('halle-seitenansicht.webp');assert.equal(room.readUInt32BE(16),1254);assert.equal(room.readUInt32BE(20),1254);assert.equal(hall.subarray(8,12).toString(),'WEBP');assert.match(roomSpriteStyle('halle'),/halle-seitenansicht\.webp/);
 const css=file('style.css').toString();assert.match(css,/\.floor\.graphical-floor\{grid-template-columns:repeat\(6,/);assert.match(css,/@media\(max-width:850px\)\{\.floor\.graphical-floor\{grid-template-columns:repeat\(3,/);
});
test('Stabile Stellplatzzuordnung auch nach Verkauf, Neubestellung und älterem Spielstand',()=>{
 const s=E.createGame(),st=s.stations[0],first=s.vehicles[0],slots=E.garageRooms(st);
 assert.equal(first.garageId,slots[0].id);
 const second=E.buyVehicle(s,st,'mtw');assert.equal(second.garageId,slots[1].id);assert.equal(E.vehicleAtGarage(second),false);
 E.tick(s,second.until,false);assert.equal(E.vehicleAtGarage(second),true);
 E.sellVehicle(s,first);assert.equal(second.garageId,slots[1].id);
 const third=E.buyVehicle(s,st,'mtw');assert.equal(third.garageId,slots[0].id);
 let t=E.migrateGame(JSON.parse(JSON.stringify(s)));assert.equal(E.garageVehicle(t,t.stations[0],slots[0]).id,third.id);assert.equal(E.garageVehicle(t,t.stations[0],slots[1]).id,second.id);
 t.vehicles.forEach(v=>delete v.garageId);E.migrateGame(t);assert.equal(new Set(t.vehicles.map(v=>v.garageId)).size,2);
});
test('Halle leer während Anfahrt, Einsatz und Rückfahrt; Fahrzeug sichtbar im Personalzulauf und nach Rückkehr',()=>{
 const s=E.createGame(),v=s.vehicles[0];
 for(const status of ['ordered','enroute','onscene','returning']){v.status=status;assert.equal(E.vehicleAtGarage(v),false);}
 for(const status of ['ready','limited','assembling','post','cleaning','maintenance']){v.status=status;assert.equal(E.vehicleAtGarage(v),true);}
});
test('Grafische Wachenansicht: korrekte Hallendarstellung, Fuhrpark-Verknüpfung, neue Bauplätze, Erweiterung ohne Verlust',async()=>{
 const nodes=new Map(), listeners={};const node=()=>({innerHTML:'',textContent:'',className:'',classList:{add(){},remove(){},toggle(){}},clientWidth:800,clientHeight:450,open:false,showModal(){this.open=true},close(){this.open=false}});
 globalThis.document={querySelector(q){if(!nodes.has(q))nodes.set(q,node());return nodes.get(q)},addEventListener(n,f){listeners[n]=f},activeElement:null};
 const s=E.createGame(),st=s.stations[0];s.people.forEach(p=>{p.start=-1;p.home=[...s.pos];p.work=[...s.pos]});
 const first=s.vehicles[0];E.renameVehicle(s,first,'Einsatz-HLF');
 E.addRoom(s,st,'halle',5,0);
 const second=E.makeVehicle(st,'lf',true);s.vehicles.push(second);E.renameVehicle(s,second,'Bereites LF');
 const third=E.buyVehicle(s,st,'mtw');E.renameVehicle(s,third,'Bestellter MTW');E.syncGarageSlots(s);
 const c=E.createCall(s,'b1',{outcome:'confirmed'});E.dispatch(s,c,first);
 E.tick(s,first.until,false);
 assert.equal(first.status,'enroute');first.until=E.time(s)+H;
 let saved=JSON.stringify(s);globalThis.localStorage={getItem(){return saved},setItem(k,val){saved=val}};
 const original=globalThis.setInterval;globalThis.setInterval=()=>{};
 function click(kind,dataset){listeners.click({target:{closest(q){return q===kind?{dataset}:null}}});}
 const main=()=>nodes.get('#main').innerHTML;
 function action(label){const m=[...main().matchAll(/data-act="([^"]+)"[^>]*>([^<]+)<\/button>/g)].find(m=>m[2]===label);assert.ok(m,label);click('[data-act]',{act:m[1]});}
 try{
  await import('./app.js');click('[data-page]',{page:'stations'});
  assert.match(main(),/graphical-floor/);assert.match(main(),/garage-grid/);assert.match(main(),/halle-seitenansicht\.webp/);assert.match(main(),/Einsatz-HLF/);assert.match(main(),/Auf Anfahrt/);assert.match(main(),/Bestellter MTW/);assert.match(main(),/Bestellt/);assert.match(main(),/Bereites LF/);
  assert.equal((main().match(/class="vehicle-sprite room-vehicle"/g)||[]).length,1);
  assert.match(main(),/10\/10 Spinde/);assert.match(main(),/5\/10 Spinde/);
  const slot=main().match(/data-act="([^"]+)" title="Fahrzeughalle · Bereites LF/);assert.ok(slot);click('[data-act]',{act:slot[1]});assert.match(main(),/vehicle-preview/);assert.match(main(),/Bereites LF/);assert.match(main(),/vehicle-thumb/);
  click('[data-page]',{page:'stations'});
  const before=JSON.parse(saved).stations[0].rooms.length;
  const empty=main().match(/data-act="([^"]+)" aria-label="Ausgewählten Raum hier errichten"/);assert.ok(empty);click('[data-act]',{act:empty[1]});
  assert.equal(JSON.parse(saved).stations[0].rooms.length,before+1);
  action('Weitere 12 Bauflächen anzeigen');assert.equal((main().match(/class="room-tile /g)||[]).length,30);
 }finally{globalThis.setInterval=original}
});
