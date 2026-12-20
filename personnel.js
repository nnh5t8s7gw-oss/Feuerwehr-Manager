import {D,H} from './data.js?v=0.1.10.2';
import {mail} from './economy.js?v=0.1.10.2';

// Compressed, deliberately fictional career progression: minimum time in the previous rank.
export const ranks=[
 {id:'FA',name:'Feuerwehranwärter',days:0,req:[]},
 {id:'FM',name:'Feuerwehrmann',days:2,req:['TM']},
 {id:'OFM',name:'Oberfeuerwehrmann',days:5,req:['TM']},
 {id:'HFM',name:'Hauptfeuerwehrmann',days:14,req:['TF']},
 {id:'LM',name:'Löschmeister',days:14,req:['GF']},
 {id:'OLM',name:'Oberlöschmeister',days:18,req:['GF']},
 {id:'HLM',name:'Hauptlöschmeister',days:30,req:['GF']},
 {id:'BM',name:'Brandmeister',days:30,req:['ZF']},
 {id:'OBM',name:'Oberbrandmeister',days:60,req:['ZF']},
 {id:'HBM',name:'Hauptbrandmeister',days:60,req:['VF']}
].map((r,i,all)=>({...r,total:all.slice(0,i+1).reduce((n,x)=>n+x.days,0)}));
export const rankById=id=>ranks.find(r=>r.id===id)||ranks[0];
export const rankName=p=>rankById(p.rank).name;
const now=s=>Date.now()+s.offset;
const qualified=(p,req)=>(req||[]).every(k=>(p.q||[]).includes(k));
const note=(s,at,msg)=>{s.log.unshift({at,msg});s.log=s.log.slice(0,100);};
function veteranRank(p){
 const q=p.q||[],xp=Number(p.experience)||0;
 if(q.includes('VF'))return 'HBM';
 if(q.includes('ZF'))return xp>=50?'OBM':'BM';
 if(q.includes('GF'))return xp>=40?'HLM':xp>=20?'OLM':'LM';
 if(q.includes('TF'))return 'HFM';
 if(q.includes('TM'))return xp>=5?'OFM':'FM';
 return 'FA';
}
export function initMember(p,at,experienced=false){
 if(ranks.some(r=>r.id===p.rank)&&Number.isFinite(p.rankSince)&&Number.isFinite(p.serviceSince))return p;
 p.rank=experienced?veteranRank(p):'FA';
 p.rankSince=at;
 // Preserve real in-game membership timestamp; simulated prior service is counted for experienced members.
 p.serviceSince=experienced?Math.min(Number.isFinite(p.joined)?p.joined:at,at-rankById(p.rank).total*D):at;
 p.rankHistory=[{rank:p.rank,at,initial:true}];
 return p;
}
export function initPersonnel(s,at=now(s)){
 s.functions??=[];
 for(const p of s.people)if(!p.rank||!Number.isFinite(p.rankSince)||!Number.isFinite(p.serviceSince))initMember(p,at,true);
 return s;
}
export function promotionStatus(s,p,at=now(s)){
 const current=rankById(p.rank),next=ranks[ranks.indexOf(current)+1]||null;
 const serviceDays=Math.max(0,Math.floor((at-(p.serviceSince??p.joined??at))/D));
 if(!next)return {current,next,serviceDays,eligible:false,missing:[],due:null,remaining:0,progress:1};
 const from=p.rankSince??at,due=from+next.days*D,missing=next.req.filter(q=>!(p.q||[]).includes(q)),remaining=Math.max(0,due-at);
 return {current,next,serviceDays,due,remaining,missing,progress:Math.max(0,Math.min(1,(at-from)/(next.days*D))),eligible:!remaining&&!missing.length&&!(p.until>at)&&s.people.includes(p)};
}
function notifyPromotion(s,p,status,at){
 let existing=s.mail?.find(m=>m.kind==='promotion'&&m.ref===p.id&&m.targetRank===status.next.id&&m.state==='open');
 if(existing)return existing;
 return mail(s,'promotion','Beförderung möglich: '+p.name,p.name+' erfüllt die Voraussetzungen zur Beförderung vom Dienstgrad '+status.current.name+' zum Dienstgrad '+status.next.name+'.',{ref:p.id,fromRank:status.current.id,targetRank:status.next.id},at);
}
export function tickPersonnel(s,at=now(s)){
 initPersonnel(s,at);
 for(const p of s.people){
  const status=promotionStatus(s,p,at);
  if(status.eligible)notifyPromotion(s,p,status,at);
 }
}
export function promote(s,p,at=now(s)){
 if(!s.people.includes(p))throw Error('Mitglied nicht gefunden.');
 const status=promotionStatus(s,p,at);
 if(!status.next)throw Error('Höchster Dienstgrad bereits erreicht.');
 if(!status.eligible)throw Error('Wartezeit oder erforderliche Lehrgänge noch nicht erfüllt.');
 const m=notifyPromotion(s,p,status,at);
 p.rank=status.next.id;p.rankSince=at;(p.rankHistory??=[]).push({rank:p.rank,at,initial:false});m.state='promoted';m.read=true;m.actedAt=at;
 note(s,at,p.name+' zum Dienstgrad '+status.next.name+' befördert.');
 return p;
}
export const roles=[
 {id:'cityLead',name:'Stadtwehrleiter',scope:'city',req:['ZF'],pair:'cityDeputy',benefit:'5 % kürzere Personalzulaufzeit in allen Wachen.'},
 {id:'cityDeputy',name:'Stellvertretender Stadtwehrleiter',scope:'city',req:['ZF'],pair:'cityLead',benefit:'Übernimmt den Organisationsbonus ohne Stadtwehrleiter.'},
 {id:'stationLead',name:'Ortswehrleiter',scope:'station',req:['GF'],pair:'stationDeputy',benefit:'10 % kürzere Personalzulaufzeit an der eigenen Wache.'},
 {id:'stationDeputy',name:'Stellvertretender Ortswehrleiter',scope:'station',req:['GF'],pair:'stationLead',benefit:'Übernimmt den Organisationsbonus ohne Ortswehrleiter.'},
 {id:'equipment',name:'Gerätewart',scope:'station',req:['GW'],benefit:'Fahrzeugwartung dauert 3 statt 4 Stunden.'},
 {id:'breathingEquipment',name:'Atemschutzgerätewart',scope:'station',req:['AGW'],benefit:'Aufbereitung mit Atemschutzmaterial dauert 90 statt 120 Minuten.'},
 {id:'youth',name:'Jugendfeuerwehrwart',scope:'station',req:['JW'],benefit:'Zusätzlicher Jugendbewerber alle 5 statt 7 Tage, sofern die Jugendfeuerwehr aktiv ist.'},
 {id:'training',name:'Ausbildungsbeauftragter',scope:'station',req:['GF'],benefit:'Interne Lehrgangsdauer für Mitglieder der Wache um 10 % verkürzt.'},
 {id:'districtTrainer',name:'Kreisausbilder',scope:'city',multi:true,req:['A_*'],benefit:'Vorrang bei passenden internen Lehrgängen; als eingesetzter Ausbilder 10 % kürzere Lehrgangsdauer.'}
];
export const roleById=k=>roles.find(r=>r.id===k);
const scopeId=(role,stationId)=>role.scope==='city'?null:stationId;
const hasQualification=(p,role)=>role.id==='districtTrainer'?(p.q||[]).some(q=>q.startsWith('A_')):qualified(p,role.req);
export function roleAssignments(s,key,stationId=null){
 const role=roleById(key);if(!role)return [];
 const scope=scopeId(role,stationId);
 return (s.functions||[]).filter(f=>f.role===key&&f.station===scope&&s.people.some(p=>p.id===f.person&&hasQualification(p,role)&&(role.scope==='city'||p.station===scope)));
}
export function hasRole(s,key,stationId=null){return roleAssignments(s,key,stationId).length>0}
export function memberRoles(s,p){return roles.filter(r=>roleAssignments(s,r.id,p.station).some(f=>f.person===p.id))}
export function eligibleRole(s,p,key,stationId=null,at=now(s)){
 const role=roleById(key);if(!role||!s.people.includes(p)||p.until>at||!hasQualification(p,role))return false;
 if(!s.stations.some(st=>st.id===p.station&&st.type!=='ftz'))return false;
 if(role.scope==='station'&&(p.station!==stationId||!s.stations.some(st=>st.id===stationId&&st.type!=='ftz')))return false;
 if(role.pair&&roleAssignments(s,role.pair,stationId).some(f=>f.person===p.id))return false;
 return true;
}
export function assignRole(s,p,key,stationId=null,at=now(s)){
 const role=roleById(key);if(!eligibleRole(s,p,key,stationId,at))throw Error('Mitglied erfüllt die Voraussetzungen der Funktion nicht.');
 const scope=scopeId(role,stationId);s.functions??=[];
 const incumbent=roleAssignments(s,key,stationId).find(f=>f.person===p.id);
 if(incumbent)return incumbent;
 if(!role.multi)s.functions=s.functions.filter(f=>f.role!==key||f.station!==scope);
 const record={role:key,station:scope,person:p.id,since:at};s.functions.push(record);
 note(s,at,p.name+' als '+role.name+' eingesetzt.');return record;
}
export function removeRole(s,key,stationId,personId,at=now(s)){
 const role=roleById(key);if(!role)throw Error('Unbekannte Funktion.');
 const scope=scopeId(role,stationId),f=(s.functions||[]).find(x=>x.role===key&&x.station===scope&&x.person===personId);
 if(!f)throw Error('Funktion bereits unbesetzt.');
 s.functions=s.functions.filter(x=>x!==f);const p=s.people.find(p=>p.id===personId);
 note(s,at,(p?.name||'Mitglied')+' von Funktion '+role.name+' entbunden.');
}
export function organizationFactor(s,stationId){
 const city=hasRole(s,'cityLead')||hasRole(s,'cityDeputy'),local=hasRole(s,'stationLead',stationId)||hasRole(s,'stationDeputy',stationId);
 return (city ? .95 : 1)*(local ? .9 : 1);
}
export const maintenanceDuration=(s,stationId)=>hasRole(s,'equipment',stationId)?3*H:4*H;
export const materialDuration=(s,stationId,dirty)=>dirty?.pa>0&&(hasRole(s,'breathingEquipment',stationId)||s.stations.some(st=>st.type==='main'&&hasRole(s,'breathingEquipment',st.id)))?1.5*H:2*H;
export const youthInterval=(s,stationId)=>(hasRole(s,'youth',stationId)?5:7)*D;
export const isAppointedTrainer=(s,p)=>!!p&&roleAssignments(s,'districtTrainer').some(f=>f.person===p.id);
export const trainingDuration=(s,p,course,instructor)=>course.days*D*(course.place!=='land'&&(hasRole(s,'training',p.station)||isAppointedTrainer(s,instructor)) ? .9 : 1);
