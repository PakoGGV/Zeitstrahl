#!/usr/bin/env python3
"""Erzeugt index.html (Epochen-Übersicht) und zeitachse.html aus assets/karten.js.
Wird von build.py aufgerufen: python3 seiten.py VERSION"""
import html, json, sys

VERSION = sys.argv[1] if len(sys.argv) > 1 else '1'
CARDS = json.loads(open('assets/karten.js', encoding='utf-8').read().split('=', 1)[1].rstrip().rstrip(';'))

EPOCHEN = [
    # Schlüssel, von, bis, Titel, Leitfrage, Zeitfenster, Bild
    ('1677–1811', 1677, 1811, 'Franziskaner-Gymnasium', 'Bildung oder Mission: Wozu wurde die Schule gegründet?', 'Zeitfenster 1677', 'img/martialis1769.jpg'),
    ('1811–1820', 1811, 1820, 'Brand und Napoleon', 'Ohne Haus und ohne Orden: Wie überlebt eine Schule?', 'Zeitfenster 1811', 'img/stadtbrand1811.jpg'),
    ('1820–1879', 1820, 1879, 'preußisches Progymnasium', 'Der Staat übernimmt: geprüfte Lehrer, Schulaufsicht, Berechtigungen.', '', 'img/rektoratschule1822.jpg'),
    ('1879–1921', 1879, 1921, 'kirchliche Rektoratschule', 'Der Kulturkampf nimmt die Schule – und rettet sie.', '', 'img/klassenfoto1898.jpg'),
    ('1921–1933', 1921, 1933, 'öffentliche Stadtschule', 'Eine Schule für alle? Jungen und Mädchen, katholische, evangelische und jüdische Kinder.', 'Zeitfenster 1921', 'img/heimatfest1921.jpg'),
    ('1933–1945', 1933, 1945, 'Schule im Nationalsozialismus', 'Mitgemacht, weggesehen, widersprochen?', 'Zeitfenster 1938', 'img/postkarte-kirche.jpg'),
    ('1945–1965', 1945, 1965, 'Neubeginn und Neubau', 'Wie fängt eine Schule nach Diktatur und Krieg neu an?', 'Zeitfenster 1945/46', 'img/hj-heim1946.jpg'),
    ('1965–2000', 1965, 2000, 'Vollgymnasium, erstes Abitur', 'Bildungsexpansion: Vreden bekommt sein Abitur.', '', 'img/luftbild1977.jpg'),
    ('2000 → 2027', 2000, 2027, 'Europaschule und Zukunft', 'Und morgen?', '', 'img/atrium2015.jpg'),
]
FENSTER = [(1677.8, '1677', 'Gründung'), (1811.6, '1811', 'Stadtbrand'), (1921.25, '1921', 'Mädchen kommen'),
           (1938.85, '1938', 'Pogrom'), (1946.0, '1945/46', 'Neubeginn')]
MATERIAL = '''<nav id="material"><span>Material:</span><a href="https://claude.ai/artifact/7UXJfyc9WeGrsRvuawNncC" target="_blank" rel="noopener">Präsentation „350 Jahre Georgianum“</a><a href="https://claude.ai/artifact/9td645GXtb1Y8Rgsokz4aA" target="_blank" rel="noopener">Präsentation „Exponate und Kernaussagen“</a><a href="material/Exponatliste_mit_Fotos.xlsx" download>Exponatliste (Excel)</a></nav>'''
KOPF = '''<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<title>{titel}</title>
<link href="https://fonts.googleapis.com/css2?family=Oswald:wght@500;600&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/seite.css?v={v}">
</head>
'''
esc = html.escape
common = open('assets/zuordnen.html', encoding='utf-8').read() + open('assets/sterne.html', encoding='utf-8').read()
cards_json = json.dumps(CARDS, ensure_ascii=False).replace('<', '\\u003c')

# ---------- Startseite: Epochen-Übersicht ----------
kacheln = []
for i, (k, a, b, t, f, fe, img) in enumerate(EPOCHEN):
    n = sum(1 for c in CARDS if c['epoch'] == k)
    kacheln.append(f'''<a class="kachel" href="zeitachse.html#von={a - (2 if b - a < 15 else 4)}&bis={b + (2 if b - a < 15 else 4)}">
<div class="k-bild" style="background-image:url('{img}')"></div>
<div class="k-text"><div class="k-jahre">{esc(k)}</div><div class="k-titel">{esc(t)}</div><div class="k-frage">{esc(f)}</div>
<div class="k-fuss"><span>{n} Ereignisse</span>{f'<span class="k-fenster">{esc(fe)}</span>' if fe else ''}</div></div></a>''')

SAMMLUNGEN = json.load(open('daten/sammlungen.json', encoding='utf-8'))['sammlungen']
SAMMEL = ''.join(f'<a class="sammel-k" href="sammlung.html#{x["key"]}"><span class="sammel-ic" data-k="{x["key"]}"></span><b>{esc(x["titel"])}</b></a>' for x in SAMMLUNGEN)
index = KOPF.format(titel='zeit- und grenzenlos – 350 Jahre Georgianum', v=VERSION) + f'''<body class="start">
<header class="start-kopf">
<div><div class="s-ueber">Zeitstrahl zur Ausstellung im kult Vreden · Entwurf</div>
<h1>zeit- und grenzenlos</h1>
<p>350 Jahre Gymnasium Georgianum: die Schule, Vreden, der Kreis Borken und die Grenze, deutsche und europäische Geschichte – von 1677 bis heute.</p></div>
<a class="btn gross" href="zeitachse.html">ganze Zeitachse öffnen</a>
</header>
<main class="start-main">
<h2>neun Epochen – tippe eine an</h2>
<div class="kacheln">{''.join(kacheln)}</div>
<section class="einleitung">
<div class="e-text">
<div class="s-ueber">1677–2027</div>
<h2>warum wir mit den Toiletten anfangen</h2>
<p>Im November 2027 feiert das Gymnasium Georgianum sein 350-jähriges Bestehen. Aus diesem Anlass haben sich Schülerinnen und Schüler auf den Weg gemacht, unsere Schulgeschichte zu erzählen.</p>
<p>Zuerst haben sie überlegt, was eigentlich erzählenswert ist, und sich einen Überblick verschafft – zunächst im historischen Abriss unseres ehemaligen Schulleiters Dr. Hermann Terhalle. Hängen geblieben ist vor allem eines: In den ersten Schulräumen im Franziskanerkloster gab es keine Toilette.</p>
<p>Kann man sich in der Schulgeschichte auch mit Toiletten befassen? Wir haben jedenfalls damit angefangen. Die Toilette ist in der Schule ein Ort des Rückzugs und der Kommunikation – und ein Ort, an dem Grenzen überschritten werden. Für ein paar Minuten ist man der Aufsicht der Lehrkräfte entzogen und hat Privatsphäre. Man kann sich an den Wänden verewigen. Früher war sie der Raum für die schnelle Zigarette, heute ist sie der Raum für das Vapen. Im Winter ist es dort warm, ganze Gruppen ziehen sich zurück. Sie ist ein Ort des Widerstands gegen Lehrkräfte, die sie nicht als Treffpunkt akzeptieren wollen, ein Ort des Ungehorsams und des Regelverstoßes – bis hin zu Verschmutzung und Zerstörung. Und sie ist leider auch ein Ort von Übergriffen, etwa wenn mit dem Handy gefilmt wird.</p>
<p>Die Toilette zeigt im Kleinen, was unsere Schule ausmacht: einen grenzenlosen Ort, einen Ort des Grenzübertritts. Grenzgeschichten sind aber auch Geschichten internationaler Begegnung: Vreden liegt an der Grenze zu den Niederlanden, Menschen sind von hier nach dort gezogen und umgekehrt, Schülerinnen und Schüler begegnen sich im Austausch. Das ist der rote Faden unserer Schulgeschichte.</p>
</div>
<div class="e-mit">
<h2>schreiben Sie mit</h2>
<p>Sie sind hier zur Schule gegangen oder haben hier unterrichtet? Sie haben im Sekretariat, in der Hausmeisterei, in der Reinigung oder am Kiosk gearbeitet – oder für die Schule, in der Pflegschaft, im Förderverein, im Ehemaligenverein? Sie haben Ihre Kinder hier angemeldet? Sie wohnen nebenan und haben laute Abibälle, falsch geparkte Autos und das morgendliche Verkehrschaos ertragen? Sie waren als Austauschschülerin oder Austauschschüler, als Gast oder Partnerschule bei uns – diesseits oder jenseits der Grenze?</p>
<p>Dann ist ein Stück Georgianum auch Ihre Geschichte. Erzählen Sie sie uns: mit persönlichen Erinnerungen, mit Fotos von Ereignissen oder von Gegenständen, die Ihre Zeit mit dieser Schule geprägt haben. Für die Ausstellung ist jedes Exponat willkommen.</p>
<p>Besonders freuen wir uns über Toilettengeschichten, gern auch grenzüberschreitende. Alte Toilettenfotos sind äußerst selten – umso willkommener sind sie. Wir sammeln aber auch Toilettenfotos von jenseits der Grenze: Klokultur im Vergleich, volle Toiletten, zweckentfremdete Toiletten, Spuren an den Wänden. Bitte fotografieren Sie dabei keine Menschen.</p>
<p>Sie können überall auf diesen Seiten mitarbeiten und Ihre Spuren hinterlassen. Wir behalten uns vor, Beiträge redaktionell zu bearbeiten, gegenzulesen und zu entscheiden, welche Geschichten hier erzählt werden.</p>
<p class="klein">Lieber per E-Mail? <a href="mailto:1677@gymnasium-vreden.de">1677@gymnasium-vreden.de</a></p>
<div class="e-knoepfe"><a class="btn gross" href="erinnern.html">Erinnerung oder Foto einsenden</a><a class="btn hell" href="sammlung.html#toiletten">zur Sammlung „Toiletten“</a></div>
</div>
</section>
<h2>drei Ebenen</h2>
<div class="ebenen">
<div class="ebene s"><span><img src="img/ebenen/georg.svg" alt=""><img src="img/ebenen/ggv.svg" alt=""></span><b>die Schule</b></div>
<div class="ebene v"><span><img src="img/ebenen/vreden.svg" alt=""><img src="img/ebenen/kreis.svg" alt=""></span><b>Vreden · Kreis Borken · Grenze</b></div>
<div class="ebene w"><span><img src="img/ebenen/de.svg" alt=""><img src="img/ebenen/eu.svg" alt=""></span><b>Deutschland · Europa</b></div>
</div>
<h2>Sammlungen – mit einem Klick</h2>
<div class="sammel">{SAMMEL}</div>
<h2>Ausstellungsteile – wo findet man was im Raum?</h2>
<p class="klein">Die Symbole stehen auch auf den Karten. Tippe ein Symbol an, um alle passenden Ereignisse auf der Zeitachse zu sehen.</p>
<div class="legende" id="legende"></div>
<h2>weitere Ansichten</h2>
<div class="links-gross">
<a class="btn hell" href="wand.html">große Wand (alle Karten, zum Drucken)</a>
<a class="btn hell" href="karten.html">Kartenliste fürs Handy</a>
<a class="btn hell" href="auswertung.html">Sternchen auswerten</a>
<a class="btn hell" href="anmerkungen.html">Anmerkung schreiben</a>
<a class="btn hell" href="literatur.html">Literatur und Quellen</a>
<a class="btn hell" href="redaktion.html">Redaktion</a>
</div>
{MATERIAL}
<p class="klein">Entwurf: Inhalte teilweise ungeprüft, Bildrechte noch ungeklärt.</p>
</main>
<script>const CARDS={cards_json};</script>
<script src="assets/teile.js?v={VERSION}"></script>
<script src="assets/ebenen.js?v={VERSION}"></script>
<script>
const lg = document.getElementById('legende');
TEILE_REIHE.forEach(k => {{
  const n = CARDS.filter(c => (c.teile || []).includes(k)).length;
  const a = document.createElement('a'); a.className = 'leg'; a.href = 'zeitachse.html#teil=' + k;
  a.append(teilIcon(k, 40));
  const t = document.createElement('span'); t.innerHTML = '<b></b><small></small>';
  t.firstChild.textContent = TEILE_DEF[k].name; t.lastChild.textContent = n + (n === 1 ? ' Ereignis' : ' Ereignisse');
  a.append(t); lg.append(a);
}});
</script>
</body>
</html>'''
open('index.html', 'w', encoding='utf-8').write(index)

# ---------- Zoom-Zeitachse ----------
chips = ''.join(f'<button class="chip" data-von="{a}" data-bis="{b}">{esc(k)}</button>' for k, a, b, *_ in EPOCHEN)
meta = json.dumps({'epochen': [{'k': k, 'von': a, 'bis': b, 't': t} for k, a, b, t, *_ in EPOCHEN],
                   'fenster': [{'x': x, 'j': j, 't': t} for x, j, t in FENSTER]}, ensure_ascii=False)
achse = KOPF.format(titel='Zeitachse – zeit- und grenzenlos', v=VERSION) + f'''<body class="achse">
<div id="bar"><a class="btn hell" href="index.html">‹ Übersicht</a><b>Zeitachse</b>
<button id="z-minus" aria-label="herauszoomen">−</button><button id="z-plus" aria-label="hineinzoomen">+</button><button id="z-alles">ganze Zeit</button>
<button id="senden" class="s-box" title="meine Sternchen: Spitzname und Stand"><span class="stern an">★</span><span class="s-zahl">0 / 55</span><span class="s-stand"></span></button><button id="nurmeine">nur meine Sternchen zeigen</button>
<span class="w-box2 nur-wahl" hidden>meine Vertiefung <span class="w-zahl">0 / 4</span></span>
<a class="btn hell" href="wand.html">Wand</a><a class="btn hell" href="karten.html">Kartenliste</a><a class="btn hell" href="sammlung.html">Sammlungen</a></div>
<div id="chips">{chips}</div>
<div id="teileleiste"></div>
<div id="auswahl" hidden></div>
<div id="za" tabindex="0" aria-label="Zeitachse, zum Zoomen Mausrad, zwei Finger oder Plus und Minus">
<div id="za-baender"></div><div id="za-achse"></div><div id="za-karten"></div><div id="za-marken"></div><div id="za-spuren"></div>
</div>
<div id="za-hilfe">zoomen: zwei Finger, Mausrad oder + / − · verschieben: ziehen · Karte antippen für historischen Kontext, Fotos und Kartenwahl · Herausgezoomt siehst du nur die wichtigsten Ereignisse; <b>+3</b> heißt: hier liegen drei weitere.</div>
{common}
<script>const CARDS={cards_json};const ZA={meta};</script>
<script src="assets/teile.js?v={VERSION}"></script>
<script src="assets/ebenen.js?v={VERSION}"></script>
<script src="assets/zuordnen.js?v={VERSION}"></script>
<script src="assets/skript-url.js?v={VERSION}"></script>
<script src="assets/sterne.js?v={VERSION}"></script>
<script src="assets/wahl.js?v={VERSION}"></script>
<script src="assets/kontext.js?v={VERSION}"></script>
<script src="assets/zeitachse.js?v={VERSION}"></script>
</body>
</html>'''
open('zeitachse.html', 'w', encoding='utf-8').write(achse)
for name in ('literatur', 'sammlung', 'redaktion', 'erinnern'):
    t = open(f'vorlagen/{name}.html', encoding='utf-8').read().replace('{V}', VERSION).replace('{CARDS}', cards_json)
    open(f'{name}.html', 'w', encoding='utf-8').write(t)
print('Startseite und Zeitachse erzeugt')
