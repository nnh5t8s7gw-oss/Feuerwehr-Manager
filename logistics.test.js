import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from './engine.js';
import * as L from './logistics.js';
import {foamChance,makePlan,effectiveIncident} from './dynamics.js';
import {items,vehicles} from './data.js';
const setup=()=>{const s=E.createGame();s.people.forEach(p=>{p.start=-1;p.home=[...s.pos];p.work=[...s.pos];});return s};
const step=(s,at)=>{s.offset=at-Date.now();E.tick(s,at,false)};
const launch=(s,type,options={})=>{let v=s.vehicles[0],c=E.createCall(s,type,{outcome:'confirmed',...options});E.dispatch(s,c,v);step(s,v.until);step(s,v.until);return {v,c};};
test('Schaumwahrscheinlichkeit: zwingend für Fahrzeugbrände, 20 % bei den vereinbarten Varianten',()=>{
 for(const t of ['pkw','lkwbrand','wohnwagen','wohnmobil'])assert.equal(foamChance(t),1);
 for(const t of ['container','kleidercontainer','flaeche','veg','basement']){assert.equal(foamChance(t),.2);assert.equal(makePlan(t,{outcome:'confirmed'},()=>.19).foam,true);assert.equal(makePlan(t,{outcome:'confirmed'},()=>.21).foam,false)}
 assert.equal(foamChance('b1'),0);
});
test('Schaum nur bei allen drei Komponenten; Geräte bleiben erhalten, Schaummittel wird verbraucht',()=>{
 for(const key of [null,'schaum','zumischer','schaumrohr']){
  const s=setup();if(key)s.vehicles[0].load[key]=0;
  let {v,c}=launch(s,'pkw');assert.equal(E.assess(s,c).foamRequired,true);assert.equal(E.assess(s,c).foamReady,!key);
  const old=v.load.schaum||0;E.finish(s,c,E.time(s));assert.equal(c.report.foamUsed,!key);
  assert.equal(v.load.schaum,old-(key?0:1));assert.equal(v.load.zumischer,key==='zumischer'?0:1);assert.equal(v.load.schaumrohr,key==='schaumrohr'?0:1);
  assert.equal(c.report.consumed.schaum||0,key?0:1);assert.equal(c.report.reusable.zumischer||0,key?0:1);
 }
});
test('Fehlalarm verbraucht weder Schaummittel noch Schläuche',()=>{
 const s=setup(),before=structuredClone(s.vehicles[0].load),{v,c}=launch(s,'pkw',{outcome:'false',cancel:false});E.finish(s,c,E.time(s));assert.deepEqual(v.load,before);assert.equal(c.report.foamUsed,false);
});
test('Ölschadenanhänger: zweckgebundene Beladung, nie selbstständig alarmieren, gekoppelte Fahrt und Rückkehr',()=>{
 const s=setup(),st=s.stations[0],v=s.vehicles[0],a=E.makeVehicle(st,'fwa-o',true);s.vehicles.push(a);
 assert.ok(a.load.besen&&a.load.schaufel&&a.load.fass&&a.load.binder);assert.equal(L.loadAllowed(E.vdef(a),'c'),false);
 assert.throws(()=>E.moveLoad(s,a,'c',1),/nicht vorgesehen/);const c=E.createCall(s,'th1',{outcome:'confirmed'});
 assert.throws(()=>E.dispatch(s,c,a),/nicht alarmierbar/);E.dispatch(s,c,v,null,E.time(s),a.id);assert.equal(a.towedBy,v.id);assert.equal(a.status,v.status);
 step(s,v.until);assert.equal(a.status,'enroute');step(s,v.until);assert.equal(a.status,'onscene');assert.equal(E.assess(s,c).motorCount,1);
 E.finish(s,c,E.time(s));assert.equal(a.status,'returning');step(s,v.until);assert.equal(a.towedBy,undefined);assert.equal(a.call,null);assert.ok(['cleaning','post','limited','ready'].includes(a.status));
});
test('Abrollbehälter benötigen WLF; Anhänger-Fahrer benötigt passende Spielberechtigung',()=>{
 const get=k=>vehicles.find(d=>d.id===k),s=setup();
 assert.equal(L.attachmentCompatible(get('hlf'),get('ab')),false);assert.equal(L.attachmentCompatible(get('wlf'),get('ab')),true);
 assert.equal(L.attachLicense({license:'C',trailerLicense:null},get('hlf'),get('fwa-o')),false);
 assert.equal(L.attachLicense({license:'C',trailerLicense:'CE'},get('hlf'),get('fwa-o')),true);
});
test('Bestellung kostet sofort, reserviert Platz, kommt nach 15 Minuten; Transporte haben Laufzeit',()=>{
 const s=setup(),st=s.stations[0],at=E.time(s),initial=st.stock.b||0,money=s.money,cap=E.occupiedStock(s,st),item=items.find(i=>i.id==='b');
 E.orderMaterial(s,st,{b:2},at);assert.equal(s.money,money-2*item.price);assert.equal(st.stock.b,initial);assert.equal(E.occupiedStock(s,st),cap+2);
 E.tick(s,at+14*60000,false);assert.equal(st.stock.b,initial);
 E.tick(s,at+15*60000,false);assert.equal(st.stock.b,initial+2);
 const to=E.buildStation(s,'Zentrale','ftz',s.pos);
 E.scheduleTransfer(s,st,to,'b',2,false,at+15*60000);assert.equal(st.stock.b,initial);assert.equal(to.stock.b||0,0);
 E.tick(s,at+25*60000,false);assert.equal(to.stock.b,2);
});
test('Manuelle Nachbereitung wartet nach Rückkehr; Lagerentnahme und Reinigung getrennt',()=>{
 const s=setup();s.aftercareMode='manual';let {v,c}=launch(s,'b1');E.finish(s,c,E.time(s));step(s,v.until);
 assert.equal(v.status,'post');step(s,E.time(s)+60*60000);assert.equal(v.status,'post');assert.ok(v.dirty.c>0);const n=v.dirty.c;
 E.restore(s,v,E.time(s),['clean','process','water']);step(s,v.until);assert.equal(v.status,'limited');assert.equal(v.pending.c,n);
 E.restore(s,v,E.time(s),['stock']);step(s,v.until);assert.equal(v.pending.c,0);assert.equal(v.status,'ready');
});
test('Kraftstoff sinkt auf Einsatzfahrt, wird gebucht und Tankmangel blockiert Alarmierung',()=>{
 const s=setup(),v=s.vehicles[0],full=v.fuel,{c}=launch(s,'b1');assert.ok(v.fuel<full);E.finish(s,c,E.time(s));step(s,v.until);step(s,v.until);
 assert.ok(v.fuel<full);const before=s.money;E.refuel(s,v,E.time(s));assert.equal(v.fuel,full);assert.ok(s.money<before);step(s,v.until);
 v.fuel=0;assert.equal(E.vehicleFuelStatus(v),'empty');let other=E.createCall(s,'b1');assert.throws(()=>E.dispatch(s,other,v),/nicht alarmierbar/);
});
test('Mindestbestand meldet einmalig, bis nach Auffüllung erneut unterschritten',()=>{
 const s=setup(),st=s.stations[0],at=E.time(s);E.setMinimum(s,st,'schaum',1);E.tick(s,at,false);E.tick(s,at+1000,false);assert.equal(s.mail.filter(x=>x.title==='Mindestbestand unterschritten').length,1);st.stock.schaum=1;E.tick(s,at+2000,false);st.stock.schaum=0;E.tick(s,at+3000,false);assert.equal(s.mail.filter(x=>x.title==='Mindestbestand unterschritten').length,2);
});
