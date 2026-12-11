// Link zum TaskCards-Board, in das die Schülerinnen und Schüler Fotos hochladen.
// Hier eintragen (Link mit Schreibrecht), dann neu hochladen.
const BOARD_URL = 'https://www.taskcards.de/#/board/984a409c-800f-4f74-992d-33ae856f0736/view?token=547de1ca-930f-470f-9768-6b7fcd944e5f';

const byId = Object.fromEntries(CARDS.map(c => [c.id, c]));
const $ = id => document.getElementById(id);

function vorlage(c) {
  return [
    'Karte: ' + c.id + ' (' + c.year + ')',
    'Art: Quelle / Exponat / Foto / Zeitzeugnis / Zeitungsartikel',
    'Was ist zu sehen?',
    'Datum oder Zeit:',
    'Wo liegt das Original? (Besitzer, Archiv, Signatur)',
    'Gefunden von:',
    'Warum passt es zu dieser Karte?',
    'Rechte: ungeklärt / Besitzer gefragt am …'
  ].join('\n');
}

function openCard(id) {
  const c = byId[id];
  if (!c) return;
  $('d-id').textContent = c.id;
  $('d-id2').textContent = c.id;
  $('d-meta').textContent = 'Epoche ' + c.epoch + ' · Spur: ' + c.laneName + (c.open ? ' · Karte noch ungeprüft' : '');
  $('d-text').textContent = c.year + ': ' + c.text;
  // Bild der Karte auch im geöffneten Dialog zeigen
  let fig = $('d-bild');
  if (!fig) { fig = document.createElement('figure'); fig.id = 'd-bild'; $('d-text').after(fig); }
  fig.dataset.karte = id;
  galerieKarte(fig, galerieKartenbilder(c));
  const dt = $('d-teile');
  if (dt) { dt.textContent = ''; if (window.teilSymbole && c.teile) { c.teile.forEach(k => { const i = teilIcon(k, 26); const n = document.createElement('span'); n.textContent = TEILE_DEF[k].name; i.append(n); dt.append(i); }); } dt.hidden = !(c.teile && c.teile.length); }
  $('d-ep').textContent = c.epoch;
  $('d-vorlage').value = vorlage(c);
  $('d-ok').textContent = '';
  const b = $('d-board');
  if (BOARD_URL) { b.href = BOARD_URL; b.style.display = ''; }
  else { b.removeAttribute('href'); b.style.display = 'none'; $('d-ok').textContent = 'Der Link zum TaskCards-Board folgt noch.'; }
  $('d-anm').href = 'anmerkungen.html?karte=' + encodeURIComponent(c.id === 'NEU' ? '' : c.id);
  if (window.wahlDialog) { wahlDialog(c.id); if (window.wahlLaden) wahlLaden(); }
  if (window.kontextZeigen) kontextZeigen(c.id);
  $('dlg').showModal();
  $('dlg').scrollTop = 0;
}

// Zweiter, dauerhaft sichtbarer Schließen-Knopf in der Kartenüberschrift.
const dialogKopf = $('dlg').querySelector('.in > h2');
if (dialogKopf && !$('d-close-top')) {
  const kopf = document.createElement('div'); kopf.className = 'd-kopf';
  const x = document.createElement('button'); x.type = 'button'; x.id = 'd-close-top';
  x.textContent = '×'; x.setAttribute('aria-label','Karte schließen'); x.title = 'Karte schließen';
  dialogKopf.before(kopf); kopf.append(dialogKopf,x);
  dialogKopf.id = 'd-titel'; $('dlg').setAttribute('aria-labelledby','d-titel');
  x.addEventListener('click', () => $('dlg').close());
}
$('d-close').onclick = () => $('dlg').close();
$('d-copy').onclick = async () => {
  const t = $('d-vorlage');
  try { await navigator.clipboard.writeText(t.value); }
  catch (e) { t.select(); document.execCommand('copy'); }
  $('d-ok').textContent = 'Vorlage kopiert – jetzt in TaskCards einfügen.';
};

function renderList() {
  const ep = $('ep');
  [...new Set(CARDS.map(c => c.epoch))].forEach(e => {
    const o = document.createElement('option'); o.value = e; o.textContent = e; ep.append(o);
  });
  const neu = { id: 'NEU', lane: 's', laneName: 'noch offen', epoch: 'passende Epoche', year: 'fehlendes Ereignis', text: 'Diese Quelle passt zu keiner Karte. Beschreibe, welches Ereignis fehlt.', open: true };
  byId.NEU = neu;
  const draw = () => {
    const q = $('q').value.trim().toLowerCase(), e = ep.value, l = $('ln').value;
    const wf = $('wf') ? $('wf').value : '';
    const tf = $('tf') ? $('tf').value : '';
    const wOk = c => {
      if (!wf || !window.wahlVon) return true;
      const v = wahlVon(c.id), mein = v.some(w => wNorm(w.name) === wNorm(wName()));
      return wf === 'frei' ? !v.length : wf === 'meine' ? mein : v.length > 0;
    };
    const list = $('list'); list.textContent = '';
    let last = null;
    CARDS.filter(c => (!e || c.epoch === e) && (!l || c.lane === l) && wOk(c) && (!tf || (c.teile || []).includes(tf)) &&
      (!q || (c.id + ' ' + c.year + ' ' + c.text).toLowerCase().includes(q)))
      .sort((a, b) => EPOCHS_ORDER(a) - EPOCHS_ORDER(b))
      .forEach(c => {
        if (c.epoch !== last) {
          const h = document.createElement('div'); h.className = 'ep'; h.textContent = c.epoch; list.append(h); last = c.epoch;
        }
        const r = document.createElement('div'); r.className = 'row ' + c.lane;
        const t = document.createElement('div'); t.className = 'txt';
        const b = document.createElement('b');
        const n = document.createElement('span'); n.className = 'nr'; n.textContent = c.id;
        b.append(n, document.createTextNode(c.year));
        if (window.teilSymbole) { const ts = teilSymbole(c, 22); if (ts) b.append(ts); }
        t.append(b, document.createTextNode(c.text));
        const btn = document.createElement('button'); btn.textContent = 'zuordnen';
        btn.onclick = () => openCard(c.id);
        if (window.wahlAbzeichen) t.append(wahlAbzeichen(c.id));
        if (window.fotoAbzeichen) t.append(fotoAbzeichen(c.id));
        if (window.sternKnopf) r.append(sternKnopf(c.id));
        r.append(t, btn); list.append(r);
      });
    if (window.sterneZeigen) sterneZeigen();
    if (window.wahlZeigen) wahlZeigen(true);
    const r = document.createElement('div'); r.className = 'row';
    const t = document.createElement('div'); t.className = 'txt';
    const b = document.createElement('b'); b.textContent = 'NEU – passt zu keiner Karte';
    t.append(b, document.createTextNode('Für Quellen und Objekte, zu denen es noch keine Karte gibt.'));
    const btn = document.createElement('button'); btn.textContent = 'zuordnen'; btn.onclick = () => openCard('NEU');
    r.append(t, btn); list.append(r);
  };
  const order = [...new Set(CARDS.map(c => c.epoch))];
  window.EPOCHS_ORDER = c => order.indexOf(c.epoch) * 10 + ({ s: 0, v: 1, w: 2 })[c.lane];
  if ($('tf') && typeof TEILE_REIHE !== 'undefined') TEILE_REIHE.forEach(k => { const o = document.createElement('option'); o.value = k; o.textContent = TEILE_DEF[k].name; $('tf').append(o); });
  ['q', 'ep', 'ln', 'wf', 'tf'].forEach(i => $(i) && $(i).addEventListener('input', draw));
  window.nachWahl = () => { if ($('wf') && $('wf').value) draw(); };
  draw();
}
