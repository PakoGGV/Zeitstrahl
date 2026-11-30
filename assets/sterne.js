// Sternchen vergeben: jede Person darf bis zu 55 Karten als zentral markieren.
// Die Sternchen bleiben im eigenen Browser gespeichert und werden als Link weitergegeben.
const STERN_MAX = 55;
const STERN_KEY = 'zeitstrahl-sterne';

let sterne = new Set();
try { sterne = new Set(JSON.parse(localStorage.getItem(STERN_KEY) || '[]').filter(id => byId[id])); } catch (e) {}
function sterneSpeichern() { try { localStorage.setItem(STERN_KEY, JSON.stringify([...sterne])); } catch (e) {} }

function sternUmschalten(id) {
  if (sterne.has(id)) sterne.delete(id);
  else if (sterne.size >= STERN_MAX) { sternHinweis('Alle ' + STERN_MAX + ' Sternchen sind vergeben. Nimm erst bei einer anderen Karte ein Sternchen weg.'); return; }
  else sterne.add(id);
  sterneSpeichern();
  sterneZeigen();
  sternSync();
  let n = '', gezeigt = ''; try { n = localStorage.getItem('zeitstrahl-wahl-name') || ''; gezeigt = localStorage.getItem('zeitstrahl-namenhinweis') || ''; } catch (e) {}
  if (!n && !gezeigt && sterne.size === 1) {
    sternHinweis('Dein Sternchen ist gespeichert. Unter „meine Sternchen“ kannst du deinen Spitznamen eintragen.');
    try { localStorage.setItem('zeitstrahl-namenhinweis', '1'); } catch (e) {}
  }
}

function sternHinweis(t) {
  const h = document.getElementById('s-hinweis');
  if (!h) return;
  h.textContent = t; h.hidden = false;
  clearTimeout(sternHinweis.t); sternHinweis.t = setTimeout(() => { h.hidden = true; }, 4000);
}

function sterneZeigen() {
  document.querySelectorAll('[data-stern]').forEach(b => {
    const an = sterne.has(b.dataset.stern);
    b.textContent = an ? '★' : '☆';
    b.classList.toggle('an', an);
    b.title = an ? 'Sternchen wegnehmen' : 'Sternchen vergeben';
  });
  document.querySelectorAll('.s-zahl').forEach(z => { z.textContent = sterne.size + ' / ' + STERN_MAX; });
  if (window.nachSternen) window.nachSternen();
}

function sternKnopf(id) {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'stern'; b.dataset.stern = id;
  b.addEventListener('click', ev => { ev.stopPropagation(); sternUmschalten(id); });
  return b;
}

// ---------- automatisch speichern (über das Google-Skript) ----------
const STERN_OFFEN = 'zeitstrahl-sterne-offen';
let sternTimer = null, sternStand = '';
function sternStatus(t) { sternStand = t; document.querySelectorAll('.s-stand,#s-stand').forEach(e => { e.textContent = t; }); }
function sternSync(sofort) {
  if (typeof SKRIPT_URL === 'undefined' || !SKRIPT_URL) return;
  try { localStorage.setItem(STERN_OFFEN, '1'); } catch (e) {}
  clearTimeout(sternTimer);
  sternStatus('wird gespeichert …');
  sternTimer = setTimeout(async () => {
    const ids = CARDS.map(c => c.id).filter(id => sterne.has(id));
    let name = ''; try { name = localStorage.getItem('zeitstrahl-wahl-name') || ''; } catch (e) {}
    try {
      const r = await fetch(SKRIPT_URL, { method: 'POST', body: JSON.stringify({ aktion: 'sterne', ids, name, schluessel: sternSchluessel() }) });
      const d = await r.json();
      if (d.ok) { try { localStorage.removeItem(STERN_OFFEN); } catch (e) {} sternStatus('gespeichert ✓'); }
      else sternStatus('nicht gespeichert');
    } catch (e) { sternStatus('nicht gespeichert – keine Verbindung, wird später nachgeholt'); }
  }, sofort ? 0 : 1500);
}
function sternSchluessel() {
  let s = ''; try { s = localStorage.getItem('zeitstrahl-wahl-schluessel') || ''; } catch (e) {}
  if (!s) {
    const a = new Uint8Array(16); crypto.getRandomValues(a);
    s = [...a].map(x => x.toString(16).padStart(2, '0')).join('');
    try { localStorage.setItem('zeitstrahl-wahl-schluessel', s); } catch (e) {}
  }
  return s;
}
function sendenOeffnen() {
  const d = document.getElementById('s-dlg');
  document.getElementById('s-anzahl').textContent = sterne.size;
  let n = ''; try { n = localStorage.getItem('zeitstrahl-wahl-name') || ''; } catch (e) {}
  document.getElementById('s-name').value = n;
  sternStatus(sternStand);
  d.showModal();
}

document.addEventListener('DOMContentLoaded', () => {
  const d = document.getElementById('s-dlg');
  if (!d) return;
  document.getElementById('s-name').addEventListener('change', e => {
    const n = e.target.value.trim().replace(/\s+/g, ' ');
    try { if (n) localStorage.setItem('zeitstrahl-wahl-name', n); } catch (err) {}
    sternSync(true);
  });
  document.getElementById('s-close').onclick = () => d.close();
  document.getElementById('s-leeren').onclick = () => {
    if (!sterne.size) return;
    const k = document.getElementById('s-leeren');
    if (k.dataset.sicher !== '1') { k.dataset.sicher = '1'; k.textContent = 'wirklich alle wegnehmen?'; return; }
    k.dataset.sicher = ''; k.textContent = 'alle Sternchen wegnehmen';
    sterne.clear(); sterneSpeichern(); sterneZeigen(); sternSync(true); d.close();
  };
  // nicht gespeicherte Änderungen nachholen
  let offen = false; try { offen = !!localStorage.getItem(STERN_OFFEN); } catch (e) {}
  if (offen) sternSync(true);
});
