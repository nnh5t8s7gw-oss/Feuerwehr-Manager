import {incidents} from './data.js?v=0.1.18';
export const FOAM_CHANCE={pkw:1,lkwbrand:1,wohnwagen:1,wohnmobil:1,container:.2,kleidercontainer:.2,flaeche:.2,veg:.2,basement:.2,industrial:1};
export const foamChance=type=>FOAM_CHANCE[type]||0;
export const OUTCOMES=['confirmed','minor','escalated','false'];
export const OUTCOME_LABELS={confirmed:'Meldung bestätigt',minor:'Geringere Lage',escalated:'Lage verschärft',false:'Fehlalarm',cancelled:'Einsatzabbruch'};
const lookup=k=>incidents.find(d=>d.id===k);
const fire=d=>d.name.startsWith('F');
export const incidentKeyword=c=>c.currentKeyword||lookup(c.type).name.split(' · ')[0];
const elevatedNames={b1:'Brandausbreitung im Freien',b2:'Gebäudebrand',container:'Containerbrand mit Ausbreitung',pkw:'Fahrzeugbrand mit Ausbreitung',flaeche:'Ausgedehnter Flächenbrand',rauchmelder:'Gebäudebrand',bma:'Gebäudebrand',th1:'Umfangreiche Ölspur',th2:'Verkehrsunfall mit erhöhtem Kräftebedarf',rd:'Umfangreiche Tragehilfe',veg:'Ausgedehnter Vegetationsbrand',ev:'Elektrofahrzeugbrand mit Ausbreitung'};
export const incidentName=c=>{const d=lookup(c.type);return incidentKeyword(c)+' · '+(c.currentKeyword?elevatedNames[c.type]||d.name.split(' · ')[1]:d.name.split(' · ')[1])};
export function probabilities(type){
 return type==='bma'?{confirmed:45,minor:15,escalated:10,false:30}:type==='rauchmelder'?{confirmed:50,minor:15,escalated:10,false:25}:{confirmed:65,minor:15,escalated:10,false:10};
}
export function makePlan(type,options={},random=Math.random){
 const p=probabilities(type),r=random()*100;
 const outcome=OUTCOMES.includes(options.outcome)?options.outcome:r<p.confirmed?'confirmed':r<p.confirmed+p.minor?'minor':r<p.confirmed+p.minor+p.escalated?'escalated':'false';
 return {outcome,cancel:outcome==='false'&&(options.cancel??random()<.2),factor:outcome==='minor'?.5+random()*.25:.85+random()*.3,escalationDelay:(5+Math.floor(random()*6))*60000,checkMinutes:5+Math.floor(random()*11),foam:typeof options.foam==='boolean'?options.foam:random()<foamChance(type)};
}
export const legacyPlan=()=>({outcome:'confirmed',legacy:true,cancel:false,factor:1,escalationDelay:0,checkMinutes:10});
const minor={
 b1:'Lediglich ein kleiner, bereits weitgehend erloschener Brand wird festgestellt.',
 b2:'Die Rauchentwicklung beschränkt sich auf einen kleinen Bereich. Die Lage ist unter Kontrolle.',
 container:'Der Brand beschränkt sich auf einen kleinen Teil des Containers.',
 pkw:'Am Fahrzeug ist nur eine begrenzte Rauchentwicklung feststellbar. Keine Ausbreitung.',
 flaeche:'Nur eine sehr kleine Vegetationsfläche ist betroffen.',
 rauchmelder:'Eine örtlich begrenzte Rauchentwicklung wird festgestellt. Der betreffende Bereich wird kontrolliert.',
 bma:'Die Auslösestelle weist eine örtlich begrenzte Rauchentwicklung auf. Weitere Bereiche sind nicht betroffen.',
 th1:'Die Verunreinigung betrifft nur einen kurzen Teil der Fahrbahn.',
 th2:'Ein kleinerer Verkehrsunfall wird festgestellt. Eine umfangreiche technische Rettung ist nicht erforderlich.',
 rd:'Vor Ort wird nur kurzfristige Unterstützung beim Transport benötigt.',
 veg:'Nur ein kleiner, abgegrenzter Teil der Vegetation ist betroffen.',
 ev:'Die Lage am Elektrofahrzeug bleibt räumlich begrenzt.'
};
const escalated={
 b1:'Die Lage hat sich ausgeweitet. Weitere Bereiche sind betroffen; zusätzliche Kräfte und Mittel werden benötigt.',
 b2:'Die Brandlage hat sich verschärft. Eine Person wird vermisst. Die Einsatzleitung fordert weitere Kräfte an.',
 container:'Der Brand hat auf die Umgebung übergegriffen. Weitere Kräfte werden benötigt.',
 pkw:'Die Brandlage hat sich auf die unmittelbare Umgebung ausgedehnt.',
 flaeche:'Die Vegetationsfläche hat sich vergrößert. Die Einsatzleitung meldet zusätzlichen Bedarf.',
 rauchmelder:'Die weitere Erkundung bestätigt eine zunehmende Brandlage im Gebäude.',
 bma:'Bei der weiteren Erkundung wird eine größere Brandlage im betroffenen Gebäude festgestellt.',
 th1:'Die Verunreinigung ist wesentlich umfangreicher als zunächst angenommen.',
 th2:'Der Personal- und Gerätebedarf am Verkehrsunfall ist höher als ursprünglich gemeldet.',
 rd:'Der Transport erfordert deutlich mehr Unterstützung als zunächst angenommen.',
 veg:'Die Vegetationsbrandlage hat sich ausgedehnt.',
 ev:'Die Brandlage am Elektrofahrzeug ist umfangreicher als zuerst angenommen.'
};
const falseTexts={
 b1:'Bei der Erkundung wird kein Brand festgestellt. Die gemeldete Rauchentwicklung war harmlos.',
 b2:'Die gemeldete Rauchentwicklung bestätigt sich nicht. Es besteht kein Brand.',
 container:'Der gemeldete Containerbrand bestätigt sich nicht. Kein Feuerwehreinsatz erforderlich.',
 pkw:'Der gemeldete Fahrzeugbrand bestätigt sich nicht. Keine Brandgefahr festgestellt.',
 flaeche:'Auf der gemeldeten Fläche wird kein Brand festgestellt.',
 rauchmelder:'Der Rauchmelder hat ohne Brandereignis ausgelöst. Die Kontrolle ergibt keinen Handlungsbedarf.',
 bma:'Die Brandmeldeanlage hat ohne Brandereignis ausgelöst. Die Einsatzstelle wird kontrolliert.',
 th1:'Auf der Fahrbahn wird keine relevante Verunreinigung festgestellt.',
 th2:'Die gemeldete Unfalllage bestätigt sich nicht. Die Feuerwehr ist nicht erforderlich.',
 rd:'Der Rettungsdienst meldet, dass keine Tragehilfe mehr erforderlich ist.',
 veg:'Die vermutete Brandlage in der Vegetation bestätigt sich nicht.',
 ev:'Die gemeldete Brandlage am Elektrofahrzeug bestätigt sich nicht.'
};
export function outcomeScene(c){return c.actual==='false'?falseTexts[c.type]||'Die gemeldete Lage bestätigt sich nicht.':c.actual==='minor'?(minor[c.type]||'Die Lage ist deutlich geringer als gemeldet. Die Einsatzleitung passt den Bedarf an.') :c.actual==='escalated'?(escalated[c.type]||'Die Lage hat sich verschärft. Weitere Kräfte und Mittel werden benötigt.'):null}
function baseIncident(c){
 const original=lookup(c.type);
 const factor=c.plan?.factor??1;
 if(c.actual==='false'||c.actual==='cancelled')return {...original,minutes:c.plan?.checkMinutes??10,need:{},quals:[],crew:0,water:0,vehicleMin:0,agt:0,vehicleGroups:[]};
 // Smoke detector and BMA may now genuinely indicate fire, not just a control mission.
 const base=(c.actual&&!c.plan?.legacy&&['rauchmelder','bma'].includes(c.type))?{...original,need:{c:3,pa:2,rohr:1,licht:1},quals:['AGT','GF'],water:600,crew:6}:original;
 if(c.actual==='minor')return {...base,minutes:Math.max(8,Math.round(base.minutes*factor)),crew:Math.max(2,Math.ceil(base.crew*.5)),need:Object.fromEntries(Object.entries(base.need).filter(([k])=>c.type!=='th2'||k!=='rettung').map(([k,n])=>[k,Math.max(1,Math.ceil(n*.5))])),water:Math.ceil((base.water||0)*.5),quals:base.quals.filter(q=>q!=='TH'||c.type!=='th2'),vehicleMin:base.vehicleMin?Math.max(1,Math.ceil(base.vehicleMin*.5)):0,agt:base.agt?Math.ceil(base.agt*.5):0};
 if(c.actual==='escalated'){
  const isFire=fire(base),need=Object.fromEntries(Object.entries(base.need).map(([k,n])=>[k,Math.max(n+1,Math.ceil(n*1.7))]));
  if(isFire){need.b=Math.max(need.b||0,4);need.c=Math.max(need.c||0,4);need.rohr=Math.max(need.rohr||0,2);if(!['flaeche','veg'].includes(c.type))need.pa=Math.max(need.pa||0,4);}
  else need.licht=Math.max(need.licht||0,2);
  return {...base,minutes:Math.round(base.minutes*factor*1.35),crew:Math.max(9,base.crew+3),need,water:isFire?Math.max(1200,Math.ceil((base.water||0)*1.5)):0,quals:[...new Set([...base.quals,'GF',...(isFire&&!['flaeche','veg'].includes(c.type)?['AGT']:[])])],vehicleMin:Math.max(2,(base.vehicleMin||1)+1),agt:isFire&&!['flaeche','veg'].includes(c.type)?Math.max(4,(base.agt||0)+2):0};
 }
 return {...base,minutes:Math.round(base.minutes*factor)};
}
export function planningIncident(d){
 if(foamChance(d.id)!==1)return d;
 return {...d,need:{...d.need,schaum:Math.max(d.id==='lkwbrand'||d.id==='industrial'?3:1,d.need.schaum||0),zumischer:1,schaumrohr:1}};
}
export function effectiveIncident(c){
 let d=baseIncident(c);
 if(!c.actual||c.actual==='false'||c.actual==='cancelled')return d;
 let need={...d.need},water=d.water||0;
 if(c.type==='b1'&&c.actual==='confirmed'&&!c.plan?.legacy){
  const scene=c.scene||'';
  if(scene.includes('Mülltonne')){need.c=1;water=80;}
  else if(scene.includes('Busch')){need.c=2;water=250;}
  else if(scene.includes('Abfallcontainer')){need.c=2;water=600;}
  else {need.c=2;water=300;}
 }
 const foam=c.plan?.foam??false;
 if(foam){need.schaum=Math.max(need.schaum||0,c.type==='lkwbrand'||c.type==='industrial'?3:c.actual==='escalated'?2:1);need.zumischer=1;need.schaumrohr=1;}
 else if(!c.plan?.legacy)delete need.schaum;
 return {...d,need,water,foam};
}
export function upgradeKeyword(c){const k=lookup(c.type).name.split(' · ')[0];return ({F01:'F02',F02:'F03',F03:'F04',TH1:'TH2',TH2:'TH3',TH3:'TH4'})[k]||k;}
