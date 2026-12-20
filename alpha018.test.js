import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from './engine.js';
import {D} from './data.js';

test('Ein regulärer Aufnahmeantrag je 24 Stunden, auch bei deaktiviertem Alarmbetrieb',()=>{
 const s=E.createGame(),due=s.nextApplicant;s.active=false;
 E.tick(s,due-1,false);assert.equal(s.applications.length,0);
 E.tick(s,due,false);assert.equal(s.applications.length,1);
 const first=s.mail.find(m=>m.kind==='application');assert.equal(first.at,due);assert.equal(first.read,false);
 assert.equal(s.nextApplicant,due+D);
 E.tick(s,due+D-1,false);assert.equal(s.applications.length,1);
 E.tick(s,due+D,false);assert.equal(s.applications.length,2);
 assert.equal(s.calls.length,0);
});
test('Nach Offline-Zeit werden alle fälligen Tagesanträge einmalig nachgeholt',()=>{
 const s=E.createGame(),due=s.nextApplicant;s.active=false;
 E.tick(s,due+4*D,false);assert.equal(s.applications.length,5);
 assert.equal(s.nextApplicant,due+5*D);
 const mail=s.mail.filter(m=>m.kind==='application');assert.equal(mail.length,5);assert.equal(new Set(mail.map(m=>m.ref)).size,5);assert.deepEqual(mail.map(m=>m.at),[due+4*D,due+3*D,due+2*D,due+D,due]);
 const t=E.migrateGame(JSON.parse(JSON.stringify(s)));E.tick(t,due+4*D,false);assert.equal(t.applications.length,5);assert.equal(t.mail.filter(m=>m.kind==='application').length,5);
});
test('Altspielstand mit langer Wartezeit erhält gekürzte Frist; ältere Anträge bleiben',()=>{
 const s=E.createGame(),at=E.time(s);s.active=false;
 E.addApplicant(s,E.person(s.stations[0],false),at-D/2);
 delete s.applicantDaily;s.nextApplicant=at+3*D;
 E.migrateGame(s);assert.equal(s.nextApplicant,at+D/2);
 E.tick(s,at+D/2,false);assert.equal(s.applications.length,2);
 const due=s.nextApplicant;E.migrateGame(s);assert.equal(s.nextApplicant,due);
});
