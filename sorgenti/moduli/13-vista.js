// MODULO 13: valori delle schermate
const F0 = () => ({ t: 'spesa', imp: '', chi: '', c: '', k: '', z: null, d: oggi(), nota: '', q: '', id: '', det: false, g: '', sq: '', dn: [], mm: '', tutti: false, dich: '', ric: '', una: false });
const INV0 = () => ({ cap: '1.000', ver: '100', freq: 1, aum: '0', anni: '15', fix: '1', pct: '0', can: '0', bol: '0,20', inf: '2', neg: '', per: '-30', str: [{ n: 'Fondo azionario', w: '70', r: '6', d: '2', t: '0,20', x: '26', p: 'rei' }, { n: 'Fondo titoli di Stato', w: '30', r: '3', d: '2,5', t: '0,10', x: '12,5', p: 'acc' }] });
const BP0 = () => ({ id: '', mov: '', m: oggi().slice(0, 7), t: 'Mensile', acc: oggi() });
const U0 = () => ({
  porta: '', pw: '', pw2: '', pwErr: '', pwVedi: false, pwAttesa: false, persa: false, vecchiaPw: '',
  screen: 'home', foglio: '', toast: '', prima: null, bozze: {}, filtro: 'tutti', aperto: '', cerca: { q: '' }, quanti: 60,
  f: F0(), vel: { imp: '', chi: '', esito: 'La categoria arriva dal nome.' }, mSel: 0, sel: '', rim: { i: '', k: '', d: oggi() }, div: { n: 2, q: '' },
  sf: null, vs: { on: false, k: '', s: '' }, inv: INV0(), invTab: false, invNome: '', areaOn: '', calM: oggi().slice(0, 7), calG: oggi(),
  nric: { n: '', i: '', d: '', m: 1, k: '', c: '', t: 'spesa', v: false, chi: 'io', ge: 'fissa' }, rcF: null, simX: null, simY: '', rs: null, finId: '', nf: null, rtF: null, vediP: false, tutteR: false, exF: null, f24Id: '', f24K: '', f24P: { d: oggi() }, nf24: null, nsca: { n: '', d: '', p: '30' }, scheda: 1, ce: null, ncOn: false, av: { n: '', t: 'corrente', s: '' }, ncat: null,
  nr: { t: '', c: 'cibo' }, npr: { ipo: '', c: 'ristoranti', n: 28, ob: '20' }, bp: BP0(), stp: null, passo: 0, git: { u: '', r: 'dati-spese', k: '', s: '' }, gitNo: false, gitPiu: false,
  calc: {}, voce: {}, av2: {}, scia: [], revOn: false, spOn: false, catOn: '', cosaOn: false, annoP: 0, bioOn: false, usaPw: false, cp: null, cpF: '', canc: false, gq: { q: '' }, gOn: [], gU: 0, imp: null, impC: ''
});
let U = U0();
const FIGLIE = { investi: 'risparmi', calendario: 'analisi', stip: 'home', reso: 'stip', paga: 'tasse', busta: 'paga', s730: 'tasse', f24: 'tasse', f24nuovo: 'f24', f24uno: 'f24', finanz: 'strumenti', finnuovo: 'finanz', fin: 'finanz', github: 'strumenti', importa: 'strumenti', avvio: 'strumenti', ricorr: 'strumenti', conticat: 'strumenti', imposta: 'strumenti', prove: 'strumenti', copia: 'strumenti', aggiorna: 'strumenti', guida: 'strumenti' };
const TITOLI_SCH = { home: 'Home', movimenti: 'Movimenti', risparmi: 'Risparmi', analisi: 'Analisi', tasse: 'Tasse', strumenti: 'Strumenti', stip: 'Stipendio', reso: 'Resoconto', finanz: 'Finanziamenti', finnuovo: 'Nuovo finanziamento', fin: 'Finanziamento', s730: '730', f24: 'F24', f24nuovo: 'Nuovo F24', f24uno: 'F24', github: 'GitHub', importa: 'Importa', avvio: 'Primo avvio', investi: 'Investimenti', calendario: 'Calendario', ricorr: 'Ricorrenze', conticat: 'Conti e categorie', imposta: 'Impostazioni', prove: 'Prove', paga: 'Buste paga', busta: 'Nuova busta paga', copia: 'Copia dei dati', aggiorna: 'Aggiorna', guida: 'Guida' };
const TIPI = [['corrente', 'Conto corrente'], ['carta', 'Carta'], ['app', 'App di pagamento'], ['contanti', 'Contanti']];
const NOTIPO = Object.fromEntries([...TIPI, ['credito', 'Carta di credito']]);
const FREQ = { 1: 'ogni mese', 2: 'ogni 2 mesi', 3: 'ogni 3 mesi', 6: 'ogni 6 mesi', 12: 'ogni anno' };
const largo = () => window.matchMedia('(min-width: 900px)').matches;

let tempoToast = 0;
function set(o) {
  const cambioPagina = (o.screen && o.screen !== U.screen), apreFoglio = o.foglio && o.foglio !== U.foglio, y = o.y || 0;
  // la strada del ritorno vale solo per chi la chiede. Il filtro della Home non resta acceso dopo
  if (cambioPagina) o = { scia: [], ...(U.filtro === 'q' && !('filtro' in o) ? { filtro: 'tutti' } : {}), ...o };
  delete o.y;
  U = { ...U, ...o };
  if (o.toast && !('prima' in o) && !U.prima) U.prima = null;
  if (o.toast) { clearTimeout(tempoToast); tempoToast = setTimeout(() => { U.toast = ''; U.prima = null; ridisegna(); }, 8000); }
  if (cambioPagina || apreFoglio) try { history.pushState({ s: U.screen, f: U.foglio }, ''); } catch { /* senza cronologia si usa la freccia */ }
  ridisegna(() => {
    if (cambioPagina) { const m = document.querySelector('main'); if (m) m.scrollTop = y; if (largo()) window.scrollTo(0, 0); }
    if (apreFoglio) { const p = document.querySelector('.foglio [data-primo]') || document.querySelector('.foglio'); if (p) p.focus({ preventScroll: true }); }
  });
}
const vai = (x) => () => set({ screen: x, foglio: '', aperto: '', toast: '', prima: null, bozze: {} });
// Da un numero alla sua sezione, e ritorno nello stesso punto
const altezza = () => { const m = document.querySelector('main'); return m ? m.scrollTop : 0; };
const vaiDa = (x, o = {}) => () => set({ screen: x, foglio: '', aperto: '', toast: '', prima: null, bozze: {}, scia: [...U.scia, { s: U.screen, y: altezza() }], ...o });
const indietro = (padre) => () => { const u = U.scia[U.scia.length - 1]; if (!u) return vai(padre)(); set({ screen: u.s, y: u.y, scia: U.scia.slice(0, -1), foglio: '', aperto: '', toast: '', prima: null, bozze: {} }); };
// Un modulo appena aperto va in vista
const mostra = (sel) => ridisegna(() => { const m = document.querySelector('main'), q = m && m.querySelector(sel); if (!q) return; const a = q.getBoundingClientRect(), b = m.getBoundingClientRect(); m.scrollTop += a.top - b.top - Math.max(12, (b.height - a.height) / 2); });
const chip = (on) => ({ on, bg: on ? 'var(--ink)' : 'var(--bg)', fg: on ? 'var(--bg)' : 'var(--ink)', bd: on ? 'var(--ink)' : 'var(--line)' });
const inter = (n, d, on, pick, si = 'Acceso', no = 'Spento') => ({ n, d, on, pick, st: on ? si : no, bg: on ? 'var(--ink)' : 'var(--bg)', fg: on ? 'var(--bg)' : 'var(--ink)', j: on ? 'flex-end' : 'flex-start' });
const base = (x) => ({ fs: x.t === 'date' || x.t === 'month' ? '15px' : '16px', u: '', t: 'text', im: x.u ? 'decimal' : 'text', ph: '', ac: 'off', ...x });
// Campo di un modulo aperto (oggetto dentro U)
const campo = (l, ogg, k, u, x = {}) => base({ l, u, v: U[ogg][k] ?? '', set: (e) => set({ [ogg]: { ...U[ogg], [k]: e.target.value } }), ...x });
// Campo che si salva mentre si scrive: il testo grezzo resta in "bozze" finché il campo è attivo
const vivo = (l, chiave, testo, u, salvaQui, x = {}) => base({ l, u, v: U.bozze[chiave] ?? testo, set: (e) => { U.bozze = { ...U.bozze, [chiave]: e.target.value }; salvaQui(e.target.value); }, ...x });
const numeroCorto = (n) => String(Math.round(n * 100) / 100).replace('.', ',');
const senzaZeri = (c) => eu(c).replace(',00', '');

function vista() {
  const scuro = U.scuro ?? (memoria.leggi('tema') === 'scuro'), pc = largo();
  const v = scuro
    ? { bg: '#0F1112', card: '#1B1E20', ink: '#F4F5F5', mute: '#A9B1B4', line: '#363C3F', acc: '#7FD0DA', on: '#08262A', ros: '#FF9C92', ver: '#7FD69C' }
    : { bg: '#FFFFFF', card: '#F3F4F4', ink: '#111314', mute: '#565D60', line: '#D9DDDE', acc: '#0B6470', on: '#FFFFFF', ros: '#B3261E', ver: '#17693A' };
  const comune = { v, pc, tel: !pc, schema: scuro ? 'dark' : 'light', toast: U.toast, nomeToast: U.prima ? 'Annulla' : 'Ok', azToast: () => (U.prima ? annulla() : set({ toast: '' })), VERSIONE, FORMATO };
  if (!D) return { ...comune, chiusa: true, aperta: false, po: vistaPorta() };
  const C = conti_(), i = D.impostazioni, o = oggi(), scr = U.screen, gOn = !!G;
  const cat = vivi(D.categorie), attive = cat.filter((c) => c.attiva !== false), nomeC = (id) => (cat.find((c) => c.id === id) || {}).nome || '';
  const conti = vivi(D.conti), salvad = vivi(D.salvadanai);
  const nomeK = (id) => (conti.find((c) => c.id === id) || salvad.find((s) => s.id === id) || D.conti.find((c) => c.id === id) || D.salvadanai.find((s) => s.id === id) || {}).nome || 'Fuori dall\'app';
  const quotidiana = (id) => !id || attive.some((c) => c.id === id && c.quotidiana), ogniGiorno = (m) => diOgniGiorno(m) && quotidiana(m.categoria);
  const mesi = tuttiMesi(), me0 = mesi[0], me = { ...me0, al: me0.al < o ? o : me0.al }, inRitardo = me0.al < o && i.tipoMese === 'stipendio';
  const mov = [...C.mov].sort((a, b) => (a.data !== b.data ? (a.data < b.data ? 1 : -1) : a.id < b.id ? 1 : -1));
  const nelMese = (m) => mov.filter((x) => x.data >= m.dal && x.data <= m.al);
  const spese = nelMese(me).filter((m) => m.tipo === 'spesa'), somma = (l) => l.reduce((t, m) => t + (m.tipo === 'spesa' ? C.vera(m) : m.centesimi), 0);
  // la quota contiene la parte fissa: nel ritmo entra solo il resto
  const Q = quadroMese(me, C), quota = quotaDi, B = attive.filter((c) => c.quotidiana).reduce((t, c) => t + Q.quotaG(c.id), 0), quot = somma(spese.filter(ogniGiorno));
  const R = ritmo(B, quot, me.dal, me.al, o, i.avvisoMese / 100), tot = conti.filter((c) => c.seguito).reduce((t, c) => t + C.saldi.get(c.id), 0);
  const ult7 = somma(mov.filter((m) => ogniGiorno(m) && m.data > aggiungi(o, -7) && m.data <= o)), sett = settimanaEccessiva(B, R.totale, ult7, i.avvisoSettimana / 100);
  // soldi già destinati: fondi delle categorie, spese non mensili, risparmi ancora sul conto
  const F = fondiCategorie(C, attive), fondo = (c) => Math.max(0, (F.saldo[c.id] || 0) - Math.max(0, somma(spese.filter((m) => m.categoria === c.id && diOgniGiorno(m))) - Q.quotaG(c.id)));
  const fondi = attive.map((c) => ({ c, v: fondo(c) })).filter((x) => x.v > 0), fermi = salvad.map((s) => ({ s, v: C.fermi.get(s.id) })).filter((x) => x.v > 0);
  const via = fondi.reduce((t, x) => t + x.v, 0) + Q.lunghe.reduce((t, x) => t + x.messo, 0) + fermi.reduce((t, x) => t + x.v, 0), disp = tot - via;
  const daSpostare = salvad.filter((s) => accesa(s) && !sulConto(s) && s.scadenza).map((s) => ({ s, v: Math.max(0, quotaMese(s, C, me) - Math.max(0, C.nelSalv(s.id, me.dal, me.al, 'resoconto'))) })).filter((x) => x.v > 0);
  const RIC = ripetute().sort((a, b) => (a.prossima < b.prossima ? -1 : 1)), uscite = RIC.filter((r) => r.tipo !== 'entrata' && r.prossima <= me.al), entrate = RIC.filter((r) => r.tipo === 'entrata');
  const fuoriFondo = uscite.filter((r) => r.ogniMesi === 1 && r.genere !== 'maxi'), uT = fuoriFondo.reduce((t, r) => t + r.centesimi, 0) + daSpostare.reduce((t, x) => t + x.v, 0);
  // le quote non quotidiane ancora da spendere non sono soldi che restano
  const altreQ = attive.filter((c) => !c.quotidiana).map((c) => ({ c, v: Math.max(0, Q.quotaG(c.id) - Math.max(0, somma(spese.filter((m) => m.categoria === c.id && diOgniGiorno(m))))) })).filter((x) => x.v > 0), altreT = altreQ.reduce((t, x) => t + x.v, 0);
  const stip = alloStipendio(disp, uT + altreT, 0, B - quot), riv = mov.filter((m) => m.tipo === 'spesa' && !m.categoria && !m.tassa), fun = Object.fromEntries(['previsione', 'revisione', 'investimenti', 'calendario', 'consigli', 'paga', 'prove'].map((k) => [k, !i.funzioniSpente.includes(k)]));
  const X = { C, i, o, scr, gOn, cat, attive, nomeC, conti, salvad, nomeK, quota, quotidiana, mesi, me, mov, nelMese, spese, somma, B, quot, R, tot, uscite, uT, stip, riv, fun, pc, inRitardo, Q, F, fondi, fermi, via, disp, daSpostare, RIC, ogniGiorno, tot, altreQ, altreT };
  const vaiRiv = () => set({ screen: 'movimenti', filtro: 'r', cerca: { q: '' }, aperto: riv[0] ? riv[0].id : '', toast: '' });
  const SU = 'M5 15l7-7 7 7', GIU = 'M5 9l7 7 7-7', OK = 'M5 13l5 5L20 7', NO = 'M6 6l12 12M18 6L6 18', ATT = 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18';
  const sub = !!FIGLIE[scr] || U.scia.length > 0, padre = FIGLIE[scr] || 'home', griglia = !['importa', 'avvio', 'busta', 'calendario', 'guida', 'movimenti', 'home', 'reso', 'f24nuovo', 's730', 'aggiorna'].includes(scr);
  let radice = padre; while (FIGLIE[radice]) radice = FIGLIE[radice];
  const nav = [['home', 'Home', 'M4 11l8-7 8 7v9h-5v-6H9v6H4z'], ['movimenti', 'Movimenti', 'M4 7h16M4 12h16M4 17h10'], ['risparmi', 'Risparmi', 'M12 3a9 9 0 1 0 9 9M12 8a4 4 0 1 0 4 4M12 12l8-8'], ['analisi', 'Analisi', 'M5 20v-8M12 20V5M19 20v-5'], ...(fun.paga ? [['tasse', 'Tasse', 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h4']] : []), ['strumenti', 'Strumenti', 'M4 7h9M19 7h1M16 4v6M4 17h1M11 17h9M8 14v6']];
  const mancaG = (d) => { const n = giorni(o, d); return n < 0 ? 'passata' : n === 0 ? 'oggi' : n === 1 ? 'domani' : 'tra ' + n + ' giorni'; };
  X.mancaG = mancaG; X.vaiRiv = vaiRiv;
  // ricariche: il saldo di un conto non copre le ricorrenze dei prossimi 7 giorni
  const ricariche = conti.map((c) => { const l = RIC.filter((r) => r.conto === c.id && r.tipo !== 'entrata' && r.prossima <= aggiungi(o, 7)); return { c, m: l.length ? Math.ceil(ricarica(l.reduce((t, r) => t + r.centesimi, 0), C.saldi.get(c.id), i.margineRicarica)) : 0 }; }).filter((x) => x.m > 0);
  const altroConto = (id) => (conti.find((c) => c.id !== id && c.seguito) || {}).id || '';
  const vicine = [
    ...(CONFL.length ? [{ $id: 'cf', n: 'Versioni diverse da scegliere', t: String(CONFL.length), via: () => set({ foglio: 'conflitto', toast: '' }) }] : []),
    ...(inRitardo ? [{ $id: 'st', n: 'Stipendio previsto il ' + giornoMese(aggiungi(me0.al, 1)), t: 'Registralo', via: () => apriNuovo({ t: 'entrata', g: 'stip', mm: 'q' }) }] : []),
    ...ricariche.map((x) => ({ $id: 'rc' + x.c.id, n: x.c.nome + ': ricarica', t: eu(x.m) + ' €', via: () => apriNuovo({ t: 'giroconto', imp: eu(x.m), k: altroConto(x.c.id), z: x.c.id, chi: 'Ricarica ' + x.c.nome }) })),
    ...daSpostare.filter((x) => !rinviato('sp-' + x.s.id + '-' + me.id)).map((x) => ({ $id: 'sp' + x.s.id, n: x.s.nome + ': metti via', t: eu(x.v) + ' €', via: () => apriNuovo({ t: 'giroconto', imp: eu(x.v), z: x.s.id, chi: 'Messi da parte: ' + x.s.nome }) })),
    ...entrate.filter((r) => r.prossima < o).map((r) => ({ $id: 'rr' + r.id, n: r.nome + ', previsto il ' + giornoCorto(r.prossima), t: 'Da registrare', via: vai('ricorr') })),
    ...vivi(D.scadenze).filter((s) => { const n = giorni(o, s.data); return n >= 0 && n <= s.preavviso; }).map((s) => ({ $id: s.id, n: s.nome, t: mancaG(s.data), via: vai('ricorr') }))
  ];
  const gh = vistaStato(OK, NO, ATT), PO = vistaPotenza(X), SA = vistaSaldo(X);
  X.potenza = PO.potenza; X.daFare = SA.rev.filter((x) => x.n[0] === '○').length;
  return {
    ...comune, chiusa: false, aperta: true, niente: false,
    dim: { d: pc && griglia ? 'grid' : 'flex', mw: pc && !griglia && !['home', 'movimenti'].includes(scr) ? '640px' : 'none', al: pc && griglia ? 'start' : 'stretch', pb: U.toast && !pc ? '96px' : '' },
    titolo: TITOLI_SCH[scr], is: { ...Object.fromEntries(Object.keys(TITOLI_SCH).map((k) => [k, scr === k])), sub, homeTel: scr === 'home' && !pc, homePc: scr === 'home' && pc },
    torna: 'Torna a ' + TITOLI_SCH[U.scia.length ? U.scia[U.scia.length - 1].s : padre], go: { indietro: indietro(padre), ...Object.fromEntries(Object.keys(TITOLI_SCH).map((k) => [k, vai(k)])), avvio: () => set({ screen: 'avvio', toast: '', stp: null }) },
    conPiu: !pc && (scr === 'home' || scr === 'movimenti'), piuPc: pc, senzaConti: !conti.length, navN: nav.length,
    nav: nav.map(([id, n, d]) => { const on = scr === id || (!!FIGLIE[scr] && id === radice); return { n, d, go: vai(id), cur: on ? 'page' : 'false', c: on ? 'var(--ink)' : 'var(--mute)', w: on ? 800 : 500, sw: on ? 2.4 : 1.8, bg: on ? 'var(--ink)' : 'transparent', fg: on ? 'var(--bg)' : 'var(--ink)' }; }),
    gh, tot: eu(tot), budget: senzaZeri(B), restano: eu(B - quot), senzaBudget: !B, conBudget: B > 0, speso: eu(quot), pSpeso: B ? Math.min(100, quot / B * 100) : 0, pAtteso: R.passati / R.totale * 100,
    ritmo: { alto: R.stato === 'sopra' && B > 0, d: R.stato === 'sopra' ? SU : R.stato === 'sotto' ? GIU : OK, t: R.stato === 'sopra' ? 'Sopra il ritmo' : R.stato === 'sotto' ? 'Sotto il ritmo' : 'In linea con il ritmo' }, limite: numeroCorto(i.avvisoMese), alGiorno: eu(R.alGiorno),
    settAlta: sett, sett7: eu(ult7), limSett: numeroCorto(i.avvisoSettimana), settGiorno: eu(B / R.totale * 7),
    nRiv: riv.length, vaiRiv, vicine, fun, stip: eu(stip), uscite: [...uscite.map((r) => ({ g: giornoCorto(r.prossima), n: r.nome + (r.ogniMesi > 1 ? ', dal suo fondo' : ''), i: eu(r.centesimi) })), ...daSpostare.map((x) => ({ g: 'quota', n: 'Da mettere in ' + x.s.nome, i: eu(x.v) }))], senzaUscite: !uscite.length && !daSpostare.length,
    ...vistaBusteDaFare(fun), ...vistaMese(X), ...vistaDenaro(X), ...vistaAvvisi(X), ...PO, ...vistaCasa(X, R), ...vistaReso(X), ...vistaFinanz(X), ...vistaTasse(X), ...vistaSalvadanai(X), ...SA, ...vistaMovimenti(X), ...vistaNuovo(X), ...vistaRimborsi(X), ...vistaAnalisi(X), ...vistaRicorrenze(X), ...vistaConti(X), ...vistaImpostazioni(X), ...vistaProve(X), ...vistaPaga(X), ...vistaGit(X), ...vistaCopia(X), ...vistaAggiorna(), ...vistaGuida(X), ...vistaImporta(X),
    inv: scr === 'investi' || scr === 'risparmi' ? vistaInvesti() : {},
    apriNuovo: () => apriNuovo(), chiudi, sh: Object.fromEntries(['mese', 'saldo', 'nuovo', 'rimborso', 'condivisa', 'conflitto', 'ricor', 'simile', 'rata', 'rateexcel'].map((k) => [k, U.foglio === k])),
    voci: [['Collegamento a GitHub', gh.stato + (gOn ? '' : ': i dati sono solo qui'), vai('github')], ['Importa Excel o CSV', 'Quattro controlli, poi app e banca coincidono', () => set({ screen: 'importa', imp: null, toast: '' })], ['Primo avvio', 'Conti, mese, soglie, collegamento', vai('avvio')], ['Conti, categorie e regole', 'Aggiungi, rinomina, nascondi', vai('conticat')], ['Finanziamenti', 'Rate, maxi rate, elenco dei pagamenti', vai('finanz')], ['Ricorrenze e scadenze', 'Abbonamenti, bollette, date importanti', vai('ricorr')], ['Impostazioni', 'Password, avvisi, funzioni attive, tema', vai('imposta')], ['Copia dei dati', 'Scarica o ricarica tutti i dati', vai('copia')], ['Aggiorna l\'app', 'Versione ' + VERSIONE + '. Come prendere quella nuova', vai('aggiorna')], ['Guida e glossario', 'Come si usa e che cosa significa ogni numero', vai('guida')], ...(fun.prove ? [['Prove', 'Esperimenti con regole e misure', vai('prove')]] : [])].map(([n, d, apri]) => ({ n, d, apri })),
    cambiaTema: () => { memoria.scrivi('tema', scuro ? 'chiaro' : 'scuro'); set({ scuro: !scuro }); }, temaNome: scuro ? 'Passa al tema chiaro' : 'Passa al tema scuro', scuro, blocca: () => blocca()
  };
}
function chiudi() { set({ foglio: '', bozze: {} }); }

function vistaMese({ mesi, me, i, R }) {
  const s = Math.min(U.mSel, mesi.length - 1), m = mesi[s];
  const data = (campo, v) => {
    if (!v) return;
    const l = cambiaMese(mesi, s, campo, v, oggi());
    if (!l) return set({ toast: 'Date non valide: controlla inizio e fine', prima: null });
    // un mese ricavato diventa vero quando lo correggi, insieme a quelli più recenti
    const nuovi = l.filter((x, j) => (x.dal !== mesi[j].dal || x.al !== mesi[j].al || (x.finto && j <= s))).map(({ finto, ...x }) => ({ ...x, id: finto ? x.dal.slice(0, 7) + (D.mesi.some((y) => y.id === x.dal.slice(0, 7)) ? '-' + x.dal.slice(8) : '') : x.id, nome: nomeMese(x.dal), movimento: x.movimento || null }));
    cambia({ mesi: metti('mesi', ...nuovi) }, { toast: '' });
  };
  return { me: {
    dal: giornoMese(me.dal), al: giornoMese(me.al), g: R.passati, n: R.totale, vDal: m.dal, vAl: m.al, setD: (e) => data('dal', e.target.value), setA: (e) => data('al', e.target.value), apri: () => set({ foglio: 'mese', mSel: 0, toast: '' }),
    testo: i.tipoMese === 'stipendio' ? 'Il mese parte quando arriva lo stipendio. Se cambia giorno, correggi le date solo di quel mese.' : 'Il mese parte il giorno 1. Se serve, correggi le date di un solo mese.',
    lista: mesi.slice(0, 13).map((x, j) => ({ n: nomeMese(x.dal) + (j ? '' : ', in corso'), d: giornoMese(x.dal), a: giornoMese(x.al), gg: giorni(x.dal, x.al) + 1, on: j === s, bd: j === s ? 'var(--ink)' : 'var(--line)', pick: () => set({ mSel: j }) }))
  } };
}

const mesiA = (d) => mesiDa(oggi(), d);
function vistaSalvadanai({ C, salvad, me, conti }) {
  const l = salvad.map((x) => ({ x, a: C.salv.get(x.id), f: C.fermi.get(x.id), on: accesa(x), q: x.scadenza ? quotaMese(x, C, me) : 0 }));
  const cambiaS = (x, o_, toast) => () => cambia({ salvadanai: metti('salvadanai', { ...x, ...o_ }) }, { toast });
  const salv = l.map(({ x, a, f, on, q }) => {
    const manca = Math.max(0, x.obiettivo - a), arrivo = q > 0 && manca > 0 ? avanza(oggi(), Math.ceil(manca / q)) : '', tardi = on && arrivo && x.scadenza && arrivo > aggiungi(x.scadenza, 31);
    return {
      $id: x.id, n: x.nome, a: eu(a), o: eu(x.obiettivo), p: Math.max(0, Math.min(100, Math.round(a / x.obiettivo * 100))) || 0, e: x.scadenza ? 'entro ' + MESI[+x.scadenza.slice(5, 7) - 1] + ' ' + x.scadenza.slice(0, 4) : '', q: eu(q), on, bg: on ? 'var(--card)' : 'var(--bg)', bd: on ? 'var(--card)' : 'var(--line)',
      qt: !manca ? '✓ Obiettivo raggiunto.' : on ? 'Ogni mese:' : 'Spento.', qv: !manca ? '' : on ? eu(q) + ' €' : 'Se lo accendi: ' + eu(q) + ' € al mese',
      dv: (sulConto(x) ? 'I soldi sono su un conto dell\'app: li tolgo da Disponibile.' : 'I soldi sono in un altro conto.' + (f > 0 ? ' ' + eu(f) + ' € sono ancora sul conto dell\'app.' : '')) + (tardi ? ' Con questa cifra arrivi a ' + MESI[+arrivo.slice(5, 7) - 1] + ' ' + arrivo.slice(0, 4) + ': aumenta la quota o sposta la scadenza.' : ''),
      nomeL: on ? 'Spegni' : 'Accendi', leva: cambiaS(x, { acceso: !on }, on ? 'Spento: la potenza di spesa sale' : 'Acceso: la potenza di spesa scende'),
      sposta: !sulConto(x) && f > 0 ? () => cambia({ movimenti: metti('movimenti', spostamento(x, f)) }, { toast: 'Segnati come spostati: ' + eu(f) + ' €' }) : null,
      apre: !!(U.sf && U.sf.id === x.id), modN: U.sf && U.sf.id === x.id ? 'Chiudi' : 'Modifica', mc: eu(manca),
      mod: () => { if (U.sf && U.sf.id === x.id) return set({ sf: null, toast: '' }); set({ screen: 'risparmi', foglio: '', sf: { id: x.id, n: x.nome, o: eu(x.obiettivo), a: eu(a), d: x.scadenza, m: x.quotaMia ? senzaZeri(x.mensile) : '', on, dove: x.dove || 'altro', sp: true, k: '' }, toast: '' }); mostra('section[aria-label="Modifica il salvadanaio"]'); }
    };
  });
  const z = U.sf, sa = { no: !z, on: !!z, nuovoOn: !!z && !z.id, nuovo: () => { set({ sf: { id: '', n: '', o: '', a: '', d: '', m: '', on: true, dove: 'altro', sp: true, k: '' }, toast: '' }); mostra('section[aria-label="Nuovo salvadanaio"]'); } };
  if (z) {
    const v = D.salvadanai.find((y) => y.id === z.id), fermo = v ? C.fermi.get(v.id) || 0 : 0, x = { o: cent(z.o), a: cent(z.a), d: z.d }, ok = z.n.trim() && x.o > 0 && x.d > oggi(), n = ok && mesiDa(me.dal, x.d), giusta = ok ? Math.round(quotaPerMese(x.o, x.a, n)) : 0, scritta = z.m.trim() ? cent(z.m) : null, esce = v && sulConto(v) && z.dove === 'altro' && fermo > 0;
    Object.assign(sa, {
      titolo: z.id ? 'Modifica il salvadanaio' : 'Nuovo salvadanaio', vecchio: !!z.id, nome: [campo('Nome', 'sf', 'n', '', { ph: 'Es. Vacanze' })],
      campi: [campo('Obiettivo', 'sf', 'o', '€', { ph: '0,00' }), campo('Già messi da parte', 'sf', 'a', '€', { ph: '0,00' }), campo('Scadenza', 'sf', 'd', '', { t: 'date' }), campo('Quota al mese', 'sf', 'm', '€', { ph: ok ? eu(giusta) : 'la calcolo io' })],
      dove: [['altro', 'In un altro conto'], ['conto', 'Su un conto dell\'app']].map(([k, nn]) => ({ n: nn, ...chip(z.dove === k), pick: () => set({ sf: { ...z, dove: k } }) })), doveN: z.dove === 'conto' ? 'Li tolgo da Disponibile: così non li spendi per sbaglio.' : 'Non entrano nel totale dei conti dell\'app.',
      esce, esceN: esce ? eu(fermo) + ' € sono ancora sul conto. Li hai spostati davvero?' : '', esceV: [[true, 'Sì, li ho spostati'], [false, 'No, erano già altrove']].map(([k, nn]) => ({ n: nn, ...chip(z.sp === k), pick: () => set({ sf: { ...z, sp: k } }) })),
      quota: !ok ? 'Con nome, obiettivo e scadenza calcolo la quota per mese.' : scritta != null && scritta < giusta ? 'Quota per mese: ' + eu(scritta) + ' €. Per arrivare in tempo ne servono ' + eu(giusta) + '.' : 'Quota per mese: ' + eu(scritta ?? giusta) + ' € per ' + n + (n === 1 ? ' mese.' : ' mesi.'),
      salva: () => {
        if (!ok) return set({ toast: 'Scrivi nome, obiettivo e scadenza', prima: null });
        const giro = v ? C.salv.get(v.id) - v.saldo : 0, s0 = { ...(v || { acceso: true, nato: oggi() }), id: z.id || nuovoId('s'), nome: z.n.trim(), obiettivo: x.o, saldo: x.a - giro, scadenza: x.d, mensile: scritta ?? giusta, quotaMia: scritta != null, dove: z.dove }, nuovi = {};
        // quanto di questi soldi è ancora su un conto dell'app
        const deve = z.dove === 'conto' ? x.a : esce && !z.sp ? 0 : fermo;
        s0.saldoFermo = (v ? v.saldoFermo || 0 : 0) + deve - fermo;
        if (esce && z.sp) nuovi.movimenti = metti('movimenti', spostamento(s0, fermo));
        cambia({ ...nuovi, salvadanai: metti('salvadanai', s0) }, { sf: null, toast: 'Salvadanaio salvato' });
      },
      chiudi: () => set({ sf: null }), via: () => cambia({ salvadanai: togli('salvadanai', z.id) }, { sf: null, toast: 'Salvadanaio eliminato' })
    });
  }
  const mese = l.filter((x) => x.on).reduce((t, x) => t + x.q, 0);
  // gli spenti stanno in fondo, chiusi. Se ne stai modificando uno, restano aperti
  const nS = salv.filter((x) => !x.on).length, modS = salv.some((x) => !x.on && x.apre), apS = nS > 0 && (U.spOn || modS);
  return { salv, salvOn: salv.filter((x) => x.on), salvOff: apS ? salv.filter((x) => !x.on) : [], sp0: { ci: nS > 0, on: apS, fr: apS ? SU_ : GIU_, t: nS === 1 ? '1 salvadanaio spento' : nS + ' salvadanai spenti', apri: () => set({ spOn: !apS, ...(modS ? { sf: null } : {}) }) }, senzaSalv: !salv.length, totSalv: eu(l.reduce((t, x) => t + x.a, 0)), srMese: mese ? 'Ogni mese ci metti ' + eu(mese) + ' €: li ho già tolti dalla potenza di spesa' : 'Fuori dal totale dei conti', sa };
}
// Soldi che erano segnati come risparmi ma stavano ancora sul conto: adesso escono davvero
const spostamento = (s, c) => ({ id: nuovoId('m'), data: oggi(), tipo: 'giroconto', centesimi: c, conto: contoPer('giroconto'), versoConto: s.id, nome: 'Spostati: ' + s.nome, descrizione: '', categoria: '', nota: '', origine: 'manuale', fermo: 'esce', impronta: null, ricorrenza: null, collegato: null, quotaPersonale: null });

function vistaSaldo({ C, conti, gOn, riv, vaiRiv, i, mov, nomeK }) {
  const verif = vivi(D.saldiVerificati).sort((a, b) => (a.data < b.data ? 1 : -1))[0], K = conti.some((c) => c.id === U.vs.k) ? U.vs.k : (conti[0] || {}).id;
  const letto = U.vs.s.trim() !== '', dif = (C.saldi.get(K) || 0) - cent(U.vs.s), pari = dif === 0;
  const segna = (extra, ui) => cambia({ saldiVerificati: metti('saldiVerificati', { id: nuovoId('v'), conto: K, data: oggi(), saldo: cent(U.vs.s) }), ...extra }, { vs: { on: false, k: K, s: '' }, ...ui });
  const ve = {
    quando: verif ? giornoMese(verif.data) + ', ' + nomeK(verif.conto) : 'mai', on: U.vs.on && !!K, no: !U.vs.on && !!K, apri: () => set({ vs: { on: true, k: K, s: '' } }),
    conti: conti.map((c) => ({ n: c.nome, ...chip(K === c.id), pick: () => set({ vs: { ...U.vs, k: c.id } }) })), campi: [campo('Saldo che leggi in banca', 'vs', 's', '€', { ph: '0,00' })],
    esito: !letto ? 'Apri l\'app della banca e scrivi qui il saldo che leggi.' : pari ? '✓ Coincide con l\'app.' : '! Differenza di ' + eu(Math.abs(dif)) + ' €. ' + (dif > 0 ? 'L\'app ha più soldi della banca: forse manca una spesa.' : 'L\'app ha meno soldi della banca: forse manca un\'entrata, o una spesa è scritta due volte.'),
    diverso: letto && !pari, salva: () => (letto && pari ? segna({}, { toast: 'Saldo verificato' }) : set({ toast: letto ? 'Prima sistema la differenza' : 'Scrivi il saldo della banca', prima: null })),
    allinea: () => { const c = D.conti.find((x) => x.id === K); segna({ conti: metti('conti', { ...c, saldoIniziale: c.saldoIniziale - dif }) }, { toast: 'Saldo allineato: ' + (dif > 0 ? '− ' : '+ ') + eu(Math.abs(dif)) + ' €' }); }
  };
  const ultimo = mov.filter((m) => m.origine === 'import').reduce((t, m) => (m.data > t ? m.data : t), ''), recente = verif && giorni(verif.data, oggi()) < 7;
  const rev = [
    { n: ultimo ? (giorni(ultimo, oggi()) <= 8 ? '✓' : '○') + ' Movimenti importati fino al ' + giornoMese(ultimo) : '○ Nessun file importato', apri: () => set({ screen: 'importa', imp: null, toast: '' }) },
    { n: riv.length ? '○ Movimenti da rivedere: ' + riv.length : '✓ Nessun movimento da rivedere', apri: riv.length ? vaiRiv : vai('movimenti') },
    { n: recente ? '✓ Saldo verificato il ' + giornoMese(verif.data) : '○ Saldi da confrontare con la banca', apri: () => set({ foglio: 'saldo', toast: '', vs: { on: true, k: '', s: '' } }) }
  ];
  return { conti: conti.map((c) => ({ n: c.nome + (c.seguito ? '' : ' (fuori dal totale)'), s: eu(C.saldi.get(c.id)) })), ve, rev, apriSaldo: () => set({ foglio: 'saldo', toast: '', vs: { on: false, k: '', s: '' } }) };
}

function vistaMovimenti({ C, mov, attive, nomeC, nomeK, pc, me, ogniGiorno }) {
  if (U.screen !== 'movimenti') return { giorni: [], righe: [], fq: {} };
  const passa = { q: (m) => ogniGiorno(m) && m.data >= me.dal && m.data <= me.al, tutti: () => true, s: (m) => m.tipo === 'spesa', e: (m) => m.tipo === 'entrata', g: (m) => m.tipo === 'giroconto', r: (m) => m.tipo === 'spesa' && !m.categoria && !m.tassa }[U.filtro], q = U.cerca.q.trim().toLowerCase();
  const tutti = mov.filter((m) => passa(m) || m.id === U.aperto).filter((m) => !q || (m.nome + ' ' + (m.nota || '') + ' ' + (m.descrizione || '') + ' ' + nomeC(m.categoria)).toLowerCase().includes(q)), vis = tutti.slice(0, U.quanti), gruppi = [];
  for (const m of vis) {
    const rb = C.rimborsi.get(m.id) || 0, spesa = m.tipo === 'spesa', aperto = U.aperto === m.id;
    let g = gruppi[gruppi.length - 1];
    if (!g || g.d !== m.data) gruppi.push(g = { $id: m.data, d: m.data, g: perEsteso(m.data), m: [] });
    const eti = m.tipo === 'giroconto' ? (m.fermo === 'entra' ? 'Messi da parte, restano sul conto' : m.fermo === 'libera' ? 'Tornano disponibili' : 'Giroconto, non è una spesa') : m.tipo === 'entrata' ? etiEntrata(m) : m.tipo === 'rimborso' ? 'Rimborso, riduce la spesa' : m.tassa ? 'Tasse, una volta sola' : (nomeC(m.categoria) || 'Da rivedere: scegli la categoria') + (m.una ? ', una volta sola' : fissa(m) ? ', spesa fissa' : '');
    const altro = (m.quotaPersonale != null ? ' · la tua parte ' + eu(m.quotaPersonale) + ' €' : '') + (rb ? ' · rimborsati ' + eu(rb) + ' €' : '') + (m.attesa ? ' · la banca non l\'ha ancora' : '') + (m.nota ? ' · ' + m.nota : '');
    const dove = nomeK(m.conto) + (m.tipo === 'giroconto' ? ' → ' + nomeK(m.versoConto) : '');
    g.m.push({
      $id: m.id, n: m.nome, i: eu(m.centesimi), segno: { spesa: '−', entrata: '+', giroconto: '⇄', rimborso: '+' }[m.tipo], col: { spesa: 'var(--ros)', entrata: 'var(--ver)', rimborso: 'var(--ver)' }[m.tipo] || 'inherit', spesa: spesa && !m.tassa, aperto, g: giornoCorto(m.data), cat: eti, conto: dove, altro: altro.slice(3), sotto: eti + ' · ' + dove + altro,
      puoMod: m.tipo !== 'rimborso' && !m.fermo && !m.tassa, mod: () => modificaMovimento(m),
      rimb: () => set({ sel: m.id, foglio: 'rimborso', toast: '', rim: { i: m.quotaPersonale != null ? eu(Math.max(0, m.centesimi - m.quotaPersonale - rb)) : '', k: m.conto, d: oggi() } }),
      dividi: () => set({ sel: m.id, foglio: 'condivisa', toast: '', div: { n: 2, q: eu(m.centesimi / 2) } }), apri: () => set({ aperto: aperto ? '' : m.id }),
      cats: aperto && spesa ? attive.map((c) => ({ n: c.nome, ...chip(c.id === m.categoria), pick: () => { // vale anche per gli altri movimenti con lo stesso nome ancora da rivedere
        const uguali = D.movimenti.filter((x) => !x.via && x.tipo === 'spesa' && !x.categoria && x.id !== m.id && x.nome.toLowerCase() === m.nome.toLowerCase()).map((x) => ({ ...x, categoria: c.id }));
        const r = m.ricorrenza && D.ricorrenze.find((x) => x.id === m.ricorrenza && !x.via);
        cambia({ movimenti: metti('movimenti', { ...m, categoria: c.id }, ...uguali), regole: impara(m.nome, c.id), ...(r && r.categoria !== c.id ? { ricorrenze: metti('ricorrenze', { ...r, categoria: c.id }) } : {}) }, { toast: uguali.length ? 'Categoria salvata, anche per altri ' + uguali.length + ' uguali' : 'Categoria salvata' });
      } })) : [],
      via: () => cambia({ ...liberaPagamento(m), movimenti: D.movimenti.map((x) => (x.id === m.id ? { ...x, via: true, mod: adesso() } : x.collegato === m.id && x.tipo === 'rimborso' ? { ...x, collegato: null, mod: adesso() } : x)) }, { toast: 'Movimento eliminato', aperto: '' })
    });
  }
  const attesi = mov.reduce((t, m) => t + (m.quotaPersonale != null ? Math.max(0, m.centesimi - m.quotaPersonale - (C.rimborsi.get(m.id) || 0)) : 0), 0);
  return {
    giorni: gruppi, tabella: pc, elenco: !pc, vuoto: !vis.length, vuotoTesto: mov.length ? 'Nessun movimento in questo filtro.' : 'Nessun movimento. Aggiungi il primo, oppure importa il file della banca da Strumenti.', altri: tutti.length > vis.length ? tutti.length - vis.length : 0, piuRighe: () => set({ quanti: U.quanti + 120 }),
    daRic: attesi ? eu(attesi) : '', ricerca: [base({ l: 'Cerca per nome', v: U.cerca.q, ph: 'Es. pizzeria', set: (e) => set({ cerca: { q: e.target.value }, quanti: 60 }) })],
    fq: { on: U.filtro === 'q', via: () => set({ filtro: 'tutti' }) }, filtri: [...(U.filtro === 'q' ? [['q', 'Quotidiane']] : []), ['tutti', 'Tutti'], ['s', 'Spese'], ['e', 'Entrate'], ['g', 'Giroconti'], ['r', 'Da rivedere']].map((x) => ({ n: x[1], ...chip(U.filtro === x[0]), pick: () => set({ filtro: x[0], aperto: '', quanti: 60 }) }))
  };
}

const modificaMovimento = (m) => set({ foglio: 'nuovo', toast: '', f: { ...F0(), t: m.tipo, imp: eu(m.centesimi), chi: m.nome, c: m.categoria || '', k: m.conto, z: m.versoConto || '', d: m.data, nota: m.nota || '', q: m.quotaPersonale != null ? eu(m.quotaPersonale) : '', id: m.id, det: true, una: !!m.una, ...(m.tipo === 'entrata' ? daEntrata(m) : {}) } });
function ultimoConto() { const v = new Set(vivi(D.conti).map((c) => c.id)), l = vivi(D.movimenti).filter((m) => m.origine === 'manuale' && m.tipo === 'spesa' && v.has(m.conto)); return l.length ? l.reduce((a, b) => (a.id > b.id ? a : b)).conto : (vivi(D.conti)[0] || {}).id || ''; }
// Il conto proposto: l'ultimo usato per lo stesso tipo di movimento
function contoPer(tipo) {
  const v = new Set(vivi(D.conti).map((c) => c.id)), l = vivi(D.movimenti).filter((m) => m.tipo === tipo && v.has(m.conto));
  if (l.length && tipo !== 'spesa') return l.reduce((a, b) => (a.data + a.id > b.data + b.id ? a : b)).conto;
  return tipo === 'entrata' ? (vivi(D.conti).find((c) => c.tipo === 'corrente') || {}).id || ultimoConto() : ultimoConto();
}
function apriNuovo(o) {
  if (!vivi(D.conti).length) return set({ screen: 'avvio', toast: 'Prima aggiungi un conto', prima: null });
  set({ foglio: 'nuovo', toast: '', prima: null, f: o ? { ...F0(), k: contoPer(o.t), ...o } : U.f.id ? { ...F0(), k: ultimoConto() } : { ...U.f, k: U.f.k || ultimoConto(), d: U.f.imp ? U.f.d : oggi() } });
}
const salvatoDove = () => (!G ? 'Salvato su questo dispositivo' : navigator.onLine === false || S.stato === 'attesa' ? 'Salvato. Parte appena torna internet' : S.stato === 'attivo' ? 'Salvato, anche su GitHub' : 'Salvato qui: GitHub non è attivo');
function salvaMovimento(f, ui) {
  const c = Math.abs(cent(f.imp)), old = D.movimenti.find((x) => x.id === f.id), auto = proponiCategoria(f.chi, '', vivi(D.regole));
  const no = (toast) => { set({ toast, prima: null }); return false; };
  if (!c) return no('Scrivi un importo');
  if (!f.k) return no('Scegli il conto');
  if (!dataValida(f.d)) return no('Scrivi una data valida');
  if (f.d > oggi()) return no('Data futura: usa Ricorrenze e scadenze');
  if (f.t === 'giroconto' && f.z == null) return no('Scegli dove vanno i soldi');
  if (f.t === 'giroconto' && f.z === f.k) return no('Scegli due conti diversi');
  const errE = f.t === 'entrata' ? erroreE(f) : '';
  if (errE) return no(errE);
  // un salvadanaio che sta sul conto: i soldi non si muovono, cambia solo a che cosa servono
  const suo = (id) => vivi(D.salvadanai).some((s) => s.id === id && sulConto(s)), fermo = f.t !== 'giroconto' ? undefined : suo(f.z) ? 'entra' : suo(f.k) ? 'libera' : undefined, apre = f.t === 'entrata' && f.g === 'stip' && apreE(f);
  const m = { ...(old || { id: nuovoId('m'), origine: 'manuale', descrizione: '', impronta: null, ricorrenza: null, collegato: null }), data: f.d, tipo: f.t, centesimi: c, conto: f.k, versoConto: f.t === 'giroconto' ? f.z || null : null, nome: f.t === 'entrata' ? nomeE(f) : f.chi.trim() || { giroconto: 'Giroconto', spesa: 'Spesa' }[f.t], categoria: f.t === 'spesa' ? f.c || auto : '', nota: f.nota.trim(), quotaPersonale: f.t === 'spesa' && f.q.trim() ? Math.min(c, cent(f.q)) : null, fermo, ...campiE(f), una: (f.t === 'spesa' && f.una) || undefined };
  const nuovi = { movimenti: metti('movimenti', m) };
  if (f.t === 'spesa' && f.c && f.chi.trim()) nuovi.regole = impara(f.chi, f.c);
  const ric = f.ric && !old && D.ricorrenze.find((r) => r.id === f.ric && !r.via);
  if (ric) { m.ricorrenza = ric.id; m.scadenza = ric.prossima; nuovi.movimenti = metti('movimenti', m); nuovi.ricorrenze = metti('ricorrenze', dopoPaga(ric, m)); }
  if (apre) nuovi.mesi = apriMese(f.d, m.id);
  // chi ha un cedolino torna in Home, dove trova l'avviso della busta paga
  const conB = !old && m.tipo === 'entrata' && m.voce && m.voce !== 'reg' && m.voce !== 's7' && !D.impostazioni.funzioniSpente.includes('paga');
  cambia(nuovi, { ...(conB && ui && 'foglio' in ui ? { screen: 'home' } : {}), toast: old ? 'Modifica salvata' : nuovi.mesi && nuovi.mesi !== D.mesi ? 'Salvato: mese nuovo dal ' + giornoMese(f.d) : salvatoDove(), ...ui });
  return m;
}
// Uno stipendio apre un mese nuovo solo se arriva almeno 10 giorni dopo quello prima
const apreMese = (d) => { const u = mesiVeri()[0]; return D.impostazioni.tipoMese === 'stipendio' && (!u || (d > u.dal && giorni(u.dal, d) >= 10)); };
function vistaNuovo({ attive, conti, salvad, nomeC, i, me }) {
  const f = U.f, sf = (o) => set({ f: { ...U.f, ...o }, ...(U.prima ? {} : { toast: '' }) }), auto = proponiCategoria(f.chi, '', vivi(D.regole)), cat = f.c || auto, giro = f.t === 'giroconto';
  const scelte = (k) => (c) => ({ n: c.nome, ...chip(f[k] === c.id), pick: () => sf({ [k]: c.id }) }), V = U.vel;
  const veloce = () => { const m = salvaMovimento({ ...F0(), imp: V.imp, chi: V.chi, k: ultimoConto() }, {}); if (m) set({ vel: { imp: '', chi: '', esito: '✓ Salvato in ' + (nomeC(m.categoria) || 'Da rivedere') + '.' } }); };
  return {
    fo: {
      titolo: f.id ? 'Modifica movimento' : 'Nuovo movimento', det: f.det, detNome: f.det ? 'Meno dettagli' : 'Altri dettagli', dettagli: () => sf({ det: !f.det }), imp: f.imp, chi: f.chi, spesa: f.t === 'spesa', giro, dove: f.t === 'spesa' ? 'Dove hai speso' : 'Descrizione', ph: { spesa: 'Es. pizzeria', giroconto: 'Es. ricarica' }[f.t] || { reg: 'Es. compleanno', una: 'Es. bici venduta' }[f.g] || 'Es. ripetizioni', setI: (e) => sf({ imp: e.target.value }), setC: (e) => sf({ chi: e.target.value }),
      campi: [campo('Data', 'f', 'd', '', { t: 'date' }), ...(f.t === 'spesa' ? [campo('La tua parte', 'f', 'q', '€', { ph: 'tutta' })] : [])], nota: [campo('Nota', 'f', 'nota', '', { ph: 'Es. regalo per Anna' })],
      prop: auto && !f.c ? 'Categoria proposta: ' + nomeC(auto) : 'Categoria', daConto: giro ? 'Dal conto' : 'Conto',
      tipi: [['spesa', '− Spesa'], ['entrata', '+ Entrata'], ['giroconto', '⇄ Giroconto']].map((x) => ({ n: x[1], ...chip(f.t === x[0]), pick: () => sf({ t: x[0], k: f.id ? f.k : contoPer(x[0]) }) })),
      cats: attive.map((c) => ({ n: c.nome, ...chip(cat === c.id), pick: () => sf({ c: c.id }) })), conti: (giro ? conti.concat(salvad) : conti).map(scelte('k')), verso: conti.concat(salvad).filter((c) => c.id !== f.k).map(scelte('z')).concat(giro ? [{ n: 'Fuori dall\'app', ...chip(f.z === ''), pick: () => sf({ z: '' }) }] : []),
      ...vistaEntrata(f, sf, i, modificaMovimento),
      cosaT: f.t === 'spesa' && cat && cosaCi(cat) ? nomeC(cat) + ': ' + cosaCi(cat) : '', cosaOn: U.cosaOn, cosaB: U.cosaOn ? 'Chiudi l\'elenco' : 'Che cosa ci va in ogni categoria?', cosaApri: () => set({ cosaOn: !U.cosaOn }), cosaL: attive.map((c) => ({ $id: c.id, n: c.nome, d: cosaCi(c.id) || 'Nessuna nota', bg: cat === c.id ? 'var(--card)' : 'var(--bg)', pick: () => set({ cosaOn: false, f: { ...U.f, c: c.id } }) })),
      una: f.t === 'spesa' ? [inter('Una volta sola', 'Non entra nelle medie e nel ritmo', f.una, () => sf({ una: !f.una }), 'Sì', 'No')] : [],
      salva: () => salvaMovimento(f, { foglio: '', aperto: '' }) && set({ f: F0(), cosaOn: false })
    },
    vel: { imp: V.imp, chi: V.chi, esito: V.esito, setI: (e) => set({ vel: { ...V, imp: e.target.value } }), setC: (e) => set({ vel: { ...V, chi: e.target.value } }), salva: veloce }
  };
}

function vistaRimborsi({ C, conti, nomeC }) {
  const sel = D.movimenti.find((m) => m.id === U.sel);
  if (!sel) return { rb: {}, co: {} };
  const ri = cent(U.rim.i), gia = C.rimborsi.get(sel.id) || 0, nome = nomeC(sel.categoria) || 'La spesa', mia = Math.min(sel.centesimi, Math.max(0, cent(U.div.q)));
  return {
    rb: {
      n: sel.nome, i: eu(sel.centesimi), d: perEsteso(sel.data) + ' · ' + (nomeC(sel.categoria) || 'Da rivedere'), campi: [campo('Importo ricevuto', 'rim', 'i', '€', { ph: '0,00' }), campo('Data', 'rim', 'd', '', { t: 'date' })],
      conti: conti.map((c) => ({ n: c.nome, ...chip(U.rim.k === c.id), pick: () => set({ rim: { ...U.rim, k: c.id } }) })), effetto: sel.quotaPersonale != null && ri + gia <= sel.centesimi - sel.quotaPersonale ? 'Da ricevere dagli altri: restano ' + eu(sel.centesimi - sel.quotaPersonale - gia - ri) + ' €. La tua parte non cambia.' : nome + ': da ' + eu(spesaVera(sel, gia)) + ' € a ' + eu(spesaVera(sel, gia + ri)) + ' €. Le entrate non cambiano.',
      salva: () => (!ri || !dataValida(U.rim.d) || U.rim.d > oggi() ? set({ toast: !ri ? 'Scrivi un importo' : 'Scrivi una data valida', prima: null }) : cambia({ movimenti: metti('movimenti', { id: nuovoId('m'), data: U.rim.d, tipo: 'rimborso', centesimi: ri, conto: U.rim.k, versoConto: null, nome: 'Rimborso ' + sel.nome, descrizione: '', categoria: '', nota: '', origine: 'manuale', impronta: null, ricorrenza: null, collegato: sel.id, quotaPersonale: null }) }, { foglio: '', toast: 'Rimborso registrato' }))
    },
    co: {
      n: sel.nome, i: eu(sel.centesimi), quanti: [2, 3, 4, 5].map((n) => ({ n: n + ' persone', ...chip(U.div.n === n), pick: () => set({ div: { n, q: eu(sel.centesimi / n) } }) })), campi: [campo('La tua parte', 'div', 'q', '€')],
      righe: [{ n: 'Conta nelle tue spese', v: eu(mia) + ' €' }, { n: 'Da ricevere dagli altri', v: eu(sel.centesimi - mia) + ' €' }],
      salva: () => cambia({ movimenti: metti('movimenti', { ...sel, quotaPersonale: mia === sel.centesimi ? null : mia }) }, { foglio: '', toast: 'Divisione salvata' })
    }
  };
}
