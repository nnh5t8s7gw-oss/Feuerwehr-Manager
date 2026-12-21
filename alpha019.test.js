import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from './engine.js';
import * as F from './economy.js';
import {D,incidents} from './data.js';
import {probabilities,makePlan,incidentKeyword,effectiveIncident,OUTCOME_LABELS} from './dynamics.js';
import {catalogKey,decodeCatalog} from './locations.js';
import {fallbackRoute,routePosition} from './routing.js';
import {radioMessages} from './radio.js';
const M=60000;
function setup(){
 const s=E.createGame();s.active=false;
 s.people.forEach(p=>{p.start=-1;p.home=[...s.pos];p.work=[...s.pos]});s.people[0].q.push('VEG','EV');
 const addr={'addr:street':'Teststraße','addr:housenumber':'4','addr:city':'Teststadt',building:'house'};
 s.locationCatalog={key:catalogKey(s.pos),data:decodeCatalog({elements:[{tags:addr,center:{lat:s.pos[0]+.001,lon:s.pos[1]}}]},s.city,s.pos)};
 return s;
}
function step(s,at){s.offset=at-Date.now();E.tick(s,at,false);}
function launch(s,k,options){const c=E.createCall(s,k,options),v=s.vehicles[0];E.dispatch(s,c,v);step(s,v.until);return {c,v,arrival:v.until};}
function addUnit(s){
 const st=E.newStation(s,'Zweite Wache','local',s.pos);E.equipStation(s,st);
 for(const p of E.members(s,st.id)){p.start=-1;p.home=[...st.pos];p.work=[...st.pos]}
 const v=E.makeVehicle(st,'hlf',true);s.vehicles.push(v);return v;
}
test('Vorgesehene Wahrscheinlichkeiten: alle Stichwörter können Fehlalarm sein',()=>{
 for(const d of incidents){const p=probabilities(d.id);assert.equal(Object.values(p).reduce((a,b)=>a+b),100);assert.ok(p.false>=10);assert.equal(makePlan(d.id,{},()=>.999).outcome,'false');}
 assert.deepEqual(probabilities('b1'),{confirmed:65,minor:15,escalated:10,false:10});
 assert.ok(probabilities('bma').false>probabilities('b1').false);
 assert.equal(makePlan('b1',{},()=>.66).outcome,'minor');assert.equal(makePlan('b1',{},()=>.85).outcome,'escalated');
});
test('Alle Einsatztypen: Fehlalarm erst bei Ankunft erkennbar, Kontrolle 5–15 Min, 50 % Vergütung und keine Nachbereitung',()=>{
 for(const d of incidents){
  const s=setup(),start=s.money,{c,v,arrival}=launch(s,d.id,{outcome:'false',cancel:false}),load={...v.load},water=v.water,condition=v.condition;
  assert.equal(c.actual,undefined);assert.equal(c.revealed,false);assert.ok(!radioMessages(c,d).some(m=>m.text.includes('Fehlalarm')));
  step(s,arrival);assert.equal(c.actual,'false');assert.equal(c.phase,'working');assert.equal(E.assess(s,c).deficit,0);
  assert.ok(c.end-arrival>=5*M&&c.end-arrival<=15*M);assert.throws(()=>E.dispatch(s,c,v));
  step(s,c.end);assert.equal(c.report.outcome,'false');assert.equal(c.report.reward,Math.round(F.rewardFor(d)*.5));assert.equal(s.money,start+c.report.reward);
  assert.deepEqual(v.load,load);assert.equal(v.water,water);assert.equal(v.condition,condition);assert.deepEqual(v.dirty,{});assert.equal(c.report.injured,null);assert.equal(c.supportState,undefined);
  assert.equal(v.status,'returning');step(s,v.until);assert.equal(v.status,'ready');assert.ok(s.people.every(p=>!p.busy));
  E.finish(s,c,E.time(s));assert.equal(s.money,start+c.report.reward);
 }
});
test('Geringere Lage reduziert Bedarf, Einsatzzeit und Vergütung',()=>{
 const s=setup(),{c,v,arrival}=launch(s,'b2',{outcome:'minor'});step(s,arrival);
 assert.equal(c.actual,'minor');const d=effectiveIncident(c),base=incidents.find(d=>d.id==='b2');assert.ok(d.minutes<base.minutes);assert.ok(d.crew<base.crew);assert.ok(d.water<base.water);
 step(s,c.end+60*M);assert.equal(c.phase,'done');assert.ok(c.report.reward>=600&&c.report.reward<=990);assert.equal(c.report.rewardBreakdown.tariff,1200);
});
test('Dynamische Erhöhung F01 → F02 mit echter Nachalarmierung, eigene Verstärkung deckt Bedarf',()=>{
 const s=setup(),extra=addUnit(s),{c,v,arrival}=launch(s,'b1',{outcome:'escalated'});step(s,arrival);
 assert.equal(c.actual,'confirmed');assert.equal(incidentKeyword(c),'F01');assert.ok(c.escalateAt>arrival);const at=c.escalateAt;
 step(s,at-1);assert.equal(incidentKeyword(c),'F01');step(s,at);
 assert.equal(c.actual,'escalated');assert.equal(incidentKeyword(c),'F02');assert.equal(c.supportState,'waiting');assert.equal(c.supportDeadline,at+15*M);
 E.dispatch(s,c,extra);step(s,extra.until);step(s,extra.until);
 assert.equal(extra.status,'onscene');assert.equal(c.supportState,null);assert.equal(E.assess(s,c).deficit,0);
 step(s,c.end);assert.equal(c.report.outcome,'escalated');assert.ok(c.report.reward>=912&&c.report.reward<=1358);assert.ok(c.report.rewardBreakdown.factor>=1.4);assert.ok(!c.external.includes('Nachbarfeuerwehr'));
});
test('Erhöhung F02 → F03 und TH2 → TH3, externe Hilfe nach 15 Minuten falls keine eigenen Kräfte nachgefordert',()=>{
 for(const [k,keyword,tariff] of [['b2','F03',1200],['th2','TH3',1800]]){
  const s=setup(),{c,arrival}=launch(s,k,{outcome:'escalated'});step(s,arrival);step(s,c.escalateAt);
  assert.equal(incidentKeyword(c),keyword);assert.equal(c.supportState,'waiting');const deadline=c.supportDeadline;
  step(s,deadline);assert.equal(c.supportState,'enroute');assert.equal(c.supportAt,deadline+15*M);
  step(s,c.supportAt);assert.equal(c.supportState,'arrived');assert.equal(c.phase,'working');step(s,c.end);
  assert.equal(c.report.rewardBreakdown.tariff,tariff);assert.ok(c.report.reward>=Math.round(tariff*1.4025)&&c.report.reward<=Math.round(tariff*1.8975*1.1)+1);assert.ok(c.report.external.includes('Nachbarfeuerwehr'));
 }
});
test('Abbruch während der Anfahrt: Wende an aktueller Position, gebundene Kräfte frei, keine Materialkosten',()=>{
 const s=setup(),{c,v,arrival}=launch(s,'b1',{outcome:'false',cancel:true}),start=s.money,original=fallbackRoute(s.stations[0].pos,c.pos),load={...v.load};
 assert.ok(c.cancelAt<v.until&&c.cancelAt>v.driveStart);const at=c.cancelAt,f=(at-v.driveStart)/(v.until-v.driveStart),turn=routePosition(original,f).pos;
 step(s,at);assert.equal(c.phase,'done');assert.equal(c.report.outcome,'cancelled');assert.equal(s.money,start+325);assert.equal(v.status,'returning');assert.equal(v.cancelledRoute,true);
 const last=v.route.points.at(-1);assert.ok(Math.abs(last[0]-turn[0])<1e-8&&Math.abs(last[1]-turn[1])<1e-8);assert.ok(v.until>at);assert.ok(v.until-at<(arrival-at)*2+2000);
 step(s,v.until);assert.equal(v.status,'ready');assert.deepEqual(v.load,load);assert.ok(s.people.every(p=>!p.busy));
});
test('Chronologische Offline-Nachholung verarbeitet Anfahrt, Eskalation, Nachforderung, Abschluss und Rückkehr genau einmal',()=>{
 const s=setup(),c=E.createCall(s,'b2',{outcome:'escalated'});E.dispatch(s,c,s.vehicles[0]);const at=E.time(s)+12*60*M;
 step(s,at);assert.equal(c.phase,'done');assert.equal(c.report.outcome,'escalated');assert.ok(c.report.external.includes('Nachbarfeuerwehr'));assert.ok(['ready','limited'].includes(s.vehicles[0].status));
 const entries=s.finance.entries.filter(e=>e.category==='Einsatzvergütung');assert.equal(entries.length,1);const t=E.migrateGame(JSON.parse(JSON.stringify(s)));step(t,at+M);assert.equal(t.finance.entries.filter(e=>e.category==='Einsatzvergütung').length,1);assert.equal(t.money,s.money);
});
test('Alte Einsatzberichte bleiben unverändert, laufende Alt-Einsätze werden nicht nachträglich zu Fehlalarmen',()=>{
 const s=setup(),c=E.createCall(s,'b1',{outcome:'false',cancel:true});delete c.plan;const t=E.migrateGame(JSON.parse(JSON.stringify(s)));assert.equal(t.calls[0].plan.outcome,'confirmed');assert.equal(t.calls[0].plan.cancel,false);assert.equal(t.calls[0].plan.legacy,true);
});
test('Bei Abbruch werden noch nicht ausgerückte Einheiten sofort freigegeben',()=>{
 const s=setup(),extra=addUnit(s),{c,v}=launch(s,'b1',{outcome:'false',cancel:true});
 // Force a longer personnel assembly window for a second unit by dispatching and delaying departure.
 E.dispatch(s,c,extra);extra.until=c.cancelAt+5*M;
 step(s,c.cancelAt);assert.equal(extra.status,'ready');assert.equal(extra.call,null);assert.equal(extra.crew.length,0);assert.equal(v.status,'returning');
});
test('Innerhalb der Frist nachalarmierte Fahrzeuge erhalten Ankunftszeit, bevor externe Hilfe ausgelöst wird',()=>{
 const s=setup(),extra=addUnit(s),{c,arrival}=launch(s,'b1',{outcome:'escalated'});step(s,arrival);step(s,c.escalateAt);
 const deadline=c.supportDeadline;step(s,deadline-M);E.dispatch(s,c,extra);extra.until=deadline+2*M;
 step(s,deadline);assert.equal(c.supportState,'waiting');assert.ok(c.supportDeadline>deadline);assert.equal(c.supportWaitExtended,true);assert.ok(!c.external.includes('Nachbarfeuerwehr'));
 step(s,extra.until);step(s,extra.until);assert.equal(extra.status,'onscene');assert.equal(c.supportState,null);assert.ok(!c.external.includes('Nachbarfeuerwehr'));
});
