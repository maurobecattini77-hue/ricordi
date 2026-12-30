'use strict';
/* Ricordi: le foto della cartella Immagini di Dropbox, da scorrere a schermo intero.
   Sola lettura: l'app chiede a Dropbox solo i permessi per guardare. */
const CHIAVE = '5ucmog9oykczn6x';
const RADICE = '/Immagini';
const API = 'https://api.dropboxapi.com', CONTENUTI = 'https://content.dropboxapi.com', PERMESSO = 'https://www.dropbox.com/oauth2/authorize';
const QUI = new URL('./', location.href.split(/[?#]/)[0]).href;
const FOTO = /\.(jpe?g|png|webp|gif|bmp|tiff?|heic|heif|dng|cr2)$/i, FILMATI = /\.(mp4|m4v|mov|webm|3gp)$/i, VECCHI = /\.(avi|mpe?g|wmv|mts|mkv|flv)$/i, SUONI = /\.(opus|ogg|oga|mp3|m4a|aac|wav|amr)$/i, TESTI = /\.txt$/i, MOSTRABILI = /\.(jpe?g|png|webp|gif|bmp)$/i;

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const ordine = new Intl.Collator('it', { numeric: true, sensitivity: 'base' });
const pausa = ms => new Promise(ok => setTimeout(ok, ms));
const quante = n => n === 1 ? '1 foto' : n.toLocaleString('it-IT') + ' foto';
const conta = r => r?.v && r.v === r.n ? r.n.toLocaleString('it-IT') + ' video' : quante(r?.n || 0);
const SEGNI = {
  indietro: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  condividi: '<svg viewBox="0 0 24 24"><circle cx="6" cy="12" r="2.6"/><circle cx="17.5" cy="5.5" r="2.6"/><circle cx="17.5" cy="18.5" r="2.6"/><path d="M8.3 10.7l6.9-3.9M8.3 13.3l6.9 3.9"/></svg>',
  cerca: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
  altro: '<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="19" r="1" fill="currentColor"/></svg>',
  cartella: '<svg class="vuota" viewBox="0 0 24 24"><path d="M3.5 7a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/></svg>',
  chiudi: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  via: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5z"/></svg>',
  pausa: '<svg viewBox="0 0 24 24"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/></svg>',
  voce: '<svg class="vuota" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>',
  chat: '<svg viewBox="0 0 24 24"><path d="M20.5 12a7.5 7.5 0 0 1-7.5 7.5H4l1.8-2.9A7.5 7.5 0 0 1 11 4.5h2a7.5 7.5 0 0 1 7.5 7.5zM9 10.5h6.5M9 14h4"/></svg>',
  calendario: '<svg viewBox="0 0 24 24"><rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10.5h16M8.5 3v4M15.5 3v4"/></svg>',
  aggiorna: '<svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 6.3M20 5v6h-6"/></svg>',
  telefono: '<svg viewBox="0 0 24 24"><rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>',
  copia: '<svg viewBox="0 0 24 24"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M12 6.5v8.5M8.8 12l3.2 3.2 3.2-3.2"/></svg>',
  tante: '<svg viewBox="0 0 24 24"><path d="M7.5 3.5H18A2.5 2.5 0 0 1 20.5 6v10.5"/><rect x="3.5" y="7" width="13.5" height="13.5" rx="2.5"/><path d="M7 13.8l2.4 2.4 4.2-4.6"/></svg>',
  spunta: '<svg viewBox="0 0 24 24"><path d="M5.5 12.5l4.3 4.3 8.7-9.3"/></svg>',
  spazio: '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/></svg>',
  riquadro: '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="9.5" rx="2" fill="currentColor"/><rect x="3.5" y="16.5" width="7" height="4" rx="1.2"/><rect x="13.5" y="16.5" width="7" height="4" rx="1.2"/></svg>',
  senza: '<svg viewBox="0 0 24 24"><rect x="3.5" y="4" width="7" height="6.5" rx="1.4"/><rect x="13.5" y="4" width="7" height="6.5" rx="1.4"/><rect x="3.5" y="13.5" width="7" height="6.5" rx="1.4"/><rect x="13.5" y="13.5" width="7" height="6.5" rx="1.4"/></svg>',
  stacca: '<svg viewBox="0 0 24 24"><path d="M14 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5M4 12h11M11 8l4 4-4 4"/></svg>'
};

/* ---------- memoria del telefono ---------- */
let banco;
function apriBanco() {
  return banco ||= new Promise((ok, no) => {
    const r = indexedDB.open('ricordi', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('cose');
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  });
}
async function leggi(k) { const d = await apriBanco(); return new Promise((ok, no) => { const r = d.transaction('cose').objectStore('cose').get(k); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); }
async function scrivi(k, v) { const d = await apriBanco(); return new Promise((ok, no) => { const t = d.transaction('cose', 'readwrite'); v === undefined ? t.objectStore('cose').delete(k) : t.objectStore('cose').put(v, k); t.oncomplete = () => ok(); t.onerror = () => no(t.error); }); }

/* ---------- permesso di Dropbox ---------- */
let permesso = null, rinnovo = null;
const b64url = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function chiediPermesso() {
  const prova = b64url(crypto.getRandomValues(new Uint8Array(48))), stato = b64url(crypto.getRandomValues(new Uint8Array(16)));
  localStorage.setItem('ricordi-prova', JSON.stringify({ prova, stato }));
  const impronta = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(prova)));
  location.href = PERMESSO + '?' + new URLSearchParams({ client_id: CHIAVE, response_type: 'code', code_challenge: impronta, code_challenge_method: 'S256', token_access_type: 'offline', redirect_uri: QUI, state: stato, locale: 'it' });
}
async function gettone(corpo) {
  let r;
  try { r = await fetch(API + '/oauth2/token', { method: 'POST', body: new URLSearchParams({ client_id: CHIAVE, ...corpo }) }); }
  catch { throw { rete: true }; }
  if (!r.ok) throw r.status < 500 ? { scaduto: true, testo: await r.text() } : { rete: true };
  const d = await r.json();
  permesso = { a: d.access_token, fino: Date.now() + (d.expires_in - 120) * 1000, r: d.refresh_token || permesso.r };
  await scrivi('permesso', permesso);
}
async function valido(forza) {
  if (!permesso) throw { scaduto: true };
  if (forza || Date.now() > permesso.fino) await (rinnovo ||= gettone({ grant_type: 'refresh_token', refresh_token: permesso.r }).finally(() => rinnovo = null));
  return permesso.a;
}
async function chiama(url, { arg, corpo, segnale } = {}) {
  for (let giro = 0, rifatto = false; ; giro++) {
    const h = { Authorization: 'Bearer ' + await valido() };
    if (arg) h['Dropbox-API-Arg'] = JSON.stringify(arg);
    if (corpo !== undefined) h['Content-Type'] = 'application/json';
    let r;
    try { r = await fetch(url, { method: 'POST', headers: h, body: corpo === undefined ? undefined : JSON.stringify(corpo), signal: segnale }); }
    catch (e) { if (e.name === 'AbortError') throw e; if (giro < 2 && navigator.onLine) { await pausa(500 * (giro + 1)); continue; } throw { rete: true }; }
    if (r.ok) return r;
    if (r.status === 401 && !rifatto) { rifatto = true; await valido(true); continue; }
    if ((r.status === 429 || r.status >= 500) && giro < 6) { await pausa(1000 * Math.min(20, +r.headers.get('Retry-After') || giro + 1)); continue; }
    if (r.status === 401) throw { scaduto: true };
    throw { stato: r.status, testo: await r.text() };
  }
}

/* ---------- indice delle cartelle ---------- */
let tolte = 0, cartelle = new Map(), file = new Map(), cursore = null, completo = false, leggendo = false, senzaRete = false;
let figli = new Map(), dentro = new Map(), riassunto = new Map(), suoni = new Map(), testi = new Map();
const radice = RADICE.toLowerCase();
const madre = p => p.slice(0, p.lastIndexOf('/'));
function dataDalNome(n) {
  const m = /(?:^|\D)((?:19|20)\d\d)[-_.]?(\d\d)[-_.]?(\d\d)(?:\D|$)/.exec(n);
  if (!m || +m[2] < 1 || +m[2] > 12 || +m[3] < 1 || +m[3] > 31) return 0;
  return Date.UTC(+m[1], m[2] - 1, +m[3]);
}
const veroFile = n => n[0] !== '.';
function metti(voci) {
  let cambi = 0;
  for (const v of voci) {
    const k = v.path_lower; if (!k) continue;
    if (v['.tag'] === 'folder') { const c = cartelle.get(k); if (!c || c.n !== v.name) { cartelle.set(k, { k, n: v.name }); cambi++; } }
    else if (v['.tag'] === 'file') {
      const x = VECCHI.test(v.name), f = x || FILMATI.test(v.name); const a = SUONI.test(v.name), t = TESTI.test(v.name); if (!veroFile(v.name) || !f && !a && !t && !FOTO.test(v.name)) continue;
      const c = file.get(k); if (c && c.r === v.rev) continue;
      file.set(k, { k, id: v.id, n: v.name, r: v.rev, t: Date.parse(v.client_modified) || 0, s: v.size, f, x, ...(a && { a }), ...(t && { c: true }) }); cambi++;
    } else if (v['.tag'] === 'deleted') {
      if (file.delete(k)) { cambi++; tolte++; }
      if (cartelle.has(k)) { tolte++; cartelle.delete(k); cambi++; const q = k + '/'; for (const x of cartelle.keys()) if (x.startsWith(q)) cartelle.delete(x); for (const x of file.keys()) if (x.startsWith(q)) file.delete(x); }
    }
  }
  return cambi;
}
/* il riquadro iniziale: la cartella che ha scelto lui (e una sua foto, per ritrovarla se in Dropbox cambia nome); null = nessun riquadro, undefined = mai scelto */
let riquadro;
const nelRiquadro = () => riquadro && riquadro.k !== radice && cartelle.has(riquadro.k) ? riquadro.k : '';
function segnaRiquadro(k) {
  const f = riassunto.get(k)?.cop, r = { k }; if (f?.k.startsWith(k + '/')) { r.id = f.id; r.su = f.k.slice(k.length + 1).split('/').length; }
  return r;
}
function segueRiquadro(trovate) {
  const f = riquadro?.id && completo && !cartelle.has(riquadro.k) && trovate.get(riquadro.id); if (!f) return;
  let q = f.k; for (let i = 0; i < riquadro.su; i++) q = madre(q);
  if (q.length > radice.length && cartelle.has(q)) { riquadro = { ...riquadro, k: q }; scrivi('riquadro', riquadro).catch(() => {}); }
}
/* finche' non sceglie lui ci va, una volta sola, la cartella con le foto scattate per ultime (date scritte nei nomi); poi non cambia piu' da sola */
function primoRiquadro() {
  let g = '', u = 0;
  for (const [k, l] of dentro) {
    if (!cartelle.has(k) || k === radice || !riassunto.get(k)?.cop) continue;
    let ult = 0, tot = 0; for (const f of l) { const d = dataDalNome(f.n); if (d) { tot++; if (d > ult) ult = d; } }
    if ((tot >= l.length * .6 || tot >= 5) && ult > u) { u = ult; g = k; }
  }
  riquadro = g ? segnaRiquadro(g) : null; scrivi('riquadro', riquadro).catch(() => {});
}
/* le copertine scelte da lui: cartella -> foto (il suo numero in Dropbox) e quanti piani piu' su sta la cartella */
let scelte = new Map();
const salvaScelte = () => scrivi('copertine', [...scelte]);
function mettiScelte(trovate) {
  for (const [k, s] of [...scelte]) {
    const f = trovate.get(s.id); if (!f) continue;
    let q = k;
    if (!f.k.startsWith(k + '/')) { /* foto spostata, o cartella che in Dropbox ha cambiato nome: allora la scelta la segue */
      if (!completo || cartelle.has(k)) continue;
      q = f.k; for (let i = 0; i < s.su; i++) q = madre(q);
      if (q.length <= radice.length || scelte.has(q) || !cartelle.has(q)) continue;
      scelte.delete(k); scelte.set(q, s); salvaScelte().catch(() => {});
    }
    const r = riassunto.get(q); if (r) r.cop = f;
  }
}
function riassumi() {
  const cercate = new Set([...scelte.values()].map(s => s.id)), trovate = new Map(); if (riquadro?.id) cercate.add(riquadro.id);
  figli = new Map(); dentro = new Map(); riassunto = new Map(); suoni = new Map(); testi = new Map();
  for (const c of cartelle.values()) { if (c.k === radice) continue; const m = madre(c.k); (figli.get(m) || figli.set(m, []).get(m)).push(c); }
  for (const f of file.values()) { if (cercate.has(f.id)) trovate.set(f.id, f); const m = madre(f.k); if (f.a || f.c) { const q = f.a ? suoni : testi; (q.get(m) || q.set(m, []).get(m)).push(f); continue; } (dentro.get(m) || dentro.set(m, []).get(m)).push(f); }
  for (const [k, l] of dentro) {
    let ultima = 0, prima = null, film = null, nv = 0;
    for (const f of l) { const d = dataDalNome(f.n) || f.t; if (d > ultima) ultima = d; if (f.f) { nv++; if (!film || f.n < film.n) film = f; } else if (!prima || f.n < prima.n) prima = f; }
    for (let p = k; p.length >= radice.length; p = madre(p)) {
      const r = riassunto.get(p) || riassunto.set(p, { n: 0, v: 0, ultima: 0, cop: null, film: null }).get(p);
      r.n += l.length; r.v += nv; if (film && (ultima > r.ultima || !r.film)) r.film = film; if (prima && (ultima > r.ultima || !r.cop)) r.cop = prima; if (ultima > r.ultima) r.ultima = ultima;
      if (p === radice) break;
    }
  }
  for (const r of riassunto.values()) r.cop ||= r.film;
  mettiScelte(trovate); segueRiquadro(trovate);
}
const fotoDi = p => { const l = dentro.get(p) || []; if (!l.ordinata) { l.sort((a, b) => ordine.compare(a.n, b.n)); l.ordinata = true; } return l; };
const cartelleDi = p => (figli.get(p) || []).slice().sort((a, b) => ordine.compare(a.n, b.n));
const salvaIndice = () => scrivi('indice', { cartelle: [...cartelle.values()], file: [...file.values()], cursore, completo, v: 2 }).catch(() => {});

let rilettura = false;
async function leggiDropbox() {
  if (leggendo) return; leggendo = true; senzaRete = false; disegnaStato(); let visti = !cursore && file.size ? new Set() : null; rilettura = !!visti;
  try {
    if (!cursore) {
      const r = await (await chiama(API + '/2/files/list_folder', { corpo: { path: RADICE, limit: 2000 } })).json();
      metti(r.entries); riassumi(); disegna(true);
    }
    let r, giri = 0, nuovi = visti ? 1 : 0;
    do {
      try { r = await (await chiama(API + (cursore ? '/2/files/list_folder/continue' : '/2/files/list_folder'), { corpo: cursore ? { cursor: cursore } : { path: RADICE, recursive: true, limit: 2000 } })).json(); }
      catch (e) { if (e.stato === 409 && cursore && /reset/.test(e.testo)) { cursore = visti = null; completo = false; cartelle.clear(); file.clear(); continue; } throw e; }
      let c = metti(r.entries); cursore = r.cursor; giri++;
      if (visti) { for (const v of r.entries) visti.add(v.path_lower); if (!r.has_more) { for (const q of [file, cartelle]) for (const k of [...q.keys()]) if (!visti.has(k) && k !== radice) { q.delete(k); tolte++; c++; } visti = null; } }
      nuovi += c; if (c) { riassumi(); disegna(true); }
      if (giri % 6 === 0 && r.has_more && !visti) await salvaIndice();
      if (!r.has_more) { const primo = !completo; completo = true; if (primo) riassumi(); if (nuovi || primo) await salvaIndice(); nuovi = 0; }
    } while (!cursore || r.has_more);
  } catch (e) {
    if (e.scaduto) { permesso = null; await scrivi('permesso'); leggendo = false; return benvenuto('Dropbox chiede di nuovo il permesso.'); }
    if (visti) cursore = null;
    senzaRete = !!e.rete; if (!e.rete) { console.error(e); guasto = 'Dropbox non ha risposto come doveva. Riprova fra poco con Aggiorna.'; }
  }
  leggendo = rilettura = false; disegna(true);
}
/* una cartella aperta prima che la lettura (o la rilettura) sia finita si legge subito da sola */
async function leggiCartella(p) {
  if (completo && !rilettura || p === radice) return;
  try {
    let r = await (await chiama(API + '/2/files/list_folder', { corpo: { path: p, limit: 2000 } })).json(), c = metti(r.entries);
    while (r.has_more) { r = await (await chiama(API + '/2/files/list_folder/continue', { corpo: { cursor: r.cursor } })).json(); c += metti(r.entries); }
    if (c) { riassumi(); disegna(true); }
  } catch {}
}

/* ---------- foto piccole ---------- */
const nomeCassa = 'ricordi-piccole-1', nomeGrandi = 'ricordi-grandi-1';
const chiaveFoto = (f, m) => QUI + '_foto/' + encodeURIComponent(f.id + '-' + f.r + (m ? '-m' : ''));
const piccole = new Map(), attese = new Map(); let coda = [], inCorso = 0, sveglia = 0;
/* sul telefono restano solo le ultime foto guardate: oltre il tetto le piu' vecchie si buttano da sole, anche mentre si scorre */
const TETTI = { [nomeCassa]: 60e6, [nomeGrandi]: 150e6 }; let nuovi = 0, sfoltendo = false;
const conserva = async (cassa, f, blob, m) => {
  try { await (await caches.open(cassa)).put(chiaveFoto(f, m), new Response(blob, { headers: { peso: String(blob.size) } })); } catch {}
  nuovi += blob.size; if (nuovi > TETTI[nomeGrandi] / 8) { nuovi = 0; sfoltisci(); }
};
const dallaCassa = async (cassa, f, m) => { try { const r = await (await caches.open(cassa)).match(chiaveFoto(f, m)); return r ? await r.blob() : null; } catch { return null; } };
function piccola(f, m) {
  const k = f.id + f.r + (m ? 'm' : ''), gia = piccole.get(k);
  if (gia) { piccole.delete(k); piccole.set(k, gia); return Promise.resolve(gia); }
  if (attese.has(k)) return attese.get(k).p;
  let ok; const p = new Promise(x => ok = x), a = { p, ok, f, k, m: !!m };
  attese.set(k, a);
  dallaCassa(nomeCassa, f, m).then(b => { if (b) return arrivata(a, b); coda.push(a); clearTimeout(sveglia); sveglia = setTimeout(spedisci, 25); });
  return p;
}
function arrivata(a, blob) {
  attese.delete(a.k);
  if (!blob) return a.ok(null);
  const u = URL.createObjectURL(blob); piccole.set(a.k, u);
  if (piccole.size > 1500) { const [k, v] = piccole.entries().next().value; piccole.delete(k); URL.revokeObjectURL(v); }
  a.ok(u);
}
/* anteprime dei video: le prepara Dropbox dal primo istante; se li' e' buio, o se non ci riesce, si prende un'immagine piu' avanti nel filmato */
const luce = s => { const c = document.createElement('canvas'); c.width = c.height = 24; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(s, 0, 0, 24, 24); const d = x.getImageData(0, 0, 24, 24).data; let t = 0; for (let i = 0; i < d.length; i += 4) t += d[i] + d[i + 1] + d[i + 2]; return t / 1728; };
const fotogrammi = new Map(); let filaFilm = Promise.resolve();
function fotogramma(f) {
  const k = f.id + f.r; if (fotogrammi.has(k)) return fotogrammi.get(k);
  const p = filaFilm.then(() => cercaFotogramma(f)); filaFilm = p; fotogrammi.set(k, p); return p;
}
async function cercaFotogramma(f) {
  const v = document.createElement('video'), PUNTI = [.12, .3, .5, .7]; let i = 0, fine = 0;
  try {
    const { link } = await (await chiama(API + '/2/files/get_temporary_link', { corpo: { path: f.id } })).json();
    return await new Promise(ok => {
      fine = setTimeout(ok, 15000, null); v.muted = v.playsInline = true; v.crossOrigin = 'anonymous'; v.preload = 'metadata'; v.onerror = () => ok(null);
      v.onloadedmetadata = () => { v.currentTime = v.duration * PUNTI[0]; };
      v.onseeked = () => {
        try {
          if (luce(v) < 28) { if (++i < PUNTI.length) v.currentTime = v.duration * PUNTI[i]; else ok(null); return; }
          const s = Math.min(1, 1280 / Math.max(v.videoWidth, v.videoHeight)), c = document.createElement('canvas'); c.width = v.videoWidth * s; c.height = v.videoHeight * s;
          c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); c.toBlob(ok, 'image/jpeg', .85);
        } catch { ok(null); }
      };
      v.src = link;
    });
  } catch { return null; } finally { clearTimeout(fine); v.onerror = v.onseeked = v.onloadedmetadata = null; v.removeAttribute('src'); v.load(); }
}
async function schiarisci(f, b) {
  if (f.x) return b;
  if (b) try { const m = await createImageBitmap(b), l = luce(m); m.close(); if (l >= 14) return b; } catch {}
  return await fotogramma(f) || b;
}
async function spedisci() {
  while (inCorso < 4 && coda.length) {
    const m = coda[coda.length - 1].m, gruppo = []; for (let i = coda.length - 1; i >= 0 && gruppo.length < 25; i--) if (coda[i].m === m) gruppo.push(...coda.splice(i, 1)); inCorso++;
    (async () => {
      try {
        const r = await (await chiama(CONTENUTI + '/2/files/get_thumbnail_batch', { corpo: { entries: gruppo.map(a => ({ path: a.f.id, format: 'jpeg', size: m ? 'w480h320' : 'w256h256', mode: 'fitone_bestfit' })) } })).json();
        gruppo.forEach((a, i) => {
          const e = r.entries[i], dai = b => { arrivata(a, b); if (b) conserva(nomeCassa, a.f, b, m); }; if (!e || e['.tag'] !== 'success') return a.f.f ? schiarisci(a.f, null).then(dai) : dai(null);
          const s = atob(e.thumbnail), b = new Uint8Array(s.length); for (let j = 0; j < s.length; j++) b[j] = s.charCodeAt(j);
          const blob = new Blob([b], { type: 'image/jpeg' }); a.f.f ? schiarisci(a.f, blob).then(dai) : dai(blob);
        });
      } catch { gruppo.forEach(a => arrivata(a, null)); }
      inCorso--; spedisci();
    })();
  }
}
const vedetta = new IntersectionObserver(v => { for (const x of v) if (x.isIntersecting) { vedetta.unobserve(x.target); metteFoto(x.target); } }, { rootMargin: '700px 0px' });
async function metteFoto(i) {
  const f = file.get(i.dataset.f); if (!f) return;
  const u = await piccola(f, i.dataset.m); if (u) { i.onload = () => i.classList.add('pronta'); i.src = u; }
  if (i.dataset.m === '2') try { const b = await scaricaGrande(f); if (b && i.isConnected) { const g = URL.createObjectURL(b), n = new Image(); n.src = g; await n.decode(); i.src = g; i.classList.add('pronta'); setTimeout(() => URL.revokeObjectURL(g), 60000); } } catch {}
}
async function sfoltisci() {
  if (sfoltendo) return; sfoltendo = true;
  for (const n of [nomeCassa, nomeGrandi]) try {
    const c = await caches.open(n), k = await c.keys(), pesi = await Promise.all(k.map(async x => +(await c.match(x))?.headers.get('peso') || (n === nomeGrandi ? 1e6 : 15e3)));
    let tot = pesi.reduce((a, b) => a + b, 0); if (tot <= TETTI[n]) continue;
    for (let i = 0; i < k.length && tot > TETTI[n] * .85; i++) { await c.delete(k[i]); tot -= pesi[i]; }
  } catch {}
  sfoltendo = false;
}

/* ---------- foto grandi ---------- */
const grandi = new Map(), arrivo = new Map(); let voluti = [], quandoArriva = () => {};
function voglio(lista) {
  voluti = lista.filter(f => f && !f.f);
  for (const [k, a] of arrivo) if (!voluti.some(f => f.id + f.r === k)) a.abort();
  pompa();
}
function pompa() {
  for (const f of voluti) {
    if (arrivo.size >= 3) return;
    const k = f.id + f.r; if (grandi.has(k) || arrivo.has(k)) continue;
    const a = new AbortController(); arrivo.set(k, a);
    scaricaGrande(f, a.signal).then(b => {
      grandi.set(k, b ? URL.createObjectURL(b) : ''); if (b) quandoArriva(f, grandi.get(k));
      for (const [x, u] of grandi) { if (grandi.size <= 18) break; if (!voluti.some(v => v.id + v.r === x)) { grandi.delete(x); if (u) URL.revokeObjectURL(u); } }
    }).catch(() => {}).finally(() => { if (arrivo.get(k) === a) arrivo.delete(k); if (!a.signal.aborted) setTimeout(pompa, grandi.has(k) ? 0 : 1500); else pompa(); });
  }
}
async function scaricaGrande(f, segnale) {
  const c = await dallaCassa(nomeGrandi, f); if (c) return c;
  let b;
  try { b = await (await chiama(CONTENUTI + '/2/files/get_thumbnail_v2', { arg: { resource: { '.tag': 'path', path: f.id }, format: 'jpeg', size: 'w2048h1536', mode: 'fitone_bestfit' }, segnale })).blob(); }
  catch (e) { if (e.stato !== 409) throw e; if (f.f) b = null; else if (!MOSTRABILI.test(f.n)) return null; else b = await originale(f, segnale); }
  if (f.f && !(b = await schiarisci(f, b))) return null;
  if (segnale?.aborted) throw new DOMException('', 'AbortError');
  conserva(nomeGrandi, f, b); return b;
}
const originale = async (f, segnale) => { const b = await (await chiama(CONTENUTI + '/2/files/download', { arg: { path: f.id }, segnale })).blob(); return new Blob([b], { type: /png$/i.test(f.n) ? 'image/png' : /webp$/i.test(f.n) ? 'image/webp' : /gif$/i.test(f.n) ? 'image/gif' : 'image/jpeg' }); };

/* ---------- schermate ---------- */
let guasto = '', invito = null, altezze = new Map(), firma = '';
const giaApp = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
/* ---------- avanti e indietro ----------
   Un'app cosi' puo' chiudersi da sola soltanto se la storia del browser ha una pagina sola. Percio' nell'app installata con Chrome i passi
   li tiene lei, e il tasto indietro del telefono glielo passa il guardiano (CloseWatcher). Altrove resta la storia del browser. */
const PROPRIO = giaApp && 'CloseWatcher' in window && /android/i.test(navigator.userAgent) && !/SamsungBrowser/i.test(navigator.userAgent);
let passi = [], guardiano = null;
/* il posto dov'era: cartella, altezza della pagina, ricerca e foto aperta. Messa da parte, Ricordi resta li', anche se intanto il telefono
   l'ha spenta per far posto ad altro (fino a tre ore). Chiusa davvero, con la X o con «Chiudi tutto», riparte dalla casa. Le due cose si
   distinguono dalla storia della pagina: Chrome la rimette quando riprende un'app lasciata aperta, mentre un'app chiusa parte senza */
const POSTO = 'ricordi-posto', TIENE = 3 * 3600e3;
function salvaPosto() {
  if (!PROPRIO || !permesso || !$('#pagina .schermata')) return;
  try { if (!history.state) history.replaceState({ casa: true }, ''); localStorage.setItem(POSTO, JSON.stringify({ t: Date.now(), passi, s: history.state, u: location.href, qui: scrollY, y: [...altezze], ricerca, foto: aperto ? lista[ora]?.id : '', prese: scegliendo ? [...prese.keys()] : null })); } catch {}
}
function avanti(stato, url) {
  if (!PROPRIO) return history.pushState({ ...stato, n: (history.state?.n || 0) + 1 }, '', url);
  passi.push({ s: history.state, u: location.href }); history.replaceState(stato, '', url); guardia();
}
function torna(n = 1) {
  if (!PROPRIO) return history.go(-n);
  let p = null; while (n-- > 0 && passi.length) p = passi.pop();
  if (p) history.replaceState(p.s, '', p.u); tornato(); guardia();
}
function guardia() {
  if (!PROPRIO) return; const serve = passi.length > 0 || !$('#velo').hidden;
  if (!serve) { guardiano?.destroy(); guardiano = null; return; }
  if (guardiano) return;
  guardiano = new CloseWatcher();
  guardiano.onclose = () => { guardiano = null; !$('#velo').hidden && !foglioSopra ? chiudiFoglio() : torna(); guardia(); };
}
function riprendiPosto() {
  if (!PROPRIO) return ''; let p = null; try { p = JSON.parse(localStorage.getItem(POSTO)); } catch {}
  if (!(history.state || location.hash) || p && !(Date.now() - p.t < TIENE)) { p = null; history.replaceState(null, '', QUI); }
  if (p) { passi = p.passi || []; history.replaceState(p.s, '', p.u); altezze = new Map(p.y); ricerca = p.ricerca || ''; }
  while ((history.state?.visore || history.state?.scelta) && passi.length) { const x = passi.pop(); history.replaceState(x.s, '', x.u); }
  if (!esiste(dove())) { history.replaceState(null, '', QUI); p = null; }
  if (!dove()) passi = []; else if (!passi.length) passi = [{ s: null, u: QUI }];
  if (p) altezze.set(dove(), p.qui); guardia(); presePrima = p?.prese; return p?.foto || '';
}
function riapriFoto(id) { const l = listaQui(), i = id ? l.findIndex(f => f.id === id) : -1; if (i >= 0) apriVisore(l, i); }
/* i due pulsanti sempre in vista: indietro a sinistra, chiudi l'app a destra */
const tasti = document.createElement('div'); tasti.id = 'tasti';
tasti.innerHTML = `<button class="tondo" data-fai="indietro" aria-label="Indietro" hidden>${SEGNI.indietro}</button><button class="tondo" data-fai="esci" aria-label="Chiudi Ricordi"${giaApp ? '' : ' hidden'}>${SEGNI.chiudi}</button><button class="tondo" id="presa" data-fai="presa" hidden>${SEGNI.spunta}</button>`;
document.body.append(tasti); document.body.classList.toggle('app', giaApp); $('#chiudi')?.remove();
addEventListener('scroll', () => document.body.classList.toggle('scorsa', scrollY > 4), { passive: true });
function mettiTasti() {
  const a = tasti.firstChild, annulla = scegliendo && !aperto; a.hidden = !aperto && !scegliendo && !(permesso && dove());
  if (a.annulla !== annulla) { a.annulla = annulla; a.innerHTML = annulla ? SEGNI.chiudi : SEGNI.indietro; a.setAttribute('aria-label', annulla ? 'Annulla la scelta' : 'Indietro'); }
  a.nextSibling.hidden = !giaApp || scegliendo; segnaPresa(); tasti.classList.toggle('scuri', aperto); $('meta[name=theme-color]').content = aperto ? '#000000' : '#FFF6EA';
}
function esci() {
  window.close(); if (window.closed) return;
  /* qui si arriva solo se la storia del browser ha gia' altre pagine, per esempio subito dopo aver collegato Dropbox */
  foglioSopra = false; $('#velo').hidden = true; if (aperto) spegniVisore();
  if (PROPRIO) { passi = []; history.replaceState(null, '', QUI); firma = ''; disegna(); guardia(); return detto('Per questa volta toglila dalle app aperte del telefono'); }
  const n = history.state?.n || 0; if (n) history.go(-n); detto('Torna indietro ancora una volta e Ricordi si chiude');
}
const dove = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch { return ''; } };
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
function periodo(p) {
  const l = dentro.get(p) || []; let a = Infinity, b = 0, n = 0;
  for (const f of l) { const d = dataDalNome(f.n); if (d) { n++; if (d < a) a = d; if (d > b) b = d; } }
  if (!n || n < l.length * .6) return '';
  const x = new Date(a), y = new Date(b), g = d => d.getUTCDate(), m = d => MESI[d.getUTCMonth()], z = d => d.getUTCFullYear();
  const da = d => (g(d) === 1 || g(d) === 8 || g(d) === 11 ? { da: g(d) === 1 ? 'dal ' : "dall'", a: g(d) === 1 ? ' al ' : " all'" } : { da: 'dal ', a: ' al ' });
  if (a === b) return `${g(x)} ${m(x)} ${z(x)}`;
  if (z(x) !== z(y)) return `dal ${z(x)} al ${z(y)}`;
  return da(x).da + g(x) + (m(x) === m(y) ? '' : ' ' + m(x)) + da(y).a + `${g(y)} ${m(y)} ${z(y)}`;
}
const img = (f, m) => f ? `<img alt="" data-f="${esc(f.k)}"${m ? ` data-m="${m}"` : ''}>` : '';
const percorso = p => { const l = []; for (let m = madre(p); m.length > radice.length; m = madre(m)) l.unshift(cartelle.get(m)?.n || m.split('/').pop()); return l.join(', '); };
const schedaCartella = (c, conDove) => { const r = riassunto.get(c.k), d = conDove === true && percorso(c.k); return `<button class="cartella" data-apri="${esc(c.k)}"><span class="copertina">${r?.cop ? img(r.cop, 1) : suoni.has(c.k) ? SEGNI.voce : SEGNI.cartella}</span><span class="nome">${esc(c.n)}</span>${d ? `<span class="quante">in ${esc(d)}</span>` : ''}<span class="quante">${[r && conta(r), contaVoci(c.k), !r && !suoni.has(c.k) && testi.has(c.k) && 'Da leggere'].filter(Boolean).join(', ') || (completo ? 'Nessuna foto' : '')}</span></button>`; };
const statoHtml = () => {
  if (leggendo && !completo) return `<div class="lettura"><span class="rotella"></span>${riassunto.has(radice) ? 'Sto leggendo le tue cartelle: ' + quante(riassunto.get(radice)?.n || 0) + ' finora' : 'Sto leggendo le tue cartelle'}</div>`;
  if (senzaRete) return '<div class="lettura">Non c\'è internet: vedi solo le foto già guardate da poco.</div>';
  return guasto ? `<div class="lettura">${esc(guasto)}</div>` : '';
};
const disegnaStato = () => { const s = $('#stato'); if (s) s.innerHTML = statoHtml(); };
function avvisoIcona() {
  if (giaApp || !invito && localStorage.getItem('ricordi-icona')) return '';
  return `<div class="avviso"><img src="ricordi-192.png" alt=""><p><strong>Installa Ricordi</strong>L'icona va nella schermata Home.</p><button class="pieno" data-fai="icona">Installa</button></div>`;
}
function mostra(html, chiave, stessa) {
  const y = stessa ? scrollY : altezze.get(chiave) || 0; if (!stessa) { fermaVocale(); laChat = null; } udito.disconnect();
  vedetta.disconnect(); $('#pagina').innerHTML = html;
  accendi($('#pagina')); scrollTo(0, y); mettiTasti(); segnaPrese();
}
function accendi(dove) { for (const i of dove.querySelectorAll('img[data-f]')) { const f = file.get(i.dataset.f), u = f && piccole.get(f.id + f.r + (i.dataset.m ? 'm' : '')); if (u) { i.classList.add('pronta'); i.src = u; } if (!u || i.dataset.m === '2') vedetta.observe(i); } }
function disegna(stessa) {
  if (!permesso) return;
  const p = dove(); if (p === 'cerca') { if (!stessa) schermataCerca(); else disegnaTrovate(); return; }
  if (file.get(p)?.c) { if (!stessa) schermataTesto(file.get(p)); return; }
  if (p.endsWith(VOCALI)) { const k = p.slice(0, -VOCALI.length), q = p + suoni.get(k)?.length; if (stessa && q === firma) return; firma = q; return schermataVocali(k, stessa); }
  const c = p && cartelle.get(p), n = riassunto.get(c ? p : radice)?.n || 0, f = [c ? p : '', n, c ? (figli.get(p) || []).length : cartelle.size, !!invito, completo, tolte, c ? '' : nelRiquadro(), suoni.size, testi.size, suoni.get(p)?.length].join();
  if (stessa && f === firma) return disegnaStato(); firma = f;
  c ? schermataCartella(c, stessa) : schermataCasa(stessa);
}
function schermataCasa(stessa) {
  if (riquadro === undefined && completo) primoRiquadro();
  const tutte = cartelleDi(radice), sciolte = fotoDi(radice), k = nelRiquadro(), r = riassunto.get(k), inn = k && percorso(k), d = k && !figli.has(k) && periodo(k);
  const grande = k ? `<button class="grande" data-apri="${esc(k)}">${r?.cop ? img(r.cop, 2) : SEGNI.cartella}<span class="fascia">${inn ? `<span class="quante">in ${esc(inn)}</span>` : ''}<span class="nome-grande">${esc(nomeCartella(k))}</span><span class="quante">${r ? conta(r) : 'Nessuna foto'}${d ? ', ' + d : ''}</span></span></button>` : '';
  mostra(`<div class="schermata"><div class="testata"><img src="ricordi-192.png" alt=""><h1>Ricordi</h1><button class="tondo" data-fai="menu" aria-label="Altro">${SEGNI.altro}</button></div><button class="cerca" data-fai="cerca">${SEGNI.cerca}<span>Cerca una cartella o un mese</span></button>${avvisoIcona()}<div id="stato">${statoHtml()}</div>${grande}${tutte.length ? `${grande && '<h2>Tutte le cartelle</h2>'}<div class="griglia-cartelle">${tutte.map(c => schedaCartella(c)).join('')}</div>` : ''}${sciolte.length ? `<div class="capo"><h2>Altre foto</h2>${SCEGLI}</div>${grigliaFoto(sciolte)}` : ''}</div>`, '', stessa);
}
const SCEGLI = `<button class="scegli" data-fai="scegli">${SEGNI.tante}Seleziona</button>`;
const grigliaFoto = l => `<div class="griglia-foto">${l.map((f, i) => f.f ? `<button class="foto filmato" data-i="${i}" aria-label="Video">${img(f)}<span class="segno">${SEGNI.via}</span></button>` : `<button class="foto" data-i="${i}">${img(f)}</button>`).join('')}</div>`;
function schermataCartella(c, stessa) {
  const righe = (testi.get(c.k) || []).slice().sort((a, b) => /whatsapp|chat/i.test(b.n) - /whatsapp|chat/i.test(a.n) || ordine.compare(a.n, b.n)).map(f => `<button class="riga" data-vai="${esc(f.k)}">${SEGNI.chat}<span>${/whatsapp|chat/i.test(f.n) ? 'Leggi la chat' : 'Leggi il testo'}<small>${esc(senzaCoda(f.n))}</small></span></button>`).join('') + (suoni.has(c.k) ? `<button class="riga" data-vai="${esc(c.k + VOCALI)}">${SEGNI.voce}<span>${/ vocal/.test(contaVoci(c.k)) ? 'Ascolta i vocali' : 'Ascolta gli audio'}<small>${contaVoci(c.k)}</small></span></button>` : '');
  const sotto = cartelleDi(c.k), l = fotoDi(c.k), d = periodo(c.k), n = riassunto.get(c.k)?.n || 0, dv = percorso(c.k);
  mostra(`<div class="schermata"><div class="testata dentro"><h1${c.n.length > 36 ? ' class="lungo"' : ''}>${esc(c.n)}</h1></div>${n || dv ? `<div class="sotto${l.length && !sotto.length ? ' capo' : ''}"><div>${[n ? conta(riassunto.get(c.k)) : '', d && !sotto.length ? d : ''].filter(Boolean).join(', ')}${dv ? `<span>in ${esc(dv)}</span>` : ''}</div>${l.length && !sotto.length ? SCEGLI : ''}</div>` : ''}<div id="stato">${n || completo ? '' : statoHtml()}</div>${righe && `<div class="righe">${righe}</div>`}${sotto.length ? `<div class="griglia-cartelle" style="margin-bottom:22px">${sotto.map(c => schedaCartella(c)).join('')}</div>` : ''}${l.length ? (sotto.length ? `<div class="capo">${SCEGLI}</div>` : '') + grigliaFoto(l) : ''}${!n && !sotto.length && !righe && completo ? '<div class="vuoto">Qui non ci sono foto.</div>' : ''}</div>`, c.k, stessa);
}
let ricerca = '', trovate = [], cercato = '', attesaCerca = 0;
const piano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/* cartelle per nome (anche quello della cartella madre); foto per data o per nome del file */
function trova() {
  const parole = piano(ricerca).split(/[\s,]+/).filter(p => p && !/^(di|del|della|a|al|in|il|la|le|foto|anno|mese)$/.test(p));
  if (!parole.length) return { cart: [], foto: [], parole };
  const cart = [];
  for (const c of cartelle.values()) {
    if (c.k === radice) continue; c.p ||= piano(c.n); const via = piano(c.k.slice(radice.length));
    if (parole.every(p => via.includes(p)) && parole.some(p => c.p.includes(p))) cart.push([parole.every(p => c.p.includes(p)) ? 1 : 0, riassunto.get(c.k)?.ultima || 0, c]);
  }
  cart.sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  const chiavi = parole.map(p => ({ p, giorno: /^\d{1,2}$/.test(p) ? +p : 0, anno: /^(19|20)\d\d$/.test(p) ? +p : 0, mese: p.length > 2 && /^[a-z]+$/.test(p) ? MESI.findIndex(m => m.startsWith(p)) : -1 }));
  const foto = [], conData = chiavi.some(c => c.anno || c.mese >= 0);
  for (const [k, l] of dentro) {
    const via = piano(k.slice(radice.length));
    for (const f of l) {
      const d = dataDalNome(f.n), g = d && new Date(d); let suo = false, si = true;
      for (const c of chiavi) {
        if (g && (c.anno && g.getUTCFullYear() === c.anno || c.mese >= 0 && g.getUTCMonth() === c.mese || c.giorno && conData && g.getUTCDate() === c.giorno)) suo = true;
        else if (!c.giorno && !c.anno && c.p.length > 2 && f.k.slice(k.length).includes(c.p)) suo = true;
        else if (!(c.p.length > 1 && !c.giorno && via.includes(c.p))) { si = false; break; }
      }
      if (si && suo) foto.push([d || f.t, f]);
    }
  }
  foto.sort((a, b) => a[0] - b[0] || ordine.compare(a[1].n, b[1].n));
  return { cart: cart.map(x => x[2]), foto: foto.map(x => x[1]), parole };
}
function trovateHtml() {
  const { cart, foto, parole } = trova(), MAX = 900; trovate = foto.slice(-MAX);
  if (!parole.length) return '<div class="vuoto">Scrivi il nome di una cartella<br>oppure una data, per esempio agosto 2019.</div>';
  if (!cart.length && !foto.length) return `<div class="vuoto">${completo ? 'Non ho trovato niente.' : 'Per ora niente: sto ancora leggendo le cartelle.'}</div>`;
  return (cart.length ? `<h2>${cart.length === 1 ? '1 cartella' : cart.length + ' cartelle'}</h2><div class="griglia-cartelle">${cart.slice(0, 80).map(c => schedaCartella(c, true)).join('')}</div>` : '') + (foto.length ? `<div class="capo"><h2>${quante(foto.length)}${foto.length > MAX ? ', ti mostro le ultime ' + MAX : ''}</h2>${SCEGLI}</div>${grigliaFoto(trovate)}` : '');
}
function schermataCerca() {
  cercato = ricerca + cartelle.size + '-' + file.size;
  mostra(`<div class="schermata"><div class="testata dentro"><label class="cerca">${SEGNI.cerca}<input id="campo" type="search" enterkeyhint="search" autocomplete="off" placeholder="Cogne, agosto 2019" value="${esc(ricerca)}"></label></div><div id="trovate">${trovateHtml()}</div></div>`, 'cerca');
  const c = $('#campo'); c.oninput = () => { ricerca = c.value; clearTimeout(attesaCerca); attesaCerca = setTimeout(disegnaTrovate, 160); };
  c.onkeydown = e => { if (e.key === 'Enter') { clearTimeout(attesaCerca); disegnaTrovate(); c.blur(); } };
  if (!ricerca) c.focus();
}
function disegnaTrovate() {
  const t = $('#trovate'), f = ricerca + cartelle.size + '-' + file.size; if (!t || aperto || f === cercato) return; cercato = f;
  t.innerHTML = trovateHtml(); accendi(t); segnaPrese();
}
function vai(p) { altezze.set(dove(), scrollY); if (p !== 'cerca') altezze.delete(p); avanti({ dentro: true }, p ? '#' + encodeURIComponent(p) : QUI); firma = ''; disegna(); if (cartelle.has(p)) leggiCartella(p); }
const indietro = () => aperto ? chiudiVisore() : history.state?.dentro ? torna() : (history.replaceState(null, '', QUI), firma = '', disegna());

/* ---------- vocali ----------
   Si scaricano interi (pesano poco) solo quelli che si vedono, cosi' partono subito e se ne sa la durata; i file grossi si ascoltano dal collegamento */
const VOCALI = '//vocali', lettore = new Audio(), voci = new Map(); let suona = '', filaVoci = [], vociInCorso = 0, tuttiVoci = [];
const TIPI = { opus: 'audio/ogg', ogg: 'audio/ogg', oga: 'audio/ogg', mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac', wav: 'audio/wav' };
const minuti = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const senzaCoda = n => n.replace(/\.[^.]+$/, '');
function contaVoci(k) { const l = suoni.get(k) || []; if (!l.length) return ''; const v = l.every(f => /\.opus$/i.test(f.n)); return l.length.toLocaleString('it-IT') + (v ? l.length === 1 ? ' vocale' : ' vocali' : ' audio'); }
const scarica = async f => { const g = await dallaCassa(nomeCassa, f); if (g) return g; const b = new Blob([await (await chiama(CONTENUTI + '/2/files/download', { arg: { path: f.id } })).arrayBuffer()], { type: TIPI[f.n.split('.').pop().toLowerCase()] || 'text/plain' }); conserva(nomeCassa, f, b); return b; };
async function durataDi(b, f) {
  try {
    if (b.type === 'audio/ogg') { const x = new DataView(await b.slice(-65536).arrayBuffer()); for (let i = x.byteLength - 27; i >= 0; i--) if (x.getUint32(i) === 0x4F676753) return (x.getUint32(i + 6, true) + x.getUint32(i + 10, true) * 4294967296) / 48000; }
    if (b.type === 'audio/wav') { const x = new DataView(await b.slice(0, 44).arrayBuffer()); const d = (f.s - 44) / x.getUint32(28, true); return d > 0 && d < 36e4 ? d : 0; }
  } catch {}
  return 0;
}
function vocale(f, subito) {
  const k = f.id + f.r, gia = voci.get(k); if (gia) { voci.delete(k); voci.set(k, gia); if (subito) gia.parti?.(); return gia.p; }
  const v = {}; v.p = new Promise((ok, no) => {
    v.parti = async () => { v.parti = null; filaVoci = filaVoci.filter(x => x !== v); vociInCorso++; try { const b = await scarica(f); ok({ b, d: await durataDi(b, f) }); } catch (e) { voci.delete(k); no(e); } vociInCorso--; if (vociInCorso < 4) filaVoci.pop()?.parti(); };
  });
  voci.set(k, v); if (voci.size > 80) voci.delete(voci.keys().next().value);
  subito || vociInCorso < 4 ? v.parti() : filaVoci.push(v); return v.p;
}
const vocaleHtml = (f, sopra) => `<div class="vocale" data-v="${esc(f.k)}"><button class="suona" data-suona="1" aria-label="Ascolta">${SEGNI.via}</button><div class="mezzo">${sopra || ''}<input type="range" min="0" max="1000" value="0" aria-label="Punto del vocale"></div><span class="durata"></span></div>`;
const rigaDi = k => k && [...document.querySelectorAll('#pagina .vocale')].find(r => r.dataset.v === k);
const PESO = 6e6;
const udito = new IntersectionObserver(v => { for (const x of v) { const r = x.target; clearTimeout(r.attesa); if (x.isIntersecting) r.attesa = setTimeout(async () => { udito.unobserve(r); const f = file.get(r.dataset.v); if (!f || f.s > PESO) return; try { const { d } = await vocale(f); r.d = d; if (d && suona !== f.k) r.querySelector('.durata').textContent = minuti(d); } catch {} }, 180); } }, { rootMargin: '120px 0px' });
const ascolta = dove => { for (const r of dove.querySelectorAll('.vocale')) udito.observe(r); segnaVocale(); };
function segnaVocale(errore) {
  for (const r of document.querySelectorAll('#pagina .vocale.attivo')) if (r.dataset.v !== suona) { r.classList.remove('attivo', 'va'); r.querySelector('.suona').innerHTML = SEGNI.via; r.querySelector('input').value = 0; r.querySelector('input').style.setProperty('--a', 0); r.querySelector('.durata').textContent = r.d ? minuti(r.d) : ''; }
  const r = rigaDi(suona); if (!r) return; const va = !lettore.paused, d = isFinite(lettore.duration) && lettore.duration || r.d || 0;
  r.classList.add('attivo'); if (r.classList.toggle('va', va) !== r.mostrato || errore) { r.mostrato = va; r.querySelector('.suona').innerHTML = va ? SEGNI.pausa : SEGNI.via; }
  if (errore) { r.querySelector('.durata').textContent = errore; return; }
  if (!r.trascina && d) { const q = Math.min(1, lettore.currentTime / d); r.querySelector('input').value = q * 1000; r.querySelector('input').style.setProperty('--a', q); }
  r.querySelector('.durata').textContent = minuti(lettore.currentTime || d);
}
function fermaVocale() { if (!suona) return; suona = ''; lettore.pause(); lettore.removeAttribute('src'); segnaVocale(); }
async function suonaVocale(k, da = 0) {
  if (suona === k && lettore.src) { if (da) lettore.currentTime = da * (lettore.duration || rigaDi(k)?.d || 0); return da || lettore.paused ? lettore.play().catch(() => {}) : lettore.pause(); }
  const f = file.get(k); if (!f) return; lettore.pause(); suona = k; segnaVocale();
  try {
    let u, d = 0; if (f.s > PESO) u = (await (await chiama(API + '/2/files/get_temporary_link', { corpo: { path: f.id } })).json()).link; else { const v = await vocale(f, true); u = URL.createObjectURL(v.b); d = v.d; setTimeout(() => URL.revokeObjectURL(u), 36e5); }
    if (suona !== k) return; lettore.src = u; if (da) lettore.currentTime = da * d; await lettore.play();
  } catch (e) { if (suona === k && e?.name !== 'AbortError') { segnaVocale(e?.name === 'NotSupportedError' ? 'Non si apre' : 'Riprova'); suona = ''; } }
}
for (const n of ['play', 'pause', 'timeupdate']) lettore.addEventListener(n, () => suona && segnaVocale());
/* finito uno parte il prossimo: nell'elenco sempre, nella chat solo se il messaggio dopo e' un altro vocale */
lettore.addEventListener('ended', () => {
  const r = rigaDi(suona); suona = ''; segnaVocale(); if (!r) return; let p = r.nextElementSibling, m = r.closest('.messaggio');
  if (m) p = (m.nextElementSibling || m.parentElement.nextElementSibling?.querySelector('.messaggio'))?.querySelector('.vocale'); else while (p && (p.hidden || !p.matches('.vocale'))) p = p.nextElementSibling;
  if (p) { suonaVocale(p.dataset.v); const q = p.getBoundingClientRect(); if (q.bottom > innerHeight - 90 || q.top < 90) p.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
});
document.addEventListener('input', e => { const r = e.target.closest?.('.vocale'); if (r) { r.trascina = true; e.target.style.setProperty('--a', e.target.value / 1000); } });
document.addEventListener('change', e => { const r = e.target.closest?.('.vocale'); if (r) { r.trascina = false; suonaVocale(r.dataset.v, Math.max(.001, e.target.value / 1000)); } });
const chatDi = k => (testi.get(k) || []).filter(f => /whatsapp|chat/i.test(f.n));
function schermataVocali(k, stessa) {
  const l = (suoni.get(k) || []).map(f => [dataDalNome(f.n), f]).sort((a, b) => a[0] - b[0] || ordine.compare(a[1].n, b[1].n)); let mese = ''; tuttiVoci = l.map(x => x[1]);
  mostra(`<div class="schermata"><div class="testata dentro"><h1>${/ vocal/.test(contaVoci(k)) ? 'Vocali' : 'Audio'}</h1></div><div class="sotto">${contaVoci(k)}<span>in ${esc(nomeCartella(k))}</span></div><div id="chi"></div><div id="voci">${l.map(([d, f]) => { const g = d && new Date(d), m = g ? MESI[g.getUTCMonth()] + ' ' + g.getUTCFullYear() : '', t = m !== mese && m ? `<h2>${mese = m}</h2>` : ''; return t + vocaleHtml(f, `<span class="di">${g ? GIORNI[g.getUTCDay()] + ' ' + g.getUTCDate() : esc(senzaCoda(f.n))}</span>`); }).join('')}</div></div>`, k + VOCALI, stessa);
  ascolta($('#voci')); chiParla(k);
}
/* nella chat c'e' scritto chi ha mandato ogni vocale e a che ora */
async function chiParla(k) {
  const t = chatDi(k)[0]; if (!t) return; let c; try { c = await leggiChat(t); } catch { return; }
  if (dove() !== k + VOCALI || !c.m.length) return; const da = new Map(); for (const m of c.m) if (m.al) da.set(m.al.toLowerCase(), m);
  const nomi = new Set(); for (const r of document.querySelectorAll('#voci .vocale')) { const m = da.get(file.get(r.dataset.v)?.n.toLowerCase()); if (m) { r.chi = m.chi; nomi.add(m.chi); r.querySelector('.di').insertAdjacentHTML('beforeend', `, ${m.h}<b>${esc(m.chi)}</b>`); if (m.chi === c.io) r.classList.add('mio'); } }
  if (nomi.size !== 2) return; const s = [...nomi].sort((a, b) => (a === c.io) - (b === c.io));
  $('#chi').innerHTML = ['', ...s].map((n, i) => `<button class="scelta-chi${i ? '' : ' si'}" data-chi="${esc(n)}">${n ? 'Di ' + esc(n) : 'Tutti'}</button>`).join('');
}
function soloDi(b) {
  for (const x of document.querySelectorAll('.scelta-chi')) x.classList.toggle('si', x === b); const n = b.dataset.chi; let q = 0, titolo = null;
  for (const e of $('#voci').children) { if (e.matches('h2')) { if (titolo) titolo.hidden = !q; titolo = e; q = 0; } else { e.hidden = !!n && e.chi !== n; q += !e.hidden; } } if (titolo) titolo.hidden = !q;
}

/* ---------- chat e testi ---------- */
const GIORNI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'], chat = new Map(); let fotoChat = [], laChat = null, attesaSegno = 0;
const leggiChat = f => { const k = f.id + f.r; if (!chat.has(k)) chat.set(k, scarica(f).then(async b => { const a = await b.arrayBuffer(); let t; try { t = new TextDecoder('utf-8', { fatal: true }).decode(a); } catch { t = new TextDecoder('windows-1252').decode(a); } return messaggi(t.replace(/\r\n?/g, '\n'), f); }).catch(e => { chat.delete(k); throw e; })); return chat.get(k); };
function messaggi(testo, f) {
  const R = /^[\u200e\u200f]*\[?(\d{1,2})[/.](\d{1,2})[/.](\d{2,4}),? (\d{1,2}[:.]\d\d)(?:[:.]\d\d)?(?:\]| -) (?:([^:\n]{1,60}): )?(.*)$/, m = [];
  for (const riga of testo.split('\n')) {
    const x = R.exec(riga); if (x) m.push({ g: Date.UTC(+x[3] < 100 ? 2000 + +x[3] : +x[3], x[2] - 1, +x[1]), h: x[4].replace('.', ':'), chi: x[5] || '', t: x[6] }); else if (m.length) m[m.length - 1].t += '\n' + riga;
  }
  if (m.length < 2) return { m: [], testo };
  for (const x of m) {
    x.t = x.t.replace(/[\u200e\u200f]/g, '').trimEnd(); if (/\s*<Questo messaggio è stato modificato>$/.test(x.t)) { x.mod = true; x.t = x.t.replace(/\s*<Questo messaggio è stato modificato>$/, ''); }
    const a = /^(.+?) \(file allegato\)(?:\n([\s\S]*))?$/.exec(x.t) || /^<allegato: (.+?)>(?:\n([\s\S]*))?$/.exec(x.t); if (a) { x.al = a[1].trim(); x.t = a[2] || ''; }
    const o = /^(?:<Media omessi>|(?:immagine|video|audio|sticker) omess[oa])(?:\n([\s\S]*))?$/i.exec(x.t); if (o && !a) { x.om = true; x.t = o[1] || ''; }
  }
  const chi = [...new Set(m.map(x => x.chi).filter(Boolean))], altro = /\bcon (.+?)(?: ?\(\d+\))?\.txt$/i.exec(f.n)?.[1];
  return { m, chi, io: chi.length === 2 && chi.includes(altro) ? chi.find(c => c !== altro) : '' };
}
const parole = t => esc(t).replace(/https?:\/\/[^\s<]+/g, u => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`).replace(/(^|\s)\*([^\s*](?:[^*\n]*[^\s*])?)\*(?=[\s.,;:!?]|$)/g, '$1<b>$2</b>').replace(/(^|\s)_([^\s_](?:[^_\n]*[^\s_])?)_(?=[\s.,;:!?]|$)/g, '$1<i>$2</i>');
const FACCINE = /^(?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|[\u200d\ufe0f\s])+$/u;
/* le foto e i video che WhatsApp non ha salvato accanto alla chat si dicono in piccolo, insieme quando sono in fila */
const SENZA = { foto: ['Foto non salvata', 'foto non salvate'], video: ['Video non salvato', 'video non salvati'], adesivo: ['Adesivo non salvato', 'adesivi non salvati'], vocale: ['Vocale non salvato', 'vocali non salvati'], contatto: ['Contatto non salvato', 'contatti non salvati'], documento: ['Documento non salvato', 'documenti non salvati'], media: ['Foto o video non salvato', 'foto o video non salvati'], niente: ['Messaggio non salvato', 'messaggi non salvati'] };
const genere = n => /\.(jpe?g|png|heic|gif)$/i.test(n) ? 'foto' : /\.webp$/i.test(n) ? 'adesivo' : /\.(mp4|mov|3gp)$/i.test(n) ? 'video' : SUONI.test(n) ? 'vocale' : /\.vcf$/i.test(n) ? 'contatto' : 'documento';
const giornoLungo = g => { const d = new Date(g); return `${GIORNI[d.getUTCDay()]} ${d.getUTCDate()} ${MESI[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
function chatHtml(c, f) {
  const servono = new Set(c.m.filter(x => x.al).map(x => x.al.toLowerCase())), nomi = new Map(), qui = madre(f.k);
  for (const x of file.values()) { const n = x.n.toLowerCase(); if (servono.has(n) && (!nomi.has(n) || madre(x.k) === qui)) nomi.set(n, x); }
  fotoChat = []; let html = '', giorno = 0, alto = 0, dentroG = ''; const chiudi = () => { if (dentroG) html += `<section class="giorno" data-g="${giorno}" style="contain-intrinsic-size:auto ${Math.round(alto + 46)}px"><div class="data">${giornoLungo(giorno)}</div>${dentroG}</section>`; dentroG = ''; alto = 0; };
  for (let i = 0; i < c.m.length; i++) {
    const x = c.m[i]; if (x.g !== giorno) { chiudi(); giorno = x.g; }
    if (!x.chi) { dentroG += `<div class="messaggio avviso-chat" data-n="${i}">${parole(x.t)}</div>`; alto += 60; continue; }
    const a = x.al && nomi.get(x.al.toLowerCase()); let corpo = '', cl = x.chi === c.io ? ' mio' : '', manca = '';
    if (a?.a) { corpo = vocaleHtml(a); alto += 62; }
    else if (a && !a.c) { corpo = `<button class="foto allegata${a.f ? ' filmato' : ''}" data-i="${fotoChat.push(a) - 1}">${img(a, 1)}${a.f ? `<span class="segno">${SEGNI.via}</span>` : ''}</button>`; alto += 190; }
    else if (x.al) manca = genere(x.al); else if (x.om) manca = /\.(pdf|docx?|xlsx?|pptx?|zip)$/i.test(x.t) ? 'documento' : 'media'; else if (!x.t) manca = 'niente';
    if (manca) {
      let n = 1; const uguale = y => y && y.chi === x.chi && y.g === x.g && !x.t && !y.t && (manca === 'media' ? y.om : manca === 'niente' ? !y.al && !y.om : y.al && !nomi.has(y.al.toLowerCase()) && genere(y.al) === manca);
      while (uguale(c.m[i + n])) n++; corpo = `<span class="manca">${n > 1 ? n + ' ' + SENZA[manca][1] : SENZA[manca][0]}</span>`; if (x.t) corpo += `<p>${parole(x.t)}</p>`; i += n - 1; alto += x.t ? 60 : 38;
    } else if (/^(Hai eliminato questo messaggio|Questo messaggio è stato eliminato|Videochiamata persa|Chiamata vocale persa)\.?$/.test(x.t)) { corpo += `<span class="manca">${esc(x.t.replace(/\.$/, ''))}</span>`; alto += 38; }
    else if (x.t) { const facce = x.t.length < 16 && FACCINE.test(x.t); corpo += `<p${facce ? ' class="faccine"' : ''}>${parole(x.t)}</p>`; alto += 20 + 22 * x.t.split('\n').reduce((s, r) => s + Math.max(1, Math.ceil(r.length / 33)), 0); }
    dentroG += `<div class="messaggio${cl}" data-n="${i}"><div class="nuvola${a?.a ? ' voce' : ''}">${c.chi.length > 2 ? `<span class="nome-chi">${esc(x.chi)}</span>` : ''}${corpo}<span class="ora">${x.mod ? 'modificato, ' : ''}${x.h}</span></div></div>`;
  }
  chiudi(); return html;
}
const segni = () => { try { return JSON.parse(localStorage.getItem('ricordi-segni')) || {}; } catch { return {}; } };
async function schermataTesto(f) {
  laChat = null; const nome = senzaCoda(f.n);
  mostra(`<div class="schermata"><div class="testata dentro"><h1 class="lungo">${esc(nome)}</h1></div><div class="sotto" id="quanti"></div><div id="chat"><div class="lettura"><span class="rotella"></span>La apro</div></div></div>`, f.k);
  let c; try { c = await leggiChat(f); await pausa(0); } catch { if (dove() === f.k) $('#chat').innerHTML = '<div class="vuoto">Non sono riuscito ad aprirla.<br>Controlla internet e riprova.</div>'; return; }
  if (dove() !== f.k || !$('#chat')) return; const q = $('#chat');
  if (!c.m.length) { q.innerHTML = '<div class="testo"></div>'; q.firstChild.textContent = c.testo; return; }
  const a = new Date(c.m[0].g).getUTCFullYear(), b = new Date(c.m[c.m.length - 1].g).getUTCFullYear();
  $('#quanti').textContent = `${c.m.length.toLocaleString('it-IT', { useGrouping: 'always' })} messaggi, ${a === b ? 'del ' + a : `dal ${a} al ${b}`}`;
  $('.testata').insertAdjacentHTML('beforeend', `<div id="barra-chat"><button data-fai="mesi">${SEGNI.calendario}<span></span></button><button data-fai="cerca-chat" aria-label="Cerca nella chat">${SEGNI.cerca}<span>Cerca</span></button></div>`);
  q.innerHTML = chatHtml(c, f); q.style.setProperty('--testa', $('.testata').offsetHeight + 'px'); laChat = { f, c }; accendi(q); ascolta(q); const s = segni()[f.k]; if (s > 0) vaiMessaggio(s); quiChat();
}
const nodo = n => { for (let i = n; i >= 0; i--) { const e = $(`#chat [data-n="${i}"]`); if (e) return e; } for (let i = n; i < laChat.c.m.length; i++) { const e = $(`#chat [data-n="${i}"]`); if (e) return e; } };
function vaiMessaggio(n, lampo) { const e = nodo(n); if (!e) return; e.scrollIntoView({ block: lampo ? 'center' : 'start' }); requestAnimationFrame(() => e.scrollIntoView({ block: lampo ? 'center' : 'start' })); if (lampo) { e.classList.remove('lampo'); void e.offsetWidth; e.classList.add('lampo'); } }
/* il segnalibro: il primo messaggio in vista; la chat si riapre sempre da li' */
function quiChat() {
  if (!laChat || aperto || dove() !== laChat.f.k) return; const e = document.elementsFromPoint(innerWidth / 2, ($('.testata')?.offsetHeight || 80) + 12).find(x => x.closest?.('.messaggio,.giorno')); if (!e) { if (scrollY < 60) segna(0); return; }
  const m = e.closest('.messaggio') || e.closest('.giorno').querySelector('.messaggio'); segna(scrollY < 60 ? 0 : +m.dataset.n);
}
function segna(n) { const d = new Date(laChat.c.m[n].g), s = segni(); $('#barra-chat span').textContent = `${MESI[d.getUTCMonth()]} ${d.getUTCFullYear()}`; if (s[laChat.f.k] !== n) try { localStorage.setItem('ricordi-segni', JSON.stringify({ ...s, [laChat.f.k]: n })); } catch {} }
addEventListener('scroll', () => { if (laChat && !attesaSegno) attesaSegno = setTimeout(() => { attesaSegno = 0; quiChat(); }, 250); }, { passive: true });
function fogliaMesi() {
  const anni = new Map(); laChat.c.m.forEach((m, i) => { const d = new Date(m.g), a = d.getUTCFullYear(), k = d.getUTCMonth(), q = anni.get(a) || anni.set(a, new Map()).get(a); if (!q.has(k)) q.set(k, i); });
  foglio(`<h2>Vai al mese</h2>${[...anni].map(([a, q]) => `<h3>${a}</h3><div class="mesi">${[...q].map(([k, i]) => `<button data-vai-a="${i}">${MESI[k]}</button>`).join('')}</div>`).join('')}`);
  const qui = segni()[laChat.f.k] || 0, b = [...document.querySelectorAll('.mesi button')].filter(x => +x.dataset.vaiA <= qui).pop(); if (b) { b.classList.add('qui'); b.scrollIntoView({ block: 'center' }); }
}
function fogliaCerca() {
  foglio(`<label class="cerca dentro-foglio">${SEGNI.cerca}<input id="campo-chat" type="search" enterkeyhint="search" autocomplete="off" placeholder="Cerca una parola"></label><div id="esito-chat"></div>`); $('.foglio').classList.add('alto');
  const c = $('#campo-chat'), e = $('#esito-chat'); let t = 0; c.focus();
  const cerca = () => {
    const p = piano(c.value.trim()); if (p.length < 2) { e.innerHTML = ''; return; } const l = []; laChat.c.m.forEach((m, i) => { m.p ??= piano(m.t); if (m.p.includes(p)) l.push(i); });
    e.innerHTML = `<p>${l.length ? l.length === 1 ? '1 messaggio' : l.length.toLocaleString('it-IT') + ' messaggi' + (l.length > 200 ? ', ti mostro i primi 200' : '') : 'Non ho trovato niente.'}</p>` + l.slice(0, 200).map(i => { const m = laChat.c.m[i], o = m.p.indexOf(p), da = Math.max(0, o - 40), d = new Date(m.g); return `<button class="voce" data-vai-a="${i}" data-lampo="1"><span>${da ? '...' : ''}${esc(m.t.slice(da, o))}<b>${esc(m.t.slice(o, o + p.length))}</b>${esc(m.t.slice(o + p.length, o + p.length + 70))}<small>${esc(m.chi)}, ${d.getUTCDate()} ${MESI[d.getUTCMonth()]} ${d.getUTCFullYear()}</small></span></button>`; }).join('');
  };
  c.oninput = () => { clearTimeout(t); t = setTimeout(cerca, 180); }; c.onkeydown = x => { if (x.key === 'Enter') { cerca(); c.blur(); } };
}
/* le foto da scorrere nella schermata dove si e' */
const listaQui = () => { const p = dove(); return p === 'cerca' ? trovate : file.get(p)?.c ? fotoChat : fotoDi(p || radice); };
const esiste = p => !p || p === 'cerca' || cartelle.has(p) || !!file.get(p)?.c || p.endsWith(VOCALI) && suoni.has(p.slice(0, -VOCALI.length));

function benvenuto(nota) {
  $('#pagina').innerHTML = `<div class="benvenuto"><img src="ricordi-512.png" alt=""><h1>Ricordi</h1><p>Le tue foto di Dropbox, una dopo l'altra, a schermo intero.</p>${nota ? `<p class="piccolo">${esc(nota)}</p>` : ''}<button class="pieno" data-fai="collega">Collega Dropbox</button><p class="piccolo">Ricordi le guarda soltanto: non può cancellarle né spostarle.</p></div>`; mettiTasti();
}

/* ---------- fogli dal basso ---------- */
let foglioSopra = false, attesaDetto = 0;
function foglio(html) { $('#detto')?.classList.remove('vedi'); const v = $('#velo'); v.innerHTML = `<div class="foglio">${html}</div>`; v.hidden = false; guardia(); }
const chiudiFoglio = () => { const v = $('#velo'), c = v.hidden; v.hidden = true; if (foglioSopra && !c) torna(); else guardia(); };
function detto(testo) {
  let d = $('#detto'); if (!d) { d = document.createElement('div'); d.id = 'detto'; d.setAttribute('role', 'status'); document.body.append(d); }
  d.textContent = testo; d.classList.add('vedi'); clearTimeout(attesaDetto); attesaDetto = setTimeout(() => d.classList.remove('vedi'), 2600);
}
/* la foto aperta diventa la copertina della sua cartella, o di una delle cartelle piu' grandi che la contengono */
const cartelleSopra = f => { const l = []; for (let m = madre(f.k); m.length > radice.length; m = madre(m)) l.push(m); return l; };
const nomeCartella = k => cartelle.get(k)?.n || k.split('/').pop();
/* ---------- condividere ----------
   Il menu di Chrome sull'immagine manda la copia piccola e in piu' l'indirizzo della pagina: qui parte solo la foto (o il video), senza nessuna scritta.
   Chrome accetta al massimo 50 MB per volta */
const TETTO_MANDA = 50 * 1024 * 1024, siManda = f => !!navigator.share && !f.x;
async function daMandare(f, segnale, passo) {
  const nome = senzaCoda(f.n);
  if (f.f) {
    const r = await chiama(CONTENUTI + '/2/files/download', { arg: { path: f.id }, segnale }), l = r.body.getReader(), pezzi = []; let n = 0;
    for (let x; !(x = await l.read()).done;) { pezzi.push(x.value); n += x.value.length; passo?.(Math.min(99, Math.round(n / f.s * 100))); }
    return new File(pezzi, nome + (/\.webm$/i.test(f.n) ? '.webm' : '.mp4'), { type: /\.webm$/i.test(f.n) ? 'video/webm' : 'video/mp4' });
  }
  const b = /\.gif$/i.test(f.n) ? await originale(f, segnale) : await scaricaGrande(f, segnale); if (!b) throw new Error('niente');
  /* Dropbox manda la copia come file qualsiasi: senza dire che e' una foto Android la rifiuta */
  const coda = { 'image/png': '.png', 'image/gif': '.gif', 'image/webp': '.webp' }[b.type]; return new File([b], nome + (coda || '.jpg'), { type: coda ? b.type : 'image/jpeg' });
}
const rigaManda = f => { const mega = Math.max(1, Math.round(f.s / 1048576)), no = f.f && f.s > TETTO_MANDA; return `<button class="voce" id="manda"${no ? ' disabled' : ''}>${SEGNI.condividi}<span>Condividi ${f.f ? 'il video' : 'la foto'}<small>${no ? `Troppo grande: ${mega} MB, il massimo è 50` : ''}</small></span></button>`; };
/* la foto si prepara appena si apre il foglio, il video (che pesa) solo quando si tocca */
function accendiManda(f) {
  const b = $('#manda'); if (!b || b.disabled) return; const s = b.querySelector('small'), scritta = s.textContent, stop = new AbortController(); let pronto = null, attesa = null;
  const vivo = () => { const v = b.isConnected && !$('#velo').hidden; if (!v) stop.abort(); return v; };
  const prepara = () => attesa ||= daMandare(f, stop.signal, n => { if (vivo()) s.textContent = `Lo preparo: ${n}%`; }).then(x => pronto = x).finally(() => attesa = null);
  if (!f.f) prepara().catch(() => {});
  b.onclick = async () => {
    if (b.dataset.va) return; b.dataset.va = 1;
    try {
      if (!pronto) { s.textContent = f.f ? 'Lo preparo' : 'La preparo'; await prepara(); if (!vivo()) return; }
      await navigator.share({ files: [pronto] }); if (vivo()) chiudiFoglio();
    } catch (e) {
      if (!vivo()) return; const gia = b.dataset.pronto;
      /* passati cinque secondi dal tocco Android vuole un altro tocco */
      if (pronto && e?.name === 'NotAllowedError' && !gia) { b.dataset.pronto = 1; b.classList.add('pronta'); s.textContent = f.f ? 'È pronto: tocca per mandarlo' : 'È pronta: tocca per mandarla'; }
      else s.textContent = e?.name === 'AbortError' ? scritta : pronto ? 'Il telefono non riesce a condividerl' + (f.f ? 'o' : 'a') : `Non è arrivat${f.f ? 'o' : 'a'}: tocca per riprovare`;
    } finally { delete b.dataset.va; }
  };
}
/* dito tenuto premuto su una foto, in una cartella o a schermo intero */
function scegliCopertina(f = lista[ora]) {
  if (!f || f.a || f.c || scegliendo) return; const l = f.f ? [] : cartelleSopra(f), manda = siManda(f); if (!l.length && !manda) return;
  $('#sopra').classList.remove('vedi'); navigator.vibrate?.(18);
  foglio((manda ? rigaManda(f) : '') + ($('#pagina .griglia-foto') ? `<button class="voce" id="tante">${SEGNI.tante}<span>Scegli più foto</span></button>` : '') + (l.length ? '<h2>Usa come copertina</h2>' : '') + `${l.map((k, i) => { const c = riassunto.get(k)?.cop, n = (figli.get(k) || []).length; return `<button class="voce" data-copri="${i}"><span class="copertina">${img(c, 1)}</span><span>${esc(nomeCartella(k))}<small>${c?.id === f.id ? 'Ha già questa foto' : i ? (n === 1 ? 'Contiene 1 cartella' : `Contiene ${n} cartelle`) : 'È la cartella di questa foto'}</small></span></button>`; }).join('')}<div class="fila"><button class="chiaro" data-fai="chiudi-foglio">Annulla</button></div>`);
  if (aperto) { foglioSopra = true; avanti({ dentro: true, visore: true, foglio: true }, location.href); }
  accendiManda(f); if ($('#tante')) $('#tante').onclick = () => { if (aperto) { poi = () => iniziaScelta([f]); return chiudiVisore(); } chiudiFoglio(); iniziaScelta([f]); };
  const v = $('#velo'); v.firstChild.classList.add('scelta'); for (const i of v.querySelectorAll('img[data-f]')) metteFoto(i);
  for (const b of v.querySelectorAll('[data-copri]')) b.onclick = () => { if ($('#velo').hidden) return; chiudiFoglio(); mettiCopertina(f, l[+b.dataset.copri], +b.dataset.copri + 1); };
}
/* ---------- scegliere piu' foto ----------
   Si condividono insieme (Chrome ne passa al massimo 10, e 50 MB, per volta: oltre partono a gruppi) o si copiano nel telefono, intere come sono in Dropbox.
   Quelle partite escono dalla scelta: se qualcosa si ferma, restano scelte solo quelle che mancano */
let scegliendo = false, prese = new Map(), presePrima = null, lavoro = null, avviso = '', attesaPronte = 0, stesa = null, poi = null; const pronte = new Map(), nonVa = new Set();
const barraSu = document.createElement('div'), barraGiu = document.createElement('div'); barraSu.id = 'scelta-su'; barraGiu.id = 'scelta-giu'; barraSu.hidden = barraGiu.hidden = true;
barraSu.innerHTML = '<div role="status"></div><button data-fai="tutte"></button>';
barraGiu.innerHTML = `<p role="status"></p><div><button data-fai="manda-prese"${navigator.share ? '' : ' hidden'}>${SEGNI.condividi}<span>Condividi</span><small></small></button><button data-fai="copia-prese">${SEGNI.copia}<span>Copia nel telefono</span><small></small></button><button class="chiaro" data-fai="ferma-prese" hidden>Ferma</button></div>`;
document.body.append(barraSu, barraGiu);
const [bManda, bCopia, bFerma] = barraGiu.lastChild.children, scelteQui = () => prese.size ? listaQui().filter(f => prese.has(f.id)) : [];
const fine = l => l.length && l.every(f => f.f) ? l.length === 1 ? 'o' : 'i' : l.length === 1 ? 'a' : 'e';
const quantoPesa = b => b < 1e9 ? Math.max(1, Math.round(b / 1048576)).toLocaleString('it-IT') + ' MB' : (b / 1073741824).toLocaleString('it-IT', { maximumFractionDigits: 1 }) + ' GB';
const pesoManda = f => f.f || /\.gif$/i.test(f.n) ? f.s : Math.min(f.s || 3e6, 3e6), siPuo = f => siManda(f) && pesoManda(f) <= TETTO_MANDA && !nonVa.has(f.id);
function gruppi(l) { const g = []; let q = null, p = 0; for (const f of l) { const w = pesoManda(f); if (!q || q.length === 10 || p + w > TETTO_MANDA) { g.push(q = []); p = 0; } q.push(f); p += w; } return g; }
async function insieme(l, n, fai) { const c = l.slice(); await Promise.all(Array.from({ length: n }, async () => { while (c.length) await fai(c.shift()); })); }
function iniziaScelta(l = []) {
  if (scegliendo || !$('#pagina .griglia-foto')) return; document.activeElement?.blur?.();
  scegliendo = true; prese = new Map(l.map(f => [f.id, f])); avviso = ''; $('#detto')?.classList.remove('vedi'); avanti({ dentro: true, scelta: true }, location.href);
  document.body.classList.add('scegliendo'); barraSu.hidden = barraGiu.hidden = false; mettiTasti(); cambiata();
}
function finisciScelta() {
  scegliendo = false; lavoro?.stop.abort(); lavoro = stesa = null; clearTimeout(attesaPronte); for (const x of pronte.values()) x.stop.abort(); pronte.clear(); prese.clear();
  document.body.classList.remove('scegliendo'); barraSu.hidden = barraGiu.hidden = true; for (const b of document.querySelectorAll('#pagina .presa')) b.classList.remove('presa'); mettiTasti();
}
function segnaPrese() {
  if (!scegliendo) return; const l = listaQui(), ci = new Set(l.map(f => f.id)); for (const k of [...prese.keys()]) if (!ci.has(k)) prese.delete(k);
  for (const b of document.querySelectorAll('#pagina .griglia-foto .foto')) { const si = prese.has(l[+b.dataset.i]?.id); b.classList.toggle('presa', si); b.setAttribute('aria-pressed', si); }
  segnaPresa(); contaPrese();
}
function segnaPresa() { const b = $('#presa'), si = prese.has(lista[ora]?.id); b.hidden = !(aperto && scegliendo); b.classList.toggle('si', si); b.setAttribute('aria-label', si ? 'Togli dalla scelta' : 'Aggiungi alla scelta'); }
function contaPrese() {
  const l = scelteQui(), n = l.length, g = gruppi(l.filter(siPuo)), primo = g[0]?.length || 0, resto = g.flat().length - primo, soli = navigator.share ? l.filter(f => !siPuo(f)) : [];
  barraSu.style.height = ($('.testata')?.offsetHeight || 72) + 'px'; barraSu.firstChild.textContent = n ? `${n.toLocaleString('it-IT')} scelt${fine(l)}` : 'Scegli le foto';
  barraSu.lastChild.textContent = n && n === listaQui().length ? 'Nessuna' : 'Tutte'; barraSu.lastChild.disabled = !!lavoro;
  barraGiu.firstChild.textContent = lavoro?.riga || [avviso, soli.length && `${conta({ n: soli.length, v: soli.filter(f => f.f).length })} si ${soli.length === 1 ? 'può' : 'possono'} solo copiare`].filter(Boolean).join('\n');
  bManda.disabled = !primo || !!lavoro; bCopia.disabled = !n || !!lavoro; bManda.lastChild.textContent = resto ? `prima ${primo}, poi ${resto}` : ''; bCopia.lastChild.textContent = n ? quantoPesa(l.reduce((a, f) => a + (f.s || 0), 0)) : '';
  bFerma.hidden = !lavoro?.copia; bCopia.hidden = !!lavoro?.copia; bManda.hidden = !navigator.share || !!lavoro?.copia;
}
/* le prime da condividere si preparano mentre lui sceglie: al tocco partono subito */
function cambiata() {
  avviso = ''; segnaPrese(); clearTimeout(attesaPronte);
  attesaPronte = setTimeout(() => { for (const [k, x] of pronte) if (!prese.has(x.f.id)) { x.stop.abort(); pronte.delete(k); } insieme((gruppi(scelteQui().filter(siPuo))[0] || []).filter(f => !f.f), 3, f => scegliendo && prese.has(f.id) && pronta(f).p.catch(() => {})); }, 450);
}
function pronta(f) {
  const k = f.id + f.r; let x = pronte.get(k); if (x) return x; x = { f, stop: new AbortController(), n: 0 }; pronte.set(k, x);
  x.p = daMandare(f, x.stop.signal, n => { x.n = n; x.passo?.(); }).then(b => x.file = b); x.p.catch(() => { if (pronte.get(k) === x) pronte.delete(k); }); return x;
}
const scegli = f => { if (!f || lavoro) return; prese.has(f.id) ? prese.delete(f.id) : prese.set(f.id, f); cambiata(); };
async function condividiPrese() {
  let g = gruppi(scelteQui().filter(siPuo))[0]; if (lavoro || !g) return; const io = lavoro = { stop: new AbortController() }; let atteso = false; avviso = '';
  try {
    if (!g.every(f => pronte.get(f.id + f.r)?.file)) {
      atteso = true; let n = 0; const dico = (p = 0) => { if (lavoro !== io) return; io.riga = `Preparo ${Math.min(n + 1, g.length)} di ${g.length}` + (p ? `: ${p}%` : ''); contaPrese(); }; dico();
      await insieme(g, 3, async f => { const x = pronta(f); x.passo = () => dico(x.n);
        /* una foto che Dropbox non sa preparare non deve fermare le altre */
        try { await x.p; } catch (e) { if (io.stop.signal.aborted || e?.rete || e?.scaduto || e?.stato >= 429 || e instanceof TypeError) throw e; nonVa.add(f.id); }
        n++; dico(); });
      if (lavoro !== io) return; g = g.filter(siPuo); if (!g.length) return;
    }
    let l = g.map(f => pronte.get(f.id + f.r).file); while (l.length > 1 && l.reduce((a, f) => a + f.size, 0) > TETTO_MANDA) { l = l.slice(0, -1); g = g.slice(0, -1); }
    await navigator.share({ files: l }); if (lavoro !== io) return;
    for (const f of g) { prese.delete(f.id); pronte.delete(f.id + f.r); } lavoro = null; if (!prese.size) return torna();
    cambiata(); const k = scelteQui().filter(siPuo).length; avviso = `${g.length} condivis${fine(g)}` + (k ? `, ne ${k === 1 ? 'resta 1' : 'restano ' + k.toLocaleString('it-IT')}` : ''); salvaPosto();
  } catch (e) {
    if (lavoro !== io) return; const ci = g.every(f => pronte.get(f.id + f.r)?.file);
    /* passati cinque secondi dal tocco Android vuole un altro tocco */
    avviso = e?.name === 'AbortError' ? '' : !ci ? 'Non sono arrivate tutte: tocca Condividi per riprovare' : atteso && e?.name === 'NotAllowedError' ? `${g.length === 1 ? 'È pront' : 'Sono pront'}${fine(g)}: tocca Condividi` : 'Il telefono non riesce a condividerl' + fine(g);
  } finally { if (lavoro === io) lavoro = null; if (scegliendo) contaPrese(); }
}
const NATURA = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', bmp: 'image/bmp', tif: 'image/tiff', tiff: 'image/tiff', heic: 'image/heic', heif: 'image/heif', dng: 'image/x-adobe-dng', cr2: 'image/x-canon-cr2', mp4: 'video/mp4', m4v: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm', '3gp': 'video/3gpp', avi: 'video/x-msvideo', mpg: 'video/mpeg', mpeg: 'video/mpeg', wmv: 'video/x-ms-wmv', mts: 'video/mp2t', mkv: 'video/x-matroska', flv: 'video/x-flv' };
async function copiaPrese() {
  const l = scelteQui(); if (lavoro || !l.length) return; const io = lavoro = { copia: true, stop: new AbortController() }, fermo = io.stop.signal, fatte = []; let perse = 0, ultima = Promise.resolve(); avviso = '';
  const chiede = l.length > 1 && !localStorage.getItem('ricordi-copia'), dico = () => { if (lavoro !== io) return; io.riga = `Copio ${Math.min(fatte.length + perse + 1, l.length).toLocaleString('it-IT')} di ${l.length.toLocaleString('it-IT')}` + (chiede ? '\nSe Chrome chiede il permesso, tocca Consenti' : ''); segnaPrese(); }; dico();
  const acceso = await navigator.wakeLock?.request('screen').catch(() => null);
  await insieme(l, 2, async f => {
    for (let giro = 0; !fermo.aborted; giro++) try {
      const b = await (await chiama(CONTENUTI + '/2/files/download', { arg: { path: f.id }, segnale: fermo })).blob(); if (fermo.aborted) return;
      await (ultima = ultima.then(() => { const u = URL.createObjectURL(new Blob([b], { type: NATURA[f.n.split('.').pop().toLowerCase()] || 'application/octet-stream' })), a = document.createElement('a'); a.href = u; a.download = f.n; a.click(); setTimeout(() => URL.revokeObjectURL(u), 120000); return pausa(150); }));
      fatte.push(f); prese.delete(f.id); return dico();
    } catch { if (fermo.aborted) return; if (giro >= 2) { perse++; return dico(); } await pausa(1500 * (giro + 1)); }
  });
  acceso?.release().catch(() => {}); if (fatte.length > 1) localStorage.setItem('ricordi-copia', '1');
  const n = fatte.length, copiate = n && (n === 1 ? '1 copiat' : n.toLocaleString('it-IT') + ' copiat') + fine(fatte);
  /* finita, o lasciata a meta' con la X: lo dice in basso; se la scelta resta aperta lo dice la barra */
  if (lavoro === io && prese.size) { lavoro = null; avviso = [copiate, perse && `${perse === 1 ? '1 non è arrivata' : perse.toLocaleString('it-IT') + ' non sono arrivate'}: tocca Copia per riprovare`].filter(Boolean).join(', '); segnaPrese(); return salvaPosto(); }
  if (lavoro === io) { lavoro = null; torna(); } if (n) detto(`${n === 1 ? 'Copiat' + fine(fatte) : copiate} nel telefono: Galleria, album Download`);
}
/* strisciando di lato sulle foto se ne scelgono tante in fila; vicino ai bordi la pagina scorre da sola */
function stendi() {
  const alto = barraSu.offsetHeight + 6, basso = barraGiu.getBoundingClientRect().top - 6, b = document.elementFromPoint(stesa.px, Math.max(alto, Math.min(basso, stesa.py)))?.closest?.('.griglia-foto .foto'), n = b ? +b.dataset.i : stesa.n; if (n === stesa.n) return;
  stesa.n = n; prese = new Map(stesa.prima); const l = listaQui(); for (let i = Math.min(stesa.i, n); i <= Math.max(stesa.i, n); i++) if (l[i]) stesa.si ? prese.set(l[i].id, l[i]) : prese.delete(l[i].id); segnaPrese();
}
function scorriStesa() {
  if (!stesa?.via) return; const su = barraSu.offsetHeight + 56 - stesa.py, giu = stesa.py - barraGiu.getBoundingClientRect().top + 56, v = su > 0 ? -su : giu > 0 ? giu : 0;
  if (v) { scrollBy(0, Math.max(-14, Math.min(14, v / 4))); stendi(); } requestAnimationFrame(scorriStesa);
}
document.addEventListener('pointerdown', e => { stesa = null; const b = scegliendo && !lavoro && !aperto && e.isPrimary && !e.button && e.target.closest?.('.griglia-foto .foto'); if (b) stesa = { i: +b.dataset.i, x: e.clientX, y: e.clientY }; });
document.addEventListener('pointermove', e => {
  if (!stesa || !e.isPrimary) return; const dx = Math.abs(e.clientX - stesa.x), dy = Math.abs(e.clientY - stesa.y);
  if (!stesa.via) { if (Math.hypot(dx, dy) < 12) return; if (dx < dy) { stesa = null; return; } Object.assign(stesa, { via: true, prima: new Map(prese), si: !prese.has(listaQui()[stesa.i]?.id), n: -1, px: e.clientX, py: e.clientY }); requestAnimationFrame(scorriStesa); }
  stesa.px = e.clientX; stesa.py = e.clientY; stendi();
}, { passive: true });
for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, () => { if (stesa?.via) { giaTenuta = true; cambiata(); } stesa = null; });

async function mettiCopertina(f, k, su) {
  const prima = scelte.get(k); scelte.set(k, { id: f.id, su });
  try { await salvaScelte(); } catch { prima ? scelte.set(k, prima) : scelte.delete(k); return detto('Non sono riuscito a salvarla: riprova'); }
  const r = riassunto.get(k); if (r) r.cop = f;
  for (const b of document.querySelectorAll('#pagina .cartella')) if (b.dataset.apri === k) { const c = b.querySelector('.copertina'); c.innerHTML = img(f, 1); accendi(c); }
  detto(`Fatto: è la copertina di «${nomeCartella(k)}»`);
}
/* dito tenuto premuto su una cartella: va nel riquadro iniziale, o se c'e' gia' si toglie */
function scegliRiquadro(k) {
  if (!cartelle.has(k)) return; const c = nelRiquadro(), via = c === k;
  navigator.vibrate?.(18);
  foglio(`<h2>${esc(nomeCartella(k))}</h2><button class="voce" id="mettila">${via ? SEGNI.senza : SEGNI.riquadro}<span>${via ? 'Nessun riquadro iniziale' : 'Metti nel riquadro iniziale'}<small>${!via && c ? `Al posto di «${esc(nomeCartella(c))}»` : ''}</small></span></button><div class="fila"><button class="chiaro" data-fai="chiudi-foglio">Annulla</button></div>`);
  $('#mettila').onclick = () => { chiudiFoglio(); mettiRiquadro(via ? '' : k); };
}
async function mettiRiquadro(k) {
  const prima = riquadro; riquadro = k ? segnaRiquadro(k) : null;
  try { await scrivi('riquadro', riquadro); } catch { riquadro = prima; return detto('Non sono riuscito a salvarlo: riprova'); }
  altezze.delete(''); if (!dove()) { firma = ''; disegna(); }
  detto(k ? `Fatto: «${nomeCartella(k)}» è nel riquadro iniziale` : 'Fatto: nessun riquadro iniziale');
}
const DATENERE = '#pagina [data-apri],#pagina [data-i]'; let tenuta = null, attesaTenuta = 0, giaTenuta = false, tx = 0, ty = 0;
const molla = () => { clearTimeout(attesaTenuta); tenuta = null; };
const tieni = () => { const b = tenuta; molla(); if (b?.isConnected && scegliendo) { if (b.dataset.i && !aperto && !lavoro) { giaTenuta = true; stesa = null; navigator.vibrate?.(18); apriVisore(listaQui(), +b.dataset.i); } } else if (b?.isConnected && $('#velo').hidden) { giaTenuta = true; b.dataset.apri ? scegliRiquadro(b.dataset.apri) : scegliCopertina(listaQui()[+b.dataset.i]); } };
document.addEventListener('pointerdown', e => {
  molla(); giaTenuta = false; const b = e.isPrimary && !e.button && e.target.closest?.(DATENERE); if (!b) return;
  tenuta = b; tx = e.clientX; ty = e.clientY; attesaTenuta = setTimeout(tieni, 550);
}, true);
document.addEventListener('pointermove', e => { if (tenuta && Math.hypot(e.clientX - tx, e.clientY - ty) > 10) molla(); }, { passive: true });
for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, molla);
addEventListener('scroll', molla, { passive: true });
/* il telefono segnala da se' il dito tenuto: niente menu del browser, si apre il nostro foglio */
document.addEventListener('contextmenu', e => {
  const b = e.target.closest?.(DATENERE); if (b || e.target.closest?.('#velo')) e.preventDefault();
  if (b && (tenuta || e.pointerType === 'mouse')) { tenuta = b; tieni(); }
});
/* alzando il dito dopo averlo tenuto non si deve aprire anche la cartella */
document.addEventListener('click', e => { if (giaTenuta) { giaTenuta = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
async function menu() {
  let mega = 0; try { mega = Math.round((await navigator.storage.estimate()).usage / 1e6); } catch {}
  foglio(`<button class="voce" data-fai="aggiorna">${SEGNI.aggiorna}<span>Aggiorna<small>Cerca foto e cartelle nuove in Dropbox</small></span></button>${giaApp ? '' : `<button class="voce" data-fai="icona">${SEGNI.telefono}<span>Metti l'icona sul telefono</span></button>`}<button class="voce" data-fai="libera">${SEGNI.spazio}<span>Libera spazio<small>Ricordi occupa ${mega} MB. In Dropbox non si tocca niente</small></span></button><button class="voce" data-fai="scollega">${SEGNI.stacca}<span>Scollega Dropbox</span></button>`);
}
async function mettiIcona() {
  chiudiFoglio();
  if (invito) { const i = invito; invito = null; i.prompt(); const r = await i.userChoice; if (r.outcome === 'accepted') { localStorage.setItem('ricordi-icona', '1'); } firma = ''; disegna(true); return; }
  const android = /android/i.test(navigator.userAgent);
  foglio(`<h2>Metti l'icona sul telefono</h2><ol><li>Tocca i tre puntini del browser, in alto a destra.</li><li>Scegli «Aggiungi a schermata Home» o «Installa app».</li><li>Conferma con Installa.</li></ol>${android ? '<p>Se non trovi la voce, apri prima la pagina in Chrome.</p>' : ''}<div class="fila">${android ? `<a class="chiaro" style="text-decoration:none" href="intent://${QUI.replace(/^https?:\/\//, '')}#Intent;scheme=https;package=com.android.chrome;end">Apri in Chrome</a>` : ''}<button class="pieno" data-fai="chiudi-foglio">Ho capito</button></div>`);
}
const AZIONI = {
  scegli: () => iniziaScelta(), presa: () => scegli(lista[ora]), 'manda-prese': condividiPrese, 'copia-prese': copiaPrese, 'ferma-prese': () => lavoro?.stop.abort(),
  tutte: () => { const l = listaQui(); prese = prese.size === l.length ? new Map() : new Map(l.map(f => [f.id, f])); cambiata(); },
  mesi: () => fogliaMesi(), 'cerca-chat': () => fogliaCerca(),
  collega: chiediPermesso, cerca: () => { ricerca = ''; vai('cerca'); }, indietro, esci, menu, icona: mettiIcona, 'chiudi-foglio': chiudiFoglio,
  aggiorna: () => { chiudiFoglio(); guasto = ''; leggiDropbox(); },
  libera: async () => { chiudiFoglio(); await caches.delete(nomeCassa); await caches.delete(nomeGrandi); firma = ''; disegna(true); },
  /* "No" sta dove si e' appena toccato e "Si'" si accende dopo un secondo: due tocchi di fila non scollegano niente */
  scollega: () => { foglio('<h2>Sei sicuro di voler scollegare Dropbox?</h2><p>Ricordi non vedrà più le tue foto e, per riaverle, dovrai ricollegarla da capo. In Dropbox resta tutto com\'è.</p><div class="colonna"><button class="chiaro" data-fai="scollega-si" disabled>Sì, scollega</button><button class="pieno" data-fai="chiudi-foglio">No, resta collegata</button></div>'); const b = $('#velo [data-fai=scollega-si]'); setTimeout(() => b.disabled = false, 1000); },
  'scollega-si': async () => { chiudiFoglio(); try { await chiama(API + '/2/auth/token/revoke'); } catch {} permesso = null; localStorage.removeItem(POSTO); localStorage.removeItem('ricordi-segni'); await scrivi('permesso'); await scrivi('indice'); await caches.delete(nomeCassa); await caches.delete(nomeGrandi); location.replace(QUI); }
};
document.addEventListener('click', e => {
  const v = $('#velo'); if (e.target === v) return chiudiFoglio();
  const b = e.target.closest('[data-fai],[data-apri],[data-i],[data-vai],[data-suona],[data-chi],[data-vai-a]'); if (!b) return;
  if (b.dataset.fai) return AZIONI[b.dataset.fai]();
  if (b.dataset.apri) return vai(b.dataset.apri);
  if (b.dataset.vai) return vai(b.dataset.vai);
  if (b.dataset.suona) return suonaVocale(b.closest('.vocale').dataset.v);
  if (b.dataset.chi !== undefined) return soloDi(b);
  if (b.dataset.vaiA) { const n = +b.dataset.vaiA, l = b.dataset.lampo; document.activeElement?.blur?.(); chiudiFoglio(); return vaiMessaggio(n, l); }
  if (scegliendo) return scegli(listaQui()[+b.dataset.i]);
  document.activeElement?.blur?.(); lettore.pause(); apriVisore(listaQui(), +b.dataset.i);
});

/* ---------- visore a schermo intero ---------- */
const visore = $('#visore'), nastro = $('#nastro'), SPAZIO = 28;
let lista = [], ora = 0, verso = 1, quadri = new Map(), aperto = false, mioPieno = false, uscita = Promise.resolve(), veglia = null;
let L = innerWidth, A = innerHeight;
/* fra i tondini e la foto ci vuole aria: in piedi una foto alta scende di poco, se sotto c'e' posto, cosi' i tondini restano sul nero */
let sottoTasti = 0; const misuraTasti = () => { sottoTasti = tasti.firstChild.getBoundingClientRect().bottom + 12; };
const scosto = h => { const c = (A - h) / 2; return A <= L || c >= sottoTasti || 2 * c < sottoTasti + 4 ? 0 : sottoTasti - c; };
const assesta = (q, nw = q.nw, nh = q.nh) => { q.nw = nw; q.nh = nh; if (nw) q.el.style.setProperty('--giu-foto', scosto(nh * Math.min(L / nw, A / nh)) + 'px'); };
const misurata = async u => { const i = new Image(); i.src = u; await i.decode(); return i; };
const pos = (q, dx, dy = 0) => { q.el.style.transform = `translate3d(${(q.i - ora) * (L + SPAZIO) + dx}px,${q.i === ora ? dy : 0}px,0)`; };
function quadro(i) {
  let q = quadri.get(i); if (q) return q;
  const f = lista[i], el = document.createElement('div'); el.className = 'quadro';
  q = { i, f, el, z: 1, x: 0, y: 0 };
  if (f.f) {
    el.innerHTML = `<img class="ferma" alt=""><button class="avvia" aria-label="Guarda il video">${SEGNI.via}</button><div class="scritta">${f.x ? 'Questo si guarda in Dropbox' : 'Video'}</div>`; let grande = false;
    const i = el.firstChild, s = el.lastChild, metti = u => misurata(u).then(m => { assesta(q, m.naturalWidth, m.naturalHeight); i.src = u; if (!q.vista) { q.vista = true; if (s.textContent === 'Video') s.textContent = ''; } }).catch(() => {});
    piccola(f).then(u => { if (u && !grande) metti(u); });
    scaricaGrande(f).then(async b => { if (!b) return; const u = URL.createObjectURL(b), n = new Image(); n.src = u; await n.decode(); grande = true; metti(u); setTimeout(() => URL.revokeObjectURL(u), 60000); }).catch(() => {});
  }
  else {
    el.innerHTML = '<div class="tela"><img class="sfocata" alt=""><img class="nitida" alt=""></div><span class="rotella" hidden></span>';
    q.tela = el.firstChild; q.sf = q.tela.children[0]; q.ni = q.tela.children[1]; q.ro = el.lastChild;
    const g = grandi.get(f.id + f.r);
    if (g) nitida(q, g); else { piccola(f).then(async u => { const m = u && await misurata(u); if (m && !q.ok) { assesta(q, m.naturalWidth, m.naturalHeight); q.sf.src = u; } }).catch(() => {}); setTimeout(() => { if (!q.ok) q.ro.hidden = false; }, 900); }
  }
  nastro.append(el); quadri.set(i, q); return q;
}
function nitida(q, u) {
  const prova = new Image(); prova.src = u;
  prova.decode().then(() => { q.ok = true; assesta(q, prova.naturalWidth, prova.naturalHeight); q.ni.src = u; q.ni.classList.add('pronta'); q.ro.hidden = true; }).catch(() => {});
}
quandoArriva = (f, u) => { for (const q of quadri.values()) if (q.f === f && !q.ok) nitida(q, u); };
function sistema(dx = 0, morbido = 0) {
  for (let i = ora - 1; i <= ora + 1; i++) if (i >= 0 && i < lista.length) quadro(i);
  for (const [i, q] of quadri) {
    if (Math.abs(i - ora) > 2) { q.el.remove(); quadri.delete(i); continue; }
    q.el.style.transition = morbido ? `transform ${morbido}ms cubic-bezier(.22,.8,.3,1)` : 'none'; pos(q, dx);
    if (i !== ora) { if (q.z !== 1) { q.z = 1; q.x = q.y = 0; q.tela.style.transition = 'none'; q.tela.style.transform = ''; } if (q.video) { q.video.remove(); q.video = null; q.el.querySelector('.avvia').hidden = false; } }
  }
  $('#conto').textContent = (ora + 1).toLocaleString('it-IT') + ' di ' + lista.length.toLocaleString('it-IT'); segnaPresa();
}
const prossime = () => voglio([0, verso, 2 * verso, -verso, 3 * verso, 4 * verso].map(d => lista[ora + d]));
function apriVisore(l, i) {
  lista = l; ora = i; verso = 1; aperto = true; L = innerWidth; A = innerHeight; nastro.innerHTML = ''; quadri.clear();
  $('#sopra').classList.remove('vedi'); visore.hidden = false; visore.style.background = ''; document.body.style.overflow = 'hidden';
  avanti({ dentro: true, visore: true }, location.href); mettiTasti(); misuraTasti();
  if (!giaApp && document.documentElement.requestFullscreen) uscita.then(() => aperto && document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => mioPieno = aperto)).catch(() => {});
  sistema(); prossime(); resta();
}
const resta = async () => { try { veglia = await navigator.wakeLock.request('screen'); } catch {} };
function spegniVisore() {
  if (!aperto) return; aperto = false; visore.hidden = true; nastro.innerHTML = ''; quadri.clear(); voglio([]); document.body.style.overflow = ''; mettiTasti();
  veglia?.release().catch(() => {}); veglia = null;
  mioPieno = false; if (document.fullscreenElement) uscita = document.exitFullscreen().catch(() => {});
  const b = document.querySelector(`#pagina [data-i="${ora}"]`); if (b) { const r = b.getBoundingClientRect(); if (r.top < ($('.testata')?.offsetHeight || 70) || r.bottom > innerHeight) b.scrollIntoView({ block: 'center' }); }
}
const chiudiVisore = () => { if (!aperto) return; if (!foglioSopra) return torna(); foglioSopra = false; $('#velo').hidden = true; torna(2); };
function gira(d) { const n = ora + d; if (n < 0 || n >= lista.length) return sistema(0, 200); verso = d; ora = n; sistema(0, 230); $('#sopra').classList.remove('vedi'); prossime(); }

/* misure della foto dentro lo schermo, per ingrandirla senza farla scappare */
function limiti(q) {
  const nw = q.nw || L, nh = q.nh || A, k = Math.min(L / nw, A / nh), w = nw * k, h = nh * k, sc = scosto(h), ox = (L - w) / 2, oy = (A - h) / 2 + sc;
  const asse = (o, d, S, v, s = 0) => d * q.z <= S ? (S - d * q.z) / 2 + Math.min(s, (S - d * q.z) / 2) - o * q.z : Math.min(-o * q.z, Math.max(S - (o + d) * q.z, v));
  return { w, h, x: asse(ox, w, L, q.x), y: asse(oy, h, A, q.y, sc) };
}
function ingrandisci(q, z, cx, cy, morbido) {
  if (!q.tela) return; z = Math.max(1, Math.min(6, z));
  q.x = cx - (cx - q.x) * z / q.z; q.y = cy - (cy - q.y) * z / q.z; q.z = z;
  if (z === 1) q.x = q.y = 0; else { const l = limiti(q); q.x = l.x; q.y = l.y; }
  q.tela.style.transition = morbido ? 'transform .22s ease-out' : 'none'; q.tela.style.transform = z === 1 ? '' : `translate(${q.x}px,${q.y}px) scale(${z})`;
  if (z > 1.8 && !q.intera && q.ok && MOSTRABILI.test(q.f.n)) { q.intera = true; originale(q.f).then(b => { if (quadri.get(q.i) !== q) return; const u = URL.createObjectURL(b), p = new Image(); p.src = u; p.decode().then(() => { q.ni.src = u; }).catch(() => {}); setTimeout(() => URL.revokeObjectURL(u), 60000); }).catch(() => { q.intera = false; }); }
}
/* i video delle macchine fotografiche di una volta (avi, mpg) il telefono non li sa aprire: li fa vedere Dropbox */
const inDropbox = f => { const m = madre(f.k), l = []; for (let k = m; k.length > radice.length; k = madre(k)) l.unshift(nomeCartella(k)); return 'https://www.dropbox.com/home' + [RADICE, ...l.map(n => '/' + n)].map(encodeURI).join('') + '?preview=' + encodeURIComponent(f.n); };
async function guardaVideo(q) {
  if (q.f.x) return void window.open(inDropbox(q.f), '_blank', 'noopener');
  const b = q.el.querySelector('.avvia'), s = q.el.querySelector('.scritta'); b.hidden = true; s.textContent = 'Un attimo';
  try {
    const { link } = await (await chiama(API + '/2/files/get_temporary_link', { corpo: { path: q.f.id } })).json();
    if (quadri.get(q.i) !== q || q.i !== ora) { b.hidden = false; s.textContent = q.vista ? '' : 'Video'; return; }
    const v = document.createElement('video'); v.controls = true; v.playsInline = true; v.autoplay = true; v.src = link; v.controlsList = 'nodownload nofullscreen';
    v.onerror = () => { v.remove(); q.video = null; s.textContent = 'Questo video il telefono non riesce ad aprirlo'; };
    q.video = v; q.el.append(v); s.textContent = '';
  } catch { b.hidden = false; s.textContent = 'Il video non è arrivato, riprova'; }
}

/* dita */
const dita = new Map(); let attesaPremuto = 0; let g = null, ultimoTocco = 0, attesaTocco = 0, ultimoPunto = null;
const xDi = q => new DOMMatrixReadOnly(getComputedStyle(q.el).transform).m41;
visore.addEventListener('pointerdown', e => {
  if (e.target.closest('#sopra.vedi button')) return;
  const q = quadri.get(ora); if (!q) return;
  if (q.video && e.clientY > A - 110) return;
  dita.set(e.pointerId, e); try { visore.setPointerCapture(e.pointerId); } catch {}
  if (dita.size === 1) {
    const dx0 = xDi(q); sistema(dx0);
    g = { tipo: '', x: e.clientX, y: e.clientY, t: performance.now(), dx0, dx: dx0, dy: 0, qx: q.x, qy: q.y, tracce: [[performance.now(), e.clientX, e.clientY]], bersaglio: e.target };
    /* dito tenuto fermo sulla foto: si sceglie la copertina */
    const mio = g; clearTimeout(attesaPremuto); attesaPremuto = setTimeout(() => { if (g !== mio || g.tipo || dita.size !== 1 || !siManda(q.f) && (q.f.f || !cartelleSopra(q.f).length)) return; dita.clear(); g = null; ultimoTocco = 0; clearTimeout(attesaTocco); sistema(0, Math.abs(dx0) > 1 ? 160 : 0); scegliCopertina(); }, 600);
  } else if (dita.size === 2 && q.tela) {
    const [a, b] = [...dita.values()]; if (g && g.tipo === 'scorri') sistema(0);
    g = { tipo: 'pizzico', d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1, z: q.z, mx: (a.clientX + b.clientX) / 2, my: (a.clientY + b.clientY) / 2 };
  }
});
visore.addEventListener('pointermove', e => {
  if (!dita.has(e.pointerId) || !g) return; dita.set(e.pointerId, e); const q = quadri.get(ora); if (!q) return;
  if (g.tipo === 'pizzico') {
    if (dita.size < 2) return; const [a, b] = [...dita.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), mx = (a.clientX + b.clientX) / 2, my = (a.clientY + b.clientY) / 2;
    q.x += mx - g.mx; q.y += my - g.my; g.mx = mx; g.my = my; ingrandisci(q, g.z * d / g.d, mx, my); return;
  }
  const dx = e.clientX - g.x, dy = e.clientY - g.y; g.tracce.push([performance.now(), e.clientX, e.clientY]); if (g.tracce.length > 6) g.tracce.shift();
  if (!g.tipo) {
    if (Math.hypot(dx, dy) < 9) return;
    if (q.z > 1) { const l = limiti({ ...q, x: q.x + Math.sign(dx) * 4 }); g.tipo = Math.abs(dx) > Math.abs(dy) * 1.6 && Math.abs(l.x - q.x) < 1 ? 'scorri' : 'sposta'; }
    else g.tipo = Math.abs(dx) >= Math.abs(dy) * .8 ? 'scorri' : dy > 0 ? 'giu' : 'niente';
  }
  if (g.tipo === 'scorri') { let v = g.dx0 + dx; if ((ora === 0 && v > 0) || (ora === lista.length - 1 && v < 0)) v *= .3; g.dx = v; for (const x of quadri.values()) pos(x, v); }
  else if (g.tipo === 'giu') { g.dy = Math.max(0, dy); pos(q, 0, g.dy); visore.style.background = `rgba(0,0,0,${1 - Math.min(.7, g.dy / A)})`; }
  else if (g.tipo === 'sposta') { q.x = g.qx + dx; q.y = g.qy + dy; const l = limiti(q); q.x = l.x; q.y = l.y; q.tela.style.transition = 'none'; q.tela.style.transform = `translate(${q.x}px,${q.y}px) scale(${q.z})`; }
});
function alza(e) {
  if (!dita.delete(e.pointerId) || !g) return; const q = quadri.get(ora), t = g;
  if (t.tipo === 'pizzico') { if (dita.size === 1 && q) { const p = [...dita.values()][0]; if (q.z < 1.05) ingrandisci(q, 1, 0, 0, true); g = { tipo: q.z > 1 ? 'sposta' : 'niente', x: p.clientX, y: p.clientY, t: 0, dx0: 0, dx: 0, dy: 0, qx: q.x, qy: q.y, tracce: [] }; } else g = null; return; }
  if (dita.size) return; g = null; if (!q) return;
  const [t0, x0, y0] = t.tracce[0] || [0, 0, 0], dt = Math.max(1, performance.now() - t0), vx = (e.clientX - x0) / dt, vy = (e.clientY - y0) / dt;
  if (t.tipo === 'scorri') {
    /* conta il gesto del dito, non dove si trova la foto: cosi' anche a raffica ogni strisciata vale una foto */
    if (e.type === 'pointercancel') return sistema(0, 200);
    if (Math.abs(vx) > .28 && Math.abs(e.clientX - t.x) > 12) return gira(vx < 0 ? 1 : -1);
    return t.dx < -L * .28 ? gira(1) : t.dx > L * .28 ? gira(-1) : sistema(0, 220);
  }
  if (t.tipo === 'giu') { if (t.dy > A * .18 || vy > .6 && t.dy > 30) return chiudiVisore(); visore.style.background = ''; return sistema(0, 200); }
  if (t.tipo) return;
  sistema(0, Math.abs(t.dx0) > 1 ? 160 : 0);
  if (e.type === 'pointercancel' || performance.now() - t.t > 450) return;
  if (t.bersaglio.closest?.('.avvia')) return guardaVideo(q);
  if (q.video) return;
  const adesso = performance.now();
  if (adesso - ultimoTocco < 300 && ultimoPunto && Math.hypot(e.clientX - ultimoPunto[0], e.clientY - ultimoPunto[1]) < 50 && q.tela) {
    clearTimeout(attesaTocco); ultimoTocco = 0;
    if (q.z > 1) return ingrandisci(q, 1, 0, 0, true);
    const l = limiti(q), pieno = Math.max(L / l.w, A / l.h); return ingrandisci(q, pieno > 1.25 && pieno < 3 ? pieno : 2.2, e.clientX, e.clientY, true);
  }
  ultimoTocco = adesso; ultimoPunto = [e.clientX, e.clientY];
  attesaTocco = setTimeout(() => $('#sopra').classList.toggle('vedi'), 300);
}
visore.addEventListener('pointerup', alza); visore.addEventListener('pointercancel', alza);
visore.addEventListener('contextmenu', e => e.preventDefault());
/* senza questo, dopo una strisciata veloce Chrome crede che la pagina scorra ancora e si mangia il tocco seguente */
for (const n of ['touchstart', 'touchmove']) visore.addEventListener(n, e => { if (e.cancelable && !e.target.closest('#sopra.vedi button, video')) e.preventDefault(); }, { passive: false });
addEventListener('keydown', e => { if (PROPRIO && e.key === 'Escape') return; if (!aperto || foglioSopra) { if (e.key === 'Escape') scegliendo && $('#velo').hidden ? torna() : chiudiFoglio(); return; } if (e.key === 'ArrowRight' || e.key === ' ') gira(1); else if (e.key === 'ArrowLeft') gira(-1); else if (e.key === 'Escape') chiudiVisore(); });
addEventListener('resize', () => { L = innerWidth; A = innerHeight; if (scegliendo) contaPrese(); if (!aperto) return; misuraTasti(); for (const q of quadri.values()) assesta(q); dita.clear(); g = null; const q = quadri.get(ora); if (q && q.z > 1) ingrandisci(q, 1, 0, 0); sistema(); });
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && aperto && mioPieno) { mioPieno = false; chiudiVisore(); } });
addEventListener('pagehide', salvaPosto);
document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') return salvaPosto(); if (aperto) resta(); novita(15e3); });
/* le cose nuove di Dropbox arrivano da sole: appena si torna nell'app e, mentre e' aperta, una volta al minuto */
const novita = dopo => { if (permesso && !leggendo && Date.now() - ultimaLettura > dopo) { ultimaLettura = Date.now(); leggiDropbox(); } };
setInterval(() => { if (document.visibilityState === 'visible' && completo && !senzaRete && !guasto && !aperto && !scegliendo && $('#velo').hidden) novita(55e3); }, 10e3);
function tornato() { if (foglioSopra) { foglioSopra = false; $('#velo').hidden = true; return; } if (!$('#velo').hidden) chiudiFoglio(); if (aperto) { spegniVisore(); const p = poi; poi = null; return p?.(); } if (scegliendo) return finisciScelta(); firma = ''; disegna(); }
if (!PROPRIO) addEventListener('popstate', tornato);
addEventListener('online', () => { if (permesso && senzaRete) leggiDropbox(); });
addEventListener('beforeinstallprompt', e => { e.preventDefault(); invito = e; if (permesso && !aperto && !dove()) disegna(true); });
addEventListener('appinstalled', () => { invito = null; localStorage.setItem('ricordi-icona', '1'); firma = ''; if (!aperto) disegna(true); });

/* ---------- avvio ---------- */
let ultimaLettura = Date.now();
(async () => {
  history.scrollRestoration = 'manual';
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  const q = new URLSearchParams(location.search); let nota = '';
  if (q.has('code') || q.has('error')) {
    let p = null; try { p = JSON.parse(localStorage.getItem('ricordi-prova')); } catch {}
    localStorage.removeItem('ricordi-prova'); history.replaceState(null, '', QUI);
    if (q.has('code') && p && q.get('state') === p.stato) {
      $('#pagina').innerHTML = '<div class="benvenuto"><img src="ricordi-512.png" alt=""><div class="lettura"><span class="rotella"></span>Mi collego a Dropbox</div></div>';
      try { await gettone({ grant_type: 'authorization_code', code: q.get('code'), code_verifier: p.prova, redirect_uri: QUI }); navigator.storage?.persist?.(); }
      catch (e) { nota = e.rete ? 'Internet non ha risposto: riprova.' : 'Il collegamento non è riuscito: riprova.'; }
    } else nota = q.has('error') ? 'Senza il permesso Ricordi non può vedere le foto.' : 'Il collegamento non è riuscito: riprova.';
  }
  permesso ||= await leggi('permesso').catch(() => null) || null;
  if (!permesso) { if (location.hash) history.replaceState(null, '', QUI); return benvenuto(nota); }
  scelte = new Map(await leggi('copertine').catch(() => null) || []);
  riquadro = await leggi('riquadro').catch(() => null);
  const i = await leggi('indice').catch(() => null);
  if (i) { cartelle = new Map(i.cartelle.map(c => [c.k, c])); file = new Map(i.file.filter(f => veroFile(f.n)).map(f => { if (f.x) f.f = true; return [f.k, f]; })); cursore = i.v === 2 ? i.cursore : null; completo = i.completo; riassumi(); }
  const foto = riprendiPosto(); if (!esiste(dove())) history.replaceState(null, '', QUI);
  disegna(); if (presePrima) iniziaScelta(listaQui().filter(f => presePrima.includes(f.id))); riapriFoto(foto); leggiDropbox(); setTimeout(sfoltisci, 8000);
})();
