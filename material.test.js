import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {items,materialGroups,incidents,vehicles} from './data.js';
import {materialSprites,itemIconStyle} from './item-graphics.js';
import * as E from './engine.js';
import {materialSymbol,loadAllowed} from './logistics.js';

const newKeys=['werkzeugkoffer','cfixkoffer','steckleiter','saugschlauch','faltdreieck'];
test('29 Materialarten, genau drei Gruppen und gültige bebilderte Artikel',()=>{
 assert.equal(items.length,29);
 assert.deepEqual(materialGroups.map(g=>g.id),['psa','fire','th']);
 assert.equal(new Set(items.map(i=>i.id)).size,29);
 assert.deepEqual(materialGroups.map(g=>items.filter(i=>i.group===g.id).length),[2,11,16]);
 for(const i of items){
  assert.ok(materialGroups.some(g=>g.id===i.group));assert.ok(i.price>0&&i.kg>0&&i.l>0);
  const g=materialSprites[i.id];if(!g){assert.ok(materialSymbol[i.id]);continue;}assert.ok(g.x>=0&&g.y>=0&&g.w>0&&g.h>0&&g.x+g.w<=g.atlas.width&&g.y+g.h<=g.atlas.height);assert.ok(existsSync(new URL(g.atlas.src,import.meta.url)));assert.match(itemIconStyle(i.id),/background-image:url/);
 }
 assert.equal(materialSprites.pumpe.atlas.src,'material-korrektur.webp');
 assert.equal(materialSprites.schaum.atlas.src,'material-korrektur.webp');
 for(const k of newKeys){assert.ok(E.lookup(items,k));assert.ok(vehicles.some(d=>loadAllowed(d,k)));}
});
test('Neue Artikel werden gekauft, gebucht, transferiert und individuell verladen',()=>{
 const s=E.createGame(),st=s.stations[0],v=s.vehicles[0],to=E.buildStation(s,'Test-FTZ','ftz',s.pos);
 let old=s.money;
 for(const k of newKeys){
  const i=E.lookup(items,k);
  E.purchase(s,st,k,2);old-=2*i.price;assert.equal(s.money,old);assert.equal(st.stock[k],2);
  E.transferMaterial(s,st,to,k,1);assert.equal(to.stock[k],1);assert.equal(st.stock[k],1);
  E.moveLoad(s,v,k,1);assert.equal(st.stock[k],0);assert.equal(v.load[k],1);
  E.moveLoad(s,v,k,-1);assert.equal(st.stock[k],1);assert.equal(v.load[k],0);
  assert.throws(()=>E.transferMaterial(s,st,to,k,2),/Transfer/);
  assert.throws(()=>E.moveLoad(s,v,k,1.5),/Ungültige/);
 }
});
test('Lagerkapazität zählt verschmutzte Materialien mit, auch bei Entladung',()=>{
 const s=E.createGame(),st=s.stations[0],v=s.vehicles[0];
 E.purchase(s,st,'faltdreieck',1);E.moveLoad(s,v,'faltdreieck',1);
 st.dirty.b=E.capacity(st,'lager')-E.sum(st.stock);
 const budget=s.money;
 assert.throws(()=>E.purchase(s,st,'steckleiter',1),/Lager voll/);
 assert.throws(()=>E.moveLoad(s,v,'faltdreieck',-1),/Lager voll/);
 assert.equal(s.money,budget);assert.equal(v.load.faltdreieck,1);
});
test('Vorhandene Lagerbestände, Fahrzeugbeladung und Geld bleiben beim Versionswechsel erhalten',()=>{
 const s=E.createGame();s.stations[0].dirty={b:3};const stock=structuredClone(s.stations[0].stock),dirty=structuredClone(s.stations[0].dirty),load=structuredClone(s.vehicles[0].load),money=s.money;
 E.migrateGame(s);assert.deepEqual(s.stations[0].stock,stock);assert.deepEqual(s.stations[0].dirty,dirty);assert.deepEqual(s.vehicles[0].load,load);assert.equal(s.money,money);
 for(const k of newKeys)assert.equal(s.stations[0].stock[k]||0,0);
});
test('Lager- und Fahrzeugansicht gruppieren und filtern Artikel; neue Einkäufe und Beladung funktionieren',async()=>{
 const nodes=new Map(),listeners={},node=()=>({innerHTML:'',value:'',textContent:'',className:'',classList:{add(){},remove(){},toggle(){}},open:false});
 globalThis.document={querySelector(q){if(!nodes.has(q))nodes.set(q,node());return nodes.get(q)},addEventListener(n,f){listeners[n]=f},activeElement:null};
 const s=E.createGame();let saved=s;
 globalThis.localStorage={getItem(){return JSON.stringify(s)},setItem(k,value){saved=JSON.parse(value)}};
 const original=globalThis.setInterval;globalThis.setInterval=()=>{};
 const click=(q,obj)=>listeners.click({target:{closest(sel){return sel===q?{dataset:obj}:null}}});
 const main=()=>nodes.get('#main').innerHTML;
 function actionFor(key,label){const part=main().split('data-ui-key="'+key+'"')[1];assert.ok(part,key);const button=part.split('data-ui-key=')[0].split('</section>')[0].matchAll(/data-act="([^"]+)"[^>]*>([^<]+)<\/button>/g);const a=[...button].find(x=>x[2]===label);assert.ok(a,key+' '+label);return a[1]}
 try{
  await import('./app.js');click('[data-page]',{page:'stock'});
  assert.equal((main().match(/class="material-sprite"/g)||[]).length,22);
  for(const g of materialGroups)assert.match(main(),new RegExp('<h3>'+g.name+'</h3>'));
  await listeners.change({target:{id:'stockGroup',value:'th',dataset:{}}});
  assert.equal((main().match(/class="material-sprite"/g)||[]).length,12);
  assert.doesNotMatch(main(),/<h3>Brandbekämpfung<\/h3>/);
  const globalAction=label=>{const a=[...main().matchAll(/data-act="([^"]+)"[^>]*>([^<]+)<\/button>/g)].find(x=>x[2]===label);assert.ok(a,label);click('[data-act]',{act:a[1]});};globalAction('Katalog / Shop');click('[data-act]',{act:actionFor('shop-faltdreieck','+1')});globalAction('Bestellen');assert.equal(saved.materialOrders[0].items.faltdreieck,1);click('[data-page]',{page:'settings'});globalAction('+15 Min.');assert.equal(saved.stations[0].stock.faltdreieck,1);
  click('[data-page]',{page:'fleet'});
  assert.ok((main().match(/class="material-sprite"/g)||[]).length>=15);
  await listeners.change({target:{id:'loadGroup',value:'th',dataset:{}}});
  click('[data-act]',{act:actionFor('load-faltdreieck','+')});assert.equal(saved.vehicles[0].load.faltdreieck,1);assert.equal(saved.stations[0].stock.faltdreieck,0);
  click('[data-page]',{page:'stock'});assert.equal((main().match(/class="material-sprite"/g)||[]).length,12);
 }finally{globalThis.setInterval=original}
});
