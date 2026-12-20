import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from './engine.js';
import {D,H} from './data.js';

test('Neue Spielstände starten bei Übernahme und Neugründung pausiert; keine automatischen Einsätze',()=>{
 for(const mode of ['takeover','new']){
  const s=E.createGame('Test',undefined,mode), session=E.createStartupSession(s,1000), at=E.time(s);
  assert.equal(s.active,false);assert.equal(session.due,null);
  s.nextCall=at;
  E.tick(s,at+2*D,true);
  assert.equal(s.calls.length,0);
  assert.equal(E.startupAlarm(s,session,10000000),null);
  assert.ok(s.mail.some(m=>m.kind==='application'));
 }
});
test('Startalarm erst 30 Sekunden nach bewusster Aktivierung, einmalig; Pause startet die Frist neu',()=>{
 const s=E.createGame(), session=E.createStartupSession(s,1000);
 assert.equal(E.startupAlarm(s,session,50000),null);
 E.setAlarmActive(s,session,true,50000);
 assert.equal(session.due,80000);assert.equal(E.startupAlarm(s,session,79999),null);
 E.setAlarmActive(s,session,false,79999);
 assert.equal(session.due,null);assert.equal(E.startupAlarm(s,session,100000),null);
 E.setAlarmActive(s,session,true,100000);
 assert.equal(E.startupAlarm(s,session,129999),null);
 assert.ok(E.startupAlarm(s,session,130000));
 assert.equal(s.calls.length,1);
 E.setAlarmActive(s,session,false,140000);E.setAlarmActive(s,session,true,150000);
 assert.equal(E.startupAlarm(s,session,180000),null);
 assert.equal(s.calls.length,1);
});
test('Altspielstand behält den Alarmbetrieb und manuelle Testalarme sind in Pause möglich',()=>{
 for(const active of [true,false]){
  const original=E.createGame();original.active=active;
  const s=E.migrateGame(JSON.parse(JSON.stringify(original)));
  assert.equal(s.active,active);
  const session=E.createStartupSession(s,500);
  assert.equal(session.due,active?30500:null);
  assert.ok(E.createCall(s,'b1'));
 }
});
test('UI: erster Start, manuelle Aktivierung, neues Spiel aus aktivem Spielstand und fortbestehende Pause',async()=>{
 const nodes=new Map(), listeners={};let saved=null,interval;
 const node=()=>({innerHTML:'',textContent:'',className:'',classList:{add(){},remove(){},toggle(){}},clientWidth:800,clientHeight:450,getBoundingClientRect(){return {left:0,top:0}},open:false,showModal(){this.open=true},close(){this.open=false}});
 globalThis.document={querySelector(q){if(!nodes.has(q))nodes.set(q,node());return nodes.get(q)},addEventListener(n,f){listeners[n]=f},activeElement:null};
 globalThis.localStorage={getItem(){return saved},setItem(k,v){saved=v}};
 const original=globalThis.setInterval;globalThis.setInterval=fn=>{interval=fn};
 function click(kind,dataset){listeners.click({target:{closest(q){return q===kind?{dataset}:null}}});}
 const action=(html,label)=>{const m=[...html.matchAll(/data-act="([^"]+)"[^>]*>([^<]+)<\/button>/g)].find(m=>m[2]===label);assert.ok(m,label);click('[data-act]',{act:m[1]});};
 try{
  await import('./app.js');
  assert.equal(JSON.parse(saved).active,false);assert.match(nodes.get('#pause').textContent,/Pausiert/);
  assert.match(nodes.get('#main').innerHTML,/Alarmbetrieb pausiert/);
  nodes.get('#pause').onclick();assert.equal(JSON.parse(saved).active,true);
  click('[data-page]',{page:'settings'});action(nodes.get('#main').innerHTML,'Neues Spiel');
  assert.match(nodes.get('#main').innerHTML,/startet pausiert/);assert.doesNotMatch(nodes.get('#main').innerHTML,/Breitengrad|Längengrad/);
  document.querySelector('#newCity').value='Teststadt';
    document.querySelector('#startMode').value='new';
  assert.match(nodes.get('#main').innerHTML,/id="startPace"/);
  await listeners.change({target:{id:'startPace',value:'fast',dataset:{}}});
  assert.match(nodes.get('#main').innerHTML,/1 Minute nach dem Abschluss/);
  const map=nodes.get('#map'),e={target:{closest(){return null}},pointerId:1,clientX:440,clientY:230,type:'pointerup',preventDefault(){}};map.onpointerdown(e);map.onpointerup(e);
  action(nodes.get('#main').innerHTML,'Spiel neu starten');
  assert.equal(JSON.parse(saved).active,false);assert.equal(JSON.parse(saved).city,'Teststadt');assert.notDeepEqual(JSON.parse(saved).pos,[51.645,11.511]);
  assert.equal(JSON.parse(saved).calls.length,0);assert.equal(JSON.parse(saved).incidentPace,'fast');assert.match(nodes.get('#pause').textContent,/Pausiert/);
  interval();
  assert.equal(JSON.parse(saved).calls.length,0);
  nodes.get('#pause').onclick();assert.equal(JSON.parse(saved).active,true);
  assert.match(nodes.get('#pause').textContent,/Alarmbetrieb/);
 }finally{globalThis.setInterval=original}
});
