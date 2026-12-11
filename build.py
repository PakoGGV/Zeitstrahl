#!/usr/bin/env python3
"""Baut die GitHub-Seiten aus der Design-Datei Main.dc.html.

1. Vergibt jeder Ereigniskarte (class="e" mit Jahreszahl) eine feste Kartennummer
   (data-id), falls sie noch keine hat, und schreibt sie in die Quelldatei zurück.
2. Erzeugt wand.html (große Wand), karten.html (Kartenliste fürs Handy);
   index.html (Epochen-Übersicht) und zeitachse.html entstehen mit seiten.py.

Aufruf: python3 build.py PFAD/ZU/Main.dc.html
"""
import html, json, re, sys

SRC = sys.argv[1]
BLOBS = {
    '/_blob/904b6b1ea6b9be86f256c04c40ddff1e': 'img/wandbild-georg-2026.jpg',
    '/_blob/147b88b45845f7d41616c9a3719128be': 'img/atrium-2026.jpg',
    '/_blob/92fd5209053db05b6184fe9c357b7454': 'img/bronzetafel-1977.jpg',
    '/_blob/662726c6ebafb7d81f1f7d424ae64a77': 'img/stadtbrand1811.jpg',
    '/_blob/2b5c03c605c4768afc3f45bf10bd6f02': 'img/rektoratschule1822.jpg',
    '/_blob/617bb68bde143ce32e9190ecafe1a5da': 'img/glocke1863.jpg',
    '/_blob/d3c852b5d97688bd2f39079a57e10941': 'img/fahne1905.jpg',
    '/_blob/01a391aba303a897d4a8daa39937efe0': 'img/vallauri-progymnasium.jpg',
    '/_blob/857030291c669c5aed3d214db4c3ef19': 'img/matthisson-kritzeleien.jpg',
    '/_blob/4728005991b2cf90e1d3d312c524b8b3': 'img/schulbank.jpg',
    '/_blob/f708ac61009ac3be43cef730fa155565': 'img/apple-iie.jpg',
    '/_blob/b2c5b98fe68b7486deabadd69ff0fad7': 'img/zeller-chronik.jpg',
    '/_blob/854d25065b692da0491741b3da79414d': 'img/martialis1769.jpg',
    '/_blob/ec03a48c6720a768b5fcd94bf33ace22': 'img/disputation1767.jpg',
    '/_blob/0c304f87952874829c0776565505de5e': 'img/amtsblatt1820.jpg',
    '/_blob/d08eb24cc1446c5ba0119e4750180717': 'img/jahresbericht1870.jpg',
    '/_blob/f6aeae1057c93c182b6b9553f2c50962': 'img/klassenfoto1898.jpg',
    '/_blob/391a7a03cd6fbf4ad282e86afdd53bd5': 'img/hj-heim1946.jpg',
    '/_blob/5681d825e0a447e165a1e67806399597': 'img/luftbild1960.jpg',
    '/_blob/eb3c1cc9ae429821c1202cc37fc45b95': 'img/luftbild1977.jpg',
    '/_blob/1f2c16f6e85586ac3710ee220a3c838e': 'img/maessen.jpg',
    '/_blob/ce06feb78d2c226bf02a22aeca1515c4': 'img/kollegium1992.jpg',
    '/_blob/a6ce6057988be3945e11ee65f7c524ec': 'img/kollegium1982.jpg',
    '/_blob/2ce313edc1382539b157c282532fb395': 'img/heimatfest1921.jpg',
    '/_blob/54e1ee9b3d868c96c9e0101bf927e748': 'img/antenne1982.jpg',
    '/_blob/9ccc8e2e2e024ac04a5d85e92828b83b': 'img/terhalle.jpg',
    '/_blob/3577d3a5ad2c141a9a2b6895a0dd4e0e': 'img/progymnasium1961.jpg',
    '/_blob/4e3f1e138c4706708ccb9c45c84c1d8c': 'img/postkarte-kirche.jpg',
    '/_blob/2726db3c2e1469c97f47996b443956d0': 'img/foyer2005.jpg',
    '/_blob/e678cc23b7fb85a56c343a7f3f069264': 'img/atrium2015.jpg',
    '/_blob/456faa98259646878d2cef029046e340': 'img/tuba1989.jpg',
    '/_blob/73f244a90aaf84c92dab77453026934d': 'img/pogo1994.jpg',
    '/_blob/c97120c02c4939dead6e312631d59f7f': 'img/lookin1980.jpg',
    '/_blob/a97fe7f81993aa6f719fcd13087faacb': 'img/kirchturmblick1971.jpg',
    '/_blob/5ff7b884e97fe762269b4e9d7fa2a363': 'img/terhalle1995-doku.jpg',
    '/_blob/6aa64a6850293485ad227f3ed5fb6e6e': 'img/georg-wandbild1962.jpg',
    '/_blob/d326675b6794b50d0f51ad17903fabea': 'img/hjheim-stadion.jpg',
    '/_blob/62c755e2eb59f3ab61c9e543bc2919b0': 'img/hjheim-stadion.jpg',
    '/_blob/80ff7fe9ac558e92131706b3e54b4cf0': 'img/schadensplan1945.jpg',
    '/_blob/c2b4fa51396c980062287e90969456d9': 'img/gymnasium1977-sportplatz.jpg',
    '/_blob/1adf21b9b513d182b168d72d8062cf7f': 'img/einsegnung1958.jpg',
    '/_blob/676d4c73b162fa7bba5c2eba71c7bcec': 'img/logo-jubilaeum1977.jpg',
    '/_blob/9f7ede1e34b9d58fe01a1094145c04ea': 'img/festakt2002.jpg',
    '/_blob/ba6a4240376e065f3d4ad72047f4b74f': 'img/telgmann.jpg',
    '/_blob/fd04306623f195b9d2c4e74da69c90cd': 'img/kottemoelle.jpg',
    '/_blob/de53374cb0c2bb478f47cc19726bdabc': 'img/zeugnis-mogendorff1936.jpg',
    '/_blob/86f113d1f1b9cbd687bebb124247b772': 'img/tellarbeit1936.jpg',
    '/_blob/dca710463f6d126022d640e0f2302bcd': 'img/pruefungsaufsatz1937-a.jpg',
    '/_blob/c0e46267441f90093cebc736dd9c0c2a': 'img/pruefungsaufsatz1937-b.jpg',
}
EPOCHS = ['1677–1811', '1811–1820', '1820–1879', '1879–1921',
          '1921–1933', '1933–1945', '1945–1965', '1965–2000', '2000 → 2027']
LANES = {'s': ('S', 'die Schule'), 'v': ('V', 'Vreden, Kreis Borken & die Grenze'),
         'w': ('W', 'deutsche & europäische Geschichte')}

# Wichtigkeit für die Zoom-Zeitachse: 1 = immer sichtbar, 2 = bei mittlerem Zoom, sonst 3
KERN1 = set('''S-1677 S-1811 S-1811b S-1822 S-1876 S-1879 S-1921 S-1933 S-1938 S-1938b S-1945 S-1946 S-1952
S-1968 S-1977b S-xb S-2002b S-2014 S-2025 S-2027 V-1640 V-1810 V-1815 V-1825 V-1938 V-1945 V-1969 V-1995 S-1995
W-1648 W-1803 W-1815 W-1872 W-1919 W-1933 W-1945 W-1949 W-1989 W-2020'''.split())
KERN2 = set('''S-1569 S-1817 S-1900 S-1970b S-1677c S-1767 S-1799 S-1811c S-1820 S-1825 S-1827 S-1833 S-1869 S-1898 S-1916 S-1923 S-1924
S-1936 S-1936b S-1936c S-1940 S-1944 S-1945b S-1948 S-1951 S-1956 S-1965 S-1969b S-1970 S-1973 S-1981 S-1989
S-1997 S-2012 S-xd S-2026 S-2027b V-1665 V-1749 V-1765 V-1802 V-1833 V-1857 V-1875 V-1902 V-1920
V-1926 V-1933 V-1944 V-1952 V-1958 V-1964 V-2017 W-1545 W-1776 W-1806 W-1810b W-1871 W-1908 W-1914
W-1935 W-1939 W-1955 W-1965 W-1972 W-1992 W-2001 W-2005 W-2018'''.split())

TEILE = {}
for zeile in open('ausstellungsteile.txt', encoding='utf-8'):
    if zeile.strip() and not zeile.startswith('#'):
        teil = zeile.split()
        TEILE[teil[0]] = teil[1:]

def jahr_zahl(y, cid):
    '''Ungefähre Jahreszahl (mit Monat als Bruchteil) für die Position auf der Zeitachse.'''
    # Präzisierte Zeitpositionen bereits vorhandener Karten.
    korrekturen = {'S-1811c': 1811.95, 'S-1982b': 1982.75, 'S-1992': 1982.667, 'S-1977': 1977.583, 'S-1977b': 1977.737, 'S-2025': 2025.10}
    if cid in korrekturen: return korrekturen[cid]
    m = re.search(r'(\d{1,2})\.(\d{1,2})\.(\d{4})', y)
    if m: return round(int(m.group(3)) + (int(m.group(2)) - 1) / 12 + int(m.group(1)) / 366, 3)
    m = re.search(r'(\d{4})', y)
    if m: return int(m.group(1)) + 0.3
    if '19. Jh' in y: return 1850
    if 'heute' in y or '20??' in y: return 2024
    m = re.search(r'-(\d{4})', cid)
    return int(m.group(1)) if m else 2000

import time
VERSION = str(int(time.time()))
src = open(SRC, encoding='utf-8').read()

# --- 1. Kartennummern vergeben -------------------------------------------
used = set(re.findall(r'data-id="([^"]+)"', src))
out, pos = [], 0
lane = None
card_re = re.compile(r'<div class="lane (\w)"|<div class="e( q)?"( data-id="[^"]*")?')
for m in card_re.finditer(src):
    if m.group(1):
        lane = m.group(1)
        continue
    if m.group(3) or lane not in LANES:
        continue
    # Jahr aus dem folgenden <b class="y">…</b>
    rest = src[m.end():m.end() + 400]
    ym = re.match(r'[^>]*><b class="y">([^<]*)</b>', rest)
    if not ym:
        continue
    yr = re.search(r'(\d{4})', ym.group(1))
    base = LANES[lane][0] + '-' + (yr.group(1) if yr else 'x')
    cid, n = base, 1
    while cid in used:
        n += 1
        cid = base + 'abcdefghij'[n - 1]
    used.add(cid)
    out.append(src[pos:m.end()] + f' data-id="{cid}"')
    pos = m.end()
out.append(src[pos:])
src = ''.join(out)
# --- 1b. Sammlungsleiste unter dem großen Zeitstrahl (Symbole wie auf den Karten) ---
_samml = json.load(open('daten/sammlungen.json', encoding='utf-8'))['sammlungen']
_svg = dict(re.findall(r"\n  (\w+): \{ name: '[^']*', svg: '([^']*)' \}", open('assets/teile.js', encoding='utf-8').read()))
_knopf = ('display:inline-flex;align-items:center;gap:10px;background:#fff;color:#1d2433;border:2px solid #2c5f8e;'
          'border-radius:12px;padding:10px 20px 10px 12px;font:600 22px Oswald,sans-serif;text-decoration:none')
_leiste = ('<!--sammel--><div style="display:flex;flex-wrap:wrap;align-items:center;gap:14px;margin:0 0 18px 16px">'
           '<span style="font-family:Oswald,sans-serif;font-size:26px;margin-right:12px">Sammlungen</span>' + ''.join(
    f'<a href="https://pakoggv.github.io/Zeitstrahl/sammlung.html#{x["key"]}" target="_blank" rel="noopener" style="{_knopf}">'
    f'<svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true">{_svg.get(x["key"], "")}</svg>{html.escape(x["titel"].replace(chr(173), ""))}</a>'
    for x in _samml) + '</div><!--/sammel-->')
src = re.sub(r'<!--sammel-->.*?<!--/sammel-->', lambda m: _leiste, src, flags=re.S)
# --- 1c. Detailkarten (weder KERN1 noch KERN2) erscheinen im Überblick nicht, nur in den Sammlungen ---
src = src.replace(' data-detail', '')
src = re.sub(r'(<div class="e(?: q)?" data-id="([^"]+)")', lambda m: m.group(1) + ('' if m.group(2) in KERN1 or m.group(2) in KERN2 else ' data-detail'), src)
src = src.replace('.e[data-detail]{display:none}.alle .e[data-detail]{display:block}\n', '')
if '.e[data-detail]' not in src:
    src = src.replace('</style>', '.e[data-detail]{display:none}.alle .e[data-detail],.e[data-detail].gewaehlt{display:block}\n</style>', 1)
open(SRC, 'w', encoding='utf-8').write(src)

# --- 2. Karten einsammeln ------------------------------------------------
cards = []
for lm in re.finditer(r'<div class="lane (\w)".*?(?=<div class="lane |\Z)', src, re.S):
    lane = lm.group(1)
    if lane not in LANES:
        continue
    cols = re.split(r'<div class="c">', lm.group(0))[1:]
    for ci, col in enumerate(cols):
        for cm in re.finditer(r'<div class="e( q)?" data-id="([^"]+)"[^>]*><b class="y">([^<]*)</b>(.*?)</div>', col, re.S):
            inner = cm.group(4)
            im = re.search(r'<img[^>]*src="([^"]+)"[^>]*>', inner)
            pc = re.search(r'<span class="pc"[^>]*>([^<]*)</span>', inner)
            tg = re.search(r'<span class="t">([^<]*)</span>', inner)
            text = re.sub(r'<span class="(t|pc)"[^>]*>[^<]*</span>', '', inner)
            text = re.sub(r'<svg.*?</svg>', '', text, flags=re.S)
            text = html.unescape(re.sub(r'<[^>]+>', '', text)).replace('§', '').strip()
            yr = html.unescape(cm.group(3))
            c = {'id': cm.group(2), 'lane': lane, 'laneName': LANES[lane][1],
                 'epoch': EPOCHS[min(ci, len(EPOCHS) - 1)], 'year': yr,
                 'text': text, 'open': bool(cm.group(1)), 'x': jahr_zahl(yr, cm.group(2)),
                 'lvl': 1 if cm.group(2) in KERN1 else 2 if cm.group(2) in KERN2 else 3}
            if c['id'] in TEILE: c['teile'] = TEILE[c['id']]
            if im: c['img'] = BLOBS.get(im.group(1), im.group(1))
            alle = [BLOBS.get(u, u) for u in re.findall(r'<img[^>]*src="([^"]+)"', inner)]
            if len(alle) > 1: c['imgs'] = alle
            if pc: c['cap'] = html.unescape(pc.group(1))
            if tg: c['tag'] = html.unescape(tg.group(1))
            cards.append(c)

helmet = re.search(r'<helmet>(.*?)</helmet>', src, re.S).group(1)
body = re.search(r'</helmet>(.*?)</x-dc>', src, re.S).group(1)
for k, v in BLOBS.items():
    body = body.replace(k, v)
assert '/_blob/' not in body, 'neues Bild: in BLOBS eintragen'

cards_json = json.dumps(cards, ensure_ascii=False).replace('<', '\\u003c')

common = open('assets/zuordnen.html', encoding='utf-8').read() + open('assets/sterne.html', encoding='utf-8').read()

index = f'''<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Zeitstrahl „zeit- und grenzenlos“ – 350 Jahre Georgianum (Entwurf)</title>
{helmet}
<link rel="stylesheet" href="assets/seite.css">
</head>
<body class="wand">
<div id="bar"><b>zeit- und grenzenlos · Wand</b><a class="btn hell" href="index.html">Startseite</a><a class="btn hell" href="zeitachse.html">Zeitachse</a><span class="note">Entwurf, Inhalte teilweise ungeprüft, Bildrechte noch ungeklärt.</span>
<select id="sammelwahl" aria-label="Sammlung zeigen"><option value="">Überblick (wichtige Karten)</option></select><button id="fit">ganz zeigen</button><button id="full">Originalgröße</button><a class="btn hell" href="karten.html">Quellen zuordnen (Kartenliste)</a><a class="btn hell" href="anmerkungen.html">Anmerkung schreiben</a>
<button id="senden" class="s-box" title="meine Sternchen: Spitzname und Stand"><span class="stern an">★</span><span class="s-zahl">0 / 55</span><span class="s-stand"></span></button><button id="nurmeine">nur meine Sternchen zeigen</button><a class="btn hell" href="auswertung.html">Auswertung</a>
<span class="w-box2 nur-wahl" hidden>meine Vertiefung <span class="w-zahl">0 / 4</span></span><button id="frei" class="nur-wahl" hidden>nur freie Karten</button></div>
<div id="auswahl" hidden></div>
<nav id="material"><span>Material:</span><a href="https://claude.ai/artifact/7UXJfyc9WeGrsRvuawNncC" target="_blank" rel="noopener">Präsentation „350 Jahre Georgianum“</a><a href="https://claude.ai/artifact/9td645GXtb1Y8Rgsokz4aA" target="_blank" rel="noopener">Präsentation „Exponate und Kernaussagen“</a><a href="material/Exponatliste_mit_Fotos.xlsx" download>Exponatliste (Excel)</a></nav>
<div id="tipp">Tipp: Tippe auf eine Karte, um ihr eine Quelle oder ein Exponat zuzuordnen. Mit ☆ markierst du bis zu 55 Karten, die für dich zentral sind.<span class="nur-wahl" hidden> In dem Fenster kannst du außerdem vier Karten zur Vertiefung wählen.</span></div>
<div id="wrap"><div id="sizer"><div id="stage">{body}</div></div></div>
{common}
<script>const CARDS={cards_json};</script>
<script src="assets/teile.js"></script>
<script src="assets/zuordnen.js"></script>
<script src="assets/skript-url.js"></script>
<script src="assets/sterne.js"></script>
<script src="assets/wahl.js"></script>
<script src="assets/kontext.js"></script>
<script>
const W=7240,H=7900,stage=document.getElementById('stage'),sizer=document.getElementById('sizer');
let mode='fit',H2=H;
const root=stage.firstElementChild;
function apply(){{const k=mode==='fit'?Math.min((innerWidth-32)/W,1):1;stage.style.transform='scale('+k+')';sizer.style.width=W*k+'px';sizer.style.height=H2*k+'px';}}
document.getElementById('fit').onclick=()=>{{mode='fit';apply()}};
document.getElementById('full').onclick=()=>{{mode='full';apply()}};
addEventListener('resize',apply);
document.querySelectorAll('.e[data-id]').forEach(el=>{{
  const b=document.createElement('span');b.className='kid';b.textContent=el.dataset.id;el.prepend(b);
  el.prepend(sternKnopf(el.dataset.id));
  const ts=teilSymbole(byId[el.dataset.id]);if(ts)el.prepend(ts);
  el.append(wahlAbzeichen(el.dataset.id));
  el.append(fotoAbzeichen(el.dataset.id));
  el.addEventListener('click',()=>openCard(el.dataset.id));
}});
// Filter: nur bestimmte Karten zeigen (eigene Sternchen oder Auswahl aus der Auswertung)
let filter=null,nurMeine=false,nurFrei=false,teil='';
function filtern(){{
  const ids=nurMeine?sterne:filter;
  // Überblick: Detailkarten (data-detail) sind ausgeblendet; mit Sammlung, Auswahl oder Sternchen erscheinen alle passenden Karten
  root.classList.toggle('alle',!!ids||!!teil);
  document.querySelectorAll('.e[data-id]').forEach(el=>{{
    const c=byId[el.dataset.id]||{{}};
    el.classList.toggle('weg',(!!ids&&!ids.has(el.dataset.id))||(!!teil&&!(c.teile||[]).includes(teil))||(nurFrei&&wahlVon(el.dataset.id).length>0));
    el.classList.toggle('sternkarte',sterne.has(el.dataset.id));
    el.classList.toggle('gewaehlt',wahlVon(el.dataset.id).length>0);
  }});
  root.style.height='auto';
  H2=root.offsetHeight;
  apply();
}}
window.nachSternen=filtern;
// gewählte Karten bleiben auch im Überblick sichtbar; neu zeichnen nur, wenn sich die Wahl geändert hat
let wahlStand='';
window.nachWahl=()=>{{const s=CARDS.map(c=>c.id).filter(id=>wahlVon(id).length).join(',');if(nurFrei||s!==wahlStand){{wahlStand=s;filtern();}}}};
const fb=document.getElementById('frei');
if(fb)fb.onclick=()=>{{nurFrei=!nurFrei;fb.classList.toggle('an',nurFrei);fb.textContent=nurFrei?'alle Karten zeigen':'nur freie Karten';filtern();}};
const nb=document.getElementById('nurmeine');
nb.onclick=()=>{{nurMeine=!nurMeine;nb.classList.toggle('an',nurMeine);nb.textContent=nurMeine?'alle Karten zeigen':'nur meine Sternchen zeigen';filtern();}};
document.getElementById('senden').onclick=sendenOeffnen;
function ausHash(){{
  const m=location.hash.match(/zeige=([^&]*)/),box=document.getElementById('auswahl');
  const tm=location.hash.match(/teil=([^&]*)/);teil=tm&&TEILE_DEF[tm[1]]?tm[1]:'';
  const sw=document.getElementById('sammelwahl');if(sw)sw.value=teil;
  if(teil){{
    filter=null;box.textContent='';
    const n=CARDS.filter(c=>(c.teile||[]).includes(teil)).length;
    box.append(TEILE_DEF[teil].name+': alle '+n+(n===1?' Karte ':' Karten '));
    const a=document.createElement('a');a.href='#';a.textContent='zurück zum Überblick';
    a.onclick=e=>{{e.preventDefault();history.replaceState(null,'',location.pathname);ausHash();}};
    box.append(a);box.hidden=false;
  }} else if(m){{
    filter=new Set(decodeURIComponent(m[1]).split(',').filter(id=>byId[id]));
    const t=(location.hash.match(/titel=([^&]*)/)||[])[1];
    box.textContent='';
    box.append((t?decodeURIComponent(t)+': ':'Auswahl: ')+filter.size+(filter.size===1?' Karte':' Karten'));
    const a=document.createElement('a');a.href='#';a.textContent='alle Karten zeigen';
    a.onclick=e=>{{e.preventDefault();history.replaceState(null,'',location.pathname);ausHash();}};
    box.append(a);box.hidden=false;
  }} else {{ filter=null; box.hidden=true; }}
  filtern();
}}
const sw=document.getElementById('sammelwahl');
TEILE_REIHE.forEach(k=>{{const o=document.createElement('option');o.value=k;o.textContent='Sammlung: '+TEILE_DEF[k].name;sw.append(o);}});
sw.onchange=()=>{{if(sw.value)location.hash='teil='+sw.value;else{{history.replaceState(null,'',location.pathname);ausHash();}}}};
addEventListener('hashchange',ausHash);
sterneZeigen();ausHash();
</script>
</body>
</html>'''
index = re.sub(r'(assets/[a-z]+\.(?:js|css))"', r'\1?v=' + VERSION + '"', index)
open('wand.html', 'w', encoding='utf-8').write(index)

liste = f'''<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Quellen zuordnen – Zeitstrahl Georgianum</title>
<link href="https://fonts.googleapis.com/css2?family=Oswald:wght@500;600&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/seite.css">
</head>
<body class="liste">
<div id="bar"><b>Quellen und Exponate zuordnen</b><a class="btn hell" href="index.html">Startseite</a><a class="btn hell" href="zeitachse.html">Zeitachse</a><button id="senden" class="s-box" title="meine Sternchen: Spitzname und Stand"><span class="stern an">★</span><span class="s-zahl">0 / 55</span><span class="s-stand"></span></button><span class="w-box2 nur-wahl" hidden>meine Vertiefung <span class="w-zahl">0 / 4</span></span></div>
<nav id="material"><span>Material:</span><a href="https://claude.ai/artifact/7UXJfyc9WeGrsRvuawNncC" target="_blank" rel="noopener">Präsentation „350 Jahre Georgianum“</a><a href="https://claude.ai/artifact/9td645GXtb1Y8Rgsokz4aA" target="_blank" rel="noopener">Präsentation „Exponate und Kernaussagen“</a><a href="material/Exponatliste_mit_Fotos.xlsx" download>Exponatliste (Excel)</a></nav>
<main>
<section class="anleitung">
<h1>So geht's</h1>
<ol>
<li>Suche die Karte im Zeitstrahl, zu der deine Quelle oder dein Objekt passt. Jede Karte hat eine Nummer, z. B. <b>S-1811</b> (S = Schule, V = Vreden/Grenze, W = Welt).</li>
<li>Fotografiere die Quelle oder das Objekt: ganz im Bild, scharf, ohne Spiegelung. Bei Objekten einen Maßstab oder ein Lineal daneben legen.</li>
<li>Tippe auf <b>zuordnen</b> und dann auf <b>Foto hinzufügen</b>. Trag deinen Spitznamen oder deinen Namen und deine E-Mail-Adresse ein, schreib, was zu sehen ist und wo das Original liegt, und lade das Foto hoch.</li>
</ol>
<p class="nur-wahl" hidden>Zur Vertiefung wählst du vier Karten: Tippe auf <b>zuordnen</b>, trag oben im Fenster deinen Spitznamen oder deinen Namen und deine E-Mail-Adresse ein und tippe auf <b>Karte wählen</b>. Alle sehen dann, wer welche Karte bearbeitet.</p>
<p>Außerdem kannst du mit ☆ bis zu 55 Karten markieren, die für dich zentral sind. Deine Sternchen werden automatisch gespeichert und kommen direkt in die Auswertung.</p>
<p>Passt deine Quelle zu keiner Karte? Dann nimm die Nummer <b>NEU</b> und schreib dazu, welches Ereignis fehlt.</p>
</section>
<div class="filter">
<input id="q" type="search" placeholder="suchen, z. B. Stadtbrand oder 1938">
<select id="ep"><option value="">alle Epochen</option></select>
<select id="ln"><option value="">alle Spuren</option><option value="s">die Schule</option><option value="v">Vreden &amp; Grenze</option><option value="w">deutsche &amp; europäische Geschichte</option></select>
<select id="tf"><option value="">alle Sammlungen</option></select>
<select id="wf" class="nur-wahl" hidden><option value="">vergebene und freie Karten</option><option value="frei">nur freie Karten</option><option value="meine">nur meine Vertiefung</option><option value="vergeben">nur vergebene Karten</option></select>
</div>
<div id="list"></div>
</main>
{common}
<script>const CARDS={cards_json};</script>
<script src="assets/teile.js"></script>
<script src="assets/zuordnen.js"></script>
<script src="assets/skript-url.js"></script>
<script src="assets/sterne.js"></script>
<script src="assets/wahl.js"></script>
<script src="assets/kontext.js"></script>
<script>renderList();document.getElementById('senden').onclick=sendenOeffnen;</script>
</body>
</html>'''
liste = re.sub(r'(assets/[a-z]+\.(?:js|css))"', r'\1?v=' + VERSION + '"', liste)
open('karten.html', 'w', encoding='utf-8').write(liste)
open('assets/karten.js', 'w', encoding='utf-8').write('const CARDS=' + cards_json + ';\n')
print(len(cards), 'Karten')
import subprocess; subprocess.run([sys.executable, 'seiten.py', VERSION], check=True)
