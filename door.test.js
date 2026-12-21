import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from './engine.js';
import {D,items,courses,incidents} from './data.js';
const setup=()=>{const s=E.createGame();s.people.forEach(p=>{p.start=-1;p.home=[...s.pos];p.work=[...s.pos]});return s};
const door=incidents.find(d=>d.id==='door');
const course=courses.find(c=>c.id==='TUER');
function advance(s,at){s.offset=at-Date.now();E.tick(s,at,false);}
function launch(s,v=s.vehicles[0],outcome='confirmed',type='door'){const c=E.createCall(s,type,{outcome,cancel:false});c.plan.factor=1;E.dispatch(s,c,v);advance(s,v.until);advance(s,v.until);return c}
function qualify(s){s.people.forEach(p=>p.q.push('TUER'));}
test('Korrekte Artikelbezeichnung und Standortausbildung: eigene Ortswehr, 1 Tag, 150 €, Abschlussqualifikation',()=>{
 const s=setup();const st=E.buildStation(s,'Ortswehr Test','local',s.pos);
 const p=E.members(s,st.id)[0],other=E.members(s,st.id)[1];
 assert.equal(items.find(i=>i.id==='cfixkoffer').name,'Zieh-Fix-Koffer');
 assert.equal(course.name,'Lehrgang Türöffnung');
 assert.deepEqual(course.req,['TM']);assert.equal(course.place,'site');
 assert.equal(E.courseFacility(s,course,p),st);assert.ok(!st.rooms.some(r=>r.type==='schule'));
 const q=E.trainingQuote(s,p,'TUER');assert.equal(q.price,150);assert.equal(q.duration,D);
 const balance=s.money;E.train(s,p,'TUER');assert.equal(s.money,balance-150);assert.ok(!p.q.includes('TUER'));
 const t=s.training.find(t=>t.p===p.id);assert.equal(t.facility,st.id);assert.equal(E.trainingAt(s,st).length,1);assert.equal(E.trainingAt(s,s.stations[0]).length,0);
 assert.throws(()=>E.train(s,p,'TUER'),/nicht verfügbar/);
 other.q=[];assert.throws(()=>E.train(s,other,'TUER'),/Voraussetzungen/);
 advance(s,t.end);assert.ok(p.q.includes('TUER'));assert.equal(p.busy,null);assert.ok(s.mail.some(m=>m.body?.includes('Lehrgang Türöffnung')));
});
test('Zieh-Fix ersetzt bei Türöffnung ein Halligan-Tool; qualifizierte Kräfte vor Ort, Vergütung +10 % einmalig und Koffer bleibt erhalten',()=>{
 const s=setup(),v=s.vehicles[0];qualify(s);v.load.halligan=0;v.load.cfixkoffer=2;
 assert.ok(E.capacityForIncident(s,door));
 const c=launch(s,v);let a=E.assess(s,c);assert.equal(a.deficit,0);assert.equal(a.doorKit,true);assert.ok(!a.need.halligan);assert.ok(c.radio.some(r=>r.text.includes('Zieh-Fix-Koffer')));
 const money=s.money;advance(s,c.end);assert.equal(c.report.doorKitUsed,true);assert.equal(c.report.baseReward,550);assert.equal(c.report.doorKitBonus,55);assert.equal(c.report.reward,605);assert.equal(s.money-money,605);assert.equal(v.load.cfixkoffer,2);
 assert.equal(s.finance.entries.find(e=>e.category==='Einsatzvergütung').amount,605);
 E.finish(s,c,E.time(s));assert.equal(s.finance.entries.filter(e=>e.category==='Einsatzvergütung').length,1);
 const restored=E.migrateGame(JSON.parse(JSON.stringify(s)));assert.equal(restored.calls[0].report.reward,605);assert.equal(restored.calls[0].report.doorKitBonus,55);
 advance(s,v.until);advance(s,v.until);assert.equal(v.load.cfixkoffer,2);
});
test('Ohne Koffer oder ohne Lehrgang bleibt normale Vergütung, Koffer im Lager oder unterwegs genügt nicht',()=>{
 for(const mode of ['untrained','stock','none','enroute']){
  const s=setup(),v=s.vehicles[0];
  if(mode!=='untrained')qualify(s);
  if(mode==='stock')s.stations[0].stock.cfixkoffer=1;
  if(mode==='untrained')v.load.cfixkoffer=1;
  if(mode==='enroute'){
   const v2=E.makeVehicle(s.stations[0],'mtw');v2.load.cfixkoffer=1;s.vehicles.push(v2);
   v2.status='enroute';v2.until=E.time(s)+D;
  }
  const c=launch(s,v);assert.equal(E.assess(s,c).doorKit,false);
  advance(s,c.end);assert.equal(c.report.reward,550);assert.equal(c.report.doorKitBonus,0);
 }
});
test('Ein unqualifizierter Koffer ersetzt kein fehlendes Halligan; Lehrgang in fremder, nicht alarmierter Mannschaft reicht nicht',()=>{
 const s=setup(),v=s.vehicles[0];v.load.cfixkoffer=1;v.load.halligan=0;
 const st=E.buildStation(s,'Ortswehr','local',s.pos);E.members(s,st.id).forEach(p=>p.q.push('TUER'));
 assert.equal(E.capacityForIncident(s,door),null);
 const c=launch(s,v);const a=E.assess(s,c);assert.equal(a.doorKit,false);assert.ok(a.missing.some(m=>m.includes('Halligan')));
});
test('Fehlalarm, Abbruch und andere Einsätze erzeugen keinen Zieh-Fix-Bonus',()=>{
 for(const outcome of ['false','cancelled','other']){
  const s=setup(),v=s.vehicles[0];qualify(s);v.load.cfixkoffer=1;
  let c;
  if(outcome==='cancelled'){c=E.createCall(s,'door',{outcome:'false',cancel:true});E.dispatch(s,c,v);c.actual='cancelled';E.finish(s,c,E.time(s));}
  else {c=launch(s,v,outcome==='false'?'false':'confirmed',outcome==='other'?'b1':'door');advance(s,c.end);}
  assert.equal(c.report.reward,outcome==='other'?715:250);assert.ok(!c.report.doorKitBonus);assert.ok(!c.report.doorKitUsed);assert.equal(v.load.cfixkoffer,1);
 }
});
test('Lager, Standortlehrgang, AAO und Archiv zeigen korrigierte Bezeichnung und transparenten Bonus',async()=>{
 const nodes=new Map(),listeners={},node=()=>({innerHTML:'',textContent:'',className:'',classList:{add(){},remove(){},toggle(){}},open:false,clientWidth:800,clientHeight:450});
 globalThis.document={querySelector(q){if(!nodes.has(q))nodes.set(q,node());return nodes.get(q)},addEventListener(n,f){listeners[n]=f},activeElement:null};
 const s=setup(),v=s.vehicles[0];qualify(s);v.load.cfixkoffer=1;const c=launch(s,v);
 assert.equal(c.phase,'working');advance(s,c.end);advance(s,v.until);advance(s,v.until);
 let saved=JSON.stringify(s);globalThis.localStorage={getItem(){return saved},setItem(k,val){saved=val}};
 const original=globalThis.setInterval;globalThis.setInterval=()=>{};
 const main=()=>nodes.get('#main').innerHTML;
 function click(q,obj){listeners.click({target:{closest(sel){return sel===q?{dataset:obj}:null}}});}
 try {
  await import('./app.js');
  click('[data-page]',{page:'stock'});assert.match(main(),/Zieh-Fix-Koffer/);assert.doesNotMatch(main(),/C-Fix-Koffer/);
  click('[data-page]',{page:'training'});await listeners.change({target:{id:'trainingScope',value:'site'}});
  assert.match(main(),/Lehrgang Türöffnung/);assert.match(main(),/Standortausbildung/);assert.doesNotMatch(main(),/>Truppmann<\/strong>/);
  click('[data-page]',{page:'aao'});assert.match(main(),/Zieh-Fix-Koffer mit Lehrgang Türöffnung/);
  click('[data-page]',{page:'archive'});assert.match(main(),/605\s*€/);assert.match(main(),/Zieh-Fix-Bonus/);assert.match(main(),/\+55\s*€ \(\+10 %\)/);assert.match(main(),/Qualitätsbonus/);
  click('[data-page]',{page:'finance'});assert.match(main(),/Grundtarif 500/);assert.match(main(),/Kleinbrand/);
  click('[data-page]',{page:'settings'});assert.match(main(),/Push-Vorschau/);assert.match(main(),/Nachforderung/);assert.match(main(),/Noch kein echter Push-Versand/);
 }finally{globalThis.setInterval=original}
});
