import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from './engine.js';
test('Einsatz-UI: erhöhtes Stichwort, sichtbare Nachforderung und eigene Nachalarmierung aus der Einsatzansicht',async()=>{
 const nodes=new Map(), listeners={};const node=()=>({innerHTML:'',textContent:'',className:'',classList:{add(){},remove(){},toggle(){}},clientWidth:800,clientHeight:450,open:false,setPointerCapture(){},getBoundingClientRect(){return {left:0,top:0}},showModal(){this.open=true},close(){this.open=false}});
 globalThis.document={querySelector(q){if(!nodes.has(q))nodes.set(q,node());return nodes.get(q)},addEventListener(n,f){listeners[n]=f},activeElement:null};
 const s=E.createGame();s.active=false;
 s.people.forEach(p=>{p.start=-1;p.home=[...s.pos];p.work=[...s.pos]});
 const st=E.newStation(s,'Zweite Wache','local',s.pos);E.equipStation(s,st);
 for(const p of E.members(s,st.id)){p.start=-1;p.home=[...st.pos];p.work=[...st.pos]}
 const extra=E.makeVehicle(st,'hlf',true);extra.name='Zusatz-HLF';s.vehicles.push(extra);
 const c=E.createCall(s,'b1',{outcome:'escalated'}),v=s.vehicles[0];E.dispatch(s,c,v);
 function step(at){s.offset=at-Date.now();E.tick(s,at,false);}
 step(v.until);step(v.until);step(c.escalateAt);
 let json=JSON.stringify(s);globalThis.localStorage={getItem(){return json},setItem(k,v){json=v}};
 const original=globalThis.setInterval;globalThis.setInterval=()=>{};
 function click(kind,dataset){listeners.click({target:{closest(q){return q===kind?{dataset}:null}}});}
 try{
  await import('./app.js');click('[data-page]',{page:'calls'});
  const html=nodes.get('#main').innerHTML;
  assert.match(html,/F02 · Brandausbreitung im Freien/);assert.match(html,/Ursprüngliches Stichwort/);assert.match(html,/Nachforderung offen/);assert.match(html,/Nachalarmierung/);assert.match(html,/Lage verschärft/);
  const m=html.match(/Zusatz-HLF<\/strong>[\s\S]*?data-act="([^"]+)"[^>]*>Nachalarmieren/);assert.ok(m,'Zusatz-HLF alarmierbar');click('[data-act]',{act:m[1]});
  const saved=JSON.parse(json);assert.equal(saved.vehicles.find(v=>v.id===extra.id).call,c.id);assert.equal(saved.vehicles.find(v=>v.id===extra.id).status,'assembling');
  assert.match(nodes.get('#main').innerHTML,/Zusatz-HLF/);
  const testBtn=nodes.get('#main').innerHTML.match(/data-act="([^"]+)"[^>]*>Testalarm<\/button>/);assert.ok(testBtn);click('[data-act]',{act:testBtn[1]});
  assert.match(nodes.get('#modal').innerHTML,/Fehlalarm vor Ort/);assert.match(nodes.get('#modal').innerHTML,/Abbruch auf Anfahrt/);
 }finally{globalThis.setInterval=original}
});
