import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from './engine.js';
import * as F from './economy.js';
import {H,D,VEHICLE_DELIVERY_MS,incidents} from './data.js';
import {incidentKeyword,effectiveIncident,upgradeKeyword} from './dynamics.js';
import {locationKind} from './locations.js';
import {chooseScene} from './radio.js';
const M=60000;
const setup=()=>{const s=E.createGame();s.people.forEach(p=>{p.start=-1;p.home=[...s.pos];p.work=[...s.pos]});return s};
const by=id=>incidents.find(d=>d.id===id);
const add=(s,type='hlf')=>{const st=E.newStation(s,'Wache '+s.stations.length,'local',s.pos);E.equipStation(s,st);E.members(s,st.id).forEach(p=>{p.start=-1;p.home=[...s.pos];p.work=[...s.pos]});const v=E.makeVehicle(st,type,true);s.vehicles.push(v);return v};
function step(s,at){s.offset=at-Date.now();E.tick(s,at,false);}
function launch(s,v=s.vehicles[0],id='b1',outcome='confirmed'){const c=E.createCall(s,id,{outcome,cancel:false});if(id==='b1')c.scene='Brennender Unrat.';E.dispatch(s,c,v);step(s,v.until);step(s,v.until);return c;}

test('FTZ kostet 500 Euro; Fahrzeugkauf neu und gebraucht in 15 Minuten, bestehende Bestellung unverändert',()=>{
 const s=E.createGame('Test',undefined,'new'),st=s.stations[0],cash=s.money,ftz=E.buildStation(s,'FTZ','ftz',s.pos);
 assert.equal(s.money,cash-500);assert.equal(F.STATION_PRICES.ftz,500);assert.equal(E.members(s,ftz.id).length,0);
 assert.equal(VEHICLE_DELIVERY_MS,15*M);
 for(const used of [false,true]){
  const v=E.buyVehicle(s,st,'mtw',true,used),at=v.until;
  assert.ok(at-E.time(s)<=15*M&&at-E.time(s)>15*M-1000);
  E.tick(s,at-1,false);assert.equal(v.status,'ordered');E.tick(s,at,false);assert.equal(v.status,'ready');E.sellVehicle(s,v);
 }
 const old=E.buyVehicle(s,st,'mtw',true);old.until=E.time(s)+H;
 const migrated=E.migrateGame(JSON.parse(JSON.stringify(s)));assert.equal(migrated.vehicles.find(v=>v.id===old.id).until,old.until);
});
test('Keine Automatik ohne ausrückbare Fahrzeuge, während Rückfahrt/Nachbereitung oder ohne Personal',()=>{
 const s=setup();s.active=true;const v=s.vehicles[0],at=E.time(s);
 for(const status of ['ordered','assembling','enroute','onscene','returning','maintenance','cleaning','post']){
  v.status=status;assert.equal(E.tryAutomaticCall(s,at,()=>0),null);assert.equal(E.activeCalls(s).length,0);
 }
 v.status='ready';s.people.forEach(p=>p.busy='other');
 assert.equal(E.tryAutomaticCall(s,at,()=>0),null);
 s.people.forEach(p=>p.busy=null);v.load={};v.water=0;
 assert.equal(E.tryAutomaticCall(s,at,()=>0),null);
 v.load={c:2,rohr:1};v.water=500;
 assert.ok(E.tryAutomaticCall(s,at,()=>0));assert.equal(E.activeCalls(s).length,1);
});
test('95/5-Regel: nur bei laufender gedeckter Lage und freier Kapazität; niemals dritter Einsatz',()=>{
 const s=setup(),extra=add(s);add(s);s.active=true;
 const c=launch(s);assert.equal(c.phase,'working');assert.equal(E.assess(s,c).deficit,0);
 assert.equal(E.PARALLEL_CHANCE,.05);
 assert.equal(E.tryAutomaticCall(s,E.time(s),()=>.05),null);
 assert.equal(E.tryAutomaticCall(s,E.time(s),()=>.9),null);
 assert.equal(E.activeCalls(s).length,1);
 const parallel=E.tryAutomaticCall(s,E.time(s),()=>.049);
 assert.ok(parallel);assert.equal(E.activeCalls(s).length,2);
 assert.equal(E.tryAutomaticCall(s,E.time(s),()=>0),null);
 assert.throws(()=>E.createTestCall(s,'b1'),/Maximal zwei/);
 assert.equal(E.activeCalls(s).length,2);
 // Nachalarmierungen in laufendem Einsatz bleiben möglich.
 assert.doesNotThrow(()=>E.dispatch(s,c,extra));
});
test('Offene noch nicht alarmierte Einsätze und fehlende Kapazität verhindern Parallelalarm',()=>{
 const s=setup();s.active=true;const c=E.createCall(s,'b1',{outcome:'confirmed'});
 assert.equal(E.tryAutomaticCall(s,E.time(s),()=>0),null);
 const v=s.vehicles[0];E.dispatch(s,c,v);step(s,v.until);step(s,v.until);
 assert.equal(E.tryAutomaticCall(s,E.time(s),()=>0),null);assert.equal(E.activeCalls(s).length,1);
});
test('Keine Doppelbelegung: zwei Fahrzeuge können nicht dieselben neun Kräfte als 12 Personen zählen',()=>{
 const s=E.createGame('Test',undefined,'new'),st=s.stations[0];
 s.people.forEach(p=>{p.start=-1;p.home=[...s.pos];p.work=[...s.pos]});
 const a=E.makeVehicle(st,'hlf',true),b=E.makeVehicle(st,'hlf',true);s.vehicles.push(a,b);
 assert.equal(E.capacityForIncident(s,by('flat')),null);
 assert.ok(E.capacityForIncident(s,by('b1')));
 s.people.forEach(p=>p.busy='test');assert.equal(E.capacityForIncident(s,by('b1')),null);
});
test('Neue Einsatzstichwörter, Material- und Fahrzeuganforderungen, keine Spezialfahrzeuge bei Fehlalarm',()=>{
 assert.equal(incidents.length,31);
 for(const id of ['flat','roof','basement','industrial','rescuefire','truck','industrialrescue','multicrash']){
  const d=by(id);assert.ok(F.rewardFor(d)>0);assert.ok(d.vehicleMin>=2);assert.notEqual(locationKind(id),'open');assert.notEqual(chooseScene(id,locationKind(id),()=>0),chooseScene(id,locationKind(id),()=>.9));
 }
 assert.equal(upgradeKeyword({type:'flat'}),'F04');assert.equal(upgradeKeyword({type:'truck'}),'TH4');
 const s=setup();const c=launch(s,s.vehicles[0],'roof','confirmed');assert.ok(E.assess(s,c).missing.includes('Spezialfahrzeug: Drehleiter'));
 c.actual='false';assert.equal(E.assess(s,c).deficit,0);assert.deepEqual(effectiveIncident(c).vehicleGroups,[]);
});
test('Abschluss wird sofort archiviert; Auswertung, Verbrauch und Namen über Fahrzeugverkauf und Reload erhalten',()=>{
 const s=setup(),v=s.vehicles[0];E.renameVehicle(s,v,'Archiv HLF 20');const c=launch(s,v);
 const crew=v.crew.map(id=>s.people.find(p=>p.id===id).name),finish=c.end;
 step(s,finish);
 assert.equal(E.activeCalls(s).length,0);assert.equal(E.archivedCalls(s)[0].id,c.id);
 assert.equal(c.report.vehicles[0].name,'Archiv HLF 20');assert.deepEqual(c.report.vehicles[0].crew.map(p=>p.name),crew);
 assert.deepEqual(c.report.materials,{c:2,rohr:1,licht:1});assert.equal(c.report.waterUsed,300);assert.ok(c.report.reward>=553&&c.report.reward<=823);assert.equal(c.report.rewardBreakdown.tariff,650);
 step(s,v.until);step(s,v.until);assert.ok(c.radio.some(r=>r.source.includes('Status 2')));
 E.renameVehicle(s,v,'Neuer Name');E.sellVehicle(s,v);
 const t=E.migrateGame(JSON.parse(JSON.stringify(s)));assert.equal(E.archivedCalls(t)[0].report.vehicles[0].name,'Archiv HLF 20');assert.deepEqual(t.calls[0].report.materials,{c:2,rohr:1,licht:1});
 assert.equal(t.finance.entries.filter(e=>e.category==='Einsatzvergütung').length,1);
});
test('Alte Berichte werden nicht erfunden, alte Spielstände erhalten keinen erneuten Startalarm',()=>{
 const s=setup();const c=E.createCall(s,'b1');E.finish(s,c,E.time(s));delete c.report.vehicles;delete c.report.materials;delete c.report.waterUsed;delete s.initialAlarmPending;
 const old=JSON.stringify(c.report);const t=E.migrateGame(JSON.parse(JSON.stringify(s)));assert.equal(JSON.stringify(t.calls[0].report),old);assert.equal(E.archivedCalls(t).length,1);
 t.active=true;assert.equal(E.createStartupSession(t).done,true);
});
test('Neues Spiel ohne Fahrzeug: Startalarm wird übersprungen; keine nachgeholten Alarme',()=>{
 const s=E.createGame('Test',undefined,'new'),session=E.createStartupSession(s,1000);E.setAlarmActive(s,session,true,1000);
 assert.equal(E.startupAlarm(s,session,31000),null);assert.equal(s.initialAlarmPending,false);assert.equal(session.done,true);
 E.tick(s,E.time(s)+3*D,true);assert.equal(s.calls.length,0);assert.equal(E.createStartupSession(E.migrateGame(JSON.parse(JSON.stringify(s)))).done,true);
});
