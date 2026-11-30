# Kartenwahl einrichten (einmalig, ca. 10 Minuten)

Die Wahl der Vertiefungskarten wird in einer Google-Tabelle gespeichert. Die Tabelle selbst bleibt privat; die Zeitstrahl-Seite sieht nur Karte und Namen.

1. Neue Google-Tabelle anlegen (sheets.new), Name z. B. „Zeitstrahl Kartenwahl“.
2. In der Tabelle: Erweiterungen → Apps Script.
3. Den vorhandenen Code löschen und den Inhalt von `kartenwahl.gs` einfügen. Speichern (Disketten-Symbol).
4. Oben rechts: Bereitstellen → Neue Bereitstellung → Zahnrad → Web-App.
   - Ausführen als: Ich
   - Zugriff: Jeder
5. Bereitstellen und den Zugriff erlauben. Google warnt, die App sei nicht überprüft: „Erweitert“ → „Zu … wechseln“. Das ist dein eigenes Skript.
6. Die Web-App-URL (endet auf `/exec`) kopieren und in `assets/wahl.js` bei `WAHL_URL` eintragen (oder an Claude schicken).

## Im Alltag

- Das Blatt „Wahl“ entsteht bei der ersten Wahl. Eine Zeile löschen = Karte wieder frei.
- Eine Zeile von Hand ergänzen geht auch: Spalte B Kartennummer (z. B. S-1811), Spalte C Name; Spalte D leer lassen (dann kann nur die Lehrkraft die Karte zurückgeben).
- Grenzen ändern: oben im Skript `MAX_PRO_PERSON` und `MAX_PRO_KARTE`, danach Bereitstellen → Bereitstellungen verwalten → Bearbeiten → Version „Neue Version“ → Bereitstellen. Die URL bleibt gleich. `MAX_PRO_PERSON` steht zusätzlich in `assets/wahl.js` (`WAHL_MAX`) für die Anzeige.
- Auf der Seite erscheinen die Namen öffentlich; die Schülerinnen und Schüler nutzen Spitznamen.
