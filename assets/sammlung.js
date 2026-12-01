// Sammlungen: Schulleiter, Unterricht, Feiern, Spuren, Toiletten
// Einträge aus daten/sammlungen.json, Fotos über das Google-Skript (Karte „X-<sammlung>“)
(async function () {
  const $ = id => document.getElementById(id);
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const json = u => fetch(u, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null);
  const [daten, alt] = await Promise.all([json('daten/sammlungen.json'), json('daten/altbestand.json')]);
  let fotos = [];
  const liste = daten ? daten.sammlungen : [];
  const symbol = (k, gr) => sammlungIcon(k, gr);
  const aktiv = () => { const h = location.hash.slice(1); return liste.find(s => s.key === h) ? h : (liste[0] && liste[0].key); };

  function reiter() {
    const n = $('s-reiter'); n.textContent = '';
    liste.forEach(s => {
      const a = el('a', 's-tab' + (s.key === aktiv() ? ' an' : '')); a.href = '#' + s.key;
      const i = symbol(s.key, 28); if (i) a.append(i); a.append(el('span', '', s.titel)); n.append(a);
    });
  }
  const fotoBild = (id, w) => 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w' + (w || 800);

  function zeichnen() {
    reiter();
    const s = liste.find(x => x.key === aktiv()); const m = $('s-inhalt'); m.textContent = '';
    if (!s) { m.append(el('p', 'k-leer', 'Die Sammlungen konnten nicht geladen werden.')); return; }
    const kopf = el('div', 'anleitung');
    const h = el('h1'); const i = symbol(s.key, 40); if (i) h.append(i); h.append(' ' + s.titel); kopf.append(h);
    kopf.append(el('p', '', s.einleitung)); m.append(kopf);

    if (s.personen) {
      const tl = el('ol', 's-leiter');
      s.personen.forEach(p => {
        const li = el('li', p.unsicher ? 'unsicher' : '');
        if (p.bild) { const im = el('img'); im.src = p.bild; im.alt = p.name; im.loading = 'lazy'; li.append(im); }
        const t = el('div'); t.append(el('span', 's-zeit', p.zeit)); t.append(el('b', '', p.name));
        if (p.rolle) t.append(el('span', 's-rolle', p.rolle));
        t.append(el('span', 's-quelle', 'Beleg: ' + p.beleg));
        if (p.unsicher) t.append(el('span', 's-unsicher', 'unsicher oder offen: ' + p.unsicher));
        if (p.bildquelle) t.append(el('span', 's-quelle', 'Bild: ' + p.bildquelle));
        li.append(t); tl.append(li);
      });
      m.append(tl);
    }
    if (s.eintraege && s.eintraege.length) {
      const g = el('div', 's-raster');
      s.eintraege.forEach(e => g.append(eintrag(e)));
      m.append(g);
    }
    const buecher = alt ? alt.titel.filter(t => t.sammlung === s.key) : [];
    if (buecher.length) {
      m.append(el('h2', 's-h2', 'passende Bücher aus dem Altbestand'));
      const ul = el('ul', 's-alt');
      buecher.forEach(b => { const li = el('li'); li.append(el('b', '', b.zitat)); li.append(el('span', '', ' – ' + b.warum)); li.append(el('span', 's-quelle', b.quelle)); ul.append(li); });
      m.append(ul);
    }
    m.append(el('h2', 's-h2', 'Fotos aus der Sammlung'));
    const fl = el('div', 's-raster'); fl.id = 's-fotos'; m.append(fl); fotosZeigen(s.key);
    m.append(hochladen(s));
  }
  function eintrag(e) {
    const k = el('figure', 's-karte');
    if (e.bild) { const im = el('img'); im.src = e.bild; im.alt = e.titel; im.loading = 'lazy'; k.append(im); }
    const c = el('figcaption');
    c.append(el('span', 's-zeit', e.zeit)); c.append(el('b', '', e.titel));
    if (e.text) c.append(el('span', 's-text', e.text));
    if (e.exponat) c.append(el('span', 's-exponat', 'Exponat: ' + e.exponat));
    c.append(el('span', 's-quelle', 'Quelle: ' + (e.quelle || 'fehlt noch')));
    k.append(c); return k;
  }
  function fotosZeigen(key) {
    const fl = $('s-fotos'); if (!fl) return; fl.textContent = '';
    const meine = fotos.filter(f => f.karte === 'X-' + key);
    if (!meine.length) { fl.append(el('p', 'k-leer', 'Noch keine Fotos. Lade unten das erste hoch.')); return; }
    meine.forEach(f => fl.append(eintrag({ bild: fotoBild(f.id), titel: f.was, zeit: 'Foto von ' + f.name, quelle: f.wo })));
  }
  function hochladen(s) {
    const f = el('form', 'k-form s-hoch');
    f.append(el('h2', 's-h2', 'Foto hinzufügen'));
    f.append(el('p', 'k-regel', 'Bitte immer angeben, was zu sehen ist (Ort, Jahr, Anlass) und woher das Foto stammt: Wer hat es gemacht, wo liegt das Original? Personen nur zeigen, wenn sie einverstanden sind.'));
    const lab = (t, e) => { f.append(el('label', '', t), e); return e; };
    const name = lab('dein Name', el('input')); name.maxLength = 40;
    try { name.value = localStorage.getItem('zeitstrahl-wahl-name') || ''; } catch (e) {}
    const datei = lab('Foto', el('input')); datei.type = 'file'; datei.accept = 'image/*';
    const was = lab('Was ist zu sehen? (Ort, Jahr, Anlass)', el('textarea')); was.className = 'kurz'; was.maxLength = 500;
    const wo = lab('Quelle: Wer hat das Foto gemacht, wo liegt das Original?', el('input')); wo.maxLength = 300;
    const kn = el('div', 'knoepfe'); const b = el('button', '', 'Foto hochladen'); b.type = 'submit'; kn.append(b); f.append(kn);
    const meld = el('p', 'w-fehler'); f.append(meld);
    f.onsubmit = async ev => {
      ev.preventDefault(); meld.className = 'w-fehler';
      if (name.value.trim().length < 2) { meld.textContent = 'Bitte deinen Namen eintragen.'; return; }
      if (!datei.files[0]) { meld.textContent = 'Bitte ein Foto auswählen.'; return; }
      if (was.value.trim().length < 3) { meld.textContent = 'Bitte schreib, was zu sehen ist.'; return; }
      if (wo.value.trim().length < 3) { meld.textContent = 'Ohne Quelle geht es nicht: Bitte angeben, woher das Foto stammt.'; return; }
      b.disabled = true; meld.textContent = 'Foto wird vorbereitet …';
      try {
        const bild = await verkleinern(datei.files[0], 1600);
        meld.textContent = 'Foto wird hochgeladen …';
        const schl = schluessel();
        const r = await fetch(SKRIPT_URL, { method: 'POST', body: JSON.stringify({ aktion: 'foto', karte: 'X-' + s.key, name: name.value.trim(), was: was.value.trim(), wo: wo.value.trim(), bild, schluessel: schl }) });
        const d = await r.json();
        if (d.ok) { if (d.fotos) fotos = d.fotos; f.reset(); try { localStorage.setItem('zeitstrahl-wahl-name', name.value.trim()); } catch (e) {} meld.className = 'ok'; meld.textContent = 'Danke! Das Foto ist gespeichert.'; fotosZeigen(s.key); }
        else meld.textContent = d.fehler || 'Das hat nicht geklappt.';
      } catch (err) { meld.textContent = 'Das hat nicht geklappt. Bitte ein JPG oder PNG wählen oder später noch einmal versuchen.'; }
      b.disabled = false;
    };
    return f;
  }
  function schluessel() {
    let s = ''; try { s = localStorage.getItem('zeitstrahl-wahl-schluessel') || ''; } catch (e) {}
    if (!s) { const a = new Uint8Array(16); crypto.getRandomValues(a); s = [...a].map(x => x.toString(16).padStart(2, '0')).join(''); try { localStorage.setItem('zeitstrahl-wahl-schluessel', s); } catch (e) {} }
    return s;
  }
  async function verkleinern(datei, max) {
    const url = URL.createObjectURL(datei);
    try {
      const img = await new Promise((ok, err) => { const i = new Image(); i.onload = () => ok(i); i.onerror = err; i.src = url; });
      const f = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * f); c.height = Math.round(img.naturalHeight * f);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', 0.85);
    } finally { URL.revokeObjectURL(url); }
  }
  addEventListener('hashchange', () => { zeichnen(); scrollTo(0, 0); });
  zeichnen();
  if (SKRIPT_URL) {
    const d = await json(SKRIPT_URL);
    if (d && d.ok && d.fotos) { fotos = d.fotos; fotosZeigen(aktiv()); }
  }
})();
