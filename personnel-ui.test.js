import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from './engine.js';
import {courses} from './data.js';
test('Ein Personal-Hauptmenü, zwei Unterreiter und direkte Lehrgangsbuchung aus Personalakte',async()=>{
 const nodes=new Map(), listeners={};const node=()=>({innerHTML:'',textContent:'',className:'',classList:{add(){},remove(){},toggle(){}},clientWidth:800,clientHeight:450,open:false});
 globalThis.document={querySelector(q){if(!nodes.has(q))nodes.set(q,node());return nodes.get(q)},addEventListener(n,f){listeners[n]=f},activeElement:null};
 let s=E.createGame();s.active=false;
 // A member eligible for a concrete course that the main station can teach.
 let p=s.people[1];p.q=[];p.busy=null;p.until=0;p.injured=0;p.vacation=0;
 let json=JSON.stringify(s);globalThis.localStorage={getItem(){return json},setItem(k,v){json=v}};
 const original=globalThis.setInterval;globalThis.setInterval=()=>{};
 function click(kind,dataset){listeners.click({target:{closest(q){return q===kind?{dataset}:null}}});}
 const main=()=>nodes.get('#main').innerHTML,nav=()=>nodes.get('#nav').innerHTML;
 function btn(label,idx=0){let matches=[...main().matchAll(/data-act="([^"]+)"[^>]*>([^<]+)<\/button>/g)].filter(m=>m[2]===label);assert.ok(matches[idx],label);click('[data-act]',{act:matches[idx][1]});}
 try{
  await import('./app.js');
  assert.match(nav(),/Personal & Ausbildung/);assert.doesNotMatch(nav(),/data-page="training"/);
  click('[data-page]',{page:'people'});assert.match(main(),/Personal &amp; Ausbildung/);assert.match(main(),/Personalübersicht/);assert.match(main(),/Lehrgänge/);
  btn('Akte',1);assert.match(main(),new RegExp(p.name));btn('Lehrgang planen');
  assert.match(nav(),/data-page="people" class="active"/);assert.match(main(),/Lehrgang organisieren/);assert.match(main(),new RegExp('value="'+p.id+'" selected'));
  const m=main().match(/Truppmann<\/strong>[\s\S]*?data-act="([^"]+)"[^>]*>Buchen/);assert.ok(m,'Truppmann-Lehrgang');click('[data-act]',{act:m[1]});
  let saved=JSON.parse(json);assert.ok(saved.training.some(t=>t.p===p.id&&t.k==='TM'));assert.match(main(),/Laufende Lehrgänge/);
  click('[data-page]',{page:'people'});assert.match(main(),/Lehrgang läuft/);assert.match(main(),/Lehrgänge anzeigen/);btn('Lehrgänge anzeigen');assert.match(main(),/Laufende Lehrgänge/);
  click('[data-page]',{page:'people'});click('[data-page]',{page:'training'});assert.match(nav(),/data-page="people" class="active"/);
 }finally{globalThis.setInterval=original}
});
