// Literaturliste: Projektliste (daten/literatur.json) und freigegebene Vorschläge
(async function () {
  const $ = id => document.getElementById(id);
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const json = u => fetch(u, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null);
  const [lit, srv] = await Promise.all([json('daten/literatur.json'), SKRIPT_URL ? json(SKRIPT_URL + '?art=kontext') : null]);
  const gruppen = lit ? lit.gruppen.slice() : [];
  if (srv && srv.ok && srv.literatur && srv.literatur.length)
    gruppen.push({ titel: 'von der Redaktion freigegebene Vorschläge', eintraege: srv.literatur.map(e => Object.assign({ status: 'vorhanden' }, e)) });

  function zeichnen() {
    const q = $('lq').value.trim().toLowerCase(), s = $('ls').value, box = $('lit');
    box.textContent = '';
    gruppen.forEach(g => {
      const liste = g.eintraege.filter(e => (!s || e.status === s) && (!q || [e.zitat, e.kurz, e.notiz, e.standort].join(' ').toLowerCase().includes(q)));
      if (!liste.length) return;
      box.append(el('div', 'ep', g.titel));
      liste.forEach(e => {
        const r = el('div', 'row lit');
        const t = el('div', 'txt');
        t.append(el('span', 'lit-st ' + (e.status || '').replace(' ', '-'), e.status || ''));
        t.append(el('b', '', e.zitat));
        if (e.kurz) t.append(el('span', 'lit-kurz', 'Kurztitel: ' + e.kurz));
        if (e.standort) t.append(el('span', 'lit-kurz', 'Standort: ' + e.standort));
        if (e.notiz) t.append(el('span', 'lit-notiz', e.notiz));
        if (e.link) { const a = el('a', 'lit-link', 'online ansehen'); a.href = e.link; a.target = '_blank'; a.rel = 'noopener'; t.append(a); }
        r.append(t); box.append(r);
      });
    });
    if (!box.children.length) box.append(el('p', 'k-leer', 'Nichts gefunden.'));
  }
  $('lq').oninput = zeichnen; $('ls').onchange = zeichnen; zeichnen();

  try { $('l-name').value = localStorage.getItem('zeitstrahl-wahl-name') || ''; } catch (e) {}
  const datei = () => new Promise((ok, err) => {
    const f = $('l-datei').files[0]; if (!f) return ok(null);
    if (f.size > 15 * 1024 * 1024) return err(new Error('Die Datei ist zu groß (höchstens 15 MB).'));
    const r = new FileReader(); r.onload = () => ok({ daten: r.result, typ: f.type, name: f.name }); r.onerror = () => err(new Error('Die Datei kann nicht gelesen werden.')); r.readAsDataURL(f);
  });
  $('lf').onsubmit = async e => {
    e.preventDefault();
    const m = $('l-meld'); m.className = 'w-fehler';
    if ($('l-name').value.trim().length < 2) { m.textContent = 'Bitte deinen Namen eintragen.'; return; }
    if ($('l-zitat').value.trim().length < 15) { m.textContent = 'Bitte die vollständige Angabe eintragen.'; return; }
    const k = $('l-senden'); k.disabled = true; m.textContent = 'wird gesendet …';
    try {
      const d = await datei();
      const r = await fetch(SKRIPT_URL, { method: 'POST', body: JSON.stringify({ aktion: 'literatur', name: $('l-name').value.trim(), zitat: $('l-zitat').value.trim(), kurz: $('l-kurz').value.trim(), art: $('l-art').value, link: $('l-link').value.trim(), standort: $('l-standort').value.trim(), notiz: $('l-notiz').value.trim(), datei: d ? d.daten : '', dateityp: d ? d.typ : '', dateiname: d ? d.name : '' }) });
      const a = await r.json();
      if (a.ok) { $('lf').reset(); m.className = 'ok'; m.textContent = 'Danke! Der Titel ist bei der Redaktion und erscheint nach der Freigabe.'; }
      else m.textContent = a.fehler || 'Das hat nicht geklappt.';
    } catch (err) { m.textContent = err.message && !/fetch/i.test(err.message) ? err.message : 'Keine Verbindung. Bitte später noch einmal versuchen.'; }
    k.disabled = false;
  };
})();
