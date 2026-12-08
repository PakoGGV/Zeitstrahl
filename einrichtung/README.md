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

## Neue Version mit Kontext, Literatur, Sammlungen und Redaktion (Dezember 2026)

1. In der Google-Tabelle: Erweiterungen → Apps Script. Den ganzen Code löschen und den neuen Inhalt von `kartenwahl.gs` einfügen, speichern.
2. Links auf das Zahnrad **Projekteinstellungen** → ganz unten **Skripteigenschaften** → **Skripteigenschaft hinzufügen**:
   - `REDAKTION_NUTZER` = Benutzername der Redaktion
   - `REDAKTION_KENNWORT` = Kennwort der Redaktion
   Benutzername und Kennwort stehen damit nur im Skriptprojekt, nicht im öffentlichen Code.
3. Oben in der Funktionsauswahl `einrichten` wählen und **Ausführen**. Es entstehen die Blätter „Kontext“ und „Literatur“ und der Drive-Ordner „Zeitstrahl Literatur“ (bleibt privat). Im Protokoll steht „Redaktionszugang ist eingerichtet.“
4. **Bereitstellen → Bereitstellungen verwalten → Stift → Version: Neue Version → Bereitstellen.** Die Web-App-Adresse bleibt gleich.

Im Alltag:
- Blatt „Kontext“: jede Zeile ein Vorschlag oder eine Freigabe. Auf der Seite erscheint je Karte der zuletzt freigegebene Text.
- Blatt „Literatur“: Vorschläge für die Literaturliste; Scans liegen im privaten Ordner „Zeitstrahl Literatur“.
- Blatt „Fotos“: Spalte H „x“ blendet ein Foto aus (geht auch über die Redaktionsseite).
- Namensart (Version 7, 8.12.2026): Beim Karte-Wählen und beim Foto wählen die Mitarbeitenden „mit Spitznamen“ oder „mit richtigem Namen“. Das steht im Blatt „Wahl“ in Spalte F und im Blatt „Fotos“ in Spalte J („Namensart“). Öffentlich erscheint der eingetragene Name.
- E-Mail-Pflicht (Version 5/6, 7./8.12.2026): Wer eine Karte zur Vertiefung wählt, einen Kontext vorschlägt oder ein Foto hochlädt, muss eine E-Mail-Adresse angeben. Sie steht im Blatt „Wahl“ in Spalte E, im Blatt „Kontext“ in Spalte M und im Blatt „Fotos“ in Spalte I („E-Mail (nur Redaktion)“; die Überschrift ergänzt das Skript selbst). Die Adresse wird nie öffentlich ausgegeben; auf der Redaktionsseite steht sie als Mail-Link beim Vorschlag bzw. Foto.
- Nach acht Fehlversuchen ist die Anmeldung 15 Minuten gesperrt.

## Version 4: Erinnerungen einsenden (Dezember 2026)

Ehemalige und alle anderen können auf `erinnern.html` Text und bis zu fünf Fotos einsenden. Alles bleibt privat, bis die Redaktion es freigibt.

1. Neuen Inhalt von `kartenwahl.gs` einfügen, speichern.
2. `einrichten` ausführen und die neuen Berechtigungen erlauben (E-Mail senden). Es entstehen das Blatt „Erinnerungen“ und der private Ordner „Zeitstrahl Erinnerungen“.
3. Bereitstellen → Bereitstellungen verwalten → Stift → Version: Neue Version → Bereitstellen. Die Adresse bleibt gleich.

Im Alltag:
- Jede Einsendung wird an 1677@gymnasium-vreden.de gemeldet (Konstante `ERI_MELDUNG_AN` oben im Skript), mit Link zur Redaktionsseite.
- Redaktion → Reiter „Erinnerungen“: Text redigieren, Sammlung wählen, Fotos ansehen und anhaken, dann „freigeben“. Erst dann werden die angehakten Fotos per Link sichtbar und der Beitrag erscheint in der Sammlung.
- „endgültig löschen“ entfernt Zeile und Fotos (Fotos landen im Drive-Papierkorb). So lassen sich Löschwünsche erfüllen.
- Name und E-Mail stehen nur im Blatt, nie auf der Seite.
