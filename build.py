#!/usr/bin/env python3
"""Baut die GitHub-Seiten aus der Design-Datei Main.dc.html.

1. Vergibt jeder Ereigniskarte (class="e" mit Jahreszahl) eine feste Kartennummer
   (data-id), falls sie noch keine hat, und schreibt sie in die Quelldatei zurück.
2. Erzeugt index.html (Zeitstrahl-Wand) und karten.html (Kartenliste fürs Handy).

Aufruf: python3 build.py PFAD/ZU/Main.dc.html
"""
import html, json, re, sys

SRC = sys.argv[1]
BLOBS = {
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
}
EPOCHS = ['1677–1811', '1811–1820', '1820–1879', '1879–1921',
          '1921–1945', '1945–1965', '1965–2000', '2000 → 2027']
LANES = {'s': ('S', 'die Schule'), 'v': ('V', 'Vreden, Kreis Borken & die Grenze'),
         'w': ('W', 'deutsche & europäische Geschichte')}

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
            text = re.sub(r'<span class="(t|pc)">[^<]*</span>', '', cm.group(4))
            text = re.sub(r'<svg.*?</svg>', '', text, flags=re.S)
            text = html.unescape(re.sub(r'<[^>]+>', '', text)).replace('§', '').strip()
            cards.append({'id': cm.group(2), 'lane': lane, 'laneName': LANES[lane][1],
                          'epoch': EPOCHS[min(ci, len(EPOCHS) - 1)], 'year': html.unescape(cm.group(3)),
                          'text': text, 'open': bool(cm.group(1))})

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
<div id="bar"><b>zeit- und grenzenlos · Zeitstrahl</b><span class="note">Entwurf, Inhalte teilweise ungeprüft, Bildrechte noch ungeklärt.</span>
<button id="fit">ganz zeigen</button><button id="full">Originalgröße</button><a class="btn hell" href="karten.html">Quellen zuordnen (Kartenliste)</a><a class="btn hell" href="anmerkungen.html">Anmerkung schreiben</a>
<span class="s-box"><span class="stern an">★</span><span class="s-zahl">0 / 45</span></span><button id="nurmeine">nur meine Sternchen</button><button id="senden">Sternchen senden</button><a class="btn hell" href="auswertung.html">Auswertung</a>
<span class="w-box2 nur-wahl" hidden>meine Vertiefung <span class="w-zahl">0 / 4</span></span><button id="frei" class="nur-wahl" hidden>nur freie Karten</button></div>
<div id="auswahl" hidden></div>
<nav id="material"><span>Material:</span><a href="https://claude.ai/artifact/7UXJfyc9WeGrsRvuawNncC" target="_blank" rel="noopener">Präsentation „350 Jahre Georgianum“</a><a href="https://claude.ai/artifact/9td645GXtb1Y8Rgsokz4aA" target="_blank" rel="noopener">Präsentation „Exponate und Kernaussagen“</a><a href="material/Exponatliste_mit_Fotos.xlsx" download>Exponatliste (Excel)</a></nav>
<div id="tipp">Tipp: Tippe auf eine Karte, um ihr eine Quelle oder ein Exponat zuzuordnen. Mit ☆ markierst du bis zu 45 Karten, die für dich zentral sind.<span class="nur-wahl" hidden> In dem Fenster kannst du außerdem vier Karten zur Vertiefung wählen.</span></div>
<div id="wrap"><div id="sizer"><div id="stage">{body}</div></div></div>
{common}
<script>const CARDS={cards_json};</script>
<script src="assets/zuordnen.js"></script>
<script src="assets/sterne.js"></script>
<script src="assets/wahl.js"></script>
<script>
const W=7240,H=7620,stage=document.getElementById('stage'),sizer=document.getElementById('sizer');
let mode='fit',H2=H;
const root=stage.firstElementChild;
function apply(){{const k=mode==='fit'?Math.min((innerWidth-32)/W,1):1;stage.style.transform='scale('+k+')';sizer.style.width=W*k+'px';sizer.style.height=H2*k+'px';}}
document.getElementById('fit').onclick=()=>{{mode='fit';apply()}};
document.getElementById('full').onclick=()=>{{mode='full';apply()}};
addEventListener('resize',apply);
document.querySelectorAll('.e[data-id]').forEach(el=>{{
  const b=document.createElement('span');b.className='kid';b.textContent=el.dataset.id;el.prepend(b);
  el.prepend(sternKnopf(el.dataset.id));
  el.append(wahlAbzeichen(el.dataset.id));
  el.append(fotoAbzeichen(el.dataset.id));
  el.addEventListener('click',()=>openCard(el.dataset.id));
}});
// Filter: nur bestimmte Karten zeigen (eigene Sternchen oder Auswahl aus der Auswertung)
let filter=null,nurMeine=false,nurFrei=false;
function filtern(){{
  const ids=nurMeine?sterne:filter;
  document.querySelectorAll('.e[data-id]').forEach(el=>{{
    el.classList.toggle('weg',(!!ids&&!ids.has(el.dataset.id))||(nurFrei&&wahlVon(el.dataset.id).length>0));
    el.classList.toggle('sternkarte',sterne.has(el.dataset.id));
  }});
  const klein=!!ids||nurFrei;
  root.style.height=klein?'auto':H+'px';
  H2=klein?root.offsetHeight:H;
  apply();
}}
window.nachSternen=filtern;
window.nachWahl=()=>{{if(nurFrei)filtern();}};
const fb=document.getElementById('frei');
if(fb)fb.onclick=()=>{{nurFrei=!nurFrei;fb.classList.toggle('an',nurFrei);fb.textContent=nurFrei?'alle Karten zeigen':'nur freie Karten';filtern();}};
const nb=document.getElementById('nurmeine');
nb.onclick=()=>{{nurMeine=!nurMeine;nb.classList.toggle('an',nurMeine);nb.textContent=nurMeine?'alle Karten zeigen':'nur meine Sternchen';filtern();}};
document.getElementById('senden').onclick=sendenOeffnen;
function ausHash(){{
  const m=location.hash.match(/zeige=([^&]*)/),box=document.getElementById('auswahl');
  if(m){{
    filter=new Set(decodeURIComponent(m[1]).split(',').filter(id=>byId[id]));
    const t=(location.hash.match(/titel=([^&]*)/)||[])[1];
    box.textContent='';
    box.append((t?decodeURIComponent(t)+': ':'Auswahl: ')+filter.size+' Karten');
    const a=document.createElement('a');a.href='#';a.textContent='alle Karten zeigen';
    a.onclick=e=>{{e.preventDefault();history.replaceState(null,'',location.pathname);ausHash();}};
    box.append(a);box.hidden=false;
  }} else {{ filter=null; box.hidden=true; }}
  filtern();
}}
addEventListener('hashchange',ausHash);
sterneZeigen();ausHash();
</script>
</body>
</html>'''
index = re.sub(r'(assets/[a-z]+\.(?:js|css))"', r'\1?v=' + VERSION + '"', index)
open('index.html', 'w', encoding='utf-8').write(index)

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
<div id="bar"><b>Quellen und Exponate zuordnen</b><a class="btn hell" href="index.html">zur Zeitstrahl-Wand</a><span class="s-box"><span class="stern an">★</span><span class="s-zahl">0 / 45</span></span><button id="senden">Sternchen senden</button><span class="w-box2 nur-wahl" hidden>meine Vertiefung <span class="w-zahl">0 / 4</span></span></div>
<nav id="material"><span>Material:</span><a href="https://claude.ai/artifact/7UXJfyc9WeGrsRvuawNncC" target="_blank" rel="noopener">Präsentation „350 Jahre Georgianum“</a><a href="https://claude.ai/artifact/9td645GXtb1Y8Rgsokz4aA" target="_blank" rel="noopener">Präsentation „Exponate und Kernaussagen“</a><a href="material/Exponatliste_mit_Fotos.xlsx" download>Exponatliste (Excel)</a></nav>
<main>
<section class="anleitung">
<h1>So geht's</h1>
<ol>
<li>Suche die Karte im Zeitstrahl, zu der deine Quelle oder dein Objekt passt. Jede Karte hat eine Nummer, z. B. <b>S-1811</b> (S = Schule, V = Vreden/Grenze, W = Welt).</li>
<li>Fotografiere die Quelle oder das Objekt: ganz im Bild, scharf, ohne Spiegelung. Bei Objekten einen Maßstab oder ein Lineal daneben legen.</li>
<li>Tippe auf <b>zuordnen</b>, kopiere die Vorlage und öffne TaskCards.</li>
<li>Lege in der Spalte der passenden Epoche eine neue Karte an: Titel = Kartennummer, Foto anhängen, Vorlage einfügen und ausfüllen.</li>
</ol>
<p class="nur-wahl" hidden>Zur Vertiefung wählst du vier Karten: Tippe auf <b>zuordnen</b>, trag oben im Fenster deinen Spitznamen ein und tippe auf <b>Karte wählen</b>. Alle sehen dann, wer welche Karte bearbeitet.</p>
<p>Außerdem kannst du mit ☆ bis zu 45 Karten markieren, die für dich zentral sind. Mit „Sternchen senden“ gibst du deine Auswahl als Link weiter.</p>
<p>Passt deine Quelle zu keiner Karte? Dann nimm die Nummer <b>NEU</b> und schreib dazu, welches Ereignis fehlt.</p>
</section>
<div class="filter">
<input id="q" type="search" placeholder="suchen, z. B. Stadtbrand oder 1938">
<select id="ep"><option value="">alle Epochen</option></select>
<select id="ln"><option value="">alle Spuren</option><option value="s">die Schule</option><option value="v">Vreden &amp; Grenze</option><option value="w">deutsche &amp; europäische Geschichte</option></select>
<select id="wf" class="nur-wahl" hidden><option value="">vergebene und freie Karten</option><option value="frei">nur freie Karten</option><option value="meine">nur meine Vertiefung</option><option value="vergeben">nur vergebene Karten</option></select>
</div>
<div id="list"></div>
</main>
{common}
<script>const CARDS={cards_json};</script>
<script src="assets/zuordnen.js"></script>
<script src="assets/sterne.js"></script>
<script src="assets/wahl.js"></script>
<script>renderList();document.getElementById('senden').onclick=sendenOeffnen;</script>
</body>
</html>'''
liste = re.sub(r'(assets/[a-z]+\.(?:js|css))"', r'\1?v=' + VERSION + '"', liste)
open('karten.html', 'w', encoding='utf-8').write(liste)
open('assets/karten.js', 'w', encoding='utf-8').write('const CARDS=' + cards_json + ';\n')
print(len(cards), 'Karten')
