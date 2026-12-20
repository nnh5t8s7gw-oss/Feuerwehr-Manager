import * as F from './economy.js?v=0.1.8-r2';
import {chooseLocation,canLocate} from './locations.js?v=0.1.8-r2';
import {travelMs} from './routing.js?v=0.1.8-r2';
import {radioEvent,arrivalText,closingText,markRead,chooseScene} from './radio.js?v=0.1.8-r2';
import {H,D,rooms,items,vehicles,courses,incidents,jobs,first,last,locs} from './data.js?v=0.1.8-r2';
export const id=()=>Math.random().toString(36).slice(2,10);
export const pick=a=>a[Math.floor(Math.random()*a.length)];
export const lookup=(a,k)=>a.find(x=>x.id===k);
export const sum=o=>Object.values(o||{}).reduce((a,b)=>a+b,0);
export const time=s=>Date.now()+s.offset;
export const station=(s,k)=>s.stations.find(x=>x.id===k);
export const vdef=v=>lookup(vehicles,v.type);
export const capacity=(st,r)=>st.rooms.filter(x=>x.type===r||r==='lager'&&x.type==='lagerGross').reduce((n,x)=>n+(lookup(rooms,x.type)?.cap||1),0);
export const members=(s,k)=>s.people.filter(p=>p.station===k);
export const fleet=(s,k)=>s.vehicles.filter(v=>v.station===k);
export const distance=(a,b)=>111*Math.hypot(a[0]-b[0],(a[1]-b[1])*Math.cos(a[0]*Math.PI/180));
export const cost=(s,n,category='Sonstiges',label='Ausgabe')=>F.book(s,-n,category,label);
export function log(s,msg){s.log.unshift({at:time(s),msg});s.log=s.log.slice(0,100)}
export function person(st,qualified=false,i=0){
 let j=pick(jobs), q=qualified?['TM','SF',...(i%3===0?['TF','GF']:[]),...(i%3===1?['MA']:[]),...(i%2===0?['AGT']:[]),...(i%5===0?['TH']:[])]:[];
 return {id:id(),name:pick(first)+' '+pick(last),age:20+Math.floor(Math.random()*40),job:j[0],start:j[1],end:j[2],release:j[3],license:i%3===1?'C':'B',q,station:st.id,home:[st.pos[0]+(Math.random()-.5)*.025,st.pos[1]+(Math.random()-.5)*.025],work:[st.pos[0]+(Math.random()-.5)*.12,st.pos[1]+(Math.random()-.5)*.12],experience:qualified?Math.floor(Math.random()*50):0,until:0,injured:0,vacation:0,busy:null,joined:Date.now(),bio:'Möchte sich ehrenamtlich engagieren. '+(qualified?'Bringt praktische Feuerwehrerfahrung mit.':'Interessiert sich für die Arbeit der Feuerwehr.')};
}
export function newStation(s,name,type,pos){if((type==='ftz'||type==='main')&&s.stations.some(x=>x.type===type))throw Error('Dieser Gebäudetyp ist bereits vorhanden.');let st={id:id(),name,type,pos:[...pos],rooms:[],stock:{},dirty:{},youth:false,nextYouth:0};s.stations.push(st);return st}
export function renameStation(s,st,name){name=String(name??'').trim();if(!name||name.length>80)throw Error('Bitte einen Wachennamen mit 1–80 Zeichen eingeben.');if(!s.stations.includes(st))throw Error('Wache nicht gefunden.');st.name=name;return st}
export function migrateGame(s){
 let fresh=!s.finance; F.initEconomy(s);for(let c of s.calls){if(c.readCount==null)markRead(c);if(fresh&&c.phase==='done'&&c.report)c.report.reward??=0;if(!c.scene&&c.phase==='alarm')c.scene=chooseScene(c.type,c.kind);}
 if(fresh){for(let v of s.vehicles){if(v.status==='post')restore(s,v);if(v.status==='cleaning')v.until=Math.min(v.until,time(s)+5*60000);}F.mail(s,'info','Update Alpha 0.1.7','Das bestehende Guthaben bleibt erhalten. Ab jetzt werden Buchungen erfasst; tägliche Zuschüsse und Kosten beginnen nach 24 Stunden.');}
 // Adopt the 24-hour schedule once, retaining earlier scheduled arrivals.
 if(!s.applicantDaily||!Number.isFinite(s.nextApplicant)){
  const at=time(s), lastMail=(s.mail||[]).filter(m=>m.kind==='application'&&Number.isFinite(m.at)).reduce((latest,m)=>Math.max(latest,m.at),-Infinity);
  const anchor=Number.isFinite(lastMail)?lastMail:Number.isFinite(s.lastTick)?s.lastTick:at;
  s.nextApplicant=Math.min(Number.isFinite(s.nextApplicant)?s.nextApplicant:Infinity,anchor+D,at+D);
  s.applicantDaily=true;
 }
 return s;
}
export function equipStation(s,st){
 st.rooms=['halle','spind','lager','kleider','buero'].map((type,i)=>({id:id(),type,x:i,y:0}));
 st.stock={psa:1,b:8,c:8,pa:4,rohr:2,verteiler:1,kegel:4,binder:3,trage:1};
 for(let i=0;i<9;i++){let p=person(st,true,i);p.home=[st.pos[0]+(Math.random()-.5)*.004,st.pos[1]+(Math.random()-.5)*.004];p.work=[...p.home];p.release=true;p.joined=time(s);s.people.push(p);}
}
export function buildStation(s,name,type,pos){
 if(!Object.hasOwn(F.STATION_PRICES,type))throw Error('Unbekannter Gebäudetyp.');
 name=String(name).trim();if(!name||name.length>80)throw Error('Bitte einen Wachennamen mit 1–80 Zeichen eingeben.');
 if((type==='ftz'||type==='main')&&s.stations.some(x=>x.type===type))throw Error('Dieser Gebäudetyp ist bereits vorhanden.');
 F.purchaseCost(s,F.STATION_PRICES[type],'Gebäude',name+' errichtet',type==='ftz'?null:'station');
 let st=newStation(s,name,type,pos);
 if(type!=='ftz')equipStation(s,st);else st.rooms=[{id:id(),type:'schule',x:0,y:0},{id:id(),type:'buero',x:1,y:0},{id:id(),type:'lagerGross',x:2,y:0}];
 F.mail(s,'info',name+' fertiggestellt',type==='ftz'?'Die Feuerwehrtechnische Zentrale steht zur Verfügung.':'Die Wache ist sofort nutzbar. Neun ausgebildete Feuerwehrangehörige stehen bereit.');
 log(s,name+' errichtet.');return st;
}
export function addApplicant(s,p,at=time(s)){s.applications.push(p);F.syncApplicant(s,p,at);return p;}
export function reject(s,p){if(!s.applications.includes(p))throw Error('Antrag bereits bearbeitet.');s.applications=s.applications.filter(x=>x.id!==p.id);F.closeApplicant(s,p,'declined');log(s,p.name+' abgelehnt.');}

export function startupAlarm(s,session,wallNow=Date.now()){if(session.done||wallNow<session.due||!s.active)return null;session.done=true;const c=createCall(s);s.nextCall=time(s)+(1+Math.random()*5)*H;return c}
export function createGame(city='Hettstedt',pos=locs.Hettstedt,mode='takeover'){
 let s={version:1,city,pos:[...pos],zoom:13,offset:0,money:F.START_CAPITAL[mode]??F.START_CAPITAL.takeover,active:true,stations:[],people:[],vehicles:[],applications:[],training:[],calls:[],aao:{},alarmMode:'manual',crewMode:'auto',log:[],nextCall:Date.now()+20*60000,nextApplicant:Date.now()+D,applicantDaily:true,lastTick:Date.now(),external:true};
 let st=newStation(s,'Hauptwehr '+city,'main',pos);
 if(mode==='takeover'){st.rooms=['halle','halle','spind','spind','schule','hof','lager','kleider','buero','funk','werkstatt','schlauch','as'].map((type,i)=>({id:id(),type,x:i%5,y:Math.floor(i/5)}));st.stock={psa:8,b:12,c:10,pa:4,rohr:3,kegel:8,binder:5,trage:1};for(let i=0;i<15;i++){let p=person(st,true,i);if(i<9){p.home=[st.pos[0]+(Math.random()-.5)*.008,st.pos[1]+(Math.random()-.5)*.008];p.work=[...p.home];p.release=true;}s.people.push(p);}let v=makeVehicle(st,'hlf',true);v.condition=68;s.vehicles.push(v);s.aao.b1=[v.id];s.aao.b2=[v.id];}else{equipStation(s,st);s.applications.push(person(st,false,0),person(st,true,1),person(st,true,3));}
 F.initEconomy(s);F.mail(s,'info','Willkommen in '+city,'Dein Feuerwehrhaushalt steht bereit. Zuschüsse und Betriebskosten werden alle 24 Stunden gebucht.');log(s,'Spielstand erstellt. Willkommen in '+city+'.');return s;
}
export function addRoom(s,st,type,x,y){let r=lookup(rooms,type);if(!r||r.main&&st.type==='local')throw Error('Hier nicht verfügbar.');if(st.rooms.some(r=>r.x===x&&r.y===y))throw Error('Feld bereits belegt.');F.purchaseCost(s,r.price,'Gebäude',st.name+' · '+r.name,'room');st.rooms.push({id:id(),type,x,y});}
export function makeVehicle(st,type,loaded=false){let d=lookup(vehicles,type);return {id:id(),type,station:st.id,name:d.name,load:loaded?{...d.default}:{},status:'ready',until:0,condition:100,min:Math.min(d.seats, d.seats>=6?6:d.seats),wait:5,requireAGT:false,crew:[],call:null,dirty:{},water:d.water}}
export function renameVehicle(s,v,name){name=String(name??'').trim();if(!name||name.length>80)throw Error('Bitte einen Funkrufnamen mit 1–80 Zeichen eingeben.');if(!s.vehicles.includes(v))throw Error('Fahrzeug nicht gefunden.');v.name=name;return v;}
export function buyVehicle(s,st,type,loaded=true,used=false){
 let d=lookup(vehicles,type);if(!d)throw Error('Unbekannter Fahrzeugtyp.');if(st.type==='ftz'&&d.seats>0)throw Error('Einsatzfahrzeuge an einer Feuerwache stationieren.');
 if(fleet(s,st.id).length>=capacity(st,'halle'))throw Error('Kein freier Stellplatz.');
 F.purchaseCost(s,used?F.usedPrice(d):d.price,'Fahrzeuge',(used?'Gebraucht: ':'Neufahrzeug: ')+d.name+' · '+st.name,'vehicle');
 let v=makeVehicle(st,type,true);if(used)v.condition=55+Math.floor(Math.random()*21);v.status='ordered';v.until=time(s)+H;s.vehicles.push(v);log(s,d.name+' bestellt.');return v;
}
export function sellVehicle(s,v){
 if(!s.vehicles.includes(v)||!['ready','limited'].includes(v.status)||v.call||v.crew.length)throw Error('Nur freie, gelieferte Fahrzeuge können verkauft werden.');
 const n=F.salePrice(v);F.book(s,n,'Fahrzeugverkauf',v.name+' verkauft');s.vehicles=s.vehicles.filter(x=>x!==v);for(const k in s.aao)s.aao[k]=s.aao[k].filter(x=>x!==v.id);log(s,v.name+' verkauft.');
}
export function purchase(s,st,k,n){if(!Number.isInteger(n)||n<1)throw Error('Ungültige Menge.');if(!capacity(st,'lager'))throw Error('Materiallager erforderlich.');if(sum(st.stock)+sum(st.dirty)+n>capacity(st,'lager'))throw Error('Lager voll.');cost(s,lookup(items,k).price*n,'Material',n+' × '+lookup(items,k).name+' · '+st.name);st.stock[k]=(st.stock[k]||0)+n;}
export function moveLoad(s,v,k,delta){let st=station(s,v.station),d=vdef(v),it=lookup(items,k);if(!['ready','limited'].includes(v.status))throw Error('Fahrzeug derzeit nicht verfügbar.');if(delta>0&&(st.stock[k]||0)<delta)throw Error('Nicht genug Material im Lager.');if((v.load[k]||0)+delta<0)throw Error('Nicht auf dem Fahrzeug.');let next={...v.load,[k]:(v.load[k]||0)+delta};let w=Object.entries(next).reduce((a,[k,n])=>a+lookup(items,k).kg*n,0),l=Object.entries(next).reduce((a,[k,n])=>a+lookup(items,k).l*n,0);if(w>d.kg||l>d.l)throw Error('Beladungsgrenze überschritten.');if(delta<0&&sum(st.stock)-delta>capacity(st,'lager'))throw Error('Lager voll.');v.load=next;st.stock[k]=(st.stock[k]||0)-delta;if(delta>0&&v.pending?.[k]){v.pending[k]=Math.max(0,v.pending[k]-delta);}}
export function accept(s,p,st){if(!s.applications.includes(p))throw Error('Antrag bereits bearbeitet.');if(st.type==='ftz')throw Error('Mitglieder einer Feuerwache zuweisen.');if(members(s,st.id).length>=capacity(st,'spind'))throw Error('Kein freier Spind.');if(!st.rooms.some(r=>r.type==='kleider')||(st.stock.psa||0)<1)throw Error('Kleiderkammer und 1 PSA im Lager erforderlich.');st.stock.psa--;p.station=st.id;p.until=time(s)+D;p.joined=time(s);s.people.push(p);s.applications=s.applications.filter(x=>x.id!==p.id);F.closeApplicant(s,p,'approved');log(s,p.name+' aufgenommen – 24 Stunden Eingliederung.')}
export function available(s,p,at=time(s)){if(p.until>at||p.injured>at||p.vacation>at||p.busy)return false;let d=new Date(at),h=d.getHours()+d.getMinutes()/60;let working=d.getDay()%6!==0&&p.start>=0&&(p.start<p.end?h>=p.start&&h<p.end:h>=p.start||h<p.end);return !working||p.release&&distance(p.work,station(s,p.station).pos)<6}
export function train(s,p,k){let c=lookup(courses,k);if(p.busy||p.until>time(s)||p.injured>time(s)||p.vacation>time(s))throw Error('Mitglied nicht verfügbar.');if(p.q.includes(k)||!c.req.every(q=>p.q.includes(q)))throw Error('Voraussetzungen nicht erfüllt.');let main=s.stations.find(x=>x.type==='main'),ftz=s.stations.find(x=>x.type==='ftz');let facility=c.place==='ftz'?ftz:c.place==='both'?(ftz||main):main;if(c.place!=='land'&&(!facility||!facility.rooms.some(r=>r.type==='schule')))throw Error('Passende Ausbildungsstätte mit Schulungsraum erforderlich.');let instructor=s.people.find(x=>x.q.includes('A_'+(k==='TF'?'TM':k))&&x.id!==p.id&&available(s,x));cost(s,F.coursePrice(c,c.place!=='land'&&!!instructor),'Ausbildung',p.name+' · '+c.name);let tr={id:id(),p:p.id,k,end:time(s)+c.days*D,instructor:c.place!=='land'?instructor?.id:null};p.busy=tr.id;if(tr.instructor)instructor.busy=tr.id;s.training.push(tr);log(s,p.name+' beginnt '+c.name);}
export function createCall(s,k){let eligible=incidents.filter(i=>!i.unlock||s.people.some(p=>p.q.includes(i.unlock)));let d=k?lookup(eligible,k):pick(eligible.filter(i=>canLocate(s,i.id)));if(!d)throw Error('Einsatz noch nicht freigeschaltet.');let call={id:id(),type:d.id,at:time(s),...chooseLocation(s,d.id),scene:null,phase:'alarm',readCount:0,info:false,revealed:false,vehicles:[],end:0,report:null,external:d.external?[d.external]:[],nextSupport:0};call.scene=chooseScene(d.id,call.kind);s.calls.unshift(call);log(s,'Alarm: '+d.name);if(s.alarmMode==='auto'){for(let vid of s.aao[d.id]||[]){try{dispatch(s,call,s.vehicles.find(v=>v.id===vid))}catch{}}}return call}
export function dispatch(s,c,v,chosen=null){if(!v||!['ready','limited'].includes(v.status)||vdef(v).trailer||v.condition<20||c.phase==='done')throw Error('Fahrzeug nicht alarmierbar.');let at=time(s),st=station(s,v.station),def=vdef(v),pool=members(s,v.station).filter(p=>available(s,p,at)&&p.q.includes('TM')&&(!chosen||chosen.includes(p.id)));
 let h=new Date(at).getHours();pool=pool.filter(p=>{let working=new Date(at).getDay()%6!==0&&p.start>=0&&(p.start<p.end?h>=p.start&&h<p.end:h>=p.start||h<p.end);return distance(working?p.work:p.home,st.pos)*2+1<=v.wait});const driver=pool.find(p=>p.q.includes('MA')&&(def.drive==='B'||p.license==='C'));const leader=pool.find(p=>p.id!==driver?.id&&(p.q.includes('GF')||def.seats<=3&&p.q.includes('TF')));if(!driver||!leader)throw Error('Maschinist/Fahrer oder Einheitsführer fehlt.');
 let sorted=pool.filter(p=>p.id!==driver.id&&p.id!==leader.id).sort((a,b)=>Number(b.q.includes('AGT'))-Number(a.q.includes('AGT')));let crew=[driver,leader,...sorted].slice(0,def.seats);if(crew.length<v.min)throw Error('Mindestbesatzung nicht verfügbar.');if(v.requireAGT&&crew.filter(p=>p.q.includes('AGT')).length<2)throw Error('Atemschutzbesatzung fehlt.');
 let arrival=p=>{let h=new Date(at).getHours(),working=new Date(at).getDay()%6!==0&&p.start>=0&&(p.start<p.end?h>=p.start&&h<p.end:h>=p.start||h<p.end);return Math.max(1,distance(working?p.work:p.home,st.pos)*2+1)};let delay=Math.max(...crew.map(arrival))*60000;if(delay>v.wait*60000)throw Error('Besatzung erreicht die Wache nicht innerhalb der Wartezeit.');crew.forEach(p=>p.busy=v.id);v.crew=crew.map(p=>p.id);v.status='assembling';v.until=at+delay;v.call=c.id;v.route=null;v.driveStart=null;radioEvent(c,at,'Alarmierung',v.name+' wurde mit '+crew.length+' Kräften alarmiert. Die Mannschaft sammelt sich an der Wache.');c.vehicles.push(v.id);if(c.phase==='alarm')c.phase='responding';log(s,v.name+' alarmiert ('+crew.length+' Kräfte).');}
export function assess(s,c){let d=lookup(incidents,c.type),vs=c.vehicles.map(k=>s.vehicles.find(v=>v.id===k)).filter(v=>v?.status==='onscene'),ps=vs.flatMap(v=>v.crew.map(k=>s.people.find(p=>p.id===k))).filter(Boolean),mat={};for(let v of vs)for(let [k,n] of Object.entries(v.load))mat[k]=(mat[k]||0)+n;let missing=Object.entries(d.need).filter(([k,n])=>(mat[k]||0)<n).map(([k,n])=>lookup(items,k).name+': '+(mat[k]||0)+' / '+n);let qmiss=d.quals.filter(q=>!ps.some(p=>p.q.includes(q)));let water=vs.reduce((a,v)=>a+v.water,0);let deficit=missing.length*.23+qmiss.length*.25+Math.max(0,d.crew-ps.length)*.13;if(d.water&&water<d.water){missing.push('Löschwasser: '+water+' / '+d.water+' l');deficit+=.25}return {missing,qmiss,crew:ps.length,deficit,vs,ps,mat}}
export function finish(s,c,at){if(c.phase==='done')return;let a=assess(s,c),d=lookup(incidents,c.type);c.phase='done';c.finished=at;let hurt=a.ps.find(p=>a.deficit>.5&&Math.random()<.12);if(hurt)hurt.injured=at+12*H;c.report={missing:a.missing,qmiss:a.qmiss,crew:a.crew,injured:hurt?.name||null,quality:Math.max(20,Math.round(100-a.deficit*45)),duration:Math.round((at-c.at)/60000),external:c.external,reward:F.rewardFor(d)};F.book(s,c.report.reward,'Einsatzvergütung',d.name,at);for(let v of a.vs){let st=station(s,v.station);for(let [k,n] of Object.entries(d.need)){let used=Math.min(v.load[k]||0,n);if(['b','c','pa','binder','schaum'].includes(k)&&used){v.load[k]-=used;if(!['binder','schaum'].includes(k))v.dirty[k]=(v.dirty[k]||0)+used;else{v.pending??={};v.pending[k]=(v.pending[k]||0)+used;}}}v.water=Math.max(0,v.water-(d.water||0));v.condition=Math.max(10,v.condition-2);v.status='returning';v.driveStart=at;v.until=at+travelMs(v,st.pos,c.pos,true);v.crew.forEach(k=>{let p=s.people.find(p=>p.id===k);if(p)p.experience++})}radioEvent(c,at,'Einsatzleitung · Abschluss',closingText(c.report));log(s,d.name+' abgeschlossen.')}
export function restore(s,v,at=time(s)){
 if(!['post','limited'].includes(v.status))throw Error('Keine Nachbereitung möglich.');
 const st=station(s,v.station);v.pending??={};
 for(const [k,n] of Object.entries(v.dirty||{})){v.pending[k]=(v.pending[k]||0)+n;st.dirty[k]=(st.dirty[k]||0)+n;}
 for(const [k,n] of Object.entries(v.pending)){
  const replacement=Math.min(n,st.stock[k]||0);st.stock[k]=(st.stock[k]||0)-replacement;v.load[k]=(v.load[k]||0)+replacement;v.pending[k]-=replacement;
 }
 v.limitedAfter=Object.values(v.pending).some(n=>n>0);v.dirty={};v.water=vdef(v).water;v.status='cleaning';v.until=at+5*60000;
}
export function tick(s,now=time(s),allowAuto=true){F.tickEconomy(s,now);for(let t of s.training.filter(t=>t.end<=now)){let p=s.people.find(p=>p.id===t.p);if(p){p.q.push(t.k);p.busy=null;log(s,p.name+' hat '+lookup(courses,t.k).name+' abgeschlossen.');F.mail(s,'info','Lehrgang abgeschlossen',p.name+' hat den Lehrgang '+lookup(courses,t.k).name+' erfolgreich abgeschlossen.',{},t.end)}let a=s.people.find(p=>p.id===t.instructor);if(a)a.busy=null;}s.training=s.training.filter(t=>t.end>now);
 for(let v of s.vehicles){if(v.until>now)continue;if(v.status==='ordered'||v.status==='cleaning'||v.status==='maintenance'){if(v.status==='ordered')F.mail(s,'info','Fahrzeug geliefert',v.name+' steht an '+station(s,v.station).name+' zur Verfügung.',{},v.until);if(v.status==='maintenance')v.condition=100;v.status=v.status==='cleaning'&&v.limitedAfter?'limited':'ready';v.until=0;}else if(v.status==='assembling'){let c=s.calls.find(c=>c.id===v.call);v.status='enroute';v.driveStart=v.until;v.until+=travelMs(v,station(s,v.station).pos,c.pos);radioEvent(c,v.driveStart,'Funk · Status 3',v.name+' ist ausgerückt und befindet sich auf Anfahrt.');}if(v.status==='enroute'&&v.until<=now){let c=s.calls.find(c=>c.id===v.call);let arrived=v.until;v.status='onscene';if(c.phase==='done'){v.status='returning';v.driveStart=arrived;v.until=arrived+travelMs(v,station(s,v.station).pos,c.pos,true);continue;}c.revealed=true;c.phase='working';let a=assess(s,c);radioEvent(c,arrived,'Funk · Status 4',v.name+' hat die Einsatzstelle erreicht.');radioEvent(c,arrived,'Einsatzleitung · Lage',arrivalText(v,a,lookup(incidents,c.type),c));c.end=arrived+lookup(incidents,c.type).minutes*60000*(1+a.deficit);if(a.deficit>.3&&!c.external.includes('Nachbarfeuerwehr')){c.external.push('Nachbarfeuerwehr');c.nextSupport=arrived+15*60000;radioEvent(c,arrived,'Einsatzleitung','Aufgrund des festgestellten Kräfte- oder Materialbedarfs wird die Nachbarfeuerwehr zur Unterstützung angefordert.');}log(s,v.name+' an Einsatzstelle.');}if(v.status==='returning'&&v.until<=now){v.crew.forEach(k=>{let p=s.people.find(p=>p.id===k);if(p)p.busy=null});v.crew=[];v.call=null;let back=v.until;v.status='post';restore(s,v,back);if(v.until<=now){v.status=v.limitedAfter?'limited':'ready';v.until=0;}}else if(v.status==='post'){restore(s,v,now);}}
 for(let c of s.calls.filter(x=>x.phase==='working')){if(c.nextSupport&&c.nextSupport<=now){radioEvent(c,c.nextSupport,'Leitstelle','Die angeforderte externe Unterstützung ist eingetroffen. Die weitere Abarbeitung wird entsprechend angepasst.');c.nextSupport=0;c.end=Math.min(c.end,c.at+(lookup(incidents,c.type).minutes+40)*60000);log(s,'Externe Unterstützung eingetroffen.')}if(c.end<=now)finish(s,c,c.end);}
 for(let st of s.stations){if(st.cleanEnd&&st.cleanEnd<=now){for(let [k,n] of Object.entries(st.dirty))st.stock[k]=(st.stock[k]||0)+n;st.dirty={};st.cleanEnd=0;}if(st.youth&&st.nextYouth<=now){addApplicant(s,person(st,false));st.nextYouth=now+7*D;}}
 // One regular application per elapsed 24-hour interval, including time spent offline.
 if(!s.applicantDaily||!Number.isFinite(s.nextApplicant))migrateGame(s);
 const eligible=s.stations.filter(st=>st.type!=='ftz');
 if(eligible.length)while(s.nextApplicant<=now){
  const at=s.nextApplicant;
  addApplicant(s,person(pick(eligible),Math.random()<.3,Math.floor(Math.random()*10)),at);
  s.nextApplicant=at+D;
  log(s,'Neuer Aufnahmeantrag eingegangen.');
 }
 if(allowAuto&&s.active&&s.nextCall<=now){if(s.calls.filter(c=>c.phase!=='done').length<3)createCall(s);s.nextCall=now+(1+Math.random()*5)*H;}if(!s.active)s.nextCall=now+20*60000;s.lastTick=now;return s}
