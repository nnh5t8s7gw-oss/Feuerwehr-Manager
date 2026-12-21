import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from './engine.js';
import * as F from './economy.js';
import {D,H,vehicles,rooms,incidents,courses} from './data.js';
import {chooseScene,radioMessages} from './radio.js';
test('Übernahme und Neugründung haben vereinbarte Startbudgets und Neugründung hat 9 qualifizierte Kräfte',()=>{
 const s=E.createGame(),n=E.createGame('Test',s.pos,'new');
 assert.equal(s.money,100000);assert.equal(n.money,200000);assert.equal(n.people.length,9);assert.equal(n.vehicles.length,0);
 assert.equal(n.finance.startBalance,200000);assert.ok(n.people.every(p=>E.available(n,p)&&p.q.includes('TM')));
 assert.equal(n.people.filter(p=>p.q.includes('MA')&&p.license==='C').length,3);assert.ok(n.people.some(p=>p.q.includes('GF')));
});
test('Wachenneubau 50.000 mit 9 Kräften, Grundräumen und Buchung, FTZ 500 ohne Einsatzpersonal',()=>{
 const s=E.createGame('Test',undefined,'new'),before=s.people.length,st=E.buildStation(s,'Ortswehr','local',s.pos);
 assert.equal(s.money,150000);assert.equal(s.people.length,before+9);assert.equal(E.capacity(st,'halle'),1);assert.equal(E.capacity(st,'spind'),10);
 assert.ok(E.members(s,st.id).every(p=>E.available(s,p)));assert.equal(E.fleet(s,st.id).length,0);assert.equal(s.finance.entries[0].amount,-50000);
 const ftz=E.buildStation(s,'FTZ','ftz',s.pos);assert.equal(s.money,149500);assert.equal(s.finance.entries[0].amount,-500);assert.equal(E.members(s,ftz.id).length,0);s.money=100;
 const count=s.stations.length;assert.throws(()=>E.buildStation(s,'Keine Mittel','local',s.pos));assert.equal(s.stations.length,count);
});
test('Tageshaushalt online und offline, keine Doppelbuchung auch nach Laden, keine rückwirkende Änderung am Altguthaben',()=>{
 const s=E.createGame();s.active=false;const at=s.finance.nextDay,b=F.dailyBudget(s,at);
 s.finance.nextGrant=at+100*D;s.finance.nextDonation=at+100*D;s.nextApplicant=at+100*D;
 E.tick(s,at-1);assert.equal(s.money,100000);
 E.tick(s,at+2*D);assert.equal(s.money,100000+(b.income-b.costs)*3);assert.equal(s.finance.entries.length,6);
 const t=E.migrateGame(JSON.parse(JSON.stringify(s)));E.tick(t,at+2*D);assert.equal(t.money,s.money);assert.equal(t.finance.entries.length,6);
 const old=E.createGame();delete old.finance;delete old.mail;old.money=178342;E.migrateGame(old);assert.equal(old.money,178342);assert.equal(old.finance.startBalance,178342);assert.equal(old.finance.entries.length,0);
});
test('Aufnahme und Ablehnung im Postfach, Lesestand und Antragsstatus bleiben erhalten',()=>{
 const s=E.createGame(),st=s.stations[0],p=E.addApplicant(s,E.person(st,false)),n=F.unreadMail(s),m=s.mail.find(m=>m.ref===p.id);
 assert.equal(m.kind,'application');E.accept(s,p,st);assert.equal(F.unreadMail(s),n-1);assert.equal(m.state,'approved');assert.throws(()=>E.accept(s,p,st));
 const a=E.addApplicant(s,E.person(st,true));E.reject(s,a);assert.equal(s.mail.find(m=>m.ref===a.id).state,'declined');assert.equal(s.applications.length,0);
 const t=E.migrateGame(JSON.parse(JSON.stringify(s)));assert.equal(t.mail.filter(m=>m.ref===p.id).length,1);assert.equal(t.money,s.money);
});
test('Fördermittel beantragen, exakt einmal passende Beschaffung, Ablauf und Ablehnung',()=>{
 const s=E.createGame('Test',undefined,'new'),at=E.time(s),m=F.mail(s,'grant','Testförderung','Test',{category:'vehicle',amount:15000,expires:at+7*D});
 assert.equal(F.grantAmount(s,'vehicle',65000),0);F.decideGrant(s,m,true);assert.equal(F.grantAmount(s,'vehicle',65000),15000);
 E.addRoom(s,s.stations[0],'halle',5,4);assert.equal(m.state,'accepted');
 let before=s.money;E.buyVehicle(s,s.stations[0],'hlf',true);assert.equal(s.money,before-50000);assert.equal(m.state,'paid');assert.equal(F.grantAmount(s,'vehicle',65000),0);
 before=s.money;E.buyVehicle(s,s.stations[0],'mtw',true);assert.equal(s.money,before-10000);
 assert.equal(s.finance.entries.filter(e=>e.category==='Fördermittel').length,1);
 let expired=F.mail(s,'grant','Kurz','Test',{category:'room',amount:5000,expires:at+100});F.tickEconomy(s,at+101);assert.equal(expired.state,'expired');assert.throws(()=>F.decideGrant(s,expired,true,at+101));
 let declined=F.mail(s,'grant','Nein','Test',{category:'room',amount:5000,expires:at+D});F.decideGrant(s,declined,false);assert.equal(declined.state,'declined');
});
test('Fahrzeugpreise, Grundbeladung, Gebrauchtmarkt und Verkauf',()=>{
 const s=E.createGame(),st=s.stations[0],v=E.buyVehicle(s,st,'lf',true,true);
 assert.equal(vehicles.find(v=>v.id==='lf').price,40000);assert.equal(s.money,74000);assert.ok(v.condition>=55&&v.condition<=75);assert.ok(v.load.c>0);assert.throws(()=>E.sellVehicle(s,v));
 E.tick(s,v.until);assert.equal(v.status,'ready');let before=s.money,n=F.salePrice(v);s.aao.b1.push(v.id);E.sellVehicle(s,v);assert.equal(s.money,before+n);assert.ok(!s.aao.b1.includes(v.id));assert.ok(!s.vehicles.includes(v));
});
test('Vollständiges Preisverzeichnis und Ausbildungskosten',()=>{
 const v=Object.fromEntries(vehicles.map(d=>[d.id,d.price]));assert.deepEqual([v.kdow,v.mtw,v.elw,v.tsf0,v.tsf,v.lf,v.lf20,v.hlf10,v.hlf,v.tlf3000,v.tlf,v.dl,v.rw,v.gwl,v.wlf],[7500,10000,15000,20000,30000,40000,55000,50000,65000,45000,55000,90000,70000,35000,50000]);assert.equal(rooms.find(r=>r.id==='lagerGross').price,12500);
 assert.deepEqual(['TM','TF','SF','AGT','MA','TH','GF','ZF','VF'].map(k=>F.coursePrice(courses.find(c=>c.id===k))),[150,250,100,300,350,300,500,750,1000]);
});
test('Einsatzvergütung für jeden existierenden Einsatztyp, keine doppelte Auszahlung, dynamische Lagen',()=>{
 assert.ok(incidents.every(d=>F.rewardFor(d)>0));
 const s=E.createGame(),c=E.createCall(s,'b1'),before=s.money;c.plan.factor=1;c.phase='working';E.finish(s,c,E.time(s));E.finish(s,c,E.time(s));assert.equal(s.money,before+650);assert.equal(c.report.reward,650);assert.equal(s.finance.entries.filter(e=>e.category==='Einsatzvergütung').length,1);
 assert.notEqual(chooseScene('b1','road',()=>0),chooseScene('b1','road',()=>.5));assert.match(chooseScene('b1','road',()=>.3),/Mülltonne/);
 assert.equal(c.scene,JSON.parse(JSON.stringify(c)).scene);
});
test('Fünf Minuten Nachbereitung, fehlendes Material führt bis zur Auffüllung zu bedingter Bereitschaft',()=>{
 const s=E.createGame(),v=s.vehicles[0],st=s.stations[0],at=E.time(s);
 v.status='returning';v.until=at;v.dirty={c:2};st.stock.c=0;E.tick(s,at);
 assert.equal(v.status,'cleaning');assert.equal(v.until,at+5*60000);assert.equal(v.pending.c,2);
 E.tick(s,at+5*60000);assert.equal(v.status,'limited');st.stock.c=2;E.restore(s,v,at+5*60000);E.tick(s,at+10*60000);assert.equal(v.status,'ready');assert.equal(v.pending.c,0);
});
test('Veranstaltung: Kosten, Erlös nach 6h, einmalig; Spende; Postfach',()=>{
 const s=E.createGame(),at=E.time(s),before=s.money;F.organizeEvent(s,at);assert.equal(s.money,before-500);assert.throws(()=>F.organizeEvent(s,at));F.tickEconomy(s,at+6*H);assert.equal(s.money,before+2000);F.tickEconomy(s,at+6*H);assert.equal(s.money,before+2000);s.finance.nextDonation=at+6*H;F.tickEconomy(s,at+6*H);assert.ok(s.money>before+2000);assert.ok(s.mail.some(m=>m.title==='Spende eingegangen'));
});
