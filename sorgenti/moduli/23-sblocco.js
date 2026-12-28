// MODULO 24: sblocco con impronta o volto
// Protezione forte: il dispositivo riconosce la persona e consegna un segreto (estensione PRF delle passkey). Quel segreto apre una
// seconda copia della chiave che cifra i dati. Senza riconoscimento la copia non si apre.
// Protezione semplice, solo se la persona la sceglie: per i dispositivi che riconoscono ma non consegnano il segreto. La seconda copia si apre
// con una chiave che resta nel browser e non si può copiare via codice; l'app la usa solo dopo il riconoscimento.
// La password continua a funzionare sempre.
const BIO = { ci: null, perche: 'Controllo in corso…', chiave: null, id: null, sale: null, prf: '', prf2: '', cod: '', no: 0 };
async function controllaBio() {
  const no = (t, forse) => { BIO.ci = false; BIO.forse = !!forse; BIO.perche = t; ridisegna(); };
  if (!sulWeb() || !puoCifrare()) return no('Serve l\'indirizzo web dell\'app: da un file non funziona.');
  if (!window.PublicKeyCredential || !navigator.credentials) return no('Questo browser non lo permette. Aggiornalo e riprova.');
  // non guardo che cosa dichiara il browser sulla protezione forte: spesso è sbagliato. Lo scopro con una prova vera
  let c = true;
  try { c = await Promise.race([PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable(), new Promise((k) => setTimeout(() => k(true), 3000))]); } catch { /* se non risponde, provo lo stesso */ }
  if (!c) return no(/Windows/.test(navigator.userAgent) ? 'Prima accendi Windows Hello: Impostazioni di Windows, Account, Opzioni di accesso. Bastano il PIN, l\'impronta o il volto.' : 'Prima imposta impronta, volto o PIN nelle impostazioni del dispositivo.', true);
  BIO.ci = true; BIO.perche = ''; ridisegna();
}
// Una riga da mandare a chi aiuta: niente di personale
function codiceBio() {
  const u = navigator.userAgent, t = (e) => (e.exec(u) || [])[1], v = t(/Edg\w*\/(\d+)/), br = v ? 'Edge ' + v : t(/CriOS\/(\d+)/) ? 'Chrome ' + t(/CriOS\/(\d+)/) : t(/Chrome\/(\d+)/) ? 'Chrome ' + t(/Chrome\/(\d+)/) : t(/Firefox\/(\d+)/) ? 'Firefox ' + t(/Firefox\/(\d+)/) : t(/Version\/([\d.]+)/) ? 'Safari ' + t(/Version\/([\d.]+)/) : 'browser';
  const os = suIphone() ? 'iPhone ' + (t(/OS (\d+_\d+)/) || '').replace('_', '.') : /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'Mac' : 'altro';
  return [BIO.cod || 'nessun errore', 'registrazione ' + (BIO.prf || '–'), 'prova ' + (BIO.prf2 || '–'), br, os + (daIcona() ? ', da icona' : ''), 'app ' + VERSIONE].join(' · ');
}
const consiglioBio = () => (/Windows/.test(navigator.userAgent) ? 'Su Windows la protezione forte vuole Windows 11 aggiornato e Chrome o Edge 147 o più nuovo. Quando chiede dove salvare la passkey, scegli Windows Hello o Google Password Manager: con quello di Microsoft la prova non riesce.' : suIphone() ? 'Su iPhone la protezione forte vuole iOS 18.4 o più nuovo. Quando chiede dove salvare la passkey, scegli Password di Apple: con altre app può non riuscire.' : 'Aggiorna il sistema e il browser. Quando chiede dove salvare la passkey, scegli il gestore di password del telefono.');
// La chiave della protezione semplice: sta nel browser, non si può leggere né copiare via codice
function cassettoBio(fai) {
  return new Promise((ok, no) => {
    const r = indexedDB.open('spese-sblocco', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('chiavi');
    r.onerror = () => no(r.error);
    r.onsuccess = () => { const t = r.result.transaction('chiavi', 'readwrite'), q = fai(t.objectStore('chiavi')); t.oncomplete = () => { r.result.close(); ok(q.result); }; t.onerror = () => { r.result.close(); no(t.error); }; };
  });
}
const bioAttivo = () => !!memoria.leggi('impronta') && BIO.ci !== false;
async function chiaveBio(segreto, sale) { // dal segreto del dispositivo alla chiave che apre la copia
  const m = await crypto.subtle.importKey('raw', segreto, 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: sale, info: utf8('app-spese sblocco') }, m, { name: 'AES-GCM', length: 256 }, false, ['wrapKey', 'unwrapKey']);
}
// Chiede il riconoscimento. forte = chiede anche il segreto
async function riconosci(id, sale, forte = true) {
  const c = await navigator.credentials.get({ publicKey: { challenge: caso(32), allowCredentials: [{ type: 'public-key', id, transports: ['internal'] }], userVerification: 'required', timeout: 120000, ...(forte ? { extensions: { prf: { eval: { first: sale } } } } : {}) } });
  if (!c) throw new Error('vuoto');
  if (!forte) return null;
  const r = c.getClientExtensionResults().prf;
  return r && r.results && r.results.first ? new Uint8Array(r.results.first) : null;
}
const annullato = (e) => e && (e.name === 'NotAllowedError' || e.name === 'AbortError');
const lasciaBio = (o = {}) => { BIO.chiave = null; BIO.id = null; BIO.no = 0; set({ bioOn: false, bioF: 1, pw: '', pwErr: '', pwAttesa: false, ...o }); };
// Tre passi, ognuno parte da un tocco: alcuni browser rifiutano il riconoscimento se tra il tocco e la richiesta passa tempo
async function passoPassword() {
  if (U.pwAttesa) return;
  if (!U.pw) return set({ pwErr: 'Scrivi la password dell\'app.' });
  set({ pwAttesa: true, pwErr: '' });
  try { BIO.chiave = await apriCassaforte(U.pw.trim(), true); } catch { return set({ pwAttesa: false, pwErr: 'Password sbagliata. Controlla maiuscole e spazi.' }); }
  BIO.prf = BIO.prf2 = BIO.cod = ''; BIO.no = 0;
  set({ pwAttesa: false, pw: '', bioF: 2 });
}
async function passoRegistra() {
  if (U.pwAttesa) return;
  if (!BIO.chiave) return set({ bioF: 1 });
  const sale = caso(32), nome = 'Le mie spese, ' + dispositivo();
  // lo stesso numero a ogni tentativo: così una seconda registrazione prende il posto della prima
  let chi = memoria.leggi('passkey'); if (!chi) { chi = b64(caso(16)); memoria.scrivi('passkey', chi); }
  const attesa = navigator.credentials.create({ publicKey: { rp: { name: 'Le mie spese' }, user: { id: daB64(chi), name: nome, displayName: nome }, challenge: caso(32), pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { authenticatorAttachment: 'platform', residentKey: 'required', requireResidentKey: true, userVerification: 'required' }, hints: ['client-device'], timeout: 120000, extensions: { prf: { eval: { first: sale } } } } });
  set({ pwAttesa: true, pwErr: '' });
  try {
    const c = await attesa, r = c.getClientExtensionResults().prf;
    BIO.id = new Uint8Array(c.rawId); BIO.sale = sale; BIO.cod = ''; BIO.prf = !r ? 'senza risposta' : r.results && r.results.first ? 'sì' : r.enabled ? 'sì, dopo' : 'no';
    set({ pwAttesa: false, bioF: 3 });
  } catch (e) { BIO.cod = e.name || 'errore'; set({ pwAttesa: false, pwErr: annullato(e) ? 'Registrazione annullata o scaduta. Riprova.' : 'Il dispositivo non ha registrato la passkey.' }); }
}
async function chiudiBio(chiusura, semplice) { // salva la seconda copia della chiave dei dati
  const iv = caso(12), busta = new Uint8Array(await crypto.subtle.wrapKey('raw', BIO.chiave, chiusura, { name: 'AES-GCM', iv }));
  if (!memoria.scrivi('impronta', JSON.stringify({ v: 1, id: b64(BIO.id), sale: b64(BIO.sale), iv: b64(iv), chiave: b64(busta), ...(semplice ? { semplice: true } : {}) }))) throw new Error('memoria');
  lasciaBio({ toast: 'Acceso su questo dispositivo', prima: null });
}
async function passoProva() { // la prova vera: se qui funziona, funziona anche alla prossima apertura
  if (U.pwAttesa) return;
  const attesa = riconosci(BIO.id, BIO.sale); set({ pwAttesa: true, pwErr: '' });
  try {
    const segreto = await attesa;
    BIO.prf2 = segreto ? 'sì' : 'no'; BIO.cod = '';
    if (!segreto) return set({ pwAttesa: false, bioF: 4 });
    await chiudiBio(await chiaveBio(segreto, BIO.sale));
  } catch (e) { BIO.cod = e.name || 'errore'; BIO.prf2 = 'errore'; BIO.no++; set({ pwAttesa: false, pwErr: annullato(e) ? 'Il dispositivo non ha completato la prova. Riprova.' : 'La prova non è riuscita.', ...(BIO.no > 1 || !annullato(e) ? { bioF: 4, pwErr: '' } : {}) }); }
}
async function passoSemplice() {
  if (U.pwAttesa) return;
  const attesa = riconosci(BIO.id, BIO.sale, false); set({ pwAttesa: true, pwErr: '' });
  try {
    await attesa;
    const k = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['wrapKey', 'unwrapKey']);
    await cassettoBio((c) => c.put(k, 'sblocco'));
    await chiudiBio(k, true);
  } catch (e) { BIO.cod = e.name || 'errore'; set({ pwAttesa: false, pwErr: annullato(e) ? 'Il dispositivo non ti ha riconosciuto. Riprova.' : 'Non ci riesco su questo dispositivo. Continua con la password.' }); }
}
function spegniBio(toast) { memoria.togli('impronta'); if (window.indexedDB) cassettoBio((c) => c.delete('sblocco')).catch(() => {}); lasciaBio({ toast, prima: null }); }
async function entraBio() {
  if (U.pwAttesa) return;
  const p = JSON.parse(memoria.leggi('impronta')), sale = daB64(p.sale), attesa = riconosci(daB64(p.id), sale, !p.semplice); let segreto = null;
  set({ pwAttesa: true, pwErr: '' });
  try { segreto = await attesa; } catch (e) {
    BIO.no++; BIO.cod = e.name || 'errore';
    return set({ pwAttesa: false, pwErr: BIO.no > 1 ? 'Il riconoscimento non riesce. Entra con la password, poi in "Password e impronta" spegnilo e riaccendilo. Codice: ' + codiceBio() : annullato(e) ? 'Riconoscimento annullato. Riprova, oppure usa la password.' : 'Il riconoscimento non risponde. Usa la password.', usaPw: !annullato(e) });
  }
  try {
    const k = p.semplice ? await cassettoBio((c) => c.get('sblocco')) : segreto && await chiaveBio(segreto, sale);
    if (!k) throw new Error('segreto');
    CHIAVE = await crypto.subtle.unwrapKey('raw', daB64(p.chiave), k, { name: 'AES-GCM', iv: daB64(p.iv) }, 'AES-GCM', false, ['encrypt', 'decrypt']);
  } catch { memoria.togli('impronta'); return set({ pwAttesa: false, usaPw: true, pwErr: 'Questo sblocco non vale più. Entra con la password e riaccendilo in "Password e impronta".' }); }
  BIO.no = 0;
  await carica();
}
// Riquadro nelle Impostazioni
function vistaBio() {
  const x = memoria.leggi('impronta'), on = !!x, puo = BIO.ci, F = U.bioF || 1, semplice = on && !!JSON.parse(x).semplice, att = U.pwAttesa ? 'Attendi…' : '';
  return {
    leva: puo || on || (BIO.forse && U.bioForse) ? [inter('Impronta o volto', on ? 'Attivo solo su questo dispositivo' + (semplice ? ', protezione semplice' : '') : 'Entri con la password', on, () => (on ? spegniBio('Spento: ora serve la password') : U.bioOn ? lasciaBio() : set({ bioOn: true, bioF: 1, pw: '', pwErr: '', pwCambio: false })))] : [],
    no: !puo && !on && !U.bioForse ? BIO.perche : '', forse: BIO.forse && !on && !U.bioForse ? () => set({ bioForse: true, bioOn: true, bioF: 1, pw: '', pwErr: '' }) : null, chiedi: U.bioOn && !on, err: U.bioOn ? U.pwErr : '', cod: U.bioOn && BIO.cod ? codiceBio() : '',
    f1: F === 1, f2: F === 2, f3: F === 3, f4: F === 4, f4t: BIO.prf2 === 'errore' ? 'La prova della protezione forte non riesce' : 'Il dispositivo ti riconosce, ma non sa proteggere la chiave dei dati', passo: F < 4 ? 'Passo ' + F + ' di 3' : '', consiglio: F === 4 ? consiglioBio() : '', codice: F === 4 ? codiceBio() : '', copia: () => copiaTesto(codiceBio(), 'Codice copiato'),
    campi: [base({ l: 'Password dell\'app', v: U.pw, t: 'password', ac: 'current-password', set: (e) => set({ pw: e.target.value, pwErr: '' }) })], b1: att || 'Continua', b2: att || 'Registra impronta o volto', b3: att || 'Prova adesso', b4: att || 'Usa la protezione semplice', accendi: passoPassword, registra: passoRegistra, prova: passoProva, usaSemplice: passoSemplice, lascia: () => lasciaBio()
  };
}
