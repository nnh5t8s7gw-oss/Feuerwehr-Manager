import {variantFor} from './vehicle-catalog.js?v=0.1.16';
import {D,H,vehicles,incidents,courses} from './data.js?v=0.1.16';
const uid=()=>Math.random().toString(36).slice(2,10);
const now=s=>Date.now()+s.offset;
const randomDays=(min,max)=> (min+Math.random()*(max-min))*D;
export const START_CAPITAL={takeover:100000,new:200000};
export const STATION_PRICES={local:50000,main:50000,ftz:500};
export const PAYOUTS={F01:350,F02:750,F03:1500,F04:3000,F05:4000,TH1:250,TH2:1000,TH3:2000,TH4:3500,GSL:5000};
export const rewardFor=d=>PAYOUTS[d.name.split(' · ')[0]]||0;
export const dailyVehicleCost=v=>{const d=vehicles.find(d=>d.id===v.type);const base=d?.category==='command'?25:d?.trailer?15:['fire','tank'].includes(d?.category)?75:100;return base+(variantFor(d,v.variant)?.era==='ddr'?25:variantFor(d,v.variant)?.era==='old'?15:0);};
export const dailyBudget=(s,at=now(s))=>{
 const stations=s.stations.filter(st=>st.type!=='ftz').length,ftz=s.stations.length-stations;
 const people=s.people.filter(p=>p.until<=at).length, supplied=s.vehicles.filter(v=>v.status!=='ordered'||v.until<=at);
 return {base:2000,stationIncome:stations*500,peopleIncome:people*25,stationCost:stations*150,vehicleCost:supplied.reduce((a,v)=>a+dailyVehicleCost(v),0),ftzCost:ftz*250,
 income:2000+stations*500+people*25,costs:stations*150+supplied.reduce((a,v)=>a+dailyVehicleCost(v),0)+ftz*250};
};
export function initEconomy(s,at=now(s)){
 if(!s.finance){s.finance={startBalance:s.money,started:at,nextDay:at+D,entries:[],nextGrant:at+randomDays(1,3),nextDonation:at+randomDays(3,7),event:null,eventAvailable:at,uncovered:0};}
 s.mail??=[];
 for(const a of s.applications||[]) syncApplicant(s,a,at);
 return s;
}
export function book(s,amount,category,label,at=now(s)){
 initEconomy(s,at);
 if(!Number.isFinite(amount)||s.money+amount<0)throw Error('Das verfügbare Guthaben reicht nicht aus.');
 if(amount===0)return;
 s.money+=amount;s.finance.entries.unshift({id:uid(),at,amount,category,label,balance:s.money}); 
}
export function mail(s,kind,title,body,extra={},at=now(s)){
 s.mail??=[];let m={id:uid(),kind,title,body,at,read:false,state:'open',...extra};s.mail.unshift(m);return m;
}
export function syncApplicant(s,p,at=now(s)){
 if(!s.mail?.some(m=>m.kind==='application'&&m.ref===p.id))
  mail(s,'application','Aufnahmeantrag: '+p.name,p.bio,{ref:p.id},at);
}
export function closeApplicant(s,p,state){
 const m=s.mail?.find(m=>m.kind==='application'&&m.ref===p.id);if(m){m.state=state;m.read=true;}
}
export const unreadMail=s=>(s.mail||[]).filter(m=>!m.read).length;
export function getGrant(s,category,at=now(s)){
 return s.mail?.find(m=>m.kind==='grant'&&m.state==='accepted'&&m.category===category&&m.expires>at);
}
export function grantAmount(s,category,price,at=now(s)){
 const m=getGrant(s,category,at);return m?Math.min(m.amount,Math.floor(price*.3)):0;
}
export function purchaseCost(s,price,category,label,grantCategory=null,at=now(s)){
 const grant=grantCategory?getGrant(s,grantCategory,at):null;
 const subsidy=grant?grantAmount(s,grantCategory,price,at):0;
 if(s.money<price-subsidy)throw Error('Das verfügbare Guthaben reicht nicht aus.');
 if(subsidy){book(s,subsidy,'Fördermittel',grant.title,at);grant.state='paid';grant.read=true;mail(s,'info','Fördermittel ausgezahlt',subsidy.toLocaleString('de-DE')+' € für '+label+' gutgeschrieben.',{},at);}
 book(s,-price,category,label,at);
}
export function offerGrant(s,at=now(s)){
 if(s.mail.some(m=>m.kind==='grant'&&['open','accepted'].includes(m.state)&&m.expires>at))return null;
 const g=[['vehicle','Fahrzeugbeschaffung',15000],['station','Wachenneubau',15000],['room','Gebäudeerweiterung',5000]][Math.floor(Math.random()*3)];
 return mail(s,'grant','Förderprogramm: '+g[1],'Die Kommune stellt einen Zuschuss von 30 % der nächsten passenden Beschaffung, maximal '+g[2].toLocaleString('de-DE')+' €, zur Verfügung. Erst beantragen, dann innerhalb der Frist beschaffen.',{category:g[0],amount:g[2],expires:at+7*D},at);
}
export function decideGrant(s,m,accept,at=now(s)){
 if(!s.mail.includes(m)||m.kind!=='grant'||m.state!=='open'||m.expires<=at)throw Error('Förderangebot nicht mehr verfügbar.');
 m.state=accept?'accepted':'declined';m.read=true;
}
export const coursePrice=(c,internal=false)=>Math.round((({TM:150,TUER:150,TF:250,SF:100,AGT:300,MA:350,TH:300,GF:500,ZF:750,VF:1000,JW:300,GW:350,AGW:350,AL:500,VEG:500,EV:500})[c.id]||750)*(internal ? 0.5 : 1));
export const usedPrice=d=>Math.round(d.price*.65);
export const salePrice=v=>Math.floor(vehicles.find(d=>d.id===v.type).price*.65*v.condition/100);
export function organizeEvent(s,at=now(s)){
 if(s.finance.event||s.finance.eventAvailable>at)throw Error('Eine Veranstaltung ist noch nicht möglich.');
 book(s,-500,'Veranstaltungen','Feuerwehrfest: Organisation',at);
 s.finance.event={end:at+6*H};s.finance.eventAvailable=at+7*D;
 mail(s,'info','Feuerwehrfest geplant','Das Fest endet in 6 Stunden. Die Einnahmen werden automatisch verbucht.',{},at);
}
export function tickEconomy(s,at=now(s)){
 initEconomy(s,at);
 const f=s.finance;
 // Offline-Tage werden beim nächsten Öffnen einzeln nachgebucht. Der bestehende Bestand ist die Berechnungsgrundlage.
 while(f.nextDay<=at){
  const day=f.nextDay,b=dailyBudget(s,day);
  book(s,b.income,'Kommunaler Zuschuss','Tageszuschuss (Grundbetrag, Wachen, Mitglieder)',day);
  const paid=Math.min(s.money,b.costs);
  book(s,-paid,'Betriebskosten','Tagesunterhalt (Wachen, Fahrzeuge, FTZ)',day);
  if(paid<b.costs){f.uncovered+=b.costs-paid;mail(s,'info','Betriebskosten nicht vollständig gedeckt','Das Spiel erlässt die nicht gedeckten '+(b.costs-paid)+' €; kein negativer Kontostand.',{},day);}
  f.nextDay+=D;
 }
 for(const m of s.mail)if(m.kind==='grant'&&['open','accepted'].includes(m.state)&&m.expires<=at)m.state='expired';
 if(f.nextGrant<=at){offerGrant(s,at);f.nextGrant=at+randomDays(3,6);}
 if(f.nextDonation<=at){const n=500+Math.floor(Math.random()*11)*100;book(s,n,'Spenden','Spende aus der Bevölkerung',at);mail(s,'info','Spende eingegangen',n.toLocaleString('de-DE')+' € wurden dem Feuerwehrhaushalt gutgeschrieben.',{},at);f.nextDonation=at+randomDays(5,10);}
 if(f.event&&f.event.end<=at){book(s,2500,'Veranstaltungen','Feuerwehrfest: Einnahmen',f.event.end);mail(s,'info','Feuerwehrfest abgeschlossen','2.500 € Einnahmen wurden gutgeschrieben. Nach den Organisationskosten bleiben 2.000 € Überschuss.',{},f.event.end);f.event=null;}
}
