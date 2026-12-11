# Redaktionelle Erinnerungen und offene Aufgaben

Stand: 4. Dezember 2026

## Bildrechte – Sportsammlung
- [ ] Dietrich Plewa um Einverständnis zur Veröffentlichung der Aufnahme beim Springreiten und ggf. des Einzelporträts bitten.
- [ ] Münsterland Zeitung bzw. Rechtsnachfolger der Kreis Ahauser Nachrichten um Klärung der Nutzungsrechte (Website und Jubiläumsausstellung November 2027) für die Zeitungsfotografien vom 17. September 1963 bitten. Fotograf/Urheber und erforderliche Bildunterschrift erfragen.
- [ ] Einzelpersonenaufnahmen bis zur Klärung nicht öffentlich einstellen; gleicher Grundsatz für weitere Einzelpersonenaufnahmen.
- [ ] Gruppenaufnahmen aus dem Schulbestand sind redaktionell zur Veröffentlichung freigegeben. Bei Zeitungsausschnitten Herkunft als Schularchiv Gymnasium Georgianum plus Zeitungsquelle nennen; fotografische Urheberschaft nicht ohne Beleg der Schule zuschreiben.
- [ ] Turnhalleneinweihung und Fußballmannschaft datieren; Schulzugehörigkeit von Christine Wissing und J. Röring prüfen.

## Arbeitsregeln
- Vor jeder neuen Karte oder Änderung einer bestehenden Karte redaktionelle Freigabe einholen; die gesondert erteilte Freigabe für geeignete Gruppenfotos beachten.
- Quellen und bestehende Karten zuerst abgleichen, offene Fragen auch online recherchieren, verbleibende Lücken mit der Redaktion klären.
- Neue Karten nur bei historischem Mehrwert; Kontext und Quellen vorhandener Karten vorrangig ergänzen.
- Historische Fotos ausschließlich mit nichtgenerativen Methoden optimieren, Originale erhalten.
- Bestehende Karten-IDs, freigegebene Kontexte und Beiträge aus Google Sheets/Apps Script erhalten.

## Bildredaktion V2 (4.12.2026)
- Freigegebene Fassung: bildfüllende, motivbezogene Zuschnitte der neun Epochenbilder; „Vreden vor 1811“ als Motiv für 1677–1811; restaurierte Karten- und Sammlungsbilder separat.
- Neue Aufnahme des Innenhofs, Telgmann (Zeugnisübergabe), Klomfaß (Porträt) sowie Internationale Klasse 2020 sind von der Redaktion zur Einbindung bereitgestellt. Bildnachweis: Gymnasium Georgianum. Das Aufnahmejahr des Innenhof-Fotos und der Schulleiterfotos ist nicht belegt.
- [ ] Brunnen: Widmung an Hermann Terhalle und Verbleib beim Umbau 2013/14 ermitteln. Bild und Zuschreibung vor einer Kartenergänzung gesondert freigeben.
- [ ] Weitere Motive (Hausmeister Uwe, Jubiläumslogo 2002, Unterricht 2005) nach konkreter Zuordnung freigeben; beim Einzelporträt Hausmeister ggf. Einwilligung prüfen.
- [ ] Weitere Bilder der Schulhomepage recherchieren und eindeutigen bestehenden Karten zuordnen. Noch keine neuen Homepage-Bilddateien übernommen.
- Originale verbleiben im ursprünglichen Repository-Archiv (ZIP, Stand 75430a0) und bei der Redaktion. Keine generative Rekonstruktion historischer Quellen.


## Bilddarstellung – 11.12.2026
- Motivbezogene Vorschauregeln in `assets/seite.css` erhalten: Gruppenbilder im Querformat, Porträts mit Blick auf die Gesichter, Schriftquellen und Gegenstände ohne Verlust relevanter Inhalte. Kein pauschales `object-fit: contain` oder `cover` für alle Bilder.
- Epochenbilder sind separat auf 16:9 vorbereitet; nicht nochmals automatisch beschneiden.
- Originale im Detailbild und im Archiv erhalten. Selektive Randkorrektur via `object-view-box` nur in Vorschauen; Browser ohne Unterstützung zeigen den bisherigen Quellausschnitt mit neuer Layoutregel.
- Neue Bildzuordnungen und Kartenänderungen weiterhin vorab mit der Redaktion abstimmen.


## Sammlungen: Chronologie und keine doppelten Ereignisse (11.12.2026)
- In jeder Sammlung eigene Einträge und automatisch zugeordnete Zeitstrahlkarten chronologisch nach Beginn sortieren; unbestimmte Datierungen ans Ende. Bei Jahresangaben ohne Tagesdatum keine genaueren Daten erfinden.
- Gleiche Ereignisse nicht als zweite Karte anzeigen: vorhandene `karte`-IDs in Sammlungs- und Personeneinträgen verknüpfen; zusätzliche Texte, Bilder und Zeitachsenlinks in der aufklappbaren Vertiefung behalten.
- Schulleitersammlung: unterschiedliche Amtszeiten derselben Person sind historische Einträge und bleiben erhalten; die automatisch zugeordneten Schulleiterkarten sind in die Personeneinträge integriert. Keine Originalkarten aus der Zeitachse löschen.
- Schulleiterbilder dürfen nicht in ein festes Querformat gezwungen werden; vollständige Köpfe in Liste und Kartenansicht schützen.


## Textumfluss in den Sammlungen – 11.12.2026
- Schulleiterporträts rechts neben linksbündigem Fliesstext; unter dem Foto wieder volle Textbreite, keine dauerhaft eingerückte Textspalte. Breite Gruppenbilder auf kleinen Displays über dem Text.
- Alle Sammlungskarten und Bildnachweise mit einheitlicher linker Textkante. Bildzuschnitte, Chronologie und Verknüpfungen gegen Doppelungen beibehalten.


## Gebäudesammlung – 11.12.2026
Die Sammlung `haus` nutzt die eigene Bildauswahl `kartenBilder`. Porträts (außer Hausmeistern), Gruppenbilder ohne Gebäudebezug, Festfotos und Logos nicht aus anderen Karten übernehmen. Architekturbilder vollständig bzw. motivgerecht darstellen; historische Stadtansichten und Pläne eindeutig als solche kennzeichnen. Ursprüngliche Zeitstrahlkarten und andere Sammlungen bleiben unverändert. Melcop: Kollegiumsfoto 1947 (Festschrift 1977, S. 60, Abb. 33); Einzelposition nicht belegt.


## Neu erschlossene Fotos (Gebäude und Schulleitung)
Sechs aufbereitete Archivbilder ergänzt: Schulanbau 1969, Baustelle 1982, Zwillbrocker Straße 1982, Schulgebäude 1995, Brunnen im offenen Innenhof (undatiert), Niehues-Porträt aus der Schulschrift 1987–1989, S. 9 (dort Adele Niehues). Quellen in sammlungen.json; Datierungen gemäß Archivbeschriftung. Die Person Melcop erscheint im belegten Kollegiumsfoto von 1947; keine ungesicherte Einzelzuordnung.
