# Symbole der drei Ebenen (vereinfacht nach den Blasonierungen)
# erzeugt img/ebenen/*.svg und assets/ebenen.js und trägt die Symbole
# in die Spurtitel der Wand (quelle-Main.dc.html) ein.
import os, re, json, math

def schild(inhalt, rand='#1d2433'):
    pfad = 'M2 2H38V24C38 36 29 43 20 46C11 43 2 36 2 24Z'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 48" width="40" height="48">'
            f'<defs><clipPath id="c"><path d="{pfad}"/></clipPath></defs>'
            f'<g clip-path="url(#c)">{inhalt}</g>'
            f'<path d="{pfad}" fill="none" stroke="{rand}" stroke-width="2"/></svg>')

def sterne_eu():
    s = []
    for i in range(12):
        a = math.radians(i * 30)
        cx, cy = 30 + 12 * math.sin(a), 20 - 12 * math.cos(a)
        pts = []
        for j in range(10):
            r = 2.6 if j % 2 == 0 else 1.05
            b = math.radians(j * 36)
            pts.append(f'{cx + r * math.sin(b):.2f},{cy - r * math.cos(b):.2f}')
        s.append(f'<polygon points="{" ".join(pts)}" fill="#ffcc00"/>')
    return ''.join(s)

# Maueranker: senkrechte Stange mit gespaltenen Enden
def anker(x):
    return (f'<g fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round">'
            f'<path d="M{x} 15V29"/><path d="M{x-3} 13.5L{x} 16L{x+3} 13.5"/><path d="M{x-3} 30.5L{x} 28L{x+3} 30.5"/></g>')

SYMBOLE = {
    # heiliger Georg: Georgskreuz wie auf der Schulfahne von 1905
    'georg': ('der heilige Georg (Georgskreuz)', schild(
        '<rect width="40" height="48" fill="#fff"/><rect x="16" y="0" width="8" height="48" fill="#c8102e"/>'
        '<rect x="0" y="16" width="40" height="8" fill="#c8102e"/>')),
    'ggv': ('Logo des Gymnasiums Georgianum',
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48">'
        '<rect x="1" y="1" width="46" height="46" rx="9" fill="#fff" stroke="#1d2433" stroke-width="2"/>'
        '<text x="24" y="30" text-anchor="middle" font-family="Georgia,\'Times New Roman\',serif" '
        'font-size="21" font-weight="700" fill="#d98a2b" letter-spacing="-.5">ggv.</text></svg>'),
    # Vreden: von Silber zu Blau gespalten, vorn schwarzes Kreuz, hinten goldener Balken (ohne Schildhalter)
    'vreden': ('Wappen der Stadt Vreden (vereinfacht)', schild(
        '<rect width="20" height="48" fill="#fff"/><rect x="20" width="20" height="48" fill="#1f4e9c"/>'
        '<rect x="8.5" y="0" width="4" height="48" fill="#111"/><rect x="0" y="16" width="20" height="4" fill="#111"/>'
        '<rect x="20" y="17" width="20" height="9" fill="#f2c200"/>')),
    # Kreis Borken: in Gold ein roter Balken mit drei silbernen Mauerankern
    'kreis': ('Wappen des Kreises Borken (vereinfacht)', schild(
        '<rect width="40" height="48" fill="#f2c200"/><rect x="0" y="12" width="40" height="21" fill="#c8102e"/>'
        + anker(10) + anker(20) + anker(30))),
    'de': ('Flagge der Bundesrepublik Deutschland',
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 30" width="50" height="30">'
        '<rect width="50" height="10" fill="#000"/><rect y="10" width="50" height="10" fill="#dd0000"/>'
        '<rect y="20" width="50" height="10" fill="#ffcc00"/>'
        '<rect x=".5" y=".5" width="49" height="29" fill="none" stroke="rgba(0,0,0,.35)"/></svg>'),
    'eu': ('Flagge der Europäischen Union',
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40" width="60" height="40">'
        '<rect width="60" height="40" fill="#003399"/>' + sterne_eu() + '</svg>'),
}

import base64
def bild(datei, w, h):
    b64 = base64.b64encode(open(datei, 'rb').read()).decode()
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
            f'<image href="data:image/png;base64,{b64}" width="{w}" height="{h}"/></svg>')
LOGO = open('img/logo-georg-1677.svg', encoding='utf-8').read()
SYMBOLE['georg'] = ('der heilige Georg als Reiter – Logo-Entwurf „1677“', LOGO)
SYMBOLE['ggv'] = ('Logo des Gymnasiums Georgianum', bild('img/ebenen/logo-ggv.png', 290, 112))
SYMBOLE['vreden'] = ('Wappen der Stadt Vreden', bild('img/ebenen/wappen-vreden.png', 120, 158))

EBENEN = {'s': ['georg', 'ggv'], 'v': ['vreden', 'kreis'], 'w': ['de', 'eu']}

def eindeutig(svg, praefix):
    # clipPath-IDs pro Einbettung eindeutig machen
    return svg.replace('id="c"', f'id="{praefix}"').replace('url(#c)', f'url(#{praefix})')

if __name__ == '__main__':
    os.makedirs('img/ebenen', exist_ok=True)
    for k, (titel, svg) in SYMBOLE.items():
        open(f'img/ebenen/{k}.svg', 'w', encoding='utf-8').write(svg)
    open('assets/ebenen.js', 'w', encoding='utf-8').write(
        '// erzeugt von ebenen.py\nconst EBENEN_SYM = ' + json.dumps(
            {e: [{'k': k, 't': SYMBOLE[k][0]} for k in ks] for e, ks in EBENEN.items()},
            ensure_ascii=False) + ';\n')
    src = open('quelle-Main.dc.html', encoding='utf-8').read()
    src = re.sub(r'<span class="esym">.*?</span><!--/esym-->', '', src, flags=re.S)
    for e, ks in EBENEN.items():
        sym = ''.join(f'<i title="{SYMBOLE[k][0]}">{eindeutig(SYMBOLE[k][1], "c" + k)}</i>' for k in ks)
        src, n = re.subn(rf'(<div class="lane {e}"[^>]*>\s*<div class="lab"[^>]*>)',
                         rf'\1<span class="esym">{sym}</span><!--/esym-->', src, count=1)
        assert n == 1, e
    if '.esym{' not in src:
        src = src.replace('.lab small{', '.esym{display:flex;gap:10px;align-items:center;margin:4px 0 10px}'
                          '.esym i{display:inline-flex;background:rgba(255,255,255,.92);border-radius:8px;padding:4px}'
                          '.esym svg{height:44px;width:auto;display:block}\n.lab small{', 1)
    open('quelle-Main.dc.html', 'w', encoding='utf-8').write(src)
    print('ok')
