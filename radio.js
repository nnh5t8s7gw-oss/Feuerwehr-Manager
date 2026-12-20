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
 b2:'Die Erkundung bestätigt einen Brand in einem Nebengebäude. Die Einheitsführung bewertet die vorhandenen Kräfte und Mittel für die Brandbekämpfung.',
 th1:'Die Einsatzkräfte bestätigen Betriebsmittel auf der Fahrbahn. Die Beseitigung der Gefahr und die Absicherung werden eingeleitet.',
 th2:'Die Erkundung ergibt einen Bedarf an technischer Rettung. Die Einsatzführung stimmt die erforderlichen Maßnahmen mit den verfügbaren Kräften ab.',
 rd:'Der Rettungsdienst benötigt Unterstützung beim Transport des Patienten aus dem Gebäude. Die Kräfte bereiten die Tragehilfe vor.',
 veg:'Ein Flächenbrand mit Ausbreitungsgefahr wurde festgestellt. Die Kräfte prüfen ihre Möglichkeiten zur Eindämmung.',
 ev:'Bei der Erkundung wurde ein betroffenes Elektrofahrzeug festgestellt. Die vorhandene Spezialqualifikation und Ausrüstung werden in der Lagebeurteilung berücksichtigt.'};
export const initialText=(d)=>briefing[d.id]||d.hint;
export const sceneText=(d)=>clarified[d.id]||d.detail;
export function radioEvent(c,at,source,text){(c.radio??=[]).push({at,source,text})}
export function arrivalText(v,a,d){let text=sceneText(d)+' Derzeit stehen '+a.crew+' eigene Einsatzkräfte und '+a.vs.length+' Fahrzeuge vor Ort zur Verfügung.';if(a.missing.length)text+=' Benötigte Ausrüstung fehlt teilweise: '+a.missing.join('; ')+'.';if(a.qmiss.length)text+=' Folgende Qualifikationen fehlen: '+a.qmiss.join(', ')+'.';if(a.deficit===0)text+=' Der erforderliche Kräfte- und Materialbedarf ist gedeckt.';return text}
export function closingText(report){let text='Die simulierte Einsatzabarbeitung ist beendet. Eingesetzte Fahrzeuge treten die Rückfahrt an; Material und Gerät sind anschließend nachzubereiten.';if(report.missing.length||report.qmiss.length)text+=' Die im Bericht aufgeführten Defizite werden für die Nachbesprechung dokumentiert.';if(report.injured)text+=' Eine eigene Einsatzkraft fällt aufgrund einer Verletzung vorübergehend aus.';return text}

export function radioColor(source){if(source==='Alarmierung')return 'alarm-unit';if(source.includes('Status 3')||source.includes('Status 4'))return 'status';if(source.includes('Abschluss'))return 'closing';if(source==='Einsatzleitung')return 'support';if(source.includes('Lage'))return 'situation';if(source.startsWith('Leitstelle'))return 'dispatch';return 'situation'}
export function fmsLabel(status){if(status==='assembling')return 'FMS 2 · Personalzulauf';return 'FMS '+({ready:2,limited:2,enroute:3,onscene:4,returning:1,post:6,cleaning:6,maintenance:6,ordered:6}[status]??2)}

export function radioMessages(c,d,addressLabel=''){let msgs=[{at:c.at,source:'Leitstelle · Alarmierung',text:d.name+' – '+addressLabel}];if(c.info||c.revealed)msgs.push({at:c.infoAt||c.at,source:'Leitstelle · Zusatzinformationen',text:initialText(d)});msgs.push(...(c.radio||[]));if(c.revealed&&!c.radio?.some(r=>r.source.includes('Lage')))msgs.push({at:null,source:'Einheitsführung · Lage',text:sceneText(d)});if(c.report&&!c.radio?.some(r=>r.source.includes('Abschluss')))msgs.push({at:c.finished,source:'Einsatzleitung · Abschluss',text:closingText(c.report)});return msgs.sort((a,b)=>(a.at||Infinity)-(b.at||Infinity))}
export const messageCount=c=>radioMessages(c,{name:'',hint:'',detail:''}).length;
export const unreadMessages=c=>Math.max(0,messageCount(c)-(c.readCount??messageCount(c)));
export function markRead(c){c.readCount=messageCount(c)}
