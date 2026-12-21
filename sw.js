// Service Worker des Passwortschutzes: liefert die verschlüsselten Dateien (*.enc) entschlüsselt aus.
// Den Schlüssel legt zugang.html nach richtiger Passworteingabe in IndexedDB ab (nicht auslesbar).
const DB = 'zeitstrahl-zugang', STORE = 'schluessel';
const TYPEN = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8',
  json: 'application/json; charset=utf-8', svg: 'image/svg+xml', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png',
  gif: 'image/gif', webp: 'image/webp', txt: 'text/plain; charset=utf-8', pdf: 'application/pdf', mp3: 'audio/mpeg', mp4: 'video/mp4',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };
const OFFEN = ['sw.js', 'zugang.json', 'zugang.html'];
let schluessel = null;

function db() {
  return new Promise((ok, fehler) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => ok(r.result); r.onerror = () => fehler(r.error);
  });
}
async function holen() {
  if (schluessel) return schluessel;
  const d = await db();
  const wert = await new Promise(ok => { const r = d.transaction(STORE).objectStore(STORE).get('k'); r.onsuccess = () => ok(r.result || null); r.onerror = () => ok(null); });
  if (wert && (wert instanceof ArrayBuffer || ArrayBuffer.isView(wert))) {
    schluessel = await crypto.subtle.importKey('raw', wert, { name: 'AES-GCM' }, false, ['decrypt']);
  } else {
    schluessel = wert;   // ältere Anmeldung: gespeicherter CryptoKey
  }
  return schluessel;
}
async function loeschen() {
  schluessel = null;
  const d = await db();
  await new Promise(ok => { const t = d.transaction(STORE, 'readwrite'); t.objectStore(STORE).delete('k'); t.oncomplete = ok; t.onerror = ok; });
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => { if (e.data === 'neu-laden') schluessel = null; if (e.data === 'abmelden') e.waitUntil(loeschen()); });

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const basis = new URL(self.registration.scope);
  if (e.request.method !== 'GET' || url.origin !== basis.origin || !url.pathname.startsWith(basis.pathname)) return;
  let pfad = url.pathname.slice(basis.pathname.length);
  if (pfad === '' || pfad.endsWith('/')) pfad += 'index.html';
  if (OFFEN.includes(pfad) || pfad.endsWith('.enc')) return;
  e.respondWith(ausliefern(e.request, pfad));
});

async function ausliefern(anfrage, pfad) {
  let k = null;
  try { k = await holen(); } catch (err) { k = null; }
  if (!k) return fetch(anfrage);
  const r = await fetch(new URL(pfad + '.enc', self.registration.scope), { cache: 'no-cache' });
  if (!r.ok) return fetch(anfrage);
  const daten = new Uint8Array(await r.arrayBuffer());
  try {
    const klar = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: daten.slice(0, 12) }, k, daten.slice(12));
    const endung = (pfad.split('.').pop() || '').toLowerCase();
    return new Response(klar, { status: 200, headers: { 'Content-Type': TYPEN[endung] || 'application/octet-stream', 'Cache-Control': 'no-cache' } });
  } catch (err) {
    await loeschen();          // Passwort wurde geändert: neu anmelden
    return fetch(anfrage);
  }
}
