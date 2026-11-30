/**
 * Kartenwahl für den Zeitstrahl „zeit- und grenzenlos“ – Google Apps Script
 *
 * Speichert, welche Schülerin oder welcher Schüler welche Karte vertieft,
 * und nimmt Fotos von Quellen und Exponaten an (Ordner „Zeitstrahl Fotos“ im Drive).
 * Einrichtung: siehe README im Ordner „einrichtung“.
 */

const MAX_PRO_PERSON = 4;   // so viele Karten darf eine Person wählen
const MAX_PRO_KARTE = 1;    // so viele Personen dürfen dieselbe Karte wählen
const BLATT = 'Wahl';
const FOTO_BLATT = 'Fotos';
const FOTO_ORDNER = 'Zeitstrahl Fotos';
const MAX_FOTO_BYTES = 4 * 1024 * 1024;

/** Einmal im Editor ausführen: legt Blatt und Ordner an und fragt die Berechtigungen ab. */
function einrichten() {
  blatt_(); fotoBlatt_(); ordner_();
}

function fotoBlatt_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(FOTO_BLATT);
  if (!sh) {
    sh = ss.insertSheet(FOTO_BLATT);
    sh.appendRow(['Zeit', 'Karte', 'Name', 'Was ist zu sehen?', 'Wo liegt das Original?', 'Datei-ID', 'Link', 'ausblenden (x)']);
    sh.setFrozenRows(1);
  }
  return sh;
}

function ordner_() {
  const it = DriveApp.getFoldersByName(FOTO_ORDNER);
  return it.hasNext() ? it.next() : DriveApp.createFolder(FOTO_ORDNER);
}

function fotos_() {
  const sh = fotoBlatt_();
  const n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, 8).getValues()
    .filter(r => r[1] && r[5] && !String(r[7]).trim())
    .map(r => ({ karte: String(r[1]), name: String(r[2]), was: String(r[3]), wo: String(r[4]), id: String(r[5]) }));
}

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
  return antwort_({ ok: true, wahl: liste_(), fotos: fotos_(), maxPerson: MAX_PRO_PERSON, maxKarte: MAX_PRO_KARTE });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents || '{}');
    const karte = String(d.karte || '').trim().slice(0, 20);
    const name = String(d.name || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    const schluessel = String(d.schluessel || '').slice(0, 64);
    if (!/^([SVW]-[0-9a-z]+|NEU)$/i.test(karte)) return antwort_({ ok: false, fehler: 'Unbekannte Karte.' });
    if (d.aktion === 'foto') return foto_(d, karte, name);
    if (!name || schluessel.length < 12) return antwort_({ ok: false, fehler: 'Bitte einen Spitznamen eingeben.' });
    const alle = zeilen_();

    if (d.aktion === 'waehlen') {
      if (alle.some(z => z.karte === karte && norm_(z.name) === norm_(name)))
        return antwort_({ ok: true, wahl: liste_() });
      const fremd = alle.find(z => norm_(z.name) === norm_(name) && z.schluessel !== schluessel);
      if (fremd) return antwort_({ ok: false, fehler: 'Diesen Spitznamen benutzt schon jemand an einem anderen Gerät. Bitte einen anderen wählen.' });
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

function foto_(d, karte, name) {
  if (!name) return antwort_({ ok: false, fehler: 'Bitte einen Spitznamen eingeben.' });
  const daten = String(d.bild || '').replace(/^data:image\/\w+;base64,/, '');
  if (!daten) return antwort_({ ok: false, fehler: 'Kein Foto ausgewählt.' });
  const bytes = Utilities.base64Decode(daten);
  if (bytes.length > MAX_FOTO_BYTES) return antwort_({ ok: false, fehler: 'Das Foto ist zu groß.' });
  const zeit = Utilities.formatDate(new Date(), 'Europe/Berlin', 'yyyy-MM-dd_HH-mm-ss');
  const datei = ordner_().createFile(Utilities.newBlob(bytes, 'image/jpeg', karte + '_' + zeit + '_' + name.replace(/[^\wäöüÄÖÜß-]+/g, '-') + '.jpg'));
  try { datei.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) {}
  const was = String(d.was || '').trim().slice(0, 500);
  const wo = String(d.wo || '').trim().slice(0, 300);
  fotoBlatt_().appendRow([new Date(), karte, name, was, wo, datei.getId(), datei.getUrl(), '']);
  return antwort_({ ok: true, wahl: liste_(), fotos: fotos_() });
}
