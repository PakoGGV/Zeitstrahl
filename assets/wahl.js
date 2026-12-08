// Kartenwahl: Schülerinnen und Schüler wählen je vier Karten zur Vertiefung.
// Gespeichert wird in einer Google-Tabelle (Skript: einrichtung/kartenwahl.gs).
// Die Web-App-Adresse steht in assets/skript-url.js.
const WAHL_URL = SKRIPT_URL;

const WAHL_MAX = 4;
const W_NAME = 'zeitstrahl-wahl-name', W_KEY = 'zeitstrahl-wahl-schluessel', W_MAIL = 'zeitstrahl-mail';
const W_ART = 'zeitstrahl-namensart';
function wArt() { return wSpeicher(W_ART) === 'name' ? 'name' : 'spitzname'; }
// Auswahl „mit Spitznamen / mit richtigem Namen“ in Wahl- und Fotoformular gleich halten
function artZeigen() {
  const a = wArt();
  document.querySelectorAll('.n-art input').forEach(r => { r.checked = r.value === a; });
  document.querySelectorAll('.n-label').forEach(l => { l.textContent = a === 'name' ? 'dein Vor- und Nachname' : 'dein Spitzname'; });
}
const MAIL_OK = m => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m);
let wahl = [];               // [{karte, name}]
let fotos = [];              // [{karte, name, was, wo, id}]
let wahlGeladen = false, wahlFehler = '';
let aktuelleKarte = null;
let wahlPosts = 0, wahlPostLaeuft = false;   // verhindert, dass ein alter Stand einen neuen überschreibt

function wSpeicher(k, v) { try { if (v === undefined) return localStorage.getItem(k) || ''; localStorage.setItem(k, v); } catch (e) { return ''; } }
function wSchluessel() {
  let s = wSpeicher(W_KEY);
  if (!s) {
    const a = new Uint8Array(16); crypto.getRandomValues(a);
    s = [...a].map(x => x.toString(16).padStart(2, '0')).join('');
    wSpeicher(W_KEY, s);
  }
  return s;
}
function wNorm(s) { return String(s).trim().toLowerCase().replace(/\s+/g, ' '); }
function wName() { return wSpeicher(W_NAME); }
function wahlVon(id) { return wahl.filter(w => w.karte === id); }
function meineWahl() { const n = wNorm(wName()); return n ? wahl.filter(w => wNorm(w.name) === n) : []; }

async function wahlLaden() {
  if (!WAHL_URL) return;
  try {
    const vorher = wahlPosts;
    const ab = new AbortController(); const t = setTimeout(() => ab.abort(), 20000);
    const r = await fetch(WAHL_URL, { cache: 'no-store', signal: ab.signal });
    clearTimeout(t);
    const d = await r.json();
    if (d.ok && !wahlPostLaeuft && vorher === wahlPosts) { wahl = d.wahl; if (d.fotos) fotos = d.fotos; wahlGeladen = true; wahlFehler = ''; wahlZeigen(); }
  } catch (e) {
    // alten Stand behalten; nur melden, wenn noch nie etwas geladen wurde
    if (!wahlGeladen) { wahlFehler = 'Die Kartenwahl ist gerade nicht erreichbar. Bitte später noch einmal versuchen.'; wahlZeigen(true); }
  }
}

async function wahlSenden(aktion, karte, name, mail, namensart) {
  wahlPostLaeuft = true;
  try {
    const r = await fetch(WAHL_URL, { method: 'POST', body: JSON.stringify({ aktion, karte, name, mail: mail || '', namensart: namensart || '', schluessel: wSchluessel() }) });
    const d = await r.json();
    if (d.wahl) { wahl = d.wahl; wahlGeladen = true; }
    if (d.fotos) fotos = d.fotos;
    return d;
  } finally {
    wahlPosts++; wahlPostLaeuft = false;
    wahlZeigen();
  }
}

function wahlZeigen(still) {
  // Abzeichen auf Wand und Liste
  document.querySelectorAll('[data-wahl]').forEach(el => {
    const v = wahlVon(el.dataset.wahl);
    el.textContent = v.length ? 'vertieft von ' + v.map(w => w.name).join(', ') : '';
    el.hidden = !v.length;
    el.classList.toggle('meins', v.some(w => wNorm(w.name) === wNorm(wName())));
  });
  document.querySelectorAll('[data-fotos]').forEach(el => {
    const n = fotos.filter(f => f.karte === el.dataset.fotos).length;
    el.textContent = n === 1 ? '1 Foto' : n + ' Fotos';
    el.hidden = !n;
  });
  document.querySelectorAll('.w-zahl').forEach(z => { z.textContent = meineWahl().length + ' / ' + WAHL_MAX; });
  const dlg = document.getElementById('dlg');
  if (aktuelleKarte && dlg && dlg.open) wahlDialog(aktuelleKarte);
  if (!still && window.nachWahl) window.nachWahl();
}

function fotoAbzeichen(id) {
  const s = document.createElement('span');
  s.className = 'f-ab'; s.dataset.fotos = id; s.hidden = true;
  return s;
}
const fotoBild = (id, w) => 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w' + (w || 600);
function fotoListe(id) {
  const l = document.getElementById('f-liste'); if (!l) return;
  l.textContent = '';
  fotos.filter(f => f.karte === id).forEach(f => {
    const fig = document.createElement('figure');
    const a = document.createElement('a'); a.href = fotoBild(f.id, 2000); a.target = '_blank'; a.rel = 'noopener';
    const img = document.createElement('img'); img.src = fotoBild(f.id, 600); img.alt = f.was || 'Foto'; img.loading = 'lazy';
    a.append(img);
    const cap = document.createElement('figcaption');
    cap.textContent = [f.was, f.wo ? 'Original: ' + f.wo : '', 'von ' + f.name].filter(Boolean).join(' · ');
    fig.append(a, cap); l.append(fig);
  });
}
async function bildVerkleinern(datei, max) {
  const url = URL.createObjectURL(datei);
  try {
    const img = await new Promise((ok, err) => { const i = new Image(); i.onload = () => ok(i); i.onerror = err; i.src = url; });
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.85);
  } finally { URL.revokeObjectURL(url); }
}

function wahlAbzeichen(id) {
  const s = document.createElement('span');
  s.className = 'w-ab'; s.dataset.wahl = id; s.hidden = true;
  return s;
}

function wahlDialog(id) {
  const box = document.getElementById('w-box');
  if (!box) return;
  aktuelleKarte = id;
  const fb = document.getElementById('f-box');
  if (fb) { fb.hidden = !WAHL_URL; fotoListe(id); }
  if (!WAHL_URL || id === 'NEU') { box.hidden = true; return; }
  box.hidden = false;
  const v = wahlVon(id), ich = wName(), meins = v.some(w => wNorm(w.name) === wNorm(ich));
  const status = document.getElementById('w-status');
  if (!wahlGeladen) status.textContent = wahlFehler || 'Stand wird geladen …';
  else if (meins) status.textContent = 'Du hast diese Karte gewählt.' + (v.length > 1 ? ' Außerdem: ' + v.filter(w => wNorm(w.name) !== wNorm(ich)).map(w => w.name).join(', ') : '');
  else if (v.length) status.textContent = 'Diese Karte ist schon vergeben an ' + v.map(w => w.name).join(', ') + '.';
  else status.textContent = 'Diese Karte ist noch frei.' + (ich ? ' Du hast ' + meineWahl().length + ' von ' + WAHL_MAX + ' Karten gewählt.' : '');
  document.getElementById('w-namefeld').hidden = !!ich && meins;
  const nf = document.getElementById('w-name');
  if (document.activeElement !== nf) nf.value = ich;
  const mf = document.getElementById('w-mail');
  if (mf && document.activeElement !== mf && !mf.value) mf.value = wSpeicher(W_MAIL);
  document.getElementById('w-waehlen').hidden = meins || !!v.length || !wahlGeladen;
  document.getElementById('w-zurueck').hidden = !meins;
}

document.addEventListener('DOMContentLoaded', () => {
  if (!WAHL_URL) { document.querySelectorAll('.nur-wahl').forEach(e => e.remove()); return; }
  document.querySelectorAll('.nur-wahl').forEach(e => { e.hidden = false; });
  document.querySelectorAll('.n-art input').forEach(r => r.addEventListener('change', () => { if (r.checked) { wSpeicher(W_ART, r.value); artZeigen(); } }));
  artZeigen();
  const fehler = t => { document.getElementById('w-fehler').textContent = t || ''; };
  document.getElementById('w-waehlen').onclick = async () => {
    const name = document.getElementById('w-name').value.trim().replace(/\s+/g, ' ');
    if (name.length < 2) { fehler(wArt() === 'name' ? 'Bitte trag deinen Namen ein.' : 'Bitte trag deinen Spitznamen ein.'); return; }
    const mail = document.getElementById('w-mail').value.trim();
    if (!MAIL_OK(mail)) { fehler('Bitte gib deine E-Mail-Adresse an, damit die Redaktion nachfragen kann. Sie wird nicht veröffentlicht.'); document.getElementById('w-mail').focus(); return; }
    fehler('wird gespeichert …');
    try {
      const d = await wahlSenden('waehlen', aktuelleKarte, name, mail, wArt());
      if (d.ok) { wSpeicher(W_NAME, name); wSpeicher(W_MAIL, mail); fehler(''); wahlZeigen(); }
      else fehler(d.fehler);
    } catch (e) { fehler('Keine Verbindung. Bitte später noch einmal versuchen.'); }
  };
  document.getElementById('w-zurueck').onclick = async () => {
    fehler('wird gespeichert …');
    try {
      const d = await wahlSenden('zurueckgeben', aktuelleKarte, wName());
      fehler(d.ok ? '' : d.fehler);
    } catch (e) { fehler('Keine Verbindung. Bitte später noch einmal versuchen.'); }
  };
  const dlg = document.getElementById('dlg');
  dlg.addEventListener('close', () => { fehler(''); fotoZuruecksetzen(); });

  // Foto hochladen
  let bild = null;
  const ff = t => { document.getElementById('f-fehler').textContent = t || ''; };
  function fotoZuruecksetzen() { bild = null; document.getElementById('f-form').hidden = true; document.getElementById('f-datei').value = ''; ff(''); }
  document.getElementById('f-datei').addEventListener('change', async e => {
    const datei = e.target.files[0]; if (!datei) return;
    ff('Foto wird vorbereitet …');
    try {
      bild = await bildVerkleinern(datei, 1600);
      document.getElementById('f-vorschau').src = bild;
      document.getElementById('f-name').value = wName();
      document.getElementById('f-mail').value = wSpeicher(W_MAIL);
      document.getElementById('f-was').value = ''; document.getElementById('f-wo').value = '';
      document.getElementById('f-form').hidden = false; ff('');
    } catch (err) { ff('Dieses Bild kann nicht gelesen werden. Bitte ein JPG oder PNG wählen.'); }
  });
  document.getElementById('f-abbruch').onclick = fotoZuruecksetzen;
  document.getElementById('f-senden').onclick = async () => {
    const name = document.getElementById('f-name').value.trim().replace(/\s+/g, ' ');
    const was = document.getElementById('f-was').value.trim();
    if (name.length < 2) { ff('Bitte trag deinen Spitznamen ein.'); return; }
    const mail = document.getElementById('f-mail').value.trim();
    if (!MAIL_OK(mail)) { ff('Bitte gib deine E-Mail-Adresse an, damit die Redaktion nachfragen kann. Sie wird nicht veröffentlicht.'); document.getElementById('f-mail').focus(); return; }
    if (was.length < 3) { ff('Bitte schreib kurz, was auf dem Foto zu sehen ist.'); return; }
    if (!bild) { ff('Bitte zuerst ein Foto auswählen.'); return; }
    const k = document.getElementById('f-senden'); k.disabled = true; ff('Foto wird hochgeladen …');
    try {
      const r = await fetch(WAHL_URL, { method: 'POST', body: JSON.stringify({ aktion: 'foto', karte: aktuelleKarte, name, mail, namensart: wArt(), was, wo: document.getElementById('f-wo').value.trim(), bild, schluessel: wSchluessel() }) });
      const d = await r.json();
      if (d.ok) {
        if (d.fotos) fotos = d.fotos;
        if (!wName()) wSpeicher(W_NAME, name);
        wSpeicher(W_MAIL, mail);
        fotoZuruecksetzen(); ff('Danke! Das Foto ist gespeichert.');
        fotoListe(aktuelleKarte); wahlZeigen(true);
      } else ff(d.fehler || 'Das hat nicht geklappt.');
    } catch (err) { ff('Keine Verbindung. Bitte später noch einmal versuchen.'); }
    k.disabled = false;
  };
  wahlLaden();
  setInterval(() => { if (!document.hidden) wahlLaden(); }, 30000);
});
