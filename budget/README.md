# Lionels Budget

Budget-App von Lohn zu Lohn als Web-App (PWA) für den Home-Bildschirm.
Läuft komplett im Browser, offline, ohne Server. Daten liegen nur auf dem Gerät (localStorage), Backup als JSON-Datei.

## Sparziel und Tagesbudget
Ist der Sparplan übernommen, reserviert die App die monatliche Sparrate im Tagesbudget, so wie offene Fixkosten.
Eine Überweisung aufs Sparkonto wird als Kategorie «Sparen» eingetragen: Sie senkt den Kontostand, zählt aber nicht als Ausgabe und erhöht das Gesparte.

## Budget pro Monat (ab 4.0)
- Jeden Monat gilt: Lohn netto − Fixkosten − Sparziel = Geld zum Ausgeben.
- Verteilung (`settings.shares`, in «Mehr» änderbar, Summe 100 %): Essen 60, Freizeit 15, Kleider 10, Sonstiges 10, ÖV 5.
- Das Sparziel pro Monat setzt Lionel auf «Heute» (`settings.saveGoals`, Schlüssel = Starttag der Periode). Ohne eigenes Ziel gilt die feste Rate aus dem Sparplan.
- Das frühere Kontoziel (`settings.goal`, `settings.goals`) zählt nicht mehr.

## Sparplan und Sparverlauf
- Feste Rate: «Jeden Monat gleich viel sparen» (Standard CHF 200). 0 heisst: Rate nach Lehrjahr.
- Die Rate gilt ab jedem Lohntag automatisch für die neue Periode. Ändert sich der Plan, hält die App die Raten vergangener Perioden fest (`car.hist`), damit der Verlauf nicht rückwirkend ändert.
- Der Sparverlauf zeigt gespart insgesamt gegen den Plan, dazu eine Tabelle pro Periode. Eine Periode heisst nach dem Monat, in dem sie endet.
- Lohn vor dem Lohntag (bis 7 Tage): Ab dem Eintrag gelten Sparplan, Spar-Hinweis und Kontoziel schon für den neuen Monat (`planPeriod`).
- Ziel pro Periode: Auf «Heute» lässt sich das Kontoziel der laufenden Periode setzen (`settings.goals`).

## Abgleich zwischen Geräten
`sync.js` verschlüsselt die Daten im Browser (AES-GCM, Schlüssel aus dem Passwort) und legt sie als geheimes GitHub-Gist ab.
Zusammengeführt wird pro Zahlung (neuere Änderung gewinnt, Löschungen werden 90 Tage gemerkt), Einstellungen und Sparplan gewinnt die letzte Änderung.
Token und Passwort liegen nur im localStorage des jeweiligen Geräts.

## Dateien
- `index.html`: Aufbau mit 4 Tabs (Heute, Verlauf, Sparziel, Mehr)
- `styles.css`: Design, Hell- und Dunkelmodus
- `app.js`: Logik (Tagesbudget, Perioden, Apple Pay, Backup)
- `sw.js`: Offline-Cache. Bei Änderungen `CACHE` hochzählen, sonst sieht das iPhone die alte Version.
- `manifest.webmanifest`, `icons/`: App-Name und Icon

## Veröffentlichen
Der Workflow `.github/workflows/pages.yml` stellt den Ordner `budget/` bei jedem Push auf `main` auf GitHub Pages.
