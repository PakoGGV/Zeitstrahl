// Sternchen vergeben: jede Person darf bis zu 45 Karten als zentral markieren.
// Die Sternchen bleiben im eigenen Browser gespeichert und werden als Link weitergegeben.
const STERN_MAX = 45;
const STERN_KEY = 'zeitstrahl-sterne';
const SEITE = location.href.replace(/[^/]*([?#].*)?$/, '');

let sterne = new Set();
try { sterne = new Set(JSON.parse(localStorage.getItem(STERN_KEY) || '[]').filter(id => byId[id])); } catch (e) {}
function sterneSpeichern() { try { localStorage.setItem(STERN_KEY, JSON.stringify([...sterne])); } catch (e) {} }

function sternUmschalten(id) {
  if (sterne.has(id)) sterne.delete(id);
  else if (sterne.size >= STERN_MAX) { sternHinweis('Alle ' + STERN_MAX + ' Sternchen sind vergeben. Nimm erst bei einer anderen Karte ein Sternchen weg.'); return; }
  else sterne.add(id);
  sterneSpeichern();
  sterneZeigen();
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

function sternLink(name) {
  const ids = CARDS.map(c => c.id).filter(id => sterne.has(id));
  return SEITE + 'auswertung.html#name=' + encodeURIComponent(name || 'ohne Namen') + '&s=' + ids.join(',');
}

function sendenOeffnen() {
  const d = document.getElementById('s-dlg');
  document.getElementById('s-anzahl').textContent = sterne.size;
  document.getElementById('s-link').value = sternLink(document.getElementById('s-name').value.trim());
  document.getElementById('s-ok').textContent = '';
  d.showModal();
}

document.addEventListener('DOMContentLoaded', () => {
  const d = document.getElementById('s-dlg');
  if (!d) return;
  document.getElementById('s-name').addEventListener('input', e => {
    document.getElementById('s-link').value = sternLink(e.target.value.trim());
  });
  document.getElementById('s-copy').onclick = async () => {
    const t = document.getElementById('s-link');
    try { await navigator.clipboard.writeText(t.value); } catch (e) { t.select(); document.execCommand('copy'); }
    document.getElementById('s-ok').textContent = 'Link kopiert – jetzt auf der Anmerkungsseite einfügen oder per Mail schicken.';
  };
  document.getElementById('s-close').onclick = () => d.close();
  document.getElementById('s-leeren').onclick = () => {
    if (!sterne.size) return;
    const k = document.getElementById('s-leeren');
    if (k.dataset.sicher !== '1') { k.dataset.sicher = '1'; k.textContent = 'wirklich alle wegnehmen?'; return; }
    k.dataset.sicher = ''; k.textContent = 'alle Sternchen wegnehmen';
    sterne.clear(); sterneSpeichern(); sterneZeigen(); d.close();
  };
});
