# Feuerwehr Manager – Einsatzbereit | Alpha 0.1.18

## Alpha 0.1.18 – Einsatzlogistik, Schaumeinsatz und Sammelupdate

Entpacke das Sammelupdate direkt in das bisherige GitHub-Repository von 0.1.16. Alle enthaltenen Dateien ersetzen bzw. hinzufügen. Es sind **keine unveränderten Grafikdateien** enthalten. Vorher über Spielstand & Test einen Spielstand exportieren. Die Speicherkennung bleibt unverändert. Die neuen Module sind `logistics.js` und `notifications.js`; der Service Worker lädt die neue Version. Der lokale Spielstand und vorhandene Beladungen bleiben bei der Migration erhalten; neue Schaumgeräte müssen bei Bestandsfahrzeugen ggf. gekauft und verladen werden.

### Material und Logistik
- Lagerbestand ohne Einkaufsschaltflächen, drei Materialgruppen, Mindestbestand mit einmaliger Nachricht im Postfach bei Unterschreitung.
- Separater Materialkatalog mit Warenkorb und Lieferung nach 15 Minuten. Der Preis wird sofort gebucht; die Ziel-Lagerkapazität wird reserviert.
- Werkstattansicht und Transporte zwischen den Einrichtungen, getrennt nach sauberem und verschmutztem Material. Materialtransporte dauern mindestens zehn Minuten und werden zeitlich simuliert (kein eigenes Transportfahrzeug nötig).
- Zusätzlich: Zumischer, Schaumrohr, Besen, Schaufel, Fass, Löschpulver, Stromerzeuger. Neue Gegenstände haben einfache Symbol-Icons; bisherige Bilddateien bleiben erhalten.

### Einsatz und Nachbereitung
- Nur tatsächlich geforderte bzw. verwendete Ausrüstung wird beansprucht. Schaummittel, Bindemittel und Löschpulver sind Verbrauchsmittel; Schläuche, Saugschläuche und Atemschutz gehen zur entsprechenden Werkstatt; andere eingesetzte Geräte bleiben am Fahrzeug und müssen gereinigt werden. Fehlendes Material wird aus dem Lager ergänzt.
- Fahrzeugnachbereitung: 5, 10 oder 15 Minuten, abhängig vom simulierten Aufwand (kurze Einsätze ohne Material können 2 Minuten dauern). Fehlalarm/Abbruch ohne Materialeinsatz: keine materielle Nachbereitung. Werkstattaufbereitung läuft getrennt und dauert regulär 2 Stunden (bestehende Personalboni bleiben).
- Automatisch oder manuell unter Spielstand & Test einstellen. Bei manuellem Modus im Fuhrpark Reinigung, Aufbereitung, Lagerentnahme, Löschwasser und gegebenenfalls Kraftstoff einzeln auswählen. Fehlbestände führen zu bedingter Einsatzbereitschaft.
- Tankanzeige mit typabhängigem, simuliertem Kraftstoffverbrauch (Fahrt, Pumpenbetrieb, Anhänger); ab unter 50 % Empfehlung zum Tanken, unter 25 % Warnung, unter 10 % keine Alarmierung. Volltanken kostet 1,65 €/l und dauert 5 Minuten. Die Werte dienen dem Spielbalancing, sind keine realen technischen Fahrzeugdaten.

### Anhänger und Abrollbehälter
- Kein eigenständiges Ausrücken. Ein geeignetes Zugfahrzeug bzw. WLF mit qualifizierter Besatzung und passender Spielberechtigung ist erforderlich. Auswählen bei der Alarmierung oder als Standard im Fuhrpark hinterlegen. Gekoppelte Fahrt, gemeinsamer Status, nur ein Kartenmarker; die Beladung beider zählt an der Einsatzstelle. Die Anhängermodelle und Berechtigungen BE/CE sind vereinfacht; bestehende Maschinisten mit C erhalten bei der Migration eine CE-Spielberechtigung. Neue Berechtigungen über die Standortausbildung.
- Zweckgebundene Anhängerbeladung (z.B. Ölschadenanhänger: Bindemittel, Besen, Schaufel, Fässer, Absperrmaterial). Ungeeignete Altbeladung bleibt erhalten, kann entladen werden und zählt nicht als Einsatzmaterial. Abrollbehälter sind nur mit WLF einsetzbar; aktuell nur Fahrzeuge am gleichen Standort kombinierbar.

### Schaumeinsatz
- Pkw-, Lkw-, Wohnwagen- und Wohnmobilbrand: bei bestätigtem Brand Schaumeinsatz vorgesehen. Bei Container-, Kleidercontainer-, Flächen-/Vegetations- und Kellerbrand beträgt die Chance 20 %. Industriebrand behält seinen bisherigen Schaumbedarf. Fehlalarm/Abbruch verbraucht nichts.
- Alle drei Komponenten müssen an der Einsatzstelle vorhanden sein: Schaumkanister, Zumischer und Schaumrohr. Fehlt eine, kein eigener Schaumeinsatz, Funkmeldung/Nachforderung. Schaum wird mengenabhängig verbraucht, benutzte Schläuche werden aufbereitet; Zumischer und Schaumrohr bleiben erhalten. Einsatzbericht trennt Materialeinsatz, Verbrauch und Aufbereitung.
- Vier neue Einsatztypen, insgesamt 31. Vorläufige Spielbalance; keine realen Einsatztaktiken.
- Die Vergütungsänderungen und Push-Vorschau der Alpha 0.1.17 sind vollständig enthalten (siehe unten). **Echte Push-Zustellung, serverseitige Spielstände und Konten sind noch nicht implementiert.**

## Alpha 0.1.17 – Einsatzvergütung und Push-Vorschau

- Individuelle Grundtarife für alle 27 Einsatztypen (siehe Finanzen). Bestätigte Lage: 85–115 % des Grundtarifs, geringere Lage: 50–75 %, Eskalation: 140,25–189,75 %, Fehlalarm/Abbruch: 50 %. Lagefaktor folgt dem bereits gespeicherten Einsatzplan, nicht der Menge alarmierter Fahrzeuge oder Wartezeit. Qualitätsbonus: 10 % bei 100 % Bewertung, 5 % bei 90–99 %, sonst 0 %. Kein Bonus bei Fehlalarm/Abbruch. Zieh-Fix-Koffer bei qualifizierter Türöffnung: 10 % auf die Zwischensumme, einmalig. Alle Beträge werden auf Euro gerundet. Ab Alpha 0.1.17 abgeschlossene Einsätze bekommen die neue Abrechnung; abgeschlossene Altberichte und Buchungen bleiben unverändert.
- Einsatzarchiv zeigt Grundtarif, Lagebetrag, Qualitätsbonus und gegebenenfalls Zieh-Fix-Bonus. Die Nachforderung nennt jetzt auch konkrete Kräfte-, Geräte- und Qualifikationsdefizite. Die bisherige 15-Minuten-Regel bleibt unverändert.
- Spielstand & Test → Push-Vorschau: fiktiver Kleinbrand, Lage, Eskalation, Nachforderung, Abschluss. **Keine echten Benachrichtigungen oder Push-Berechtigung in dieser Version.** Das neue transportunabhängige Modul notifications.js erstellt aus Alarm- und Funkereignissen Nachrichtendaten mit stabiler ID, Einsatz-ID, Kategorie, Zeitpunkt, Titel, Text und Handlungsbedarf. Es ignoriert reguläre FMS-Meldungen. Die spätere serverseitige Zustellung muss pro Benutzer/Gerät Zustell-IDs speichern, erst ab Aktivierung zustellen und wiederholte Übermittlung vermeiden. Beim Serverumzug müssen Konten, serverseitige Simulation, Spielstandspeicherung, Push-Abonnements und sichere Zustellung über HTTPS noch eingerichtet werden; ein bloßer statischer Upload reicht nicht aus.
- Update von Alpha 0.1.16: Update-ZIP entpacken; alle enthaltenen Dateien im Repository-Hauptverzeichnis ersetzen/hinzufügen. Neue Datei notifications.js. Keine Grafikdateien erneut hochladen. Für einen neuen Server die Vollversion verwenden; vorher lokalen Spielstand exportieren. Der Wechsel der Webadresse überträgt den lokalen Spielstand nicht automatisch. Kopfzeile Alpha 0.1.17 prüfen.

122/122 automatisierte Tests bestanden. Keine echte iPhone- oder Serverzustellung getestet.

## Alpha 0.1.16 – Einstellbares Einsatzaufkommen

Unter **Spielstand & Test → Einsatzgenerierung** oder bei der Einrichtung eines neuen Spiels kann der Einsatzrhythmus ausgewählt werden. Die Auswahl wird im lokalen Spielstand gespeichert; der aktuelle Modus erscheint auch in der Übersicht. Bestehende Spielstände ohne Einstellung übernehmen Realistisch. Ein Wechsel ist jederzeit möglich, auch während eines Einsatzes.

| Modus | Ablauf |
|---|---|
| Realistisch (Standard) | An jedem lokalen Spiel-Kalendertag 0, 1, 2 oder 3 zufällige Alarmgelegenheiten (vorläufige Wahrscheinlichkeiten 20 %, 25 %, 30 %, 25 %). Zeitpunkte werden über den Tag verteilt und gespeichert. Gelegenheiten ohne ausreichende Kapazität entfallen, ebenso verpasste Gelegenheiten nach Pausen oder längerer Abwesenheit. Seltene, kapazitätsabhängige Paralleleinsätze wie bisher (5 % pro geeignetem geplantem Alarmversuch). |
| Regelmäßig | Zufällig 3, 4 oder 5 Minuten nach Abschluss des letzten offenen Einsatzes, wenn passende Fahrzeuge, Material und Personal verfügbar sind. |
| Schnell | Eine Minute nach Abschluss des letzten offenen Einsatzes, wenn passende Einsatzmittel verfügbar sind. |

In Regelmäßig und Schnell gibt es keine automatischen Paralleleinsätze. Ist beispielsweise das letzte Fahrzeug auf Rückfahrt oder in Nachbereitung, wird die Kapazität alle 15 Sekunden erneut geprüft. Bei Moduswechsel oder erneuter Aktivierung nach Pause läuft der Abstand ab dann erneut, sofern kein Einsatz offen ist. Manuelle Testalarme und Nachalarmierung sind weiterhin möglich. Der bisherige einmalige Startalarmversuch 30 reale Sekunden nach der allerersten Aktivierung eines neuen Spielstands bleibt als Einstieg erhalten. In Realistisch wird dafür eine verbleibende Tagesgelegenheit genutzt, wenn vorhanden; nur der Einstieg ist eine Ausnahme bei sonst einsatzfreien Tagen. Die reguläre Echtzeit, Einsatzdauer, Finanzen, Material und die AAO bleiben unverändert. Kein Alarmstapel nach Abwesenheit, keine serverseitigen Alarme bei geschlossenem Spiel.

118/118 automatisierte Tests bestanden (einschließlich wechselnder Tagespläne, Moduswechsel, Kapazitätsgrenzen, Pausen, Altspielständen und UI). Echte Darstellung im iPhone-Browser noch nicht geprüft.

**Update von Alpha 0.1.15:** Nur das Update-ZIP entpacken und alle enthaltenen Dateien im bisherigen Repository-Hauptverzeichnis hochladen. Gleichnamige Dateien ersetzen. Keine Fahrzeug-, Hallen- oder Materialbilder erneut hochladen. Kopfzeile Alpha 0.1.16 prüfen.

## Alpha 0.1.15 – Zieh-Fix-Koffer und Standortausbildung Türöffnung

- Der Artikel heißt korrekt **Zieh-Fix-Koffer**. Seine interne Artikel-ID und damit Bestände, Beladung und bestehende Spielstände bleiben unverändert. Alle Bilddateien bleiben unverändert.
- Unter Personal & Ausbildung → Lehrgänge → Standortausbildung steht **Lehrgang Türöffnung** zur Verfügung. Voraussetzung ist Truppmann; der Lehrgang findet an der eigenen Feuerwache statt, nicht in der FTZ. Ein separater Schulungsraum ist für diese praktische Standortausbildung nicht nötig. Vorläufige Spielbalance: ein Spieltag, 150 €; der bestehende Ausbildungsleitungsbonus kann die Dauer verkürzen.
- Türöffnungen bleiben auch auf bisherige Weise möglich. Ist mindestens ein Zieh-Fix-Koffer auf einem Fahrzeug vor Ort und mindestens eine beteiligte eigene Einsatzkraft hat den Lehrgang abgeschlossen, wird der Koffer in der Simulation verwendet und deckt den Bedarf eines Halligan-Tools ab. Der zusätzliche Beleuchtungs-, Kräfte- und sonstige Bedarf bleibt erhalten. Der Koffer ist wiederverwendbar.
- Die Vergütung steigt in diesem Fall einmalig um 10 % des Einsatzgrundbetrags (TH1: 250 € + 25 € = 275 €; bei höherem Stichwort ebenfalls 10 % des dann geltenden Betrags). Kein Bonus bei Fehlalarm, Abbruch, anderer Einsatzart, fehlender Qualifikation oder Koffer nur im Lager / an der Wache / auf Anfahrt.
- Die Funkmeldung, laufende Einsatzansicht, das Archiv und die Finanzbuchung dokumentieren die Verwendung beziehungsweise den Bonus. Vergütungen früher abgeschlossener Einsätze bleiben unverändert.
- 111/111 automatisierte Tests bestanden. Echte Darstellung im iPhone-Browser noch nicht geprüft.

**Update von Alpha 0.1.14:** Nur das Update-ZIP entpacken und alle enthaltenen Dateien im bisherigen Repository-Hauptverzeichnis hochladen. Gleichnamige Dateien ersetzen. Keine Fahrzeug-, Hallen- oder Materialbilder erneut hochladen. Die Kopfzeile muss Alpha 0.1.15 anzeigen.

## Alpha 0.1.14 – Materiallager und Ausrüstungsgegenstände

- Das Materiallager zeigt 22 Artikel in drei Gruppen: Persönliche Schutzausrüstung (inkl. Atemschutzgerät), Brandbekämpfung und Technische Hilfeleistung. Jede Gruppe ist einzeln filterbar. Die Bestände, Preise sowie Einkaufsschaltflächen bleiben direkt zugänglich. Die Lagerbelegung umfasst sauberes und verschmutztes Material.
- Jeder Artikel hat ein separat erkennbares, realitätsnah illustriertes Icon. Die Tragkraftspritze zeigt ein Tragegestell, Manometer und Saug-/Druckanschlüsse; der Schaummittelkanister ist gelb. Es sind KI-generierte Spielgrafiken, keine verbindlichen Geräteabbildungen.
- Fuhrpark: dieselbe Gruppierung, Filter und Icons bei individueller Fahrzeugbeladung. Einkleidung (PSA) bleibt wie bisher der Personalverwaltung vorbehalten. Aufbereitung zeigt dieselben Icons, Materialtransport verwendet gruppierte Artikelauswahl. Neue Artikel starten im Lager mit 0 Stück; bestehende Artikel und Beladungen behalten ihre Werte.
- Die fünf neuen Artikel sind aus dem Lager zu beschaffen, zu transferieren und auf Fahrzeuge zu verladen. Preise, Gewichte und Volumina sind vorläufige Spielbalance-Werte, keine Herstellerdaten. Die Steckleiter bildet spieltechnisch einen Satz ab; der Zieh-Fix-Koffer ist vorläufig der technischen Hilfeleistung zugeordnet und als geschlossener Koffer dargestellt.

| Artikel | Gruppe | Preis | Gewicht | Volumen |
|---|---|---:|---:|---:|
| Werkzeugkoffer | Technische Hilfeleistung | 250 € | 12 kg | 22 l |
| Zieh-Fix-Koffer | Technische Hilfeleistung | 450 € | 10 kg | 22 l |
| Steckleiter | Brandbekämpfung | 1.200 € | 40 kg | 160 l |
| Saugschlauch | Brandbekämpfung | 250 € | 12 kg | 40 l |
| Faltdreieck | Technische Hilfeleistung | 80 € | 4 kg | 6 l |

- Bestehende Standardbeladungen und Einsatzanforderungen wurden nicht geändert; die verbindliche Berücksichtigung der neuen Geräte bei Einsatzauswertung und Standardbeladungen folgt mit der Vertiefung der Einsätze. Die neuen materialbezogenen Bilddateien sind offline verfügbar.
- 105/105 automatisierte Tests bestanden, inkl. Katalog, Bildzuordnung, Kauf, Transfer, Beladung, Lagergrenzen, Altspielständen, Filter und UI-Interaktionen. Echte Darstellung im iPhone-Browser noch nicht geprüft.

**Update von Alpha 0.1.13:** Nur das Update-ZIP entpacken und alle enthaltenen Dateien im bisherigen Repository-Hauptverzeichnis hochladen. Gleichnamige Dateien ersetzen. Fahrzeugbilder und Hallengrafiken wurden nicht verändert und brauchen nicht nochmals hochgeladen zu werden. Die drei neuen Materialbilder müssen mit hochgeladen werden. Die Kopfzeile muss Alpha 0.1.14 anzeigen.

## Aktualisierung über GitHub Pages
Die ZIP-Datei entpacken und **alle enthaltenen Dateien direkt ins bisherige Repository-Hauptverzeichnis hochladen** (keinen zusätzlichen Ordner anlegen). Gleichnamige Dateien überschreiben. Änderungen committen und auf den Pages-Build warten. Anschließend die Seite neu laden. Falls noch die alte Alpha angezeigt wird, die installierte PWA ganz schließen und erneut öffnen bzw. im Browser neu laden. Den lokalen Speicher **nicht löschen**. Der unveränderte Speicherschlüssel `einsatzbereit-alpha01` und das Format 1 übernehmen vorhandene Spielstände. Zur Sicherheit vorher über Spielstand & Test einen JSON-Export erstellen.

Der Standardspielstand übernimmt Hettstedt mit älterem HLF 20. Bei einem neuen Spiel können Ort und Startart gewählt werden. Bereits bestehendes Guthaben, Fahrzeuge, Personal, Wachen, AAO und Einsatzberichte bleiben erhalten; die neue Finanzhistorie startet beim vorhandenen Kontostand. Keine rückwirkenden Vergütungen für bereits abgeschlossene Einsätze.

Lokal: `python3 -m http.server 8000`, dann http://localhost:8000. Nicht per Doppelklick auf index.html starten. Karten und Geodienste benötigen Internet.

## Grafikzwischenversion 0.1.11.1 – Gerätehaus und Fuhrpark

Die grafische Wachenansicht setzt den abgestimmten Entwurf um. 15 verschiedene Raumgrafiken und 17 Fahrzeugdarstellungen sind eingebettet und werden über CSS aus zwei originalen, KI-generierten Bildatlanten dargestellt. Die Illustrationen sind fotorealistisch angelegt; sie sind keine exakten Herstellerfotografien. Die Hallen haben offene Vorderseiten ohne quer verlaufendes rotes Tor, sichtbare Rückwände und Stellplatzmarkierungen. Die Fahrzeuge sind separat auf transparentem Hintergrund dargestellt und zeigen mit der Front zur Ausfahrt.

- Auf dem Smartphone drei breite Kacheln je Zeile, auf mittleren Bildschirmen bis zu vier und auf großen Desktop-Bildschirmen sechs. Ganze Raumbezeichnungen mit sinnvollen Trennstellen. Alle 30 bisherigen Bauplätze bleiben erhalten; ein optionaler Schalter zeigt weitere freie Reihen an. Bestehende Räume behalten ihre ursprünglichen Koordinaten und Kapazitäten.
- Jeder vorhandene Fahrzeugtyp besitzt eine eigene Darstellung. Hallen werden mit dem zugeordneten Fahrzeug gefüllt, solange es an der Wache steht. Während Bestellung, Anfahrt, Einsatz und Rückfahrt bleibt der Stellplatz grafisch leer, mit Hinweis auf den Status. Während Personalzulauf, Nachbereitung und Wartung wird das Fahrzeug weiterhin am zugehörigen Standort dargestellt. Durch Antippen einer belegten bzw. reservierten Halle gelangt man in die Fahrzeugdetails.
- Stellplatzzuordnung ist dauerhaft gespeichert. Ältere Spielstände erhalten automatisch freie Stellplätze, ohne Fahrzeuge umzustrukturieren; nach Verkauf eines Fahrzeugs bleibt die Zuordnung aller übrigen erhalten. Auch bestellte Fahrzeuge reservieren ihren Stellplatz.
- Spind- und Lagerbelegung werden rechnerisch auf die Räume verteilt; Lehrgänge und Werkstattarbeiten werden als Statuswerte am Standort bzw. als Gesamtzahl angezeigt. Kein separates physisches Raum- oder Personenmodell; Wartung bewegt das Fahrzeug nicht automatisch in die Werkstattgrafik. Die neue Darstellung ändert die bisherigen Spielmechaniken nicht.
- Fuhrparkübersicht, Fahrzeugdetail und Beschaffungsmenü verwenden dieselben Fahrzeugbilder. Einsatzkarte verwendet wie bisher die generischen animierten Fahrzeugmarker; spätere fahrzeugspezifische Karten-Icons sowie neue Fahrzeugtypen sind für die weitere Katalogentwicklung vorgesehen.
- Die Ressourcen sind im Service Worker für Offline-Nutzung enthalten. Alle Dateien direkt im Hauptverzeichnis ablegen. Die ZIP-Datei ist wegen der zusätzlichen Bildatlanten größer als bisher.

83/83 automatisierte Tests bestanden. Zusätzlich geprüft: Vollständigkeit der Bildausschnitte, Warte-/Einsatz-/Rückkehrstatus, Stellplatzmigration, Zuordnung beim Verkauf und Kauf, Aufruf des Fuhrparks aus einer Halle und Bau auf einem freien Platz. Die Oberfläche wurde in simulierter DOM-Umgebung getestet. Live-Ansicht im echten Browser und auf dem iPhone ist noch zu prüfen.

## Neuerungen 0.1.11 – Einsatzkatalog, Einsatzarchiv und Alarmrhythmus

### Vereinbarte Änderungen

- Feuerwehrtechnische Zentrale (FTZ): **500 €** Baukosten statt 150.000 €. Ausstattung und täglicher Unterhalt unverändert. Neue Feuerwachen kosten weiterhin 50.000 € und bringen neun qualifizierte Kräfte mit.
- Neu- und Gebrauchtfahrzeuge werden **15 Minuten** nach Bestellung geliefert. Bereits laufende Bestellungen behalten ihre zugesagte Lieferzeit.
- Unter Einsätze & Funkraum gibt es die Unterreiter Aktive Einsätze und Einsatzarchiv. Vorgang wird unmittelbar nach Abschluss im Archiv angezeigt, auch während Fahrzeuge noch zurückfahren. Reguläre Einsatzliste, Alarmzähler und Einsatzmarker zeigen ausschließlich nicht abgeschlossene Einsätze. Fahrzeuge auf Rückfahrt bleiben auf der Karte sichtbar.
- Das Archiv enthält Alarmzeit, Abschluss, Dauer, Stichwort/Ergebnis, Ort, Einsatzvergütung, Auswertung, Defizite, Verletzungen, externe Unterstützung und Funkprotokoll. Neu alarmierte Fahrzeuge erhalten einen historischen Datensatz aus Funkrufname, Typ, Wache, Alarmzeit und vollständiger Besatzung. Report speichert tatsächlich abgezogene Materialmengen (Verbrauch und Aufbereitung) sowie Löschwasser. Das Protokoll erfasst zusätzlich Rückfahrt und Bereitschaft nach Nachbereitung. Historische Daten ändern sich bei Umbenennung oder Verkauf nicht. Frühere Abschlüsse bleiben unverändert und werden automatisch aus den vorhandenen Spielstanddaten angezeigt; damals nicht gespeicherte Werte sind als fehlend gekennzeichnet.
- Archiv nach Alarmdatum und Stichwort filtern; Textsuche nach Einsatz, Ort, Fahrzeug, Wache und gespeicherten Personennamen. Je 25 Berichte pro Seite.

### Ruhiger, kapazitätsabhängiger Einsatzrhythmus

- Im Normalbetrieb höchstens ein laufender Einsatz; bei einem fälligen automatischen Alarmversuch während eines bereits laufenden, ausreichend versorgten Einsatzes beträgt die Chance auf einen Paralleleinsatz **5 %**, sofern weiteres geeignetes Personal, Fahrzeuge, Material und Wasser vorhanden sind. Höchstens zwei offene Einsätze. Die 5 % sind keine Garantie, dass genau 5 % aller Einsätze parallel auftreten.
- Wenn ein Alarm noch nicht bearbeitet wird, eine Nachforderung offen ist, sämtliche geeigneten Fahrzeuge gebunden sind oder keine vollständige geeignete Besatzung vorhanden ist, wird keine zusätzliche Alarmierung erzeugt. Die Prüfung verwendet dieselbe Besatzungsauswahl wie die Alarmierung; Kräfte werden nicht doppelt gezählt. Sie ist bewusst konservativ (vereinfachte Auswahl der Fahrzeugkombinationen), keine echte Leitstellen-/AAO-Vorschrift.
- Bestehende Einsätze dürfen sich weiterhin verschärfen; Nachalarmierungen sind unabhängig davon möglich. Fremde Einsätze werden abstrahiert und nicht vergütet. Kein Rückstau bei Spielpause, langer Abwesenheit oder fehlender Kapazität.
- Normaler Zufallsrhythmus weiterhin 1–6 Stunden zwischen Alarmversuchen; ohne laufenden Einsatz und ohne geeignete Mittel erneute Prüfung nach fünf Minuten. Bei offenen Einsätzen bleibt der reguläre Rhythmus, auch wenn der Parallelversuch abgelehnt wird. Keine Erhöhung der Einsatzfrequenz durch Wachenanzahl.
- Neue Spiele starten wie zuvor pausiert. Der einmalige Startalarmversuch beginnt nach 30 realen Sekunden ab Aktivierung; nur wenn die nötigen Mittel verfügbar sind. Der Startalarm ist nun pro neuem Spielstand einmalig statt bei jedem Öffnen. Ältere Spielstände werden nicht nachträglich mit einem Testalarm belastet; vorhandene Einsätze bleiben erhalten, auch wenn sie noch aus der früheren Version stammen und die neue Obergrenze überschreiten.
- Manuelle Testalarme können bewusst eine Lage unabhängig vom Material/Fahrzeugbestand erzeugen, bleiben auf maximal zwei offene Einsätze beschränkt und beachten Spezialqualifikationen und die vorhandene Adressregel für Tragehilfe.

### Katalog

27 Einsatzarten (12 bisherige + 15 neue), mit individuellen AAO-Einträgen, Lagevarianten, Einsatzdauer, Personal-, Fahrzeug-, Qualifikations- und Materialbedarf, Vergütung und dynamischer Lageentwicklung einschließlich Fehlalarm. Größere Lagen benötigen je nach Typ z. B. Drehleiter, Rüstwagen oder Einsatzleitwagen. Anforderungen werden in AAO und bei Alarm angezeigt; fehlende Fahrzeugtypen fließen in die Auswertung ein. Normale kleine Lagen werden bei der Auswahl höher gewichtet als große; Verkehrslagen tagsüber moderat stärker gewichtet. Angaben sind fiktive Spielbalance-Werte, keine realen Alarmstufen oder Einsatzpläne.

| Neue Einsatzstufe | Neue Typen |
|---|---|
| F02 | Schornsteinbrand, Gartenlaubenbrand |
| F03 | Wohnungsbrand, Dachstuhlbrand, Kellerbrand |
| F04 | Industriebrand |
| F05 | Brand mit Menschenrettung |
| TH1 | Türöffnung, Baum auf Straße, Wasser im Gebäude, Tierrettung |
| TH2 | Sturmschaden |
| TH3 | Lkw-Verkehrsunfall, Arbeitsunfall |
| TH4 | Schwerer Verkehrsunfall |

Vergütungen pro bestätigtem Abschluss: F01 350 €, F02 750 €, F03 1.500 €, F04 3.000 €, F05 4.000 €, TH1 250 €, TH2 1.000 €, TH3 2.000 €, TH4 3.500 €. Fehlalarm/Abbruch 50 %; höhere Stichwörter bei dynamischer Eskalation gelten wie zuvor für die Auszahlung. F03 kann zu F04, TH3 zu TH4 ansteigen; F04/F05/TH4 können sich auch innerhalb ihres Stichwortes verschärfen. ABC und Großschadenslage sind noch nicht als eigenständige Einsätze umgesetzt. Wetterabhängige Lagen und weitergehende Fahrzeugfunktionen sind nächste Entwicklungsschritte.

### Tests

79/79 automatisierte Tests bestanden. Darunter Archiv-UI und Altberichte, Filter, Namenshistorie, Materialverbrauch, Rückkehr, neue Katalogtypen mit Fehlalarm, Sonderfahrzeugdefizite, 95/5-Regel, maximal zwei offene Einsätze, doppelt gezählte Besatzungen verhindert, Pause, kein Fahrzeug, erneuter Spielstart, Lieferzeit, FTZ-Preis und vorherige Funktionen. UI-Tests in simulierter DOM-Umgebung; echte iPhone-/Safari-, Kartenserver- und GitHub-Pages-Tests stehen aus.

## Hotfix 0.1.10.2 – Ruhiger Spielstart

- Sowohl Übernahme als auch Neugründung sowie das erstmalige Öffnen ohne Spielstand beginnen mit pausiertem Alarmbetrieb. Keine automatischen Einsätze während der Einrichtung.
- Oben rechts auf „Pausiert“ tippen, wenn die Einrichtung abgeschlossen ist. Der einmalige automatische Startalarm wird erst 30 reale Sekunden nach der Aktivierung fällig. Erneutes Pausieren vor Ablauf unterbricht diese Frist; erneute Aktivierung startet die 30 Sekunden neu. Danach normaler Einsatzrhythmus.
- Laden und Importieren vorhandener Spielstände behalten deren gespeicherten Alarmbetrieb bei. Eine normale Alarmbetriebspause betrifft nur automatische neue Einsätze; Spielzeit, Lieferungen, Lehrgänge, Finanzen und Bewerbungen laufen weiter. Manuelle Testalarme bleiben möglich.
- Die Korrekturen der mobilen Darstellung aus 0.1.10.1 bleiben enthalten. 69/69 automatisierte Tests bestanden, einschließlich Neustart, Aktivierung, Pause, Altspielständen und UI. Kein praktischer iPhone-Test.

## Hotfix 0.1.10.1 – Mobile Darstellung

- Die Karte erhält einen eigenen Stapelkontext. Wachen-Schaltfläche, Kartenbeschriftungen, Marker und Attribution können dadurch nicht mehr über dem geöffneten Seitenmenü liegen.
- Die Kopfzeile passt sich an schmale Smartphone-Bildschirme an; Titel, Menü und Alarmbetrieb-Schaltfläche bleiben nebeneinander verfügbar.
- Unveränderte Spiellogik und Spielstandsstruktur; keine neue Partie erforderlich. Aktualisierte Ressourcen- und Cache-Version.
- 65/65 automatisierte Funktionstests einschließlich CSS-/Cache-Regressionsprüfungen bestanden. Kein Live-Test auf einem iPhone; eine lokale Browser-Binärdatei ist nicht verfügbar.

## Neuerungen 0.1.10 – Dienstgrade und Funktionen

Unter **Personal & Ausbildung** finden sich Personalübersicht, Lehrgänge und Funktionen. Die Personalakte zeigt Dienstgrad, Dienstzeit, nächste mögliche Beförderung, noch erforderliche Lehrgänge, Wartezeit und zugewiesene Funktionen. Ist ein Mitglied vollständig eingekleidet und sind Frist und Ausbildung erfüllt, erscheint genau eine Beförderungsmitteilung im Postfach. Der Spieler entscheidet, wann er die Beförderung ausführt. Kein automatischer Aufstieg und kein Überspringen von Dienstgraden. Die Mindestdauer der nächsten Stufe zählt ab der tatsächlich vorgenommenen Beförderung.

| Dienstgrad | Wartezeit ab letzter Beförderung | Mindestgesamtdauer | Lehrgang |
|---|---:|---:|---|
| Feuerwehranwärter | 0 Tage | 0 Tage | – |
| Feuerwehrmann | 2 Tage | 2 Tage | TM |
| Oberfeuerwehrmann | 5 Tage | 7 Tage | TM |
| Hauptfeuerwehrmann | 14 Tage | 21 Tage | TF |
| Löschmeister | 14 Tage | 35 Tage | GF |
| Oberlöschmeister | 18 Tage | 53 Tage | GF |
| Hauptlöschmeister | 30 Tage | 83 Tage | GF |
| Brandmeister | 30 Tage | 113 Tage | ZF |
| Oberbrandmeister | 60 Tage | 173 Tage | ZF |
| Hauptbrandmeister | 60 Tage | 233 Tage | VF |

Neue Aufnahmen beginnen als Feuerwehranwärter. Vorhandenes bzw. zum Spiel- oder Wachenstart erhaltenes erfahrenes Personal erhält einen Startdienstgrad anhand der höchsten Qualifikation und bei TM, GF und ZF zusätzlich der bisherigen Einsatzerfahrung. Die Mindestdienstzeit für diesen Startdienstgrad wird fiktiv angerechnet; die nächste Wartezeit beginnt bei der Initialisierung. Bisherige Qualifikationen, Mitgliedschaft, Spielstände und Einsätze bleiben erhalten.

**Funktionen:** Manuell besetzen, neu besetzen oder abberufen. Nur geeignete Mitglieder sind auswählbar. Leitungsfunktionen und ihre Stellvertretungen sind personell getrennt; für Kreisausbilder sind mehrere Stellen möglich. Funktionen bleiben bis zur Besetzung frei.

| Funktion | Voraussetzung | Spielwirkung |
|---|---|---|
| Stadtwehrleiter | ZF | Personalzulauf aller Wachen −5 % |
| Stellv. Stadtwehrleiter | ZF | Ersatz bei unbesetzter Stadtwehrleitung |
| Ortswehrleiter | GF | Personalzulauf der eigenen Wache −10 % |
| Stellv. Ortswehrleiter | GF | Ersatz bei unbesetzter Ortswehrleitung |
| Gerätewart | GW | Fahrzeugwartung 3 statt 4 Stunden |
| Atemschutzgerätewart | AGW | Aufbereitung mit Atemschutzmaterial 90 statt 120 Minuten |
| Jugendfeuerwehrwart | JW | Bei aktiver Jugendfeuerwehr zusätzlicher Bewerber alle 5 statt 7 Tage |
| Ausbildungsbeauftragter | GF | Interne Lehrgänge eigener Mitglieder −10 % |
| Kreisausbilder | Ausbilderqualifikation A_* | Vorrang bei passendem internen Lehrgang; Dauer −10 % bei Einsatz als Ausbilder |

Leitungsboni wirken multiplikativ (gemeinsam 14,5 % kürzere Personalzulaufzeit, nicht kürzere Straßenfahrzeit). Stellvertretungen verdoppeln die Leitungsboni nicht. Ausbildungsboni werden nicht addiert; externe Landeslehrgänge behalten ihre Dauer. Der bisherige Preisvorteil für eigene Ausbilder bleibt erhalten. Der Atemschutzgerätewart der Hauptwache kann auch die Aufbereitung anderer Wachen beschleunigen.

Neue Lehrgänge: Gerätewart (2 Tage, TM vorausgesetzt, Hauptwache/FTZ) und Atemschutzgerätewart (2 Tage, AGT vorausgesetzt, FTZ), je 350 €. Die bisherige tägliche Bewerbung bleibt von der Jugendfeuerwehrregelung unberührt. Für alle Fristen gilt die bestehende Spieluhr. Benachrichtigungen werden auch nach Offline-Zeit nachgeholt, ohne Duplikate.

Die Dienstgrade, Wartezeiten, Qualifikationszuordnung und Funktionsboni sind fiktive Regeln für das Spiel, keine Abbildung realer Beförderungsvorschriften.

## Testprotokoll 0.1.10

63/63 automatisierte Tests bestanden. Zusätzlich zu allen bisherigen Tests wurden die vollständige 233-Tage-Laufbahn, Lehrgangsvoraussetzungen, Wartezeiten, Offline-Mitteilungen ohne Duplikate, Übernahme erfahrener Mitglieder, Funktionsbesetzung, Personalzulauf und Wartungs-/Ausbildungsboni geprüft. Bedienung von Personalakte, Postfach und Funktionen wurde in simulierter DOM-Umgebung getestet. Live-Browser, iPhone, Online-Kartendienste und GitHub Pages wurden nicht live getestet.

## Neuerungen 0.1.9

**Dynamische Einsatzsimulation:** Neue Einsätze erhalten bei Alarmierung einen verdeckt gespeicherten Lageverlauf. Die übrigen Informationen und vorhandenen AAO-Zuordnungen werden nicht verändert. Die vier Ausgänge unterscheiden sich in Personal-/Materialbedarf, Dauer und Funkmeldungen. Alle derzeitigen Einsatztypen können Fehlalarme sein.

| Einsatzart | Bestätigt | Geringer | Verschärfung | Fehlalarm/Abbruch |
|---|---:|---:|---:|---:|
| Regelfall | 65 % | 15 % | 10 % | 10 % |
| Rauchmelder | 50 % | 15 % | 10 % | 25 % |
| BMA | 45 % | 15 % | 10 % | 30 % |

- Bestätigte Lagen: Einsatzzeit 85–115 % der ursprünglichen Zeit; ebenso wie bisher abhängig vom tatsächlichen Kräfte- und Materialbedarf.
- Geringere Lage: ca. 50–75 % der Grunddauer und verringerter Kräfte-/Materialbedarf; volle Vergütung des ursprünglichen Stichwortes.
- Verschärfung: 5–10 Minuten nach Eintreffen kann sich die Lage ändern. F01 wird F02, F02 wird F03, TH1 wird TH2, TH2 wird TH3. Das neue Stichwort erscheint in Einsatzliste, Lagebericht und Abschluss. Der Materialbedarf, Kräftebedarf und die Einsatzzeit steigen. Die Vergütung entspricht dem erhöhten Stichwort. F03 und TH3 sind aktuell Eskalationsstufen, keine direkt generierten eigenen Alarmtypen; Großschadenslage weiterhin vorbereitet.
- Fehlalarm: nach Eintreffen erkennbar, Kontrolle vor Ort 5–15 Minuten. Keine Materialentnahme, keine Verletzungssimulation und keine materialbezogene Nachbereitung. Vergütung: 50 % des ursprünglichen Satzes. Eine zuvor eingeschränkte Fahrzeugbereitschaft bleibt erhalten.
- Einsatzabbruch: 20 % der Fehlalarmverläufe werden bereits während der Anfahrt von der Leitstelle beendet. Die Fahrzeugroute endet am erreichten Wendepunkt; noch nicht ausgerückte Kräfte werden sofort freigegeben. Rückkehr ohne Materialverbrauch, 50 % Vergütung.
- **Nachalarmierung** während laufender Einsätze: bei ausreichendem Defizit erhält der Spieler eine sichtbare Nachforderung mit 15 Minuten Reaktionsfrist. Rechtzeitig alarmierte, noch unterwegs befindliche Fahrzeuge erhalten gegebenenfalls einmalig zusätzliche Anfahrtszeit (höchstens 15 Minuten). Falls weiter Bedarf besteht, wird automatisch die Nachbarfeuerwehr simuliert alarmiert; Anfahrt 15 Minuten. Bei ausreichender eigener Nachalarmierung entfällt die externe Hilfe. Die Einsatzzeit wird anhand der Lage und der verfügbaren Mittel neu berechnet. Die Nachbarfeuerwehr bleibt eine nicht steuerbare, abstrakte Unterstützung.
- Materialverbrauch wird über alle eingesetzten Fahrzeuge verteilt. Erforderliche Mengen werden nicht mehr bei jedem Fahrzeug vollständig abgezogen.
- Zeitablauf bei geschlossenem Spiel: fällige Statuswechsel, Nachforderungen, Lageänderungen, Rückkehr und Nachbereitung werden in zeitlicher Reihenfolge nachgeholt. Bereits bestehende Einsätze aus älteren Spielständen behalten ihren bisherigen Verlauf und werden nicht nachträglich zu Fehlalarmen.
- Unter Einsätze & Funkraum → Testalarm kann der zu prüfende Lageverlauf ausgewählt werden (zufällig, bestätigt, geringere Lage, Verschärfung, Fehlalarm oder Abbruch). Reguläre Zufallsalarme sind weiterhin zufällig.

## Testprotokoll 0.1.9

54/54 automatisierte Tests bestanden. Geprüft: alle bisherigen Funktionen, sämtliche aktuellen Einsatzarten mit erzwungenem Fehlalarm, Vergütung, Materialverbrauch, Lageänderung, Nachalarmierung über die Spieloberfläche, externe Unterstützung, Abbruch, Rückkehr, Altspielstand und Offline-Zeitfortschritt. Echte Browser-, iPhone- und GitHub-Pages-Prüfung sowie Online-Kartendienste sind nicht live verifiziert. Alle Wahrscheinlichkeiten, Fristen, Einsatzbedarfe und Vergütungssätze sind fiktive Spielbalance-Werte.

## Neuerungen 0.1.8 (aktualisiert)

- Mindestens ein neuer regulärer Aufnahmeantrag je 24 Stunden, auch bei ausgeschaltetem Alarmbetrieb. Verstrichene 24-Stunden-Intervalle während einer Spielpause werden beim nächsten Laden einzeln nachgeholt. Der nächste planmäßige Eingang steht im Postfach. Jugendfeuerwehr und manuelle Testbewerber bleiben als zusätzliche Quellen erhalten. Bestehende Spielstände übernehmen den neuen Rhythmus automatisch.

- **Personal & Ausbildung:** Ein gemeinsamer Menüpunkt mit den Unterreitern Personalübersicht und Lehrgänge. Aus einer Personalakte kann direkt ein Lehrgang für das ausgewählte Mitglied geplant werden. Im Lehrgangsbereich sind weiterhin alle Wachen erreichbar. Der Bereich bleibt auf beiden Unterseiten im Hauptmenü hervorgehoben.

## Testprotokoll 0.1.8
43/43 automatisierte Tests bestanden. Tests prüfen 24-Stunden-Takt, Offline-Nachholung ohne Duplikate, Übernahme älterer Spielstände sowie die gemeinsame Personal- und Ausbildungsnavigation, Personenauswahl und Buchung. Live-Browser/iPhone/GitHub Pages nicht getestet.

## Neuerungen 0.1.7

- **Nachbereitung** beginnt nach Ankunft an der Wache automatisch und dauert 5 Minuten. Die Fahrzeuge sind in dieser Zeit nicht verfügbar. Bei fehlendem Tauschmaterial bleibt die bedingte Bereitschaft bestehen, bis das Material aufgefüllt ist. Verschmutztes Material muss weiterhin in der Werkstatt aufbereitet werden.
- **Lagemeldungen:** Mehrere fest gespeicherte Zufallsvarianten pro Einsatztyp; zum Beispiel Container, Mülltonne, Busch oder Unrat beim Kleinbrand. Erst bei Erkundung wird die Lage bekannt. Funkmeldungen verwenden Einsatzleitung statt Einsatzführung bzw. Einheitsführung. Im Fuhrpark steht Anzeigen statt Verwalten.
- **Finanzen:** Neues Menü mit Guthaben, Einnahmen, Ausgaben, Journal, Tageshaushalt und 7-/30-Tage-Prognose. Beträge sind fiktive Spielwerte. Alle Einsätze der aktuellen Kataloge werden je Stichwort vergütet (F01 350 €, F02 750 €, TH1 250 €, TH2 1.000 €). F03, TH3 und Großschadenslage sind als Vergütungssätze vorbereitet, aber noch keine eigenen spielbaren Einsatztypen. Auszahlungen erfolgen einmalig.
- **Startbudgets:** Übernahme 100.000 €, Neugründung 200.000 €. Die erste Wache ist im Neuaufbau bereits vorhanden. Neue Feuerwachen kosten 50.000 € und werden sofort mit 9 qualifizierten, zunächst verfügbaren Mitgliedern, einem Stellplatz, 10 Spinden, kleinem Materiallager, Kleiderkammer und Büro errichtet. Fahrzeuge nicht inbegriffen. Die FTZ kostet 150.000 €, umfasst einen Schulungsraum, Büro und Großlager ohne Einsatzpersonal.
- **Fahrzeug-/Gebäudebeschaffung:** Beschlossene neue Preise; zusätzlicher Stellplatz 10.000 €, Umkleide 5.000 €, kleiner Lagerraum 5.000 €, großer 12.500 € etc. Fahrzeugpreis enthält die typübliche Grundbeladung. Lieferung weiterhin 1 h. Gebrauchte Fahrzeuge kosten 65 % des Neupreises und haben bei Lieferung 55–75 % Zustand. Verkaufserlös = 65 % Neupreis × Zustand, abgerundet. Beim Verkauf werden AAO-Zuordnungen entfernt; die Beladung wird mitverkauft.
- **Tage:** 2.000 € Grundzuschuss + 500 € je Feuerwache + 25 € je aktivem Mitglied. 150 € Wachenunterhalt + 25/75/100 € je geliefertem Klein-/Lösch-/Sonderfahrzeug + 250 € FTZ. Keine Personalgehälter. Abrechnung jeweils 24 Stunden nach Finanzstart; Offline-Tage werden beim erneuten Öffnen mit dem vorhandenen Bestand nachgebucht. Unbezahlbare laufende Kosten werden in dieser Alpha als erlassen protokolliert. Keine negativen Salden oder Kredite. Die Prognose ist ohne Einsätze, Käufe und Sonderbuchungen.
- **Lehrgangskosten:** TM 150 €, TF 250 €, SF 100 €, AGT 300 €, MA 350 €, TH 300 €, GF 500 €, ZF 750 €, VF 1.000 €; Speziallehrgänge 500 €. Bei eigenem verfügbarem Ausbilder und passender Ausbildungsstätte 50 % Preisnachlass.
- **Postfach:** Aufnahmeanträge inkl. Lebenslauf, Qualifikationen, Annahme/Ablehnung und Auswahl der Wache; weiterhin freie Spinde, Kleiderkammer und PSA für einzelne Bewerber nötig. Nachrichten über Lieferungen, Lehrgangsabschlüsse, neue Gebäude, Fördermittel, Spenden und Feuerwehrfeste; ungelesene Nachrichten werden im Menü gezählt. Anträge bleiben mit ihrem Bearbeitungsstatus im Postfach erhalten. Angebote können beantragt oder abgelehnt werden.
- **Weitere Einnahmen:** Gelegentliche Förderangebote (erstmals nach 1–3 Tagen, dann alle 3–6 Tage geprüft; 7 Tage gültig). 30 % Zuschuss auf die nächste passende Fahrzeug-, Wachen- oder Raumbeschaffung, maximal 15.000/15.000/5.000 €. Auszahlung bei Kauf, Angebot einmalig einlösbar. Spende erstmals nach 3–7 Tagen, danach alle 5–10 Tage (500–1.500 €). Feuerwehrfest: 500 € Kosten, 2.500 € Einnahmen nach 6 Std., einmal alle 7 Tage.
- **Testwerkzeuge:** Test-Förderangebot, Testbewerber, Zeit und Testbudget sind in Spielstand & Test verfügbar; sie verändern den Spielstand und sind als Tests gekennzeichnet.

## Testprotokoll 0.1.7
39/39 automatisierte Tests bestanden (Node.js; inklusive UI-Ansichten in simulierter DOM-Umgebung, Migration, täglicher Offline-Abrechnung, Einmalbuchungen, Förderfristen, Verkauf, Startkapital, Wachenneubau, Nachbereitung und PWA-Dateipfade). Ein zusätzlicher echter Chromium-Test konnte wegen fehlender Browser-Binärdatei nicht gestartet werden. iPhone/Safari, echte Kartenabfragen, Ton und GitHub-Deployment sind nicht live verifiziert. Die Preise und Intervalle sind Spielbalance-Vorschläge und können bei späteren Tests angepasst werden.

## Historische Versionshinweise

## Neuerungen 0.1.6
- Einsatzort statt Alarmort in den Einsatzdetails; Alarmzeit und Lagebeschreibung bleiben.
- Roter Zähler neben Öffnen in der Einsatzliste sowie bei aktiven Alarmierungen in der Übersicht. Neue Funkmeldungen zählen auf, Öffnen setzt die Zahl zurück. Auch bei geöffneten Details werden neue Meldungen angezeigt und gezählt, bis Öffnen erneut gewählt wird. Der Lesestand bleibt gespeichert. Bereits vorhandene Meldungen in Altspielständen gelten beim Update als gelesen.
- Anfahrt halbiert (Straßenroute und geschätzte Ersatzroute, mindestens 60 Sekunden statt 120). Die Echtzeituhr, Personalzulauf, Rückfahrt und Nachbereitung bleiben unverändert. Schon laufende Anfahrten behalten ihre gespeicherte Ankunftszeit.
- Feuerwachen → Wachenname → Ändern: freie, dauerhaft gespeicherte Benennung. ID, Gebäudetyp, Lage, Personal, Fahrzeuge und Räume bleiben gleich.
- Ein automatischer zufälliger Testalarm pro Spielstart bzw. Neugründung nach ungefähr 30 realen Sekunden. Bei ausgeschaltetem Alarmbetrieb wartet der Testalarm bis zur Aktivierung. Diese einmalige Testalarmierung kann auch bei bereits offenen Einsätzen erfolgen; der normale Zufallsgenerator läuft danach wie bisher weiter (max. drei offene automatische Einsätze). Manuelle Testalarme bleiben möglich. Der Alarmton setzt browserbedingt eine vorherige Interaktion voraus. Kein Hintergrund-Push.
- TH1 Tragehilfe ausschließlich an adressierten Gebäudepunkten aus den Kartendaten, offensichtliche Nicht-Wohngebäude werden herausgefiltert, sofern entsprechende Tags vorliegen. Ohne geeignete Adresse wird Tragehilfe bei Zufallsalarmen übersprungen; bei manuellem Testalarm erscheint ein Hinweis. Nicht alle OSM-Adressen sind als Wohngebäude klassifiziert; bestehende Einsätze werden nicht nachträglich verschoben.
- B1/B2 heißen nun F01/F02, die alten internen IDs und AAO-Zuordnungen bleiben erhalten. Neue F02-Typen: Containerbrand, PKW-Brand, Flächenbrand, Rauchmelder ausgelöst, BMA-Auslösung. Kleinbrand und unklare Rauchentwicklung sind weiterhin enthalten. Die neuen Typen besitzen eigene AAO-Einträge und vorläufige feste Lageszenarien, Material-/Personalwerte und Zeiten. BMA bevorzugt entsprechend gekennzeichnete Nicht-Wohngebäude, soweit verfügbar; außerhalb der Tragehilfe ist weiterhin ein gekennzeichneter Lageersatz möglich. Rauchmelder und BMA zunächst als Kontroll-/Fehlalarm-Szenarien; weitere Varianten folgen später.

## Testprotokoll 0.1.6
28/28 automatisierte Tests erfolgreich: vollständige Suite einschließlich neuer Einsatzkataloge, Tragehilfe mit/ohne Karte, Funk-Lesestand, Wachenname, 30-Sekunden-Alarm und Pause, Anfahrt/Rückfahrt, Zeitfortschritt, Spielstand und UI-Smoke-Test. Keine echte Browserprüfung: Chromium-Binärdatei fehlt. Externe Kartendienste/OSRM wurden simuliert, nicht live geprüft; GitHub-Deployment sowie iPhone-Touch/Audio/PWA bleiben für den praktischen Test offen.

## Neuerungen 0.1.5
- Neue Alarmorte werden nach Einsatzart aus einem örtlichen OSM-Katalog ausgewählt: Straßenabschnitte (Ölspur, Verkehrsunfall, Fahrzeugbrand), adressierte Objekte (Gebäudebrand, Tragehilfe), Freiflächen (Vegetationsbrand, Kleinbrand). Kartendaten werden über die öffentliche Overpass API (https://overpass-api.de/api/interpreter) im Umkreis von 2,8 km geladen. Die Geometrie ausgewählter Straßenabschnitte bestimmt den Einsatzpunkt; bei Gebäuden und Flächen sind die von OSM gelieferten Punkte bzw. Mittelpunkte angenähert. Kartenobjekte und fiktive Koordinaten werden an die öffentlichen Dienste übermittelt. Abfrage wird lokal für 24 Stunden je Spielgebiet gespeichert; Fehler werden frühestens nach zwei Minuten erneut versucht.
- Straßen ohne eindeutige Hausnummer erhalten Hausnummer 0. Exakte Hausnummern stammen aus Kartendaten. Bei nicht bestätigten Straßen oder außerhalb bebauter Bereiche werden Orts- und ungefähre Richtungs-/Entfernungsbeschreibungen angezeigt. Wenn der Katalog noch lädt oder der passende Objekttyp fehlt, erhalten Einsätze ausdrücklich nur angenäherte Einsatzorte (Ausnahme seit 0.1.6: Tragehilfe). Alte Einsätze behalten ihre Position. Ein manueller Testalarm wartet bei laufendem Katalogabruf höchstens acht Sekunden. Öffentliche Dienste sind nicht garantiert verfügbar.
- Funkfarben: Rot = Leitstelle, Gelb = Alarmierung eigener Fahrzeuge, Grün = Status 3/4, Blau = Lage, Orange = Nachforderung, Grau = Abschluss. Während des Personalzulaufs bleibt Status 2 erhalten.
- Fuhrpark → Fahrzeug verwalten → Funkrufname → Ändern. Der Fahrzeugtyp bleibt unverändert. Funkrufname wird in neuen Funkmeldungen, Karte, AAO, Fahrzeuglisten und Einsatzübersichten angezeigt. Historische Meldungen behalten ihren Wortlaut.
- Neu bestellte Fahrzeuge werden nach 60 realen Spielminuten geliefert. Bereits laufende Bestellungen behalten ihre ursprünglich gespeicherte Lieferfrist.
- Kartensteuerung: Wache und Einsatz zentrieren bleiben; Plus/Minus und Richtungspfeile entfernt. Maus-/Touch-Gesten und Mausrad bleiben.
- Spielstandformat und Speicherschlüssel wie bisher.

## Neuerungen 0.1.4 (weiterhin enthalten)
- Einsatzkarte direkt unterhalb der Einsatzliste; gemeinsam mit der bisherigen Spielkarte nutzt sie dieselbe Touch-/Maussteuerung.
- Blaue Anfahrtsroute, grüne Rückfahrt, gestrichelte Luftlinie als Ersatz bei fehlender Straßenroute. Fahrzeugmarkierungen bewegen sich anhand des tatsächlichen Simulationsfortschritts.
- Sekundengenauer Countdown (MM:SS), Entfernung, Fahrzeugname, Herkunft und Ziel. Bei Personalzulauf umfasst der Countdown die verbleibende Zulauf- und geschätzte/ermittelte Fahrzeit.
- Straßenroute via öffentliches OSRM-Demosystem: https://router.project-osrm.org/route/v1/driving/ (API: https://project-osrm.org/docs/v5.24.0/api/). Die Abfrage erfolgt einmal je Fahrzeugfahrt, identische Routen werden im Arbeitsspeicher wiederverwendet, Anfragen werden seriell und mit mindestens 1,1 s Abstand ausgeführt. Nur für nichtkommerziellen Alpha-Test; kein garantierter Betrieb, keine Live-Verkehrsdaten. Vor einer öffentlichen Veröffentlichung muss ggf. ein eigener Routingdienst bereitgestellt werden. Fahrzeug- und Einsatzkoordinaten (fiktive Spielstandorte) werden für die Route an diesen Dienst übermittelt.
- Die Normalfahrzeit aus der Route wird für die Rückfahrt verwendet (mindestens zwei Minuten), für die Anfahrt seit 0.1.6 halbiert (mindestens eine Minute). Ist die Antwort beim Ausrücken noch nicht verfügbar, bleibt die bereits berechnete Ankunftszeit erhalten; eine später aufgelöste Route verändert nur die Darstellung. Rückfahrt verwendet vereinfachend denselben Straßenverlauf umgekehrt. Bei Ausfall ist die Luftlinienroute ausdrücklich gekennzeichnet.
- Funkprotokoll mit textlichen Zusatzinformationen, Ausrückmeldung, Eintreffen, Lagebeurteilung, tatsächlichen Ressourcen-/Qualifikationsdefiziten, Nachforderung, Eintreffen externer Unterstützung und Abschlussmeldung. Keine taktische Spielersteuerung. Alte Einsätze werden anhand vorhandener Zustände angezeigt, ohne rückwirkende erfundene Funkzeitpunkte.
- vehicle-graphics.js enthält eine erweiterbare Zuordnung von Fahrzeugtyp zu Grafikdatei und Ausrichtung. Aktuell generische Richtungsmarker; individuelle Grafiken können später ergänzt werden.
- Weiterhin vorhandene Adressermittlung und Alarmton (Tonfreigabe durch Interaktion, kein Push bei geschlossener App).

## Testprotokoll 0.1.5
Ausgeführt: npm test, 22/22 erfolgreich. Neu: Lieferzeit exakt 60 Minuten, Rufname/Typ/ID/AAO, Kartendaten und einsatzartabhängige Koordinaten, Reverse-Geocoding, Hausnummernregeln, Funkfarben und FMS, Kartensteuerung mit nur Wache. Zusätzlich: Tests für die bisherige Spiellogik, Spielstand-Kompatibilität, erfolgreiche und fehlgeschlagene OSRM-Antworten (gemockt), einmalige Routenabfrage, Geometrie-Interpolation, Countdown, Einsatzankunft, Funkprotokoll, Dateipfade und Service Worker. Die DOM-Ansichten, Kartenmarker und Pointer-Drag wurden in einer simulierten DOM-Umgebung geprüft.
Nicht geprüft: tatsächliche Erreichbarkeit/CORS von Overpass, Routingdienst und Nominatim, externe Kartenkacheln, echter Browser auf PC/Safari, Touch-Gesten, PWA-Installation auf dem iPhone und Live-Deployment auf GitHub Pages. Die Browserinstallation im Testsystem fehlt. Keine Garantie für reale Fahrtzeiten oder Kartenaktualität. Praktischer Test: Testalarm starten, Fahrzeug alarmieren, auf der Einsatzkarte Route und Countdown prüfen, Karte verschieben und Funkmeldungen bei Eintreffen beobachten. Bei ausbleibender Route muss die gestrichelte Ersatzstrecke erscheinen.

## Erster Test
Der Standardspielstand übernimmt die Hauptwehr Hettstedt mit älterem HLF 20, Personal, einigen Räumen und Vorräten. Über Spielstand & Test → Neues Spiel kann der Ort mit Koordinaten und die Startvariante gewählt werden.
- Feuerwachen: Raum auswählen, auf freien Platz im Gebäudebaukasten klicken.
- Material & Logistik: Material kaufen und zwischen Wachen transferieren.
- Fuhrpark: Fahrzeug bestellen (1 Stunde); Material aus dem Lager in die eigene Beladung übernehmen. Gewicht und Volumen werden geprüft.
- Postfach: Antrag annehmen, ein freier Spind, Kleiderkammer und PSA sind Voraussetzung. Eingliederung: 24 Stunden.
- Ausbildung: Person wählen, Lehrgang mit passenden Voraussetzungen und Ausbildungsstätte buchen. Kosten und Zeiten laufen automatisch.
- AAO: Einsatzstichwörter konfigurieren, manuelle oder automatische Alarmierung wählen.
- Einsätze: Testalarm auslösen, Leitstelleninformationen anfragen, Fahrzeug alarmieren. Qualifizierte Besatzung und erreichbare Mindeststärke nötig. Nach dem Eintreffen läuft der Einsatz automatisch. Der Bericht weist Defizite aus.
- Fuhrpark: nach Rückkehr automatische fünfminütige Nachbereitung; verschmutztes Material in Material & Logistik aufbereiten.
- Testwerkzeuge: Zeit vorspulen (+15 Minuten, +60 Minuten, +1/2 Tage), zusätzliches Testbudget und Testbewerber. Damit lassen sich Wartezeiten umgehen. Normale Spielzeit ist Echtzeit.

## Erstversion / bekannte Grenzen
- Ausschließlich lokaler Spielstand im jeweiligen Browser. Export und Import als JSON. Kein Multiplayer, keine Benutzerkonten, keine echte Push-Alarmierung bei geschlossener App.
- Zeitstempel ermöglichen das Nachholen vieler Vorgänge beim Öffnen, aber keine durchlaufende serverseitige Hintergrundsimulation. Große Zeitsprünge können einzelne Phasen erst beim nächsten Tick weiterführen; maximal drei offene automatisch erzeugte Einsätze. Kein Nachholen verpasster Alarmierungen in einer Pause.
- Reale Kartenkacheln von OpenStreetMap (Internet und erreichbarer Kartenserver erforderlich). Die Auswahl ist über Ortsvorgaben, Koordinaten und Karte möglich. Straßennavigation wird über OSRM ermittelt, mit Luftlinienersatz bei Nichtverfügbarkeit. Keine vollständige Adresssuche und keine realen Gebäude-/Gefahrenkataster. Keine Live-Notfälle.
- Alle Kataloge, Preise, Ausrückzeiten, Materialbedarfe, Risikowerte und Personendaten sind fiktive Testdaten, teilweise vereinfachte Spielmechaniken. Kein Ausbildungs- oder Einsatzführungssystem für die Realität.
- Baukasten ist ein Raster mit Raumtypen, noch keine maßstäbliche Architektur oder Inneneinrichtung. FTZ ist einmalig baubar, mit vereinfachter Ausbildung; zentrale Werkstätten und Jugendfeuerwehr funktionieren in vereinfachter Form.
- Ausbilder werden bei fehlender eigener Qualifikation automatisch gegen Testgebühr gestellt. Landeslehrgänge sind modelliert; kein vollständiger landesspezifischer Terminkatalog. Wöchentlicher Dienst ist derzeit dokumentierbar, ohne verpflichtende Abwertung.
- Anhänger und Abrollbehälter sind als Lager-/Fuhrparkobjekte vorgesehen, noch keine gekoppelte Fahrt mit Zugfahrzeug/WLF. Logistiktransfer sofort, Werkstattkapazität vereinfacht.
- Einsatzsimulation berücksichtigt Personal, Qualifikationen, Material und Wasser mit vorläufigen Bewertungsregeln. Keine komplexe taktische Simulation; externe Unterstützung wird abstrahiert, keine separat steuerbare Polizei/Rettungsdienst-Verwaltung.
- Finanzen: siehe Alpha 0.1.7 oben.
- Lokale Offline-Funktion über Service Worker nach erfolgreichem Erstladen; Karten nicht offline zwischengespeichert.

## Architektur
data.js: erweiterbare Kataloge.
engine.js: unabhängige Spiellogik, Zeitmodell, Ressourcen und Einsatzsimulation.
app.js: deutschsprachige responsive Oberfläche, Ansicht- und Eingabehandling, Spielstand.
style.css: Layout und Design; sw.js und manifest.webmanifest: PWA.
Tests: `npm test` (Node.js 18+). Kein npm install erforderlich.

## Alpha 0.1.12 – Fahrzeugkatalog und Fahrzeugmärkte

**Update:** ZIP vollständig entpacken und alle Dateien auf der bisherigen GitHub-Pages-Ebene ersetzen/hinzufügen. Kein zusätzlicher Unterordner. Die lokale Speicherkennung bleibt unverändert. Vor Updates immer Spielstand im Menü Spielstand & Test exportieren. Der neue Service Worker wird automatisch aktualisiert.

- 96 Fahrzeug- und Ausrüstungstypen, 113 eigenständige grafische Ausführungen (inklusive vorhandener 17 Fahrzeugtypen). DDR-Fahrzeuge auf Barkas, Robur, IFA W50/L60 und S4000-1; ältere Lösch- und Tanklöschfahrzeuge; moderne Fahrzeuge; Spezialfahrzeuge; Anhänger und Abrollbehälter.
- Katalogdaten: Kategorie, Generation, Fahrgestell, Sitzplätze, Löschwasservorrat, Zuladung, Grundbeladung, fiktive Alpha-Preise. Moderne Varianten können im Neufahrzeugmarkt ausgewählt werden.
- Fahrzeughalle und Fuhrpark verwenden dieselbe Grafik für die tatsächlich gespeicherte Fahrzeugausführung. 10 zusätzliche transparente Bildatlanten werden mitgeliefert und offline zwischengespeichert. Bildmaterial ist KI-generiert und modellorientiert, keine exakt geprüfte technische Wiedergabe einzelner Originalfahrzeuge.
- Gebrauchtmarkt: 34 täglich wechselnde Einzelangebote aus DDR-, älteren und modernen Generationen. Der Markt wird mit Preis, Zustand und Verkaufsstatus gespeichert; Neuladen erzeugt keine neuen Angebote. Gebrauchtmarktpreise hängen vom Zustand ab. Ältere Fahrzeugtypen sind nicht als Neufahrzeug zu beschaffen.
- Altbestand: bei neuem Spiel Wahl zwischen zwei übernommenen historischen Fahrzeugen (W50 TLF 16, Barkas KLF-TS 8), bisheriger Übernahme mit HLF 20 oder Neugründung. Übernommene Fahrzeuge besitzen sichtbaren Zustand und reduzierte Grundbeladung. Bestehende Spielstände bleiben erhalten; neue Felder werden ergänzt. Ältere Fahrzeuge haben höhere Betriebskosten und Verschleiß.
- Beim neuen Spiel freie Auswahl des Standorts durch Antippen der Karte. Ortssuche online; die Karte bleibt manuell verschiebbar. Keine Eingabe von Längen- oder Breitengraden nötig. Erst endgültige Bestätigung ersetzt den Spielstand; Alarmbetrieb bleibt pausiert.
- Gruppierte Kachelansicht: zuerst Fahrzeughallen, anschließend nach Raumtyp geordnete Räume, freie Bauflächen am Ende. Raum-IDs, gespeicherte Koordinaten und Stellplatzzuordnung bleiben unverändert.
- Einsatzkatalog unverändert, aber bisherige Fahrzeuganforderungen erkennen weitere Drehleitern, Rüst- und Führungsfahrzeuge an. Neue Anhänger und Abrollbehälter sind kaufbar, beladbar und in Stellplätzen darstellbar. Zugfahrzeug-/Wechsellader-Kopplung sowie neue spezialisierte Einsätze und weitere Ausrüstungs-/Lehrgangstypen folgen später.
- Lieferzeit bleibt 15 Spielminuten. Preise und technische Werte sind Spielbalancing und vorläufig; keine verbindlichen Marktpreise oder Normdaten.
- Tests: npm test, 90 automatisierte Prüfungen einschließlich der neuen Fahrzeugmärkte, Grafiken, Migration, Einsatzanforderungen und Startkarte. Ein Live-Test auf iOS/GitHub Pages bleibt ausstehend.

## Hotfix Alpha 0.1.12.1 – flackerfreie Fahrzeugansicht

Die regelmäßige Aktualisierung der Spielansichten ersetzt nicht länger die kompletten Fahrzeug- und Hallengrafiken. Bestehende DOM-Elemente werden weiterverwendet; nur tatsächliche Änderungen an Text, Status, Kartenposition oder Hallenbelegung werden übernommen.

- Stabile Fahrzeugbilder in der Wachenansicht und im Fuhrpark bei automatischen Aktualisierungen.
- Kartenmarker, Routen und Kartenkacheln werden bei Bewegungen und Zeitänderungen gezielt aktualisiert.
- Lieferung, Abfahrt und Rückkehr aktualisieren weiterhin die Hallenbelegung.
- Keine Änderungen an Fahrzeugkatalog, Spielregeln oder Speicherkennung. Die neue Version nutzt einen aktualisierten Service Worker.
- 94 automatisierte Prüfungen bestanden, darunter vier neue Regressionstests zur gezielten Anzeigeaktualisierung und zum Erhalt der Bildknoten. Sichttest auf einem echten iPhone steht aus.

Wie gewohnt alle Dateien aus dem ZIP im bisherigen GitHub-Pages-Hauptverzeichnis ersetzen/hinzufügen. Vor dem Update eine Spielstandsicherung über Spielstand & Test exportieren. Nach der Bereitstellung Spiel schließen und neu öffnen; die Kopfzeile muss Alpha 0.1.12.1 anzeigen.

## Hotfix Alpha 0.1.12.2 – Feuerwehrtechnische Zentrale

- Die FTZ ist eine eigene Einrichtung für Ausbildung und Logistik und wird nicht als Ortsfeuerwehr oder als zusätzliche Einsatzwache gezählt. Der Neubau kostet weiterhin 500 €. Gebäudetyp und Standardbezeichnung stimmen überein; benutzerdefinierte FTZ-Namen werden als solche gekennzeichnet.
- Grundausstattung: Schulungsraum, Büro und Großlager. Erweiterbar um Übungshof, Materiallager, Kleiderkammer (Ausrüstung), Atemschutz-, Schlauch- und Fahrzeugwerkstatt, Waschhalle und Gerätehalle (Anhänger/Abrollbehälter). Umkleide, Sozialraum, Jugend- und Funkraum sind nicht mehr baubar.
- Kein eigenes Einsatzpersonal, keine Jugendfeuerwehr und keine Standort-Ausbildungsdienste. Die FTZ ist kein Ziel für Aufnahmeanträge, und ihr Gerätebestand ist kein eigener Einsatzfuhrpark.
- In der Einrichtungsansicht werden die vorgesehenen Lehrgänge, laufende Kurse und der Zugang zu Material/Logistik sichtbar. Personen können aus allen Feuerwachen Lehrgänge besuchen. Ausbildungsorte und die bisherigen Lehrgangsdauern bleiben unverändert. Neu gebuchte Lehrgänge behalten den tatsächlichen Ausbildungsort auch bei späterem FTZ-Bau.
- Die zentralen Atemschutz- und Schlauchwerkstätten können auch in der FTZ betrieben werden; die Werkstattlogik bleibt vereinfacht.
- Ältere Spielstände: fehlerhafte Standardbezeichnung wird korrigiert, unpassende Räume werden entfernt und zum vollen bisherigen Katalogpreis erstattet, Jugend-/Dienstfunktionen werden deaktiviert. Standort, Einrichtung-ID, übrige Räume, Material und Feuerwachen bleiben erhalten. Individuelle Namen bleiben erhalten, außer wenn sie mit „Ortsfeuerwehr“ beginnen. Keine Änderung der Speicherkennung.
- 98 automatisierte Prüfungen einschließlich vier FTZ-Regressionstests. Live-Test auf einem iPhone/GitHub Pages ausstehend.

ZIP wie gewohnt im bisherigen GitHub-Pages-Hauptverzeichnis entpacken und alle Dateien ersetzen/hinzufügen. Zuvor den Spielstand exportieren. Nach Bereitstellung Spiel schließen und neu öffnen; Kopfzeile Alpha 0.1.12.2 prüfen.

## Alpha 0.1.13 – einheitliche Seitenansicht

- 96 Fahrzeug- und Ausrüstungstypen mit 113 grafisch getrennten Ausführungen in seitlicher, leicht erhöhter Perspektive. Der alte Katalog, Fahrzeug-IDs, gespeicherte Varianten, Beladungen und alle Spielregeln bleiben unverändert. Auch ältere Spielstände verwenden die neuen Grafiken automatisch.
- Die Fahrzeughallen und Gerätehallen verwenden den abgestimmten breiten Garagenentwurf: solide Rück-/Seitenwand, offene Ausfahrt in Fahrtrichtung rechts, gelbe Stellplatzmarkierungen. Leere Halle und Fahrzeug werden getrennt angezeigt. Die Fahrzeuggröße wird anhand von Fahrzeugklasse und Bildformat angepasst (PKW, Transporter, LKW, Anhänger und Abrollbehälter).
- Fahrzeughallen sind gruppiert und haben eine eigene breite Kachel. Desktop bis zu drei Hallen nebeneinander, Tablet zwei, kleine Smartphones jeweils eine pro Zeile. Die restlichen Raumkacheln und freien Bauflächen behalten das bisherige Raster und ihre gespeicherten Plätze.
- Fahrzeuge in Halle, Fuhrpark, Neufahrzeug-/Gebrauchtmarkt und Altbestand verwenden die gleiche zur individuellen Ausführung passende Seitenansicht. Die bisherige flackerfreie DOM-Aktualisierung bleibt bestehen.
- Die 113 Ausschnitte liegen in 11 WebP-Bilddateien; die separate leere Halle ist ebenfalls WebP. Die zuvor generierten Draufsichten werden nicht mehr benötigt und sind in dieser Vollversion nicht enthalten. Sie dürfen im bisherigen GitHub-Repository bleiben, ohne die neue Version zu beeinträchtigen.
- Kartenmarker, Verfolgung der Straßenroute und Blaulichtanimation bleiben unabhängig von dieser Grafik-Umstellung und werden noch nicht verändert.
- Alle neuen Fahrzeuggrafiken sind KI-generierte, modellorientierte Darstellungen; die technische Übereinstimmung mit einem konkreten Originalfahrzeug ist nicht für jedes Fahrgestell und jeden Aufbau geprüft. Alle 113 Bildausschnitte wurden auf Format und Dateigrenzen geprüft.
- 100 automatisierte Prüfungen bestanden; grafische Stichprobe mit separater Hallen-/Fahrzeugkomposition. Browser-Livetest auf einem iPhone oder auf GitHub Pages noch ausstehend.

### Installation

**Update von Alpha 0.1.12.2:** Nur das Update-ZIP entpacken und alle darin enthaltenen Dateien im bisherigen Repository-Hauptverzeichnis hochladen (gleichnamige ersetzen). Die bisherigen Fahrzeug-Draufsichten müssen weder erneut hochgeladen noch gelöscht werden. Die neuen Seitenansichten müssen vollständig mit hochgeladen werden.

**Neuinstallation oder ältere Version:** Vollversion ZIP entpacken und alle enthaltenen Dateien in das Hauptverzeichnis hochladen. Bei vorhandenen Spielständen vorher zur Sicherheit eine Spielstandsicherung exportieren. Nach GitHub-Pages-Bereitstellung Spiel schließen und neu öffnen. Die Kopfzeile muss Alpha 0.1.13 anzeigen.
