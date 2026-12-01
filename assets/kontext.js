// Historischer Kontext zu den Karten: freigegebene Texte (Google-Tabelle),
// sonst KI-Entwürfe aus daten/kontext.json. Vorschläge gehen an die Redaktion.
(function () {
  let ENTW = null, LIT = null, ALT = null, SERVER = null, laden = null;
  const json = u => fetch(u, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null);
  window.kontextDaten = function (neu) {
    if (laden && !neu) return laden;
    const url = (typeof SKRIPT_URL !== 'undefined' && SKRIPT_URL) ? SKRIPT_URL + '?art=kontext' : '';
    laden = Promise.all([json('daten/kontext.json'), json('daten/literatur.json'), json('daten/altbestand.json'), url ? json(url) : null])
      .then(([k, l, a, s]) => { ENTW = k; LIT = l; ALT = a; SERVER = s && s.ok && s.frei ? s : null; return { ENTW, LIT, ALT, SERVER }; });
    return laden;
  };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const datum = d => { const x = new Date(d); return isNaN(x) ? '' : x.toLocaleDateString('de-DE'); };

  // alle Literaturtitel (Projektliste + freigegebene Vorschläge)
  function literatur() {
    const l = [];
    if (LIT) LIT.gruppen.forEach(g => g.eintraege.forEach(e => l.push(e)));
    if (SERVER && SERVER.literatur) SERVER.literatur.forEach(e => l.push(e));
    return l;
  }
  function vollzitat(kurz) {
    const k = String(kurz || '').trim();
    const t = literatur().find(e => e.kurz && (e.kurz === k || k.startsWith(e.kurz)));
    return t ? t.zitat : '';
  }
  // Text mit [1] -> hochgestellte Ziffern
  function textMitBelegen(p, text) {
    String(text).split(/(\[\d+\])/).forEach(t => {
      const m = t.match(/^\[(\d+)\]$/);
      if (m) { const s = el('sup', 'k-n', m[1]); p.append(s); } else p.append(document.createTextNode(t));
    });
  }
  function aktuell(id) {
    if (SERVER && SERVER.frei && SERVER.frei[id]) {
      const f = SERVER.frei[id];
      return { text: f.text, belege: f.belege || [], lage: f.lage, hinweis: f.hinweis, frei: true, datum: f.datum };
    }
    if (ENTW && ENTW.karten && ENTW.karten[id]) return Object.assign({ frei: false }, ENTW.karten[id]);
    return null;
  }
  window.kontextAktuell = aktuell;

  function zeigen(id) {
    const box = document.getElementById('k-box'); if (!box) return;
    box.textContent = '';
    if (id === 'NEU') { box.hidden = true; return; }
    box.hidden = false;
    box.append(el('h3', '', 'historischer Kontext'));
    const inhalt = el('div'); box.append(inhalt);
    inhalt.append(el('p', 'k-leer', 'wird geladen …'));
    kontextDaten().then(() => fuellen(id, box, inhalt));
  }
  window.kontextZeigen = zeigen;

  function fuellen(id, box, inhalt) {
    inhalt.textContent = '';
    const k = aktuell(id);
    if (k) {
      const kopf = el('div', 'k-kopf');
      kopf.append(el('span', 'k-status ' + (k.frei ? 'frei' : 'entwurf'), k.frei ? 'freigegeben' + (k.datum ? ' am ' + datum(k.datum) : '') : 'Entwurf – noch nicht geprüft und freigegeben'));
      const lage = k.lage || 'unsicher';
      kopf.append(el('span', 'k-lage ' + (lage === 'gesichert' ? 'gut' : lage === 'unsicher' ? 'schlecht' : 'mittel'), 'Quellenlage: ' + lage));
      inhalt.append(kopf);
      const p = el('p', 'kx-text'); textMitBelegen(p, k.text); inhalt.append(p);
      if (k.belege && k.belege.length) {
        inhalt.append(el('div', 'k-zw', 'Belege'));
        const ol = el('ol', 'k-belege');
        k.belege.forEach(b => {
          const li = el('li');
          li.append(document.createTextNode(b.zitat + (b.seite ? ', ' + b.seite : '')));
          if (b.link) { li.append(' '); const a = el('a', '', 'Link'); a.href = b.link; a.target = '_blank'; a.rel = 'noopener'; li.append(a); }
          const v = vollzitat(b.zitat);
          if (v) li.append(el('span', 'k-voll', v));
          ol.append(li);
        });
        inhalt.append(ol);
      } else inhalt.append(el('p', 'k-warn', 'Ohne Beleg – dieser Text darf so nicht stehen bleiben.'));
      if (k.hinweis) { const h = el('p', 'k-hinweis'); h.append(el('b', '', 'unsicher oder offen: ')); h.append(k.hinweis); inhalt.append(h); }
      if (!k.frei && ENTW && ENTW.pruefhinweis) inhalt.append(el('p', 'k-pruef', ENTW.autor + ', Stand ' + datum(ENTW.stand) + '. ' + ENTW.pruefhinweis));
    } else {
      inhalt.append(el('p', 'k-leer', 'Zu dieser Karte gibt es noch keinen historischen Kontext. Schreib einen Vorschlag – immer mit Beleg.'));
    }
    const offen = SERVER && SERVER.offen && SERVER.offen[id];
    if (offen) inhalt.append(el('p', 'k-offen', offen === 1 ? 'Ein Vorschlag wartet auf die Freigabe.' : offen + ' Vorschläge warten auf die Freigabe.'));

    // passende Bücher aus dem Altbestand
    const buecher = ALT ? ALT.titel.filter(t => (t.karten || []).includes(id)) : [];
    if (buecher.length) {
      const d = el('details', 'k-alt'); d.append(el('summary', '', 'passende Bücher aus dem Altbestand (' + buecher.length + ')'));
      const ul = el('ul');
      buecher.forEach(b => { const li = el('li'); li.append(el('b', '', b.zitat)); li.append(el('span', '', ' – ' + b.warum)); li.append(el('span', 'k-voll', 'Quelle: ' + b.quelle + (b.verbleib ? ' · Verbleib laut Liste: ' + b.verbleib : '') + (b.empfehlung ? ' · Empfehlung: ' + b.empfehlung : ''))); ul.append(li); });
      d.append(ul); inhalt.append(d);
    }

    const kn = el('div', 'knoepfe');
    const bUeb = el('button', '', k ? 'Kontext überarbeiten' : 'Kontext vorschlagen');
    const bKi = el('button', 'grau', 'Entwurf mit KI vorbereiten');
    const aLit = el('a', 'btn grau', 'Literaturliste'); aLit.href = 'literatur.html';
    kn.append(bUeb, bKi, aLit); inhalt.append(kn);
    const meld = el('p', 'w-fehler'); inhalt.append(meld);
    bUeb.onclick = () => formular(id, k, inhalt, meld);
    bKi.onclick = () => kiAuftrag(id, k, meld);
  }

  function belegZeile(b) {
    const z = el('div', 'k-bz');
    const q = el('input'); q.placeholder = 'Quelle: Autor: Titel (Jahr) oder Archivsignatur'; q.value = b ? b.zitat : ''; q.setAttribute('list', 'k-litliste');
    const s = el('input'); s.placeholder = 'Seite(n)'; s.value = b ? (b.seite || '') : '';
    const l = el('input'); l.placeholder = 'Link (falls online)'; l.value = b ? (b.link || '') : ''; l.type = 'url';
    const x = el('button', 'grau k-weg', '×'); x.type = 'button'; x.title = 'Beleg entfernen'; x.onclick = () => z.remove();
    z.append(q, s, l, x); return z;
  }

  function formular(id, k, inhalt, meld) {
    if (inhalt.querySelector('.k-form')) return;
    const f = el('form', 'k-form');
    f.append(el('p', 'k-regel', 'Regeln: Jede Aussage braucht einen Beleg (Literatur mit Seitenzahl, Archivsignatur oder seriöse Online-Quelle). Was unsicher ist, kommt in das Feld „unsicher oder offen“. In der NS-Zeit werden Opfer mit Namen genannt, Täter nur mit ihrer Funktion. Dein Vorschlag erscheint erst nach der Freigabe.'));
    const lab = (t, e) => { const l = el('label', '', t); f.append(l, e); return e; };
    const name = lab('dein Name', el('input')); name.maxLength = 40;
    try { name.value = localStorage.getItem('zeitstrahl-wahl-name') || ''; } catch (e) {}
    const text = lab('Text (Belege im Text mit [1], [2] … kennzeichnen)', el('textarea')); text.value = k ? k.text : ''; text.maxLength = 6000;
    f.append(el('label', '', 'Belege'));
    const dl = el('datalist'); dl.id = 'k-litliste'; literatur().forEach(e => { const o = el('option'); o.value = e.kurz || e.zitat; dl.append(o); }); f.append(dl);
    const liste = el('div', 'k-bl'); f.append(liste);
    (k && k.belege && k.belege.length ? k.belege : [null]).forEach(b => liste.append(belegZeile(b)));
    const plus = el('button', 'grau', '+ weiterer Beleg'); plus.type = 'button'; plus.onclick = () => liste.append(belegZeile(null)); f.append(plus);
    const lage = lab('Quellenlage', el('select'));
    ['gesichert', 'teilweise unsicher', 'unsicher'].forEach(v => { const o = el('option', '', v); o.value = v; lage.append(o); });
    lage.value = k && k.lage ? k.lage : 'teilweise unsicher';
    const hinweis = lab('unsicher oder offen', el('textarea')); hinweis.className = 'kurz'; hinweis.value = k && k.hinweis ? k.hinweis : '';
    const kn = el('div', 'knoepfe');
    const senden = el('button', '', 'Vorschlag einreichen'); senden.type = 'submit';
    const ab = el('button', 'grau', 'abbrechen'); ab.type = 'button'; ab.onclick = () => f.remove();
    kn.append(senden, ab); f.append(kn);
    const fm = el('p', 'w-fehler'); f.append(fm);
    f.onsubmit = async e => {
      e.preventDefault();
      const belege = [...liste.querySelectorAll('.k-bz')].map(z => { const [q, s, l] = z.querySelectorAll('input'); return { zitat: q.value.trim(), seite: s.value.trim(), link: l.value.trim() }; }).filter(b => b.zitat);
      if (name.value.trim().length < 2) { fm.textContent = 'Bitte deinen Namen eintragen.'; return; }
      if (text.value.trim().length < 40) { fm.textContent = 'Der Text ist zu kurz.'; return; }
      if (!belege.length) { fm.textContent = 'Ohne Beleg geht es nicht: Bitte mindestens eine Quelle angeben.'; return; }
      if (belege.some(b => !b.seite && !b.link)) { fm.textContent = 'Bitte bei jedem Beleg eine Seitenzahl oder einen Link angeben.'; return; }
      if (!/\[\d+\]/.test(text.value)) { fm.textContent = 'Bitte im Text mit [1], [2] … zeigen, welche Aussage welcher Beleg stützt.'; return; }
      senden.disabled = true; fm.textContent = 'wird gesendet …';
      try {
        const r = await fetch(SKRIPT_URL, { method: 'POST', body: JSON.stringify({ aktion: 'kontext', karte: id, name: name.value.trim(), text: text.value.trim(), belege, lage: lage.value, hinweis: hinweis.value.trim(), grundlage: k ? (k.frei ? 'freigegeben' : 'ki-entwurf') : 'neu' }) });
        const d = await r.json();
        if (d.ok) { f.remove(); meld.textContent = ''; meld.className = 'ok'; meld.textContent = 'Danke! Der Vorschlag ist bei der Redaktion und erscheint nach der Freigabe.'; kontextDaten(true); }
        else { fm.textContent = d.fehler || 'Das hat nicht geklappt.'; senden.disabled = false; }
      } catch (err) { fm.textContent = 'Keine Verbindung. Bitte später noch einmal versuchen.'; senden.disabled = false; }
    };
    inhalt.insertBefore(f, meld);
    text.focus();
  }

  function kiAuftrag(id, k, meld) {
    const c = (typeof byId !== 'undefined' && byId[id]) || {};
    const lit = literatur().map(e => '- ' + e.zitat + (e.link ? ' ' + e.link : '')).join('\n');
    const bisher = k ? k.text + '\n' + (k.belege || []).map((b, i) => '[' + (i + 1) + '] ' + b.zitat + (b.seite ? ', ' + b.seite : '') + (b.link ? ', ' + b.link : '')).join('\n') : '(noch keiner)';
    const auftrag = [
      'Du hilfst bei einer Ausstellung zur Geschichte des Gymnasiums Georgianum in Vreden (gegründet 1677, Ausstellung „zeit- und grenzenlos“ im kult Vreden 2027).',
      'Schreibe einen historischen Kontext (80–150 Wörter) zu dieser Karte des Zeitstrahls:',
      'Karte ' + id + ' (' + (c.year || '') + '), Spur: ' + (c.laneName || '') + '. Text: ' + (c.text || ''),
      '',
      'Bisheriger Kontext:', bisher, '',
      'Regeln:',
      '1. Nur Tatsachen, die du belegen kannst. Erfinde nichts. Wenn du etwas nicht sicher weißt, lass es weg oder schreib ausdrücklich, dass es unsicher ist.',
      '2. Jede Aussage bekommt einen Beleg im Text: [1], [2] …',
      '3. Belege: vorrangig die Literatur unten mit Seitenzahl. Online nur seriöse Quellen (Archive, Landesportale wie LWL, Bundeszentrale für politische Bildung, Gesetzestexte) mit Link. Gib keine Seitenzahl an, die du nicht kennst.',
      '4. In der NS-Zeit werden Opfer mit Namen genannt, Täter nur mit ihrer Funktion.',
      '5. Schreib verständlich für Schülerinnen und Schüler ab Klasse 8, sachlich, ohne Wertungen ohne Beleg. Schreibweise: „Schülerinnen und Schüler“.',
      '',
      'Gib zurück: (a) den Text, (b) die Belegliste mit Nummern, (c) Quellenlage: gesichert / teilweise unsicher / unsicher, (d) was unsicher oder offen ist.',
      '', 'Vorhandene Literatur:', lit
    ].join('\n');
    const fertig = () => { meld.className = 'ok'; meld.textContent = 'Der Auftrag ist kopiert. Füge ihn in Claude oder ein anderes KI-Werkzeug ein. Prüf das Ergebnis an den Quellen, bevor du es mit „Kontext überarbeiten“ einreichst.'; };
    const kopieren = navigator.clipboard ? navigator.clipboard.writeText(auftrag) : Promise.reject();
    kopieren.then(fertig).catch(() => {
      const t = el('textarea'); t.value = auftrag; t.className = 'k-auftrag'; meld.after(t); t.select();
      meld.className = 'ok'; meld.textContent = 'Den Auftrag unten markieren und kopieren.';
    });
    window.open(auftrag.length < 6000 ? 'https://claude.ai/new?q=' + encodeURIComponent(auftrag) : 'https://claude.ai/new', '_blank', 'noopener');
  }
  kontextDaten();
})();
