import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from './engine.js';
import {rooms,vehicles,D,courses} from './data.js';

test('FTZ erhält korrekte Bezeichnung, eigene Grundräume und keinen Einsatzdienst',()=>{
 const s=E.createGame(),cash=s.money,ftz=E.buildStation(s,'Ortsfeuerwehr','ftz',s.pos);
 assert.equal(ftz.name,'Feuerwehrtechnische Zentrale');
 assert.equal(s.money,cash-500);
 assert.equal(E.fireStations(s).length,1);assert.equal(s.stations.length,2);
 assert.deepEqual(ftz.rooms.map(r=>r.type),['schule','buero','lagerGross']);
 assert.equal(E.members(s,ftz.id).length,0);
 const before=s.money;
 for(const room of ['spind','sozial','jugend','funk']){
  assert.equal(E.roomAllowed(ftz,room),false);
  assert.throws(()=>E.addRoom(s,ftz,room,4,0),/nicht verfügbar/);
  assert.equal(E.roomAllowed(s.stations[0],room),true);
 }
 assert.equal(s.money,before);
 assert.throws(()=>E.toggleYouth(s,ftz),/keine eigene Jugendfeuerwehr/);
 assert.throws(()=>E.startDrill(s,ftz),/Lehrgänge/);
 const applicant=E.addApplicant(s,E.person(s.stations[0]));
 assert.throws(()=>E.accept(s,applicant,ftz),/Feuerwache/);
 assert.throws(()=>E.buyVehicle(s,ftz,'hlf'),/Feuerwache/);
 assert.throws(()=>E.buildStation(s,'FTZ 2','ftz',s.pos),/bereits vorhanden/);
 assert.equal(E.roomName(ftz,'halle'),'Gerätehalle');
 FTZNoYouth(s,ftz);
});
function FTZNoYouth(s,ftz){
 ftz.youth=true;ftz.nextYouth=0;
 const prior=s.applications.length;E.tick(s,E.time(s),false);
 assert.equal(s.applications.length,prior);
}
test('Migration korrigiert alte FTZ einmalig, erstattet gebaute unpassende Räume und erhält übrige Daten',()=>{
 const s=E.createGame(),main=s.stations[0],ftz=E.buildStation(s,'FTZ','ftz',s.pos);
 ftz.name='Ortsfeuerwehr Hettstedt';ftz.youth=true;ftz.nextYouth=123;ftz.lastDrill=456;
 ftz.rooms.push(...['spind','sozial','jugend','funk'].map((type,i)=>({type,x:i,y:2,id:'old-'+i})));
 ftz.stock={pa:2};const refund=25000, before=s.money,mainBefore=JSON.stringify(main);
 const t=E.migrateGame(JSON.parse(JSON.stringify(s))),f=E.station(t,ftz.id);
 assert.equal(f.name,'Feuerwehrtechnische Zentrale Hettstedt');
 assert.deepEqual(f.rooms,ftz.rooms.slice(0,3));assert.deepEqual(f.stock,{pa:2});
 assert.equal(f.youth,false);assert.equal(f.nextYouth,0);assert.equal(f.lastDrill,undefined);
 assert.equal(t.money,before+refund);assert.equal(JSON.stringify(t.stations[0]),mainBefore);
 assert.ok(t.mail.some(m=>m.title==='FTZ korrigiert'));
 E.migrateGame(t);assert.equal(t.money,before+refund);
 assert.equal(t.mail.filter(m=>m.title==='FTZ korrigiert').length,1);
 E.renameStation(t,f,'Ausbildungszentrum Mansfeld');E.migrateGame(t);
 assert.equal(f.name,'Ausbildungszentrum Mansfeld');assert.equal(E.facilityLabel(f),'Ausbildungszentrum Mansfeld (FTZ)');
});
test('FTZ führt die vorgesehenen Lehrgänge für Angehörige anderer Wachen durch und nutzt zentrale Werkstätten',()=>{
 const s=E.createGame(),main=s.stations[0],p=s.people[1];
 p.q=['TM'];p.busy=null;p.until=p.vacation=p.injured=0;
 assert.throws(()=>E.train(s,p,'AGT'),/Ausbildungsstätte/);
 E.train(s,p,'TH');
 const tr=s.training[0];
 assert.equal(tr.facility,main.id);
 const ftz=E.buildStation(s,'FTZ','ftz',s.pos);
 assert.equal(E.trainingAt(s,main).length,1);
 assert.equal(E.trainingAt(s,ftz).length,0);
 const p2=s.people[2];p2.q=['TM'];p2.start=-1;p2.busy=null;p2.until=p2.vacation=p2.injured=0;
 E.train(s,p2,'AGT');const course=s.training.find(t=>t.p===p2.id);
 assert.equal(course.facility,ftz.id);assert.equal(E.trainingAt(s,ftz).length,1);
 E.tick(s,course.end,false);assert.ok(p2.q.includes('AGT'));assert.equal(E.trainingAt(s,ftz).length,0);assert.equal(p2.station,main.id);
 main.rooms=main.rooms.filter(r=>!['as','schlauch'].includes(r.type));
 E.addRoom(s,ftz,'as',3,0);E.addRoom(s,ftz,'schlauch',4,0);
 main.dirty={pa:2};assert.throws(()=>E.startMaterialCleaning(s,main),/Werkstatt/);const now=E.time(s);E.scheduleTransfer(s,main,ftz,'pa',2,true,now);E.tick(s,now+10*60000,false);E.startMaterialCleaning(s,ftz,now+10*60000);assert.ok(ftz.cleanEnd>now);
});
test('FTZ in der Oberfläche separat, keine Feuerwehrfunktionen, Kursbuchung und korrekte Auswahl beim Neubau',async()=>{
 const nodes=new Map(), listeners={};const node=()=>({innerHTML:'',textContent:'',className:'',value:'',classList:{add(){},remove(){},toggle(){}},clientWidth:800,clientHeight:450,open:false,showModal(){this.open=true},close(){this.open=false}});
 globalThis.document={querySelector(q){if(!nodes.has(q))nodes.set(q,node());return nodes.get(q)},addEventListener(n,f){listeners[n]=f},activeElement:null};
 const s=E.createGame(),mainStation=s.stations[0];let saved=JSON.stringify(s);
 globalThis.localStorage={getItem(){return saved},setItem(k,val){saved=val}};
 const original=globalThis.setInterval;globalThis.setInterval=()=>{};
 function click(kind,dataset){listeners.click({target:{closest(q){return q===kind?{dataset}:null}}});}
 const main=()=>nodes.get('#main').innerHTML;
 function action(label,where=main()){const m=[...where.matchAll(/data-act="([^"]+)"[^>]*>([^<]+)<\/button>/g)].find(m=>m[2]===label);assert.ok(m,label);click('[data-act]',{act:m[1]});}
 try{
  await import('./app.js');click('[data-page]',{page:'map'});action('Einrichtung hier errichten');
  document.querySelector('#newName').value='Ortsfeuerwehr';listeners.change({target:{id:'newType',value:'ftz',dataset:{}}});
  assert.equal(nodes.get('#newName').value,'Feuerwehrtechnische Zentrale');
  document.querySelector('#newType').value='ftz';action('Errichten',nodes.get('#modal').innerHTML);
  const state=JSON.parse(saved),ftz=state.stations.find(st=>st.type==='ftz');
  assert.ok(ftz);assert.equal(ftz.name,'Feuerwehrtechnische Zentrale');assert.equal(state.stations.length,2);
  assert.match(main(),/Lehrgänge &amp; Logistik/);assert.match(main(),/Atemschutzgeräteträger/);assert.match(main(),/Maschinist/);
  const options=main().match(/<select id="buildType">[\s\S]*?<\/select>/)[0];
  assert.doesNotMatch(options,/Umkleide|Sozialraum|Jugendraum|Funkraum/);assert.match(options,/Gerätehalle/);
  assert.doesNotMatch(main(),/Jugendfeuerwehr|Ausbildungsdienst|Spinde/);
  assert.match(main(),new RegExp(mainStation.name)); // existing station remains selectable
  action('Lehrgänge organisieren');assert.match(main(),/value="ftz" selected/);assert.match(main(),/Atemschutzgeräteträger/);assert.doesNotMatch(main(),/>Truppmann<\/strong>/);
  click('[data-page]',{page:'people'});const selection=main().match(/<select id="stationSelect">[\s\S]*?<\/select>/)[0];assert.doesNotMatch(selection,new RegExp(ftz.id));
  click('[data-page]',{page:'stations'});assert.match(main(),/Jugend &amp; Dienste/);
  click('[data-page]',{page:'overview'});assert.match(main(),/Wachen &amp; Einrichtungen/);assert.match(main(),/Feuerwehrtechnische Zentrale/);
 }finally{globalThis.setInterval=original}
});
