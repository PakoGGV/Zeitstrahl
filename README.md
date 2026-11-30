# Zeitstrahl „zeit- und grenzenlos“

Entwurf für die Zeitstrahl-Wand der Ausstellung „zeit- und grenzenlos – 350 Jahre Georgianum“ im kult Vreden (Eröffnung 12.11.2027).

Stand: 30.11.2026. Inhalte teilweise noch ungeprüft, Bildrechte noch ungeklärt.

## Seiten

- `index.html`: die Zeitstrahl-Wand. Jede Karte hat eine Kartennummer (S = Schule, V = Vreden/Grenze, W = Welt); antippen öffnet das Zuordnen-Fenster.
- `karten.html`: alle Karten als Liste fürs Handy, mit Suche und Filter. Hier ordnen die Schülerinnen und Schüler Quellen und Exponate zu: Vorlage kopieren, im TaskCards-Board eine Karte mit Foto anlegen.
- `anmerkungen.html`: Formular für Anmerkungen von kult und Kollegium (Korrekturen, fehlende Ereignisse, Hinweise auf Quellen). Der Text wird kopiert und im Anmerkungs-Board eingefügt; Link dazu in `anmerkungen.html` bei `ANM_URL`.

## Aktualisieren

`quelle-Main.dc.html` ist der Entwurf aus Claude Design. Neu bauen mit `python3 build.py quelle-Main.dc.html`. Vorhandene Kartennummern bleiben dabei erhalten. Den Link zum TaskCards-Board trägt man in `assets/zuordnen.js` bei `BOARD_URL` ein.

## Sternchen und Auswertung

- Auf der Wand und in der Kartenliste kann jede Person bis zu 45 Karten mit ☆ markieren. Die Sternchen bleiben im eigenen Browser gespeichert.
- „Sternchen senden“ erzeugt einen Link (`auswertung.html#name=…&s=…`), der auf der Anmerkungsseite oder per Mail weitergegeben wird.
- `auswertung.html` zählt beliebig viele eingefügte Links zusammen, zeigt eine Rangliste und öffnet die Wand mit nur den besten Karten (`index.html#zeige=…`).

## Kartenwahl (Vertiefung)

Schülerinnen und Schüler wählen im Kartenfenster je vier Karten; alle sehen auf Wand und Liste „vertieft von …“. Speicher: Google-Tabelle mit Apps Script, Einrichtung in `einrichtung/README.md`. Ohne eingetragene `WAHL_URL` in `assets/wahl.js` ist die Funktion ausgeblendet.


## Ansichten (seit 30.11.2026)

- `index.html`: Startseite mit acht Epochen-Kacheln
- `zeitachse.html`: Zoom-Zeitachse (Mausrad, zwei Finger, + / −). Herausgezoomt erscheinen nur die wichtigsten Ereignisse (Liste KERN1/KERN2 in `build.py`), „+n“ zeigt verdeckte Karten. Adresse merkt den Ausschnitt, z. B. `zeitachse.html#von=1921&bis=1945`.
- `wand.html`: die große Wand (früher `index.html`), für digitale Wand und Druck
- `seiten.py` erzeugt Startseite und Zeitachse, wird von `build.py` aufgerufen.

## Ausstellungsteile (Symbole)

Die Zuordnung der Karten zu den Ausstellungsteilen steht in `ausstellungsteile.txt` (eine Zeile pro Karte). Symbole nach der Bildsprache der Präsentation „350 Jahre Georgianum“, ergänzt um Klassenzimmer 1900/1980er, Vitrinen und Namenspatron Georg (`assets/teile.js`). Filter: `zeitachse.html#teil=grenze`.
