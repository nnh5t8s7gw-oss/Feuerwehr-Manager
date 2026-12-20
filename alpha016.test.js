import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from './engine.js';
import {incidents,H} from './data.js';
import {catalogKey,decodeCatalog,locationKind} from './locations.js';
import {unreadMessages,markRead,radioEvent} from './radio.js';
import {travelMs,fallbackRoute,tripProgress} from './routing.js';

test('Neue Brandstichwörter, individuelle AAO-IDs und bisherige Einsatztypen bleiben gültig',()=>{
 const s=E.createGame();
 for(const [id,name] of [['b1','F01 · Kleinbrand'],['b2','F02 · Unklare Rauchentwicklung'],['container','F02 · Containerbrand'],['pkw','F02 · PKW-Brand'],['flaeche','F02 · Flächenbrand'],['rauchmelder','F02 · Rauchmelder ausgelöst'],['bma','F02 · BMA-Auslösung']]){
  assert.equal(incidents.find(d=>d.id===id).name,name);assert.equal(E.createCall(s,id).type,id);
 }
 assert.equal(s.aao.b1[0],s.vehicles[0].id);assert.equal(s.aao.b2[0],s.vehicles[0].id);
 assert.equal(locationKind('pkw'),'road');assert.equal(locationKind('flaeche'),'field');assert.equal(locationKind('bma'),'building');
});
test('Tragehilfe nur an bestätigten Hausadressen, nie zufällig ohne Kartendaten',()=>{
 const s=E.createGame();
 assert.throws(()=>E.createCall(s,'rd'),/Gebäudeadresse/);
 const addr={'addr:street':'Teststraße','addr:housenumber':'4','addr:city':'Hettstedt'};
 let data=decodeCatalog({elements:[{tags:{...addr,building:'industrial'},center:{lat:s.pos[0],lon:s.pos[1]}},{tags:{...addr,'addr:housenumber':'7',building:'house'},center:{lat:s.pos[0]+.001,lon:s.pos[1]}}]},s.city,s.pos);
 s.locationCatalog={key:catalogKey(s.pos),data};
 const c=E.createCall(s,'rd');assert.equal(c.kind,'building');assert.match(c.address,/Teststraße 7/);assert.equal(c.verified,true);assert.deepEqual(c.external,['Rettungsdienst']);
 delete s.locationCatalog;for(let i=0;i<80;i++)assert.notEqual(E.createCall(s).type,'rd');
});
test('Roter Nachrichtenzähler, Lesen, neue Funkmeldung, JSON und Altspielstand',()=>{
 const s=E.createGame(),c=E.createCall(s,'b1');assert.equal(unreadMessages(c),1);
 markRead(c);assert.equal(unreadMessages(c),0);
 c.info=true;radioEvent(c,c.at+1000,'Funk · Status 3','Ausgerückt');assert.equal(unreadMessages(c),2);
 assert.equal(unreadMessages(JSON.parse(JSON.stringify(c))),2);
 markRead(c);radioEvent(c,c.at+2000,'Einheitsführung · Lage','Eingetroffen');assert.equal(unreadMessages(c),1);
 delete c.readCount;E.migrateGame(s);assert.equal(unreadMessages(c),0);
 radioEvent(c,c.at+3000,'Funk · Status 4','Vor Ort');assert.equal(unreadMessages(c),1);
});
test('Wachennamen ändern ohne ID, Typ, Personal, Fahrzeuge oder Raumzuordnung zu verlieren',()=>{
 const s=E.createGame(),st=s.stations[0],id=st.id,rooms=st.rooms;
 E.renameStation(s,st,' Freiwillige Feuerwehr Hettstedt ');assert.equal(st.name,'Freiwillige Feuerwehr Hettstedt');assert.equal(st.id,id);assert.equal(st.type,'main');assert.equal(st.rooms,rooms);assert.equal(s.vehicles[0].station,id);assert.ok(s.people.every(p=>p.station===id));assert.throws(()=>E.renameStation(s,st,' '));assert.equal(JSON.parse(JSON.stringify(s)).stations[0].name,st.name);
});
test('Startalarm einmalig nach 30 realen Sekunden, pausiert kein Alarm, Testzeit ändert Startfrist nicht',()=>{
 const s=E.createGame(),session={due:31000,done:false};s.nextCall=0;
 E.tick(s,E.time(s),false);assert.equal(s.calls.length,0);
 assert.equal(E.startupAlarm(s,session,30999),null);s.offset+=H;assert.equal(E.startupAlarm(s,session,30999),null);
 s.active=false;assert.equal(E.startupAlarm(s,session,31000),null);s.active=true;
 assert.ok(E.startupAlarm(s,session,32000));assert.equal(s.calls.length,1);assert.equal(E.startupAlarm(s,session,100000),null);assert.ok(s.nextCall>E.time(s));
});
test('Anfahrt halbiert (Straße und Ersatzroute), Rückfahrt unverändert und Echtzeitfortschritt korrekt',()=>{
 let from=[51.6,11.5],to=[51.61,11.52],v={route:{source:'road',seconds:244}};assert.equal(travelMs(v,from,to),122000);assert.equal(travelMs(v,from,to,true),244000);
 v.driveStart=1000;v.until=123000;assert.equal(tripProgress(v,62000,from,to),.5);
 assert.equal(travelMs({},from,to),Math.round(fallbackRoute(from,to).seconds*500));
});
