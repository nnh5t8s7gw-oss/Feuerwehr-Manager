import * as L from './logistics.js?v=0.1.18';
import {variantFor} from './vehicle-catalog.js?v=0.1.18';
import * as P from './personnel.js?v=0.1.18';
import {makePlan,legacyPlan,effectiveIncident,planningIncident,incidentKeyword,incidentName,upgradeKeyword,outcomeScene} from './dynamics.js?v=0.1.18';
import * as F from './economy.js?v=0.1.18';
import {chooseLocation,canLocate} from './locations.js?v=0.1.18';
import {travelMs,tripProgress,fallbackRoute,prefixRoute,km} from './routing.js?v=0.1.18';
import {radioEvent,arrivalText,closingText,markRead,chooseScene} from './radio.js?v=0.1.18';
import {H,D,VEHICLE_DELIVERY_MS,rooms,items,vehicles,courses,incidents,jobs,first,last,locs} from './data.js?v=0.1.18';
export const id=()=>Math.random().toString(36).slice(2,10);
export const pick=a=>a[Math.floor(Math.random()*a.length)];
export const lookup=(a,k)=>a.find(x=>x.id===k);
export const sum=o=>Object.values(o||{}).reduce((a,b)=>a+b,0);
export const time=s=>Date.now()+s.offset;
export const station=(s,k)=>s.stations.find(x=>x.id===k);
export const vdef=v=>v?lookup(vehicles,v.type):undefined;
export const capacity=(st,r)=>st.rooms.filter(x=>x.type===r||r==='lager'&&x.type==='lagerGross').reduce((n,x)=>n+(lookup(rooms,x.type)?.cap||1),0);
export const members=(s,k)=>s.people.filter(p=>p.station===k);
export const fleet=(s,k)=>s.vehicles.filter(v=>v.station===k);
export const orderedRooms=st=>st.rooms.slice().sort((a,b)=>{const order=['halle','spind','schule','hof','lager','lagerGross','kleider','funk','buero','werkstatt','schlauch','as','wasch','sozial','jugend'];return order.indexOf(a.type)-order.indexOf(b.type)||a.y-b.y||a.x-b.x});
export const garageRooms=st=>st.rooms.filter(r=>r.type==='halle').slice().sort((a,b)=>a.y-b.y||a.x-b.x||a.id.localeCompare(b.id));
export function syncGarageSlots(s){
 for(const st of s.stations){
  const slots=garageRooms(st),vehicles=fleet(s,st.id),used=new Set();
  for(const v of vehicles){
   if(slots.some(r=>r.id===v.garageId)&&!used.has(v.garageId))used.add(v.garageId);
   else delete v.garageId;
  }
  for(const v of vehicles)if(!v.garageId){
   const slot=slots.find(r=>!used.has(r.id));
   if(slot){v.garageId=slot.id;used.add(slot.id);}
  }
 }
 return s;
}
export const garageVehicle=(s,st,room)=>fleet(s,st.id).find(v=>v.garageId===room.id)||null;
export const vehicleAtGarage=v=>!!v&&['ready','limited','assembling','post','cleaning','maintenance'].includes(v.status);

export const distance=(a,b)=>111*Math.hypot(a[0]-b[0],(a[1]-b[1])*Math.cos(a[0]*Math.PI/180));
export const cost=(s,n,category='Sonstiges',label='Ausgabe')=>F.book(s,-n,category,label);
export function log(s,msg){s.log.unshift({at:time(s),msg});s.log=s.log.slice(0,100)}
export function person(st,qualified=false,i=0){
 let j=pick(jobs), q=qualified?['TM','SF',...(i%3===0?['TF','GF']:[]),...(i%3===1?['MA']:[]),...(i%2===0?['AGT']:[]),...(i%5===0?['TH']:[])]:[];
 return {id:id(),name:pick(first)+' '+pick(last),age:20+Math.floor(Math.random()*40),job:j[0],start:j[1],end:j[2],release:j[3],license:i%3===1?'C':'B',q,station:st.id,home:[st.pos[0]+(Math.random()-.5)*.025,st.pos[1]+(Math.random()-.5)*.025],work:[st.pos[0]+(Math.random()-.5)*.12,st.pos[1]+(Math.random()-.5)*.12],experience:qualified?Math.floor(Math.random()*50):0,until:0,injured:0,vacation:0,busy:null,joined:Date.now(),bio:'Möchte sich ehrenamtlich engagieren. '+(qualified?'Bringt praktische Feuerwehrerfahrung mit.':'Interessiert sich für die Arbeit der Feuerwehr.')};
}
export const STATION_NAMES={local:'Ortsfeuerwehr',main:'Hauptwehr',ftz:'Feuerwehrtechnische Zentrale'};
export const defaultStationName=type=>STATION_NAMES[type]||'Einrichtung';
export const fireStations=s=>s.stations.filter(st=>st.type!=='ftz');
export const facilityLabel=st=>st.type==='ftz'&&!/\bFTZ\b|Feuerwehrtechnische Zentrale/i.test(st.name)?st.name+' (FTZ)':st.name;
export const ftzRoomTypes=new Set(['schule','hof','lager','lagerGross','buero','kleider','as','schlauch','werkstatt','wasch','halle']);
export function roomAllowed(st,type){const r=lookup(rooms,type);return !!r&&(st.type==='ftz'?ftzRoomTypes.has(type):!r.main||st.type!=='local');}
export function roomName(st,type){return st.type==='ftz'&&type==='halle'?'Gerätehalle':lookup(rooms,type)?.name||type;}
const normalizedName=(type,name)=>type==='ftz'&&/^Ortsfeuerwehr(?:$|\s)/i.test(name)?name.replace(/^Ortsfeuerwehr/i,STATION_NAMES.ftz):name;
export function newStation(s,name,type,pos){if((type==='ftz'||type==='main')&&s.stations.some(x=>x.type===type))throw Error('Dieser Gebäudetyp ist bereits vorhanden.');let st={id:id(),name:normalizedName(type,name),type,pos:[...pos],rooms:[],stock:{},dirty:{},youth:false,nextYouth:0};s.stations.push(st);return st}
export function renameStation(s,st,name){name=String(name??'').trim();if(!name||name.length>80)throw Error('Bitte einen Wachennamen mit 1–80 Zeichen eingeben.');if(!s.stations.includes(st))throw Error('Wache nicht gefunden.');st.name=normalizedName(st.type,name);return st}
export function migrateGame(s){
 let fresh=!s.finance; F.initEconomy(s);for(let c of s.calls){if(c.readCount==null)markRead(c);if(fresh&&c.phase==='done'&&c.report)c.report.reward??=0;if(!c.scene&&c.phase==='alarm')c.scene=chooseScene(c.type,c.kind);if(!c.plan&&c.phase!=='done'){c.plan=legacyPlan();if(c.phase==='working'){c.actual='confirmed';c.workBaseAt=c.workBaseAt||c.at;if(c.nextSupport){c.supportState='enroute';c.supportAt=c.nextSupport;c.nextSupport=0;}}}}
 if(fresh){for(let v of s.vehicles){if(v.status==='post')restore(s,v);if(v.status==='cleaning')v.until=Math.min(v.until,time(s)+5*60000);}F.mail(s,'info','Update Alpha 0.1.7','Das bestehende Guthaben bleibt erhalten. Ab jetzt werden Buchungen erfasst; tägliche Zuschüsse und Kosten beginnen nach 24 Stunden.');}
 // Adopt the 24-hour schedule once, retaining earlier scheduled arrivals.
 if(!s.applicantDaily||!Number.isFinite(s.nextApplicant)){
  const at=time(s), lastMail=(s.mail||[]).filter(m=>m.kind==='application'&&Number.isFinite(m.at)).reduce((latest,m)=>Math.max(latest,m.at),-Infinity);
  const anchor=Number.isFinite(lastMail)?lastMail:Number.isFinite(s.lastTick)?s.lastTick:at;
  s.nextApplicant=Math.min(Number.isFinite(s.nextApplicant)?s.nextApplicant:Infinity,anchor+D,at+D);
  s.applicantDaily=true;
 }
 // The FTZ is a separate facility; remove incompatible rooms from earlier saves.
 for(const st of s.stations.filter(st=>st.type==='ftz')){
  const name=normalizedName(st.type,st.name),removed=st.rooms.filter(r=>!roomAllowed(st,r.type));
  const changed=name!==st.name||removed.length||st.youth||st.nextYouth||st.lastDrill;
  st.name=name;st.youth=false;st.nextYouth=0;delete st.lastDrill;
  if(removed.length){
   st.rooms=st.rooms.filter(r=>roomAllowed(st,r.type));
   const refund=removed.reduce((n,r)=>n+(lookup(rooms,r.type)?.price||0),0);
   F.book(s,refund,'Gebäude',st.name+' · Rückerstattung unpassender Räume');
  }
  if(changed)F.mail(s,'info','FTZ korrigiert',st.name+' wird als Ausbildungs- und Logistikeinrichtung geführt.'+(removed.length?' Nicht benötigte Räume wurden entfernt und ihre Baukosten erstattet.':''));
 }
 for(const t of s.training)if(!Object.hasOwn(t,'facility'))t.facility=courseFacility(s,lookup(courses,t.k),s.people.find(p=>p.id===t.p))?.id||null;
 P.initPersonnel(s);
 // Older saves have already entered normal play. No extra start alarm on each reload.
 s.initialAlarmPending??=false;
 initIncidentPace(s);
 for(const v of s.vehicles){v.variant??='standard';v.source??='legacy';v.chassis??=variantFor(vdef(v),v.variant)?.chassis;v.boughtPrice??=vdef(v)?.price||0;}
 initLogistics(s);syncGarageSlots(s);
 return s;
}
export function equipStation(s,st){
 st.rooms=['halle','spind','lager','kleider','buero'].map((type,i)=>({id:id(),type,x:i,y:0}));
 st.stock={psa:1,b:8,c:8,pa:4,rohr:2,verteiler:1,kegel:4,binder:3,trage:1};
 for(let i=0;i<9;i++){let p=person(st,true,i);p.home=[st.pos[0]+(Math.random()-.5)*.004,st.pos[1]+(Math.random()-.5)*.004];p.work=[...p.home];p.release=true;p.joined=time(s);P.initMember(p,p.joined,true);s.people.push(p);}
}
export function buildStation(s,name,type,pos){
 if(!Object.hasOwn(F.STATION_PRICES,type))throw Error('Unbekannter Gebäudetyp.');
 name=normalizedName(type,String(name??'').trim()||defaultStationName(type));if(!name||name.length>80)throw Error('Bitte einen Wachennamen mit 1–80 Zeichen eingeben.');
 if((type==='ftz'||type==='main')&&s.stations.some(x=>x.type===type))throw Error('Dieser Gebäudetyp ist bereits vorhanden.');
 F.purchaseCost(s,F.STATION_PRICES[type],'Gebäude',name+' errichtet',type==='ftz'?null:'station');
 let st=newStation(s,name,type,pos);
 if(type!=='ftz')equipStation(s,st);else st.rooms=[{id:id(),type:'schule',x:0,y:0},{id:id(),type:'buero',x:1,y:0},{id:id(),type:'lagerGross',x:2,y:0}];
 F.mail(s,'info',name+' fertiggestellt',type==='ftz'?'Die Feuerwehrtechnische Zentrale steht zur Verfügung.':'Die Wache ist sofort nutzbar. Neun ausgebildete Feuerwehrangehörige stehen bereit.');
 log(s,name+' errichtet.');return st;
}
export function addApplicant(s,p,at=time(s)){s.applications.push(p);F.syncApplicant(s,p,at);return p;}
export function reject(s,p){if(!s.applications.includes(p))throw Error('Antrag bereits bearbeitet.');s.applications=s.applications.filter(x=>x.id!==p.id);F.closeApplicant(s,p,'declined');log(s,p.name+' abgelehnt.');}

// Automatic alarms have their own configurable schedule. The manual/AAO alarm
// mode and the simulation clock are independent from this setting.
export const INCIDENT_PACES=[
 {id:'realistic',name:'Realistisch',description:'0–3 zufällige Alarmgelegenheiten pro Spieltag; auch einsatzfreie Tage. Seltene Paralleleinsätze möglich.'},
 {id:'regular',name:'Regelmäßig',description:'3–5 Minuten nach dem Abschluss des letzten offenen Einsatzes.'},
 {id:'fast',name:'Schnell',description:'1 Minute nach dem Abschluss des letzten offenen Einsatzes.'}
];
const PACE_RETRY_MS=15000;
const paceValid=k=>INCIDENT_PACES.some(p=>p.id===k);
const dayBounds=at=>{const start=new Date(at);start.setHours(0,0,0,0);const end=new Date(start);end.setDate(end.getDate()+1);return {start:+start,end:+end}};
function realisticDay(s,at,random=Math.random){
 const {start,end}=dayBounds(at);
 if(s.incidentDay?.start===start&&s.incidentDay.end===end&&Array.isArray(s.incidentDay.slots)&&s.incidentDay.slots.every(t=>Number.isFinite(t)&&t>=start&&t<end))return s.incidentDay;
 const r=random(),count=r<.2?0:r<.45?1:r<.75?2:3;
 // Slots are drawn independently for each calendar day and kept across reloads.
 const slots=Array.from({length:count},()=>start+Math.floor(random()*(end-start-1))+1).sort((a,b)=>a-b);
 return s.incidentDay={start,end,slots,count};
}
function syncRealistic(s,at,skipPast=false,random=Math.random){
 const plan=realisticDay(s,at,random);
 if(skipPast)plan.slots=plan.slots.filter(t=>t>at);
 s.nextCall=plan.slots[0]??plan.end;
 return plan;
}
function consumeRealistic(s,at,random){
 const plan=realisticDay(s,at,random);
 // At most one alarm for an elapsed batch. The initial onboarding attempt
 // consumes a future slot when possible instead of adding another alarm.
 const due=plan.slots.some(t=>t<=at);
 if(due)plan.slots=plan.slots.filter(t=>t>at);
 else if(plan.slots.length)plan.slots.shift();
 s.nextCall=plan.slots[0]??plan.end;
}
function acceleratedDelay(s,random=Math.random){return s.incidentPace==='fast'?60000:(3+Math.floor(random()*3))*60000;}
function resetAutomaticSchedule(s,at,random=Math.random){
 if(!s.active){s.nextCall=null;return;}
 if(s.incidentPace==='realistic'){syncRealistic(s,at,true,random);return;}
 s.nextCall=activeCalls(s).length?null:at+acceleratedDelay(s,random);
}
export function setIncidentPace(s,pace,at=time(s),random=Math.random){
 if(!paceValid(pace))throw Error('Ungültiger Einsatzrhythmus.');
 if(s.incidentPace===pace)return;
 s.incidentPace=pace;resetAutomaticSchedule(s,at,random);
}
function initIncidentPace(s,at=time(s)){
 if(!paceValid(s.incidentPace)){s.incidentPace='realistic';s.incidentDay=null;resetAutomaticSchedule(s,at);}
 else if(!s.active)s.nextCall=null;
 else if(s.incidentPace!=='realistic'&&activeCalls(s).length)s.nextCall=null;
 else if(!Number.isFinite(s.nextCall))resetAutomaticSchedule(s,at);
}
export function automaticScheduleTick(s,now=time(s),random=Math.random){
 if(!s.active)return null;
 if(!paceValid(s.incidentPace))initIncidentPace(s,now);
 if(s.incidentPace==='realistic'){
  const plan=syncRealistic(s,now,false,random);
  // Long gaps and paused days do not accumulate missed alarms.
  if(Number.isFinite(s.lastTick)&&now-s.lastTick>5*60000){syncRealistic(s,now,true,random);return null;}
  if(plan.slots[0]<=now)return tryAutomaticCall(s,now,random);
  return null;
 }
 if(activeCalls(s).length){s.nextCall=null;return null;}
 if(!Number.isFinite(s.nextCall)){s.nextCall=now+acceleratedDelay(s,random);return null;}
 return s.nextCall<=now?tryAutomaticCall(s,now,random):null;
}
const START_ALARM_DELAY=30000;
export function createStartupSession(s,wallNow=Date.now()){
 return {due:s.initialAlarmPending&&s.active?wallNow+START_ALARM_DELAY:null,done:!s.initialAlarmPending};
}
export function setAlarmActive(s,session,active,wallNow=Date.now()){
 s.active=!!active;
 if(!session.done)session.due=s.active?wallNow+START_ALARM_DELAY:null;
 resetAutomaticSchedule(s,wallNow+s.offset);
}
export function startupAlarm(s,session,wallNow=Date.now()){if(session.done||!s.active||!Number.isFinite(session.due)||wallNow<session.due)return null;session.done=true;s.initialAlarmPending=false;return tryAutomaticCall(s,time(s));}
export function createGame(city='Hettstedt',pos=locs.Hettstedt,mode='takeover'){
 let s={version:1,city,pos:[...pos],zoom:13,offset:0,money:F.START_CAPITAL[mode]??F.START_CAPITAL.takeover,active:false,initialAlarmPending:true,stations:[],people:[],vehicles:[],applications:[],training:[],calls:[],aao:{},alarmMode:'manual',crewMode:'auto',log:[],incidentPace:'realistic',incidentDay:null,nextCall:null,nextApplicant:Date.now()+D,applicantDaily:true,lastTick:Date.now(),external:true};
 let st=newStation(s,'Hauptwehr '+city,'main',pos);
 if(mode==='takeover'||mode==='takeover-old'){st.rooms=['halle','halle','spind','spind','schule','hof','lager','kleider','buero','funk','werkstatt','schlauch','as'].map((type,i)=>({id:id(),type,x:i%5,y:Math.floor(i/5)}));st.stock={psa:8,b:12,c:10,pa:4,rohr:3,kegel:8,binder:5,trage:1};for(let i=0;i<15;i++){let p=person(st,true,i);if(i<9){p.home=[st.pos[0]+(Math.random()-.5)*.008,st.pos[1]+(Math.random()-.5)*.008];p.work=[...p.home];p.release=true;}s.people.push(p);}let v=makeVehicle(st,'hlf',true);v.condition=68;s.vehicles.push(v);s.aao.b1=[v.id];s.aao.b2=[v.id];
 if(mode==='takeover-old'){s.vehicles=[];const a=makeVehicle(st,'w50-tlf16',true),b=makeVehicle(st,'barkas-klf',true);a.condition=54;b.condition=64;a.source=b.source='inherited';a.boughtPrice=b.boughtPrice=0;a.load.pa=1;b.load.c=3;s.vehicles.push(a,b);s.aao.b1=[a.id];s.aao.b2=[a.id,b.id];}else{v.source='inherited';v.boughtPrice=0;}
 }else{equipStation(s,st);s.applications.push(person(st,false,0),person(st,true,1),person(st,true,3));}
 F.initEconomy(s);P.initPersonnel(s);initLogistics(s);syncGarageSlots(s);F.mail(s,'info','Willkommen in '+city,'Dein Feuerwehrhaushalt steht bereit. Zuschüsse und Betriebskosten werden alle 24 Stunden gebucht.');log(s,'Spielstand erstellt. Willkommen in '+city+'.');return s;
}
export function addRoom(s,st,type,x,y){let r=lookup(rooms,type);if(!roomAllowed(st,type))throw Error('Dieser Raum ist für die Einrichtung nicht verfügbar.');if(st.rooms.some(r=>r.x===x&&r.y===y))throw Error('Feld bereits belegt.');F.purchaseCost(s,r.price,'Gebäude',st.name+' · '+roomName(st,type),'room');st.rooms.push({id:id(),type,x,y});if(type==='halle')syncGarageSlots(s);}
export function toggleYouth(s,st){
 if(st.type==='ftz')throw Error('Die FTZ hat keine eigene Jugendfeuerwehr.');
 if(!st.youth&&(!st.rooms.some(r=>r.type==='jugend')||!members(s,st.id).some(p=>p.q.includes('JW'))))throw Error('Jugendraum und Jugendfeuerwehrwart erforderlich.');
 st.youth=!st.youth;st.nextYouth=st.youth?time(s)+P.youthInterval(s,st.id):0;
}
export function startDrill(s,st){
 if(st.type==='ftz')throw Error('An der FTZ werden Lehrgänge statt Standortdiensten durchgeführt.');
 if(!st.rooms.some(r=>r.type==='schule')||!members(s,st.id).some(p=>p.q.includes('GF')&&available(s,p)))throw Error('Schulungsraum und verfügbarer Gruppenführer erforderlich.');
 st.lastDrill=time(s);log(s,'Ausbildungsdienst '+st.name+' dokumentiert.');
}
export function makeVehicle(st,type,loaded=false,variant='standard'){let d=lookup(vehicles,type),model=variantFor(d,variant);return {id:id(),type,variant:model.id,chassis:model.chassis,source:'new',boughtPrice:d.price,station:st.id,name:d.name,load:loaded?{...d.default}:{},status:'ready',until:0,condition:100,min:Math.min(d.seats, d.seats>=6?6:d.seats),wait:5,requireAGT:false,crew:[],call:null,dirty:{},water:d.water,fuel:L.fuelSpec(d,{variant}).capacity}}
export function renameVehicle(s,v,name){name=String(name??'').trim();if(!name||name.length>80)throw Error('Bitte einen Funkrufnamen mit 1–80 Zeichen eingeben.');if(!s.vehicles.includes(v))throw Error('Fahrzeug nicht gefunden.');v.name=name;return v;}
// Offers are stored in the save, so refreshing the browser cannot reroll prices or condition.
export function usedOffers(s,at=time(s)){
 const day=Math.floor(at/D);
 if(s.vehicleMarket?.day===day&&Array.isArray(s.vehicleMarket.offers))return s.vehicleMarket.offers;
 const all=vehicles.flatMap(d=>d.variants.map(v=>({d,v})));
 const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const offers=['ddr','old','modern'].flatMap(era=>shuffle(all.filter(o=>o.v.era===era)).slice(0,era==='modern'?18:8)).map(({d,v})=>{
 const condition= v.era==='ddr'?35+Math.floor(Math.random()*31):v.era==='old'?45+Math.floor(Math.random()*31):60+Math.floor(Math.random()*26);
 const price=Math.max(1000,Math.round(d.price*(.30+condition/200)/100)*100);
 return {id:id(),type:d.id,variant:v.id,condition,price,sold:false};
 });
 s.vehicleMarket={day,offers};return offers;
}
export function buyVehicle(s,st,type,loaded=true,used=false,variant='standard',offer=null){
 let d=lookup(vehicles,type);if(!d)throw Error('Unbekannter Fahrzeugtyp.');
 const model=d.variants.find(x=>x.id===variant);if(!model)throw Error('Unbekanntes Fahrgestell.');
 if(!used&&model.era!=='modern')throw Error('Historische Fahrzeuge sind nur gebraucht verfügbar.');
 if(st.type==='ftz'&&d.seats>0)throw Error('Einsatzfahrzeuge an einer Feuerwache stationieren.');
 if(fleet(s,st.id).length>=capacity(st,'halle'))throw Error('Kein freier Stellplatz.');
 if(offer&&(!used||!usedOffers(s).includes(offer)||offer.sold||offer.type!==type||offer.variant!==variant))throw Error('Dieses Angebot ist nicht mehr verfügbar.');
 const price=offer?.price??(used?F.usedPrice(d):d.price);
 F.purchaseCost(s,price,'Fahrzeuge',(used?'Gebraucht: ':'Neufahrzeug: ')+d.name+' · '+model.chassis+' · '+st.name,'vehicle');
 let v=makeVehicle(st,type,loaded,variant);v.source=used?'used':'new';v.boughtPrice=price;
 if(used)v.condition=offer?.condition??(55+Math.floor(Math.random()*21));
 if(offer)offer.sold=true;
 v.status='ordered';v.until=time(s)+VEHICLE_DELIVERY_MS;s.vehicles.push(v);syncGarageSlots(s);log(s,d.name+' bestellt.');return v;
}
export function buyUsedOffer(s,st,offerId){const offer=usedOffers(s).find(o=>o.id===offerId&&!o.sold);if(!offer)throw Error('Angebot nicht mehr verfügbar.');return buyVehicle(s,st,offer.type,true,true,offer.variant,offer);}
export function sellVehicle(s,v){
 if(!s.vehicles.includes(v)||!['ready','limited'].includes(v.status)||v.call||v.crew.length)throw Error('Nur freie, gelieferte Fahrzeuge können verkauft werden.');
 const n=F.salePrice(v);F.book(s,n,'Fahrzeugverkauf',v.name+' verkauft');s.vehicles=s.vehicles.filter(x=>x!==v);for(const x of s.vehicles)if(x.defaultAttachment===v.id)x.defaultAttachment=null;for(const k in s.aao)s.aao[k]=s.aao[k].filter(x=>x!==v.id);log(s,v.name+' verkauft.');
}
export function initLogistics(s){
 s.aftercareMode??='auto';s.materialOrders??=[];s.materialTransfers??=[];
 for(const st of s.stations){st.minimum??={};st.lowStock??={};}
 for(const p of s.people)if(!Object.hasOwn(p,'trailerLicense'))p.trailerLicense=p.license==='C'&&p.q.includes('MA')?'CE':null;
 for(const v of s.vehicles){const d=vdef(v);v.fuel??=L.fuelSpec(d,v).capacity;v.pending??={};v.dirty??={};}
 return s;
}
export function occupiedStock(s,st){return sum(st.stock)+sum(st.dirty)+sum(st.cleanBatch)+(s.materialOrders||[]).filter(o=>o.station===st.id).reduce((n,o)=>n+sum(o.items),0)+(s.materialTransfers||[]).filter(o=>o.to===st.id).reduce((n,o)=>n+o.n,0);}
export function orderMaterial(s,st,cart,at=time(s)){
 initLogistics(s);if(!s.stations.includes(st)||!capacity(st,'lager'))throw Error('Materiallager erforderlich.');
 const entries=Object.entries(cart).filter(([,n])=>n!==0);if(!entries.length||entries.some(([k,n])=>!lookup(items,k)||!Number.isInteger(n)||n<1))throw Error('Ungültiger Warenkorb.');
 const quantity=entries.reduce((a,[,n])=>a+n,0),price=entries.reduce((a,[k,n])=>a+lookup(items,k).price*n,0);
 if(occupiedStock(s,st)+quantity>capacity(st,'lager'))throw Error('Lager voll.');
 F.book(s,-price,'Material','Materialbestellung · '+st.name,at);s.materialOrders.push({id:id(),station:st.id,items:Object.fromEntries(entries),at:at+15*60000});
}
export function scheduleTransfer(s,from,to,k,n,dirty=false,at=time(s)){
 initLogistics(s);if(!from||!to||from===to||!s.stations.includes(from)||!s.stations.includes(to)||!lookup(items,k)||!Number.isInteger(n)||n<1||(from[dirty?'dirty':'stock'][k]||0)<n||occupiedStock(s,to)+n>capacity(to,'lager'))throw Error('Transfer nicht möglich.');
 from[dirty?'dirty':'stock'][k]-=n;
 s.materialTransfers.push({id:id(),from:from.id,to:to.id,k,n,dirty,at:at+Math.max(10,Math.ceil(km(from.pos,to.pos)*2))*60000});
}
export function setMinimum(s,st,k,n){if(!lookup(items,k)||!Number.isInteger(n)||n<0||n>capacity(st,'lager'))throw Error('Ungültiger Mindestbestand.');st.minimum??={};st.minimum[k]=n;}
function tickLogistics(s,at){
 initLogistics(s);
 for(const o of s.materialOrders.filter(o=>o.at<=at)){const st=station(s,o.station);if(st){for(const [k,n] of Object.entries(o.items))st.stock[k]=(st.stock[k]||0)+n;F.mail(s,'info','Material geliefert','Bestellung für '+st.name+' eingetroffen.',{},o.at);}}
 s.materialOrders=s.materialOrders.filter(o=>o.at>at);
 for(const o of s.materialTransfers.filter(o=>o.at<=at)){const st=station(s,o.to);if(st){const target=st[o.dirty?'dirty':'stock'];target[o.k]=(target[o.k]||0)+o.n;F.mail(s,'info','Materialtransport eingetroffen',o.n+' × '+lookup(items,o.k).name+' an '+st.name,{},o.at);}}
 s.materialTransfers=s.materialTransfers.filter(o=>o.at>at);
 for(const st of s.stations)for(const [k,n] of Object.entries(st.minimum)){const low=(st.stock[k]||0)<n;if(low&&!st.lowStock[k])F.mail(s,'info','Mindestbestand unterschritten',st.name+' · '+lookup(items,k).name+': '+(st.stock[k]||0)+' / '+n,{},at);st.lowStock[k]=low;}
}
export const fuelPercent=v=>L.fuelPercent(vdef(v),v);
export const vehicleFuelStatus=v=>L.fuelStatus(vdef(v),v);
function spendFuel(v,n){if(!vdef(v)?.trailer)v.fuel=Math.max(0,Math.round(((v.fuel??L.fuelSpec(vdef(v),v).capacity)-n)*100)/100);}
function topUpFuel(s,v,at,strict=true){
 const cap=L.fuelSpec(vdef(v),v).capacity,amount=Math.max(0,cap-(v.fuel??cap)),price=Math.ceil(amount*L.FUEL_PRICE);
 if(!cap||!amount)return false;if(s.money<price){if(strict)throw Error('Nicht genug Guthaben für Betankung.');return false;}
 F.book(s,-price,'Kraftstoff',v.name+' · '+amount.toFixed(1)+' l Diesel',at);v.fuel=cap;return true;
}
export function refuel(s,v,at=time(s)){
 if(!s.vehicles.includes(v)||v.call||!['ready','limited','post'].includes(v.status)||vdef(v).trailer)throw Error('Fahrzeug nicht verfügbar.');
 if(!topUpFuel(s,v,at))throw Error('Tank ist bereits voll.');
 v.limitedAfter=!!(sum(v.pending)||sum(v.dirty)||v.needsCleaning||sum(v.cleanTools)||v.water<vdef(v).water);v.status='cleaning';v.until=at+5*60000;
}
export function availableAttachments(s,v){
 if(!v)return [];return s.vehicles.filter(a=>a!==v&&a.station===v.station&&!a.call&&!a.towedBy&&['ready','limited'].includes(a.status)&&a.condition>=20&&L.attachmentCompatible(vdef(v),vdef(a)));
}
export function setAttachment(s,v,key){
 if(v.call||!['ready','limited'].includes(v.status))throw Error('Fahrzeug nicht verfügbar.');
 if(key&&!availableAttachments(s,v).some(a=>a.id===key))throw Error('Kein passender Anhänger / Abrollbehälter.');
 v.defaultAttachment=key||null;
}
const currentAttachment=(s,v)=>s.vehicles.find(a=>a.id===v.towId&&a.towedBy===v.id);
function mirrorAttachment(s,v){
 const a=currentAttachment(s,v);if(a){a.status=v.status;a.until=v.until;}
}
export function purchase(s,st,k,n){if(!lookup(items,k))throw Error('Unbekannter Artikel.');if(!Number.isInteger(n)||n<1)throw Error('Ungültige Menge.');if(!capacity(st,'lager'))throw Error('Materiallager erforderlich.');if(occupiedStock(s,st)+n>capacity(st,'lager'))throw Error('Lager voll.');cost(s,lookup(items,k).price*n,'Material',n+' × '+lookup(items,k).name+' · '+st.name);st.stock[k]=(st.stock[k]||0)+n;}
export function transferMaterial(s,from,to,k,n){
 if(!from||!to||from===to||!s.stations.includes(from)||!s.stations.includes(to)||!lookup(items,k)||!Number.isInteger(n)||n<1||(from.stock[k]||0)<n||occupiedStock(s,to)+n>capacity(to,'lager'))throw Error('Transfer nicht möglich.');
 from.stock[k]-=n;to.stock[k]=(to.stock[k]||0)+n;log(s,'Materialtransfer an '+to.name);
}
export function moveLoad(s,v,k,delta){let st=station(s,v.station),d=vdef(v),it=lookup(items,k);if(!it||k==='psa'||!Number.isInteger(delta)||delta===0)throw Error('Ungültige Beladung.');if(!['ready','limited'].includes(v.status))throw Error('Fahrzeug derzeit nicht verfügbar.');if(delta>0&&!L.loadAllowed(d,k))throw Error('Artikel für diesen Fahrzeugtyp nicht vorgesehen.');if(delta>0&&(st.stock[k]||0)<delta)throw Error('Nicht genug Material im Lager.');if(delta<0&&(v.load[k]||0)+delta<(v.cleanTools?.[k]||0))throw Error('Benutzte Geräte zuerst reinigen.');if((v.load[k]||0)+delta<0)throw Error('Nicht auf dem Fahrzeug.');let next={...v.load,[k]:(v.load[k]||0)+delta};let w=Object.entries(next).reduce((a,[k,n])=>a+lookup(items,k).kg*n,0),l=Object.entries(next).reduce((a,[k,n])=>a+lookup(items,k).l*n,0);if(w>d.kg||l>d.l)throw Error('Beladungsgrenze überschritten.');if(delta<0&&occupiedStock(s,st)-delta>capacity(st,'lager'))throw Error('Lager voll.');v.load=next;st.stock[k]=(st.stock[k]||0)-delta;if(delta>0&&v.pending?.[k]){v.pending[k]=Math.max(0,v.pending[k]-delta);}}
export function accept(s,p,st){if(!s.applications.includes(p))throw Error('Antrag bereits bearbeitet.');if(st.type==='ftz')throw Error('Mitglieder einer Feuerwache zuweisen.');if(members(s,st.id).length>=capacity(st,'spind'))throw Error('Kein freier Spind.');if(!st.rooms.some(r=>r.type==='kleider')||(st.stock.psa||0)<1)throw Error('Kleiderkammer und 1 PSA im Lager erforderlich.');st.stock.psa--;p.station=st.id;p.until=time(s)+D;p.joined=time(s);P.initMember(p,p.joined,false);s.people.push(p);s.applications=s.applications.filter(x=>x.id!==p.id);F.closeApplicant(s,p,'approved');log(s,p.name+' aufgenommen – 24 Stunden Eingliederung.')}
export function available(s,p,at=time(s)){if(p.until>at||p.injured>at||p.vacation>at||p.busy)return false;let d=new Date(at),h=d.getHours()+d.getMinutes()/60;let working=d.getDay()%6!==0&&p.start>=0&&(p.start<p.end?h>=p.start&&h<p.end:h>=p.start||h<p.end);return !working||p.release&&distance(p.work,station(s,p.station).pos)<6}
export function courseFacility(s,c,p=null){
 if(!c||c.place==='land')return null;
 if(c.place==='site'){const st=station(s,p?.station);return st&&st.type!=='ftz'?st:null;}
 const main=s.stations.find(x=>x.type==='main'),ftz=s.stations.find(x=>x.type==='ftz');
 return c.place==='ftz'?ftz:c.place==='both'?(ftz||main):main;
}
export function trainingAt(s,st){return s.training.filter(t=>(Object.hasOwn(t,'facility')?t.facility:courseFacility(s,lookup(courses,t.k),s.people.find(p=>p.id===t.p))?.id)===st.id);}
export function trainingQuote(s,p,k){
 const c=lookup(courses,k);if(!c)throw Error('Lehrgang nicht gefunden.');
 const instructor=c.place==='land'?null:s.people.filter(x=>x.q.includes('A_'+(k==='TF'?'TM':k))&&x.id!==p.id&&available(s,x)&&(c.place!=='site'||x.station===p.station)).sort((a,b)=>Number(P.isAppointedTrainer(s,b))-Number(P.isAppointedTrainer(s,a)))[0]||null;
 return {instructor,price:F.coursePrice(c,!!instructor),duration:P.trainingDuration(s,p,c,instructor)};
}
export function train(s,p,k){
 let c=lookup(courses,k);if(!c)throw Error('Lehrgang nicht gefunden.');if(p.busy||p.until>time(s)||p.injured>time(s)||p.vacation>time(s))throw Error('Mitglied nicht verfügbar.');if((k==='CE'&&p.license!=='C')||(k==='BE'&&p.trailerLicense)||(k==='CE'&&p.trailerLicense==='CE')||p.q.includes(k)||!c.req.every(q=>p.q.includes(q)))throw Error('Voraussetzungen nicht erfüllt.');
 let facility=courseFacility(s,c,p);if(c.place!=='land'&&(!facility||c.place!=='site'&&!facility.rooms.some(r=>r.type==='schule')))throw Error(c.place==='site'?'Eine eigene Feuerwache ist für die Standortausbildung erforderlich.':'Passende Ausbildungsstätte mit Schulungsraum erforderlich.');
 const quote=trainingQuote(s,p,k),instructor=quote.instructor;cost(s,quote.price,'Ausbildung',p.name+' · '+c.name);
 let tr={id:id(),p:p.id,k,end:time(s)+quote.duration,instructor:instructor?.id||null,facility:facility?.id||null};p.busy=tr.id;if(instructor)instructor.busy=tr.id;s.training.push(tr);log(s,p.name+' beginnt '+c.name);
}
export function createCall(s,k,options={}){let eligible=incidents.filter(i=>!i.unlock||s.people.some(p=>p.q.includes(i.unlock)));let d=k?lookup(eligible,k):pick(eligible.filter(i=>canLocate(s,i.id)));if(!d)throw Error('Einsatz noch nicht freigeschaltet.');let call={id:id(),type:d.id,at:options.at??time(s),...chooseLocation(s,d.id),scene:null,phase:'alarm',readCount:0,info:false,revealed:false,vehicles:[],end:0,report:null,external:d.external?[d.external]:[],nextSupport:0};call.plan=makePlan(d.id,options);call.scene=chooseScene(d.id,call.kind);s.calls.unshift(call);if(s.incidentPace!=='realistic')s.nextCall=null;log(s,'Alarm: '+d.name);if(s.alarmMode==='auto'){for(let vid of s.aao[d.id]||[]){try{dispatch(s,call,s.vehicles.find(v=>v.id===vid),null,call.at)}catch{}}}return call}
// The same non-mutating crew selection is used by dispatch and automatic capacity checks.
export function planCrew(s,v,at=time(s),chosen=null,excluded=new Set(),attachment=null){
 if(!v||!['ready','limited'].includes(v.status)||v.call||vdef(v)?.trailer||v.condition<20||!vdef(v)||vehicleFuelStatus(v)==='empty')throw Error('Fahrzeug nicht alarmierbar.');
 const st=station(s,v.station),def=vdef(v);
 if(!st||st.type==='ftz')throw Error('Einsatzfahrzeuge müssen einer Feuerwache zugeordnet sein.');
 let pool=members(s,v.station).filter(p=>!excluded.has(p.id)&&available(s,p,at)&&p.q.includes('TM')&&(!chosen||chosen.includes(p.id)));
 const factor=P.organizationFactor(s,v.station);
 const arrival=p=>{let h=new Date(at).getHours(),working=new Date(at).getDay()%6!==0&&p.start>=0&&(p.start<p.end?h>=p.start&&h<p.end:h>=p.start||h<p.end);return Math.max(1,(distance(working?p.work:p.home,st.pos)*2+1)*factor)};
 pool=pool.filter(p=>arrival(p)<=v.wait);
 const driver=pool.find(p=>p.q.includes('MA')&&(def.drive==='B'||p.license==='C')&&(!attachment||L.attachLicense(p,def,vdef(attachment)))),leader=pool.find(p=>p.id!==driver?.id&&(p.q.includes('GF')||def.seats<=3&&p.q.includes('TF')));
 if(!driver||!leader)throw Error('Maschinist/Fahrer oder Einheitsführer fehlt.');
 const sorted=pool.filter(p=>p.id!==driver.id&&p.id!==leader.id).sort((a,b)=>Number(b.q.includes('AGT'))-Number(a.q.includes('AGT')));
 const crew=[driver,leader,...sorted].slice(0,def.seats);
 if(crew.length<v.min)throw Error('Mindestbesatzung nicht verfügbar.');
 if(v.requireAGT&&crew.filter(p=>p.q.includes('AGT')).length<2)throw Error('Atemschutzbesatzung fehlt.');
 const delay=Math.max(...crew.map(arrival))*60000;
 if(delay>v.wait*60000)throw Error('Besatzung erreicht die Wache nicht innerhalb der Wartezeit.');
 return {crew,delay:delay+(attachment?60000:0)};
}
function dispatchSnapshot(s,v,crew,at){return {id:v.id,name:v.name,type:vdef(v)?.name||v.type,station:station(s,v.station)?.name||'',at,crew:crew.map(p=>({id:p.id,name:p.name,quals:[...p.q]}))};}
export function dispatch(s,c,v,chosen=null,at=time(s),attachmentId=undefined){
 if(!s.calls.includes(c)||c.phase==='done'||c.actual==='false'||c.actual==='cancelled')throw Error('Fahrzeug nicht alarmierbar.');
 const requested=attachmentId===undefined?v?.defaultAttachment:attachmentId;
 const attachment=requested?availableAttachments(s,v).find(a=>a.id===requested):null;
 if(requested&&!attachment)throw Error('Anhänger / Abrollbehälter nicht verfügbar oder ungeeignet.');
 const {crew,delay}=planCrew(s,v,at,chosen,new Set(),attachment);
 const spec=L.fuelSpec(vdef(v),v),dist=km(station(s,v.station).pos,c.pos)*1.5,est=L.fuelTrip(vdef(v),v,2*dist,!!attachment)+L.fuelWork(vdef(v),v,lookup(incidents,c.type).minutes,!!vdef(v).water);
 if((v.fuel??spec.capacity)<est+spec.capacity*.05)throw Error('Kraftstoff für diesen Einsatz nicht ausreichend.');
 crew.forEach(p=>p.busy=v.id);v.crew=crew.map(p=>p.id);v.preMissionStatus=v.status;v.skipAftercare=false;v.cancelledRoute=false;v.status='assembling';v.until=at+delay;v.call=c.id;v.route=null;v.driveStart=null;
 (c.dispatchRecords??=[]).push(dispatchSnapshot(s,v,crew,at));
 radioEvent(c,at,'Alarmierung',v.name+' wurde mit '+crew.length+' Kräften alarmiert. Die Mannschaft sammelt sich an der Wache.');
 if(!c.vehicles.includes(v.id))c.vehicles.push(v.id);
 if(attachment){v.towId=attachment.id;attachment.towedBy=v.id;attachment.call=c.id;attachment.crew=[];attachment.preMissionStatus=attachment.status;mirrorAttachment(s,v);c.vehicles.push(attachment.id);c.dispatchRecords.push(dispatchSnapshot(s,attachment,[],at));radioEvent(c,at,'Alarmierung',v.name+' rückt mit '+attachment.name+' aus.');}
 if(c.phase==='alarm')c.phase='responding';log(s,v.name+' alarmiert ('+crew.length+' Kräfte).');
}
// The Zieh-Fix kit is reusable equipment. Use is represented abstractly by a
// qualified firefighter and an available kit on a vehicle at this incident.
export const DOOR_KIT_BONUS=.10;
function requirements(d,vs,ps){
 const mat={};for(const v of vs)for(const [k,n] of Object.entries(v.load||{}))if(L.loadAllowed(vdef(v),k))mat[k]=(mat[k]||0)+Math.max(0,n-(v.cleanTools?.[k]||0));
 const doorKit=d.id==='door'&&(d.need.halligan||0)>0&&(mat.cfixkoffer||0)>0&&ps.some(p=>p.q.includes('TUER'));
 const need={...d.need};if(doorKit){need.halligan--;if(!need.halligan)delete need.halligan;}
 const missing=Object.entries(need).filter(([k,n])=>(mat[k]||0)<n).map(([k,n])=>(lookup(items,k)?.name||k)+': '+(mat[k]||0)+' / '+n);
 const qmiss=d.quals.filter(q=>!ps.some(p=>p.q.includes(q))),water=vs.reduce((a,v)=>a+v.water,0),agt=ps.filter(p=>p.q.includes('AGT')).length;
 if(d.agt&&agt<d.agt)qmiss.push('Atemschutzgeräteträger: '+agt+' / '+d.agt);
 let deficit=missing.length*.23+qmiss.length*.25+Math.max(0,d.crew-ps.length)*.13;
 if(d.water&&water<d.water){missing.push('Löschwasser: '+water+' / '+d.water+' l');deficit+=.25}
 const motorCount=vs.filter(v=>!vdef(v)?.trailer).length;
 if(d.vehicleMin&&motorCount<d.vehicleMin){missing.push('Fahrzeuge: '+motorCount+' / '+d.vehicleMin);deficit+=.35}
 for(const g of d.vehicleGroups||[])if(!vs.some(v=>g.types.includes(v.type))){missing.push('Spezialfahrzeug: '+g.label);deficit+=.35;}
 const foamRequired=!!d.foam||!!(d.need.schaum&&d.need.zumischer&&d.need.schaumrohr),foamReady=foamRequired&&['schaum','zumischer','schaumrohr'].every(k=>(mat[k]||0)>=(need[k]||1));
 if(foamRequired&&!foamReady)deficit+=.35;
 const supportKeys=d.id==='th1'?['besen','schaufel','faltdreieck']:d.name.startsWith('TH')?['faltdreieck','werkzeugkoffer']:['licht'];
 const supporting=supportKeys.filter(k=>!need[k]&&mat[k]>0);
 return {missing,qmiss,crew:ps.length,deficit,vs,ps,mat,water,agt,need,doorKit,foamRequired,foamReady,motorCount,supporting};
}
export function assess(s,c){
 const d=effectiveIncident(c),vs=c.vehicles.map(k=>s.vehicles.find(v=>v.id===k)).filter(v=>v?.status==='onscene'&&v.call===c.id),ps=vs.flatMap(v=>v.crew.map(k=>s.people.find(p=>p.id===k))).filter(Boolean);
 return requirements(d,vs,ps);
}
export const activeCalls=s=>s.calls.filter(c=>c.phase!=='done');
export const archivedCalls=s=>s.calls.filter(c=>c.phase==='done').sort((a,b)=>(b.finished||b.at)-(a.finished||a.at));
export const PARALLEL_CHANCE=.05;
export const MAX_ACTIVE_CALLS=2;
function capacityScore(d,a){
 return Math.max(0,d.crew-a.crew)/(d.crew||1)+Math.max(0,(d.water||0)-a.water)/(d.water||1)+Math.max(0,(d.agt||0)-a.agt)/(d.agt||1)+Math.max(0,(d.vehicleMin||0)-a.motorCount)/(d.vehicleMin||1)+d.quals.filter(q=>!a.ps.some(p=>p.q.includes(q))).length+
 Object.entries(a.need).reduce((n,[k,x])=>n+Math.max(0,x-(a.mat[k]||0))/x,0)+(d.vehicleGroups||[]).filter(g=>!a.vs.some(v=>g.types.includes(v.type))).length*2;
}
// Greedy, conservative grouping: roster and equipment may never be counted twice.
export function capacityForIncident(s,d,at=time(s)){
 let availableVehicles=s.vehicles.filter(v=>['ready','limited'].includes(v.status)&&!v.call&&!vdef(v)?.trailer&&v.condition>=20);
 d=planningIncident(d);const used=new Set(),vs=[],ps=[];
 let a=requirements(d,vs,ps);
 while(a.deficit>0&&availableVehicles.length){
  let best=null,score=Infinity;
  for(const v of availableVehicles){
   try{
    const attachments=[null,...availableAttachments(s,v).filter(x=>!vs.includes(x))];
    for(const attachment of attachments){try{const {crew}=planCrew(s,v,at,null,used,attachment);const group=attachment?[v,attachment]:[v];
    const proposed=requirements(d,[...vs,...group],[...ps,...crew]),value=capacityScore(d,proposed);
    if(value<score){score=value;best={v,crew,group,proposed};}}catch{}}
   }catch{}
  }
  if(!best)break;
  availableVehicles=availableVehicles.filter(v=>v!==best.v);
  vs.push(...best.group);ps.push(...best.crew);best.crew.forEach(p=>used.add(p.id));a=requirements(d,vs,ps);
 }
 return a.deficit===0&&vs.length>0?{vehicles:vs,people:ps}:null;
}
export function automaticCandidates(s,at=time(s)){
 return incidents.filter(d=>(!d.unlock||s.people.some(p=>p.q.includes(d.unlock)))&&canLocate(s,d.id)&&capacityForIncident(s,d,at));
}
function incidentWeight(d,at){
 let w=d.weight??(d.name.startsWith('F01')||d.name.startsWith('TH1')?10:6);
 const hour=new Date(at).getHours();
 if(['pkw','th2','truck','multicrash','th1'].includes(d.id)&&hour>=6&&hour<20)w*=1.3;
 return w;
}
export function tryAutomaticCall(s,at=time(s),random=Math.random){
 if(!s.active)return null;
 const realistic=s.incidentPace==='realistic'||!paceValid(s.incidentPace),open=activeCalls(s);
 // Realistic mode uses a persisted daily plan. Accelerated modes never create
 // parallel automatic calls and retry only if a due alarm lacked capacity.
 if(realistic)consumeRealistic(s,at,random);
 else if(open.length){s.nextCall=null;return null;}
 if(open.length>=MAX_ACTIVE_CALLS)return null;
 if(open.length){
  const first=open[0];
  if(first.phase!=='working'||first.supportState==='waiting'||(first.actual!=='false'&&assess(s,first).deficit>0&&first.supportState!=='arrived'))return null;
  if(random()>=PARALLEL_CHANCE)return null;
 }
 const candidates=automaticCandidates(s,at);
 if(!candidates.length){if(!realistic)s.nextCall=at+PACE_RETRY_MS;return null;}
 let total=candidates.reduce((n,d)=>n+incidentWeight(d,at),0),draw=random()*total,selected=candidates.at(-1);
 for(const d of candidates){draw-=incidentWeight(d,at);if(draw<0){selected=d;break;}}
 const c=createCall(s,selected.id,{at});
 if(!realistic)s.nextCall=null;
 return c;
}
export function createTestCall(s,k,options={}){
 if(activeCalls(s).length>=MAX_ACTIVE_CALLS)throw Error('Maximal zwei offene Einsätze. Schließe zuerst einen Einsatz ab.');
 return createCall(s,k,options);
}
const minute=60000;
function releaseVehicle(s,v,at,clean){
 const trailer=currentAttachment(s,v);if(trailer){delete v.towId;delete trailer.towedBy;releaseVehicle(s,trailer,at,clean);}

 for(const k of v.crew||[]){const p=s.people.find(p=>p.id===k);if(p&&p.busy===v.id)p.busy=null;}
 v.crew=[];v.call=null;
 if(clean){v.status='post';if(s.aftercareMode!=='manual')restore(s,v,at);}
 else{v.status=v.preMissionStatus==='limited'||Object.values(v.pending||{}).some(n=>n>0)?'limited':'ready';v.until=0;}
 v.skipAftercare=false;v.cancelledRoute=false;
}
function returnVehicle(s,c,v,at,clean=false){
 if(v.status==='assembling'){radioEvent(c,at,'Leitstelle',v.name+' muss nicht mehr ausrücken. Die Alarmierung ist aufgehoben.');releaseVehicle(s,v,at,false);return;}
 const st=station(s,v.station);
 let duration=travelMs(v,st.pos,c.pos,true);
 if(v.status==='enroute'){
  const f=tripProgress(v,at,st.pos,c.pos),route=v.route||fallbackRoute(st.pos,c.pos);
  duration=Math.max(1000,Math.round((at-(v.driveStart??(v.until-travelMs(v,st.pos,c.pos))))*2));
  spendFuel(v,L.fuelTrip(vdef(v),v,(v.route?.km||km(st.pos,c.pos))*f,!!v.towId));
  v.route=prefixRoute(route,f);v.cancelledRoute=true;
  radioEvent(c,at,'Funk · Status 1',v.name+' bricht die Anfahrt ab und fährt zur Wache zurück.');
 }
 if(v.status==='onscene'||v.status==='enroute'){if(v.status==='onscene')radioEvent(c,at,'Funk · Status 1',v.name+' tritt die Rückfahrt an.');v.status='returning';v.skipAftercare=!clean;v.driveStart=at;v.until=at+duration;mirrorAttachment(s,v);}
}
export function finish(s,c,at){
 if(c.phase==='done')return;
 const a=assess(s,c),d=effectiveIncident(c),outcome=c.actual||'confirmed',noWork=outcome==='false'||outcome==='cancelled';
 const quality=noWork?100:Math.max(20,Math.round(100-a.deficit*45));
 const breakdown=F.rewardBreakdown(c,quality,a.doorKit),{baseReward,doorKitUsed,doorKitBonus,reward}=breakdown;
 c.phase='done';c.finished=at;if(s.active&&s.incidentPace!=='realistic'&&!activeCalls(s).length)s.nextCall=at+acceleratedDelay(s);c.cancelAt=0;c.escalateAt=0;c.supportDeadline=0;c.supportAt=0;c.nextSupport=0;
 let hurt=noWork?null:a.ps.find(p=>a.deficit>.5&&Math.random()<.12);if(hurt)hurt.injured=at+12*H;
 const records=[...(c.dispatchRecords||[])];
 // Older active calls may not have had snapshots yet. Save only known data.
 for(const vid of c.vehicles)if(!records.some(r=>r.id===vid)){
  const v=s.vehicles.find(v=>v.id===vid);
  if(v&&v.call===c.id)records.push(dispatchSnapshot(s,v,v.crew.map(id=>s.people.find(p=>p.id===id)).filter(Boolean),c.at));
 }
 c.report={outcome,keyword:incidentKeyword(c),missing:noWork?[]:a.missing,qmiss:noWork?[]:a.qmiss,crew:a.crew,injured:hurt?.name||null,quality,duration:Math.max(0,Math.round((at-c.at)/minute)),external:[...c.external],reward,rewardBreakdown:breakdown,vehicles:records,materials:{},consumed:{},reusable:{},waterUsed:0,foamRequired:!noWork&&a.foamRequired,foamUsed:!noWork&&a.foamReady,supporting:noWork?[]:a.supporting,...(c.type==='door'?{baseReward,doorKitUsed,doorKitBonus}:{})};
 delete c.dispatchRecords;
 F.book(s,reward,'Einsatzvergütung',incidentName(c)+(noWork?(outcome==='false'?' · Fehlalarm':' · Abbruch'):'' )+(doorKitUsed?' · Zieh-Fix-Koffer (+10 %)':''),at);
 // Consume only the required aggregate material, not the full demand on every vehicle.
 const remaining={...a.need};let waterRemaining=d.water||0;
 if(a.foamRequired&&!a.foamReady){delete remaining.schaum;delete remaining.zumischer;delete remaining.schaumrohr;}
 for(const k of a.supporting)remaining[k]=1;
 if(a.doorKit)remaining.cfixkoffer=1;
 for(const v of a.vs){
  if(!noWork){
   for(const [k,n] of Object.entries(remaining)){
    if(!L.loadAllowed(vdef(v),k))continue;
    const used=Math.min(Math.max(0,(v.load[k]||0)-(v.cleanTools?.[k]||0)),n);remaining[k]-=used;if(!used)continue;
    const kind=L.materialTreatment(k);c.report.materials[k]=(c.report.materials[k]||0)+used;
    // Local tools stay physically present, marked for cleaning; workshop items are exchanged.
    if(kind==='clean'){v.cleanTools??={};v.cleanTools[k]=(v.cleanTools[k]||0)+used;c.report.reusable[k]=(c.report.reusable[k]||0)+used;}
    else{v.load[k]-=used;if(kind==='consume'){v.pending??={};v.pending[k]=(v.pending[k]||0)+used;c.report.consumed[k]=(c.report.consumed[k]||0)+used;}else{v.dirty[k]=(v.dirty[k]||0)+used;c.report.reusable[k]=(c.report.reusable[k]||0)+used;}}
   }
   const usedWater=Math.min(v.water,waterRemaining);v.water-=usedWater;waterRemaining-=usedWater;c.report.waterUsed+=usedWater;
   spendFuel(v,L.fuelWork(vdef(v),v,Math.min(d.minutes,Math.max(0,(at-(c.workBaseAt||at))/60000)),usedWater>0));
   v.prepMinutes=L.aftercareMinutes(d,c.report);v.needsCleaning=true;
   v.condition=Math.max(10,v.condition-(variantFor(vdef(v),v.variant)?.era==='ddr'?4:variantFor(vdef(v),v.variant)?.era==='old'?3:2));
   for(const k of v.crew){const p=s.people.find(p=>p.id===k);if(p)p.experience++;}
  }
 }
 for(const v of s.vehicles.filter(v=>v.call===c.id&&!v.towedBy&&['assembling','enroute','onscene'].includes(v.status)))returnVehicle(s,c,v,at,!noWork&&v.status==='onscene');
 radioEvent(c,at,'Einsatzleitung · Abschluss',closingText(c.report));log(s,incidentName(c)+' abgeschlossen'+(noWork?' ('+(outcome==='false'?'Fehlalarm':'Abbruch')+')':'')+'.');
}
function refreshWork(s,c,at){
 const d=effectiveIncident(c),a=assess(s,c);
 if(a.doorKit&&!c.doorKitAnnounced){c.doorKitAnnounced=true;radioEvent(c,at,'Einsatzleitung · Lage','Zieh-Fix-Koffer und ausgebildete Einsatzkraft vor Ort. Der Koffer wird für die Türöffnung eingesetzt.');}
 if(c.actual==='false'){c.end=c.workBaseAt+d.minutes*minute;return;}
 const shortage=a.deficit>.3||a.foamRequired&&!a.foamReady||c.actual==='escalated'&&a.deficit>0;
 if(a.foamRequired&&c.foamNotice!==a.foamReady){c.foamNotice=a.foamReady;radioEvent(c,at,'Einsatzleitung · Lage',a.foamReady?'Schaumeinsatz möglich: Schaummittel, Zumischer und Schaumrohr vor Ort.':'Schaumeinsatz erforderlich. Mindestens eine Komponente fehlt; kein eigener Schaumeinsatz möglich.');}
 if(shortage&&!c.supportState){
  c.supportState='waiting';c.supportWaitExtended=false;c.supportDeadline=at+15*minute;
  radioEvent(c,at,'Einsatzleitung','Nachforderung: '+[...(a.crew<d.crew?['Einsatzkräfte: '+a.crew+' / '+d.crew]:[]),...a.missing,...a.qmiss.map(q=>'Qualifikation '+q)].join('; ')+'. Weitere eigene Fahrzeuge können innerhalb von 15 Minuten alarmiert werden; andernfalls unterstützt die Nachbarfeuerwehr.');
 }else if(!shortage&&['waiting','enroute'].includes(c.supportState)){
  radioEvent(c,at,'Einsatzleitung','Die eigenen nachalarmierten Kräfte decken den Bedarf. Keine weitere externe Unterstützung erforderlich.');
  c.supportState=null;c.supportDeadline=0;c.supportAt=0;c.external=c.external.filter(x=>x!=='Nachbarfeuerwehr');
 }
 // Recalculate from the phase start, not the latest arrival; add time for shortfalls.
 const factor=c.supportState==='arrived'?1+a.deficit*.25:1+a.deficit;
 c.end=Math.max(at+5*minute,(c.workBaseAt||at)+d.minutes*minute*factor*(a.supporting.length?.95:1));
 if(c.escalateAt)c.end=Math.max(c.end,c.escalateAt+minute);
 if(c.supportDeadline)c.end=Math.max(c.end,c.supportDeadline+20*minute);
 if(c.supportAt)c.end=Math.max(c.end,c.supportAt+5*minute);
}
function arrive(s,c,v,at){
 v.status='onscene';mirrorAttachment(s,v);spendFuel(v,L.fuelTrip(vdef(v),v,v.route?.km||km(station(s,v.station).pos,c.pos)*1.5,!!v.towId));
 if(c.phase==='done'){returnVehicle(s,c,v,at,false);return;}
 const first=!c.revealed||c.phase!=='working';c.revealed=true;c.phase='working';c.cancelAt=0;
 radioEvent(c,at,'Funk · Status 4',v.name+' hat die Einsatzstelle erreicht.');
 if(first){
  c.plan??=legacyPlan();c.actual=c.plan.outcome==='escalated'?'confirmed':c.plan.outcome;
  c.workBaseAt=at;
  if(c.plan.outcome==='escalated')c.escalateAt=at+c.plan.escalationDelay;
  const scene=outcomeScene(c);if(scene)c.scene=scene;
  if(c.actual==='false'){radioEvent(c,at,'Einsatzleitung · Lage',c.scene+' Kontrollzeit: '+c.plan.checkMinutes+' Minuten.');refreshWork(s,c,at);log(s,v.name+' an Einsatzstelle.');return;}
 }
 const a=assess(s,c);
 radioEvent(c,at,'Einsatzleitung · Lage',first?arrivalText(v,a,effectiveIncident(c),c):v.name+' verstärkt die Einsatzkräfte. Jetzt '+a.crew+' eigene Kräfte und '+a.motorCount+' Fahrzeuge vor Ort.');
 refreshWork(s,c,at);log(s,v.name+' an Einsatzstelle.');
}
function escalate(s,c,at){
 c.escalateAt=0;c.actual='escalated';c.currentKeyword=upgradeKeyword(c);c.workBaseAt=at;c.scene=outcomeScene(c);
 radioEvent(c,at,'Einsatzleitung · Lageänderung',c.scene+(c.currentKeyword!==lookup(incidents,c.type).name.split(' · ')[0]?' Einsatzstichwort erhöht auf '+c.currentKeyword+'.':' Einsatzstichwort bleibt '+c.currentKeyword+'.'));
 const alreadyWaiting=c.supportState==='waiting';refreshWork(s,c,at);
 if(alreadyWaiting&&c.supportState==='waiting'){
  const d=effectiveIncident(c),a=assess(s,c),needs=[...(a.crew<d.crew?['Einsatzkräfte: '+a.crew+' / '+d.crew]:[]),...a.missing,...a.qmiss.map(q=>'Qualifikation '+q)];
  radioEvent(c,at,'Einsatzleitung','Nachforderung aktualisiert: '+needs.join('; ')+'. Noch '+Math.max(0,Math.ceil((c.supportDeadline-at)/minute))+' Minuten bis zur externen Alarmierung.');
 }
}
function cancelCall(s,c,at){
 c.actual='cancelled';c.cancelAt=0;c.revealed=false;
 radioEvent(c,at,'Leitstelle · Einsatzabbruch','Nach erneuter Rücksprache besteht kein Handlungsbedarf. Alle alarmierten Fahrzeuge brechen den Einsatz ab.');
 finish(s,c,at);
}
function handleVehicleEvent(s,v,at){
 const status=v.status,c=s.calls.find(c=>c.id===v.call);
 if(status==='ordered'||status==='cleaning'||status==='maintenance'){
  if(status==='ordered')F.mail(s,'info','Fahrzeug geliefert',v.name+' steht an '+station(s,v.station).name+' zur Verfügung.',{},at);
  if(status==='maintenance')v.condition=100;
  v.status=status==='cleaning'&&v.limitedAfter?'limited':'ready';v.until=0;
  if(status==='cleaning'&&v.aftercareCall){const done=s.calls.find(x=>x.id===v.aftercareCall);if(done)radioEvent(done,at,'Funk · Status 2',v.name+(v.status==='limited'?' ist bedingt einsatzbereit.':' ist wieder einsatzbereit.'));delete v.aftercareCall;}
 }else if(status==='post'){restore(s,v,at);}
 else if(status==='assembling'){
  if(!c||c.phase==='done'){releaseVehicle(s,v,at,false);return;}
  v.status='enroute';v.driveStart=at;v.until=at+travelMs(v,station(s,v.station).pos,c.pos);mirrorAttachment(s,v);
  radioEvent(c,at,'Funk · Status 3',v.name+' ist ausgerückt und befindet sich auf Anfahrt.');
  if(c.plan?.cancel&&!c.revealed&&!c.cancelAt)c.cancelAt=at+Math.max(1000,Math.floor((v.until-at)*.5));
 }else if(status==='enroute'){
  if(!c){releaseVehicle(s,v,at,false);return;}arrive(s,c,v,at);
 }else if(status==='returning'){spendFuel(v,L.fuelTrip(vdef(v),v,v.route?.km||(c?km(station(s,v.station).pos,c.pos)*1.5:0),!!v.towId));const clean=!v.skipAftercare;if(c){radioEvent(c,at,clean?'Funk · Status 6':'Funk · Status 2',v.name+(clean?' ist an der Wache; Nachbereitung beginnt.':' ist an der Wache zurück.'));if(clean)v.aftercareCall=c.id;}releaseVehicle(s,v,at,clean);}
}
// Process all due transitions in chronological order, also when the game was closed.
function tickMissions(s,now){
 for(const c of s.calls)if(c.phase!=='done'&&!c.plan){c.plan=legacyPlan();if(c.phase==='working'){c.actual='confirmed';c.workBaseAt=c.at;if(c.nextSupport){c.supportState='enroute';c.supportAt=c.nextSupport;c.nextSupport=0;}}}
 let iterations=0;
 while(iterations++<10000){
  let event=null;const offer=(at,action)=>{if(Number.isFinite(at)&&at>0&&at<=now&&(!event||at<event.at))event={at,action};};
  for(const v of s.vehicles){
   if(v.towedBy)continue;
   if(['ordered','cleaning','maintenance','assembling','enroute','returning'].includes(v.status))offer(v.until,at=>handleVehicleEvent(s,v,at));
   else if(v.status==='post'&&s.aftercareMode!=='manual')offer(now,at=>handleVehicleEvent(s,v,at));
  }
  for(const c of s.calls){
   if(c.phase==='responding')offer(c.cancelAt,at=>cancelCall(s,c,at));
   if(c.phase!=='working')continue;
   offer(c.escalateAt,at=>escalate(s,c,at));
   offer(c.supportDeadline,at=>{
    if(!c.supportWaitExtended){
     const inbound=s.vehicles.filter(v=>v.call===c.id&&['assembling','enroute'].includes(v.status));
     if(inbound.length){
      const eta=Math.max(...inbound.map(v=>v.until+(v.status==='assembling'?travelMs(v,station(s,v.station).pos,c.pos):0)));
      c.supportWaitExtended=true;c.supportDeadline=Math.min(at+15*minute,Math.max(at+minute,eta+minute));
      radioEvent(c,at,'Leitstelle','Nachalarmierte eigene Kräfte sind unterwegs. Die Leitstelle wartet auf deren Eintreffen.');refreshWork(s,c,at);return;
     }
    }
    c.supportDeadline=0;c.supportState='enroute';c.supportAt=at+15*minute;
    if(!c.external.includes('Nachbarfeuerwehr'))c.external.push('Nachbarfeuerwehr');
    radioEvent(c,at,'Leitstelle','Nachbarfeuerwehr alarmiert. Voraussichtliche Ankunft in 15 Minuten.');refreshWork(s,c,at);
   });
   offer(c.supportAt,at=>{c.supportAt=0;c.supportState='arrived';radioEvent(c,at,'Leitstelle','Die angeforderte Nachbarfeuerwehr ist eingetroffen. Die weitere Abarbeitung wird unterstützt.');refreshWork(s,c,at);});
   offer(c.end,at=>finish(s,c,at));
  }
  if(!event)break;event.action(event.at);
 }
}
export function restore(s,v,at=time(s),actions=['clean','process','stock','water','fuel']){
 if(!['post','limited'].includes(v.status)||v.call||v.towedBy)throw Error('Keine Nachbereitung möglich.');
 const st=station(s,v.station);v.pending??={};v.dirty??={};let changed=false;
 if(actions.includes('clean')){v.cleanTools={};v.needsCleaning=false;changed=true;}
 if(actions.includes('process')){
  for(const [k,n] of Object.entries(v.dirty)){
   let count=Math.min(n,Math.max(0,capacity(st,'lager')-occupiedStock(s,st)));
   // Exchange clean reserves first if this frees enough space for the dirty equipment.
   if(actions.includes('stock')&&count<n&&L.loadAllowed(vdef(v),k)){
    const swap=Math.min(n-count,st.stock[k]||0);if(swap){st.stock[k]-=swap;v.load[k]=(v.load[k]||0)+swap;st.dirty[k]=(st.dirty[k]||0)+swap;v.dirty[k]-=swap;changed=true;}
   }
   if(count){st.dirty[k]=(st.dirty[k]||0)+count;v.dirty[k]-=count;v.pending[k]=(v.pending[k]||0)+count;changed=true;}
  }
  v.dirty=Object.fromEntries(Object.entries(v.dirty).filter(([,n])=>n>0));
 }
 if(actions.includes('stock'))for(const [k,n] of Object.entries(v.pending)){
  if(!L.loadAllowed(vdef(v),k))continue;
  const replacement=Math.min(n,st.stock[k]||0);if(!replacement)continue;
  st.stock[k]-=replacement;v.load[k]=(v.load[k]||0)+replacement;v.pending[k]-=replacement;changed=true;
 }
 if(actions.includes('water')&&v.water<vdef(v).water){v.water=vdef(v).water;changed=true;}
 const fuelDone=actions.includes('fuel')&&fuelPercent(v)<50&&topUpFuel(s,v,at,false);
 const planned=Math.max(v.prepMinutes||5,fuelDone?5:0),limited=!!(sum(v.pending)||sum(v.dirty)||sum(v.cleanTools)||v.needsCleaning||v.water<vdef(v).water);
 v.limitedAfter=limited;v.status='cleaning';v.until=at+planned*60000;v.prepMinutes=0;
 if(s.aftercareMode==='auto'&&actions.includes('process')&&!st.cleanEnd&&sum(st.dirty)){try{startMaterialCleaning(s,st,at);}catch{}}
}
export function startMaintenance(s,v,at=time(s)){
 if(!s.vehicles.includes(v)||!['ready','limited'].includes(v.status))throw Error('Fahrzeug nicht verfügbar.');
 if(!s.stations.some(st=>st.rooms.some(r=>r.type==='werkstatt')))throw Error('Fahrzeugwerkstatt erforderlich.');
 cost(s,500,'Wartung',v.name+' · Fahrzeugwartung');v.status='maintenance';v.until=at+P.maintenanceDuration(s,v.station);
}
export function startMaterialCleaning(s,st,at=time(s)){
 if(!s.stations.includes(st)||st.cleanEnd)throw Error('Aufbereitung läuft bereits.');
 const eligible=Object.fromEntries(Object.entries(st.dirty).filter(([k,n])=>n>0&&(!L.workshopFor(k)||st.rooms.some(r=>r.type===L.workshopFor(k)))));
 if(!sum(eligible))throw Error('Passende Werkstatt an diesem Standort erforderlich. Verschmutztes Material ggf. zur FTZ transportieren.');
 st.cleanBatch=eligible;for(const [k,n] of Object.entries(eligible))st.dirty[k]-=n;
 st.cleanEnd=at+P.materialDuration(s,st.id,eligible);
}
export function tick(s,now=time(s),allowAuto=true){F.tickEconomy(s,now);for(let t of s.training.filter(t=>t.end<=now)){let p=s.people.find(p=>p.id===t.p);if(p){p.q.push(t.k);if(t.k==='BE'||t.k==='CE')p.trailerLicense=t.k;p.busy=null;log(s,p.name+' hat '+lookup(courses,t.k).name+' abgeschlossen.');F.mail(s,'info','Lehrgang abgeschlossen',p.name+' hat '+(lookup(courses,t.k).name.startsWith('Lehrgang ')?'den ':'den Lehrgang ')+lookup(courses,t.k).name+' erfolgreich abgeschlossen.',{},t.end)}let a=s.people.find(p=>p.id===t.instructor);if(a)a.busy=null;}s.training=s.training.filter(t=>t.end>now);
 P.tickPersonnel(s,now);
 tickMissions(s,now);
 for(let st of s.stations){if(st.cleanEnd&&st.cleanEnd<=now){const batch=st.cleanBatch||st.dirty;for(let [k,n] of Object.entries(batch))st.stock[k]=(st.stock[k]||0)+n;if(!st.cleanBatch)st.dirty={};else st.dirty=Object.fromEntries(Object.entries(st.dirty).filter(([,n])=>n>0));delete st.cleanBatch;st.cleanEnd=0;}if(st.type!=='ftz'&&st.youth&&st.nextYouth<=now){addApplicant(s,person(st,false));st.nextYouth=now+P.youthInterval(s,st.id);}}
 // One regular application per elapsed 24-hour interval, including time spent offline.
 if(!s.applicantDaily||!Number.isFinite(s.nextApplicant))migrateGame(s);
 const eligible=s.stations.filter(st=>st.type!=='ftz');
 if(eligible.length)while(s.nextApplicant<=now){
  const at=s.nextApplicant;
  addApplicant(s,person(pick(eligible),Math.random()<.3,Math.floor(Math.random()*10)),at);
  s.nextApplicant=at+D;
  log(s,'Neuer Aufnahmeantrag eingegangen.');
 }
 tickLogistics(s,now);if(allowAuto&&s.active)automaticScheduleTick(s,now);s.lastTick=now;return s}
