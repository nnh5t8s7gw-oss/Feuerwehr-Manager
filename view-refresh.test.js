import test from 'node:test';
import assert from 'node:assert/strict';
import {patchChildren,patchHTML} from './view-refresh.js';
import * as E from './engine.js';

// Minimal DOM fixture to verify actual reconciliation semantics: references,
// attribute writes, additions, replacements and removals (not just HTML text).
let writes=0;
class Node{
 constructor(tag,attrs={},children=[],value=null){
  this.nodeType=tag===null?3:1;this.localName=tag;this.namespaceURI='test';this._attrs=new Map(Object.entries(attrs));this.childNodes=[];this.parentNode=null;this._value=value;
  for(const n of children){n.parentNode=this;this.childNodes.push(n);}
 }
 get attributes(){return [...this._attrs].map(([name,value])=>({name,value}));}
 getAttribute(name){return this._attrs.get(name)??null;}
 hasAttribute(name){return this._attrs.has(name);}
 setAttribute(name,value){writes++;this._attrs.set(name,value);}
 removeAttribute(name){writes++;this._attrs.delete(name);}
 get nodeValue(){return this._value;}
 set nodeValue(v){writes++;this._value=v;}
 get firstChild(){return this.childNodes[0]??null;}
 get nextSibling(){return this.parentNode?.childNodes[this.parentNode.childNodes.indexOf(this)+1]??null;}
 insertBefore(n,b){writes++;if(n.parentNode){const siblings=n.parentNode.childNodes;siblings.splice(siblings.indexOf(n),1);}const i=b===null?this.childNodes.length:this.childNodes.indexOf(b);assert.ok(i>=0);this.childNodes.splice(i,0,n);n.parentNode=this;}
 remove(){writes++;const siblings=this.parentNode.childNodes;siblings.splice(siblings.indexOf(this),1);this.parentNode=null;}
 replaceWith(n){const p=this.parentNode;p.insertBefore(n,this);this.remove();}
 cloneNode(deep){return new Node(this.localName,Object.fromEntries(this._attrs),deep?this.childNodes.map(n=>n.cloneNode(true)):[],this.nodeValue);}
}
const el=(tag,attrs={},...children)=>new Node(tag,attrs,children);
const txt=value=>new Node(null,{},[],value);
const room=(id,status,atGarage=true)=>el('button',{'data-ui-key':'room-'+id,title:status},el('div',{class:'room-art',style:'background-image:url(room.png)'},...(atGarage?[el('span',{class:'vehicle-sprite room-vehicle',style:'background-image:url(vehicle.png)'})]:[])),el('div',{class:'room-label'},el('small',{class:'garage-status'},txt(status))));
const marker=(id,pos,eta)=>el('div',{'data-ui-key':'vehicle-'+id,style:'left:'+pos+'px'},el('img',{src:'vehicle.png',style:'transform:rotate(0deg)'}),el('span',{},txt(eta)));
test('Identische Hallenansicht verursacht keinerlei DOM-Mutationen; Statuswechsel erhält Sprite und Hallenknoten',()=>{
 const current=el('div',{},room('a','Einsatzbereit'),room('b','Einsatzbereit'));
 const a=current.childNodes[0],art=a.firstChild,sprite=art.firstChild,other=current.childNodes[1].firstChild.firstChild;
 writes=0;patchChildren(current,el('div',{},room('a','Einsatzbereit'),room('b','Einsatzbereit')));assert.equal(writes,0);
 patchChildren(current,el('div',{},room('a','Personalzulauf'),room('b','Einsatzbereit')));
 assert.equal(current.firstChild,a);assert.equal(a.firstChild,art);assert.equal(art.firstChild,sprite);assert.equal(current.childNodes[1].firstChild.firstChild,other);
 assert.equal(a.childNodes[1].firstChild.firstChild.nodeValue,'Personalzulauf');
 patchChildren(current,el('div',{},room('a','Auf Anfahrt',false),room('b','Einsatzbereit')));
 assert.equal(a.firstChild,art);assert.equal(art.childNodes.length,0);assert.equal(current.childNodes[1].firstChild.firstChild,other);
 patchChildren(current,el('div',{},room('a','Einsatzbereit'),room('b','Einsatzbereit')));
 assert.ok(art.firstChild);assert.equal(current.childNodes[1].firstChild.firstChild,other);
});
test('Kartenbewegung und Countdown aktualisieren bestehende Fahrzeugmarker; Verkauf entfernt nur betroffenen Knoten',()=>{
 const current=el('div',{},marker('a',10,'1:20'),marker('b',30,'2:00')),a=current.firstChild,b=current.childNodes[1],image=b.firstChild;
 patchChildren(current,el('div',{},marker('a',12,'1:19'),marker('b',32,'1:59')));
 assert.equal(current.firstChild,a);assert.equal(current.childNodes[1],b);assert.equal(b.firstChild,image);assert.equal(b.getAttribute('style'),'left:32px');assert.equal(b.childNodes[1].firstChild.nodeValue,'1:59');
 patchChildren(current,el('div',{},marker('b',33,'1:58')));assert.equal(current.childNodes.length,1);assert.equal(current.firstChild,b);assert.equal(b.firstChild,image);
});
test('Hauptansicht bewahrt separat aktualisierte Kartenebenen; neue Hallen ändern nicht die Identität bestehender Räume',()=>{
 const layer=el('div',{id:'markers','data-live-layer':''},marker('a',10,'1:20')),current=el('main',{},el('section',{},layer));
 writes=0;patchChildren(current,el('main',{},el('section',{},el('div',{id:'markers','data-live-layer':''}))));
 assert.equal(writes,0);assert.equal(layer.childNodes.length,1);
 const floor=el('div',{},room('a','Einsatzbereit'),room('c','Einsatzbereit')),a=floor.firstChild,c=floor.childNodes[1];
 patchChildren(floor,el('div',{},room('a','Einsatzbereit'),room('b','Einsatzbereit'),room('c','Einsatzbereit')));
 assert.equal(floor.firstChild,a);assert.equal(floor.childNodes[2],c);
});
test('Unveränderter automatischer Hallenrefresh schreibt kein neues HTML; Lieferung aktualisiert und bestehende Schaltflächen bleiben funktionsfähig',async()=>{
 const nodes=new Map(), listeners={};let now=Date.now();const originalNow=Date.now,originalInterval=globalThis.setInterval;let advance;
 Date.now=()=>now;
 const s=E.createGame(),st=s.stations[0],v=E.buyVehicle(s,st,'mtw');v.until=now+20000;
 let saved=JSON.stringify(s);
 const node=()=>{let html='',count=0;return {get innerHTML(){return html},set innerHTML(value){html=value;count++},get writes(){return count},textContent:'',className:'',classList:{add(){},remove(){},toggle(){}},clientWidth:800,clientHeight:450,open:false,showModal(){this.open=true},close(){this.open=false}}};
 globalThis.document={querySelector(q){if(!nodes.has(q))nodes.set(q,node());return nodes.get(q)},addEventListener(n,f){listeners[n]=f},activeElement:null};
 globalThis.localStorage={getItem(){return saved},setItem(k,val){saved=val}};
 globalThis.setInterval=fn=>{advance=fn};
 const click=(kind,dataset)=>listeners.click({target:{closest(q){return q===kind?{dataset}:null}}});
 try{
  await import('./app.js');click('[data-page]',{page:'stations'});const main=nodes.get('#main'),before=main.writes;
  assert.match(main.innerHTML,/Bestellt/);now+=16000;advance();assert.equal(main.writes,before);
  now+=5000;advance();assert.equal(main.writes,before+1);assert.equal(JSON.parse(saved).vehicles.at(-1).status,'ready');
  assert.equal((main.innerHTML.match(/class="vehicle-sprite room-vehicle"/g)||[]).length,2);
  now+=16000;advance();assert.equal(main.writes,before+1);
  const act=main.innerHTML.match(/data-act="([^"]+)" title="Fahrzeughalle · HLF 20/);assert.ok(act);click('[data-act]',{act:act[1]});assert.match(main.innerHTML,/Fahrzeugdetails/);
 }finally{Date.now=originalNow;globalThis.setInterval=originalInterval;}
});
