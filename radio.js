const briefing={
 b1:'Aus dem öffentlichen Bereich wurde eine Rauchentwicklung im Freien gemeldet. Die genaue Ausdehnung und mögliche Gefährdungen sind noch nicht bekannt.',
 b2:'Mehrere Hinweise betreffen Rauch aus einem Gebäude. Ob sich noch Personen im betroffenen Bereich befinden und wie weit sich der Brand ausgedehnt hat, ist bei der Alarmierung offen.',
 th1:'Die Polizei meldet ausgelaufene Betriebsmittel auf der Fahrbahn und bittet um Unterstützung. Angaben zur Länge und zur betroffenen Fahrspur werden vor Ort überprüft.',
 th2:'Ein Verkehrsunfall wurde gemeldet. Angaben zur Anzahl der beteiligten Fahrzeuge und zu erforderlichen Rettungsmaßnahmen sind bisher nicht gesichert.',
 rd:'Der Rettungsdienst bittet um Unterstützung beim Transport eines Patienten aus einem Gebäude. Die räumlichen Verhältnisse und der notwendige Personalaufwand werden vor Ort abgestimmt.',
 veg:'Rauchentwicklung auf einer Freifläche wurde gemeldet. Größe der betroffenen Fläche und mögliche Ausbreitung sind zunächst unklar.',
 ev:'Ein brennendes Fahrzeug wurde gemeldet. Weitere Angaben zum Fahrzeug und zum Ausmaß der Lage liegen derzeit nicht gesichert vor.'};
const clarified={
 b1:'Bei der Erkundung wurde ein Kleinbrand im Freien festgestellt. Die eingesetzten Kräfte übernehmen die Brandbekämpfung.',
 b2:'Die Erkundung bestätigt einen Brand in einem Nebengebäude. Die Einsatzleitung bewertet die vorhandenen Kräfte und Mittel für die Brandbekämpfung.',
 th1:'Die Einsatzkräfte bestätigen Betriebsmittel auf der Fahrbahn. Die Beseitigung der Gefahr und die Absicherung werden eingeleitet.',
 th2:'Die Erkundung ergibt einen Bedarf an technischer Rettung. Die Einsatzleitung stimmt die erforderlichen Maßnahmen mit den verfügbaren Kräften ab.',
 rd:'Der Rettungsdienst benötigt Unterstützung beim Transport des Patienten aus dem Gebäude. Die Kräfte bereiten die Tragehilfe vor.',
 veg:'Ein Flächenbrand mit Ausbreitungsgefahr wurde festgestellt. Die Kräfte prüfen ihre Möglichkeiten zur Eindämmung.',
 ev:'Bei der Erkundung wurde ein betroffenes Elektrofahrzeug festgestellt. Die vorhandene Spezialqualifikation und Ausrüstung werden in der Lagebeurteilung berücksichtigt.'};
const variants={
 chimney:['Die Erkundung bestätigt eine Brandlage im Bereich des Schornsteins. Die angrenzenden Gebäudeteile werden kontrolliert.','Im oberen Bereich des Schornsteins wird eine deutliche Rauchentwicklung festgestellt. Die Einsatzleitung prüft die weitere Lage.'],
 shed:['Eine freistehende Gartenlaube brennt. Die nähere Umgebung wird kontrolliert.','Die Brandlage betrifft einen Teil eines Gartengebäudes. Die Einsatzleitung bewertet die Ausbreitungsgefahr.'],
 flat:['Aus einer Wohnung dringt Rauch. Die Brandlage wird bestätigt und die Einsatzleitung erkundet weitere betroffene Bereiche.','Ein Wohnungsbrand im Mehrfamilienhaus wird festgestellt. Der Aufenthaltsort der Bewohner wird abgeklärt.'],
 roof:['Im Dachbereich ist eine Brandlage sichtbar. Die Einsatzleitung meldet erhöhten Fahrzeugbedarf.','Mehrere Bereiche des Dachstuhls sind betroffen. Die Kräfte erkunden angrenzende Gebäudeteile.'],
 basement:['Der Brandherd befindet sich im Untergeschoss. Die Einsatzleitung stimmt die weitere Abarbeitung ab.','Im Keller wird eine starke Rauchentwicklung mit bestätigter Brandlage festgestellt.'],
 industrial:['Ein größerer Lagerbereich eines Gewerbebetriebs ist betroffen. Mehrere Einheiten werden koordiniert.','Die Erkundung bestätigt eine ausgedehnte Brandlage im Produktionsbereich. Die Einsatzleitung bewertet die Ausbreitungsgefahr.'],
 rescuefire:['Die Brandlage ist bestätigt; die Einsatzleitung koordiniert die Suche nach gemeldeten Personen.','An einem Gebäude besteht Brand- und Rettungsbedarf. Feuerwehr und Rettungsdienst stimmen sich ab.'],
 door:['Die anwesenden Kräfte benötigen Unterstützung beim Zugang zu einer Wohnung.','Ein Zugang zu einem verschlossenen Gebäudeteil wird benötigt. Die Lage wird mit der Polizei abgestimmt.'],
 tree:['Ein umgestürzter Baum blockiert einen Teil der Straße. Die Einsatzstelle wird abgesichert.','Mehrere Äste liegen auf der Fahrbahn und behindern den Verkehr.'],
 flood:['Wasser ist in einen Gebäudeteil eingedrungen. Der Umfang wird erkundet.','Im Untergeschoss steht Wasser. Die Einsatzleitung bewertet den Bedarf an Material und Personal.'],
 animal:['Ein Tier befindet sich in einer hilflosen Lage. Die Einsatzleitung beurteilt den Hilfebedarf.','Das gemeldete Tier kann seinen Aufenthaltsort nicht selbstständig verlassen. Die Kräfte übernehmen die Sicherung.'],
 storm:['Ein größerer Ast droht auf die Verkehrsfläche zu fallen. Die Kräfte sichern den Gefahrenbereich.','Ein Sturmschaden verursacht eine Gefährdung im öffentlichen Raum. Zusätzliche Geräte werden geprüft.'],
 truck:['Ein Lkw ist an einem Verkehrsunfall beteiligt. Die technische Hilfeleistung wird mit dem Rettungsdienst abgestimmt.','Die Unfalllage erfordert zusätzliche Geräte und Einsatzkräfte. Der betroffene Straßenabschnitt wird gesichert.'],
 industrialrescue:['Die gemeldete Unfalllage im Betriebsbereich bestätigt sich. Technische Unterstützung wird benötigt.','Die Rettungskräfte bestätigen eine schwierige Zugangssituation im Betrieb. Die Feuerwehr koordiniert die Hilfeleistung.'],
 multicrash:['Mehrere Fahrzeuge sind an der Unfalllage beteiligt. Die Einsatzleitung koordiniert die Rettungs- und Sicherungsaufgaben.','Die Erkundung bestätigt eine schwere Unfalllage mit erhöhtem Personal- und Gerätebedarf.'],

 b1:[
 'Bei der Erkundung wird ein brennender Abfallcontainer festgestellt. Die nähere Umgebung wird kontrolliert und die Brandbekämpfung eingeleitet.',
 'Eine Mülltonne steht in Brand. Eine Ausbreitung auf die Umgebung ist bislang nicht festzustellen. Die Brandbekämpfung beginnt.',
 'Ein Busch steht in Brand. Die Einsatzleitung prüft die nähere Vegetation auf eine mögliche Ausbreitung.',
 'Eine kleine Ansammlung von Unrat brennt im Freien. Die Kräfte leiten die Brandbekämpfung ein.'
 ],
 b2:['Die Erkundung bestätigt einen Brand in einem Nebengebäude. Die Einsatzleitung beurteilt den Kräfte- und Materialbedarf.','In einem rückwärtigen Gebäudeteil wird eine Rauchentwicklung mit Brand festgestellt. Die Lage wird erkundet und die Ausbreitung überprüft.'],
 container:['Ein Müllcontainer steht in Brand. Die Umgebung wird auf eine mögliche Brandausbreitung kontrolliert.','Ein größerer Abfallbehälter brennt. Die Einsatzleitung prüft benachbarte Gegenstände auf eine Gefährdung.'],
 lkwbrand:['Ein Lkw steht in Brand. Der Materialbedarf wird geprüft.','An einem Lkw wurde ein Brand bestätigt. Die Einsatzleitung prüft die Lage.'],
 wohnwagen:['Ein Wohnwagen brennt. Die Umgebung wird kontrolliert.','An einem abgestellten Wohnwagen wurde ein Brand bestätigt.'],
 wohnmobil:['Ein Wohnmobil steht in Brand. Die Einsatzleitung erkundet.','Ein Brand am Wohnmobil wurde bestätigt.'],
 kleidercontainer:['Ein Altkleidercontainer brennt.','Rauch und Flammen treten aus einem Kleidercontainer aus.'],
 pkw:['Ein abgestellter Pkw brennt. Die Einsatzstelle wird abgesichert.','Ein konventioneller Pkw brennt im Bereich des Motorraums. Die Einsatzkräfte sichern die Einsatzstelle ab.'],
 flaeche:['Eine begrenzte Grasfläche brennt. Die Kräfte prüfen die umliegende Vegetation.','Auf einer Freifläche brennen mehrere kleine Bereiche trockener Vegetation. Die Lage wird fortlaufend beurteilt.'],
 rauchmelder:['Die Erkundung bestätigt eine Rauchentwicklung im Gebäude. Die Ursache wird untersucht.','Der Rauchmelder hat auf eine tatsächliche Rauchentwicklung reagiert. Die Einsatzleitung beurteilt den Bedarf.'],
 bma:['Die Brandmeldeanlage weist auf eine tatsächliche Rauchentwicklung hin. Der Meldebereich wird erkundet.','Im betroffenen Meldebereich wird eine Brandlage festgestellt. Die Einsatzleitung beurteilt die Ausbreitung.'],
 th1:['Auf der Fahrbahn befinden sich ausgelaufene Betriebsmittel. Die Einsatzkräfte prüfen die Ausdehnung und sichern die Stelle.','Mehrere kleine Ölverunreinigungen werden im Straßenverlauf festgestellt. Die Gefahrenstelle wird gesichert.'],
 th2:['Die Erkundung bestätigt einen Verkehrsunfall mit notwendiger technischer Rettung. Die Einsatzleitung stimmt sich mit dem Rettungsdienst ab.','Nach einem Verkehrsunfall wird technische Hilfe für die Rettung benötigt. Die Einsatzstelle wird gesichert.'],
 rd:['Der Rettungsdienst benötigt Unterstützung beim Transport eines Patienten über ein Treppenhaus.','Die örtlichen Gegebenheiten erschweren den Patiententransport. Die Feuerwehr unterstützt den Rettungsdienst vor Ort.']
};
export function chooseScene(type,kind,random=Math.random){
 let v=variants[type];if(!v)return null;
 if(type==='b1'&&kind==='field')v=v.slice(2);
 return v[Math.min(v.length-1,Math.floor(random()*v.length))];
}
export const initialText=(d)=>briefing[d.id]||d.hint;
export const sceneText=(d,c)=>c?.scene||clarified[d.id]||d.detail;
export function radioEvent(c,at,source,text){(c.radio??=[]).push({at,source,text})}
export function arrivalText(v,a,d,c){let text=sceneText(d,c)+' Derzeit stehen '+a.crew+' eigene Einsatzkräfte und '+(a.motorCount??a.vs.length)+' Fahrzeuge vor Ort zur Verfügung.';if(a.missing.length)text+=' Benötigte Ausrüstung fehlt teilweise: '+a.missing.join('; ')+'.';if(a.qmiss.length)text+=' Folgende Qualifikationen fehlen: '+a.qmiss.join(', ')+'.';if(a.deficit===0)text+=' Der erforderliche Kräfte- und Materialbedarf ist gedeckt.';return text}
export function closingText(report){if(report.outcome==='false')return 'Fehlalarm bestätigt. Keine weiteren Maßnahmen oder materialbezogene Nachbereitung erforderlich. Die Kräfte rücken ein.';if(report.outcome==='cancelled')return 'Alarmierung aufgehoben. Die eingesetzten Kräfte kehren ohne Materialeinsatz zurück; noch nicht ausgerückte Kräfte werden freigegeben.';let text='Die simulierte Einsatzabarbeitung ist beendet. Eingesetzte Fahrzeuge treten die Rückfahrt an; Material und Gerät sind anschließend nachzubereiten.';if(report.doorKitUsed)text+=' Der Zieh-Fix-Koffer wurde eingesetzt; die Einsatzvergütung erhöht sich um 10 %. ';if(report.missing.length||report.qmiss.length)text+=' Die im Bericht aufgeführten Defizite werden für die Nachbesprechung dokumentiert.';if(report.injured)text+=' Eine eigene Einsatzkraft fällt aufgrund einer Verletzung vorübergehend aus.';return text}

export function radioColor(source){if(source==='Alarmierung')return 'alarm-unit';if(source.includes('Status 3')||source.includes('Status 4'))return 'status';if(source.includes('Abschluss'))return 'closing';if(source==='Einsatzleitung')return 'support';if(source.includes('Lage'))return 'situation';if(source.startsWith('Leitstelle'))return 'dispatch';return 'situation'}
export function fmsLabel(status){if(status==='assembling')return 'FMS 2 · Personalzulauf';return 'FMS '+({ready:2,limited:2,enroute:3,onscene:4,returning:1,post:6,cleaning:6,maintenance:6,ordered:6}[status]??2)}

export function radioMessages(c,d,addressLabel=''){let msgs=[{at:c.at,source:'Leitstelle · Alarmierung',text:d.name+' – '+addressLabel}];if(c.info||c.revealed)msgs.push({at:c.infoAt||c.at,source:'Leitstelle · Zusatzinformationen',text:initialText(d)});msgs.push(...(c.radio||[]).map(r=>({...r,source:r.source.replace(/Einheitsführung|Einsatzführung/g,'Einsatzleitung')})));if(c.revealed&&!c.radio?.some(r=>r.source.includes('Lage')))msgs.push({at:null,source:'Einsatzleitung · Lage',text:sceneText(d,c)});if(c.report&&!c.radio?.some(r=>r.source.includes('Abschluss')))msgs.push({at:c.finished,source:'Einsatzleitung · Abschluss',text:closingText(c.report)});return msgs.sort((a,b)=>(a.at||Infinity)-(b.at||Infinity))}
export const messageCount=c=>radioMessages(c,{name:'',hint:'',detail:''}).length;
export const unreadMessages=c=>Math.max(0,messageCount(c)-(c.readCount??messageCount(c)));
export function markRead(c){c.readCount=messageCount(c)}
