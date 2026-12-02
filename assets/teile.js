// Ausstellungsteile: Symbole nach der Bildsprache der Präsentation „350 Jahre Georgianum“.
// Die Zuordnung der Karten steht in ausstellungsteile.txt (wird von build.py eingelesen).
const TEILE_DEF = {
  fenster:   { name: 'Zeitfenster', svg: '<rect x="6" y="6" width="36" height="36" rx="3" fill="none" stroke="#1C2433" stroke-width="5"/><path d="M24 6v36M6 24h36" stroke="#1C2433" stroke-width="5"/>' },
  haus:      { name: 'Gebäude und Umzüge', svg: '<path d="M4 24L24 6l20 18v18H4z" fill="#2F5D8C"/><rect x="20" y="30" width="8" height="12" fill="#F5F0E6"/>' },
  grenze:    { name: 'Grenzgeschichten', svg: '<rect x="4" y="12" width="6" height="32" fill="#1C2433"/><rect x="8" y="16" width="10" height="9" fill="#D97A2B"/><rect x="18" y="16" width="10" height="9" fill="#FFFDF8" stroke="#D97A2B" stroke-width="1.5"/><rect x="28" y="16" width="10" height="9" fill="#D97A2B"/><rect x="38" y="16" width="8" height="9" fill="#FFFDF8" stroke="#D97A2B" stroke-width="1.5"/>' },
  klo:       { name: 'Klohäuschen', svg: '<rect x="12" y="4" width="16" height="14" rx="2" fill="#6B5B95"/><path d="M6 21h36c0 9-7 14-13 15v8H17v-8C11 35 6 30 6 21z" fill="#6B5B95"/>' },
  spuren:    { name: 'Kritzelwand: Spuren', svg: '<path d="M8 40l4-12L32 8l8 8-20 20z" fill="#6B5B95"/><path d="M8 40l4-12 8 8z" fill="#E9A66B"/>' },
  erzaehlen: { name: 'Erinnern: Ehemalige erzählen, Leseecke', svg: '<path d="M6 8h36v24H22l-10 9v-9H6z" fill="#4A5263"/>' },
  k1900:     { name: 'Klassenzimmer um 1900', svg: '<rect x="5" y="6" width="38" height="26" rx="2" fill="#24423A" stroke="#7A5A3A" stroke-width="3"/><path d="M11 14h14M11 20h20" stroke="#F5F0E6" stroke-width="2.5"/><path d="M14 32l-4 12M34 32l4 12" stroke="#7A5A3A" stroke-width="3"/>' },
  k1980:     { name: 'Klassenzimmer frühe 1980er', svg: '<rect x="4" y="10" width="40" height="28" rx="4" fill="#2F5D8C"/><rect x="10" y="15" width="28" height="11" rx="2" fill="#F5F0E6"/><circle cx="17" cy="20.5" r="3" fill="#2F5D8C"/><circle cx="31" cy="20.5" r="3" fill="#2F5D8C"/><path d="M14 38l3-7h14l3 7" fill="#F5F0E6"/>' },
  vitrine:   { name: 'Vitrinen', svg: '<rect x="8" y="6" width="32" height="24" fill="#DCE5EF" stroke="#1C2433" stroke-width="3"/><path d="M14 12l6 6" stroke="#FFFDF8" stroke-width="3"/><rect x="5" y="30" width="38" height="6" fill="#1C2433"/><path d="M10 36v8M38 36v8" stroke="#1C2433" stroke-width="3"/>' },
  georg:     { name: 'Namenspatron Georg', svg: '<path d="M10 4v40" stroke="#1C2433" stroke-width="4"/><path d="M12 6h28l-6 9 6 9H12z" fill="#B35F1A"/><path d="M24 9v12M19 15h10" stroke="#FFFDF8" stroke-width="3"/>' },
};
const TEILE_REIHE = ['fenster', 'haus', 'grenze', 'k1900', 'k1980', 'vitrine', 'spuren', 'klo', 'erzaehlen', 'georg'];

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

// Symbole der Sammlungen (Startseite, Sammlungsseite, Wand)
const SAMMLUNG_SYM = {
  schulleiter: '<circle cx="24" cy="15" r="8" fill="#2c5f8e"/><path d="M8 42c2-10 8-15 16-15s14 5 16 15z" fill="#2c5f8e"/><path d="M14 9l10-5 10 5-10 4z" fill="#1d2433"/>',
  sport: '<circle cx="24" cy="24" r="17" fill="#fff" stroke="#1d2433" stroke-width="3"/><path d="M24 14l8 6-3 9h-10l-3-9z" fill="#1d2433"/><path d="M24 7v7M32 20l8-3M29 29l5 7M19 29l-5 7M16 20l-8-3" stroke="#1d2433" stroke-width="2.5"/>',
  kultur: '<path d="M6 10h20v12c0 7-4 12-10 12S6 29 6 22z" fill="#e8964f"/><circle cx="12" cy="18" r="2" fill="#1d2433"/><circle cx="20" cy="18" r="2" fill="#1d2433"/><path d="M11 25q5 5 10 0" stroke="#1d2433" stroke-width="2" fill="none"/><path d="M22 16h20v12c0 7-4 12-10 12s-10-5-10-12z" fill="#2c5f8e"/><circle cx="28" cy="24" r="2" fill="#fff"/><circle cx="36" cy="24" r="2" fill="#fff"/><path d="M27 34q5-5 10 0" stroke="#fff" stroke-width="2" fill="none"/>',
  sv: '<path d="M4 8h26v16H14l-7 6v-6H4z" fill="#2c5f8e"/><path d="M18 22h26v16h-3v6l-7-6H18z" fill="#e8964f"/><path d="M10 14h14M10 18h10" stroke="#fff" stroke-width="2"/>',
  ehemalige: '<circle cx="16" cy="15" r="7" fill="#2c5f8e"/><path d="M3 40c1-9 6-14 13-14s12 5 13 14z" fill="#2c5f8e"/><circle cx="33" cy="17" r="6" fill="#e8964f"/><path d="M22 40c1-8 5-12 11-12s10 4 11 12z" fill="#e8964f"/><path d="M9 8l7-4 7 4-7 3z" fill="#1d2433"/>',
  feiern: '<path d="M10 6v38" stroke="#1d2433" stroke-width="3"/><path d="M11 8h26l-6 8 6 8H11z" fill="#e8964f"/><circle cx="36" cy="36" r="3" fill="#2c5f8e"/><circle cx="28" cy="41" r="2" fill="#2f7d32"/><circle cx="41" cy="29" r="2" fill="#c8102e"/>'
};
function sammlungIcon(k, gr) {
  const teil = { unterricht: 'k1900', spuren: 'spuren', toiletten: 'klo', grenze: 'grenze' }[k];
  if (teil) return teilIcon(teil, gr);
  const s = document.createElement('span'); s.className = 'teil-ic';
  s.innerHTML = `<svg viewBox="0 0 48 48" width="${gr || 20}" height="${gr || 20}" aria-hidden="true">${SAMMLUNG_SYM[k] || ''}</svg>`;
  return s;
}
document.addEventListener('DOMContentLoaded', () => document.querySelectorAll('.sammel-ic[data-k]').forEach(s => { const i = sammlungIcon(s.dataset.k, 44); if (i) s.append(i); }));
