#!/usr/bin/env python3
"""Erzeugt index.html (Epochen-Übersicht) und zeitachse.html aus assets/karten.js.
Wird von build.py aufgerufen: python3 seiten.py VERSION"""
import html, json, sys

VERSION = sys.argv[1] if len(sys.argv) > 1 else '1'
CARDS = json.loads(open('assets/karten.js', encoding='utf-8').read().split('=', 1)[1].rstrip().rstrip(';'))

EPOCHEN = [
    # Schlüssel, von, bis, Titel, Leitfrage, Zeitfenster, Bild
    ('1677–1811', 1677, 1811, 'Franziskaner-Gymnasium', 'Bildung oder Mission: Wozu wurde die Schule gegründet?', 'Zeitfenster 1677', 'img/epochen/1677-alternative-vreden.jpg'),
    ('1811–1820', 1811, 1820, 'Brand und Napoleon', 'Ohne Haus und ohne Orden: Wie überlebt eine Schule?', 'Zeitfenster 1811', 'img/epochen/stadtbrand1811.jpg'),
    ('1820–1879', 1820, 1879, 'preußisches Progymnasium', 'Der Staat übernimmt: geprüfte Lehrer, Schulaufsicht, Berechtigungen.', '', 'img/epochen/rektoratschule1822.jpg'),
    ('1879–1921', 1879, 1921, 'kirchliche Rektoratschule', 'Der Kulturkampf nimmt die Schule – und rettet sie.', '', 'img/epochen/klassenfoto1898.jpg'),
    ('1921–1933', 1921, 1933, 'öffentliche Stadtschule', 'Eine Schule für alle? Jungen und Mädchen, katholische, evangelische und jüdische Kinder.', 'Zeitfenster 1921', 'img/epochen/heimatfest1921.jpg'),
    ('1933–1945', 1933, 1945, 'Schule im Nationalsozialismus', 'Mitgemacht, weggesehen, widersprochen?', 'Zeitfenster 1938', 'img/epochen/postkarte-kirche.jpg'),
    ('1945–1965', 1945, 1965, 'Neubeginn und Neubau', 'Wie fängt eine Schule nach Diktatur und Krieg neu an?', 'Zeitfenster 1945/46', 'img/epochen/hj-heim1946.jpg'),
    ('1965–2000', 1965, 2000, 'Vollgymnasium, erstes Abitur', 'Bildungsexpansion: Vreden bekommt sein Abitur.', '', 'img/epochen/luftbild1977.jpg'),
    ('2000 → 2027', 2000, 2027, 'Europaschule und Zukunft', 'Und morgen?', '', 'img/epochen/atrium-neu.jpg'),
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
def sammel_kachel(s):
    k = s['key']
    t = s['titelbild']
    n = sum(1 for c in CARDS if k in c.get('teile', []))
    anzahl = f'{n} {"Karte" if n == 1 else "Karten"} auf dem Zeitstrahl'
    kontext = '<span>Kontextmotiv</span>' if t.get('ersatzmotiv') else ''
    return f'''<a class="kachel sammlung-kachel" href="sammlung.html#{esc(k)}"><div class="k-bild"><img src="{esc(t['bild'])}" alt="{esc(t['alt'])}" loading="lazy" decoding="async" style="object-position:{esc(t.get('pos','center'))}"></div><div class="k-text"><div class="k-titel sammlung-titel">{esc(s['titel'].replace(chr(173),''))}</div><div class="sammlung-marke"><span class="sammel-ic klein" data-k="{esc(k)}"></span>Sammlung</div><div class="k-frage">{esc(t['frage'])}</div><div class="k-fuss"><span>{anzahl}</span>{kontext}</div></div></a>'''
SAMMEL = ''.join(sammel_kachel(s) for s in SAMMLUNGEN)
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
<div class="e-start">
<div class="sticker sticker-logo"><img src="img/logo-350-ausstellung.png" alt="350 Jahre Georgianum in Vreden – Ausstellung im kult Westmünsterland, November 2027 bis März 2028"></div>
<div class="s-ueber">1677–2027</div>
<p class="e-lead">Dieser Zeitstrahl ist unsere Werkstatt. Hier wächst die Geschichte des Georgianums von 1677 bis 2027, und aus ihr entsteht die Ausstellung „zeit- und grenzenlos“: ab dem 12. November 2027 bis März 2028 im kult Westmünsterland in Vreden. Bis dahin ist noch viel zu tun – und Sie sind eingeladen, mitzubauen.</p>
</div>
<h2>und es gab keine Toiletten</h2>
<p>Um 1810 beschwert sich ein Bericht über die Schulräume im Vredener Franziskanerkloster: „Die Abtritte mangeln noch immer.“ Noch immer! Wie sich die Schüler bis dahin beholfen haben, verrät die Quelle nicht. Wir wollen es auch gar nicht so genau wissen.</p>
<p>Als sich Schülerinnen und Schüler für das Jubiläum durch 350 Jahre Schulgeschichte gearbeitet haben, ist genau dieser Satz hängen geblieben. Nicht die Gründungsurkunde, nicht die Lateinprüfungen, sondern das fehlende Klo. Und je länger wir darüber nachgedacht haben, desto klarer wurde: Das ist kein Witz, das ist ein Schlüssel.</p>
<p>Die Schultoilette ist der heimliche Mittelpunkt jeder Schule. Hier wird geflüstert, gelästert und getröstet. Hier wurde früher heimlich geraucht, heute wird gedampft. An den Wänden stehen Liebeserklärungen, Bandnamen und Abiturjahrgänge. Es ist der einzige Raum, in den keine Lehrkraft folgt, ein Ort, an dem Grenzen überschritten werden – leider manchmal auch solche, die niemand überschreiten darf.</p>
<p>Grenzen überschreiten kann das Georgianum seit 350 Jahren. Vreden liegt an der Grenze, und die Grenze lief immer mitten durch die Schule. Schon im 18. Jahrhundert kamen die meisten auswärtigen Schüler aus Holland, aus Amsterdam nach Groeteken „besonders zahlreich“. 1825 zogen die Niederländer wegen eines niederländischen Gesetzes geschlossen ab, 1833 kamen sie zurück und stellten bald mehr als die Hälfte der Schüler. Heute geht es zum Austausch nach Hulst, Nieuwegein und Hengelo und bis nach Trondheim. Und jeden Dezember schaut der Sinterklaas vorbei – verdächtig oft mit dem Gesicht von jemandem aus dem Niederländisch-Leistungskurs.</p>
<p>Klo und Grenze sind die beiden Fäden, an denen wir 350 Jahre Schulgeschichte aufziehen. Was dazwischen hängt, wissen Sie vielleicht besser als jedes Archiv.</p>
</div>
<div class="e-mit">
<h2>schreiben Sie mit</h2>
<p>Archive sind geduldig, aber lückenhaft. Über den Abistreich Ihres Jahrgangs, das Lehrerzimmer der Siebzigerjahre oder die erste Liebe auf dem Schulhof schweigen sie. Sie nicht.</p>
<p>Sie haben hier gelernt, gepaukt oder auch mal geschwänzt? Unterrichtet, korrigiert, Pausenaufsicht geführt? Im Sekretariat, in der Hausmeisterei, in der Reinigung oder am Kiosk den Laden zusammengehalten? Sie wohnen nebenan und haben jeden Abiball aus der ersten Reihe miterlebt, ob Sie wollten oder nicht? Sie waren Austauschgast, Gastfamilie oder Partnerschule, diesseits oder jenseits der Grenze? Dann fehlt uns Ihre Geschichte.</p>
<p>Erzählen Sie sie, in ein paar Sätzen, mit einem alten Foto, einem Zeugnis oder einer Eintrittskarte. Und ja: Wir sammeln ausdrücklich Toilettengeschichten und Klofotos – nicht nur vom Georgianum, sondern ausdrücklich auch von anderen Schulen, am liebsten aus dem Grenzgebiet, diesseits und jenseits der Grenze. Wie sieht das Schulklo in Winterswijk, Enschede oder Stadtlohn aus? Alte Klofotos sind so selten wie ein ruhiger letzter Schultag, jedes einzelne ist ein Schatz. Inschriften, Kuriositäten, Klokultur im Vergleich: alles willkommen. Nur bitte ohne Menschen auf dem Bild.</p>
<p>Wir lesen jede Einsendung, bearbeiten sie behutsam und schalten sie dann frei. Vielleicht hängt Ihre Geschichte im November 2027 in der Ausstellung im kult.</p>
<p class="klein">Lieber per E-Mail? <a href="mailto:1677@gymnasium-vreden.de">1677@gymnasium-vreden.de</a></p>
<div class="e-knoepfe"><a class="btn gross" href="erinnern.html">Erinnerung oder Foto einsenden</a><a class="btn hell" href="sammlung.html#toiletten">zur Sammlung „Toiletten“</a></div>
</div>
</section>
<h2>Sammlungen – mit einem Klick</h2>
<p class="klein">Jede Sammlung ist zugleich ein Teil der Ausstellung im Raum. Ihr Symbol steht auch auf den Karten der Zeitachse und der großen Wand.</p>
<div class="kacheln sammlungs-kacheln">{SAMMEL}</div>

<h2>drei Ebenen</h2>
<div class="ebenen">
<div class="ebene s"><span><img src="img/ebenen/ggv.svg" alt="Logo des Gymnasiums Georgianum"></span><b>die Schule</b></div>
<div class="ebene v"><span><img src="img/ebenen/vreden.svg" alt="Wappen der Stadt Vreden"><img src="img/ebenen/kreis.svg" alt=""><img src="img/ebenen/euregio.svg" alt="Logo der EUREGIO"></span><b>Vreden · Kreis Borken · Grenze</b></div>
<div class="ebene w"><span><img src="img/ebenen/de.svg" alt=""><img src="img/ebenen/eu.svg" alt=""></span><b>Deutschland · Europa</b></div>
</div>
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
<div id="za-hilfe">zoomen: zwei Finger, Mausrad oder + / − · verschieben: ziehen · Karte antippen für historischen Kontext, Fotos und Kartenwahl · Herausgezoomt siehst du nur die wichtigsten Ereignisse; jeder Punkt unter einer Spur ist ein weiteres – antippen zeigt es, noch einmal antippen öffnet die Karte. Alle weiteren Ereignisse erscheinen, wenn du oben eine Sammlung wählst.</div>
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

import subprocess as _sp, sys as _sys
_sp.run([_sys.executable, 'logo_ecke.py'], check=True)
