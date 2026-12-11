// Symbole nach der Bildsprache der Präsentation „350 Jahre Georgianum“.
// Die Zuordnung der Karten steht in ausstellungsteile.txt (wird von build.py eingelesen).
// Sammlungen = Ausstellungsteile: ein Schlüssel, ein Symbol – auf der Sammlungsseite, der Startseite,
// der Zeitachse und der großen Wand. Die Reihenfolge entspricht daten/sammlungen.json.
const TEILE_DEF = {
  schulleiter: { name: 'die Schulleiter', svg: '<circle cx="24" cy="15" r="8" fill="#2c5f8e"/><path d="M8 42c2-10 8-15 16-15s14 5 16 15z" fill="#2c5f8e"/><path d="M14 9l10-5 10 5-10 4z" fill="#1d2433"/>' },
  fenster: { name: 'Zeitfenster', svg: '<rect x="6" y="6" width="36" height="36" rx="3" fill="none" stroke="#1C2433" stroke-width="5"/><path d="M24 6v36M6 24h36" stroke="#1C2433" stroke-width="5"/>' },
  haus: { name: 'Gebäude und Umzüge', svg: '<path d="M4 24L24 6l20 18v18H4z" fill="#2F5D8C"/><rect x="20" y="30" width="8" height="12" fill="#F5F0E6"/>' },
  unterricht: { name: 'Blick in den Unterricht', svg: '<rect x="5" y="6" width="38" height="26" rx="2" fill="#24423A" stroke="#7A5A3A" stroke-width="3"/><path d="M11 14h14M11 20h20" stroke="#F5F0E6" stroke-width="2.5"/><path d="M14 32l-4 12M34 32l4 12" stroke="#7A5A3A" stroke-width="3"/>' },
  vitrine: { name: 'Vitrinen', svg: '<rect x="8" y="6" width="32" height="24" fill="#DCE5EF" stroke="#1C2433" stroke-width="3"/><path d="M14 12l6 6" stroke="#FFFDF8" stroke-width="3"/><rect x="5" y="30" width="38" height="6" fill="#1C2433"/><path d="M10 36v8M38 36v8" stroke="#1C2433" stroke-width="3"/>' },
  georg: { name: 'Namenspatron Georg', svg: '<path d="M10 4v40" stroke="#1C2433" stroke-width="4"/><path d="M12 6h28l-6 9 6 9H12z" fill="#B35F1A"/><path d="M24 9v12M19 15h10" stroke="#FFFDF8" stroke-width="3"/>' },
  feiern: { name: 'Georgianum feiert', svg: '<path d="M10 6v38" stroke="#1d2433" stroke-width="3"/><path d="M11 8h26l-6 8 6 8H11z" fill="#e8964f"/><circle cx="36" cy="36" r="3" fill="#2c5f8e"/><circle cx="28" cy="41" r="2" fill="#2f7d32"/><circle cx="41" cy="29" r="2" fill="#c8102e"/>' },
  sport: { name: 'Sport am Georgianum', svg: '<circle cx="24" cy="24" r="17" fill="#fff" stroke="#1d2433" stroke-width="3"/><path d="M24 14l8 6-3 9h-10l-3-9z" fill="#1d2433"/><path d="M24 7v7M32 20l8-3M29 29l5 7M19 29l-5 7M16 20l-8-3" stroke="#1d2433" stroke-width="2.5"/>' },
  kultur: { name: 'Kultur am Georgianum', svg: '<path d="M6 10h20v12c0 7-4 12-10 12S6 29 6 22z" fill="#e8964f"/><circle cx="12" cy="18" r="2" fill="#1d2433"/><circle cx="20" cy="18" r="2" fill="#1d2433"/><path d="M11 25q5 5 10 0" stroke="#1d2433" stroke-width="2" fill="none"/><path d="M22 16h20v12c0 7-4 12-10 12s-10-5-10-12z" fill="#2c5f8e"/><circle cx="28" cy="24" r="2" fill="#fff"/><circle cx="36" cy="24" r="2" fill="#fff"/><path d="M27 34q5-5 10 0" stroke="#fff" stroke-width="2" fill="none"/>' },
  spuren: { name: 'Schmierereien und Spuren', svg: '<path d="M8 40l4-12L32 8l8 8-20 20z" fill="#6B5B95"/><path d="M8 40l4-12 8 8z" fill="#E9A66B"/>' },
  toiletten: { name: 'Toiletten', svg: '<rect x="12" y="4" width="16" height="14" rx="2" fill="#6B5B95"/><path d="M6 21h36c0 9-7 14-13 15v8H17v-8C11 35 6 30 6 21z" fill="#6B5B95"/>' },
  grenze: { name: 'Grenzgeschichten', svg: '<rect x="4" y="12" width="6" height="32" fill="#1C2433"/><rect x="8" y="16" width="10" height="9" fill="#D97A2B"/><rect x="18" y="16" width="10" height="9" fill="#FFFDF8" stroke="#D97A2B" stroke-width="1.5"/><rect x="28" y="16" width="10" height="9" fill="#D97A2B"/><rect x="38" y="16" width="8" height="9" fill="#FFFDF8" stroke="#D97A2B" stroke-width="1.5"/>' },
  sv: { name: 'Schülervertretung', svg: '<path d="M4 8h26v16H14l-7 6v-6H4z" fill="#2c5f8e"/><path d="M18 22h26v16h-3v6l-7-6H18z" fill="#e8964f"/><path d="M10 14h14M10 18h10" stroke="#fff" stroke-width="2"/>' },
  ehemalige: { name: 'Ehemalige', svg: '<circle cx="16" cy="15" r="7" fill="#2c5f8e"/><path d="M3 40c1-9 6-14 13-14s12 5 13 14z" fill="#2c5f8e"/><circle cx="33" cy="17" r="6" fill="#e8964f"/><path d="M22 40c1-8 5-12 11-12s10 4 11 12z" fill="#e8964f"/><path d="M9 8l7-4 7 4-7 3z" fill="#1d2433"/>' },
};
const TEILE_REIHE = ["schulleiter","grenze","haus","unterricht","vitrine","georg","feiern","sport","kultur","spuren","sv","ehemalige","fenster","toiletten"];

function teilIcon(k, gr) {
  const d = TEILE_DEF[k]; if (!d) return null;
  const s = document.createElement('span'); s.className = 'teil-ic'; s.title = d.name;
  s.innerHTML = `<svg viewBox="0 0 48 48" width="${gr || 20}" height="${gr || 20}" aria-label="${d.name}" role="img">${d.svg}</svg>`;
  return s;
}
function teilSymbole(c, gr) {
  if (!c || !c.teile || !c.teile.length) return null;
  const w = document.createElement('span'); w.className = 'teile';
  c.teile.forEach(k => { const i = teilIcon(k, gr); if (i) w.append(i); });
  return w;
}
function teilNamen(c) { return (c && c.teile || []).map(k => TEILE_DEF[k] && TEILE_DEF[k].name).filter(Boolean); }
const sammlungIcon = teilIcon;
document.addEventListener('DOMContentLoaded', () => document.querySelectorAll('.sammel-ic[data-k]').forEach(s => { const i = sammlungIcon(s.dataset.k, s.classList.contains('klein') ? 24 : 44); if (i) s.append(i); }));

/* Ein Leitbild pro Ereignis, weitere Bilder als anklickbare Miniaturen. */
function galerieEindeutig(bs) {
  const seen=new Set();
  return bs.filter(b=>{if(!b||!b.bild)return false;const k=new URL(b.bild,document.baseURI).href;if(seen.has(k))return false;seen.add(k);return true;});
}
// Öffentliche Bildlegenden: Motiv, Datierung und ggf. Fotograf. Vollbelege bleiben in den Redaktionsdaten.
const BILDLEGENDEN = {
  "pennekamp.jpg": "Heinrich Pennekamp (Stadtarchiv Vreden)",
  "1947-kollegium.jpg": "Kollegium 1947; Einzelpositionen nicht sicher identifiziert",
  "heribert-goy-portraet.jpg": "Heribert Goy (1907–1966)",
  "maessen.jpg": "Hermann Maessen (1917–2004)",
  "maessen-amtseinfuehrung-1957-ehrengaeste.jpg": "Ehrengäste bei Maessens Amtseinführung, 1957",
  "maessen-amtseinfuehrung-1957-festhalle.jpg": "Festhalle bei Maessens Amtseinführung, 1957",
  "niehues-portraet-1989.jpg": "Adelheid Niehues (Aufnahme undatiert)",
  "terhalle.jpg": "Hermann Terhalle am Schreibtisch",
  "terhalle-amtseinfuehrung-1982.jpg": "Amtseinführung, 29.1.1982 (Foto: Heisterborg)",
  "telgmann.jpg": "Bernd Telgmann bei seiner Verabschiedung 2017",
  "telgmann-portraet.jpg": "Bernd Telgmann",
  "telgmann-zeugnisuebergabe.jpg": "Bernd Telgmann bei einer Zeugnisübergabe",
  "klomfass.jpg": "Jürgen Klomfaß",
  "kottemoelle.jpg": "Andreas Kottemölle, 2025",
  "hj-heim1946.jpg": "Schulgebäude 1946–1952",
  "hjheim-stadion.jpg": "HJ-Heim am Widukindstadion (Foto: Walterbusch)",
  "1982-schulanbau-rohbau.jpg": "Bauarbeiten am Erweiterungstrakt, 1982",
  "hausmeister-nienhaus-1995.jpg": "Otger Nienhaus, um 1995",
  "uwe-huenker-gasse-2026.jpg": "Uwe-Hünker-Gasse, Dezember 2026 (Foto: Nils Pakeiser)",
  "hausmeister-huenker.jpg": "Uwe Hünker in der Hausmeisterloge",
  "hausmeister-huenker-heister-2023.jpg": "Uwe Hünker und Ulrich Heister, Oktober 2023",
  "hausmeister-verwohld-2025.jpg": "Leon Verwohld, Mai 2025",
  "1982-zwillbrocker-strasse.jpg": "Zwillbrocker Straße, 1982",
  "1995-schulgebaeude.jpg": "Schulgebäude 1995",
  "kirchturmblick1971.jpg": "Blick vom Kirchturm auf das Georgianum, 1971",
  "gymnasium1977-sportplatz.jpg": "Georgianum vom Sportplatz aus, 1977",
  "undatiert-innenhof-brunnen.jpg": "Brunnen im offenen Innenhof (undatiert)",
  "1969-schulanbau.jpg": "Schulanbau 1969",
  "eingang-2026.jpg": "Haupteingang, Dezember 2026",
  "1825-08-31-praemienverzeichnis-titelblatt.jpg": "Prämienverzeichnis, 31.8.1825",
  "jahresbericht1870-festschrift1977.jpg": "Jahresbericht 1870/71: Unterrichtsverteilung",
  "jahresbericht1870.jpg": "Jahresbericht 1870/71",
  "tellarbeit1936.jpg": "Prüfungsaufsatz über Wilhelm Tell, 13.3.1936",
  "pruefungsaufsatz1937-a.jpg": "Prüfungsaufsatz, 8.3.1937",
  "pruefungsaufsatz1937-b.jpg": "Gutachten zum Prüfungsaufsatz, 9.3.1937",
  "georg-wandbild1962.jpg": "Georgsgemälde im ursprünglichen Foyer, 1962",
  "1965-09-08-vollgymnasium-blank.jpg": "Theo Blank und Bernhard Rosing, 8.9.1965 (Foto: Karl Zeller)",
  "1968-erstes-abitur.jpg": "Erster Abiturjahrgang 1968 (Foto: Käthe Maessen)",
  "1968-abitur-kutschfahrt.jpg": "Kutschfahrt der Abiturienten 1968 (Foto: Käthe Maessen)",
  "festakt2002.jpg": "Übergabe der Jubiläumsschrift, 6.7.2002 (Foto: Wissing)",
  "1966-fussball-pokal-vredener-schulen.jpg": "Fußballmannschaft, Pokalgewinn 1966",
  "1969-bundesjugendspiele-lauf.jpg": "Bundesjugendspiele 1969 (Foto: Karl Zeller)",
  "1973-bundesjugendspiele-fussball.jpg": "Fußball: Lehrer gegen Schüler, 1973",
  "sport-1983-12-15-handball-urkunde.jpg": "Handball-Kreismeisterschaft, 15.12.1983",
  "sport-1993-handball-mannschaft.jpg": "NRW-Meister im Hallenhandball 1993",
  "turnhalle-einweihung.jpg": "Einweihung der Turnhalle (undatiert)",
  "turnhalle-turnvorfuehrung.jpg": "Turnvorführung bei der Einweihung",
  "fussball-schulmannschaft.jpg": "Fußballmannschaft der Mittelstufe (undatiert)",
  "sport-1985-sportabzeichen.jpg": "Urkunde: Sportabzeichen 1985",
  "sport-1996-sportabzeichen.jpg": "Sportabzeichen 1996: 1. Platz, Sekundarstufe II",
  "sport-1992-93-handball-ehrenpreis.jpg": "Handball: Landesteilmeisterschaft 1992/93",
  "sport-1989-91-handball-wanderpreis.jpg": "Handball-Wanderpreis 1989/90 und 1990/91",
  "wandbild-georg-2026.jpg": "Georgsgemälde von Theo Linnemann, Foto 2026",
  "internationale-klasse-2020.jpg": "Internationale Klasse 2020",
  "heimatfest1921.jpg": "Heimatfest 1921 (Foto: A. Kleyboldt)",
  "vreden-vor-1811.jpg": "Historische Ansicht Vredens vor 1811 (Zeichnung)",
  "1822-progymnasium-kirchplatz.jpg": "Altes Progymnasium am Kirchplatz",
  "schadensplan1945.jpg": "Schadensplan der Vredener Innenstadt, 1945",
  "luftbild1960.jpg": "Luftbild um 1960",
  "progymnasium1961.jpg": "Schulgebäude 1961",
  "luftbild1977.jpg": "Luftbild 1977",
  "foyer2005.jpg": "Foyer um 2005",
  "2005-computerraum-r222.jpg": "Computerraum R222, 2005",
  "2005-schuelerlernzentrum.jpg": "Schülerlernzentrum, 2005",
  "2005-intranet-verkabelung.jpg": "Intranet-Verkabelung, 2005",
  "atrium2015.jpg": "Überdachter Innenhof, 2015",
  "atrium-2026.jpg": "Innenhof im Dezember 2026",
  "fahne1905.jpg": "Schulfahne von 1905",
  "martialis1769.jpg": "Theaterzettel „Martialis“, 25./26.9.1769",
  "logo-jubilaeum1977.jpg": "Jubiläumszeichen 1977",
  "amtsblatt1820.jpg": "Amtsblatt der Regierung Münster, 6.12.1820",
  "1826-27-stundenverteilung.jpg": "Unterrichtsverteilung 1826/27",
  "matthisson-kritzeleien.jpg": "Zeichnungen im Gedichtband von 1831",
  "glocke1863.jpg": "Schulglocke von 1863",
  "klassenfoto1898.jpg": "Rektoratschule 1898/99",
  "zeugnis-mogendorff1936.jpg": "Abgangszeugnis, 26.3.1936",
  "einsegnung1958.jpg": "Weihbischof Tenhumberg im Goldenen Buch, 22.10.1958",
  "einsegnung1958-gaeste.jpg": "Gäste bei der Einsegnung, 22.10.1958",
  "zeller-chronik.jpg": "Fotochronik von Karl Zeller, Band I",
  "1972-10-aula-einweihung.jpg": "Einweihung der Aula, Oktober 1972 (Foto: Karl Zeller)",
  "1977-08-kollegium.jpg": "Kollegium im August 1977 (Foto: Anton Esseling)",
  "kollegium1982.jpg": "Kollegium im September 1982",
  "kollegium1992.jpg": "Kollegium im September 1992",
  "apple-iie.jpg": "Schulcomputer Apple IIe",
  "terhalle1995-doku.jpg": "Schuldokumentation 1993–1995",
  "disputation1767.jpg": "Disputationsschrift, 14.9.1767",
  "schulbank.jpg": "Historische Schulbank",
  "wandkarte-asien.jpg": "Historische Wandkarte Asien",
  "projektor-siemens.jpg": "Siemens-Filmprojektor, um 1955",
  "vallauri-progymnasium.jpg": "Schulbuch mit Stempel des Progymnasiums, 1862",
  "plakette1977.jpg": "Jubiläumsplakette 1977",
  "schulkirmes1977.jpg": "Schulkirmes 1977",
  "antenne1982.jpg": "Schülerzeitung „Antenne“, 1982",
  "biedermann1977.jpg": "„Biedermann und die Brandstifter“, 1977",
  "lookin1980.jpg": "Schülerzeitung „LOOK-IN“, 1980",
  "tuba1989.jpg": "Schülerzeitung „TUBA“, 1989",
  "pogo1994.jpg": "Schülerzeitung „P.O.G.O.“, um 1994",
  "tisch1980er.jpg": "Beschriftete Tischplatte, um 1980",
  "tisch1980er-stuehle.jpg": "Schulmöbel der 1980er-Jahre",
  "bronzetafel-1977.jpg": "Bronzetafel von 1977",
  "rektoratschule1822.jpg": "Historisches Schulgebäude",
  "stadtbrand1811.jpg": "Stadtbrand 1811 (historische Darstellung)",
  "postkarte-kirche.jpg": "Historische Postkarte von Vreden",
  "1980-bundesjugendspiele-01.jpg": "Bundesjugendspiele 1980",
  "1980-bundesjugendspiele-02.jpg": "Bundesjugendspiele 1980 · Bild 2",
  "1980-bundesjugendspiele-03.jpg": "Bundesjugendspiele 1980 · Bild 3",
  "1980-bundesjugendspiele-04.jpg": "Bundesjugendspiele 1980 · Bild 4",
  "1980-bundesjugendspiele-05.jpg": "Bundesjugendspiele 1980 · Bild 5",
  "1980-bundesjugendspiele-06.jpg": "Bundesjugendspiele 1980 · Bild 6",
  "1980-bundesjugendspiele-07.jpg": "Bundesjugendspiele 1980 · Bild 7"
};
function galerieText(b){
  const u=String(b.bild||''); const key=u.split('/').pop().split('?')[0];
  if(u.includes('img/ki-rekonstruktionen/'))return [String(b.titel||'').trim(),String(b.quelle||'').trim()||'KI-Rekonstruktion nach Bildvorlage – kein historisches Originalfoto'].filter(Boolean).join(' · ');
  if(BILDLEGENDEN[key])return BILDLEGENDEN[key];
  const q=String(b.quelle||'').trim();
  const t=String(b.titel||'').trim();
  if(/wikimedia\.org/.test(u))return q||t;
  if(t)return t;
  return q.replace(/(?:;|\.|,)?\s*(?:Archiv\s*\d*\.zip|Scan vom|PDF-S\.|Bildbestand Gymnasium Georgianum; Datierung).*$/i,'').trim();
}
document.addEventListener('DOMContentLoaded',()=>{
  document.querySelectorAll('.wand .e[data-id]').forEach(e=>{
    const pc=e.querySelector('.pc'); if(!pc)return;
    const bs=[...e.querySelectorAll('img.ph')].map(im=>({bild:im.getAttribute('src'),titel:im.alt,quelle:pc.textContent}));
    const caps=[...new Set(bs.map(galerieText).filter(Boolean))];
    if(caps.length)pc.textContent=caps.join(' · ');
  });
});
// Vollbildnahe, nichtdestruktive Ansicht mit Zoom und Vergleich des Originals.
function galerieDialog(){
  let dlg=document.getElementById('bild-grossansicht');
  if(dlg)return dlg;
  dlg=document.createElement('dialog');dlg.id='bild-grossansicht';dlg.setAttribute('aria-label','Bild in Großansicht');
  const bar=document.createElement('div');bar.className='galerie-toolbar';
  const btn=(text,label)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.setAttribute('aria-label',label||text);bar.append(b);return b;};
  const minus=btn('−','Bild verkleinern'),plus=btn('+','Bild vergrößern'),fit=btn('Einpassen','Bild einpassen'),native=btn('1:1','Originalpixel anzeigen');
  const status=document.createElement('span');status.className='galerie-status';status.setAttribute('aria-live','polite');bar.append(status);
  const original=btn('Original zeigen'),link=document.createElement('a');link.textContent='Originaldatei';link.target='_blank';link.rel='noopener';bar.append(link);
  const close=btn('× Schließen','Großansicht schließen');
  const viewport=document.createElement('div');viewport.className='galerie-viewport';viewport.tabIndex=0;viewport.setAttribute('aria-label','Bildbereich: Mausrad oder zwei Finger zum Zoomen, ziehen zum Verschieben');
  const stage=document.createElement('div');stage.className='galerie-stage';
  const img=document.createElement('img');img.draggable=false;stage.append(img);viewport.append(stage);
  const cap=document.createElement('p');cap.className='galerie-legende';
  const hint=document.createElement('p');hint.className='galerie-bedienung';hint.textContent='Mausrad oder zwei Finger: zoomen · ziehen: verschieben · Esc: schließen';
  dlg.append(bar,viewport,cap,hint);document.body.append(dlg);
  let zoom=1,baseW=0,baseH=0,displaySrc='',originalSrc='',enhanced=false,showOriginal=false,caption='',opener=null;
  const pointers=new Map();
  function dimensions(){
    if(!img.naturalWidth||!img.naturalHeight||!viewport.clientWidth||!viewport.clientHeight)return false;
    const fitScale=Math.min(viewport.clientWidth/img.naturalWidth,viewport.clientHeight/img.naturalHeight);
    baseW=img.naturalWidth*fitScale;baseH=img.naturalHeight*fitScale;return true;
  }
  function render(){
    if(!baseW||!baseH)return;
    const w=baseW*zoom,h=baseH*zoom;
    img.style.width=w+'px';img.style.height=h+'px';
    stage.style.width=Math.max(w,viewport.clientWidth)+'px';stage.style.height=Math.max(h,viewport.clientHeight)+'px';
    status.textContent=Math.round(100*w/img.naturalWidth)+' %';
    minus.disabled=zoom<=Math.min(1,img.naturalWidth/baseW);plus.disabled=zoom>=Math.max(8,img.naturalWidth/baseW);
    viewport.classList.toggle('zoomed',zoom>1);
  }
  function change(next,x=viewport.clientWidth/2,y=viewport.clientHeight/2){
    if(!baseW||!baseH)return;
    const oldW=baseW*zoom,oldH=baseH*zoom;
    const fx=(viewport.scrollLeft+x-Math.max(0,(viewport.clientWidth-oldW)/2))/oldW;
    const fy=(viewport.scrollTop+y-Math.max(0,(viewport.clientHeight-oldH)/2))/oldH;
    const pixelScale=img.naturalWidth/baseW;
    zoom=Math.max(Math.min(1,pixelScale),Math.min(Math.max(8,pixelScale),next));render();
    const w=baseW*zoom,h=baseH*zoom;
    viewport.scrollLeft=fx*w+Math.max(0,(viewport.clientWidth-w)/2)-x;
    viewport.scrollTop=fy*h+Math.max(0,(viewport.clientHeight-h)/2)-y;
  }
  function reset(){zoom=1;if(dimensions())render();viewport.scrollLeft=0;viewport.scrollTop=0;}
  function source(src){
    baseW=baseH=0;img.style.removeProperty('width');img.style.removeProperty('height');stage.style.removeProperty('width');stage.style.removeProperty('height');
    status.textContent='Lädt …';img.src=src;if(img.complete&&img.naturalWidth)reset();
    cap.textContent=caption+(enhanced&&!showOriginal?' · behutsam digital optimiert':'')+(showOriginal?' · Original':'');
  }
  img.addEventListener('load',reset);
  img.addEventListener('error',()=>{if(img.getAttribute('src')!==originalSrc){showOriginal=true;original.textContent='Bearbeitete Ansicht';source(originalSrc);}else{status.textContent='Bild nicht verfügbar';}});
  minus.onclick=()=>change(zoom/1.25);plus.onclick=()=>change(zoom*1.25);fit.onclick=reset;
  native.onclick=()=>{if(baseW)change(img.naturalWidth/baseW);};
  original.onclick=()=>{showOriginal=!showOriginal;original.textContent=showOriginal?'Bearbeitete Ansicht':'Original zeigen';source(showOriginal?originalSrc:displaySrc);};
  close.onclick=()=>dlg.close();
  viewport.addEventListener('wheel',e=>{e.preventDefault();const r=viewport.getBoundingClientRect();change(zoom*Math.exp(-e.deltaY*.002),e.clientX-r.left,e.clientY-r.top);},{passive:false});
  viewport.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});viewport.setPointerCapture(e.pointerId);});
  viewport.addEventListener('pointermove',e=>{
    const prev=pointers.get(e.pointerId);if(!prev)return;
    const other=[...pointers].find(([id])=>id!==e.pointerId)?.[1];
    if(other){const d0=Math.hypot(prev.x-other.x,prev.y-other.y),d1=Math.hypot(e.clientX-other.x,e.clientY-other.y);const r=viewport.getBoundingClientRect();if(d0>0)change(zoom*d1/d0,(e.clientX+other.x)/2-r.left,(e.clientY+other.y)/2-r.top);}
    else if(zoom>1){viewport.scrollLeft-=e.clientX-prev.x;viewport.scrollTop-=e.clientY-prev.y;}
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture'])viewport.addEventListener(event,e=>pointers.delete(e.pointerId));
  viewport.addEventListener('dblclick',e=>{const r=viewport.getBoundingClientRect();change(zoom>1?1:2,e.clientX-r.left,e.clientY-r.top);});
  dlg.addEventListener('keydown',e=>{if(e.key==='+'||e.key==='='){e.preventDefault();change(zoom*1.25);}else if(e.key==='-'){e.preventDefault();change(zoom/1.25);}else if(e.key==='0'){e.preventDefault();reset();}});
  dlg.addEventListener('close',()=>{pointers.clear();if(opener?.isConnected)opener.focus({preventScroll:true});});
  window.addEventListener('resize',()=>{if(dlg.open)reset();});
  dlg.zeige=(im,b)=>{
    opener=im;caption=galerieText(b)||im.alt||'Historische Aufnahme';
    const current=im.getAttribute('src')||im.src;
    const intended=bildZuschnitt(b.bild);
    // Bei Ersatzbildern tatsächlich sichtbares Motiv verwenden.
    originalSrc=(current===intended||current===b.bild)?b.bild:current;
    displaySrc=b.gross||current;
    if(/^https:\/\/drive\.google\.com\/thumbnail\?/.test(displaySrc)){const url=new URL(displaySrc);url.searchParams.set('sz','w2000');displaySrc=url.href;originalSrc=displaySrc;}
    enhanced=OPTIMIERTE_BILDER.has(b.bild)&&current===intended;
    showOriginal=false;original.hidden=displaySrc===originalSrc;original.textContent='Original zeigen';link.href=originalSrc;
    img.alt=caption;if(!dlg.open)dlg.showModal();source(displaySrc);
    viewport.focus({preventScroll:true});
  };
  return dlg;
}
function galerieKlick(im,b){
  if(b.bild && BILD_ZUSCHNITTE[b.bild]) im.src=bildZuschnitt(b.bild);
  im.classList.add('galerie-klick'); im.tabIndex=0; im.setAttribute('role','button');
  im.setAttribute('aria-label','Bild vergrößern: '+(galerieText(b)||im.alt||'historische Aufnahme'));im.title='Bild vergrößern';
  const open=()=>galerieDialog().zeige(im,b);
  im.addEventListener('click',open);im.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}});
}
function galerieMiniaturen(bs){
  const wrap=document.createElement('div');wrap.className='galerie-miniaturen';
  for(const b of galerieEindeutig(bs)){
    const fig=document.createElement('div');fig.className='galerie-mini';
    const im=document.createElement('img');im.src=b.bild;im.alt=galerieText(b)||'Weiteres Bild';im.loading='lazy';galerieKlick(im,b);fig.append(im);
    const cap=document.createElement('span');cap.className='s-quelle';cap.textContent=galerieText(b);if(cap.textContent)fig.append(cap);wrap.append(fig);
  }
  if(wrap.childElementCount){const label=document.createElement('span');label.className='galerie-hinweis';label.textContent='Weitere Bilder · zum Vergrößern antippen';wrap.prepend(label);}return wrap;
}
function galerieKartenbilder(c){
  if(!c)return [];
  const urls=[...new Set([c.img,...(c.imgs||[])].filter(Boolean))],caps=String(c.cap||'').split(' | ');
  return urls.map((bild,i)=>({bild,quelle:caps[i]||''}));
}
function galerieKarte(fig,bilder){
  fig.replaceChildren();const bs=galerieEindeutig(bilder);fig.hidden=!bs.length;
  fig.classList.remove('bild-schmal');
  let zusatz=null;
  if(fig.id==='d-bild' && fig.parentElement?.id==='d-text'){
    zusatz=document.getElementById('d-zusatzbilder');
    if(!zusatz){zusatz=document.createElement('div');zusatz.id='d-zusatzbilder';fig.parentElement.after(zusatz);}
    zusatz.replaceChildren();
  }
  if(!bs.length)return;
  const b=bs[0],im=document.createElement('img');im.src=bildZuschnitt(b.bild);im.alt=galerieText(b)||'Historische Aufnahme';im.className='galerie-leitbild';galerieKlick(im,b);fig.append(im);
  const cap=document.createElement('figcaption');cap.textContent=galerieText(b);if(cap.textContent)fig.append(cap);
  bildFormat(im,(schmal,r)=>{if(im.parentElement!==fig)return;fig.classList.toggle('bild-schmal',schmal);fig.style.setProperty('--bild-ratio',r);});
  if(bs.length>1)(zusatz||fig).append(galerieMiniaturen(bs.slice(1)));
}
(function(){
 const css=document.createElement('style');css.textContent=`
.galerie-klick{cursor:zoom-in}
.galerie-klick:focus-visible{outline:3px solid #2c5f8e;outline-offset:3px}
.galerie-miniaturen{display:flex;flex-wrap:wrap;gap:10px;clear:both;width:100%;box-sizing:border-box;padding:8px 0;align-items:flex-start}
.s-karte>.galerie-miniaturen{padding:8px 12px}
.galerie-hinweis{flex-basis:100%;font-size:12px;color:#596475;font-weight:600}
.galerie-mini{width:min(136px,44%);min-width:0;display:flex;flex-direction:column;gap:4px}
.galerie-miniaturen .galerie-mini img{display:block!important;float:none!important;width:100%!important;height:88px!important;max-width:100%!important;max-height:88px!important;object-fit:contain!important;object-position:center!important;object-view-box:none!important;border-radius:6px;background:#f1eee8;margin:0!important}
.galerie-mini .s-quelle{font-size:10px;line-height:1.3;overflow-wrap:anywhere}
#d-bild>.galerie-leitbild{display:block;max-height:420px;width:auto;height:auto;max-width:100%;object-fit:contain}
#bild-grossansicht{width:98vw;height:96dvh;max-width:98vw;max-height:96dvh;padding:10px;box-sizing:border-box;border:0;border-radius:12px;background:#fffdf8;color:#1c2433;overflow:hidden}
#bild-grossansicht[open]{display:flex;flex-direction:column;gap:7px}
#bild-grossansicht::backdrop{background:rgba(15,20,30,.92)}
.galerie-toolbar{display:flex;align-items:center;gap:6px;flex-wrap:wrap;flex:none}
.galerie-toolbar button,.galerie-toolbar a{font:600 13px/1.25 Inter,sans-serif;padding:7px 10px;border:1px solid #aeb8c4;border-radius:6px;background:#fff;color:#245382;text-decoration:none;cursor:pointer}
.galerie-toolbar button:disabled{opacity:.45;cursor:default}
.galerie-toolbar button[hidden]{display:none}
.galerie-status{font-size:12px;min-width:45px;text-align:center}
.galerie-toolbar button:last-child{margin-left:auto}
.galerie-viewport{flex:1;min-height:0;min-width:0;overflow:auto;touch-action:none;background:#23272b;border-radius:6px;overscroll-behavior:contain}
.galerie-viewport.zoomed{cursor:grab}.galerie-viewport.zoomed:active{cursor:grabbing}
.galerie-stage{display:grid;place-items:center;min-width:100%;min-height:100%}
.galerie-stage img{display:block;max-width:none!important;max-height:none!important;object-fit:contain;object-view-box:none;user-select:none;pointer-events:none}
.galerie-legende,.galerie-bedienung{font:400 13px/1.35 Inter,sans-serif;margin:0;overflow-wrap:anywhere;flex:none}
.galerie-bedienung{font-size:11px;color:#596475}
`;document.head.append(css);
})();

// Nichtdestruktive, individuell geprüfte Bildausschnitte; Originale und Belege bleiben unverändert.
const BILD_ZUSCHNITTE = {
  "img/heimatfest1921.jpg": "img/zuschnitt/heimatfest1921.svg",
  "img/klassenfoto1898.jpg": "img/zuschnitt/klassenfoto1898.svg",
  "img/maessen.jpg": "img/zuschnitt/maessen.svg",
  "img/pennekamp.jpg": "img/zuschnitt/pennekamp.svg",
  "img/terhalle.jpg": "img/zuschnitt/terhalle.svg",
  "img/stadtbrand1811.jpg": "img/zuschnitt/stadtbrand1811.svg",
  "img/georg-wandbild1962.jpg": "img/zuschnitt/georg-wandbild1962.svg",
  "img/hj-heim1946.jpg": "img/zuschnitt/hj-heim1946.svg",
  "img/einsegnung1958.jpg": "img/zuschnitt/einsegnung1958.svg",
  "img/maessen-amtseinfuehrung-1957-ehrengaeste.jpg": "img/zuschnitt/maessen-amtseinfuehrung-1957-ehrengaeste.svg",
  "img/maessen-amtseinfuehrung-1957-festhalle.jpg": "img/zuschnitt/maessen-amtseinfuehrung-1957-festhalle.svg",
  "img/kirchturmblick1971.jpg": "img/zuschnitt/kirchturmblick1971.svg",
  "img/gymnasium1977-sportplatz.jpg": "img/zuschnitt/gymnasium1977-sportplatz.svg",
  "img/luftbild1977.jpg": "img/zuschnitt/luftbild1977.svg",
  "img/biedermann1977.jpg": "img/zuschnitt/biedermann1977.svg",
  "img/luftbild1960.jpg": "img/zuschnitt/luftbild1960.svg",
  "img/terhalle-amtseinfuehrung-1982.jpg": "img/zuschnitt/terhalle-amtseinfuehrung-1982.svg",
  "img/festakt2002.jpg": "img/zuschnitt/festakt2002.svg",
  "img/2005-schuelerlernzentrum.jpg": "img/zuschnitt/2005-schuelerlernzentrum.svg",
  "img/2005-computerraum-r222.jpg": "img/zuschnitt/2005-computerraum-r222.svg",
  "img/atrium2015.jpg": "img/zuschnitt/atrium2015.svg",
  "img/hausmeister-nienhaus-1995.jpg": "img/zuschnitt/hausmeister-nienhaus-1995.svg",
  "img/heribert-goy-portraet.jpg": "img/zuschnitt/heribert-goy-portraet.svg",
  "img/niehues-portraet-1989.jpg": "img/zuschnitt/niehues-portraet-1989.svg",
  "img/rektoratschule1822.jpg": "img/zuschnitt/rektoratschule1822.svg",
  "img/sport-1992-93-handball-ehrenpreis.jpg": "img/zuschnitt/sport-1992-93-handball-ehrenpreis.svg",
  "img/sport-1996-sportabzeichen.jpg": "img/zuschnitt/sport-1996-sportabzeichen.svg",
  "img/projektor-siemens.jpg": "img/zuschnitt/projektor-siemens.svg",
  "img/zeller-chronik.jpg": "img/zuschnitt/zeller-chronik.svg"
};
const OPTIMIERTE_BILDER = new Set([
  'img/terhalle-amtseinfuehrung-1982.jpg',
  'img/maessen-amtseinfuehrung-1957-ehrengaeste.jpg',
  'img/maessen-amtseinfuehrung-1957-festhalle.jpg',
  'img/niehues-portraet-1989.jpg',
  'img/pennekamp.jpg'
]);
function bildZuschnitt(src) { const result=BILD_ZUSCHNITTE[src] || src;return OPTIMIERTE_BILDER.has(src)?result+'?v=20261211-fotooptimierung':result; }
function bildFormat(im, callback) {
  function aktualisieren() {
    if(!im.naturalWidth || !im.naturalHeight) return;
    const ratio=im.naturalWidth/im.naturalHeight;
    callback(ratio<1.10,ratio);
  }
  im.addEventListener('load',aktualisieren);
  if(im.complete) aktualisieren();
}
document.addEventListener('DOMContentLoaded',()=>{
  document.querySelectorAll('.wand .e img.ph').forEach(im=>{
    const pc=im.nextElementSibling?.classList.contains('pc')?im.nextElementSibling:null;
    const box=document.createElement('div');box.className='wand-bildblock';
    im.before(box);box.append(im);if(pc)box.append(pc);
    im.src=bildZuschnitt(im.getAttribute('src'));
    bildFormat(im,(schmal,r)=>{box.classList.toggle('bild-schmal',schmal);box.style.setProperty('--bild-ratio',r);});
  });
});
