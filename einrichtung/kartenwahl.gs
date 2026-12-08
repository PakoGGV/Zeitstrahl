/**
 * Zeitstrahl „zeit- und grenzenlos“ – Google Apps Script
 *
 * - Kartenwahl: Wer vertieft welche Karte?
 * - Fotos von Quellen und Exponaten (Ordner „Zeitstrahl Fotos“), auch für die Sammlungen
 * - Sternchen (bis zu 55 zentrale Karten pro Person)
 * - historischer Kontext: Vorschläge zu den Karten, Freigabe durch die Redaktion
 * - Literatur: Vorschläge für die Literaturliste, Scans im privaten Ordner „Zeitstrahl Literatur“
 * - Erinnerungen: Geschichten und Fotos von Ehemaligen und allen anderen, privat bis zur Freigabe
 *   (Blatt „Erinnerungen“, privater Ordner „Zeitstrahl Erinnerungen“, Hinweis per E-Mail)
 * - Karte wählen, Kontext und Fotos nur mit E-Mail-Adresse für Rückfragen (Spalte „E-Mail (nur Redaktion)“, nie öffentlich)
 * - Namensart: Mitarbeitende wählen Spitzname oder richtigen Name (Spalte „Namensart“ in Wahl und Fotos)
 * - Redaktion: Anmeldung mit Benutzername und Kennwort aus den Skripteigenschaften
 *
 * Einrichtung: siehe README im Ordner „einrichtung“.
 * Benutzername und Kennwort stehen NICHT in diesem Code, sondern in
 * Projekteinstellungen → Skripteigenschaften: REDAKTION_NUTZER und REDAKTION_KENNWORT.
 */

const MAX_PRO_PERSON = 4;   // so viele Karten darf eine Person wählen
const MAX_PRO_KARTE = 1;    // so viele Personen dürfen dieselbe Karte wählen
const BLATT = 'Wahl';
const FOTO_BLATT = 'Fotos';
const STERN_BLATT = 'Sterne';
const KONTEXT_BLATT = 'Kontext';
const LIT_BLATT = 'Literatur';
const MAX_STERNE = 55;
const FOTO_ORDNER = 'Zeitstrahl Fotos';
const LIT_ORDNER = 'Zeitstrahl Literatur';
const MAX_FOTO_BYTES = 4 * 1024 * 1024;
const MAX_LIT_BYTES = 15 * 1024 * 1024;
const KARTE_RE = /^([SVW]-[0-9a-z]+|NEU|X-[a-z]+)$/i;   // X-… = Sammlungen
const SITZUNG_SEKUNDEN = 6 * 60 * 60;
const ERI_BLATT = 'Erinnerungen';
const ERI_ORDNER = 'Zeitstrahl Erinnerungen';
const ERI_MELDUNG_AN = '1677@gymnasium-vreden.de';   // neue Einsendungen werden hierhin gemeldet
const ERI_MAX_BILDER = 5;
const ERI_MAX_PRO_STUNDE = 40;                       // Schutz gegen Massen-Einsendungen
const REDAKTION_SEITE = 'https://pakoggv.github.io/Zeitstrahl/redaktion.html#erinnerungen';

/** Einmal im Editor ausführen: legt Blätter und Ordner an und fragt die Berechtigungen ab. */
function einrichten() {
  blatt_(); fotoBlatt_(); sternBlatt_(); kontextBlatt_(); litBlatt_(); eriBlatt_(); ordner_(); litOrdner_(); eriOrdner_();
  MailApp.getRemainingDailyQuota();   // fragt die Berechtigung für die E-Mail-Benachrichtigung ab
  const p = PropertiesService.getScriptProperties();
  if (!p.getProperty('REDAKTION_NUTZER') || !p.getProperty('REDAKTION_KENNWORT'))
    Logger.log('Bitte noch in Projekteinstellungen → Skripteigenschaften REDAKTION_NUTZER und REDAKTION_KENNWORT eintragen.');
  else Logger.log('Redaktionszugang ist eingerichtet.');
}

// ---------- Hilfen ----------
function antwort_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
function text_(s, max) { return String(s == null ? '' : s).trim().slice(0, max); }
function name_(s) { return String(s || '').trim().replace(/\s+/g, ' ').slice(0, 40); }
function mail_(s) { const m = String(s || '').trim().slice(0, 120); return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m) ? m : ''; }
/** „name“ = richtiger Name, sonst Spitzname */
function namensart_(s) { return s === 'name' ? 'richtiger Name' : 'Spitzname'; }
const MAIL_FEHLER = 'Bitte gib deine E-Mail-Adresse an, damit die Redaktion nachfragen kann. Sie wird nicht veröffentlicht.';
/** fehlende Spaltenüberschrift in einem schon vorhandenen Blatt ergänzen */
function kopf_(sh, spalte, titel) { const z = sh.getRange(1, spalte); if (!String(z.getValue()).trim()) z.setValue(titel); return sh; }
function norm_(s) { return String(s).trim().toLowerCase().replace(/\s+/g, ' '); }
function neuesBlatt_(name, kopf) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(kopf); sh.setFrozenRows(1); }
  return sh;
}
function werte_(sh, spalten) {
  const n = sh.getLastRow() - 1;
  return n < 1 ? [] : sh.getRange(2, 1, n, spalten).getValues();
}
function belege_(b) {
  // [{zitat, seite, link}] – Link nur http(s)
  return (Array.isArray(b) ? b : []).slice(0, 30).map(x => ({
    zitat: text_(x && x.zitat, 400),
    seite: text_(x && x.seite, 60),
    link: /^https?:\/\//.test(String(x && x.link || '')) ? text_(x.link, 500) : ''
  })).filter(x => x.zitat);
}
function lage_(s) { return ['gesichert', 'teilweise unsicher', 'unsicher'].indexOf(s) >= 0 ? s : 'unsicher'; }

// ---------- Kartenwahl ----------
function blatt_() { return kopf_(kopf_(neuesBlatt_(BLATT, ['Zeit', 'Karte', 'Name', 'Schlüssel', 'E-Mail (nur Redaktion)', 'Namensart']), 5, 'E-Mail (nur Redaktion)'), 6, 'Namensart'); }
function zeilen_() {
  return werte_(blatt_(), 4).map((r, i) => ({
    zeile: i + 2, zeit: r[0], karte: String(r[1]).trim(), name: String(r[2]).trim(), schluessel: String(r[3])
  })).filter(z => z.karte && z.name);
}
function liste_() { return zeilen_().map(z => ({ karte: z.karte, name: z.name })); }

// ---------- Sternchen ----------
function sternBlatt_() { return neuesBlatt_(STERN_BLATT, ['Zeit', 'Name', 'Schlüssel', 'Anzahl', 'Karten', 'nicht werten (x)']); }
function sternePersonen_() {
  return werte_(sternBlatt_(), 6)
    .filter(r => r[4] && !String(r[5]).trim())
    .map(r => ({ name: String(r[1]) || 'ohne Namen', ids: String(r[4]).split(',').filter(Boolean), zeit: r[0] }));
}
function sterne_(d) {
  const schluessel = String(d.schluessel || '').slice(0, 64);
  if (schluessel.length < 12) return antwort_({ ok: false, fehler: 'Ungültiger Schlüssel.' });
  const name = name_(d.name);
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

// ---------- Fotos ----------
function fotoBlatt_() { return kopf_(kopf_(neuesBlatt_(FOTO_BLATT, ['Zeit', 'Karte', 'Name', 'Was ist zu sehen?', 'Wo liegt das Original? / Quelle', 'Datei-ID', 'Link', 'ausblenden (x)', 'E-Mail (nur Redaktion)', 'Namensart']), 9, 'E-Mail (nur Redaktion)'), 10, 'Namensart'); }
function ordner_() {
  const it = DriveApp.getFoldersByName(FOTO_ORDNER);
  return it.hasNext() ? it.next() : DriveApp.createFolder(FOTO_ORDNER);
}
function fotos_(alle) {
  return werte_(fotoBlatt_(), 9)
    .map((r, i) => ({ zeile: i + 2, karte: String(r[1]), name: String(r[2]), was: String(r[3]), wo: String(r[4]), id: String(r[5]), aus: !!String(r[7]).trim(), zeit: r[0], mail: String(r[8] || '') }))
    .filter(f => f.karte && f.id && (alle || !f.aus))
    .map(f => alle ? f : ({ karte: f.karte, name: f.name, was: f.was, wo: f.wo, id: f.id }));
}
function foto_(d, karte, name) {
  if (!name) return antwort_({ ok: false, fehler: 'Bitte einen Spitznamen eingeben.' });
  const was = text_(d.was, 500), wo = text_(d.wo, 300);
  if (was.length < 3) return antwort_({ ok: false, fehler: 'Bitte schreib, was auf dem Foto zu sehen ist.' });
  if (wo.length < 3) return antwort_({ ok: false, fehler: 'Bitte gib die Quelle an: Wo liegt das Original, wer hat das Foto gemacht?' });
  const mail = mail_(d.mail);
  if (!mail) return antwort_({ ok: false, fehler: MAIL_FEHLER });
  const daten = String(d.bild || '').replace(/^data:image\/\w+;base64,/, '');
  if (!daten) return antwort_({ ok: false, fehler: 'Kein Foto ausgewählt.' });
  const bytes = Utilities.base64Decode(daten);
  if (bytes.length > MAX_FOTO_BYTES) return antwort_({ ok: false, fehler: 'Das Foto ist zu groß.' });
  const zeit = Utilities.formatDate(new Date(), 'Europe/Berlin', 'yyyy-MM-dd_HH-mm-ss');
  const datei = ordner_().createFile(Utilities.newBlob(bytes, 'image/jpeg', karte + '_' + zeit + '_' + name.replace(/[^\wäöüÄÖÜß-]+/g, '-') + '.jpg'));
  try { datei.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) {}
  fotoBlatt_().appendRow([new Date(), karte, name, was, wo, datei.getId(), datei.getUrl(), '', mail, namensart_(d.namensart)]);
  return antwort_({ ok: true, wahl: liste_(), fotos: fotos_() });
}

// ---------- historischer Kontext ----------
// Status: vorschlag | freigegeben | abgelehnt
function kontextBlatt_() {
  return kopf_(neuesBlatt_(KONTEXT_BLATT, ['ID', 'Zeit', 'Karte', 'Name', 'Text', 'Belege (JSON)', 'Quellenlage', 'Hinweis', 'Status', 'entschieden am', 'Notiz der Redaktion', 'Grundlage', 'E-Mail (nur Redaktion)']), 13, 'E-Mail (nur Redaktion)');
}
function kontextZeilen_() {
  return werte_(kontextBlatt_(), 13).map((r, i) => {
    let belege = []; try { belege = JSON.parse(r[5] || '[]'); } catch (e) {}
    return { zeile: i + 2, id: String(r[0]), zeit: r[1], karte: String(r[2]), name: String(r[3]), text: String(r[4]), belege,
      lage: String(r[6]), hinweis: String(r[7]), status: String(r[8]), entschieden: r[9], notiz: String(r[10]), grundlage: String(r[11]), mail: String(r[12] || '') };
  }).filter(z => z.id && z.karte);
}
/** öffentlich: je Karte der zuletzt freigegebene Text, dazu die Zahl offener Vorschläge */
function kontextOeffentlich_() {
  const frei = {}, offen = {};
  kontextZeilen_().forEach(z => {
    if (z.status === 'freigegeben') {
      const alt = frei[z.karte];
      if (!alt || new Date(z.entschieden) >= new Date(alt.datum))
        frei[z.karte] = { text: z.text, belege: z.belege, datum: z.entschieden };   // Quellenlage und Hinweise bleiben intern
    } else if (z.status === 'vorschlag') offen[z.karte] = (offen[z.karte] || 0) + 1;
  });
  return { frei, offen };
}
function kontextVorschlag_(d) {
  const karte = text_(d.karte, 20), name = name_(d.name), text = text_(d.text, 6000);
  if (!/^([SVW]-[0-9a-z]+|X-[a-z]+)$/i.test(karte)) return antwort_({ ok: false, fehler: 'Unbekannte Karte.' });
  if (name.length < 2) return antwort_({ ok: false, fehler: 'Bitte einen Namen eingeben.' });
  const mail = mail_(d.mail);
  if (!mail) return antwort_({ ok: false, fehler: MAIL_FEHLER });
  if (text.length < 40) return antwort_({ ok: false, fehler: 'Der Text ist zu kurz.' });
  const belege = belege_(d.belege);
  if (!belege.length) return antwort_({ ok: false, fehler: 'Ohne Beleg geht es nicht: Bitte mindestens eine Quelle mit Seitenzahl oder Link angeben.' });
  kontextBlatt_().appendRow([Utilities.getUuid(), new Date(), karte, name, text, JSON.stringify(belege), lage_(d.lage), text_(d.hinweis, 1000), 'vorschlag', '', '', text_(d.grundlage, 60), mail]);
  return antwort_({ ok: true });
}

// ---------- Literatur ----------
function litBlatt_() {
  return neuesBlatt_(LIT_BLATT, ['ID', 'Zeit', 'Name', 'Vollzitat', 'Kurztitel', 'Art', 'Link', 'Standort / Bezug', 'Notiz', 'Datei-ID', 'Status', 'entschieden am', 'Notiz der Redaktion']);
}
function litOrdner_() {
  const it = DriveApp.getFoldersByName(LIT_ORDNER);
  return it.hasNext() ? it.next() : DriveApp.createFolder(LIT_ORDNER);   // bleibt privat (Urheberrecht)
}
function litZeilen_() {
  return werte_(litBlatt_(), 13).map((r, i) => ({ zeile: i + 2, id: String(r[0]), zeit: r[1], name: String(r[2]), zitat: String(r[3]), kurz: String(r[4]),
    art: String(r[5]), link: String(r[6]), standort: String(r[7]), notiz: String(r[8]), datei: String(r[9]), status: String(r[10]), entschieden: r[11], rnotiz: String(r[12]) }))
    .filter(z => z.id && z.zitat);
}
function litOeffentlich_() {
  return litZeilen_().filter(z => z.status === 'freigegeben')
    .map(z => ({ id: z.id, zitat: z.zitat, kurz: z.kurz, art: z.art, link: z.link }));   // Standort und Notiz bleiben intern
}
function litVorschlag_(d) {
  const name = name_(d.name), zitat = text_(d.zitat, 800);
  if (name.length < 2) return antwort_({ ok: false, fehler: 'Bitte einen Namen eingeben.' });
  if (zitat.length < 15) return antwort_({ ok: false, fehler: 'Bitte die vollständige Literaturangabe eintragen (Autor, Titel, Ort, Jahr).' });
  const link = /^https?:\/\//.test(String(d.link || '')) ? text_(d.link, 500) : '';
  let dateiId = '';
  const daten = String(d.datei || '').replace(/^data:[\w\/.+-]+;base64,/, '');
  if (daten) {
    const bytes = Utilities.base64Decode(daten);
    if (bytes.length > MAX_LIT_BYTES) return antwort_({ ok: false, fehler: 'Die Datei ist zu groß (höchstens 15 MB).' });
    const typ = /^(application\/pdf|image\/(jpeg|png))$/.test(String(d.dateityp)) ? d.dateityp : 'application/octet-stream';
    const zeit = Utilities.formatDate(new Date(), 'Europe/Berlin', 'yyyy-MM-dd_HH-mm-ss');
    const datei = litOrdner_().createFile(Utilities.newBlob(bytes, typ, zeit + '_' + text_(d.dateiname || 'scan', 80).replace(/[^\wäöüÄÖÜß.-]+/g, '-')));
    dateiId = datei.getId();   // nicht freigeben: nur die Redaktion sieht Scans
  }
  litBlatt_().appendRow([Utilities.getUuid(), new Date(), name, zitat, text_(d.kurz, 120), text_(d.art, 40), link, text_(d.standort, 300), text_(d.notiz, 1000), dateiId, 'vorschlag', '', '']);
  return antwort_({ ok: true });
}


// ---------- Erinnerungen (Einsendungen, privat bis zur Freigabe) ----------
// Status: neu | freigegeben | abgelehnt
function eriBlatt_() {
  return neuesBlatt_(ERI_BLATT, ['ID', 'Zeit', 'Name', 'E-Mail', 'Bezug', 'Zeitraum', 'Sammlung', 'Titel', 'Text',
    'Bilder (JSON)', 'öffentlich als', 'Zustimmung', 'Status', 'entschieden am', 'Notiz der Redaktion']);
}
function eriOrdner_() {
  const it = DriveApp.getFoldersByName(ERI_ORDNER);
  return it.hasNext() ? it.next() : DriveApp.createFolder(ERI_ORDNER);
}
function eriBilder_(s) { try { const b = JSON.parse(s || '[]'); return Array.isArray(b) ? b : []; } catch (e) { return []; } }
function eriZeilen_() {
  return werte_(eriBlatt_(), 15).map((r, i) => ({
    zeile: i + 2, id: String(r[0]), zeit: r[1], name: String(r[2]), mail: String(r[3]), bezug: String(r[4]), zeitraum: String(r[5]),
    sammlung: String(r[6]), titel: String(r[7]), text: String(r[8]), bilder: eriBilder_(r[9]), anzeige: String(r[10]),
    zustimmung: String(r[11]), status: String(r[12]) || 'neu', entschieden: r[13], notiz: String(r[14])
  })).filter(z => z.id);
}
function eriOeffentlich_() {
  return eriZeilen_().filter(z => z.status === 'freigegeben').map(z => ({
    id: z.id, sammlung: z.sammlung, zeit: z.zeitraum, titel: z.titel, text: z.text, von: z.anzeige || 'anonym',
    bilder: z.bilder.filter(b => b.frei).map(b => ({ id: b.id, was: b.was || '' }))
  }));
}
function eriEinreichen_(d) {
  if (String(d.web || '').trim()) return antwort_({ ok: true });   // Falle für Spam-Programme
  const c = CacheService.getScriptCache();
  const n = Number(c.get('eri_stunde') || 0);
  if (n >= ERI_MAX_PRO_STUNDE) return antwort_({ ok: false, fehler: 'Gerade kommen sehr viele Einsendungen an. Bitte versuchen Sie es in einer Stunde noch einmal oder schreiben Sie an ' + ERI_MELDUNG_AN + '.' });
  const name = text_(d.name, 80), mail = text_(d.mail, 120), titel = text_(d.titel, 120), text = text_(d.text, 8000);
  const bilder = Array.isArray(d.bilder) ? d.bilder.slice(0, ERI_MAX_BILDER) : [];
  if (name.length < 2) return antwort_({ ok: false, fehler: 'Bitte geben Sie Ihren Namen an (für Rückfragen, er wird nicht veröffentlicht).' });
  if (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return antwort_({ ok: false, fehler: 'Die E-Mail-Adresse scheint nicht zu stimmen.' });
  if (text.length < 10 && !bilder.length) return antwort_({ ok: false, fehler: 'Bitte schreiben Sie ein paar Sätze oder fügen Sie ein Foto hinzu.' });
  if (d.zustimmung !== true) return antwort_({ ok: false, fehler: 'Bitte bestätigen Sie die Einverständniserklärung.' });
  if (bilder.length && d.bildrechte !== true) return antwort_({ ok: false, fehler: 'Bitte bestätigen Sie, dass Sie die Fotos weitergeben dürfen.' });
  const id = Utilities.getUuid().slice(0, 8);
  const zeit = Utilities.formatDate(new Date(), 'Europe/Berlin', 'yyyy-MM-dd_HH-mm');
  const ordner = eriOrdner_();
  const gespeichert = [];
  for (let i = 0; i < bilder.length; i++) {
    const daten = String(bilder[i] && bilder[i].bild || '').replace(/^data:image\/\w+;base64,/, '');
    if (!daten) continue;
    const bytes = Utilities.base64Decode(daten);
    if (bytes.length > MAX_FOTO_BYTES) return antwort_({ ok: false, fehler: 'Ein Foto ist zu groß.' });
    const datei = ordner.createFile(Utilities.newBlob(bytes, 'image/jpeg', zeit + '_' + id + '_' + (i + 1) + '.jpg'));
    gespeichert.push({ id: datei.getId(), was: text_(bilder[i].was, 300), frei: true });   // frei = nach Freigabe zeigen
  }
  const sammlung = /^[a-z]{2,20}$/.test(String(d.sammlung || '')) ? String(d.sammlung) : '';
  const zustimmung = 'Veröffentlichung und Bearbeitung: ja' + (gespeichert.length ? '; Bildrechte und Einverständnis abgebildeter Personen: ja' : '');
  eriBlatt_().appendRow([id, new Date(), name, mail, text_(d.bezug, 80), text_(d.zeitraum, 80), sammlung, titel, text,
    JSON.stringify(gespeichert), text_(d.anzeige, 80), zustimmung, 'neu', '', '']);
  c.put('eri_stunde', String(n + 1), 3600);
  try {
    MailApp.sendEmail({
      to: ERI_MELDUNG_AN,
      subject: 'Neue Erinnerung für den Zeitstrahl: ' + (titel || text.slice(0, 50) || 'Foto'),
      body: 'Neue Einsendung (' + id + ')\n\nvon: ' + name + (mail ? ' <' + mail + '>' : '') + '\nBezug: ' + text_(d.bezug, 80) +
        '\nZeitraum: ' + text_(d.zeitraum, 80) + '\nSammlung: ' + (sammlung || 'offen') + '\nFotos: ' + gespeichert.length +
        '\n\n' + titel + '\n' + text.slice(0, 1500) + '\n\nPrüfen und freigeben: ' + REDAKTION_SEITE,
      replyTo: mail || ERI_MELDUNG_AN
    });
  } catch (e) {}
  return antwort_({ ok: true, id });
}
function eriFreigabe_(datei, frei) {
  try {
    const f = DriveApp.getFileById(datei);
    if (frei) f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    else f.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
  } catch (e) {}
}
function eriRedaktion_(d) {
  const z = eriZeilen_().find(z => z.id === d.id);
  if (!z) return antwort_({ ok: false, fehler: 'Einsendung nicht gefunden.' });
  const sh = eriBlatt_();
  if (d.status === 'loeschen') {
    z.bilder.forEach(b => { try { DriveApp.getFileById(b.id).setTrashed(true); } catch (e) {} });
    sh.deleteRow(z.zeile);
    return antwort_({ ok: true, erinnerungen: eriZeilen_() });
  }
  const status = ['neu', 'freigegeben', 'abgelehnt'].indexOf(d.status) >= 0 ? d.status : z.status;
  const sammlung = d.sammlung !== undefined ? (/^[a-z]{2,20}$/.test(String(d.sammlung)) ? String(d.sammlung) : '') : z.sammlung;
  const titel = d.titel !== undefined ? text_(d.titel, 120) : z.titel;
  if (status === 'freigegeben' && !sammlung) return antwort_({ ok: false, fehler: 'Bitte zuerst eine Sammlung wählen.' });
  if (status === 'freigegeben' && !titel) return antwort_({ ok: false, fehler: 'Bitte einen Titel eintragen.' });
  const wahl = Array.isArray(d.bilder) ? d.bilder : null;
  const bilder = z.bilder.map(b => {
    const w = wahl && wahl.find(x => x && x.id === b.id);
    return { id: b.id, was: w ? text_(w.was, 300) : (b.was || ''), frei: w ? !!w.frei : !!b.frei };
  });
  bilder.forEach(b => eriFreigabe_(b.id, status === 'freigegeben' && b.frei));
  sh.getRange(z.zeile, 6, 1, 6).setValues([[
    d.zeitraum !== undefined ? text_(d.zeitraum, 80) : z.zeitraum, sammlung, titel,
    d.text !== undefined ? text_(d.text, 8000) : z.text, JSON.stringify(bilder),
    d.anzeige !== undefined ? text_(d.anzeige, 80) : z.anzeige]]);
  sh.getRange(z.zeile, 13, 1, 3).setValues([[status, new Date(), d.notiz !== undefined ? text_(d.notiz, 1000) : z.notiz]]);
  return antwort_({ ok: true, erinnerungen: eriZeilen_() });
}
function eriBild_(d) {
  // Vorschau für die Redaktion, auch solange das Foto privat ist
  const gehoert = eriZeilen_().some(z => z.bilder.some(b => b.id === d.datei));
  if (!gehoert) return antwort_({ ok: false, fehler: 'Foto nicht gefunden.' });
  const blob = DriveApp.getFileById(d.datei).getBlob();
  return antwort_({ ok: true, bild: 'data:' + blob.getContentType() + ';base64,' + Utilities.base64Encode(blob.getBytes()) });
}

// ---------- Redaktion ----------
function anmelden_(d) {
  const p = PropertiesService.getScriptProperties();
  const nutzer = p.getProperty('REDAKTION_NUTZER'), kennwort = p.getProperty('REDAKTION_KENNWORT');
  if (!nutzer || !kennwort) return antwort_({ ok: false, fehler: 'Der Redaktionszugang ist noch nicht eingerichtet (Skripteigenschaften).' });
  const c = CacheService.getScriptCache();
  const fehlversuche = Number(c.get('fehlversuche') || 0);
  if (fehlversuche >= 8) return antwort_({ ok: false, fehler: 'Zu viele Fehlversuche. Bitte in 15 Minuten noch einmal versuchen.' });
  if (String(d.nutzer || '') !== nutzer || String(d.kennwort || '') !== kennwort) {
    c.put('fehlversuche', String(fehlversuche + 1), 900);
    Utilities.sleep(800);
    return antwort_({ ok: false, fehler: 'Benutzername oder Kennwort stimmt nicht.' });
  }
  c.remove('fehlversuche');
  const token = Utilities.getUuid() + Utilities.getUuid();
  c.put('sitzung_' + token, '1', SITZUNG_SEKUNDEN);
  return antwort_({ ok: true, token });
}
function angemeldet_(d) {
  const t = String(d.token || '');
  return t.length > 40 && CacheService.getScriptCache().get('sitzung_' + t) === '1';
}
function redaktion_(d) {
  if (d.aktion === 'anmelden') return anmelden_(d);
  if (!angemeldet_(d)) return antwort_({ ok: false, abgemeldet: true, fehler: 'Bitte neu anmelden.' });
  const a = d.aktion;
  if (a === 'abmelden') { CacheService.getScriptCache().remove('sitzung_' + d.token); return antwort_({ ok: true }); }
  if (a === 'r_liste') {
    return antwort_({ ok: true, kontext: kontextZeilen_(), literatur: litZeilen_(), fotos: fotos_(true), erinnerungen: eriZeilen_() });
  }
  if (a === 'r_kontext') {
    // Vorschlag entscheiden (id) oder neuen Text direkt freigeben (karte)
    const sh = kontextBlatt_();
    const status = ['freigegeben', 'abgelehnt', 'vorschlag'].indexOf(d.status) >= 0 ? d.status : '';
    if (!status) return antwort_({ ok: false, fehler: 'Unbekannter Status.' });
    const belege = belege_(d.belege);
    if (status === 'freigegeben' && !belege.length) return antwort_({ ok: false, fehler: 'Ohne Beleg kann nichts freigegeben werden.' });
    if (d.id) {
      const z = kontextZeilen_().find(z => z.id === d.id);
      if (!z) return antwort_({ ok: false, fehler: 'Vorschlag nicht gefunden.' });
      if (d.text) sh.getRange(z.zeile, 5).setValue(text_(d.text, 6000));
      if (d.belege) sh.getRange(z.zeile, 6).setValue(JSON.stringify(belege));
      if (d.lage) sh.getRange(z.zeile, 7).setValue(lage_(d.lage));
      if (d.hinweis !== undefined) sh.getRange(z.zeile, 8).setValue(text_(d.hinweis, 1000));
      sh.getRange(z.zeile, 9, 1, 3).setValues([[status, new Date(), text_(d.notiz, 1000)]]);
    } else {
      const karte = text_(d.karte, 20);
      if (!/^([SVW]-[0-9a-z]+|X-[a-z]+)$/i.test(karte)) return antwort_({ ok: false, fehler: 'Unbekannte Karte.' });
      sh.appendRow([Utilities.getUuid(), new Date(), karte, text_(d.name || 'Redaktion', 60), text_(d.text, 6000), JSON.stringify(belege), lage_(d.lage),
        text_(d.hinweis, 1000), status, new Date(), text_(d.notiz, 1000), text_(d.grundlage, 60)]);
    }
    return antwort_({ ok: true, kontext: kontextZeilen_() });
  }
  if (a === 'r_literatur') {
    const sh = litBlatt_();
    const z = litZeilen_().find(z => z.id === d.id);
    if (!z) return antwort_({ ok: false, fehler: 'Eintrag nicht gefunden.' });
    const status = ['freigegeben', 'abgelehnt', 'vorschlag'].indexOf(d.status) >= 0 ? d.status : z.status;
    if (d.zitat) sh.getRange(z.zeile, 4).setValue(text_(d.zitat, 800));
    if (d.kurz !== undefined) sh.getRange(z.zeile, 5).setValue(text_(d.kurz, 120));
    if (d.link !== undefined) sh.getRange(z.zeile, 7).setValue(/^https?:\/\//.test(String(d.link)) ? text_(d.link, 500) : '');
    sh.getRange(z.zeile, 11, 1, 3).setValues([[status, new Date(), text_(d.notiz, 1000)]]);
    return antwort_({ ok: true, literatur: litZeilen_() });
  }
  if (a === 'r_datei') {
    // privaten Scan für die Redaktion abrufen
    const z = litZeilen_().find(z => z.id === d.id);
    if (!z || !z.datei) return antwort_({ ok: false, fehler: 'Keine Datei vorhanden.' });
    return antwort_({ ok: true, url: DriveApp.getFileById(z.datei).getUrl() });
  }
  if (a === 'r_erinnerung') return eriRedaktion_(d);
  if (a === 'r_bild') return eriBild_(d);
  if (a === 'r_foto') {
    const f = fotos_(true).find(f => f.id === d.id);
    if (!f) return antwort_({ ok: false, fehler: 'Foto nicht gefunden.' });
    fotoBlatt_().getRange(f.zeile, 8).setValue(d.ausblenden ? 'x' : '');
    return antwort_({ ok: true, fotos: fotos_(true) });
  }
  return antwort_({ ok: false, fehler: 'Unbekannte Aktion.' });
}

// ---------- Ein- und Ausgang ----------
function doGet(e) {
  const art = e && e.parameter && e.parameter.art;
  if (art === 'sterne') return antwort_({ ok: true, personen: sternePersonen_() });
  if (art === 'erinnerungen') return antwort_({ ok: true, erinnerungen: eriOeffentlich_() });
  if (art === 'kontext') { const k = kontextOeffentlich_(); return antwort_({ ok: true, frei: k.frei, offen: k.offen, literatur: litOeffentlich_() }); }
  return antwort_({ ok: true, wahl: liste_(), fotos: fotos_(), maxPerson: MAX_PRO_PERSON, maxKarte: MAX_PRO_KARTE, version: 7 });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const d = JSON.parse(e.postData.contents || '{}');
    if (d.aktion === 'sterne') return sterne_(d);
    if (d.aktion === 'kontext') return kontextVorschlag_(d);
    if (d.aktion === 'literatur') return litVorschlag_(d);
    if (d.aktion === 'erinnerung') return eriEinreichen_(d);
    if (d.aktion === 'anmelden' || /^(abmelden|r_)/.test(String(d.aktion))) return redaktion_(d);
    const karte = String(d.karte || '').trim().slice(0, 20);
    const name = name_(d.name);
    const schluessel = String(d.schluessel || '').slice(0, 64);
    if (!KARTE_RE.test(karte)) return antwort_({ ok: false, fehler: 'Unbekannte Karte.' });
    if (d.aktion === 'foto') return foto_(d, karte, name);
    if (!name || schluessel.length < 12) return antwort_({ ok: false, fehler: 'Bitte einen Spitznamen eingeben.' });
    const alle = zeilen_();

    if (d.aktion === 'waehlen') {
      if (/^X-/i.test(karte) || karte === 'NEU') return antwort_({ ok: false, fehler: 'Diese Karte kann man nicht wählen.' });
      if (alle.some(z => z.karte === karte && norm_(z.name) === norm_(name)))
        return antwort_({ ok: true, wahl: liste_() });
      const fremd = alle.find(z => norm_(z.name) === norm_(name) && z.schluessel !== schluessel);
      if (fremd) return antwort_({ ok: false, fehler: 'Diesen Spitznamen benutzt schon jemand an einem anderen Gerät. Bitte einen anderen wählen.' });
      if (alle.filter(z => norm_(z.name) === norm_(name)).length >= MAX_PRO_PERSON)
        return antwort_({ ok: false, fehler: 'Du hast schon ' + MAX_PRO_PERSON + ' Karten gewählt. Gib erst eine zurück.' });
      if (alle.filter(z => z.karte === karte).length >= MAX_PRO_KARTE)
        return antwort_({ ok: false, fehler: 'Diese Karte ist schon vergeben.' });
      const mail = mail_(d.mail);
      if (!mail) return antwort_({ ok: false, fehler: MAIL_FEHLER });
      blatt_().appendRow([new Date(), karte, name, schluessel, mail, namensart_(d.namensart)]);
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
