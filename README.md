# Feuerwehr Manager – Einsatzbereit | Alpha 0.1.4
Eigenständige, deutschsprachige Feuerwehr-Managementsimulation. Konzeptgrundlage: GDD v0.22. Keine Bibliotheken oder Build-Schritte notwendig.

## Update für das bestehende Repository
Die Alpha 0.1.4 erweitert die funktionierende Alpha 0.1.3. Der lokale Spielstand bleibt kompatibel (unveränderter Speicherschlüssel und Formatversion 1).
1. ZIP auf dem iPhone in Dateien entpacken.
2. Bestehendes GitHub-Repository öffnen → Add file → Upload files.
3. Alle sichtbaren Dateien aus dem entpackten Ordner auswählen und direkt in den Repository-Hauptordner hochladen. Gleichnamige Dateien überschreiben lassen. Keine Unterordner anlegen.
4. Commit changes bestätigen. Die Pages-Einstellungen bleiben unverändert.
5. Nach erfolgreicher Bereitstellung das Spiel erneut öffnen. Bei alter Ansicht zuerst neu laden und gegebenenfalls den Tab schließen und erneut öffnen. Nicht den gesamten Website-Speicher löschen, wenn ein Spielstand erhalten bleiben soll.
Der aktuelle Stand ist an der Kopfzeile ALPHA 0.1.4 erkennbar. Alte src/ und icons/-Dateien werden nicht mehr verwendet und brauchen nicht gelöscht zu werden.

## Installation mit GitHub Pages
1. ZIP entpacken. In GitHub ein neues Repository erstellen (z. B. einsatzbereit).
2. Den **Inhalt** des ZIP-Archivs in den Repository-Hauptordner hochladen, Alle Dateien liegen direkt im Hauptverzeichnis, es gibt keine Unterordner. Die versteckte Datei .nojekyll ist optional.
3. Settings → Pages → Build and deployment → Deploy from a branch → main / (root) → Save.
4. Sobald GitHub Pages die HTTPS-Adresse bereitstellt, die Seite öffnen.
5. iPhone: In Safari öffnen, Teilen → Zum Home-Bildschirm. Auf PC lässt sich die App bei kompatiblen Browsern über das Browsermenü installieren.
Für lokale Tests muss ein HTTP-Server laufen: im Projektordner `python3 -m http.server 8000`, dann http://localhost:8000. Nicht index.html per Doppelklick öffnen: ES-Module und Service Worker benötigen HTTP(S).

## Neuerungen 0.1.4
- Einsatzkarte direkt unterhalb der Einsatzliste; gemeinsam mit der bisherigen Spielkarte nutzt sie dieselbe Touch-/Maussteuerung.
- Blaue Anfahrtsroute, grüne Rückfahrt, gestrichelte Luftlinie als Ersatz bei fehlender Straßenroute. Fahrzeugmarkierungen bewegen sich anhand des tatsächlichen Simulationsfortschritts.
- Sekundengenauer Countdown (MM:SS), Entfernung, Fahrzeugname, Herkunft und Ziel. Bei Personalzulauf umfasst der Countdown die verbleibende Zulauf- und geschätzte/ermittelte Fahrzeit.
- Straßenroute via öffentliches OSRM-Demosystem: https://router.project-osrm.org/route/v1/driving/ (API: https://project-osrm.org/docs/v5.24.0/api/). Die Abfrage erfolgt einmal je Fahrzeugfahrt, identische Routen werden im Arbeitsspeicher wiederverwendet, Anfragen werden seriell und mit mindestens 1,1 s Abstand ausgeführt. Nur für nichtkommerziellen Alpha-Test; kein garantierter Betrieb, keine Live-Verkehrsdaten. Vor einer öffentlichen Veröffentlichung muss ggf. ein eigener Routingdienst bereitgestellt werden. Fahrzeug- und Einsatzkoordinaten (fiktive Spielstandorte) werden für die Route an diesen Dienst übermittelt.
- Die Normalfahrzeit aus der Route wird als Simulationsdauer verwendet, mindestens zwei Minuten; keine besondere Blaulichtgeschwindigkeit. Ist die Antwort beim Ausrücken noch nicht verfügbar, bleibt die bereits berechnete Ankunftszeit erhalten; eine später aufgelöste Route verändert nur die Darstellung. Rückfahrt verwendet vereinfachend denselben Straßenverlauf umgekehrt. Bei Ausfall ist die Luftlinienroute ausdrücklich gekennzeichnet.
- Funkprotokoll mit textlichen Zusatzinformationen, Ausrückmeldung, Eintreffen, Lagebeurteilung, tatsächlichen Ressourcen-/Qualifikationsdefiziten, Nachforderung, Eintreffen externer Unterstützung und Abschlussmeldung. Keine taktische Spielersteuerung. Alte Einsätze werden anhand vorhandener Zustände angezeigt, ohne rückwirkende erfundene Funkzeitpunkte.
- vehicle-graphics.js enthält eine erweiterbare Zuordnung von Fahrzeugtyp zu Grafikdatei und Ausrichtung. Aktuell generische Richtungsmarker; individuelle Grafiken können später ergänzt werden.
- Weiterhin vorhandene Adressermittlung und Alarmton (Tonfreigabe durch Interaktion, kein Push bei geschlossener App).

## Testprotokoll 0.1.4
Ausgeführt: npm test, 16/16 erfolgreich. Tests für die bisherige Spiellogik, Spielstand-Kompatibilität, erfolgreiche und fehlgeschlagene OSRM-Antworten (gemockt), einmalige Routenabfrage, Geometrie-Interpolation, Countdown, Einsatzankunft, Funkprotokoll, Dateipfade und Service Worker. Die DOM-Ansichten, Kartenmarker und Pointer-Drag wurden in einer simulierten DOM-Umgebung geprüft.
Nicht geprüft: tatsächliche Erreichbarkeit/CORS des Routingdienstes und Nominatim, externe Kartenkacheln, echter Browser auf PC/Safari, Touch-Gesten, PWA-Installation auf dem iPhone und Live-Deployment auf GitHub Pages. Die Browserinstallation im Testsystem fehlt. Keine Garantie für reale Fahrtzeiten oder Kartenaktualität. Praktischer Test: Testalarm starten, Fahrzeug alarmieren, auf der Einsatzkarte Route und Countdown prüfen, Karte verschieben und Funkmeldungen bei Eintreffen beobachten. Bei ausbleibender Route muss die gestrichelte Ersatzstrecke erscheinen.

## Erster Test
Der Standardspielstand übernimmt die Hauptwehr Hettstedt mit älterem HLF 20, Personal, einigen Räumen und Vorräten. Über Spielstand & Test → Neues Spiel kann der Ort mit Koordinaten und die Startvariante gewählt werden.
- Feuerwachen: Raum auswählen, auf freien Platz im Gebäudebaukasten klicken.
- Material & Logistik: Material kaufen und zwischen Wachen transferieren.
- Fuhrpark: Fahrzeug bestellen (2 Tage); Material aus dem Lager in die eigene Beladung übernehmen. Gewicht und Volumen werden geprüft.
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
