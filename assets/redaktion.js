// Redaktion: Anmeldung über das Google-Skript (Benutzername und Kennwort stehen nur in den
// Skripteigenschaften), Freigabe von Kontexttexten, Literatur und Fotos.
(function () {
  const $ = id => document.getElementById(id);
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const byId = Object.fromEntries(CARDS.map(c => [c.id, c]));
  const datum = d => { const x = new Date(d); return isNaN(x) ? '' : x.toLocaleDateString('de-DE') + ' ' + x.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }); };
  let token = ''; try { token = sessionStorage.getItem('zeitstrahl-redaktion') || ''; } catch (e) {}
  let D = null, ENTW = null;

  async function post(d) {
    const r = await fetch(SKRIPT_URL, { method: 'POST', body: JSON.stringify(Object.assign({ token }, d)) });
    const a = await r.json();
    if (a.abgemeldet) { abmelden(true); throw new Error(a.fehler); }
    return a;
  }
  function abmelden(still) {
    if (!still && token) post({ aktion: 'abmelden' }).catch(() => {});
    token = ''; try { sessionStorage.removeItem('zeitstrahl-redaktion'); } catch (e) {}
    $('r-app').hidden = true; $('r-login').hidden = false; $('r-ab').hidden = true;
    if (still) $('r-lmeld').textContent = 'Die Sitzung ist abgelaufen. Bitte neu anmelden.';
  }
  $('r-ab').onclick = () => abmelden(false);
  $('r-login').onsubmit = async e => {
    e.preventDefault(); const m = $('r-lmeld'); m.textContent = 'prüfe …';
    try {
      const r = await fetch(SKRIPT_URL, { method: 'POST', body: JSON.stringify({ aktion: 'anmelden', nutzer: $('r-nutzer').value.trim(), kennwort: $('r-kennwort').value }) });
      const a = await r.json();
      $('r-kennwort').value = '';
      if (!a.ok) { m.textContent = a.fehler || 'Anmeldung fehlgeschlagen.'; return; }
      token = a.token; try { sessionStorage.setItem('zeitstrahl-redaktion', token); } catch (e) {}
      m.textContent = ''; start();
    } catch (err) { m.textContent = 'Keine Verbindung zum Skript. Ist die neue Version bereitgestellt?'; }
  };

  async function laden() {
    const [a, k] = await Promise.all([post({ aktion: 'r_liste' }), fetch('daten/kontext.json', { cache: 'no-store' }).then(r => r.json()).catch(() => null)]);
    if (!a.ok) throw new Error(a.fehler);
    D = a; ENTW = k;
  }
  async function start() {
    $('r-login').hidden = true; $('r-app').hidden = false; $('r-ab').hidden = false;
    $('r-inhalt').textContent = 'wird geladen …';
    try { await laden(); zeichnen(); } catch (e) { $('r-inhalt').textContent = e.message || 'Fehler beim Laden.'; }
  }
  const reiter = () => (location.hash.slice(1) || 'kontext');
  addEventListener('hashchange', () => D && zeichnen());
  function zeichnen() {
    document.querySelectorAll('.r-reiter .s-tab').forEach(a => a.classList.toggle('an', a.dataset.t === reiter()));
    const m = $('r-inhalt'); m.textContent = '';
    ({ kontext: kontextTab, literatur: litTab, fotos: fotoTab })[reiter()](m);
  }

  // ---------- Kontext ----------
  function kartenKopf(id) {
    const c = byId[id] || {};
    const h = el('div', 'r-karte');
    h.append(el('b', '', id + ' · ' + (c.year || '')));
    h.append(el('span', '', c.text || (id.startsWith('X-') ? 'Sammlung ' + id.slice(2) : '')));
    return h;
  }
  function editor(z, aktionen) {
    const f = el('div', 'k-form r-ed');
    const text = el('textarea'); text.value = z.text || '';
    f.append(el('label', '', 'Text'), text);
    f.append(el('label', '', 'Belege'));
    const bl = el('div', 'k-bl'); f.append(bl);
    const zeile = b => { const r = el('div', 'k-bz'); const q = el('input'); q.value = b ? b.zitat : ''; q.placeholder = 'Quelle'; const s = el('input'); s.value = b ? b.seite || '' : ''; s.placeholder = 'Seite'; const l = el('input'); l.value = b ? b.link || '' : ''; l.placeholder = 'Link'; const x = el('button', 'grau k-weg', '×'); x.type = 'button'; x.onclick = () => r.remove(); r.append(q, s, l, x); bl.append(r); };
    (z.belege && z.belege.length ? z.belege : [null]).forEach(zeile);
    const plus = el('button', 'grau', '+ Beleg'); plus.type = 'button'; plus.onclick = () => zeile(null); f.append(plus);
    const lage = el('select'); ['gesichert', 'teilweise unsicher', 'unsicher'].forEach(v => { const o = el('option', '', v); o.value = v; lage.append(o); }); lage.value = z.lage || 'teilweise unsicher';
    f.append(el('label', '', 'Quellenlage'), lage);
    const hin = el('textarea', 'kurz'); hin.value = z.hinweis || ''; f.append(el('label', '', 'unsicher oder offen'), hin);
    const notiz = el('input'); notiz.placeholder = 'Notiz der Redaktion (z. B. Grund der Ablehnung)'; notiz.value = z.notiz || ''; f.append(el('label', '', 'Notiz der Redaktion'), notiz);
    const kn = el('div', 'knoepfe'); f.append(kn);
    const meld = el('p', 'w-fehler'); f.append(meld);
    const werte = () => ({ text: text.value.trim(), belege: [...bl.querySelectorAll('.k-bz')].map(r => { const [q, s, l] = r.querySelectorAll('input'); return { zitat: q.value.trim(), seite: s.value.trim(), link: l.value.trim() }; }).filter(b => b.zitat), lage: lage.value, hinweis: hin.value.trim(), notiz: notiz.value.trim() });
    aktionen.forEach(([t, cls, fn]) => { const b = el('button', cls, t); b.type = 'button'; b.onclick = async () => { b.disabled = true; meld.className = 'w-fehler'; meld.textContent = 'speichere …'; try { const a = await fn(werte()); if (a.ok) { meld.className = 'ok'; meld.textContent = 'gespeichert'; if (a.kontext) D.kontext = a.kontext; setTimeout(zeichnen, 500); } else meld.textContent = a.fehler || 'Fehler'; } catch (e) { meld.textContent = e.message || 'Keine Verbindung.'; } b.disabled = false; }; kn.append(b); });
    return f;
  }
  function kontextTab(m) {
    const zeilen = D.kontext || [];
    const frei = {}; zeilen.filter(z => z.status === 'freigegeben').forEach(z => { if (!frei[z.karte] || new Date(z.entschieden) > new Date(frei[z.karte].entschieden)) frei[z.karte] = z; });
    const offen = zeilen.filter(z => z.status === 'vorschlag');
    m.append(el('h2', 's-h2', 'offene Vorschläge (' + offen.length + ')'));
    if (!offen.length) m.append(el('p', 'k-leer', 'Keine offenen Vorschläge.'));
    offen.forEach(z => {
      const box = el('div', 'r-box'); box.append(kartenKopf(z.karte));
      box.append(el('p', 'r-meta', 'von ' + z.name + ' am ' + datum(z.zeit) + (z.grundlage ? ' · Grundlage: ' + z.grundlage : '')));
      const alt = frei[z.karte] || (ENTW && ENTW.karten[z.karte]);
      if (alt) { const d = el('details', 'r-alt'); d.append(el('summary', '', frei[z.karte] ? 'bisher freigegebener Text' : 'bisheriger KI-Entwurf')); d.append(el('p', '', alt.text)); box.append(d); }
      box.append(editor(z, [
        ['freigeben', '', w => post(Object.assign({ aktion: 'r_kontext', id: z.id, status: 'freigegeben' }, w))],
        ['ablehnen', 'grau', w => post({ aktion: 'r_kontext', id: z.id, status: 'abgelehnt', notiz: w.notiz })]
      ]));
      m.append(box);
    });
    const ohne = ENTW ? Object.keys(ENTW.karten).filter(id => !frei[id]) : [];
    m.append(el('h2', 's-h2', 'KI-Entwürfe ohne Freigabe (' + ohne.length + ')'));
    m.append(el('p', 'k-regel', 'Diese Texte hat Claude aus der Literatur im Projekt entworfen. Bitte an den Belegen prüfen, bei Bedarf ändern und freigeben. Bis zur Freigabe stehen sie mit dem Hinweis „Entwurf“ auf den Karten.'));
    ohne.forEach(id => {
      const z = ENTW.karten[id]; const d = el('details', 'r-box'); const s = el('summary'); s.append(kartenKopf(id)); s.append(el('span', 'k-lage ' + (z.lage === 'gesichert' ? 'gut' : z.lage === 'unsicher' ? 'schlecht' : 'mittel'), z.lage)); d.append(s);
      d.append(editor(z, [['prüfen und freigeben', '', w => post(Object.assign({ aktion: 'r_kontext', karte: id, status: 'freigegeben', name: 'Claude (KI-Entwurf), redigiert', grundlage: 'ki-entwurf' }, w))]]));
      m.append(d);
    });
    const fl = Object.values(frei);
    m.append(el('h2', 's-h2', 'freigegeben (' + fl.length + ')'));
    fl.forEach(z => {
      const d = el('details', 'r-box'); const s = el('summary'); s.append(kartenKopf(z.karte)); s.append(el('span', 'k-status frei', 'freigegeben ' + datum(z.entschieden))); d.append(s);
      d.append(editor(z, [
        ['Änderung speichern', '', w => post(Object.assign({ aktion: 'r_kontext', id: z.id, status: 'freigegeben' }, w))],
        ['Freigabe zurücknehmen', 'grau', w => post({ aktion: 'r_kontext', id: z.id, status: 'vorschlag', notiz: w.notiz })]
      ]));
      m.append(d);
    });
  }

  // ---------- Literatur ----------
  function litTab(m) {
    const l = D.literatur || [];
    ['vorschlag', 'freigegeben', 'abgelehnt'].forEach(st => {
      const t = l.filter(z => z.status === st);
      m.append(el('h2', 's-h2', ({ vorschlag: 'offene Vorschläge', freigegeben: 'freigegeben', abgelehnt: 'abgelehnt' })[st] + ' (' + t.length + ')'));
      t.forEach(z => {
        const box = el('div', 'r-box');
        box.append(el('p', 'r-meta', 'von ' + z.name + ' am ' + datum(z.zeit) + (z.art ? ' · ' + z.art : '')));
        const f = el('div', 'k-form');
        const zit = el('textarea', 'kurz'); zit.value = z.zitat; f.append(el('label', '', 'vollständige Angabe'), zit);
        const kurz = el('input'); kurz.value = z.kurz; f.append(el('label', '', 'Kurztitel'), kurz);
        const link = el('input'); link.value = z.link; f.append(el('label', '', 'Link'), link);
        if (z.standort) f.append(el('p', 'r-meta', 'Standort: ' + z.standort));
        if (z.notiz) f.append(el('p', 'r-meta', 'Notiz: ' + z.notiz));
        const notiz = el('input'); notiz.value = z.rnotiz || ''; f.append(el('label', '', 'Notiz der Redaktion'), notiz);
        const kn = el('div', 'knoepfe'); const meld = el('p', 'w-fehler');
        const knopf = (t, cls, status) => { const b = el('button', cls, t); b.type = 'button'; b.onclick = async () => { meld.textContent = 'speichere …'; try { const a = await post({ aktion: 'r_literatur', id: z.id, status, zitat: zit.value.trim(), kurz: kurz.value.trim(), link: link.value.trim(), notiz: notiz.value.trim() }); if (a.ok) { D.literatur = a.literatur; zeichnen(); } else meld.textContent = a.fehler; } catch (e) { meld.textContent = e.message; } }; kn.append(b); };
        if (st !== 'freigegeben') knopf('freigeben', '', 'freigegeben');
        if (st !== 'abgelehnt') knopf('ablehnen', 'grau', 'abgelehnt');
        if (st === 'freigegeben') knopf('Änderung speichern', 'grau', 'freigegeben');
        if (z.datei) { const b = el('button', 'grau', 'Scan öffnen'); b.type = 'button'; b.onclick = async () => { const w = window.open('', '_blank'); try { const a = await post({ aktion: 'r_datei', id: z.id }); if (a.ok) w.location = a.url; else { w.close(); meld.textContent = a.fehler; } } catch (e) { w.close(); meld.textContent = e.message; } }; kn.append(b); }
        f.append(kn, meld); box.append(f); m.append(box);
      });
    });
  }

  // ---------- Fotos ----------
  function fotoTab(m) {
    const f = (D.fotos || []).slice().sort((a, b) => new Date(b.zeit) - new Date(a.zeit));
    m.append(el('p', 'k-regel', 'Fotos erscheinen sofort nach dem Hochladen. Hier kannst du sie ausblenden (z. B. ohne Quelle, ohne Einverständnis abgebildeter Personen oder doppelt).'));
    const g = el('div', 's-raster');
    f.forEach(x => {
      const k = el('figure', 's-karte' + (x.aus ? ' r-aus' : ''));
      const im = el('img'); im.src = 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(x.id) + '&sz=w600'; im.loading = 'lazy'; k.append(im);
      const c = el('figcaption');
      c.append(el('b', '', x.karte + ' · ' + x.name)); c.append(el('span', 's-text', x.was)); c.append(el('span', 's-quelle', 'Quelle: ' + (x.wo || 'fehlt'))); c.append(el('span', 's-quelle', datum(x.zeit)));
      const b = el('button', x.aus ? '' : 'grau', x.aus ? 'wieder einblenden' : 'ausblenden');
      b.onclick = async () => { b.disabled = true; try { const a = await post({ aktion: 'r_foto', id: x.id, ausblenden: !x.aus }); if (a.ok) { D.fotos = a.fotos; zeichnen(); } } catch (e) { b.disabled = false; } };
      c.append(b); k.append(c); g.append(k);
    });
    if (!f.length) m.append(el('p', 'k-leer', 'Noch keine Fotos.'));
    m.append(g);
  }

  if (token) start();
})();
