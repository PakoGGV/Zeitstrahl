// Zoom-Zeitachse: drei Spuren, Zoom per Mausrad, zwei Fingern oder Knöpfen.
// Karten werden nach Wichtigkeit platziert (lvl 1 vor 2 vor 3); was keinen Platz hat, erscheint als Punkt an seinem Datum.
// Punkt antippen (oder mit der Maus darauf zeigen) zeigt Jahr und Text, ein weiterer Tipp öffnet die Karte.
(() => {
  const MIN_Y = 1630, MAX_Y = 2035, MAX_PPY = 700;
  let LABEL_W = 74; const AXIS_H = 80, CW = 236, CH = 110, GAP = 8, ROW_H = CH + 8, STRIP = 24;
  const SPUREN = [{ k: 's', name: 'die Schule', kurz: 'Schule' }, { k: 'v', name: 'Vreden · Kreis Borken · Grenze', mittel: 'Vreden · Kreis Borken', kurz: 'Vreden' }, { k: 'w', name: 'Deutschland · Europa', kurz: 'Europa' }];
  const za = document.getElementById('za');
  const L = { baender: $('za-baender'), achse: $('za-achse'), spuren: $('za-spuren'), karten: $('za-karten'), marken: $('za-marken') };
  let left = MIN_Y, ppy = 2, breite = 1000, hoehe = 600;
  let filter = null, nurMeine = false, teil = '';

  // ---------- Karten einmal anlegen ----------
  const els = new Map();
  CARDS.forEach(c => {
    const d = document.createElement('div');
    d.className = 'zk ' + c.lane + (c.open ? ' offen' : '') + (c.img ? ' mitbild' : '');
    d.dataset.id = c.id;
    const kopf = document.createElement('div'); kopf.className = 'zk-kopf';
    kopf.append(sternKnopf(c.id));
    const j = document.createElement('b'); j.textContent = c.year; kopf.append(j);
    const ts = teilSymbole(c, 18); if (ts) kopf.append(ts);
    d.append(kopf);
    const t=document.createElement('div');t.className='zk-text';
    if(c.img){const im=document.createElement('img');im.src=bildZuschnitt(c.img);im.alt=c.cap||'';im.loading='lazy';im.draggable=false;t.append(im);}
    t.append(document.createTextNode(c.text));d.append(t);
    const ab = document.createElement('div'); ab.className = 'zk-ab';
    ab.append(wahlAbzeichen(c.id), fotoAbzeichen(c.id)); d.append(ab);
    d.addEventListener('click', e => { if (!bewegt) oeffne(c.id); });
    d.hidden = true;
    L.karten.append(d); els.set(c.id, d);
  });

  // Einträge der Sammlungen (z. B. alle Schulleiter) als zusätzliche Karten, nur bei gewählter Sammlung
  function oeffne(id) { if (id.startsWith('X-')) location.href = 'sammlung.html#' + id.split('-')[1]; else openCard(id); }
  const EXTRA = {};
  const jahrVon = z => {
    let m = /(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(z); if (m) return +m[3] + (m[2] - 1) / 12 + m[1] / 366;
    m = /(1[5-9]\d\d|20\d\d)/.exec(z); if (m) return +m[1] + 0.3;
    m = /(\d{2})\.\s*J(ahrhundert|h)/.exec(z); if (m) return (m[1] - 1) * 100 + 50;
    return null;
  };
  const worte = t => new Set((t.toLowerCase().match(/[a-zäöüß]{6,}/g) || []));
  fetch('daten/sammlungen.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(d => {
    if (!d) return;
    d.sammlungen.forEach(sm => {
      const echte = CARDS.filter(c => (c.teile || []).includes(sm.key));
      const liste = (sm.personen || []).map(p => ({ zeit: p.zeit, titel: p.name, text: p.rolle || '' })).concat(sm.eintraege || []);
      EXTRA[sm.key] = [];
      liste.forEach((e, i) => {
        const x = jahrVon(e.zeit || ''); if (x == null) return;
        // Nur ausdrücklich verknüpfte Ereignisse sind dieselbe Karte.
        // Zeitliche Nähe und Wortähnlichkeit reichen nicht aus.
        if (e.karte && e.karte.some(id => echte.some(c => c.id === id))) return;
        const c = { id: 'X-' + sm.key + '-' + i, lane: 's', year: e.zeit, text: e.titel + (e.text ? ': ' + e.text : ''), x, lvl: 2, teile: [sm.key], sammel: true };
        EXTRA[sm.key].push(c);
        const zeitstrahlBild = e.bild || (sm.key === 'ehemalige' && e.titel === 'ein Geschenk für die Bibliothek' ? 'img/exponate/lipsius-titel-1637.svg' : '');
        const el = document.createElement('div'); el.className = 'zk s sammeleintrag' + (zeitstrahlBild ? ' mitbild' : ''); el.dataset.id = c.id;
        const kopf = document.createElement('div'); kopf.className = 'zk-kopf';
        const j = document.createElement('b'); j.textContent = c.year; kopf.append(j);
        const ts = teilSymbole(c, 18); if (ts) kopf.append(ts); el.append(kopf);
        const t = document.createElement('div'); t.className = 'zk-text'; t.textContent = c.text; el.append(t);
        if(zeitstrahlBild){const im=document.createElement('img');im.src=bildZuschnitt(zeitstrahlBild);im.alt=e.titel||'';im.loading='lazy';im.draggable=false;t.prepend(im);}
        el.title = 'Eintrag der Sammlung „' + sm.titel.replace(/\u00ad/g, '') + '“ – antippen öffnet die Sammlung';
        el.addEventListener('click', () => { if (!bewegt) oeffne(c.id); });
        el.hidden = true; L.karten.append(el); els.set(c.id, el);
      });
    });
    if (teil) zeichnen();
  });

  // Karten über einen längeren Zeitraum (z. B. „1923–1935“) bekommen einen Balken bis zum Enddatum
  const balken = new Map();
  function spanne(c) {
    const m = /(\d{4})\s*[–-]\s*(\d{4})/.exec(c.year || '');
    if (!m || +m[2] - +m[1] < 2) return null;
    return [+m[1], +m[2] + 1];
  }

  // ---------- Hilfsfunktionen ----------
  function $(id) { return document.getElementById(id); }
  const xOf = y => LABEL_W + (y - left) * ppy;
  const yOf = x => left + (x - LABEL_W) / ppy;
  const minPpy = () => (breite - LABEL_W) / (MAX_Y - MIN_Y);
  function klemmen() {
    ppy = Math.max(minPpy(), Math.min(MAX_PPY, ppy));
    const sicht = (breite - LABEL_W) / ppy;
    left = Math.max(MIN_Y, Math.min(MAX_Y - sicht, left));
  }
  function bereich(von, bis) { ppy = (breite - LABEL_W) / Math.max(1, bis - von); left = von; klemmen(); zeichnen(); }
  function zoomUm(px, faktor) { const y = yOf(px); ppy *= faktor; klemmen(); left = y - (px - LABEL_W) / ppy; klemmen(); zeichnen(); }
  let anim = null;
  function fahreZu(von, bis) {
    const a0 = left, b0 = left + (breite - LABEL_W) / ppy, t0 = performance.now(), D = 450;
    cancelAnimationFrame(anim);
    const schritt = now => {
      const t = Math.min(1, (now - t0) / D), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      bereich(a0 + (von - a0) * e, b0 + (bis - b0) * e);
      if (t < 1) anim = requestAnimationFrame(schritt);
    };
    anim = requestAnimationFrame(schritt);
  }

  // ---------- Zeichnen ----------
  let geplant = false;
  function zeichnen() { if (!geplant) { geplant = true; requestAnimationFrame(() => { geplant = false; layout(); }); } }

  function layout() {
    breite = za.clientWidth; hoehe = za.clientHeight; LABEL_W = breite < 700 ? 58 : 74; za.style.setProperty('--label-w', LABEL_W + 'px');
    klemmen();
    const rechts = left + (breite - LABEL_W) / ppy;
    // Zeilen auf die Spuren verteilen
    const R = Math.max(3, Math.floor((hoehe - AXIS_H - 3 * STRIP - 6) / ROW_H));
    const rs = R <= 3 ? 1 : Math.max(2, Math.round(R * 0.5)), rv = Math.max(1, Math.floor((R - rs) / 2)), rw = Math.max(1, R - rs - rv);
    const zeilen = { s: rs, v: rv, w: rw };
    let top = AXIS_H; const oben = {};
    SPUREN.forEach(s => { oben[s.k] = top; top += zeilen[s.k] * ROW_H + STRIP; });

    // Epochenbänder
    L.baender.textContent = '';
    ZA.epochen.forEach((e, i) => {
      const x1 = xOf(e.von), x2 = xOf(e.bis);
      if (x2 < LABEL_W || x1 > breite) return;
      const b = document.createElement('div'); b.className = 'za-band' + (i % 2 ? ' b2' : '');
      b.style.left = Math.max(LABEL_W, x1) + 'px'; b.style.width = Math.max(0, Math.min(breite, x2) - Math.max(LABEL_W, x1)) + 'px';
      const sichtbar = Math.min(breite, x2) - Math.max(LABEL_W, x1);
      if (sichtbar > 60) {
        const lab = document.createElement('div'); lab.className = 'za-band-t';
        lab.innerHTML = '<b></b> <span></span>'; lab.firstChild.textContent = e.k;
        if (sichtbar > 230) lab.lastChild.textContent = e.t;
        b.append(lab);
      }
      L.baender.append(b);
    });
    // blasse Spurfarben, unter den Karten
    SPUREN.forEach(sp => {
      const t = document.createElement('div'); t.className = 'za-spurfarbe ' + sp.k;
      t.style.top = oben[sp.k] + 'px'; t.style.height = (zeilen[sp.k] * ROW_H + STRIP) + 'px';
      L.baender.append(t);
    });
    // Zeitfenster
    let letzteFahne = -1e9;
    ZA.fenster.forEach(f => {
      const x = xOf(f.x); if (x < LABEL_W - 40 || x > breite + 40) return;
      const platz = x - letzteFahne > (ppy >= 5 ? 130 : 56); if (platz) letzteFahne = x;
      const w = Math.max(6, ppy * 1.0);
      const s = document.createElement('div'); s.className = 'za-fenster'; s.style.left = (x - w / 2) + 'px'; s.style.width = w + 'px';
      if (platz) { const t = document.createElement('div'); t.className = 'za-fenster-t'; t.textContent = (ppy >= 5 ? 'Zeitfenster ' : '') + f.j; s.append(t); }
      L.baender.append(s);
    });
    // Achse mit Jahreszahlen
    L.achse.textContent = '';
    const schritte = [1, 2, 5, 10, 20, 25, 50, 100];
    const step = schritte.find(s => s * ppy >= 64) || 100;
    for (let y = Math.ceil(left / step) * step; y <= rechts; y += step) {
      const t = document.createElement('div'); t.className = 'za-tick' + (y % (step * 5) === 0 ? ' gross' : '');
      t.style.left = xOf(y) + 'px'; t.textContent = y; L.achse.append(t);
    }
    // Spuren-Beschriftung und Trennlinien
    L.spuren.textContent = '';
    SPUREN.forEach(s => {
      const d = document.createElement('div'); d.className = 'za-spur ' + s.k;
      d.style.top = oben[s.k] + 'px'; d.style.height = (zeilen[s.k] * ROW_H + STRIP) + 'px';
      const h = zeilen[s.k] * ROW_H + STRIP, n = document.createElement('span');
      const sym = (typeof EBENEN_SYM !== 'undefined' ? EBENEN_SYM[s.k] : []);
      const box = document.createElement('div'); box.className = 'za-sym';
      sym.forEach(y => { const i = document.createElement('img'); i.src = 'img/ebenen/' + y.k + '.svg'; i.alt = y.t; i.title = y.t; box.append(i); });
      const maxH = Math.max(16, Math.floor((h - 14) / Math.max(1, sym.length)) - 8);
      box.querySelectorAll('img').forEach(i => { i.style.maxHeight = maxH + 'px'; i.style.width = 'auto'; i.style.maxWidth = 'calc(var(--label-w, 74px) - 28px)'; });
      const platz = h - 20, b = document.createElement('b');
      b.textContent = [s.name, s.mittel, s.kurz].find(t => t && t.length * 7.4 <= platz) || s.kurz;
      b.title = s.name; n.append(box, b); d.append(n); L.spuren.append(d);
    });

    // Karten platzieren
    const ids = nurMeine ? sterne : filter;
    const versteckt = { s: [], v: [], w: [] };
    const belegt = { s: [], v: [], w: [] };
    for (const k in belegt) for (let r = 0; r < zeilen[k]; r++) belegt[k].push([]);
    // Überblick ohne Detailkarten (lvl 3); mit Sammlung, Auswahl oder Sternchen alle passenden Karten, bei einer Sammlung auch ihre Einträge
    const quelle = teil ? CARDS.concat(EXTRA[teil] || []) : CARDS;
    const sortiert = quelle.filter(c => (!ids || ids.has(c.id)) && (teil ? (c.teile || []).includes(teil) : (ids || c.lvl < 3 || gewaehlt(c.id)))).slice().sort((a, b) => a.lvl - b.lvl || a.x - b.x);
    const gezeigt = new Set();
    for (const c of sortiert) {
      const x = xOf(c.x) - 14;
      const sp = spanne(c), bis = sp ? xOf(sp[1]) : 0;
      const ende = Math.max(x + CW, bis);
      if (ende < LABEL_W - 20 || x > breite + 20) continue;
      const reihen = belegt[c.lane];
      let r = reihen.findIndex(iv => iv.every(([a, b]) => ende + GAP <= a || x >= b + GAP));
      if (r < 0) { versteckt[c.lane].push(c); continue; }
      reihen[r].push([x, ende]);
      const d = els.get(c.id);
      const y = oben[c.lane] + r * ROW_H;
      d.style.transform = `translate(${Math.round(x)}px,${y}px)`;
      d.classList.toggle('sternkarte', sterne.has(c.id));
      gezeigt.add(c.id);
      if (sp) {
        // Zeitraum: Balken vom Anfangs- bis zum Enddatum direkt unter der Karte
        let b = balken.get(c.id);
        if (!b) { b = document.createElement('div'); b.className = 'zk-dauer ' + c.lane; b.title = c.year; L.karten.append(b); balken.set(c.id, b); }
        const a = xOf(sp[0]);
        b.style.transform = `translate(${Math.round(a)}px,${y + CH + 1}px)`;
        b.style.width = Math.max(6, Math.round(bis - a)) + 'px';
      }
    }
    els.forEach((d, id) => { d.hidden = !gezeigt.has(id); });
    balken.forEach((b, id) => { b.hidden = !gezeigt.has(id); });

    // Punkte für Karten, die keinen Platz haben; liegen Punkte zu dicht, werden sie zu einem Stapel mit Zahl
    L.marken.textContent = ''; blaseZu();
    SPUREN.forEach(s => {
      const liste = versteckt[s.k].map(c => ({ c, x: xOf(c.x) })).sort((a, b) => a.x - b.x);
      const gruppen = [];
      liste.forEach(e => { const g = gruppen[gruppen.length - 1]; if (g && e.x - g[g.length - 1].x < 14) g.push(e); else gruppen.push([e]); });
      gruppen.forEach(g => {
        const x = g.reduce((a, e) => a + e.x, 0) / g.length;
        if (x < LABEL_W + 6 || x > breite - 6) return;
        const karten = g.map(e => e.c);
        const m = document.createElement('button');
        const eine = karten.length === 1 ? karten[0] : null;
        m.className = 'za-punkt ' + s.k + (eine && eine.open ? ' offen' : '') + (karten.some(c => sterne.has(c.id)) ? ' stern' : '') + (eine ? '' : ' stapel');
        if (!eine) m.dataset.n = karten.length;
        m.style.left = (x - (eine ? 10 : 13)) + 'px';
        m.style.top = (oben[s.k] + zeilen[s.k] * ROW_H + (eine ? 2 : -1)) + 'px';
        m.setAttribute('aria-label', eine ? eine.year + ': ' + eine.text : karten.length + ' weitere Ereignisse');
        const schluessel = karten.map(c => c.id).join(',');
        m.onpointerenter = e => { if (e.pointerType === 'mouse') blaseAuf(karten, m); };
        m.onpointerleave = e => { if (e.pointerType === 'mouse') blaseSpaeterZu(); };
        m.onclick = () => {
          if (bewegt) return;
          if (eine && blase.dataset.id === schluessel) { blaseZu(); oeffne(eine.id); }
          else blaseAuf(karten, m);
        };
        L.marken.append(m);
      });
    });
    // aktive Epoche markieren
    const mitte = left + (breite - LABEL_W) / ppy / 2;
    const eng = (breite - LABEL_W) / ppy < 140;
    document.querySelectorAll('#chips .chip').forEach(ch => ch.classList.toggle('an', eng && mitte >= +ch.dataset.von && mitte < +ch.dataset.bis + (ch.dataset.bis === '2027' ? 20 : 0)));
    hashMerken();
  }

  // ---------- Blase für Punkte ----------
  const blase = document.createElement('div'); blase.id = 'za-blase'; blase.hidden = true; za.append(blase);
  let blaseT = null;
  function blaseAuf(karten, m) {
    clearTimeout(blaseT);
    blase.textContent = '';
    blase.dataset.id = karten.map(c => c.id).join(',');
    blase.className = karten[0].lane + (karten.length > 1 ? ' liste' : '');
    const kurz = (t, n) => t.length > n ? t.slice(0, n - 5).replace(/\s+\S*$/, '') + ' …' : t;
    karten.forEach(c => {
      const z = document.createElement('div'); z.className = 'zb-e'; z.dataset.id = c.id;
      const k = document.createElement('b'); k.textContent = c.year; z.append(k);
      const t = document.createElement('span'); t.textContent = kurz(c.text, karten.length > 1 ? 80 : 110); z.append(t);
      blase.append(z);
    });
    const h = document.createElement('i'); h.textContent = karten.length > 1 ? 'Ereignis antippen, um die Karte zu öffnen' : 'antippen öffnet die Karte'; blase.append(h);
    blase.hidden = false;
    const zr = za.getBoundingClientRect(), mr = m.getBoundingClientRect();
    const w = blase.offsetWidth, hgt = blase.offsetHeight;
    let x = mr.left - zr.left + mr.width / 2 - w / 2;
    x = Math.max(LABEL_W + 4, Math.min(breite - w - 6, x));
    let y = mr.top - zr.top - hgt - 8;
    if (y < 4) y = Math.min(mr.bottom - zr.top + 8, zr.height - hgt - 4);
    blase.style.left = x + 'px'; blase.style.top = Math.max(4, y) + 'px';
  }
  function blaseZu() { clearTimeout(blaseT); blase.hidden = true; blase.dataset.id = ''; }
  function blaseSpaeterZu() { clearTimeout(blaseT); blaseT = setTimeout(blaseZu, 250); }
  blase.addEventListener('pointerenter', () => clearTimeout(blaseT));
  blase.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') blaseSpaeterZu(); });
  blase.addEventListener('click', e => {
    if (bewegt) return;
    const z = e.target.closest('.zb-e'); const ids = blase.dataset.id.split(',');
    const id = z ? z.dataset.id : (ids.length === 1 ? ids[0] : '');
    if (id) { blaseZu(); oeffne(id); }
  });

  // ---------- Adresse merken (zum Teilen und Zurückkehren) ----------
  let hashT = null;
  function hashMerken() {
    clearTimeout(hashT);
    hashT = setTimeout(() => {
      const von = Math.round(left), bis = Math.round(left + (breite - LABEL_W) / ppy);
      const rest = location.hash.replace(/^#/, '').split('&').filter(p => p && !/^(von|bis|teil)=/.test(p));
      history.replaceState(null, '', '#' + ['von=' + von, 'bis=' + bis, ...(teil ? ['teil=' + teil] : []), ...rest].join('&'));
    }, 300);
  }
  function ausHash() {
    const h = location.hash, g = n => (h.match(new RegExp('[#&]' + n + '=([^&]*)')) || [])[1];
    const tg = g('teil'); teil = tg && TEILE_DEF[tg] ? tg : ''; teileKnoepfe();
    const z = g('zeige'), box = $('auswahl');
    if (z) {
      filter = new Set(decodeURIComponent(z).split(',').filter(id => byId[id]));
      const t = g('titel'); box.textContent = (t ? decodeURIComponent(t) + ': ' : 'Auswahl: ') + filter.size + (filter.size === 1 ? ' Karte ' : ' Karten ');
      const a = document.createElement('a'); a.href = '#'; a.textContent = 'alle Karten zeigen';
      a.onclick = e => { e.preventDefault(); filter = null; box.hidden = true; history.replaceState(null, '', location.pathname); zeichnen(); };
      box.append(a); box.hidden = false;
    } else { filter = null; box.hidden = true; }
    return [g('von'), g('bis')];
  }

  // ---------- Sammlungen (= Ausstellungsteile) als Filter ----------
  const tl = $('teileleiste');
  function teileKnoepfe() {
    if (!tl) return;
    tl.querySelectorAll('button').forEach(b => b.classList.toggle('an', b.dataset.teil === teil));
  }
  if (tl) {
    const lab = document.createElement('span'); lab.textContent = 'Sammlungen:'; tl.append(lab);
    TEILE_REIHE.forEach(k => {
      const b = document.createElement('button'); b.className = 'teilknopf'; b.dataset.teil = k;
      b.append(teilIcon(k, 22)); const n = document.createElement('span'); n.textContent = TEILE_DEF[k].name.split(':')[0]; b.append(n);
      b.title = TEILE_DEF[k].name + ' – nur diese Karten zeigen';
      b.onclick = () => { teil = teil === k ? '' : k; teileKnoepfe(); zeichnen(); };
      tl.append(b);
    });
  }

  // ---------- Bedienung ----------
  let bewegt = false;
  za.addEventListener('wheel', e => {
    e.preventDefault();
    const r = za.getBoundingClientRect(), px = e.clientX - r.left;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && !e.ctrlKey) { left += e.deltaX / ppy; klemmen(); zeichnen(); return; }
    const d = e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY;
    zoomUm(px, Math.exp(-d * (e.ctrlKey ? 0.012 : 0.0018)));
  }, { passive: false });

  const zeiger = new Map(); let start = null;
  za.addEventListener('pointerdown', e => {
    if (e.button !== undefined && e.button > 0) return;
    zeiger.set(e.pointerId, { x: e.clientX, y: e.clientY });
    bewegt = false;
    start = { left, ppy, pts: new Map([...zeiger].map(([k, v]) => [k, { ...v }])), sx: e.clientX, sy: e.clientY };
  });
  addEventListener('pointermove', e => {
    if (!zeiger.has(e.pointerId) || !start) return;
    zeiger.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const r = za.getBoundingClientRect();
    const p = [...zeiger.values()];
    if (p.length === 1) {
      const dx = e.clientX - start.sx;
      if (Math.abs(dx) > 6 || Math.abs(e.clientY - start.sy) > 6) bewegt = true;
      if (bewegt) { left = start.left - dx / ppy; klemmen(); zeichnen(); }
    } else if (p.length >= 2) {
      bewegt = true;
      const s = [...start.pts.values()];
      if (s.length < 2) { start = { left, ppy, pts: new Map([...zeiger].map(([k, v]) => [k, { ...v }])), sx: e.clientX, sy: e.clientY }; return; }
      const d0 = Math.hypot(s[0].x - s[1].x, s[0].y - s[1].y) || 1, d1 = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1;
      const m0 = (s[0].x + s[1].x) / 2 - r.left, m1 = (p[0].x + p[1].x) / 2 - r.left;
      const yAnker = start.left + (m0 - LABEL_W) / start.ppy;
      ppy = start.ppy * d1 / d0; klemmen();
      left = yAnker - (m1 - LABEL_W) / ppy; klemmen(); zeichnen();
    }
  });
  const ende = e => {
    zeiger.delete(e.pointerId);
    if (zeiger.size === 1) { const [k, v] = [...zeiger][0]; start = { left, ppy, pts: new Map([[k, { ...v }]]), sx: v.x, sy: v.y }; }
    if (!zeiger.size) { start = null; setTimeout(() => { bewegt = false; }, 0); }
  };
  addEventListener('pointerup', ende); addEventListener('pointercancel', ende);
  za.addEventListener('click', e => { if (bewegt) { e.stopPropagation(); e.preventDefault(); } }, true);
  za.addEventListener('keydown', e => {
    const mitte = breite / 2;
    if (e.key === '+' || e.key === '=') zoomUm(mitte, 1.5);
    else if (e.key === '-') zoomUm(mitte, 1 / 1.5);
    else if (e.key === 'ArrowRight') { left += 120 / ppy; klemmen(); zeichnen(); }
    else if (e.key === 'ArrowLeft') { left -= 120 / ppy; klemmen(); zeichnen(); }
  });
  $('z-plus').onclick = () => zoomUm(breite / 2, 1.8);
  $('z-minus').onclick = () => zoomUm(breite / 2, 1 / 1.8);
  $('z-alles').onclick = () => fahreZu(MIN_Y, MAX_Y);
  document.querySelectorAll('#chips .chip').forEach(ch => {
    ch.onclick = () => { const a = +ch.dataset.von, b = +ch.dataset.bis, rand = (b - a) < 15 ? 2 : 4; fahreZu(a - rand, b + rand); };
  });
  const nb = $('nurmeine');
  nb.onclick = () => { nurMeine = !nurMeine; nb.classList.toggle('an', nurMeine); nb.textContent = nurMeine ? 'alle Karten zeigen' : 'nur meine Sternchen zeigen'; zeichnen(); };
  $('senden').onclick = sendenOeffnen;
  window.nachSternen = zeichnen;
  // Karten, die jemand zur Vertiefung gewählt hat, bleiben auch im Überblick sichtbar
  function gewaehlt(id) { return !!(window.wahlVon && wahlVon(id).length); }
  let wahlStand = '';
  window.nachWahl = () => { const s = CARDS.filter(c => c.lvl >= 3 && gewaehlt(c.id)).map(c => c.id).join(','); if (s !== wahlStand) { wahlStand = s; zeichnen(); } };
  addEventListener('resize', zeichnen);
  addEventListener('hashchange', () => { const [v, b] = ausHash(); if (v && b) bereich(+v, +b); else zeichnen(); });

  // ---------- Start ----------
  breite = za.clientWidth; hoehe = za.clientHeight;
  const [von, bis] = ausHash();
  sterneZeigen();
  if (von && bis) bereich(+von, +bis); else bereich(MIN_Y, MAX_Y);
  // aus einer Sammlung kommend: eine einzelne Karte heranholen und öffnen
  if (filter && filter.size === 1) { const c = byId[[...filter][0]]; if (c) { bereich(Math.floor(c.x) - 15, Math.ceil(c.x) + 15); setTimeout(() => oeffne(c.id), 400); } }
})();
