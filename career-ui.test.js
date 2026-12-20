import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from './engine.js';
import {D} from './data.js';
test('Personal-UI: Beförderung im Postfach, Dienstgrad in Personalakte, Funktionsbesetzung und Abberufung',async()=>{
 const nodes=new Map(), listeners={};const node=()=>({innerHTML:'',textContent:'',className:'',classList:{add(){},remove(){},toggle(){}},clientWidth:800,clientHeight:450,open:false,showModal(){this.open=true},close(){this.open=false}});
 globalThis.document={querySelector(q){if(!nodes.has(q))nodes.set(q,node());return nodes.get(q)},addEventListener(n,f){listeners[n]=f},activeElement:null};
 let s=E.createGame();s.active=false;
 let st=s.stations[0],p=E.person(st,false);p.name='Testbewerber';p.q=['TM'];E.addApplicant(s,p);E.accept(s,p,st);p.rankSince-=2*D;p.serviceSince-=2*D;p.until=0;
 let leader=s.people[0];leader.name='Testgruppenführer';leader.q.push('GF');E.tick(s,E.time(s),false);
 let json=JSON.stringify(s);globalThis.localStorage={getItem(){return json},setItem(k,v){json=v}};
 const original=globalThis.setInterval;globalThis.setInterval=()=>{};
 function click(kind,dataset){listeners.click({target:{closest(q){return q===kind?{dataset}:null}}});}
 const main=()=>nodes.get('#main').innerHTML;
 function action(html,label,idx=0){let matches=[...html.matchAll(/data-act="([^"]+)"[^>]*>([^<]+)<\/button>/g)].filter(m=>m[2]===label);assert.ok(matches[idx],label);click('[data-act]',{act:matches[idx][1]});}
 try{
  await import('./app.js');click('[data-page]',{page:'mail'});assert.match(main(),/Beförderung möglich: Testbewerber/);action(main(),'Befördern');
  let saved=JSON.parse(json);assert.equal(saved.people.find(x=>x.id===p.id).rank,'FM');assert.match(main(),/Befördert/);
  click('[data-page]',{page:'people'});assert.match(main(),/Testbewerber/);assert.match(main(),/Feuerwehrmann/);assert.match(main(),/Nächste Beförderung/);assert.match(main(),/Funktionen/);
  click('[data-page]',{page:'functions'});assert.match(nodes.get('#nav').innerHTML,/data-page="people" class="active"/);assert.match(main(),/Stadtwehrleitung/);assert.match(main(),/Ortswehrleiter/);
  const local=main().match(/<h3>Ortswehrleiter<\/h3>[\s\S]*?data-act="([^"]+)"[^>]*>Besetzen<\/button>/);assert.ok(local);click('[data-act]',{act:local[1]});
  assert.match(nodes.get('#modal').innerHTML,/Testgruppenführer/);document.querySelector('#rolePerson').value=leader.id;action(nodes.get('#modal').innerHTML,'Funktion besetzen');
  saved=JSON.parse(json);assert.ok(saved.functions.some(f=>f.role==='stationLead'&&f.person===leader.id));assert.match(main(),/Testgruppenführer/);
  action(main(),'Abberufen');saved=JSON.parse(json);assert.ok(!saved.functions.some(f=>f.role==='stationLead'));
 }finally{globalThis.setInterval=original}
});
