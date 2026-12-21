import {incidents} from './data.js?v=0.1.18';
// Pure, transport-independent event view for a future server-side Web Push sender.
// Keys are stable across save/reload; a backend must persist its own delivered-ID
// ledger per account/subscription and start from subscription time, not replay history.
export function incidentNotifications(c){
 const d=incidents.find(i=>i.id===c.type);if(!d)return [];
 let keyword=d.name.split(' · ')[0];
 const place=c.address||c.areaCity||'Einsatzort im Spiel';
 const entry=(id,kind,at,title,body,requiresAction=false)=>({id:c.id+':'+id,callId:c.id,kind,at,title,body,requiresAction});
 const result=[entry('alarm','alarm',c.at,'Alarm · '+d.name,place+' · '+d.hint+' | Einsatz öffnen',true)];
 for(const [i,r] of (c.radio||[]).entries()){
  const source=r.source||'',text=r.text||'';let kind,title,action=false;
  if(source.includes('Lageänderung')){
   keyword=text.match(/(?:erhöht auf|bleibt) (F\d\d|TH\d)\b/)?.[1]||keyword;
   kind='escalation';title='Lageänderung · '+keyword;action=true;
  }else if(/^Nachforderung(?: aktualisiert)?:/.test(text)){
   kind='reinforcement';title='Nachforderung · '+keyword;action=true;
  }else if(source.includes('Einsatzabbruch')){
   kind='cancelled';title='Einsatzabbruch · '+keyword;
  }else if(source.includes('Abschluss')){
   // Cancellation already has its own explicit radio event.
   if(c.report?.outcome==='cancelled')continue;
   kind='complete';title='Einsatz abgeschlossen · '+keyword;
  }else if(source.includes('Lage')){
   kind='situation';title='Lagemeldung · '+keyword;
  }else if(source==='Einsatzleitung'&&text.includes('Keine weitere externe Unterstützung')){
   kind='support';title='Nachforderung erledigt · '+keyword;
  }else if(source==='Leitstelle'&&/Nachbarfeuerwehr|Nachalarmierte eigene Kräfte/.test(text)){
   kind='support';title='Unterstützung · '+keyword;
  }else continue; // no routine dispatch, FMS, return/aftercare messages
  const ending=kind==='complete'&&Number.isFinite(c.report?.reward)?' · Vergütung: '+c.report.reward.toLocaleString('de-DE')+' €':'';
  result.push(entry('radio:'+i,kind,r.at,title,place+' · '+text+ending,action));
 }
 return result;
}
export function notificationEvents(s,{after=-Infinity}={}){
 return (s.calls||[]).flatMap(incidentNotifications).filter(e=>e.at>after).sort((a,b)=>a.at-b.at);
}
export function notificationExamples(){
 // Completely fictional scenario, no permissions, no alarm, no actual delivery.
 const m=60000,at=Date.UTC(2026,0,1,13,24);
 const c={id:'preview',type:'b1',at,address:'Hettstedt · Musterstraße (Beispiel)',radio:[
 {at:at+6*m,source:'Einsatzleitung · Lage',text:'Ein Busch steht in Brand. Drei Kräfte vor Ort. Bedarf zunächst gedeckt.'},
 {at:at+12*m,source:'Einsatzleitung · Lageänderung',text:'Brand greift auf weitere Vegetation über. Einsatzstichwort erhöht auf F02.'},
 {at:at+12*m,source:'Einsatzleitung',text:'Nachforderung: Einsatzkräfte: 3 / 9; Fahrzeuge: 1 / 2. Bitte weiteres Löschfahrzeug alarmieren. Externe Unterstützung in 15 Minuten.'},
 {at:at+42*m,source:'Einsatzleitung · Abschluss',text:'Brand gelöscht. Einsatz beendet. Fahrzeuge rücken ein.'}
 ],report:{outcome:'escalated',reward:1180}};
 return incidentNotifications(c);
}
