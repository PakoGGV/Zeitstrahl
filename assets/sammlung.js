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
      chronologisch(s.personen).forEach(p => {
        const li = el('li');
        if (p.bild) { const im = el('img'); if (p.bildformat === 'gruppe') { li.classList.add('s-leiter-gruppe'); im.alt = galerieText({bild:p.bild,titel:'Gruppenaufnahme mit '+p.name,quelle:p.bildquelle}); } else { im.alt = p.name; } if (p.bildfallback) im.addEventListener('error', () => { if (im.getAttribute('src') === p.bildfallback) return; im.src = p.bildfallback; im.alt = p.name; li.classList.remove('s-leiter-gruppe'); const bq = li.querySelector('.s-bildquelle'); if (bq) bq.textContent = galerieText({bild:p.bildfallback,titel:p.name,quelle:p.bildfallbackquelle}); }); im.loading = 'lazy'; im.src = p.bild; galerieKlick(im,{bild:p.bild,titel:p.name,quelle:p.bildquelle}); li.append(im); }
        const t = el('div'); t.append(el('span', 's-zeit', p.zeit)); t.append(el('b', '', p.name));
        if (p.rolle) t.append(el('span', 's-rolle', p.rolle));
        if (p.beleg) t.append(el('span', 's-quelle', 'Beleg: ' + p.beleg));
        if (p.bild) { const legend = galerieText({bild:p.bild,titel:p.name,quelle:p.bildquelle}); if(legend) t.append(el('span','s-quelle s-bildquelle',legend)); }
        const weitere = galerieMiniaturen((p.weitereBilder || []).filter(b=>b.bild!==p.bild)); if(weitere.childElementCount)t.append(weitere);
        kartenDetails(t, p, s); li.append(t); tl.append(li);
      });
      m.append(tl);
    }
    // Einträge der Sammlung und Karten des Zeitstrahls: eine gemeinsame, chronologische Folge
    const karten = kartenVon(s);
    // Ein Eintrag mit „karte“ erzählt dieselbe Geschichte wie eine Zeitstrahlkarte: Dann steht nur der Eintrag da, mit Link zur Karte.
    const verbunden = new Set([...(s.eintraege || []), ...(s.personen || [])].flatMap(e => e.karte || []));
    const verwendeteMotive = new Set();
    const alle = eindeutigeEintraege(s.eintraege || []).map(e => ({ j: jahr(e.sortierdatum || e.zeit), n: eintrag(eintragMitEinmaligenBildern(e, verwendeteMotive), s) }))
      .concat([...new Map(karten.filter(c => !verbunden.has(c.id)).map(c => [c.id, c])).values()].map(c => ({ j: c.id === 'S-1811c' ? c.x : jahr(c.year), n: karteEintrag(c, s, verwendeteMotive) })));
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
  const MONATE = [/jan/, /feb/, /mär|maerz/, /apr|ostern|frühjahr|frühling/, /mai|pfingst/, /jun/, /jul|sommer/, /aug/, /sep/, /okt|herbst/, /nov/, /dez|advent|winter/];
  function jahr(z) {
    z = String(z || '').toLowerCase().trim();
    // Beginn einer Datumsfolge, auch 4.–6.9.1985, 9./10.11.1938 und 12.7.–17.8.1952.
    const y = z.match(/(?<!\d)(\d{4})(?!\d)/);
    if (y) {
      const prefix = z.slice(0, y.index);
      const full = prefix.match(/(\d{1,2})\.\s*(\d{1,2})\./);
      const shared = prefix.match(/(\d{1,2})\.\s*(?:[–\-\/]\s*)+\d{1,2}\.\s*(\d{1,2})\./);
      const d = shared && (!full || shared.index < full.index) ? shared : full;
      if (d && +d[1] >= 1 && +d[1] <= 31 && +d[2] >= 1 && +d[2] <= 12) return +y[1] + (+d[2]-1)/12 + (+d[1]-1)/372;
      const mo = MONATE.findIndex(x => x.test(prefix));
      return +y[1] + (mo >= 0 ? mo/12 + 0.015 : 0);
    }
    const c = z.match(/(\d{1,2})\.\s*(jahrhundert|jh)/);
    if (c) return (+c[1]-1)*100+50;
    return Infinity;
  }
  function chronologisch(arr) {
    return arr.map((e,i)=>({e,i,j:jahr(e.sortierdatum || e.zeit)})).sort((a,b)=>a.j-b.j||a.i-b.i).map(x=>x.e);
  }
  function eindeutigeEintraege(arr) {
    const seen=new Map();
    const norm=s=>String(s||'').toLowerCase().replace(/[\s„“"«»]+/g,' ').trim();
    for(const e of arr) {
      const key=norm(e.zeit)+'|'+norm(e.titel)+'|'+norm(e.text);
      if(!seen.has(key)) { seen.set(key,{...e,karte:[...(e.karte||[])],weitereBilder:[...(e.weitereBilder||[])]}); continue; }
      const a=seen.get(key);
      a.karte=[...new Set([...a.karte,...(e.karte||[])])];
      a.quelle=[...new Set([a.quelle,e.quelle].filter(Boolean))].join('; ');
      if(e.bild && !a.bild){a.bild=e.bild;a.bildquelle=e.bildquelle;}
      else if(e.bild && e.bild!==a.bild && !a.weitereBilder.some(b=>b.bild===e.bild))a.weitereBilder.push({bild:e.bild,quelle:e.bildquelle});
      for(const b of e.weitereBilder||[])if(b.bild!==a.bild&&!a.weitereBilder.some(x=>x.bild===b.bild))a.weitereBilder.push(b);
    }
    return [...seen.values()];
  }
  // Sammlungsbezogene Bildauswahl ohne Änderung der historischen Zeitstrahlkarten.
  function bilderDerKarte(c,s) {
    if(s && s.kartenBilder) return s.kartenBilder[c.id] || [];
    return galerieKartenbilder(c);
  }
  function kartenDetails(box,e,s) {
    const ids=[...new Set(e.karte||[])];
    if(!ids.length||typeof CARDS==='undefined')return;
    const cs=ids.map(id=>CARDS.find(c=>c.id===id)).filter(Boolean);
    if(!cs.length)return;
    const detail=el('details','s-kontext-karte');
    detail.append(el('summary','','Vertiefung und Zeitstrahl'));
    const vorhandeneBilder=new Set([e.bild,...(e.weitereBilder||[]).map(b=>b.bild)]);
    for(const c of cs) {
      const block=el('div','s-verknuepft');
      if(c.text && c.text!==e.text)block.append(el('p','',c.year+': '+c.text));
      // Kartenlinks sind Verweise, keine pauschale Bildzuordnung.
      // Zusätzliche Bilder werden nur über weitereBilder am Ereignis redaktionell zugeordnet.
      block.append(zeitachsenLink(c.id,s));detail.append(block);
    }
    box.append(detail);
  }
  // Identische Fotos und Bearbeitungsvarianten nicht mehrfach in derselben Sammlung zeigen.
  const motivAliasse = {
    'schulbank-holz-freigestellt.svg':'schulbank-holz-original.svg',
    'schulpult-stahlrohr-freigestellt.svg':'schulpult-stahlrohr-original.svg',
    'schulfahne-vorderseite.svg':'fahne1905.jpg',
    'schulfahne-rueckseite-ausschnitt.svg':'schulfahne-rueckseite.svg',
    'apple-iie-freigestellt.svg':'apple-iie.jpg',
    'siemens-projektor-ausschnitt.svg':'projektor-siemens.jpg',
    'glocke-freigestellt.svg':'glocke1863.jpg',
    'georg-wandbild-ausschnitt.svg':'wandbild-georg-2026.jpg'
  };
  function motivSchluessel(bild) {
    const u = new URL(bild, document.baseURI);
    if(u.origin !== location.origin) return u.origin + u.pathname;
    const name = u.pathname.split('/').pop();
    return motivAliasse[name] || name;
  }
  function einmaligeBilder(bilder, benutzt) {
    return bilder.filter(b => {
      if(!b || !b.bild) return false;
      const key = motivSchluessel(b.bild);
      if(benutzt.has(key)) return false;
      benutzt.add(key); return true;
    });
  }
  function eintragMitEinmaligenBildern(e, benutzt) {
    const bilder = einmaligeBilder([...(e.bild?[{bild:e.bild,quelle:e.bildquelle}]:[]),...(e.weitereBilder||[])], benutzt);
    const erstes = bilder[0];
    return {...e,bild:erstes?.bild||'',bildquelle:erstes?[erstes.titel,erstes.quelle].filter(Boolean).join(' – '):'',weitereBilder:bilder.slice(1)};
  }
  function karteEintrag(c, s, benutzt) {
    const bilder=einmaligeBilder(bilderDerKarte(c,s),benutzt),erstes=bilder[0];
    const k = eintrag({ bild: erstes?.bild || '', bildquelle: erstes?[erstes.titel,erstes.quelle].filter(Boolean).join(' – '):'', weitereBilder: bilder.slice(1), titel: '', zeit: c.year, text: c.text, quelle: '' },s);
    if(s.key==='haus')k.classList.add('s-gebaeude');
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
    const meine = chronologisch(erinnerungen.filter(e => e.sammlung === key));
    $('s-eh').hidden = !meine.length;
    meine.forEach(e => {
      const k = eintrag({ bild: e.bilder[0] ? fotoBild(e.bilder[0].id) : '', titel: e.titel, zeit: e.zeit, text: e.text, quelle: '' });
      const c = k.querySelector('figcaption'); c.lastChild.remove(); const tx = c.querySelector('.s-text'); if (tx) tx.style.whiteSpace = 'pre-line';
      const mini=galerieMiniaturen(e.bilder.slice(1).map(b=>({bild:fotoBild(b.id,600),gross:fotoBild(b.id,2000),titel:b.was}))); if(mini.childElementCount)c.insertBefore(mini,tx||null);
      e.bilder.forEach(b => { if (b.was) c.append(el('span', 's-quelle', 'Foto: ' + b.was)); });
      c.append(el('span', 's-von', 'erinnert von ' + (e.von || 'anonym')));
      box.append(k);
    });
  }
  function eintrag(e, s) {
    const k=el('figure','s-karte');
    if(s?.key==='haus')k.classList.add('s-gebaeude');
    if(s?.key)k.dataset.sammlung=s.key;
    const c=el('figcaption');
    c.append(el('span','s-zeit',e.zeit));c.append(el('b','',e.titel));
    const text=el('span','s-text',e.text||'');if(e.text)c.append(text);
    const mini=galerieMiniaturen((e.weitereBilder||[]).filter(b=>b.bild!==e.bild));
    if(mini.childElementCount)c.append(mini);
    const nurBildquelle=e.bild&&e.quelle&&e.quelle===e.bildquelle;
    c.append(el('span','s-quelle',nurBildquelle?'':(e.quelle?'Quelle: '+e.quelle:'')));
    if(s)kartenDetails(c,e,s);
    k.append(c);
    if(e.bild){
      const box=el('div','s-bildblock'),im=el('img','s-leitbild');
      const b={bild:e.bild,titel:e.titel,quelle:e.bildquelle};
      im.alt=galerieText(b);im.loading='lazy';im.src=bildZuschnitt(e.bild);
      galerieKlick(im,b);box.append(im);
      const legend=galerieText(b);if(legend)box.append(el('span','s-quelle s-bildquelle',legend));
      k.prepend(box);
      bildFormat(im,(schmal,r)=>{
        // Erst nach Laden des tatsächlichen Motivs entscheiden. Schmale Bilder
        // liegen im selben Fließtextcontainer; breite Bilder über der Karte.
        box.classList.toggle('bild-schmal',schmal);
        box.style.setProperty('--bild-ratio',r);
        if(schmal&&e.text)c.insertBefore(box,text);else if(schmal)c.insertBefore(box,c.children[2]||null);else k.prepend(box);
      });
    }
    return k;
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
