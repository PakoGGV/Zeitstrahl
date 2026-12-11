// Sammlungen (zugleich die Ausstellungsteile): Einträge, Karten des Zeitstrahls mit demselben Symbol, Erinnerungen, Fotos
// Einträge aus daten/sammlungen.json; freigegebene Erinnerungen und ältere Fotos über das Google-Skript.
// Neue Beiträge laufen über erinnern.html und erscheinen erst nach Freigabe durch die Redaktion.
(async function () {
  const $ = id => document.getElementById(id);
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const json = u => fetch(u, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null);
  const daten = await json('daten/sammlungen.json');
  let fotos = [], erinnerungen = [];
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
    if (s.untertitel) kopf.append(el('p', 's-unter', s.untertitel));
    kopf.append(el('p', '', s.einleitung)); m.append(kopf);

    if (s.personen) {
      const tl = el('ol', 's-leiter');
      s.personen.forEach(p => {
        const li = el('li');
        if (p.bild) { const im = el('img'); if (p.bildformat === 'gruppe') { li.classList.add('s-leiter-gruppe'); im.alt = p.name + ' mit der Schülervertretung'; } else { im.alt = p.name; } if (p.bildfallback) im.addEventListener('error', () => { if (im.getAttribute('src') === p.bildfallback) return; im.src = p.bildfallback; im.alt = p.name; li.classList.remove('s-leiter-gruppe'); const bq = li.querySelector('.s-bildquelle'); if (bq) bq.textContent = 'Bild: ' + (p.bildfallbackquelle || 'Gymnasium Georgianum'); }); im.loading = 'lazy'; im.src = p.bild; li.append(im); }
        const t = el('div'); t.append(el('span', 's-zeit', p.zeit)); t.append(el('b', '', p.name));
        if (p.rolle) t.append(el('span', 's-rolle', p.rolle));
        if (p.beleg) t.append(el('span', 's-quelle', 'Beleg: ' + p.beleg));
        if (p.bildquelle) t.append(el('span', 's-quelle s-bildquelle', 'Bild: ' + p.bildquelle));
        (p.weitereBilder || []).forEach(b => { const a=el('a','s-quelle',b.titel || 'Weiteres Bild'); a.href=b.bild; a.target='_blank'; a.rel='noopener'; t.append(a); if(b.quelle) t.append(el('span','s-quelle','Bild: '+b.quelle)); });
        li.append(t); tl.append(li);
      });
      m.append(tl);
    }
    // Einträge der Sammlung und Karten des Zeitstrahls: eine gemeinsame, chronologische Folge
    const karten = kartenVon(s);
    // Ein Eintrag mit „karte“ erzählt dieselbe Geschichte wie eine Zeitstrahlkarte: Dann steht nur der Eintrag da, mit Link zur Karte.
    const verbunden = new Set((s.eintraege || []).flatMap(e => e.karte || []));
    const alle = (s.eintraege || []).map(e => ({ j: jahr(e.zeit), n: eintrag(e, s) }))
      .concat(karten.filter(c => !verbunden.has(c.id)).map(c => ({ j: c.x, n: karteEintrag(c, s) })));
    if (alle.length) {
      const g = el('div', 's-raster');
      alle.map((a, i) => (a.i = i, a)).sort((a, b) => a.j - b.j || a.i - b.i).forEach(a => g.append(a.n));
      m.append(g);
    }
    if (karten.length) {
      const z = el('a', 'btn hell s-zs-alle', 'alle ' + karten.length + ' Karten dieser Sammlung auf der Zeitachse zeigen'); z.href = 'zeitachse.html#teil=' + s.key; m.append(z);
    }
    const eh = el('h2', 's-h2', 'Erinnerungen'); eh.id = 's-eh'; m.append(eh);
    const er = el('div', 's-raster'); er.id = 's-erinnerungen'; m.append(er); erinnerungenZeigen(s.key);
    const fh = el('h2', 's-h2', 'Fotos aus der Sammlung'); fh.id = 's-fh'; m.append(fh);
    const fl = el('div', 's-raster'); fl.id = 's-fotos'; m.append(fl); fotosZeigen(s.key);
    m.append(einladung(s));
  }
  // Karten des Zeitstrahls mit dem Symbol dieser Sammlung
  const kartenVon = s => (typeof CARDS !== 'undefined' ? CARDS : []).filter(c => (c.teile || []).includes(s.key));
  // Jahreszahl zum Sortieren aus Angaben wie „7.2.2025“, „Oktober 1982“, „um 1900“, „18. Jahrhundert“
  const MONATE = [/\bjan/, /\bfeb/, /\bmär/, /\bapr|\bostern|\bfrühjahr|\bfrühling/, /\bmai\b|\bpfingst/, /\bjun/, /\bjul|\bsommer/, /\baug/, /\bsep/, /\bokt|\bherbst/, /\bnov/, /\bdez|\badvent|\bwinter/];
  function jahr(z) {
    z = String(z || '').toLowerCase();
    let m = z.match(/(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})/); if (m) return +m[3] + (m[2] - 1) / 12 + (m[1] - 1) / 365;
    m = z.match(/(\d{1,2})\.\s*(\d{1,2})\.?\s*[–-]\s*\d{1,2}\.\s*\d{1,2}\.\s*(\d{4})/); if (m) return +m[3] + (m[2] - 1) / 12 + (m[1] - 1) / 365;
    m = z.match(/(\d{4})/);
    if (m) { const mo = MONATE.findIndex(x => x.test(z.slice(0, z.indexOf(m[1]) + 4))); return +m[1] + (mo >= 0 ? mo / 12 + 0.01 : 0.3); }
    m = z.match(/(\d{1,2})\.\s*(jahrhundert|jh)/); if (m) return (m[1] - 1) * 100 + 50;
    return 9999;
  }
  function karteEintrag(c, s) {
    const k = eintrag({ bild: c.img || '', bildquelle: c.cap || '', weitereBilder: (c.imgs || []).filter(u => u !== c.img).map(u => ({bild:u})), titel: '', zeit: c.year, text: c.text, quelle: '' });
    const fc = k.querySelector('figcaption'); fc.lastChild.remove(); const b = fc.querySelector('b'); if (b && !b.textContent) b.remove();
    fc.append(zeitachsenLink(c.id, s)); return k;
  }
  function zeitachsenLink(id, s) {
    const a = el('a', 's-zs-link', 'auf der Zeitachse zeigen');
    a.href = 'zeitachse.html#zeige=' + encodeURIComponent(id) + '&titel=' + encodeURIComponent(s.titel.replace(/­/g, ''));
    return a;
  }
  function einladung(s) {
    const b = el('div', 's-erinnern');
    b.append(el('h2', 's-h2', 'Haben Sie etwas dazu?'));
    b.append(el('p', '', 'Erzählen Sie uns Ihre Geschichte oder schicken Sie ein Foto. Die Redaktion liest jede Einsendung und schaltet sie nach der Bearbeitung frei.'));
    const a = el('a', 'btn gross', 'Erinnerung oder Foto einsenden'); a.href = 'erinnern.html?sammlung=' + encodeURIComponent(s.key);
    b.append(a); return b;
  }
  function erinnerungenZeigen(key) {
    const box = $('s-erinnerungen'); if (!box) return; box.textContent = '';
    const meine = erinnerungen.filter(e => e.sammlung === key);
    $('s-eh').hidden = !meine.length;
    meine.forEach(e => {
      const k = eintrag({ bild: e.bilder[0] ? fotoBild(e.bilder[0].id) : '', titel: e.titel, zeit: e.zeit, text: e.text, quelle: '' });
      const c = k.querySelector('figcaption'); c.lastChild.remove(); const tx = c.querySelector('.s-text'); if (tx) tx.style.whiteSpace = 'pre-line';
      e.bilder.slice(1).forEach(b => { const im = el('img'); im.src = fotoBild(b.id, 600); im.alt = b.was; im.loading = 'lazy'; c.append(im); });
      e.bilder.forEach(b => { if (b.was) c.append(el('span', 's-quelle', 'Foto: ' + b.was)); });
      c.append(el('span', 's-von', 'erinnert von ' + (e.von || 'anonym')));
      box.append(k);
    });
  }
  function eintrag(e, s) {
    const k = el('figure', 's-karte');
    if (e.bild) { const im = el('img'); im.src = e.bild; im.alt = e.titel; im.loading = 'lazy'; k.append(im); }
    if (e.bild && e.bildquelle) k.append(el('span', 's-quelle', 'Bild: ' + e.bildquelle));
    (e.weitereBilder || []).forEach(b => { const im = el('img'); im.src = b.bild; im.alt = b.titel || e.titel; im.loading = 'lazy'; k.append(im); if (b.titel || b.quelle) k.append(el('span', 's-quelle', [b.titel, b.quelle].filter(Boolean).join(' – '))); });
    const c = el('figcaption');
    c.append(el('span', 's-zeit', e.zeit)); c.append(el('b', '', e.titel));
    if (e.text) c.append(el('span', 's-text', e.text));
    c.append(el('span', 's-quelle', 'Quelle: ' + (e.quelle || '–')));
    if (s && e.karte && e.karte.length && typeof CARDS !== 'undefined' && CARDS.some(x => x.id === e.karte[0])) c.append(zeitachsenLink(e.karte[0], s));
    k.append(c); return k;
  }
  function fotosZeigen(key) {
    const fl = $('s-fotos'); if (!fl) return; fl.textContent = '';
    const meine = fotos.filter(f => f.karte === 'X-' + key);
    $('s-fh').hidden = !meine.length;
    if (!meine.length) return;
    meine.forEach(f => fl.append(eintrag({ bild: fotoBild(f.id), titel: f.was, zeit: 'Foto von ' + f.name, quelle: f.wo })));
  }
  addEventListener('hashchange', () => { zeichnen(); scrollTo(0, 0); });
  zeichnen();
  if (SKRIPT_URL) {
    const [d, e] = await Promise.all([json(SKRIPT_URL), json(SKRIPT_URL + '?art=erinnerungen')]);
    if (d && d.ok && d.fotos) { fotos = d.fotos; fotosZeigen(aktiv()); }
    if (e && e.ok && e.erinnerungen) { erinnerungen = e.erinnerungen; erinnerungenZeigen(aktiv()); }
  }
})();
