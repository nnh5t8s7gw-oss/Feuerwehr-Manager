import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from './engine.js';
import {D} from './data.js';
const M=60000;
const day=new Date(2026,2,2,0,0,0,0).getTime();
function setup(){const s=E.createGame();s.people.forEach(p=>{p.start=-1;p.home=[...s.pos];p.work=[...s.pos]});s.active=true;s.initialAlarmPending=false;s.lastTick=day-1000;return s}
function seq(values,fallback=.1){let i=0;return ()=>values[i++]??fallback;}
function scheduleTick(s,at,random){s.lastTick=at-1000;return E.automaticScheduleTick(s,at,random);}
test('Realistischer Tagesplan: drei, null und zwei Alarmgelegenheiten; Reihenfolge und Tagesgrenze bleiben gespeichert',()=>{
 const s=setup();
 assert.equal(scheduleTick(s,day,seq([.9,.2,.4,.7])),null);assert.equal(s.incidentDay.count,3);assert.equal(s.incidentDay.slots.length,3);
 const original=structuredClone(s.incidentDay),copy=E.migrateGame(JSON.parse(JSON.stringify(s)));
 assert.deepEqual(copy.incidentDay,original);
 for(const at of original.slots){
  assert.equal(scheduleTick(s,at-1,()=>.2),null);const c=scheduleTick(s,at,()=>.2);assert.ok(c);E.finish(s,c,at+M);
 }
 assert.equal(s.calls.length,3);assert.equal(s.incidentDay.slots.length,0);assert.equal(s.nextCall,s.incidentDay.end);
 const day2=s.incidentDay.end;assert.equal(scheduleTick(s,day2,()=>.1),null);assert.equal(s.incidentDay.count,0);
 assert.equal(scheduleTick(s,day2+12*60*M,()=>.95),null);assert.equal(s.calls.length,3);
 const day3=s.incidentDay.end;assert.equal(scheduleTick(s,day3,seq([.6,.3,.8])),null);assert.equal(s.incidentDay.count,2);
 assert.equal(s.incidentDay.slots.length,2);
});
test('Schnell: eine Minute nach Abschluss, kein Parallelalarm, Kapazitätsmangel führt zum Warten',()=>{
 const s=setup(),at=E.time(s),v=s.vehicles[0];E.setIncidentPace(s,'fast',at);
 assert.equal(s.nextCall,at+M);assert.equal(scheduleTick(s,at+M-1),null);
 const c=scheduleTick(s,at+M,()=>0);assert.ok(c);assert.equal(s.nextCall,null);
 assert.equal(scheduleTick(s,at+99*M,()=>0),null);
 c.plan={...c.plan,outcome:'confirmed',cancel:false,factor:1};E.dispatch(s,c,v,null,at+M);E.tick(s,v.until,false);E.tick(s,v.until,false);assert.equal(c.phase,'working');
 const done=c.end;E.tick(s,done,false);assert.equal(c.phase,'done');assert.equal(s.nextCall,done+M);
 assert.equal(scheduleTick(s,done+M-1,()=>0),null);
 assert.equal(scheduleTick(s,done+M,()=>0),null);assert.equal(s.nextCall,done+M+15000);
 let readyAt=v.until;E.tick(s,readyAt,false);if(v.status==='cleaning'){readyAt=v.until;E.tick(s,readyAt,false);}
 assert.ok(['ready','limited'].includes(v.status));
 const next=scheduleTick(s,Math.max(readyAt,done+M+15000),()=>0);
 assert.ok(next);assert.equal(E.activeCalls(s).length,1);assert.equal(s.nextCall,null);
});
test('Regelmäßig: drei bis fünf volle Minuten; Moduswechsel im Einsatz und zwei offene Alarme warten auf letzten Abschluss',()=>{
 const at=E.time(setup());
 for(const [r,m] of [[0,3],[.4,4],[.99,5]]){
  const s=setup();E.setIncidentPace(s,'regular',at,()=>r);assert.equal(s.nextCall,at+m*M);
 }
 const s=setup(),c1=E.createTestCall(s,'b1'),c2=E.createTestCall(s,'b2');E.setIncidentPace(s,'regular',at,()=>0);
 assert.equal(s.nextCall,null);assert.equal(E.tryAutomaticCall(s,at,()=>0),null);
 E.finish(s,c1,at+M);assert.equal(s.nextCall,null);
 E.finish(s,c2,at+2*M);assert.ok(s.nextCall>=at+5*M&&s.nextCall<=at+7*M);
 const previous=s.nextCall;
 E.setIncidentPace(s,'fast',at+2*M);assert.equal(s.nextCall,at+3*M);assert.ok(s.nextCall<previous);
});
test('Realistische Alarmgelegenheiten entfallen bei langer Abwesenheit und Pause; keine rückwirkenden Alarmstapel',()=>{
 const s=setup();scheduleTick(s,day,seq([.9,.2,.4,.7]));
 const slots=[...s.incidentDay.slots],session=E.createStartupSession(s);
 s.lastTick=day;
 assert.equal(E.automaticScheduleTick(s,slots[1]+M,()=>0),null);assert.deepEqual(s.incidentDay.slots,[slots[2]]);
 const elapsed=slots[2]+M;E.setAlarmActive(s,session,false,slots[1]+M-s.offset);
 assert.equal(s.nextCall,null);assert.equal(E.automaticScheduleTick(s,elapsed,()=>0),null);
 E.setAlarmActive(s,session,true,elapsed-s.offset);assert.equal(s.nextCall,s.incidentDay.end);assert.equal(s.calls.length,0);
});
test('Beschleunigter Rhythmus bleibt gespeichert, erneute Pause / Aktivierung startet Abstand neu, Testalarm bleibt in Pause möglich',()=>{
 const s=setup(),at=E.time(s);E.setIncidentPace(s,'fast',at);
 const x=E.migrateGame(JSON.parse(JSON.stringify(s)));assert.equal(x.incidentPace,'fast');assert.equal(x.nextCall,at+M);
 const session=E.createStartupSession(x);E.setAlarmActive(x,session,false,at-x.offset);
 assert.equal(E.automaticScheduleTick(x,at+10*M),null);
 E.setAlarmActive(x,session,true,at+10*M-x.offset);assert.equal(x.nextCall,at+11*M);assert.equal(scheduleTick(x,at+11*M-1),null);
 E.setAlarmActive(x,session,false,at+11*M-x.offset);assert.ok(E.createTestCall(x,'b1'));assert.equal(x.nextCall,null);
});
test('Altspielstand ohne Rhythmus erhält Realistisch; bestehende Einsätze, Guthaben und Pause unverändert',()=>{
 const s=setup();s.active=false;const c=E.createTestCall(s,'b1');delete s.incidentPace;delete s.incidentDay;const balance=s.money;
 E.migrateGame(s);assert.equal(s.incidentPace,'realistic');assert.equal(s.active,false);assert.equal(s.money,balance);assert.equal(s.calls[0].id,c.id);
});
test('UI: drei Rhythmen unter Spielstand & Test, Auswahl speichert, Übersicht zeigt aktuellen Rhythmus',async()=>{
 const nodes=new Map(),listeners={},node=()=>({innerHTML:'',textContent:'',className:'',classList:{add(){},remove(){},toggle(){}},open:false,clientWidth:800,clientHeight:450});
 globalThis.document={querySelector(q){if(!nodes.has(q))nodes.set(q,node());return nodes.get(q)},addEventListener(n,f){listeners[n]=f},activeElement:null};
 const s=setup();s.active=false;let saved=JSON.stringify(s);globalThis.localStorage={getItem(){return saved},setItem(k,val){saved=val}};
 const original=globalThis.setInterval;globalThis.setInterval=()=>{};
 const main=()=>nodes.get('#main').innerHTML;
 function click(q,obj){listeners.click({target:{closest(sel){return sel===q?{dataset:obj}:null}}});}
 try {
  await import('./app.js');click('[data-page]',{page:'settings'});assert.match(main(),/Einsatzgenerierung/);
  assert.match(main(),/Realistisch/);assert.match(main(),/Regelmäßig/);assert.match(main(),/Schnell/);
  await listeners.change({target:{id:'incidentPace',value:'fast',dataset:{}}});
  assert.equal(JSON.parse(saved).incidentPace,'fast');assert.match(main(),/1 Minute nach dem Abschluss/);
  click('[data-page]',{page:'overview'});assert.match(main(),/Einsatzaufkommen/);assert.match(main(),/Schnell/);
 }finally{globalThis.setInterval=original}
});
