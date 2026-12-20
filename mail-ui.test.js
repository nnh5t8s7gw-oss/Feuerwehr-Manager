import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from './engine.js';
import * as F from './economy.js';
test('Postfach-UI: Anträge und Förderangebot bearbeiten, Lesestand und Finanzen anzeigen',async()=>{
 const nodes=new Map(), listeners={};const node=()=>({innerHTML:'',textContent:'',className:'',classList:{add(){},remove(){},toggle(){}},clientWidth:800,clientHeight:450,open:false,showModal(){this.open=true},close(){this.open=false}});
 globalThis.document={querySelector(q){if(!nodes.has(q))nodes.set(q,node());return nodes.get(q)},addEventListener(n,f){listeners[n]=f},activeElement:null};
 let s=E.createGame();s.active=false;E.addApplicant(s,E.person(s.stations[0],false));F.offerGrant(s);
 let json=JSON.stringify(s);globalThis.localStorage={getItem(){return json},setItem(k,v){json=v}};
 const original=globalThis.setInterval;globalThis.setInterval=()=>{};
 function click(page,action){listeners.click({target:{closest(q){return q===page?{dataset:action}:null}}});}
 function btn(label){let m=[...nodes.get('#main').innerHTML.matchAll(/data-act="([^"]+)"[^>]*>([^<]+)<\/button>/g)].find(m=>m[2].includes(label));assert.ok(m,label);click('[data-act]',{act:m[1]});}
 try{await import('./app.js');click('[data-page]',{page:'mail'});assert.match(nodes.get('#main').innerHTML,/Förderung beantragen/);btn('Förderung beantragen');assert.match(nodes.get('#main').innerHTML,/Bewilligt/);btn('aufnehmen');assert.match(nodes.get('#main').innerHTML,/Aufgenommen/);btn('Alle als gelesen');let saved=JSON.parse(json);assert.equal(saved.mail.filter(m=>!m.read).length,0);assert.equal(saved.people.length,16);assert.equal(saved.money,100000);click('[data-page]',{page:'finance'});assert.match(nodes.get('#main').innerHTML,/Verfügbares Guthaben/);}
 finally{globalThis.setInterval=original}
});
