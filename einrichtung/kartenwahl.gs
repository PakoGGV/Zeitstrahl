/**
 * Kartenwahl für den Zeitstrahl „zeit- und grenzenlos“ – Google Apps Script
 *
 * Speichert, welche Schülerin oder welcher Schüler welche Karte vertieft.
 * Einrichtung: siehe README im Ordner „einrichtung“.
 */

const MAX_PRO_PERSON = 4;   // so viele Karten darf eine Person wählen
const MAX_PRO_KARTE = 1;    // so viele Personen dürfen dieselbe Karte wählen
const BLATT = 'Wahl';

function blatt_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(BLATT);
  if (!sh) {
    sh = ss.insertSheet(BLATT);
    sh.appendRow(['Zeit', 'Karte', 'Name', 'Schlüssel']);
    sh.setFrozenRows(1);
  }
  return sh;
}

function zeilen_() {
  const sh = blatt_();
  const n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, 4).getValues().map((r, i) => ({
    zeile: i + 2, zeit: r[0], karte: String(r[1]).trim(), name: String(r[2]).trim(), schluessel: String(r[3])
  })).filter(z => z.karte && z.name);
}

function norm_(s) { return String(s).trim().toLowerCase().replace(/\s+/g, ' '); }

function liste_() {
  return zeilen_().map(z => ({ karte: z.karte, name: z.name }));
}

function antwort_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return antwort_({ ok: true, wahl: liste_(), maxPerson: MAX_PRO_PERSON, maxKarte: MAX_PRO_KARTE });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents || '{}');
    const karte = String(d.karte || '').trim().slice(0, 20);
    const name = String(d.name || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    const schluessel = String(d.schluessel || '').slice(0, 64);
    if (!/^[SVW]-[0-9a-z]+$/i.test(karte)) return antwort_({ ok: false, fehler: 'Unbekannte Karte.' });
    if (!name || schluessel.length < 12) return antwort_({ ok: false, fehler: 'Bitte einen Namen eingeben.' });
    const alle = zeilen_();

    if (d.aktion === 'waehlen') {
      if (alle.some(z => z.karte === karte && norm_(z.name) === norm_(name)))
        return antwort_({ ok: true, wahl: liste_() });
      const fremd = alle.find(z => norm_(z.name) === norm_(name) && z.schluessel !== schluessel);
      if (fremd) return antwort_({ ok: false, fehler: 'Diesen Namen benutzt schon jemand an einem anderen Gerät. Bitte Namen ergänzen, z. B. mit Kurs oder Anfangsbuchstaben.' });
      if (alle.filter(z => norm_(z.name) === norm_(name)).length >= MAX_PRO_PERSON)
        return antwort_({ ok: false, fehler: 'Du hast schon ' + MAX_PRO_PERSON + ' Karten gewählt. Gib erst eine zurück.' });
      if (alle.filter(z => z.karte === karte).length >= MAX_PRO_KARTE)
        return antwort_({ ok: false, fehler: 'Diese Karte ist schon vergeben.' });
      blatt_().appendRow([new Date(), karte, name, schluessel]);
      return antwort_({ ok: true, wahl: liste_() });
    }

    if (d.aktion === 'zurueckgeben') {
      const z = alle.find(z => z.karte === karte && norm_(z.name) === norm_(name) && z.schluessel === schluessel);
      if (!z) return antwort_({ ok: false, fehler: 'Diese Karte kannst du nur an dem Gerät zurückgeben, an dem du sie gewählt hast. Sonst bitte die Lehrkraft fragen.' });
      blatt_().deleteRow(z.zeile);
      return antwort_({ ok: true, wahl: liste_() });
    }
    return antwort_({ ok: false, fehler: 'Unbekannte Aktion.' });
  } finally {
    lock.releaseLock();
  }
}
