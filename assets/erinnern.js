// Erinnerung einsenden: Text und bis zu fünf Fotos gehen an das Google-Skript (aktion „erinnerung“).
// Alles bleibt privat, bis die Redaktion es freigibt.
(async function () {
  const $ = id => document.getElementById(id);
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const MAX = 5, MAIL = '1677@gymnasium-vreden.de';
  const bilder = [];   // {datei, url, was}

  // Sammlungen ins Auswahlfeld
  try {
    const d = await fetch('daten/sammlungen.json', { cache: 'no-store' }).then(r => r.json());
    d.sammlungen.forEach(s => { const o = el('option', '', s.titel.replace(/­/g, '')); o.value = s.key; $('e-sammlung').append(o); });
    const w = new URLSearchParams(location.search).get('sammlung');
    if (w) $('e-sammlung').value = w;
  } catch (e) {}

  function zeigen() {
    const box = $('e-bilder'); box.textContent = '';
    bilder.forEach((b, i) => {
      const z = el('div', 'e-bild');
      const im = el('img'); im.src = b.url; im.alt = ''; z.append(im);
      const r = el('div');
      const was = el('input'); was.placeholder = 'Was ist zu sehen? (Ort, Jahr, Anlass)'; was.maxLength = 300; was.value = b.was;
      was.oninput = () => { b.was = was.value; };
      const weg = el('button', 'grau', 'entfernen'); weg.type = 'button';
      weg.onclick = () => { URL.revokeObjectURL(b.url); bilder.splice(i, 1); zeigen(); };
      r.append(was, weg); z.append(r); box.append(z);
    });
    $('e-rechte-l').hidden = !bilder.length;
    document.querySelector('.e-datei').hidden = bilder.length >= MAX;
  }
  $('e-datei').onchange = e => {
    [...e.target.files].forEach(f => { if (bilder.length < MAX && /^image\//.test(f.type)) bilder.push({ datei: f, url: URL.createObjectURL(f), was: '' }); });
    e.target.value = ''; zeigen();
  };

  async function verkleinern(datei, max) {
    const url = URL.createObjectURL(datei);
    try {
      const img = await new Promise((ok, err) => { const i = new Image(); i.onload = () => ok(i); i.onerror = err; i.src = url; });
      const f = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * f); c.height = Math.round(img.naturalHeight * f);
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', 0.85);
    } finally { URL.revokeObjectURL(url); }
  }

  $('e-form').onsubmit = async ev => {
    ev.preventDefault();
    const m = $('e-meld'); m.className = 'w-fehler';
    const v = id => $(id).value.trim();
    if (v('e-text').length < 10 && !bilder.length) { m.textContent = 'Bitte schreiben Sie ein paar Sätze oder fügen Sie ein Foto hinzu.'; return; }
    if (v('e-name').length < 2) { m.textContent = 'Bitte geben Sie Ihren Namen an. Er wird nicht veröffentlicht.'; $('e-name').focus(); return; }
    if (v('e-mail') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('e-mail'))) { m.textContent = 'Die E-Mail-Adresse scheint nicht zu stimmen.'; $('e-mail').focus(); return; }
    if (!$('e-zustimmung').checked) { m.textContent = 'Bitte bestätigen Sie das Einverständnis.'; return; }
    if (bilder.length && !$('e-rechte').checked) { m.textContent = 'Bitte bestätigen Sie, dass Sie die Fotos weitergeben dürfen.'; return; }
    if (!SKRIPT_URL) { m.textContent = 'Das Einsenden ist gerade nicht möglich. Bitte schreiben Sie an ' + MAIL + '.'; return; }
    const b = $('e-los'); b.disabled = true;
    try {
      const fotos = [];
      for (let i = 0; i < bilder.length; i++) {
        m.className = 'note'; m.textContent = 'Foto ' + (i + 1) + ' von ' + bilder.length + ' wird vorbereitet …';
        fotos.push({ bild: await verkleinern(bilder[i].datei, 1600), was: bilder[i].was.trim() });
      }
      m.textContent = 'wird gesendet …';
      const r = await fetch(SKRIPT_URL, { method: 'POST', body: JSON.stringify({
        aktion: 'erinnerung', titel: v('e-titel'), text: v('e-text'), zeitraum: v('e-zeit'), sammlung: $('e-sammlung').value,
        bezug: $('e-bezug').value, name: v('e-name'), mail: v('e-mail'), anzeige: v('e-anzeige'), web: $('e-web').value,
        zustimmung: $('e-zustimmung').checked, bildrechte: $('e-rechte').checked, bilder: fotos }) });
      const a = await r.json();
      if (!a.ok) { m.className = 'w-fehler'; m.textContent = a.fehler || 'Das hat nicht geklappt.'; b.disabled = false; return; }
      bilder.forEach(x => URL.revokeObjectURL(x.url));
      $('e-form').hidden = true; $('e-danke').hidden = false; scrollTo(0, 0);
    } catch (err) {
      m.className = 'w-fehler';
      m.textContent = 'Das hat nicht geklappt. Bitte versuchen Sie es später noch einmal oder schreiben Sie an ' + MAIL + '.';
      b.disabled = false;
    }
  };
})();
