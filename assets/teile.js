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
const TEILE_REIHE = Object.keys(TEILE_DEF);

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
function galerieText(b){return [b.titel,b.quelle].filter(Boolean).join(' – ');}
function galerieKlick(im,b){
  im.classList.add('galerie-klick'); im.tabIndex=0; im.setAttribute('role','button');
  im.setAttribute('aria-label','Bild vergrößern: '+(b.titel||b.quelle||im.alt||'historische Aufnahme'));im.title='Bild vergrößern';
  const open=()=>{
    let dlg=document.getElementById('bild-grossansicht');
    if(!dlg){
      dlg=document.createElement('dialog');dlg.id='bild-grossansicht';dlg.setAttribute('aria-label','Bild in Großansicht');
      const inner=document.createElement('div');inner.className='galerie-gross-innen';
      const close=document.createElement('button');close.type='button';close.className='galerie-zu';close.textContent='× Schließen';close.onclick=()=>dlg.close();
      inner.append(close,document.createElement('img'),document.createElement('p'));dlg.append(inner);document.body.append(dlg);
      dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});
    }
    const gross=dlg.querySelector('img');gross.src=b.gross||im.src;gross.alt=b.titel||im.alt||'Historische Aufnahme';dlg.querySelector('p').textContent=galerieText(b);
    if(!dlg.open)dlg.showModal();
  };
  im.addEventListener('click',open);im.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}});
}
function galerieMiniaturen(bs){
  const wrap=document.createElement('div');wrap.className='galerie-miniaturen';
  for(const b of galerieEindeutig(bs)){
    const fig=document.createElement('div');fig.className='galerie-mini';
    const im=document.createElement('img');im.src=b.bild;im.alt=b.titel||b.quelle||'Weiteres Bild';im.loading='lazy';galerieKlick(im,b);fig.append(im);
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
  fig.replaceChildren();const bs=galerieEindeutig(bilder);fig.hidden=!bs.length;if(!bs.length)return;
  const b=bs[0],im=document.createElement('img');im.src=b.bild;im.alt=b.titel||b.quelle||'Historische Aufnahme';im.className='galerie-leitbild';galerieKlick(im,b);fig.append(im);
  const cap=document.createElement('figcaption');cap.textContent=galerieText(b);if(cap.textContent)fig.append(cap);
  if(bs.length>1)fig.append(galerieMiniaturen(bs.slice(1)));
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
#bild-grossansicht{width:min(94vw,1250px);max-width:94vw;max-height:94dvh;padding:14px;box-sizing:border-box;border:0;border-radius:12px;background:#fffdf8;color:#1c2433;overflow:auto}
#bild-grossansicht::backdrop{background:rgba(15,20,30,.88)}
.galerie-gross-innen{display:flex;flex-direction:column;align-items:center;gap:10px}
.galerie-gross-innen .galerie-zu{align-self:flex-end}
.galerie-gross-innen img{display:block;width:auto;height:auto;max-width:100%;max-height:76dvh;object-fit:contain;object-view-box:none}
.galerie-gross-innen p{font-size:14px;margin:0;overflow-wrap:anywhere}
`;document.head.append(css);
})();
