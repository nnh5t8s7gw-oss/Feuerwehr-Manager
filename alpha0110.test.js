import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from './engine.js';
import * as P from './personnel.js';
import {D,H,courses} from './data.js';
const setup=()=>{const s=E.createGame();s.active=false;s.people.forEach(p=>{p.start=-1;p.home=[...s.pos];p.work=[...s.pos];p.until=0;p.injured=0;p.vacation=0;});return s};
const step=(s,at)=>{s.offset=at-Date.now();E.tick(s,at,false)};
function fresh(s,q=[]){const p=E.person(s.stations[0],false);p.q=q;E.addApplicant(s,p);E.accept(s,p,s.stations[0]);return p}
test('Beschlossene Wartezeiten exakt, Laufbahn bis Hauptbrandmeister mindestens 233 Tage',()=>{
 const s=setup(),p=fresh(s,['TM','TF','GF','ZF','VF']),start=p.rankSince;
 assert.deepEqual(P.ranks.map(r=>r.days),[0,2,5,14,14,18,30,30,60,60]);
 assert.deepEqual(P.ranks.map(r=>r.total),[0,2,7,21,35,53,83,113,173,233]);assert.equal(p.rank,'FA');
 let t=start;for(const r of P.ranks.slice(1)){
  const due=t+r.days*D;
  assert.equal(P.promotionStatus(s,p,due-1).eligible,false);
  assert.throws(()=>P.promote(s,p,due-1));
  assert.equal(P.promotionStatus(s,p,due).eligible,true);
  P.promote(s,p,due);assert.equal(p.rank,r.id);assert.equal(p.rankSince,due);t=due;
 }
 assert.equal(t,start+233*D);assert.equal(P.promotionStatus(s,p,t).next,null);assert.throws(()=>P.promote(s,p,t+100*D));assert.equal(p.rankHistory.length,10);
});
test('Lehrgang fehlend verhindert Beförderung auch nach Wartezeit, Verspätung verschiebt nächste Frist',()=>{
 const s=setup(),p=fresh(s),start=p.rankSince;
 assert.deepEqual(P.promotionStatus(s,p,start+3*D).missing,['TM']);assert.throws(()=>P.promote(s,p,start+3*D));
 p.q.push('TM');P.promote(s,p,start+3*D);assert.equal(p.rank,'FM');assert.equal(P.promotionStatus(s,p,start+7*D).eligible,false);
 assert.equal(P.promotionStatus(s,p,start+8*D).eligible,true);
});
test('Offline-Zeit und Postfach: Beförderung genau einmal gemeldet, manuell durchgeführt, keine automatische Beförderung',()=>{
 const s=setup(),p=fresh(s,['TM']),due=p.rankSince+2*D;step(s,due-1);assert.equal(s.mail.filter(m=>m.kind==='promotion'&&m.ref===p.id).length,0);
 step(s,due+M());assert.equal(p.rank,'FA');assert.equal(s.mail.filter(m=>m.kind==='promotion'&&m.ref===p.id).length,1);let m=s.mail.find(m=>m.kind==='promotion'&&m.ref===p.id);assert.equal(m.targetRank,'FM');assert.equal(m.read,false);
 const t=E.migrateGame(JSON.parse(JSON.stringify(s)));step(t,due+M()+1);assert.equal(t.mail.filter(m=>m.kind==='promotion'&&m.ref===p.id).length,1);let member=t.people.find(x=>x.id===p.id);P.promote(t,member,E.time(t));assert.equal(member.rank,'FM');assert.equal(t.mail.find(m=>m.kind==='promotion'&&m.ref===p.id).state,'promoted');
});
const M=()=>60000;
test('Altspielstand und neue Wachen bekommen passende Dienstgrade, keine Rangänderung beim nächsten Laden',()=>{
 const s=setup(),p=s.people[0];p.q=['TM','TF','GF'];p.experience=25;delete p.rank;delete p.rankSince;delete p.serviceSince;delete p.rankHistory;delete s.functions;
 E.migrateGame(s);assert.equal(p.rank,'OLM');assert.ok(p.serviceSince<=E.time(s)-53*D);const since=p.rankSince;E.migrateGame(s);assert.equal(p.rankSince,since);assert.equal(s.functions.length,0);
 const st=E.buildStation(s,'Nord','local',s.pos);assert.equal(E.members(s,st.id).length,9);assert.ok(E.members(s,st.id).every(p=>p.rank!=='FA'));
});
test('Funktionen: qualifikationsgebunden, eindeutige Stelle je Wache, Stellvertreter separat, Mehrfachrollen möglich',()=>{
 const s=setup(),st=s.stations[0],a=s.people[0],b=s.people[3],c=s.people[1];
 a.q.push('ZF','GW','A_TM');b.q.push('ZF','A_SF');c.q=c.q.filter(q=>q!=='GF');
 assert.throws(()=>P.assignRole(s,c,'stationLead',st.id));
 P.assignRole(s,a,'stationLead',st.id);P.assignRole(s,a,'cityLead');P.assignRole(s,a,'equipment',st.id);
 assert.throws(()=>P.assignRole(s,a,'stationDeputy',st.id));assert.throws(()=>P.assignRole(s,a,'cityDeputy'));
 P.assignRole(s,b,'stationDeputy',st.id);assert.equal(P.memberRoles(s,a).length,3);
 assert.ok(Math.abs(P.organizationFactor(s,st.id)-.855)<1e-10);
 P.assignRole(s,a,'districtTrainer');P.assignRole(s,b,'districtTrainer');assert.equal(P.roleAssignments(s,'districtTrainer').length,2);
 // Substitute takes over benefit when main position vacant.
 P.removeRole(s,'stationLead',st.id,a.id);assert.ok(Math.abs(P.organizationFactor(s,st.id)-.855)<1e-10);
 assert.throws(()=>P.assignRole(s,b,'stationLead',st.id));P.removeRole(s,'stationDeputy',st.id,b.id);P.assignRole(s,b,'stationLead',st.id);
 const st2=E.buildStation(s,'Nebenwache','local',s.pos);assert.throws(()=>P.assignRole(s,a,'stationLead',st2.id));assert.equal(P.organizationFactor(s,st2.id),.95);
 const t=E.migrateGame(JSON.parse(JSON.stringify(s)));assert.equal(P.roleAssignments(t,'stationLead',st.id)[0].person,b.id);assert.equal(P.roleAssignments(t,'districtTrainer').length,2);
});
test('Gerätewart und Atemschutzgerätewart verkürzen bestehende Wartungs- und Aufbereitungsvorgänge',()=>{
 const s=setup(),st=s.stations[0],p=s.people[0],v=s.vehicles[0],at=E.time(s);
 assert.equal(P.maintenanceDuration(s,st.id),4*H);assert.equal(P.materialDuration(s,st.id,{pa:2}),2*H);
 p.q.push('GW','AGW','JW');P.assignRole(s,p,'equipment',st.id);P.assignRole(s,p,'breathingEquipment',st.id);P.assignRole(s,p,'youth',st.id);
 E.startMaintenance(s,v,at);assert.equal(v.until,at+3*H);assert.equal(v.status,'maintenance');
 st.dirty={pa:2};E.startMaterialCleaning(s,st,at);assert.equal(st.cleanEnd,at+1.5*H);assert.equal(P.youthInterval(s,st.id),5*D);
 step(s,at+3*H);assert.equal(v.status,'ready');assert.deepEqual(st.dirty,{});
 P.removeRole(s,'equipment',st.id,p.id);assert.equal(P.maintenanceDuration(s,st.id),4*H);
});
test('Ausbilder und Ausbildungsbeauftragter verbessern interne Lehrgänge, Landeslehrgänge unverändert',()=>{
 const s=setup(),st=s.stations[0],trainer=s.people[0],coordinator=s.people[3],p=s.people[1];p.q=[];
 trainer.q.push('A_TM');P.assignRole(s,trainer,'districtTrainer');P.assignRole(s,coordinator,'training',st.id);
 const quote=E.trainingQuote(s,p,'TM');assert.equal(quote.instructor.id,trainer.id);assert.equal(quote.price,75);assert.equal(quote.duration,1.8*D);
 const at=E.time(s);E.train(s,p,'TM');const tr=s.training.find(t=>t.p===p.id);assert.ok(Math.abs(tr.end-at-1.8*D)<1000);
 assert.equal(P.trainingDuration(s,p,courses.find(c=>c.id==='GF'),trainer),3*D);
 assert.equal(courses.find(c=>c.id==='GW').days,2);assert.equal(courses.find(c=>c.id==='AGW').req[0],'AGT');
});
test('Wehrleitungsfunktionen verkürzen die tatsächliche Zulaufzeit einer alarmierten Mannschaft',()=>{
 const s=setup();s.people.forEach(p=>{p.home=[s.pos[0]+.01,s.pos[1]];p.work=[...p.home]});
 const t=E.migrateGame(JSON.parse(JSON.stringify(s)));let lead=t.people[0];lead.q.push('ZF');P.assignRole(t,lead,'cityLead');P.assignRole(t,lead,'stationLead',t.stations[0].id);
 const c1=E.createCall(s,'b1',{outcome:'confirmed'}),c2=E.createCall(t,'b1',{outcome:'confirmed'}),v1=s.vehicles[0],v2=t.vehicles[0];
 const a1=E.time(s);E.dispatch(s,c1,v1);const a2=E.time(t);E.dispatch(t,c2,v2);
 assert.ok(v1.until-a1>v2.until-a2+1000);assert.ok(Math.abs((v2.until-a2)/(v1.until-a1)-.855)<.005);
});
