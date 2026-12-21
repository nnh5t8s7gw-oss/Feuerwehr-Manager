import {expandCatalog} from './vehicle-catalog.js?v=0.1.18';
export const H=3600000, D=24*H;
export const VEHICLE_DELIVERY_MS=15*60000;
export const rooms=[
{id:'halle',name:'Fahrzeughalle',price:10000,cap:1,unit:'Stellplatz'},
{id:'spind',name:'Umkleide',price:5000,cap:10,unit:'Spinde'},
{id:'schule',name:'Schulungsraum',price:7500},{id:'hof',name:'Übungshof',price:5000},
{id:'lager',name:'Kleines Materiallager',price:5000,cap:100,unit:'Lagereinheiten'},
{id:'lagerGross',name:'Großes Materiallager',price:12500,cap:300,unit:'Lagereinheiten'},
{id:'kleider',name:'Kleiderkammer',price:5000},
{id:'as',name:'Atemschutzwerkstatt',price:25000,main:true},{id:'schlauch',name:'Schlauchwerkstatt',price:20000,main:true},
{id:'werkstatt',name:'Fahrzeugwerkstatt',price:30000,main:true},{id:'wasch',name:'Waschhalle',price:15000,main:true},
{id:'sozial',name:'Sozialraum',price:5000},{id:'jugend',name:'Jugendraum',price:7500},{id:'funk',name:'Funkraum',price:7500},{id:'buero',name:'Büro',price:3000}];
export const materialGroups=[
{id:'psa',name:'Persönliche Schutzausrüstung'},
{id:'fire',name:'Brandbekämpfung'},
{id:'th',name:'Technische Hilfeleistung'}];
export const items=[
{id:'psa',name:'Persönliche Schutzausrüstung',price:900,kg:8,l:20,cat:'Bekleidung',group:'psa'},
{id:'pa',name:'Atemschutzgerät',price:1250,kg:15,l:30,cat:'Atemschutz',group:'psa'},
{id:'b',name:'B-Druckschlauch (20 m)',price:130,kg:10,l:18,cat:'Wasser',group:'fire'},
{id:'c',name:'C-Druckschlauch (15 m)',price:85,kg:6,l:11,cat:'Wasser',group:'fire'},
{id:'saugschlauch',name:'Saugschlauch',price:250,kg:12,l:40,cat:'Wasser',group:'fire'},
{id:'rohr',name:'Strahlrohr',price:280,kg:3,l:6,cat:'Wasser',group:'fire'},
{id:'verteiler',name:'Verteiler',price:350,kg:4,l:10,cat:'Wasser',group:'fire'},
{id:'pumpe',name:'Tragkraftspritze',price:6000,kg:150,l:220,cat:'Wasser',group:'fire'},
{id:'schaum',name:'Schaummittel (Kanister)',price:120,kg:20,l:20,cat:'Verbrauch',group:'fire'},
{id:'steckleiter',name:'Steckleiter',price:1200,kg:40,l:160,cat:'Rettung',group:'fire'},
{id:'rettung',name:'Hydraulischer Rettungssatz',price:8500,kg:90,l:150,cat:'TH',group:'th'},
{id:'halligan',name:'Halligan-Tool',price:250,kg:5,l:8,cat:'TH',group:'th'},
{id:'axt',name:'Feuerwehraxt',price:70,kg:3,l:5,cat:'TH',group:'th'},
{id:'trage',name:'Schleifkorbtrage',price:650,kg:13,l:180,cat:'Rettung',group:'th'},
{id:'sprung',name:'Sprungretter',price:2900,kg:55,l:200,cat:'Rettung',group:'th'},
{id:'kegel',name:'Verkehrsleitkegel',price:30,kg:4,l:12,cat:'Absicherung',group:'th'},
{id:'licht',name:'Handscheinwerfer',price:110,kg:2,l:4,cat:'Beleuchtung',group:'th'},
{id:'saege',name:'Motorkettensäge',price:550,kg:7,l:25,cat:'TH',group:'th'},
{id:'binder',name:'Ölbindemittel (Sack)',price:25,kg:10,l:15,cat:'Verbrauch',group:'th'},
{id:'werkzeugkoffer',name:'Werkzeugkoffer',price:250,kg:12,l:22,cat:'TH',group:'th'},
{id:'cfixkoffer',name:'Zieh-Fix-Koffer',price:450,kg:10,l:22,cat:'TH',group:'th'},
{id:'faltdreieck',name:'Faltdreieck',price:80,kg:4,l:6,cat:'Absicherung',group:'th'},
{id:'zumischer',name:'Zumischer',price:450,kg:5,l:8,cat:'Schaum',group:'fire'},
{id:'schaumrohr',name:'Schaumrohr',price:550,kg:5,l:12,cat:'Schaum',group:'fire'},
{id:'besen',name:'Besen',price:35,kg:2,l:8,cat:'TH',group:'th'},
{id:'schaufel',name:'Schaufel',price:45,kg:3,l:10,cat:'TH',group:'th'},
{id:'fass',name:'Fass / Auffangbehälter',price:140,kg:8,l:60,cat:'TH',group:'th'},
{id:'loeschpulver',name:'Löschpulver (Vorrat)',price:150,kg:25,l:20,cat:'Verbrauch',group:'fire'},
{id:'stromerzeuger',name:'Stromerzeuger',price:2900,kg:70,l:120,cat:'TH',group:'th'}];
export const vehicles=expandCatalog([
{id:'hlf',name:'HLF 20',price:65000,seats:9,kg:1800,l:2400,water:2000,drive:'C',default:{b:8,c:8,pa:4,rohr:3,verteiler:1,rettung:1,halligan:1,kegel:4,licht:2}},
{id:'lf',name:'LF 10',price:40000,seats:9,kg:1400,l:2000,water:1200,drive:'C',default:{b:8,c:6,pa:4,rohr:2,verteiler:1,kegel:4}},
{id:'tsf',name:'TSF-W',price:30000,seats:6,kg:850,l:1300,water:750,drive:'C',default:{b:5,c:5,pa:2,rohr:2,pumpe:1,kegel:3}},
{id:'dl',name:'DLA(K) 23/12',price:90000,seats:3,kg:400,l:800,water:0,drive:'C',default:{halligan:1,axt:1,trage:1,sprung:1,kegel:4,licht:2}},
{id:'tlf',name:'TLF 4000',price:55000,seats:3,kg:900,l:1300,water:4000,drive:'C',default:{b:4,c:4,rohr:2,pa:2}},
{id:'gwl',name:'GW-L 2',price:35000,seats:6,kg:3000,l:5000,water:0,drive:'C',default:{}},
{id:'mtw',name:'MTW',price:10000,seats:9,kg:500,l:600,water:0,drive:'B',default:{}},
{id:'elw',name:'ELW 1',price:15000,seats:4,kg:350,l:500,water:0,drive:'B',default:{licht:2}},
{id:'kdow',name:'KdoW',price:7500,seats:3,kg:200,l:400,water:0,drive:'B',default:{licht:1}},
{id:'tsf0',name:'TSF',price:20000,seats:6,kg:850,l:1300,water:0,drive:'C',default:{b:5,c:5,pa:2,rohr:2,pumpe:1,kegel:3}},
{id:'lf20',name:'LF 20',price:55000,seats:9,kg:1600,l:2200,water:2000,drive:'C',default:{b:10,c:8,pa:4,rohr:3,verteiler:1,kegel:4}},
{id:'hlf10',name:'HLF 10',price:50000,seats:9,kg:1600,l:2200,water:1200,drive:'C',default:{b:8,c:6,pa:4,rohr:2,verteiler:1,rettung:1,halligan:1,kegel:4,licht:2}},
{id:'tlf3000',name:'TLF 3000',price:45000,seats:3,kg:900,l:1300,water:3000,drive:'C',default:{b:4,c:4,rohr:2,pa:2}},
{id:'rw',name:'RW',price:70000,seats:3,kg:1800,l:2400,water:0,drive:'C',default:{rettung:1,kegel:6,licht:4,saege:1,halligan:1,trage:1}},
{id:'anhaenger',name:'Logistikanhänger',price:7000,seats:0,kg:1000,l:1800,water:0,drive:null,default:{},trailer:true},
{id:'wlf',name:'WLF',price:50000,seats:3,kg:4500,l:5000,water:0,drive:'C',default:{}},
{id:'ab',name:'Abrollbehälter Logistik',price:12000,seats:0,kg:3000,l:5000,water:0,drive:null,default:{},trailer:true}]);
export const courses=[
['TM','Truppmann',2,'main',[]],['BE','Anhängerberechtigung BE (Spiel)',1,'site',['MA']],['CE','Anhängerberechtigung CE (Spiel)',2,'site',['MA']],['TUER','Lehrgang Türöffnung',1,'site',['TM']],['TF','Truppführer',2,'main',['TM']],['SF','Sprechfunker',2,'main',['TM']],['AGT','Atemschutzgeräteträger',2,'ftz',['TM']],['MA','Maschinist',2,'ftz',['TM']],['TH','Technische Hilfeleistung',2,'both',['TM']],['GF','Gruppenführer',3,'land',['TF','SF']],['ZF','Zugführer',4,'land',['GF']],['VF','Verbandsführer',5,'land',['ZF']],['JW','Jugendfeuerwehrwart',2,'land',['TM']],['GW','Gerätewart',2,'both',['TM']],['AGW','Atemschutzgerätewart',2,'ftz',['AGT']],['AL','Ausbildungslehre',3,'land',['GF']],...['TM','SF','AGT','MA','TH'].map(q=>['A_'+q,'Kreisausbilder '+q,2,'land',['AL',q]]),['VEG','Vegetationsbrandbekämpfung',2,'ftz',['TM']],['EV','Elektrofahrzeugbrand',2,'ftz',['TM']]
].map(([id,name,days,place,req])=>({id,name,days,place,req}));
const ladder={label:'Drehleiter',types:vehicles.filter(v=>v.category==='ladder').map(v=>v.id)};
const command={label:'Einsatzleitwagen',types:['elw','kdow','elw2','elwst']};
const rescue={label:'Rüstwagen / Hilfeleistungslöschfahrzeug',types:['rw','rw1','rw2','w50-lfrw','lf1612','lf24','hlf','hlf10']};
const heavyRescue={label:'Rüstwagen',types:['rw','rw1','rw2']};
export const incidents=[
{id:'b1',name:'F01 · Kleinbrand',hint:'Rauchentwicklung im Freien.',detail:'Kleinbrand im Freien. Brandbekämpfung erforderlich.',minutes:30,crew:3,need:{c:2,rohr:1},water:300,quals:['TM']},
{id:'b2',name:'F02 · Unklare Rauchentwicklung',hint:'Anwohner melden Rauch aus einem Gebäude.',detail:'Brand in einem Nebengebäude.',minutes:65,crew:6,need:{b:4,c:4,pa:2,rohr:2,verteiler:1},water:1000,quals:['AGT','GF']},
// Vorläufige Testwerte, keine reale AAO.
{id:'container',name:'F02 · Containerbrand',hint:'Ein Container raucht oder brennt.',detail:'Ein Abfallcontainer steht in Brand. Eine Ausbreitung auf die Umgebung wird überprüft.',minutes:40,crew:6,need:{c:3,rohr:1,pa:2},water:600,quals:['AGT','GF']},
{id:'pkw',name:'F02 · PKW-Brand',hint:'Ein brennender PKW wurde gemeldet.',detail:'Ein konventioneller PKW steht in Brand. Die Einsatzstelle wird abgesichert.',minutes:55,crew:6,need:{c:4,rohr:2,pa:2,kegel:3},water:1200,quals:['AGT','GF']},
{id:'flaeche',name:'F02 · Flächenbrand',hint:'Anrufer melden brennende Vegetation.',detail:'Eine begrenzte Grasfläche brennt. Die Ausbreitung wird beurteilt.',minutes:45,crew:6,need:{c:4,rohr:2},water:1000,quals:['TM','GF']},
{id:'rauchmelder',name:'F02 · Rauchmelder ausgelöst',hint:'Ein akustischer Rauchmelder ist zu hören.',detail:'Bei der Erkundung wird kein Brand festgestellt. Der betroffene Bereich wird kontrolliert.',minutes:30,crew:3,need:{licht:1},quals:['TM','GF']},
{id:'bma',name:'F02 · BMA-Auslösung',hint:'Eine automatische Brandmeldeanlage hat ausgelöst.',detail:'Die Auslösestelle wird überprüft; bei der Erkundung wird kein Brand festgestellt.',minutes:35,crew:6,need:{licht:1},quals:['TM','GF']},
{id:'th1',name:'TH1 · Ölspur',hint:'Polizei fordert Feuerwehr nach.',detail:'Betriebsmittel auf der Fahrbahn.',minutes:35,crew:3,need:{binder:1,kegel:3},quals:['TM'],external:'Polizei'},
{id:'th2',name:'TH2 · Verkehrsunfall',hint:'Unfall mit unklarer Lage.',detail:'Technische Rettung erforderlich.',minutes:70,crew:6,need:{rettung:1,kegel:4,licht:1},quals:['TH','GF']},
{id:'rd',name:'TH1 · Tragehilfe',hint:'Rettungsdienst fordert Unterstützung an.',detail:'Patient muss aus dem Gebäude transportiert werden.',minutes:30,crew:3,need:{trage:1},quals:['TM'],external:'Rettungsdienst'},
{id:'veg',name:'F02 · Vegetationsbrand',hint:'Rauchentwicklung auf einer Freifläche.',detail:'Flächenbrand mit Ausbreitungsgefahr.',minutes:95,crew:6,need:{b:6,c:6,rohr:2},water:1800,quals:['VEG','GF'],unlock:'VEG'},
{id:'ev',name:'F02 · Elektrofahrzeugbrand',hint:'Fahrzeugbrand gemeldet.',detail:'Elektrofahrzeug betroffen.',minutes:120,crew:6,need:{b:5,c:4,rohr:2,pa:2},water:2000,quals:['EV','AGT'],unlock:'EV'},
{id:'chimney',name:'F02 · Schornsteinbrand',hint:'Anwohner melden Funken und Rauch im Bereich eines Schornsteins.',detail:'Am Schornstein zeigt sich eine Brandlage. Die Einsatzleitung prüft die Ausbreitung im Gebäude.',minutes:55,crew:6,need:{pa:2,licht:2,halligan:1},water:500,quals:['AGT','GF'],weight:5,kind:'building'},
{id:'shed',name:'F02 · Gartenlaubenbrand',hint:'Rauch und Feuerschein im Bereich einer Gartenlaube.',detail:'Eine Gartenlaube brennt. Die Umgebung wird auf eine mögliche Ausbreitung kontrolliert.',minutes:60,crew:6,need:{b:4,c:4,pa:2,rohr:2,verteiler:1},water:1000,quals:['AGT','GF'],weight:5,kind:'building'},
{id:'flat',name:'F03 · Wohnungsbrand',hint:'Rauch dringt aus einer Wohnung. Der Aufenthaltsort der Bewohner ist unklar.',detail:'Ein Wohnungsbrand wird bestätigt. Die Einsatzleitung beurteilt die Ausbreitung und die Rettungsmöglichkeiten.',minutes:95,crew:12,need:{b:6,c:8,pa:4,rohr:3,verteiler:1,halligan:1},water:2500,quals:['AGT','GF','SF'],agt:4,vehicleMin:2,weight:3,kind:'building'},
{id:'roof',name:'F03 · Dachstuhlbrand',hint:'Rauchentwicklung und Feuerschein im Dachbereich eines Gebäudes.',detail:'Die Erkundung bestätigt einen Brand im Dachbereich. Weitere Einsatzmittel werden benötigt.',minutes:120,crew:15,need:{b:8,c:8,pa:4,rohr:3,verteiler:2,licht:2},water:3500,quals:['AGT','ZF'],agt:4,vehicleMin:3,vehicleGroups:[ladder],weight:2,kind:'building'},
{id:'basement',name:'F03 · Kellerbrand',hint:'Rauch dringt aus dem Keller eines Gebäudes.',detail:'Im Untergeschoss wird eine Brandlage festgestellt. Die Einsatzleitung erkundet die betroffenen Bereiche.',minutes:90,crew:12,need:{b:6,c:6,pa:4,rohr:3,licht:2},water:2200,quals:['AGT','GF'],agt:4,vehicleMin:2,weight:3,kind:'building'},
{id:'industrial',name:'F04 · Industriebrand',hint:'Aus einem Gewerbebetrieb wird eine ausgedehnte Brandlage gemeldet.',detail:'Die Brandlage betrifft einen größeren Gewerbebereich. Die Einsatzleitung koordiniert mehrere Einheiten.',minutes:180,crew:21,need:{b:12,c:12,pa:6,rohr:5,verteiler:3,licht:4,schaum:1},water:6500,quals:['AGT','ZF'],agt:6,vehicleMin:4,vehicleGroups:[command],weight:1,kind:'building'},
{id:'rescuefire',name:'F05 · Brand mit Menschenrettung',hint:'Gebäudebrand gemeldet; Personen sollen sich noch im Gebäude befinden.',detail:'Die Brandlage ist bestätigt. Die Einsatzleitung koordiniert die Menschenrettung und Brandbekämpfung.',minutes:150,crew:18,need:{b:8,c:10,pa:6,rohr:4,verteiler:2,trage:1,halligan:1,licht:3},water:4500,quals:['AGT','ZF','SF'],agt:6,vehicleMin:3,vehicleGroups:[ladder,command],weight:1,kind:'building',external:'Rettungsdienst'},
{id:'door',name:'TH1 · Türöffnung',hint:'Polizei oder Rettungsdienst meldet eine verschlossene Tür mit unklarer Lage.',detail:'Ein Zugang zum Gebäude wird zur Unterstützung der anwesenden Kräfte benötigt.',minutes:25,crew:3,need:{halligan:1,licht:1},quals:['TM'],weight:7,kind:'building',external:'Polizei'},
{id:'tree',name:'TH1 · Baum auf Straße',hint:'Ein umgestürzter Baum behindert den Verkehr.',detail:'Die Fahrbahn ist durch einen Baum versperrt. Die Einsatzstelle wird abgesichert.',minutes:40,crew:3,need:{saege:1,kegel:3,licht:1},quals:['TH'],weight:6,kind:'road'},
{id:'flood',name:'TH1 · Wasser im Gebäude',hint:'Ein Gebäude ist von eingedrungenem Wasser betroffen.',detail:'Wasser steht in einem Gebäudeteil. Die Einsatzleitung prüft den Umfang der Hilfeleistung.',minutes:50,crew:3,need:{pumpe:1,b:2,licht:1},quals:['TM'],weight:5,kind:'building'},
{id:'animal',name:'TH1 · Tierrettung',hint:'Ein Tier soll sich in einer hilflosen Lage befinden.',detail:'Die Einsatzkräfte stellen eine hilflose Lage eines Tieres fest und beurteilen den Hilfebedarf.',minutes:30,crew:3,need:{licht:1},quals:['TM'],weight:4,kind:'open'},
{id:'storm',name:'TH2 · Sturmschaden',hint:'Ein größerer Ast oder Gebäudeteil droht herabzustürzen.',detail:'Die Gefahrenstelle ist bestätigt. Die Einsatzleitung prüft den notwendigen Geräte- und Personalbedarf.',minutes:65,crew:6,need:{saege:1,kegel:4,licht:2},quals:['TH','GF'],vehicleGroups:[ladder],weight:3,kind:'road'},
{id:'truck',name:'TH3 · Lkw-Verkehrsunfall',hint:'Verkehrsunfall mit einem Lkw und möglichem Bedarf an technischer Rettung.',detail:'Die Erkundung ergibt einen erhöhten Bedarf an technischer Hilfeleistung und Absicherung.',minutes:110,crew:12,need:{rettung:2,kegel:6,licht:3,trage:1,halligan:1},quals:['TH','GF'],vehicleMin:2,vehicleGroups:[heavyRescue],weight:2,kind:'road',external:'Rettungsdienst'},
{id:'industrialrescue',name:'TH3 · Arbeitsunfall',hint:'Aus einem Betrieb wird ein Unfall mit möglicher Einklemmung gemeldet.',detail:'Die Lage erfordert umfangreichere technische Unterstützung im Betriebsbereich.',minutes:100,crew:12,need:{rettung:1,licht:3,trage:1,halligan:1},quals:['TH','GF'],vehicleMin:2,vehicleGroups:[rescue],weight:2,kind:'building',external:'Rettungsdienst'},
{id:'lkwbrand',name:'F03 · Lkw-Brand',hint:'Ein Lkw brennt.',detail:'Ein Lkw steht in Brand. Der Kräftebedarf wird geprüft.',minutes:90,crew:9,need:{b:4,c:5,pa:4,rohr:2,kegel:4},water:2300,quals:['AGT','GF'],vehicleMin:2,weight:3,kind:'road'},
{id:'wohnwagen',name:'F02 · Wohnwagenbrand',hint:'Feuer an einem Wohnwagen gemeldet.',detail:'Ein Wohnwagen steht in Brand.',minutes:55,crew:6,need:{c:3,rohr:1,pa:2,kegel:3},water:1000,quals:['AGT','GF'],weight:4,kind:'road'},
{id:'wohnmobil',name:'F02 · Wohnmobilbrand',hint:'Rauch aus einem Wohnmobil gemeldet.',detail:'Ein Wohnmobil steht in Brand.',minutes:65,crew:6,need:{c:4,rohr:2,pa:2,kegel:3},water:1400,quals:['AGT','GF'],weight:4,kind:'road'},
{id:'kleidercontainer',name:'F02 · Kleidercontainerbrand',hint:'Rauch aus einem Kleidercontainer.',detail:'Ein Kleidercontainer brennt.',minutes:40,crew:6,need:{c:3,rohr:1,pa:2},water:600,quals:['AGT','GF'],weight:5,kind:'road'},
{id:'multicrash',name:'TH4 · Schwerer Verkehrsunfall',hint:'Mehrere beteiligte Fahrzeuge und ein erhöhter Rettungsbedarf werden gemeldet.',detail:'Die Einsatzleitung bestätigt eine umfangreiche Unfalllage und koordiniert die beteiligten Einheiten.',minutes:150,crew:18,need:{rettung:2,kegel:10,licht:5,trage:2,halligan:2},quals:['TH','ZF','SF'],vehicleMin:3,vehicleGroups:[heavyRescue,command],weight:1,kind:'road',external:'Rettungsdienst'}
];
export const jobs=[['Elektriker',6,14,true],['Anlagenbediener',6,14,false],['Mechaniker',14,22,false],['Verwaltung',7,16,true],['Lagerist',22,6,false],['Selbstständig',8,17,true],['Student',8,14,false],['Rentner',-1,-1,true]];
export const first=['Thomas','Lisa','Daniel','Julia','Michael','Stefan','Maximilian','Christian','Martin','Anna','Robert','Lukas','Sophie','Laura','Paul','Felix','Marie','Jan','Nina','Tim'];
export const last=['Berger','Weber','Fischer','Wagner','Richter','Schulz','Neumann','Hoffmann','Wolf','Klein','Becker','Müller','Krüger','Schmidt'];
export const locs={Hettstedt:[51.645,11.511],Halle:[51.482,11.97],Magdeburg:[52.131,11.633],Berlin:[52.52,13.405],Leipzig:[51.34,12.373],Hamburg:[53.55,9.99],München:[48.137,11.575]};
