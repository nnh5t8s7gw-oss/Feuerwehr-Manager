// Alpha game-balance estimates (not procurement quotes or DIN specifications).
export const categories={fire:'Löschfahrzeuge',tank:'Tanklöschfahrzeuge',ladder:'Hubrettung',command:'Führung & Mannschaft',rescue:'Technische Hilfeleistung',special:'Spezialfahrzeuge',logistics:'Logistik & Wasserversorgung',module:'Abrollbehälter',trailer:'Anhänger'};
const fire={b:8,c:8,pa:4,rohr:3,verteiler:1,kegel:4,licht:2};
const small={b:5,c:5,pa:2,rohr:2,pumpe:1,kegel:3,licht:1};
const tank={b:4,c:4,rohr:2,pa:2};
const rescue={rettung:1,kegel:6,licht:4,saege:1,halligan:1,trage:1};
const ladder={halligan:1,axt:1,trage:1,sprung:1,kegel:4,licht:2};
const support={licht:2,kegel:2};
const hose={b:40,verteiler:2};
const cfg=(id,name,category,era,chassis,price,seats,kg,l,water,load,art,drive='C')=>({id,name,category,era,chassis,price,seats,kg,l,water,drive:seats?drive:null,default:{...load},art,trailer:!seats});
const e=(...a)=>cfg(...a);
export const additions=[
e('barkas-klf','KLF-TS 8 · Barkas B1000','fire','ddr','Barkas B1000',9000,6,450,700,0,{b:4,c:4,pumpe:1,rohr:2},'barkas:0','B'),
e('barkas-mtw','MTW · Barkas B1000','command','ddr','Barkas B1000',6500,8,300,450,0,{},'barkas:1','B'),
e('barkas-vrw','VRW · Barkas B1000','rescue','ddr','Barkas B1000',10000,3,400,700,0,{halligan:1,saege:1,licht:2,kegel:3},'barkas:2','B'),
e('robur-lf8','LF 8-TS 8 · Robur LO','fire','ddr','Robur LO 2002 A',14500,9,950,1500,0,{...small,pa:2},'barkas:3'),
e('w50-lf16','LF 16-TS 8 · IFA W50','fire','ddr','IFA W50 L/LF',22000,9,1600,2200,0,{...fire,pumpe:1},'historic:4'),
e('w50-tlf16','TLF 16 · IFA W50','tank','ddr','IFA W50 LA/TLF',22000,6,950,1300,2200,tank,'historic:5'),
e('w50-dl30','DL 30 · IFA W50','ladder','ddr','IFA W50',32000,3,400,800,0,ladder,'historic:6'),
e('w50-lfrw','LF 16-RW · IFA W50','rescue','ddr','IFA W50 L/LF',27000,9,1800,2400,0,{...fire,...rescue,pumpe:1},'historic:7'),
e('l60-gwl','GW-Logistik · IFA L60','logistics','ddr','IFA L60',18000,3,2700,4300,0,{},'historic:8'),
e('s4000-tlf','TLF · S4000-1','tank','ddr','IFA S4000-1',18000,6,750,1000,2000,tank,'historic:9'),
e('s4000-dl','DL · S4000-1','ladder','ddr','S4000-1',24000,3,350,700,0,{axt:1,licht:1,kegel:3},'historic:10'),
e('klf','KLF','fire','modern','Mercedes-Benz Sprinter',23000,6,650,1100,500,small,'engines:0'),
e('mlf','MLF','fire','modern','Iveco Daily',37000,6,1000,1500,1000,small,'engines:1'),
e('stlf10','StLF 10/6','fire','old','MAN L2000',30000,6,950,1400,600,small,'engines:2'),
e('lf8','LF 8','fire','old','Mercedes-Benz 608D',24000,9,1000,1500,0,small,'extras:5'),
e('lf86','LF 8/6','fire','old','Mercedes-Benz 814',28000,9,1100,1600,600,fire,'historic:12'),
e('lf106','LF 10/6','fire','old','MAN L2000',33000,9,1300,1800,600,fire,'historic:13'),
e('lf1612','LF 16/12','fire','old','Mercedes-Benz 1124',42000,9,1600,2200,1200,{...fire,rettung:1},'historic:14'),
e('lf16ts','LF 16-TS','fire','old','Iveco Magirus',35000,9,1600,2200,0,{...fire,pumpe:1},'historic:15'),
e('lf2016','LF 20/16','fire','old','MAN',47000,9,1600,2200,1600,fire,'corrections:3'),
e('lfkats','LF 20-KatS','fire','modern','Mercedes-Benz Atego',62000,9,1900,2600,1000,{...fire,b:24,pumpe:1},'engines:4'),
e('lf24','LF 24','fire','old','Mercedes-Benz NG',60000,9,2100,2800,1600,{...fire,rettung:1},'corrections:2'),
e('tlf818','TLF 8/18','tank','old','Mercedes-Benz Unimog',29000,3,650,1000,1800,tank,'engines:6'),
e('tlf1624','TLF 16/24-Tr','tank','old','Iveco Magirus',36000,3,850,1200,2400,tank,'engines:7'),
e('tlf1625','TLF 16/25','tank','old','MAN LE',40000,6,1000,1500,2500,{...tank,pa:4},'engines:8'),
e('tlf2040','TLF 20/40','tank','old','Mercedes-Benz NG',47000,3,950,1400,4000,tank,'engines:9'),
e('tlf2450','TLF 24/50','tank','old','Mercedes-Benz NG',56000,3,1100,1600,5000,{...tank,schaum:3},'engines:10'),
e('tlf2000','TLF 2000','tank','modern','Mercedes-Benz Unimog',39000,3,800,1100,2000,tank,'corrections:4'),
e('tlf3000st','TLF 3000 Staffel','tank','modern','MAN TGM',51000,6,1100,1600,3000,{...tank,pa:4},'engines:12'),
e('tlf4000st','TLF 4000 Staffel','tank','modern','Scania',62000,6,1200,1700,4000,{...tank,pa:4},'engines:13'),
e('tlfwald','TLF Waldbrand','tank','modern','Mercedes-Benz Unimog',58000,3,1100,1600,3000,{...tank,b:6,c:8},'engines:14'),
e('gtlf9000','GTLF 9000','tank','modern','Mercedes-Benz Actros',81000,3,1300,1600,9000,tank,'engines:15'),
e('gtlf12000','GTLF 12000','tank','modern','Mercedes-Benz Actros',95000,3,1500,1800,12000,tank,'corrections:0'),
e('dlk129','DLK 12/9','ladder','old','Mercedes-Benz',45000,3,350,650,0,ladder,'corrections:1'),
e('dlk1812','DLK 18/12','ladder','modern','MAN',72000,3,400,800,0,ladder,'special:2'),
e('dlk2312','DLK 23/12','ladder','old','Iveco Magirus',70000,3,400,800,0,ladder,'special:3'),
e('dlkgelenk','Gelenkdrehleiter','ladder','modern','Mercedes-Benz Atego',98000,3,450,850,0,ladder,'special:4'),
e('hab','HAB','ladder','modern','Mercedes-Benz Atego',105000,3,450,850,0,ladder,'special:5'),
e('tgm','Teleskopgelenkmast','ladder','modern','Scania',135000,3,500,950,0,ladder,'special:6'),
e('elw2','ELW 2','command','modern','MAN',60000,6,700,1200,0,support,'special:7'),
e('elwst','ELW-ST / ELW KatS','command','modern','Mercedes-Benz Sprinter',39000,4,500,1000,0,support,'special:8','B'),
e('mzf','MZF','command','modern','VW Crafter',25000,6,700,1200,0,support,'special:9','B'),
e('vrw','VRW','rescue','modern','Mercedes-Benz Sprinter',38000,3,850,1300,0,rescue,'special:10','B'),
e('rw1','RW 1','rescue','old','Mercedes-Benz Unimog',45000,3,1400,2000,0,rescue,'special:11'),
e('rw2','RW 2','rescue','old','Mercedes-Benz NG',60000,3,1900,2600,0,{...rescue,rettung:2},'special:12'),
e('gwg','GW-G','special','modern','MAN TGM',90000,3,2400,4200,0,support,'special:13'),
e('gwmess','GW-Mess','special','modern','Mercedes-Benz Sprinter',43000,4,600,1200,0,support,'supportfix:8','B'),
e('gwa','GW-A','special','modern','MAN',52000,3,1800,3000,0,{pa:12,licht:2},'supportfix:7'),
e('gwas','GW-A/S','special','modern','MAN',60000,3,2000,3200,0,{pa:12,licht:2},'supportfix:0'),
e('gwh','GW-Höhenrettung','special','modern','Mercedes-Benz Sprinter',45000,6,1100,1600,0,{trage:1,licht:3},'supportfix:1'),
e('gww','GW-Wasserrettung','special','modern','Mercedes-Benz Sprinter',38000,6,1100,1600,0,{trage:1,licht:2},'supportfix:2'),
e('gwt','GW-Tauchen','special','modern','Mercedes-Benz Sprinter',41000,6,1100,1600,0,{licht:2},'supportfix:3'),
e('cbrn','CBRN-Erkundungswagen','special','modern','VW Crafter',57000,4,800,1600,0,support,'supportfix:4','B'),
e('dekonp','GW-Dekon P','special','modern','MAN',68000,6,2500,4000,0,support,'support:5'),
e('gwl1','GW-L1','logistics','modern','Iveco Daily',29000,3,1500,3000,0,{},'supportfix:5'),
e('gwlkran','GW-Logistik mit Ladekran','logistics','modern','MAN',61000,3,3500,5500,0,{},'supportfix:6'),
e('sw1000','SW 1000','logistics','old','Mercedes-Benz',30000,3,1700,2400,0,hose,'support:8'),
e('sw2000','SW 2000','logistics','old','Mercedes-Benz NG',43000,3,2400,3300,0,{b:80,verteiler:3},'support:9'),
e('sw2000tr','SW 2000-Tr','logistics','old','Mercedes-Benz Unimog',47000,3,2400,3300,0,{b:80,verteiler:3},'support:10'),
e('wlf3','WLF · Dreiachser','logistics','modern','MAN',70000,3,7500,8000,0,{},'support:11'),
e('wlf4','WLF · geländegängig','logistics','modern','Tatra',89000,3,9000,9000,0,{},'support:12'),
];
const module=(id,name,price,kg,l,water,load,art)=>e(id,name,'module','modern','Abrollbehälter',price,0,kg,l,water,load,art,null);
additions.push(
 module('ab-a','AB-Atemschutz',18000,1800,3000,0,{pa:20},'containers:0'),
 module('ab-w','AB-Wasser',22000,800,1000,8000,{},'containers:1'),
 module('ab-s','AB-Schaum',20000,1600,2200,0,{schaum:50},'containers:2'),
 module('ab-sch','AB-Schlauch',21000,2500,3500,0,{b:100},'containers:3'),
 module('ab-g','AB-Gefahrgut',26000,3000,5000,0,support,'containers:4'),
 module('ab-r','AB-Rüst',25000,3000,5000,0,rescue,'containers:5'),
 module('ab-m','AB-Mulde',9000,3500,6000,0,{},'containers:6'),
 module('ab-e','AB-Einsatzleitung',28000,800,2000,0,support,'containers:7'),
 module('ab-au','AB-Aufenthalt',23000,700,2000,0,{},'containers:8')
);
const trailer=(id,name,price,kg,l,load,art)=>e(id,name,'trailer','modern','Feuerwehranhänger',price,0,kg,l,0,load,art,null);
additions.push(
 trailer('tsa','TSA',7000,650,1000,small,'corrections:5'),
 trailer('fwa-sch','Schlauchanhänger',7000,1000,1500,{b:40},'modules:10'),
 trailer('fwa-p','Pulverlöschanhänger',10000,600,900,{loeschpulver:4},'modules:11'),
 trailer('fwa-l','Lichtmastanhänger',8500,500,800,{licht:6},'modules:12'),
 trailer('fwa-m','Mehrzweckanhänger',5500,1000,1800,{},'modules:13'),
 trailer('fwa-o','Ölschadenanhänger',7000,800,1200,{binder:20,kegel:6,besen:2,schaufel:2,fass:2,faltdreieck:2},'modules:14'),
 trailer('fwa-strom','Stromerzeugeranhänger',9000,600,900,{stromerzeuger:1,licht:2},'modules:15'),
 trailer('fwa-v','Verkehrsabsicherungsanhänger',8000,500,800,{kegel:10,licht:4},'extras:0'),
 trailer('fwa-boot','Bootsanhänger mit Rettungsboot',12000,500,1500,{trage:1},'extras:1')
);
const baseMeta={
 hlf:['fire','MAN TGM',[['Mercedes-Benz Atego','support:14'],['MAN TGM (alternative Ausführung)','extras:10']]],
 lf:['fire','MAN TGM',[['Mercedes-Benz Atego','extras:2'],['MAN TGM (alternative Ausführung)','support:13']]],
 tsf:['fire','Mercedes-Benz Sprinter',[['Iveco Daily','extras:13']]],
 dl:['ladder','Iveco Magirus'],tlf:['tank','MAN TGM',[['Scania','extras:11']]],
 gwl:['logistics','MAN TGM'],mtw:['command','Mercedes-Benz Sprinter',[['VW Transporter T6','extras:7'],['Ford Transit','extras:8']]],
 elw:['command','Mercedes-Benz Sprinter',[['Mercedes-Benz Sprinter (neue Generation)','extras:6']]],
 kdow:['command','PKW',[['Škoda SUV','extras:9']]],
 tsf0:['fire','Mercedes-Benz Sprinter',[['VW LT (Altbestand)','extras:4','old'],['Mercedes-Benz T2 (Altbestand)','historic:11','old']]],
 lf20:['fire','MAN TGM',[['Iveco Eurocargo','support:15']]],
 hlf10:['fire','MAN TGM',[['Iveco Eurocargo','extras:3']]],
 tlf3000:['tank','MAN TGM'],rw:['rescue','MAN TGM',[['MAN TGM (alternative Ausführung)','extras:12']]],
 anhaenger:['trailer','Feuerwehranhänger',[['Kofferanhänger','extras:15']]],
 wlf:['logistics','MAN TGS',[['MAN TGS (alternative Ausführung)','extras:14']]],
 ab:['module','Abrollbehälter']
};
export function expandCatalog(base){
 for(const d of base){const [category,chassis,alts=[]]=baseMeta[d.id];Object.assign(d,{category,chassis,era:'modern',art:d.id});d.variants=[{id:'standard',chassis,art:d.id,era:'modern'},...alts.map(([chassis,art,era='modern'],i)=>({id:'v'+(i+1),chassis,art,era}))];}
 for(const d of additions)d.variants=[{id:'standard',chassis:d.chassis,art:d.art,era:d.era}];
 const all=[...base,...additions];
 for(const d of all)if(['fire','tank'].includes(d.category)&&d.drive==='C'&&d.water>0){d.default={...d.default,schaum:Math.max(d.default.schaum||0,2),zumischer:1,schaumrohr:1};}
 return all;
}
export const variantFor=(d,v='standard')=>d?.variants?.find(x=>x.id===v)||d?.variants?.[0];
export const eraLabel={ddr:'DDR-Altbestand',old:'Ältere Generation',modern:'Moderne Generation'};
export const sourceLabel={inherited:'Übernommener Altbestand',used:'Gebrauchtfahrzeug',new:'Neufahrzeug',legacy:'Bestandsfahrzeug'};
