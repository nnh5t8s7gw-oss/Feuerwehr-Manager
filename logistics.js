// Abstract game balance, not technical vehicle specifications.
import {items} from './data.js?v=0.1.18';
import {variantFor} from './vehicle-catalog.js?v=0.1.18';
const fire=['b','c','saugschlauch','rohr','verteiler','pumpe','schaum','zumischer','schaumrohr','steckleiter','pa','loeschpulver'];
const safety=['kegel','faltdreieck','licht'];
const tools=['halligan','axt','werkzeugkoffer','cfixkoffer'];
const oil=['besen','schaufel','fass','binder',...safety];
const all=items.filter(i=>i.id!=='psa').map(i=>i.id);
const special={
 'fwa-o':oil,'fwa-sch':['b','c','verteiler','saugschlauch',...safety],'tsa':['b','c','saugschlauch','rohr','verteiler','pumpe',...safety],
 'fwa-p':['loeschpulver',...safety],'fwa-l':['licht','stromerzeuger',...safety],'fwa-strom':['stromerzeuger',...safety],
 'fwa-v':safety,'fwa-boot':['trage','licht',...safety],
 'ab-a':['pa','licht'],'ab-w':['b','c','verteiler','rohr','saugschlauch','pumpe'],'ab-s':['schaum','zumischer','schaumrohr','b','c','rohr'],
 'ab-sch':['b','c','verteiler','saugschlauch'],'ab-r':['rettung','saege','trage',...tools,...safety],
 'ab-e':[...safety,'stromerzeuger'],'ab-au':['licht','stromerzeuger'],
 'gwa':['pa','licht'],'gwas':['pa','b','c','saugschlauch','licht'],'sw1000':['b','c','verteiler',...safety],'sw2000':['b','c','verteiler',...safety],'sw2000tr':['b','c','verteiler',...safety]
};
export function loadAllowed(d,k){
 if(!d||k==='psa'||!all.includes(k))return false;
 if(special[d.id])return special[d.id].includes(k)||Object.hasOwn(d.default,k);
 if(Object.hasOwn(d.default,k))return true;
 if(['logistics','module','trailer'].includes(d.category))return true;
 if(d.category==='fire')return [...fire,...safety,...tools,...oil,'saege','trage','stromerzeuger',...(d.id.startsWith('hlf')?['rettung','sprung']:[])].includes(k);
 if(d.category==='tank')return [...fire,...safety,...tools,'saege'].includes(k);
 if(d.category==='rescue')return [...tools,...oil,...safety,'rettung','saege','trage','stromerzeuger','sprung','pa','pumpe'].includes(k);
 if(d.category==='ladder')return [...tools,...safety,'trage','sprung','pa','steckleiter','b','c','rohr'].includes(k);
 return [...safety,'werkzeugkoffer','trage','faltdreieck'].includes(k);
}
export const materialTreatment=k=>['binder','schaum','loeschpulver'].includes(k)?'consume':['b','c','saugschlauch','pa'].includes(k)?'workshop':'clean';
export const workshopFor=k=>k==='pa'?'as':materialTreatment(k)==='workshop'?'schlauch':null;
export const materialSymbol={zumischer:'⇄',schaumrohr:'◉',besen:'▥',schaufel:'♠',fass:'▣',loeschpulver:'▤',stromerzeuger:'⚡'};
export const fuelSpec=(d,v={})=>{
 if(!d||d.trailer)return {capacity:0,per100:0,idle:0};
 const small=d.drive==='B',heavy=['tank','ladder','logistics'].includes(d.category);
 const era=variantFor(d,v.variant)?.era||'modern',mult=era==='ddr'?1.35:era==='old'?1.15:1;
 return {capacity:small?(d.seats<=3?60:80):heavy?220:180,per100:(small?12:heavy?34:29)*mult,idle:(small?1:3)*mult};
};
export const FUEL_PRICE=1.65;
export const fuelPercent=(d,v)=>{const cap=fuelSpec(d,v).capacity;return cap?100*(v.fuel??cap)/cap:100;};
export const fuelStatus=(d,v)=>fuelPercent(d,v)<10?'empty':fuelPercent(d,v)<25?'limited':fuelPercent(d,v)<50?'recommend':'full';
export const fuelTrip=(d,v,km,towing=false)=>fuelSpec(d,v).per100*Math.max(0,km)/100*(towing?1.2:1);
export const fuelWork=(d,v,mins,pump=false)=>fuelSpec(d,v).idle*Math.max(0,mins)/60*(pump?2.5:1);
const wlf=d=>d?.id==='wlf'||d?.id==='wlf3'||d?.id==='wlf4';
export function attachmentCompatible(d,a){
 if(!d||!a||d.trailer||!a.trailer)return false;
 if(a.category==='module')return wlf(d);
 if(a.category!=='trailer')return false;
 // Simplified game masses based on carrying capacity plus empty trailer.
 const mass=a.kg+450,limit=d.drive==='B'?(d.category==='command'&&d.seats<=3?1200:1800):['fire','tank','rescue','logistics'].includes(d.category)?3500:0;
 return limit>=mass;
}
export function attachLicense(p,d,a){
 if(a.category==='module')return d.drive==='C'&&p.license==='C';
 return d.drive==='C'?p.license==='C'&&p.trailerLicense==='CE':['BE','CE'].includes(p.trailerLicense);
}
export const aftercareMinutes=(d,report)=>!report||report.outcome==='false'||report.outcome==='cancelled'?0:
 (d.minutes>=130?15:d.minutes>=70?10:Object.values(report.materials||{}).some(n=>n>0)?5:2);
