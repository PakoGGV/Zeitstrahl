/**
 * Kartenwahl für den Zeitstrahl „zeit- und grenzenlos“ – Google Apps Script
 *
 * Speichert, welche Schülerin oder welcher Schüler welche Karte vertieft,
 * nimmt Fotos von Quellen und Exponaten an (Ordner „Zeitstrahl Fotos“ im Drive)
 * und speichert die Sternchen (bis zu 55 zentrale Karten pro Person).
 * Einrichtung: siehe README im Ordner „einrichtung“.
 */

const MAX_PRO_PERSON = 4;   // so viele Karten darf eine Person wählen
const MAX_PRO_KARTE = 1;    // so viele Personen dürfen dieselbe Karte wählen
const BLATT = 'Wahl';
const FOTO_BLATT = 'Fotos';
const STERN_BLATT = 'Sterne';
const MAX_STERNE = 55;
const FOTO_ORDNER = 'Zeitstrahl Fotos';
const MAX_FOTO_BYTES = 4 * 1024 * 1024;

/** Einmal im Editor ausführen: legt Blatt und Ordner an und fragt die Berechtigungen ab. */
function einrichten() {
  blatt_(); fotoBlatt_(); sternBlatt_(); ordner_();
}

function sternBlatt_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(STERN_BLATT);
  if (!sh) {
    sh = ss.insertSheet(STERN_BLATT);
    sh.appendRow(['Zeit', 'Name', 'Schlüssel', 'Anzahl', 'Karten', 'nicht werten (x)']);
    sh.setFrozenRows(1);
  }
  return sh;
}

function sternePersonen_() {
  const sh = sternBlatt_();
  const n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, 6).getValues()
    .filter(r => r[4] && !String(r[5]).trim())
    .map(r => ({ name: String(r[1]) || 'ohne Namen', ids: String(r[4]).split(',').filter(Boolean), zeit: r[0] }));
}

function sterne_(d) {
  const schluessel = String(d.schluessel || '').slice(0, 64);
  if (schluessel.length < 12) return antwort_({ ok: false, fehler: 'Ungültiger Schlüssel.' });
  const name = String(d.name || '').trim().replace(/\s+/g, ' ').slice(0, 40);
  const ids = [...new Set((Array.isArray(d.ids) ? d.ids : []).map(String).filter(id => /^[SVW]-[0-9a-z]+$/i.test(id)))].slice(0, MAX_STERNE);
  const sh = sternBlatt_();
  const n = sh.getLastRow() - 1;
  const schl = n > 0 ? sh.getRange(2, 3, n, 1).getValues().map(r => String(r[0])) : [];
  const i = schl.indexOf(schluessel);
  const zeile = [new Date(), name, schluessel, ids.length, ids.join(',')];
  if (i >= 0) sh.getRange(i + 2, 1, 1, 5).setValues([zeile]);
  else sh.appendRow(zeile.concat(['']));
  return antwort_({ ok: true, anzahl: ids.length });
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

function doGet(e) {
  if (e && e.parameter && e.parameter.art === 'sterne') return antwort_({ ok: true, personen: sternePersonen_() });
  return antwort_({ ok: true, wahl: liste_(), fotos: fotos_(), maxPerson: MAX_PRO_PERSON, maxKarte: MAX_PRO_KARTE });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents || '{}');
    if (d.aktion === 'sterne') return sterne_(d);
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
