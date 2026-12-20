# Feuerwehr Manager – Einsatzbereit | Alpha 0.1.6
Eigenständige, deutschsprachige Feuerwehr-Managementsimulation. Konzeptgrundlage: GDD v0.22. Keine Bibliotheken oder Build-Schritte notwendig.

## Update für das bestehende Repository
Die Alpha 0.1.6 erweitert die bestehende Alpha 0.1.5. Der lokale Spielstand bleibt kompatibel (unveränderter Speicherschlüssel und Formatversion 1).
1. ZIP auf dem iPhone in Dateien entpacken.
2. Bestehendes GitHub-Repository öffnen → Add file → Upload files.
3. Alle sichtbaren Dateien aus dem entpackten Ordner auswählen und direkt in den Repository-Hauptordner hochladen. Gleichnamige Dateien überschreiben lassen. Keine Unterordner anlegen.
4. Commit changes bestätigen. Die Pages-Einstellungen bleiben unverändert.
5. Nach erfolgreicher Bereitstellung das Spiel erneut öffnen. Bei alter Ansicht zuerst neu laden und gegebenenfalls den Tab schließen und erneut öffnen. Nicht den gesamten Website-Speicher löschen, wenn ein Spielstand erhalten bleiben soll.
Der aktuelle Stand ist an der Kopfzeile ALPHA 0.1.6 erkennbar. Alte src/ und icons/-Dateien werden nicht mehr verwendet und brauchen nicht gelöscht zu werden.

## Installation mit GitHub Pages
1. ZIP entpacken. In GitHub ein neues Repository erstellen (z. B. einsatzbereit).
2. Den **Inhalt** des ZIP-Archivs in den Repository-Hauptordner hochladen, Alle Dateien liegen direkt im Hauptverzeichnis, es gibt keine Unterordner. Die versteckte Datei .nojekyll ist optional.
3. Settings → Pages → Build and deployment → Deploy from a branch → main / (root) → Save.
4. Sobald GitHub Pages die HTTPS-Adresse bereitstellt, die Seite öffnen.
5. iPhone: In Safari öffnen, Teilen → Zum Home-Bildschirm. Auf PC lässt sich die App bei kompatiblen Browsern über das Browsermenü installieren.
Für lokale Tests muss ein HTTP-Server laufen: im Projektordner `python3 -m http.server 8000`, dann http://localhost:8000. Nicht index.html per Doppelklick öffnen: ES-Module und Service Worker benötigen HTTP(S).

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
- Personal: Antrag annehmen, ein freier Spind, Kleiderkammer und PSA sind Voraussetzung. Eingliederung: 24 Stunden.
- Ausbildung: Person wählen, Lehrgang mit passenden Voraussetzungen und Ausbildungsstätte buchen. Kosten und Zeiten laufen automatisch.
- AAO: Einsatzstichwörter konfigurieren, manuelle oder automatische Alarmierung wählen.
- Einsätze: Testalarm auslösen, Leitstelleninformationen anfragen, Fahrzeug alarmieren. Qualifizierte Besatzung und erreichbare Mindeststärke nötig. Nach dem Eintreffen läuft der Einsatz automatisch. Der Bericht weist Defizite aus.
- Fuhrpark: nach Rückkehr Nachbereitung starten; verschmutztes Material in Material & Logistik aufbereiten.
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
- Finanzen: nur Testbudget und Ausgaben; kommunaler Haushalt noch offen.
- Lokale Offline-Funktion über Service Worker nach erfolgreichem Erstladen; Karten nicht offline zwischengespeichert.

## Architektur
data.js: erweiterbare Kataloge.
engine.js: unabhängige Spiellogik, Zeitmodell, Ressourcen und Einsatzsimulation.
app.js: deutschsprachige responsive Oberfläche, Ansicht- und Eingabehandling, Spielstand.
style.css: Layout und Design; sw.js und manifest.webmanifest: PWA.
Tests: `npm test` (Node.js 18+). Kein npm install erforderlich.
