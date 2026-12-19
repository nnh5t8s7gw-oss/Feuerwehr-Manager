# Feuerwehr Manager – Einsatzbereit | Alpha 0.1.1
Eigenständige, deutschsprachige Feuerwehr-Managementsimulation. Konzeptgrundlage: GDD v0.22. Keine Bibliotheken oder Build-Schritte notwendig.

## Update für das bestehende Repository
Die Alpha 0.1.1 behebt ausschließlich das bisherige Problem mit beim iPhone-Upload verlorenen Unterordnern und verbessert den Start-/Update-Hinweis. Alle Spielfunktionen und der lokale Spielstand bleiben kompatibel.
1. ZIP auf dem iPhone in Dateien entpacken.
2. Bestehendes GitHub-Repository öffnen → Add file → Upload files.
3. Alle sichtbaren Dateien aus dem entpackten Ordner auswählen und direkt in den Repository-Hauptordner hochladen. Gleichnamige Dateien überschreiben lassen. Keine Unterordner anlegen.
4. Commit changes bestätigen. Die Pages-Einstellungen bleiben unverändert.
5. Nach erfolgreicher Bereitstellung das Spiel erneut öffnen. Bei alter Ansicht zuerst neu laden und gegebenenfalls den Tab schließen und erneut öffnen. Nicht den gesamten Website-Speicher löschen, wenn ein Spielstand erhalten bleiben soll.
Der aktuelle Stand ist an der Kopfzeile ALPHA 0.1.1 erkennbar. Alte src/ und icons/-Dateien werden nicht mehr verwendet und brauchen nicht gelöscht zu werden.

## Installation mit GitHub Pages
1. ZIP entpacken. In GitHub ein neues Repository erstellen (z. B. einsatzbereit).
2. Den **Inhalt** des ZIP-Archivs in den Repository-Hauptordner hochladen, Alle Dateien liegen direkt im Hauptverzeichnis, es gibt keine Unterordner. Die versteckte Datei .nojekyll ist optional.
3. Settings → Pages → Build and deployment → Deploy from a branch → main / (root) → Save.
4. Sobald GitHub Pages die HTTPS-Adresse bereitstellt, die Seite öffnen.
5. iPhone: In Safari öffnen, Teilen → Zum Home-Bildschirm. Auf PC lässt sich die App bei kompatiblen Browsern über das Browsermenü installieren.
Für lokale Tests muss ein HTTP-Server laufen: im Projektordner `python3 -m http.server 8000`, dann http://localhost:8000. Nicht index.html per Doppelklick öffnen: ES-Module und Service Worker benötigen HTTP(S).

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
- Reale Kartenkacheln von OpenStreetMap (Internet und erreichbarer Kartenserver erforderlich). Die Auswahl ist über Ortsvorgaben, Koordinaten und Karte möglich. Keine Straßennavigation, Adresssuche, realen Gebäude-/Gefahrenkataster; Anfahrtszeit basiert auf angenäherter Entfernung. Keine Live-Notfälle.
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
