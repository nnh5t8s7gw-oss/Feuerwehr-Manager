import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from './engine.js';
import {H} from './data.js';
test('Einsatzarchiv UI: aktive Liste ohne abgeschlossene Einsätze, archivierte Auswertung, Datum/Stichwort/Suche, Altberichte',async()=>{
 const nodes=new Map(), listeners={};const node=()=>({innerHTML:'',textContent:'',className:'',classList:{add(){},remove(){},toggle(){}},clientWidth:800,clientHeight:450,open:false,showModal(){this.open=true},close(){this.open=false}});
 globalThis.document={querySelector(q){if(!nodes.has(q))nodes.set(q,node());return nodes.get(q)},addEventListener(n,f){listeners[n]=f},activeElement:null};
 const s=E.createGame();s.people.forEach(p=>{p.start=-1;p.home=[...s.pos];p.work=[...s.pos]});
 const v=s.vehicles[0];E.renameVehicle(s,v,'Archiv HLF');
 const c=E.createCall(s,'b1',{outcome:'confirmed'});c.address='Archivstraße 7';c.scene='Brennender Unrat.';E.dispatch(s,c,v);
 const step=at=>{s.offset=at-Date.now();E.tick(s,at,false)};
 step(v.until);step(v.until);step(c.end);step(v.until);step(v.until);
 E.renameVehicle(s,v,'Umbenanntes HLF');
 const old=E.createCall(s,'th1');old.address='Alte Straße 1';E.finish(s,old,E.time(s));delete old.report.vehicles;delete old.report.materials;delete old.report.waterUsed;
 const active=E.createCall(s,'b2');active.address='Aktive Straße 4';
 let saved=JSON.stringify(s);globalThis.localStorage={getItem(){return saved},setItem(k,val){saved=val}};
 const original=globalThis.setInterval;globalThis.setInterval=()=>{};
 const main=()=>nodes.get('#main').innerHTML;
 function click(kind,dataset){listeners.click({target:{closest(q){return q===kind?{dataset}:null}}});}
 function action(label,idx=0){const matches=[...main().matchAll(/data-act="([^"]+)"[^>]*>([^<]+)<\/button>/g)].filter(m=>m[2]===label);assert.ok(matches[idx],label);click('[data-act]',{act:matches[idx][1]});}
 try{
  await import('./app.js');click('[data-page]',{page:'calls'});
  assert.match(main(),/Aktive Straße 4/);assert.doesNotMatch(main(),/Archivstraße 7|Alte Straße 1/);
  assert.match(main(),/Einsatzarchiv \(2\)/);assert.doesNotMatch(nodes.get('#markers').innerHTML,/Archivstraße 7|Alte Straße 1/);
  action('Einsatzarchiv (2)');assert.match(main(),/Archivstraße 7/);assert.match(main(),/Alte Straße 1/);assert.doesNotMatch(main(),/Aktive Straße 4/);
  assert.match(nodes.get('#nav').innerHTML,/data-page="calls" class="active"/);
  // Open the new report instead of the legacy report.
  action('Bericht öffnen',1);
  assert.match(main(),/Archiv HLF/);assert.doesNotMatch(main(),/Umbenanntes HLF/);
  assert.match(main(),/Materialverbrauch/);assert.match(main(),/300 l/);assert.match(main(),/Funkprotokoll/);assert.match(main(),/Einsatzvergütung/);
  await listeners.change({target:{id:'archiveKeyword',value:'TH1'}});
  assert.match(main(),/Alte Straße 1/);assert.doesNotMatch(main(),/Archivstraße 7/);assert.match(main(),/nicht erfasst/);
  await listeners.change({target:{id:'archiveDate',value:'1900-01-01'}});assert.match(main(),/Keine Einsätze zu diesem Filter/);
  action('Filter zurücksetzen');document.querySelector('#archiveSearch').value='Archivstraße';action('Suchen');
  assert.match(main(),/Archivstraße 7/);assert.doesNotMatch(main(),/Alte Straße 1/);
  action('Aktive Einsätze (1)');assert.match(main(),/Aktive Straße 4/);assert.doesNotMatch(main(),/Archivstraße 7/);
 }finally{globalThis.setInterval=original}
});
