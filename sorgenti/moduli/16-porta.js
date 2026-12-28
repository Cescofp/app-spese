// Indirizzo web: icona sulla schermata Home e apertura senza internet. Un file locale salta tutto questo
let invito = null;
const sulWeb = () => location.protocol === 'https:' || location.hostname === 'localhost';
const suIphone = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const daIcona = () => navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
function preparaWeb() {
  if (!sulWeb()) return;
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); invito = e; if (U.porta) ridisegna(); });
  window.addEventListener('appinstalled', () => { invito = null; if (U.porta) ridisegna(); });
}
async function mettiIcona() { const e = invito; if (!e) return; invito = null; e.prompt(); await e.userChoice.catch(() => {}); ridisegna(); }

// Porta: icona sull'iPhone, crea la password, apri, password dimenticata
function vistaPorta() {
  const m = U.porta, vedi = U.pwVedi ? 'text' : 'password';
  const pw = base({ l: m === 'crea' ? 'Password nuova' : 'Password', v: U.pw, t: vedi, ac: m === 'crea' ? 'new-password' : 'current-password', set: (e) => set({ pw: e.target.value, pwErr: '' }) }), pw2 = base({ l: 'Ripeti la password', v: U.pw2, t: vedi, ac: 'new-password', set: (e) => set({ pw2: e.target.value, pwErr: '' }) });
  return {
    crea: m === 'crea', entra: m === 'entra' && !U.persa && (!bioAttivo() || U.usaPw), bio: m === 'entra' && !U.persa && bioAttivo() && !U.usaPw, sblocca: entraBio, sbloccaNome: U.pwAttesa ? 'Attendi…' : 'Sblocca con impronta o volto', usaPw: () => set({ usaPw: true, pwErr: '' }), tornaBio: bioAttivo() && U.usaPw ? () => set({ usaPw: false, pwErr: '' }) : null, persa: U.persa, senza: m === 'senza', rotta: m === 'rotta', icona: m === 'icona', saltaIcona: () => set({ porta: puoCifrare() ? 'crea' : 'senza' }), invito: !!invito && (m === 'crea' || m === 'entra') && !U.persa, mettiIcona, locale: !sulWeb(), web: sulWeb(), carica: !m, campi: m === 'crea' ? [pw, pw2] : [pw], err: U.pwErr, attesa: U.pwAttesa,
    vedi: () => set({ pwVedi: !U.pwVedi }), vediNome: U.pwVedi ? 'Nascondi' : 'Mostra', proponi: () => { const p = proponiPassword(); set({ pw: p, pw2: p, pwVedi: true, pwErr: '' }); }, creaOk: creaPassword, creaNome: U.pwAttesa ? 'Preparo la cassaforte…' : 'Crea la password', apri: entra, apriNome: U.pwAttesa ? 'Apro…' : 'Apri',
    dimenticata: () => set({ persa: true, pwErr: '' }), torna: () => set({ persa: false }), attesaSync: memoria.leggi('attesa') === 'true', cancella: () => cancellaTutto(), senzaOk: async () => { D = datiNuovi(); await scriviSegreto('dati', D); entraNellApp(); }, riprova: () => location.reload()
  };
}
async function creaPassword() {
  if (U.pwAttesa) return;
  const p = U.pw.trim(), debole = passwordDebole(p);
  if (debole) return set({ pwErr: debole });
  if (p !== U.pw2.trim()) return set({ pwErr: 'Le due password sono diverse.' });
  set({ pwAttesa: true, pwErr: '' });
  try { memoria.togli('impronta'); await creaCassaforte(p); D = datiNuovi(); if (!await scriviSegreto('dati', D)) throw new Error('memoria'); entraNellApp(); } catch { D = null; set({ pwAttesa: false, pwErr: 'Non riesco a salvare su questo dispositivo. Controlla che il browser non sia in modalità anonima.' }); }
}
async function entra() {
  if (U.pwAttesa || !U.pw) return;
  set({ pwAttesa: true, pwErr: '' });
  try { CHIAVE = await apriCassaforte(U.pw.trim()); } catch { return set({ pwAttesa: false, pwErr: 'Password sbagliata. Controlla maiuscole e spazi.' }); }
  await carica();
}
async function carica() {
  const leggi = async (k) => { try { return await leggiSegreto(k); } catch { return null; } };
  BASE = await leggi('base'); G = await leggi('github'); CONFL = (await leggi('conflitti')) || [];
  const d = (await leggi('dati')) || BASE;
  // dati di una versione vecchia: prima ne conservo una copia com'erano, poi li completo
  if (d && (d.formato || 1) < FORMATO) await conservaVecchi(d, false);
  D = d ? completa(d) : datiNuovi();
  entraNellApp();
}
function entraNellApp() {
  S.stato = G ? 'attesa' : 'no'; S.errore = ''; S.prove = null; S.occupato = false;
  const pronta = D.impostazioni.pronta;
  U = { ...U0(), screen: pronta ? 'home' : 'avvio', scuro: U.scuro };
  ultimaAzione = Date.now();
  try { history.replaceState({ s: U.screen, f: '' }, ''); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch { /* facoltativo */ }
  sistemaMesi(); sistemaFondi(true); ridisegna(); sincronizza();
}
async function cambiaPassword() {
  if (U.pwAttesa) return;
  const p = U.pw.trim(), debole = passwordDebole(p);
  if (debole) return set({ pwErr: debole });
  if (p !== U.pw2.trim()) return set({ pwErr: 'Le due password nuove sono diverse.' });
  set({ pwAttesa: true, pwErr: '' });
  let k;
  try { k = await apriCassaforte(U.vecchiaPw.trim(), true); } catch { return set({ pwAttesa: false, pwErr: 'La password di adesso è sbagliata.' }); }
  await chiudiCassaforte(p, k); CHIAVE = await apriCassaforte(p);
  set({ pwAttesa: false, pwCambio: false, vecchiaPw: '', pw: '', pw2: '', toast: 'Password cambiata su questo dispositivo', prima: null });
}
async function blocca() {
  if (!D || !memoria.leggi('cassaforte')) return;
  await fila;
  clearTimeout(pianoSync); D = BASE = G = CHIAVE = null; CONFL = []; S.stato = 'no'; S.prove = null;
  BIO.chiave = null; BIO.no = 0; U = { ...U0(), porta: 'entra', scuro: U.scuro }; ridisegna();
}
async function cancellaTutto() {
  await fila;
  clearTimeout(pianoSync); D = BASE = G = CHIAVE = null; CONFL = [];
  ['cassaforte', 'impronta', 'dati', 'base', 'github', 'conflitti', 'attesa', 'copiavecchia', 'passkey'].forEach((k) => memoria.togli(k)); if (window.indexedDB) indexedDB.deleteDatabase('spese-sblocco');
  U = { ...U0(), porta: puoCifrare() ? 'crea' : 'senza', scuro: U.scuro, toast: 'Dati cancellati da questo dispositivo' }; ridisegna();
}

// Avvio e ascolto della pagina
let ultimaAzione = Date.now();
const sveglia = () => { ultimaAzione = Date.now(); };
function controllaBlocco() { if (D && Date.now() - ultimaAzione > +(memoria.leggi('blocco') || 15) * 60000) blocca(); }
function parti() {
  for (const t of document.querySelectorAll('template')) PEZZI[t.id] = numera(t.content);
  U.porta = !memoria.funziona() ? 'rotta' : memoria.leggi('cassaforte') ? 'entra' : memoria.leggi('dati') ? '' : sulWeb() && suIphone() && !daIcona() ? 'icona' : puoCifrare() ? 'crea' : 'senza';
  preparaWeb(); controllaBio();
  document.addEventListener('pointerdown', sveglia, true);
  document.addEventListener('keydown', (e) => {
    sveglia();
    if (e.key === 'Escape' && U.foglio) return chiudi();
    if (e.key === 'Enter' && e.target.localName === 'input' && e.target.type !== 'file') { const m = e.target.closest('[data-modulo]'), b = m && m.querySelector('[data-invio]'); if (b) { e.preventDefault(); b.click(); } }
  }, true);
  document.addEventListener('focusout', () => setTimeout(() => { if (Object.keys(U.bozze).length && !(document.activeElement && document.activeElement.localName === 'input')) { U.bozze = {}; ridisegna(); } }, 0));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { controllaBlocco(); if (D) { sistemaMesi(); sistemaFondi(true); sincronizza(); ridisegna(); } } });
  window.addEventListener('online', () => sincronizza()); window.addEventListener('offline', () => { if (G) { S.stato = 'attesa'; S.errore = 'internet'; ridisegna(); } });
  window.addEventListener('popstate', (e) => { // indietro del telefono: come la freccia, torna nello stesso punto
    if (!D) return;
    const s = (e.state || {}).s || 'home', u = U.scia[U.scia.length - 1], cambia_ = s !== U.screen, y = u && u.s === s ? u.y : 0;
    U = { ...U, foglio: '', screen: s, aperto: '', scia: u && u.s === s ? U.scia.slice(0, -1) : cambia_ ? [] : U.scia, filtro: cambia_ && U.filtro === 'q' ? 'tutti' : U.filtro };
    ridisegna(() => { const m = document.querySelector('main'); if (m && cambia_) m.scrollTop = y; });
  });
  window.addEventListener('storage', async (e) => { // la stessa app aperta in un'altra scheda
    if (!D || e.key !== 'spese.dati' || !e.newValue) return;
    try { const altro = completa(await leggiSegreto('dati')); if (firma(altro) !== firma(D)) { D = fondi(BASE || { impostazioni: {} }, D, altro).dati; ridisegna(); } } catch { /* scheda bloccata o dati cancellati */ }
  });
  window.matchMedia('(min-width: 900px)').addEventListener('change', () => ridisegna());
  setInterval(() => { controllaBlocco(); if (D && G && S.stato === 'attesa' && S.errore !== 'pubblica') sincronizza(); }, 30000);
  ridisegna();
  if (!U.porta) carica();
}
parti();
