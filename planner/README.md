# Planer 2027

Persönlicher Planer als Web-App (PWA) für den Home-Bildschirm. Läuft im Browser, offline, ohne Server. Daten liegen nur auf dem Gerät (localStorage, Schlüssel `planer2027`), Backup als JSON-Datei unter Einstellungen.

## Bereiche
- **Übersicht:** Motto, Kennzahlen, Gewohnheiten heute, letzte 7 Tage, Lebensbalance-Rad, Ziele 2027
- **Gewohnheiten:** täglich (mit Anzahl, z. B. 8 Gläser Wasser), pro Woche oder pro Monat; Ideen-Bibliothek; pausieren statt löschen
- **Tag:** Aufgaben nach Morgen, Nachmittag, Abend; offene Aufgaben der letzten 14 Tage übernehmen
- **Ziele:** messbare Jahresziele mit Stand, Zielwert und Frist
- **Rückblick:** Zahlen pro Monat und ein kurzer Text mit Fokus für den nächsten Monat
- **Selbst einrichten** (Zahnrad): eigene Bereiche mit Name und Farbe, «Leer anfangen» ohne Vorlagen

## Ziele mit Gewohnheiten verknüpfen
Ein Ziel kann mit einer Gewohnheit verknüpft sein (`link: {habit, since}`). Angezeigt wird `goalValue = current + Haken seit since`.
`current` ist der Teil von Hand (+/−). Wird die Gewohnheit gelöscht, friert der Stand ein.

## Berechnungen
- Lebensbalance pro Bereich: Erfüllungsquote der Gewohnheiten der letzten 30 Tage, gemittelt mit dem Stand der Ziele im Bereich
- Wochen beginnen am Montag. Die laufende Woche bzw. der laufende Monat zählt anteilig

## Dateien
- `index.html`, `app.css`, `app.js`: Aufbau, Design, Logik
- `sw.js`: Offline-Cache. Bei Änderungen `CACHE` hochzählen
- Veröffentlicht über `.github/workflows/pages.yml` unter `/planner/`
