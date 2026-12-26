// MODULO 24: sblocco con impronta o volto
// Il dispositivo riconosce la persona e consegna un segreto (estensione PRF delle passkey). Quel segreto apre una seconda copia
// della chiave che cifra i dati. Senza riconoscimento la copia non si apre. La password continua a funzionare sempre.
const BIO = { ci: null, perche: 'Controllo in corso…' };
async function controllaBio() {
  const no = (t) => { BIO.ci = false; BIO.perche = t; ridisegna(); };
  if (!sulWeb() || !puoCifrare()) return no('Serve l\'indirizzo web dell\'app: da un file non funziona.');
  if (!window.PublicKeyCredential || !navigator.credentials) return no('Questo browser non lo permette. Aggiornalo e riprova.');
  try {
    if (!await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()) return no('Prima imposta impronta, volto o PIN nelle impostazioni del dispositivo.');
    const c = PublicKeyCredential.getClientCapabilities ? await PublicKeyCredential.getClientCapabilities() : {};
    if (c['extension:prf'] === false) return no('Questo browser non lo permette. Aggiornalo e riprova.');
  } catch { /* se non risponde, provo lo stesso */ }
  BIO.ci = true; BIO.perche = ''; ridisegna();
}
const bioAttivo = () => !!memoria.leggi('impronta') && BIO.ci !== false;
async function chiaveBio(segreto, sale) { // dal segreto del dispositivo alla chiave che apre la copia
  const m = await crypto.subtle.importKey('raw', segreto, 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: sale, info: utf8('app-spese sblocco') }, m, { name: 'AES-GCM', length: 256 }, false, ['wrapKey', 'unwrapKey']);
}
async function segretoBio(id, sale) {
  const c = await navigator.credentials.get({ publicKey: { challenge: caso(32), allowCredentials: [{ type: 'public-key', id }], userVerification: 'required', timeout: 60000, extensions: { prf: { eval: { first: sale } } } } });
  const r = c && c.getClientExtensionResults().prf;
  return r && r.results && r.results.first ? new Uint8Array(r.results.first) : null;
}
const annullato = (e) => e && (e.name === 'NotAllowedError' || e.name === 'AbortError');
async function accendiBio() {
  if (U.pwAttesa) return;
  if (!U.pw) return set({ pwErr: 'Scrivi la password dell\'app.' });
  set({ pwAttesa: true, pwErr: '' });
  let chiave;
  try { chiave = await apriCassaforte(U.pw.trim(), true); } catch { return set({ pwAttesa: false, pwErr: 'Password sbagliata. Controlla maiuscole e spazi.' }); }
  try {
    const sale = caso(32), nome = 'Le mie spese, ' + dispositivo();
    const c = await navigator.credentials.create({ publicKey: { rp: { name: 'Le mie spese' }, user: { id: caso(16), name: nome, displayName: nome }, challenge: caso(32), pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { authenticatorAttachment: 'platform', residentKey: 'required', requireResidentKey: true, userVerification: 'required' }, timeout: 60000, extensions: { prf: { eval: { first: sale } } } } });
    const r = c.getClientExtensionResults().prf, id = new Uint8Array(c.rawId);
    // alcuni dispositivi consegnano il segreto subito, altri solo al primo sblocco
    const segreto = r && r.results && r.results.first ? new Uint8Array(r.results.first) : r && r.enabled === false ? null : await segretoBio(id, sale);
    if (!segreto) return set({ pwAttesa: false, pwErr: 'Questo dispositivo riconosce te, ma non sa proteggere la chiave dei dati. Aggiorna il sistema, oppure continua con la password.' });
    const iv = caso(12), busta = new Uint8Array(await crypto.subtle.wrapKey('raw', chiave, await chiaveBio(segreto, sale), { name: 'AES-GCM', iv }));
    if (!memoria.scrivi('impronta', JSON.stringify({ v: 1, id: b64(id), sale: b64(sale), iv: b64(iv), chiave: b64(busta) }))) throw new Error('memoria');
    set({ pwAttesa: false, bioOn: false, pw: '', toast: 'Acceso su questo dispositivo', prima: null });
  } catch (e) { set({ pwAttesa: false, pwErr: annullato(e) ? 'Riconoscimento annullato. Riprova quando vuoi.' : 'Non ci riesco su questo dispositivo. Continua con la password.' }); }
}
function spegniBio(toast) { memoria.togli('impronta'); set({ bioOn: false, pw: '', pwErr: '', toast, prima: null }); }
async function entraBio() {
  if (U.pwAttesa) return;
  set({ pwAttesa: true, pwErr: '' });
  const p = JSON.parse(memoria.leggi('impronta')), sale = daB64(p.sale); let segreto = null;
  try { segreto = await segretoBio(daB64(p.id), sale); } catch (e) { return set({ pwAttesa: false, pwErr: annullato(e) ? 'Riconoscimento annullato. Riprova, oppure usa la password.' : 'Il riconoscimento non risponde. Usa la password.', usaPw: !annullato(e) }); }
  try {
    if (!segreto) throw new Error('segreto');
    CHIAVE = await crypto.subtle.unwrapKey('raw', daB64(p.chiave), await chiaveBio(segreto, sale), { name: 'AES-GCM', iv: daB64(p.iv) }, 'AES-GCM', false, ['encrypt', 'decrypt']);
  } catch { memoria.togli('impronta'); return set({ pwAttesa: false, usaPw: true, pwErr: 'Questo sblocco non vale più. Entra con la password e riaccendilo in Impostazioni.' }); }
  await carica();
}
// Riquadro nelle Impostazioni
function vistaBio() {
  const on = !!memoria.leggi('impronta'), puo = BIO.ci;
  return {
    leva: puo || on ? [inter('Impronta o volto', on ? 'Attivo solo su questo dispositivo' : 'Entri con la password', on, () => (on ? spegniBio('Spento: ora serve la password') : set({ bioOn: !U.bioOn, pw: '', pwErr: '', pwCambio: false })))] : [], no: !puo && !on ? BIO.perche : '', chiedi: U.bioOn && !on, err: U.bioOn ? U.pwErr : '',
    campi: [base({ l: 'Password dell\'app', v: U.pw, t: 'password', ac: 'current-password', set: (e) => set({ pw: e.target.value, pwErr: '' }) })], bottone: U.pwAttesa ? 'Attendi…' : 'Accendi impronta o volto', accendi: accendiBio, lascia: () => set({ bioOn: false, pw: '', pwErr: '' })
  };
}
