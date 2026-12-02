"""Setzt das Schullogo oben rechts auf alle Seiten (idempotent).
Wird am Ende von seiten.py aufgerufen; ändert auch die von Hand gepflegten Seiten."""
import glob, re

SNIPPET = ('<a class="ggv-ecke" href="https://www.gymnasium-vreden.de" target="_blank" rel="noopener" '
           'title="Gymnasium Georgianum Vreden"><img src="img/logo-ggv-ecke.png" alt="Gymnasium Georgianum Vreden"></a>')

def schliessendes_div(s, start):
    tiefe = 0
    for m in re.finditer(r'<div\b|</div>', s[start:]):
        tiefe += 1 if m.group(0) == '<div' else -1
        if tiefe == 0:
            return start + m.start()
    return -1

for datei in glob.glob('*.html'):
    if datei.startswith('quelle-'):
        continue
    s = open(datei, encoding='utf-8').read()
    if 'class="ggv-ecke"' in s:
        continue
    i = s.find('<div id="bar"')
    if i >= 0:
        j = schliessendes_div(s, i)
        if j < 0:
            continue
        s = s[:j] + SNIPPET + s[j:]
    else:
        k = s.find('<header class="start-kopf">')
        if k < 0:
            continue
        k += len('<header class="start-kopf">')
        s = s[:k] + SNIPPET + s[k:]
    open(datei, 'w', encoding='utf-8').write(s)
