// Import dei file della banca
const SALVAD = /salvadanaio|accantonament|arrotondament/i, STIP = /stipend|emolument|salario/i;
const imp_ = (o) => set({ imp: { ...(U.imp || { fase: 1 }), ...o } });
async function fileBanca(file, conto, campo_) {
  if (!file) return;
  imp_({ fase: 1, err: '', leggo: true, conto });
  try {
    const fogli = await leggiFile(file);
    let righe = null, trovate = null;
    for (const f of fogli) if ((trovate = trovaColonne(f))) { righe = f; break; }
    if (!trovate) throw new Error('Non trovo una colonna con le date e una con gli importi. Controlla che sia la lista dei movimenti.');
    const forma = trovate.titoli.filter(Boolean).join('|'), profilo = vivi(D.profiliImport).find((p) => p.conto === conto && p.forma === forma);
    imp_({ leggo: false, righe, trovate, forma, col: profilo ? profilo.col : trovate.col, fase: 1.5, nome: file.name });
    if (profilo) controlla();
  } catch (e) { imp_({ leggo: false, fase: 1, err: e.message && !/undefined|null|not a|cannot/i.test(e.message) ? e.message : 'Non riesco a leggere questo file. Scaricalo di nuovo dalla banca in formato Excel o CSV.' }); }
  if (campo_) campo_.value = '';
}
function controlla() {
  const I = U.imp, b = righeBanca(I.righe, I.trovate, I.col, I.conto);
  if (!b.righe.length) return imp_({ fase: 1.5, err: 'Con queste colonne non trovo nessun movimento: controlla la scelta.' });
  if (!vivi(D.profiliImport).some((p) => p.conto === I.conto && p.forma === I.forma)) cambia({ profiliImport: metti('profiliImport', { id: 'p-' + I.conto + '-' + chiaveTesto(I.forma), conto: I.conto, forma: I.forma, col: I.col }) }, {}, false);
  const c = confronta(b.righe, D.movimenti), salvR = c.nuovi.filter((r) => SALVAD.test(r.nome + ' ' + r.descrizione)), resto = c.nuovi.filter((r) => !salvR.includes(r)), coppie = trovaGiroconti(resto, D.movimenti), presi = new Set(coppie.map((x) => x.riga));
  const altri = vivi(D.conti).filter((k) => k.id !== I.conto && k.nome.length >= 4), nomi = resto.filter((r) => !presi.has(r)).map((r) => ({ riga: r, conto: altri.find((k) => (r.nome + ' ' + r.descrizione).toLowerCase().includes(k.nome.toLowerCase())) })).filter((x) => x.conto);
  const stip = [...new Set(b.righe.filter((r) => r.tipo === 'entrata' && STIP.test(r.nome + ' ' + r.descrizione + ' ' + r.gruppo)).map((r) => r.data))].sort();
  set({ imp: { ...U.imp, fase: 2, err: '', ris: c, saltate: b.saltate, salvR, coppie, nomi, stip, no: {}, dubbio: {}, salvIn: (vivi(D.salvadanai)[0] || {}).id ?? '', usaMesi: D.impostazioni.tipoMese === 'stipendio' && stip.length > 0 } });
}
function confermaImport() {
  const I = U.imp, regole = vivi(D.regole), nuovo = (r, x = {}) => ({ id: nuovoId('m'), data: r.data, tipo: r.tipo, centesimi: r.centesimi, conto: r.conto, versoConto: null, nome: r.nome, descrizione: r.descrizione, categoria: r.tipo === 'spesa' ? proponiCategoria(r.nome, r.descrizione + ' ' + r.gruppo, regole) : '', nota: '', origine: 'import', impronta: r.impronta, ricorrenza: null, collegato: null, quotaPersonale: null, ...x });
  const giro = (r, altro) => (r.tipo === 'spesa' ? nuovo(r, { tipo: 'giroconto', categoria: '', versoConto: altro || null }) : nuovo(r, { tipo: 'giroconto', categoria: '', conto: altro || null, versoConto: r.conto, impronta: null, improntaAltra: r.impronta }));
  const cambiati = [], presi = new Set();
  for (const d of I.ris.doppioni) if (d.aggancia) { const m = D.movimenti.find((x) => x.id === d.aggancia.id); cambiati.push({ ...m, [d.aggancia.campo]: d.aggancia.valore }); }
  I.ris.dubbi.forEach((d, n) => { if (I.dubbio[n] === 'due') cambiati.push(nuovo({ ...d.riga, descrizione: pulisci(d.riga.descrizione) })); else cambiati.push({ ...d.simili[0], impronta: d.riga.impronta, descrizione: pulisci(d.riga.descrizione) }); });
  I.coppie.forEach((c, n) => { if (I.no['c' + n]) return; presi.add(c.riga); const r = c.riga, a = c.altro; cambiati.push(r.tipo === 'entrata' ? { ...a, tipo: 'giroconto', versoConto: r.conto, categoria: '', quotaPersonale: null, improntaAltra: r.impronta } : { ...a, tipo: 'giroconto', conto: r.conto, versoConto: a.conto, categoria: '', impronta: r.impronta, improntaAltra: a.impronta || null }); });
  I.nomi.forEach((c, n) => { if (I.no['n' + n]) return; presi.add(c.riga); cambiati.push(giro(c.riga, c.conto.id)); });
  if (I.salvIn !== 'spese') I.salvR.forEach((r) => { presi.add(r); cambiati.push(giro(r, I.salvIn)); });
  I.ris.nuovi.forEach((r) => { if (!presi.has(r)) cambiati.push(nuovo(r)); });
  const n = { movimenti: metti('movimenti', ...cambiati) };
  if (I.usaMesi && I.stip.length) n.mesi = mesiDaStipendi(I.stip);
  const quanti = cambiati.length - I.ris.doppioni.filter((d) => d.aggancia).length - I.ris.dubbi.filter((d, j) => I.dubbio[j] !== 'due').length;
  cambia(n, { imp: { fase: 3, conto: I.conto, quanti }, vs: { on: true, k: I.conto, s: '' }, toast: quanti === 1 ? '1 movimento salvato' : quanti + ' movimenti salvati' });
}
function vistaImporta({ conti, salvad, nomeK }) {
  if (U.screen !== 'importa') return { imp: {} };
  const I = U.imp || { fase: 1 }, conto = conti.some((c) => c.id === U.impC) ? U.impC : (conti[0] || {}).id, si = (k) => !I.no[k], volta = (k) => () => imp_({ no: { ...I.no, [k]: si(k) } });
  const riga = (r) => giornoCorto(r.data) + ' · ' + r.nome + ' · ' + (r.tipo === 'entrata' ? '+ ' : '− ') + eu(r.centesimi) + ' €', base_ = {
    f1: I.fase === 1, f0: I.fase === 1.5, f2: I.fase === 2, f3: I.fase === 3, err: I.err || '', fasi: ['1. File', '2. Controllo', '3. Fatto'].map((n, j) => ({ n, c: I.fase > j ? 'var(--ink)' : 'var(--line)' })), senza: !conti.length, con: conti.length > 0, leggo: I.leggo ? 'Leggo il file…' : 'Scegli il file Excel o CSV',
    conti: conti.map((c) => ({ n: c.nome, ...chip(conto === c.id), pick: () => set({ impC: c.id }) })), file: (e) => fileBanca(e.target.files[0], conto, e.target), altro: () => set({ imp: null })
  };
  if (I.fase === 1.5) {
    const t = I.trovate.titoli.filter(Boolean), due = !I.col.importo, r1 = righeBanca(I.righe, I.trovate, I.col, I.conto).righe[0];
    const val = (k) => (!r1 ? '! non si legge' : k === 'data' ? giornoMese(r1.data) + ' ' + r1.data.slice(0, 4) : k === 'descrizione' ? r1.nome : (k === 'uscite' ? r1.tipo === 'spesa' : k === 'entrate' ? r1.tipo === 'entrata' : true) ? (r1.tipo === 'spesa' ? '− ' : '+ ') + eu(r1.centesimi) + ' €' : '—');
    const C = [['data', 'Data del movimento'], ['descrizione', 'Descrizione'], ...(due ? [['entrate', 'Entrate'], ['uscite', 'Uscite']] : [['importo', 'Importo']])];
    Object.assign(base_, { col: C.map(([k, n]) => ({ n, v: t.map((x) => ({ n: x, ...chip(I.col[k] === x), pick: () => imp_({ col: { ...I.col, [k]: x }, err: '' }) })) })), riga: C.map(([k, n]) => ({ n, v: val(k) })), colOk: controlla });
  }
  if (I.fase === 2) {
    const R = I.ris, presi = I.coppie.filter((c, n) => si('c' + n)).length + I.nomi.filter((c, n) => si('n' + n)).length, due = R.dubbi.filter((d, n) => I.dubbio[n] === 'due').length, quanti = R.nuovi.length + due, vecchie = R.nuovi.filter((r) => r.data < D.conti.find((c) => c.id === I.conto).dataSaldo).length;
    Object.assign(base_, {
      conta: [['+ Nuovi', R.nuovi.length], ['= Già presenti, saltati', R.doppioni.length], ['? Dubbi', R.dubbi.length], ...(I.saltate.stato ? [['… Non ancora contabilizzati, saltati', I.saltate.stato]] : [])].map(([n, v]) => ({ n, v: String(v) })),
      dubbi: R.dubbi.map((d, n) => ({ a: riga(d.riga), b: riga({ ...d.simili[0], nome: d.simili[0].nome }), v: [['stessa', 'È la stessa'], ['due', 'Sono due diverse']].map(([k, x]) => ({ n: x, ...chip((I.dubbio[n] || 'stessa') === k), pick: () => imp_({ dubbio: { ...I.dubbio, [n]: k } }) })) })),
      giroAltri: !I.tutti && I.coppie.length + I.nomi.length > 5 ? I.coppie.length + I.nomi.length - 5 : 0, giroTutti: () => imp_({ tutti: true }),
      giro: [...I.coppie.map((c, n) => inter(eu(c.riga.centesimi) + ' €, ' + giornoCorto(c.riga.data), (c.riga.tipo === 'entrata' ? nomeK(c.altro.conto) + ' → ' + nomeK(I.conto) : nomeK(I.conto) + ' → ' + nomeK(c.altro.conto)) + ' · ' + c.altro.nome, si('c' + n), volta('c' + n), 'Sì', 'No')), ...I.nomi.map((c, n) => inter(eu(c.riga.centesimi) + ' €, ' + giornoCorto(c.riga.data), (c.riga.tipo === 'entrata' ? c.conto.nome + ' → ' + nomeK(I.conto) : nomeK(I.conto) + ' → ' + c.conto.nome) + ' · ' + c.riga.nome, si('n' + n), volta('n' + n), 'Sì', 'No'))].slice(0, I.tutti ? undefined : 5), conGiro: I.coppie.length + I.nomi.length > 0,
      conSalv: I.salvR.length > 0, salvT: I.salvR.length + ' righe, ' + eu(I.salvR.reduce((t, r) => t + (r.tipo === 'spesa' ? 1 : -1) * r.centesimi, 0)) + ' € in tutto.', salvV: [...salvad.map((s) => [s.id, s.nome]), ['', 'Un salvadanaio fuori dall\'app'], ['spese', 'Sono spese normali']].map(([k, n]) => ({ n, ...chip(I.salvIn === k), pick: () => imp_({ salvIn: k }) })),
      stip: I.stip.length && D.impostazioni.tipoMese === 'stipendio' ? [inter('Usa le date degli stipendi', I.stip.length === 1 ? 'Trovato 1 stipendio, il ' + giornoMese(I.stip[0]) : 'Trovati ' + I.stip.length + ' stipendi: i mesi partono da quelle date', I.usaMesi, () => imp_({ usaMesi: !I.usaMesi }), 'Sì', 'No')] : [],
      vecchie: vecchie ? vecchie + ' movimenti sono di prima del saldo di partenza: entrano nelle analisi, non cambiano il saldo.' : '', ante: R.nuovi.slice(0, 6).map((r) => ({ n: giornoCorto(r.data) + ' · ' + r.nome, v: (r.tipo === 'entrata' ? '+ ' : '− ') + eu(r.centesimi) + ' €' })), conAnte: R.nuovi.length > 0, altri: R.nuovi.length > 6 ? 'e altri ' + (R.nuovi.length - 6) : '',
      salva: confermaImport, bottone: quanti ? 'Salva ' + quanti + (quanti === 1 ? ' movimento' : ' movimenti') : R.dubbi.length || R.doppioni.some((d) => d.aggancia) ? 'Conferma' : 'Niente di nuovo da salvare', presi
    });
  }
  if (I.fase === 3) base_.quanti = I.quanti === 1 ? '1 movimento salvato' : I.quanti + ' movimenti salvati';
  return { imp: base_ };
}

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
    crea: m === 'crea', entra: m === 'entra' && !U.persa, persa: U.persa, senza: m === 'senza', rotta: m === 'rotta', icona: m === 'icona', saltaIcona: () => set({ porta: puoCifrare() ? 'crea' : 'senza' }), invito: !!invito && (m === 'crea' || m === 'entra') && !U.persa, mettiIcona, locale: !sulWeb(), web: sulWeb(), carica: !m, campi: m === 'crea' ? [pw, pw2] : [pw], err: U.pwErr, attesa: U.pwAttesa,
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
  try { await creaCassaforte(p); D = datiNuovi(); if (!await scriviSegreto('dati', D)) throw new Error('memoria'); entraNellApp(); } catch { D = null; set({ pwAttesa: false, pwErr: 'Non riesco a salvare su questo dispositivo. Controlla che il browser non sia in modalità anonima.' }); }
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
  D = d ? completa(d) : datiNuovi();
  entraNellApp();
}
function entraNellApp() {
  S.stato = G ? 'attesa' : 'no'; S.errore = ''; S.prove = null; S.occupato = false;
  const pronta = D.impostazioni.pronta;
  U = { ...U0(), screen: pronta ? 'home' : 'avvio', scuro: U.scuro };
  ultimaAzione = Date.now();
  try { history.replaceState({ s: U.screen, f: '' }, ''); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch { /* facoltativo */ }
  sistemaMesi(); ridisegna(); sincronizza();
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
  U = { ...U0(), porta: 'entra', scuro: U.scuro }; ridisegna();
}
async function cancellaTutto() {
  await fila;
  clearTimeout(pianoSync); D = BASE = G = CHIAVE = null; CONFL = [];
  ['cassaforte', 'dati', 'base', 'github', 'conflitti', 'attesa'].forEach((k) => memoria.togli(k));
  U = { ...U0(), porta: puoCifrare() ? 'crea' : 'senza', scuro: U.scuro, toast: 'Dati cancellati da questo dispositivo' }; ridisegna();
}

// Avvio e ascolto della pagina
let ultimaAzione = Date.now();
const sveglia = () => { ultimaAzione = Date.now(); };
function controllaBlocco() { if (D && Date.now() - ultimaAzione > +(memoria.leggi('blocco') || 15) * 60000) blocca(); }
function parti() {
  for (const t of document.querySelectorAll('template')) PEZZI[t.id] = numera(t.content);
  U.porta = !memoria.funziona() ? 'rotta' : memoria.leggi('cassaforte') ? 'entra' : memoria.leggi('dati') ? '' : sulWeb() && suIphone() && !daIcona() ? 'icona' : puoCifrare() ? 'crea' : 'senza';
  preparaWeb();
  document.addEventListener('pointerdown', sveglia, true);
  document.addEventListener('keydown', (e) => {
    sveglia();
    if (e.key === 'Escape' && U.foglio) return chiudi();
    if (e.key === 'Enter' && e.target.localName === 'input' && e.target.type !== 'file') { const m = e.target.closest('[data-modulo]'), b = m && m.querySelector('[data-invio]'); if (b) { e.preventDefault(); b.click(); } }
  }, true);
  document.addEventListener('focusout', () => setTimeout(() => { if (Object.keys(U.bozze).length && !(document.activeElement && document.activeElement.localName === 'input')) { U.bozze = {}; ridisegna(); } }, 0));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { controllaBlocco(); if (D) { sistemaMesi(); sincronizza(); ridisegna(); } } });
  window.addEventListener('online', () => sincronizza()); window.addEventListener('offline', () => { if (G) { S.stato = 'attesa'; S.errore = 'internet'; ridisegna(); } });
  window.addEventListener('popstate', (e) => { if (!D) return; const s = e.state || { s: 'home' }; U = { ...U, foglio: '', screen: s.s || 'home', aperto: '' }; ridisegna(); });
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
