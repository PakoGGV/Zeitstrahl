// Kartenwahl: Schülerinnen und Schüler wählen je vier Karten zur Vertiefung.
// Gespeichert wird in einer Google-Tabelle (Skript: einrichtung/kartenwahl.gs).
// Hier die Web-App-Adresse des Skripts eintragen; leer = Kartenwahl ausgeschaltet.
const WAHL_URL = 'https://script.google.com/macros/s/AKfycbzKTRGHspltD8z9wXbYdbPJEnvPUQCO3HO4MA6rSCPvHA2YsUvx--SrDmTfCMbDLBUi/exec';

const WAHL_MAX = 4;
const W_NAME = 'zeitstrahl-wahl-name', W_KEY = 'zeitstrahl-wahl-schluessel';
let wahl = [];               // [{karte, name}]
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
    if (d.ok && !wahlPostLaeuft && vorher === wahlPosts) { wahl = d.wahl; wahlGeladen = true; wahlFehler = ''; wahlZeigen(); }
  } catch (e) {
    // alten Stand behalten; nur melden, wenn noch nie etwas geladen wurde
    if (!wahlGeladen) { wahlFehler = 'Die Kartenwahl ist gerade nicht erreichbar. Bitte später noch einmal versuchen.'; wahlZeigen(true); }
  }
}

async function wahlSenden(aktion, karte, name) {
  wahlPostLaeuft = true;
  try {
    const r = await fetch(WAHL_URL, { method: 'POST', body: JSON.stringify({ aktion, karte, name, schluessel: wSchluessel() }) });
    const d = await r.json();
    if (d.wahl) { wahl = d.wahl; wahlGeladen = true; }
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
  document.querySelectorAll('.w-zahl').forEach(z => { z.textContent = meineWahl().length + ' / ' + WAHL_MAX; });
  const dlg = document.getElementById('dlg');
  if (aktuelleKarte && dlg && dlg.open) wahlDialog(aktuelleKarte);
  if (!still && window.nachWahl) window.nachWahl();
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
  document.getElementById('w-waehlen').hidden = meins || !!v.length || !wahlGeladen;
  document.getElementById('w-zurueck').hidden = !meins;
}

document.addEventListener('DOMContentLoaded', () => {
  if (!WAHL_URL) { document.querySelectorAll('.nur-wahl').forEach(e => e.remove()); return; }
  document.querySelectorAll('.nur-wahl').forEach(e => { e.hidden = false; });
  const fehler = t => { document.getElementById('w-fehler').textContent = t || ''; };
  document.getElementById('w-waehlen').onclick = async () => {
    const name = document.getElementById('w-name').value.trim().replace(/\s+/g, ' ');
    if (name.length < 2) { fehler('Bitte trag deinen Spitznamen ein.'); return; }
    fehler('wird gespeichert …');
    try {
      const d = await wahlSenden('waehlen', aktuelleKarte, name);
      if (d.ok) { wSpeicher(W_NAME, name); fehler(''); wahlZeigen(); }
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
  dlg.addEventListener('close', () => fehler(''));
  wahlLaden();
  setInterval(() => { if (!document.hidden) wahlLaden(); }, 30000);
});
