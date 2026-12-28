// MODULO 13: valori delle schermate
const F0 = () => ({ t: 'spesa', imp: '', chi: '', c: '', k: '', z: null, d: oggi(), nota: '', q: '', id: '', det: false, g: '', sq: '', dn: [], mm: '', tutti: false, dich: '', ric: '', una: false, da: '', rip: 0 });
const INV0 = () => ({ cap: '1.000', ver: '100', freq: 1, aum: '0', anni: '15', fix: '1', pct: '0', can: '0', bol: '0,20', inf: '2', neg: '', per: '-30', str: [{ n: 'Fondo azionario', w: '70', r: '6', d: '2', t: '0,20', x: '26', p: 'rei' }, { n: 'Fondo titoli di Stato', w: '30', r: '3', d: '2,5', t: '0,10', x: '12,5', p: 'acc' }] });
const V0 = () => ({ netto: '', lordo: '', fisse: '', acc: '', contr: '', irpef: '', addiz: '', impo: '' });
const BP0 = () => ({ id: '', mov: '', m: oggi().slice(0, 7), t: 'Mensile', acc: '', f: '', v: V0(), mano: {}, co: [], x: {}, al: 15, sempre: false, altreB: '', tI: '', tR: '', tB: '', arrivati: 0, piu: false });
const U0 = () => ({
  porta: '', pw: '', pw2: '', pwErr: '', pwVedi: false, pwAttesa: false, persa: false, vecchiaPw: '',
  screen: 'home', foglio: '', toast: '', prima: null, bozze: {}, filtro: 'tutti', aperto: '', cerca: { q: '' }, quanti: 60,
  f: F0(), vel: { imp: '', chi: '', esito: 'La categoria arriva dal nome.' }, mSel: 0, sel: '', rim: { i: '', k: '', d: oggi() }, div: { n: 2, q: '' },
  sf: null, vs: { on: false, k: '', s: '' }, inv: INV0(), invTab: false, invNome: '', areaOn: '', calM: oggi().slice(0, 7), calG: oggi(),
  nric: { n: '', i: '', d: '', m: 1, k: '', c: '', t: 'spesa', v: false, chi: 'io', ge: 'fissa' }, rcF: null, simX: null, simY: '', rs: null, finId: '', nf: null, rtF: null, vediP: false, tutteR: false, exF: null, nsca: { n: '', d: '', p: '30' }, scheda: 1, ce: null, ncOn: false, av: { n: '', t: 'corrente', s: '' }, ncat: null,
  nr: { t: '', c: 'cibo' }, npr: { ipo: '', c: 'ristoranti', n: 28, ob: '20' }, bp: BP0(), stp: null, passo: 0, git: { u: '', r: 'dati-spese', k: '', s: '' }, gitNo: false, gitPiu: false,
  calc: {}, voce: {}, av2: {}, scia: [], revOn: false, spOn: false, catOn: '', cosaOn: false, anM: 0, annoP: 0, stV: 'ora', stS: '', anno730: 0, v7: {}, dvK: '', mq: { q: '' }, bioOn: false, usaPw: false, cp: null, cpF: '', canc: false, gq: { q: '' }, gOn: [], gU: 0, imp: null, impC: '', ct: null, ctF: ''
});
let U = U0();
// Le cinque sezioni in basso e le schermate che stanno dentro ognuna
const FIGLIE = { stip: 'home', reso: 'home', ricorr: 'home', finanz: 'home', finnuovo: 'finanz', fin: 'finanz', conticat: 'home', analisi: 'movimenti', calendario: 'movimenti', importa: 'movimenti', prove: 'movimenti', investi: 'risparmi', paga: 'tasse', busta: 'tasse', s730: 'tasse', cong: 'tasse', tfr: 'tasse', ferie: 'tasse', lavoro: 'tasse', dove: 'tasse', ridotta: 'tasse', github: 'strumenti', avvio: 'strumenti', imposta: 'strumenti', copia: 'strumenti', carica: 'strumenti', aggiorna: 'strumenti', guida: 'strumenti' };
const TITOLI_SCH = { home: 'Questo mese', movimenti: 'Movimenti', risparmi: 'Risparmi', analisi: 'Movimenti', tasse: 'Stipendio', strumenti: 'Menu', stip: 'Soldi del mese', reso: 'Chiudi il mese', finanz: 'Rate e prestiti', finnuovo: 'Nuova rata o prestito', fin: 'Rata o prestito', s730: 'Rimborso del 730', cong: 'Tasse a fine anno', tfr: 'Liquidazione, cioè TFR', ferie: 'Ferie e permessi', lavoro: 'Il tuo lavoro', dove: 'Dove leggo i numeri', ridotta: 'Soldi a tassa ridotta', github: 'Telefono e PC insieme', importa: 'Carica dalla banca', avvio: 'Primo avvio', investi: 'Prova un investimento', calendario: 'Movimenti', ricorr: 'Spese fisse', conticat: 'Conti e categorie', imposta: 'Impostazioni', prove: 'Spendi meno in…', paga: 'Tutte le buste', busta: 'Busta paga', copia: 'Salva una copia', carica: 'Carica i tuoi dati', aggiorna: 'Aggiorna l\'app', guida: 'Guida' };
const FASCIA = ['home', 'movimenti', 'analisi', 'calendario', 'risparmi', 'tasse', 'strumenti', 'stip', 'reso', 's730', 'cong', 'tfr', 'ferie', 'finanz', 'ricorr', 'ridotta'], CON_PIU = ['home', 'movimenti', 'analisi', 'calendario', 'risparmi', 'tasse', 'strumenti', 'stip'];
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
const inter = (n, d, on, pick, si = 'Sì', no = 'No') => ({ n, d, on, pick, st: on ? si : no, bg: on ? 'var(--blu)' : 'var(--bg)', bd: on ? 'var(--blu)' : 'var(--mute)', fg: on ? 'var(--onblu)' : 'var(--mute)', j: on ? 'flex-end' : 'flex-start' });
const base = (x) => ({ fs: x.t === 'date' || x.t === 'month' ? '15px' : '16px', u: '', t: 'text', im: x.u ? 'decimal' : 'text', ph: '', ac: 'off', ...x });
// Campo di un modulo aperto (oggetto dentro U)
const campo = (l, ogg, k, u, x = {}) => base({ l, u, v: U[ogg][k] ?? '', set: (e) => set({ [ogg]: { ...U[ogg], [k]: e.target.value } }), ...x });
// Campo che si salva mentre si scrive: il testo grezzo resta in "bozze" finché il campo è attivo
const vivo = (l, chiave, testo, u, salvaQui, x = {}) => base({ l, u, v: U.bozze[chiave] ?? testo, set: (e) => { U.bozze = { ...U.bozze, [chiave]: e.target.value }; salvaQui(e.target.value); }, ...x });
const numeroCorto = (n) => String(Math.round(n * 100) / 100).replace('.', ',');
const senzaZeri = (c) => eu(c).replace(',00', '');

function vista() {
  const scuro = U.scuro ?? (memoria.leggi('tema') === 'scuro'), pc = largo();
  // --card, --acc e --on sono i nomi vecchi di --soft, --blu e --onblu
  const col = scuro
    ? { bg: '#0E1729', band: '#1A2A48', soft: '#16223B', ink: '#EDF2FB', mute: '#A9B7D0', line: '#2C3D5E', blu: '#8FB3FF', onblu: '#0E1729', ver: '#74D3A3', ros: '#FF9C90', amb: '#4A3510', amt: '#FFD48A', ogg: '#FFA366', lig: '#3F5C94' }
    : { bg: '#FFFFFF', band: '#E2EBF6', soft: '#F2F5FA', ink: '#14213D', mute: '#52607A', line: '#D3DCE8', blu: '#1F4FBF', onblu: '#FFFFFF', ver: '#17734A', ros: '#B3261E', amb: '#FFE8BF', amt: '#7A4100', ogg: '#B93C0B', lig: '#7FA2E0' };
  const v = Object.entries({ ...col, card: col.soft, acc: col.blu, on: col.onblu }).map(([k, x]) => '--' + k + ': ' + x).join('; ');
  const comune = { v, ic: IC, pc, tel: !pc, schema: scuro ? 'dark' : 'light', toast: U.toast, nomeToast: U.prima ? 'Annulla' : 'Ok', azToast: () => (U.prima ? annulla() : set({ toast: '' })), VERSIONE, FORMATO };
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
  const sub = (!!FIGLIE[scr] && !['analisi', 'calendario'].includes(scr)) || U.scia.length > 0, padre = FIGLIE[scr] || 'home', colonne = ['home', 'stip', 'analisi', 'risparmi', 'tasse', 'conticat', 'imposta', 'strumenti', 'finanz', 'investi', 'ricorr', 'copia', 'github', 'fin'].includes(scr);
  let radice = padre; while (FIGLIE[radice]) radice = FIGLIE[radice]; if (!FIGLIE[scr]) radice = scr;
  const nav = [['home', 'Mese', 'mese'], ['movimenti', 'Movimenti', 'mov'], ['risparmi', 'Risparmi', 'risp'], ...(fun.paga ? [['tasse', 'Stipendio', 'stip']] : []), ['strumenti', 'Menu', 'menu']];
  const mancaG = (d) => { const n = giorni(o, d); return n < 0 ? 'passata' : n === 0 ? 'oggi' : n === 1 ? 'domani' : 'tra ' + n + ' giorni'; };
  X.mancaG = mancaG; X.vaiRiv = vaiRiv;
  // ricariche: il saldo di un conto non copre le ricorrenze dei prossimi 7 giorni
  const ricariche = conti.map((c) => { const l = RIC.filter((r) => r.conto === c.id && r.tipo !== 'entrata' && r.prossima <= aggiungi(o, 7)); return { c, m: l.length ? Math.ceil(ricarica(l.reduce((t, r) => t + r.centesimi, 0), C.saldi.get(c.id), i.margineRicarica)) : 0 }; }).filter((x) => x.m > 0);
  const altroConto = (id) => (conti.find((c) => c.id !== id && c.seguito) || {}).id || '';
  const vicine = [
    ...(CONFL.length ? [{ $id: 'cf', n: 'Versioni diverse da scegliere', d: 'Hai cambiato la stessa cosa da due dispositivi: ' + CONFL.length + '.', t: '', via: () => set({ foglio: 'conflitto', toast: '' }) }] : []),
    ...(inRitardo ? [{ $id: 'st', n: 'Stipendio previsto il ' + giornoMese(aggiungi(me0.al, 1)), d: 'È arrivato? La sua data apre il mese nuovo.', t: '', via: () => apriNuovo({ t: 'entrata', g: 'stip', mm: 'q' }) }] : []),
    ...ricariche.map((x) => ({ $id: 'rc' + x.c.id, n: 'Ricarica ' + x.c.nome, d: 'Nei prossimi 7 giorni escono più soldi di quelli che ci sono.', t: eu(x.m) + ' €', via: () => apriNuovo({ t: 'giroconto', imp: eu(x.m), k: altroConto(x.c.id), z: x.c.id, chi: 'Ricarica ' + x.c.nome }) })),
    ...daSpostare.filter((x) => !rinviato('sp-' + x.s.id + '-' + me.id)).map((x) => ({ $id: 'sp' + x.s.id, n: 'Metti via per ' + x.s.nome, d: 'La parte di questo mese non è ancora nel salvadanaio.', t: eu(x.v) + ' €', via: () => apriNuovo({ t: 'giroconto', imp: eu(x.v), z: x.s.id, chi: 'Messi da parte: ' + x.s.nome }) })),
    ...entrate.filter((r) => r.prossima < o).map((r) => ({ $id: 'rr' + r.id, n: r.nome + ', previsto il ' + giornoCorto(r.prossima), d: 'È arrivato?', t: PIU + eu(r.centesimi) + ' €', via: () => registraPagamento(r) })),
    ...vivi(D.scadenze).filter((s) => { const n = giorni(o, s.data); return n >= 0 && n <= s.preavviso; }).map((s) => ({ $id: s.id, n: s.nome, d: giornoMese(s.data) + ', ' + mancaG(s.data) + '.', t: '', via: vaiDa('ricorr') })),
    ...vivi(D.f24).filter((f) => !f.pagato && giorni(o, f.scadenza) <= 30 && giorni(o, f.scadenza) >= -30).map((f) => ({ $id: f.id, n: 'F24: ' + f.nome, d: 'Entro il ' + giornoMese(f.scadenza) + '.', t: eu(totaleF24(f)) + ' €', via: vaiDa('ricorr') }))
  ];
  const gh = vistaStato(OK, NO, ATT), PO = vistaPotenza(X), SA = vistaSaldo(X);
  X.potenza = PO.potenza; X.sett = sett;
  const RS = vistaReso(X), CA = vistaCasa(X, R), AV = vistaAvvisi(X), BU = vistaBusteDaFare(fun), PG = vistaPaga(X), fascia = FASCIA.includes(scr), piu = CON_PIU.includes(scr) && conti.length > 0;
  const DF = vistaDaFare(X, { avvisi: AV.avvisi, ...BU, vicine, rs: RS.rs, sett7: eu(ult7), settGiorno: eu(B / R.totale * 7), limSett: numeroCorto(i.avvisoSettimana) });
  const titolo = { conticat: ['', 'Conti', 'Categorie e limiti', 'Parole riconosciute'][U.scheda], busta: (PG.bu || {}).titolo, reso: RS.rs.titolo || 'Chiudi il mese' }[scr] || TITOLI_SCH[scr], sotto = { home: 'Dal ' + giornoMese(me.dal) + ' al ' + giornoMese(me.al), tasse: (PG.sti || {}).lavoro, busta: (PG.bu || {}).sub, s730: (PG.z7 || {}).sub, stip: 'Come si divide lo stipendio', reso: 'Una domanda sola', analisi: 'Come va, mese dopo mese', calendario: 'Giorno per giorno', cong: 'Il conguaglio', tfr: 'Facoltativo', ferie: 'Facoltativo', ridotta: 'Un conto separato dallo stipendio', strumenti: 'Tutto quello che c\'è nell\'app', ricorr: 'Affitto, bollette, abbonamenti e date' }[scr] || '';
  const menu = vistaMenu(X, gh);
  return {
    ...comune, chiusa: false, aperta: true, niente: false,
    dim: { d: pc && colonne ? 'grid' : 'flex', mw: pc && !colonne && scr !== 'movimenti' ? '720px' : 'none', al: pc && colonne ? 'start' : 'stretch', cl: piu && !pc ? 'pie' : '', pb: U.toast && !pc ? (piu ? '176px' : '100px') : '' }, testa: fascia ? 'fas' : '',
    titolo, sotto, is: { ...Object.fromEntries(Object.keys(TITOLI_SCH).map((k) => [k, scr === k])), sub, trio: ['movimenti', 'analisi', 'calendario'].includes(scr) },
    torna: 'Torna a ' + TITOLI_SCH[U.scia.length ? U.scia[U.scia.length - 1].s : padre], go: { indietro: indietro(padre), ...Object.fromEntries(Object.keys(TITOLI_SCH).map((k) => [k, vai(k)])), avvio: () => set({ screen: 'avvio', toast: '', stp: null }) },
    conPiu: !pc && piu, toastCl: !pc && ((piu && !U.foglio) || U.foglio === 'nuovo') ? 'toast su' : 'toast', senzaConti: !conti.length, navN: nav.length,
    nav: nav.map(([id, n, k]) => { const on = id === radice; return { $id: id, n, d: IC[k], go: vai(id), cur: on ? 'page' : 'false', c: on ? 'var(--blu)' : 'var(--mute)', w: on ? 750 : 550, sw: on ? 2.3 : 1.8 }; }), menuPc: pc ? menuPc(scr, radice, nav, fun) : [],
    trio: [['movimenti', 'Elenco'], ['analisi', 'Andamento'], ...(fun.calendario ? [['calendario', 'Calendario']] : [])].map(([k, n]) => segno(n, scr === k, () => set({ screen: k, foglio: '', aperto: '', toast: '', scia: U.scia }))), trioN: fun.calendario ? 3 : 2,
    gh, tot: eu(tot), speso: eu(quot), nRiv: riv.length, fun, stipF: eu(stip), menu,
    ...DF, ...CA, ...AV, ...PO, ...RS, ...PG, ...vistaMese(X), ...vistaDenaro(X), ...vistaFinanz(X), ...vistaSalvadanai(X), ...SA, ...vistaMovimenti(X), ...vistaNuovo(X), ...vistaRimborsi(X), ...vistaAnalisi(X), ...vistaRicorrenze(X), ...vistaConti(X), ...vistaImpostazioni(X), ...vistaProve(X), ...vistaGit(X), ...vistaCopia(X), ...vistaAggiorna(), ...vistaGuida(X), ...vistaImporta(X), ...vistaCarica(X),
    inv: scr === 'investi' ? vistaInvesti() : {},
    apriNuovo: () => apriNuovo(), chiudi, sh: Object.fromEntries(['mese', 'saldo', 'nuovo', 'rimborso', 'condivisa', 'conflitto', 'ricor', 'simile', 'rata', 'rateexcel'].map((k) => [k, U.foglio === k])),
    cambiaTema: () => { memoria.scrivi('tema', scuro ? 'chiaro' : 'scuro'); set({ scuro: !scuro }); }, temaNome: scuro ? 'Passa al tema chiaro' : 'Passa al tema scuro', scuro, blocca: () => blocca()
  };
}
// Menu: tutte le funzioni, con una ricerca che capisce anche i nomi vecchi
function funzioni(fun, gh, scuro) {
  const saldo = (vs) => () => set({ screen: 'home', foglio: 'saldo', toast: '', vs });
  return [
    ['Il mese', [['Questo mese', 'Quanto puoi ancora spendere', 'mese', vaiDa('home'), 'home disponibile'], ['Soldi del mese', 'Come si divide lo stipendio', 'stip', vaiDa('stip'), 'potenza di spesa stipendio dividere'], ['Conti', 'Saldi, aggiungi o correggi un conto', 'conti', vaiDa('conticat', { scheda: 1, ce: null }), 'saldo banca carta contanti'], ['Categorie e limiti', 'Quanto al massimo per ogni categoria', 'limite', vaiDa('conticat', { scheda: 2, ce: null }), 'quote budget soglie'], ['Spese fisse e date', 'Affitto, bollette, abbonamenti, promemoria', 'casa', vaiDa('ricorr'), 'ricorrenze ricorrenti scadenze promemoria assicurazione bollo'], ['Rate e prestiti', 'Auto, mutuo, acquisti a rate', 'rata', vaiDa('finanz'), 'finanziamenti maxi rata leasing quinto'], ['Chiudi il mese', 'Dove metti i soldi avanzati', 'ok', vaiDa('reso', { rs: null }), 'resoconto avanzi fine mese'], ['Date del mese', 'Quando parte e quando finisce', 'data', () => set({ screen: 'home', foglio: 'mese', mSel: 0, toast: '' }), 'inizio fine stipendio cambia'], ['Controlla un saldo', 'Confronta l\'app con la banca', 'ok', saldo({ on: true, k: '', s: '' }), 'verifica saldo revisione']]],
    ['Movimenti', [['Aggiungi una spesa o un\'entrata', 'Anche spostamenti tra i tuoi conti', 'piu', () => apriNuovo(), 'nuovo movimento giroconto ricarica'], ['Carica dalla banca', 'File Excel o CSV', 'carica', () => vaiDa('importa', { imp: null })(), 'importa excel csv estratto conto'], ['Elenco e ricerca', 'Tutti i movimenti', 'mov', vaiDa('movimenti'), 'cerca categoria rimborso dividi'], ['Andamento', 'Mese per mese e per categoria', 'graf', vaiDa('analisi'), 'analisi grafico bisogni desideri consigli'], ...(fun.calendario ? [['Calendario', 'Spese giorno per giorno', 'mese', vaiDa('calendario'), 'giorni']] : []), ['Parole riconosciute', 'Quale parola va in quale categoria', 'etic', vaiDa('conticat', { scheda: 3, ce: null }), 'regole categoria automatica'], ...(fun.prove ? [['Spendi meno in…', 'Una sfida di qualche settimana', 'prova', vaiDa('prove'), 'prove esperimenti']] : [])]],
    ['Risparmi', [['Salvadanai', 'Quanto hai messo da parte', 'risp', vaiDa('risparmi'), 'obiettivo emergenza imprevisti vacanze'], ...(fun.investimenti ? [['Prova un investimento', 'Quanto diventano i tuoi soldi', 'graf', vaiDa('investi'), 'simulatore etf pac fondo']] : [])]],
    ...(fun.paga ? [['Stipendio', [['Stipendio', 'Presente e previsione', 'stip', vaiDa('tasse'), 'grafico netto previsto tasse'], ['Nuova busta paga', 'Una domanda sola', 'piu', () => apriBusta(), 'cedolino aggiungi'], ['Tutte le buste', 'Apri, correggi, elimina', 'file', vaiDa('paga'), 'cedolini elenco'], ['Rimborso del 730', 'Spese mediche, casa, fondo pensione', 'file', vaiDa('s730'), 'dichiarazione detrazioni rimborso'], ['Tasse a fine anno', 'Il conguaglio di IRPEF', 'data', vaiDa('cong'), 'conguaglio irpef'], ['Liquidazione, cioè TFR', 'Quanto hai maturato', 'risp', vaiDa('tfr'), 'tfr liquidazione'], ['Ferie e permessi', 'Quelli che ti restano', 'svago', vaiDa('ferie'), 'rol ore giorni'], ['Soldi a tassa ridotta', '1, 5 e 15%', 'etic', vaiDa('ridotta'), 'detassazione imposta sostitutiva premio agevolata'], ['Il tuo lavoro', 'Azienda, NoiPA, pensione, colf…', 'azienda', vaiDa('lavoro'), 'contratto situazione mensilità familiari'], ['Dove leggo i numeri', 'Il cedolino spiegato', 'cerca', vaiDa('dove'), 'aiuto cedolino noipa']]]] : []),
    ['App', [['Telefono e PC insieme', gh.stato + (G ? '' : ': i dati sono solo qui'), 'sync', vaiDa('github'), 'github sincronizzazione collegamento'], ['Carica i tuoi dati', 'Conti, movimenti, buste, rate: tutto da un file Excel', 'carica', vaiDa('carica'), 'importa modello excel struttura unisci esporta foglio'], ['Salva una copia', 'Scarica o ricarica tutti i dati', 'scarica', vaiDa('copia'), 'backup copia dei dati'], ['Password e impronta', 'Come si apre l\'app', 'lucch', () => { vaiDa('imposta')(); mostra('#password-sblocco'); }, 'sblocco sicurezza volto'], ...(memoria.leggi('cassa') ? [['Blocca l\'app adesso', 'Richiede password o impronta', 'lucch', () => blocca(), 'blocco esci']] : []), ['Impostazioni', 'Avvisi, sezioni da mostrare, notifiche', 'ingr', vaiDa('imposta'), 'notifiche opzioni'], [scuro ? 'Tema chiaro' : 'Tema scuro', 'Cambia i colori', 'tema', () => { memoria.scrivi('tema', scuro ? 'chiaro' : 'scuro'); set({ scuro: !scuro }); }, 'notte colori'], ['Primo avvio', 'Conti, mese e limiti da capo', 'ok', vaiDa('avvio', { stp: null }), 'inizio configurazione'], ['Guida', 'Come si usa e che cosa vuol dire ogni numero', 'libro', vaiDa('guida'), 'aiuto glossario'], ['Aggiorna l\'app', 'Versione ' + VERSIONE, 'rip', vaiDa('aggiorna'), 'versione novità']]]
  ];
}
const semplice = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function vistaMenu(X, gh) {
  if (X.scr !== 'strumenti') return { gruppi: [] };
  const q = semplice(U.mq.q.trim()), parole = q.split(/\s+/).filter(Boolean), scuro = U.scuro ?? (memoria.leggi('tema') === 'scuro');
  const gruppi = funzioni(X.fun, gh, scuro).map(([t, l]) => ({ $id: t, t, v: l.filter((x) => parole.every((p) => semplice(x[0] + ' ' + x[1] + ' ' + x[4] + ' ' + t).includes(p))).map(([n, d, ic, apri]) => rigaV(n, d, ic, apri)) })).filter((g) => g.v.length);
  return { gruppi, niente: !gruppi.length, cerca: [campo('Che cosa cerchi?', 'mq', 'q', '', { ph: 'Es. bollette, password, 730' })] };
}
// PC: tutte le sezioni a sinistra, sempre visibili
function menuPc(scr, radice, nav, fun) {
  const F = { home: [['stip', 'Soldi del mese'], ['conticat', 'Conti', 1], ['conticat', 'Categorie e limiti', 2], ['ricorr', 'Spese fisse e date'], ['finanz', 'Rate e prestiti'], ['reso', 'Chiudi il mese']], movimenti: [['analisi', 'Andamento'], ...(fun.calendario ? [['calendario', 'Calendario']] : []), ['importa', 'Carica dalla banca']], risparmi: fun.investimenti ? [['investi', 'Prova un investimento']] : [], tasse: [['busta', 'Nuova busta'], ['paga', 'Tutte le buste'], ['s730', 'Rimborso del 730'], ['cong', 'Tasse a fine anno'], ['lavoro', 'Il tuo lavoro']], strumenti: [['github', 'Telefono e PC insieme'], ['carica', 'Carica i tuoi dati'], ['copia', 'Salva una copia'], ['imposta', 'Impostazioni'], ['guida', 'Guida']] };
  const st = (on, f) => ({ cl: f ? 'figlia' : '', cur: on ? 'page' : 'false', bg: on ? 'var(--ink)' : 'transparent', fg: on ? 'var(--bg)' : 'var(--ink)', w: on || !f ? 700 : 500 });
  return nav.flatMap(([id, n, k]) => [{ $id: id, n, d: IC[k], conI: true, go: vai(id), ...st(scr === id, false) }, ...(F[id] || []).map(([s, t, sch]) => ({ $id: id + s + (sch || ''), n: t, conI: false, go: s === 'busta' ? () => apriBusta() : s === 'importa' ? () => set({ screen: 'importa', imp: null, foglio: '', toast: '' }) : sch ? () => set({ screen: s, scheda: sch, ce: null, foglio: '', toast: '' }) : vai(s), ...st(scr === s && (!sch || U.scheda === sch), true) }))]);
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
function vistaSalvadanai({ C, salvad, me, conti, scr, fun, potenza }) {
  if (scr !== 'risparmi') return { sa: {} };
  const X_pot = potenza || 0;
  const l = salvad.map((x) => ({ x, a: C.salv.get(x.id), f: C.fermi.get(x.id), on: accesa(x), q: x.scadenza ? quotaMese(x, C, me) : 0 }));
  const cambiaS = (x, o_, toast) => () => cambia({ salvadanai: metti('salvadanai', { ...x, ...o_ }) }, { toast });
  const salv = l.map(({ x, a, f, on, q }) => {
    const manca = Math.max(0, x.obiettivo - a), arrivo = q > 0 && manca > 0 ? avanza(oggi(), Math.ceil(manca / q)) : '', tardi = on && arrivo && x.scadenza && arrivo > aggiungi(x.scadenza, 31), pieno_ = Math.max(0, Math.min(1, a / x.obiettivo || 0));
    return {
      $id: x.id, n: x.nome, a: eu(a), o: eu(x.obiettivo), p: Math.max(0, Math.min(100, Math.round(a / x.obiettivo * 100))) || 0, e: x.scadenza ? 'entro ' + MESI[+x.scadenza.slice(5, 7) - 1] + ' ' + x.scadenza.slice(0, 4) : '', q: eu(q), on, bg: on ? 'var(--card)' : 'var(--bg)', bd: on ? 'var(--card)' : 'var(--line)',
      sotto: (x.obiettivo ? 'su ' + senzaZeri(x.obiettivo) + ' €' : '') + (!manca ? '. Obiettivo raggiunto.' : !on ? '. È fermo: non toglie niente allo stipendio.' : q > 0 ? '. Pieno a ' + MESI[+arrivo.slice(5, 7) - 1] + ' ' + arrivo.slice(0, 4) + ' con ' + senzaZeri(q) + ' € al mese.' : '. Senza una quota al mese.'), yb: (117 - 98 * pieno_).toFixed(0), hb: (98 * pieno_).toFixed(0), conS: a > 0, usa: () => apriNuovo({ t: 'spesa', da: x.id }), metti: () => apriNuovo({ t: 'giroconto', z: x.id, imp: q > 0 ? eu(q) : '', chi: 'Messi da parte: ' + x.nome }),
      dv: (sulConto(x) ? 'I soldi sono su un conto dell\'app: non li conto tra quelli da spendere.' : f > 0 ? eu(f) + ' € sono ancora sul conto dell\'app.' : '') + (tardi ? ' Arrivi dopo la data che hai scelto: metti di più ogni mese o sposta la data.' : ''),
      nomeL: on ? 'Ferma' : 'Fai ripartire', leva: cambiaS(x, { acceso: !on }, on ? 'Fermo: i soldi del mese salgono' : 'Riparte: i soldi del mese scendono'),
      sposta: !sulConto(x) && f > 0 ? () => cambia({ movimenti: metti('movimenti', spostamento(x, f)) }, { toast: 'Segnati come spostati: ' + eu(f) + ' €' }) : null,
      apre: !!(U.sf && U.sf.id === x.id), modN: U.sf && U.sf.id === x.id ? 'Chiudi' : 'Modifica', mc: eu(manca),
      mod: () => { if (U.sf && U.sf.id === x.id) return set({ sf: null, toast: '' }); set({ screen: 'risparmi', foglio: '', sf: { id: x.id, n: x.nome, o: eu(x.obiettivo), a: eu(a), d: x.scadenza, m: x.quotaMia ? senzaZeri(x.mensile) : '', on, dove: x.dove || 'altro', sp: true, k: '' }, toast: '' }); mostra('section[aria-label="Modifica il salvadanaio"]'); }
    };
  });
  const crea = (o_) => () => { set({ screen: 'risparmi', foglio: '', sf: { id: '', n: '', o: '', a: '', d: '', m: '', on: true, dove: 'altro', sp: true, k: '', ...o_ }, toast: '' }); mostra('section[aria-label="Nuovo salvadanaio"]'); };
  // Imprevisti: l'app lo propone con un obiettivo di un mese di spese, da riempire in un anno
  const haImp = salvad.some((s) => /imprevist|emergenz/i.test(s.nome)), unM = Math.max(30000, Math.round(Math.max(X_pot, 0) / 5000) * 5000);
  const z = U.sf, sa = { no: !z, on: !!z, nuovoOn: !!z && !z.id, nuovo: crea({}), imprevisti: haImp || z ? null : crea({ n: 'Imprevisti', o: senzaZeri(unM), d: avanza(oggi(), 12) }), impD: 'Dentista, gomma, caldaia: con questo il mese non salta. Ti propongo ' + senzaZeri(unM) + ' €, cioè un mese di spese, in un anno.' };
  if (z) {
    const v = D.salvadanai.find((y) => y.id === z.id), fermo = v ? C.fermi.get(v.id) || 0 : 0, x = { o: cent(z.o), a: cent(z.a), d: z.d }, ok = z.n.trim() && x.o > 0 && x.d > oggi(), n = ok && mesiDa(me.dal, x.d), giusta = ok ? Math.round(quotaPerMese(x.o, x.a, n)) : 0, scritta = z.m.trim() ? cent(z.m) : null, esce = v && sulConto(v) && z.dove === 'altro' && fermo > 0;
    Object.assign(sa, {
      titolo: z.id ? 'Modifica il salvadanaio' : 'Nuovo salvadanaio', vecchio: !!z.id, nome: [campo('Nome', 'sf', 'n', '', { ph: 'Es. Vacanze' })],
      campi: [campo('Obiettivo', 'sf', 'o', '€', { ph: '0,00' }), campo('Già messi da parte', 'sf', 'a', '€', { ph: '0,00' }), campo('Entro il', 'sf', 'd', '', { t: 'date' }), campo('Quanto al mese', 'sf', 'm', '€', { ph: ok ? eu(giusta) : 'lo calcolo io' })],
      dove: [['altro', 'In un altro conto'], ['conto', 'Su un conto dell\'app']].map(([k, nn]) => ({ n: nn, ...chip(z.dove === k), pick: () => set({ sf: { ...z, dove: k } }) })), doveN: z.dove === 'conto' ? 'Non li conto tra i soldi da spendere: così non li usi per sbaglio.' : 'Non entrano nel totale dei conti dell\'app.',
      esce, esceN: esce ? eu(fermo) + ' € sono ancora sul conto. Li hai spostati davvero?' : '', esceV: [[true, 'Sì, li ho spostati'], [false, 'No, erano già altrove']].map(([k, nn]) => ({ n: nn, ...chip(z.sp === k), pick: () => set({ sf: { ...z, sp: k } }) })),
      quota: !ok ? 'Con nome, obiettivo e data calcolo quanto mettere ogni mese.' : scritta != null && scritta < giusta ? 'Ogni mese ' + eu(scritta) + ' €. Per arrivare in tempo ne servono ' + eu(giusta) + '.' : 'Ogni mese ' + eu(scritta ?? giusta) + ' € per ' + n + (n === 1 ? ' mese.' : ' mesi.'),
      salva: () => {
        if (!ok) return set({ toast: 'Scrivi nome, obiettivo e data', prima: null });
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
  const fermi_ = salv.filter((x) => !x.on);
  const tastiR = [tasto('Nuovo salvadanaio', 'Un obiettivo e una data', 'piu', sa.nuovo), ...(sa.imprevisti ? [tasto('Imprevisti', 'Da creare', 'avv', sa.imprevisti)] : []), tasto('Metti via o sposta', 'Tra conti e salvadanai', 'giro', () => apriNuovo({ t: 'giroconto' })), ...(fun.investimenti ? [tasto('Prova un investimento', 'Quanto diventano', 'graf', vaiDa('investi'))] : [])];
  return { salvOn: salv.filter((x) => x.on), salvOff: fermi_, conFermi: fermi_.length > 0, senzaSalv: !salv.length, totSalv: eu(l.reduce((t, x) => t + x.a, 0)), srMese: mese ? senzaZeri(mese) + NBSP + '€' : '', sa, tastiR };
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
    rigaV('File della banca', ultimo ? 'Caricato fino al ' + giornoMese(ultimo) : 'Mai caricato', ultimo && giorni(ultimo, oggi()) <= 8 ? 'ok' : 'carica', vaiDa('importa', { imp: null })),
    rigaV('Spese senza categoria', riv.length ? String(riv.length) + ' da scegliere' : 'Nessuna', riv.length ? 'etic' : 'ok', riv.length ? vaiRiv : vaiDa('movimenti')),
    rigaV('Saldo uguale alla banca', recente ? 'Controllato il ' + giornoMese(verif.data) : verif ? 'Ultimo controllo il ' + giornoMese(verif.data) : 'Mai controllato', recente ? 'ok' : 'banca', () => set({ foglio: 'saldo', toast: '', vs: { on: true, k: '', s: '' } }))
  ];
  return { conti: conti.map((c) => ({ $id: c.id, n: c.nome + (c.seguito ? '' : ', fuori dal totale'), s: eu(C.saldi.get(c.id)) })), ve, rev, apriSaldo: () => set({ foglio: 'saldo', toast: '', vs: { on: false, k: '', s: '' } }), apriConti: vaiDa('conticat', { scheda: 1, ce: null }) };
}

function vistaMovimenti({ C, mov, attive, nomeC, nomeK, pc, me, ogniGiorno }) {
  if (U.screen !== 'movimenti') return { giorni: [], righe: [], fq: {} };
  mov = mov.filter((m) => !(m.origine === 'fondo' && m.collegato)); // la parte presa da un salvadanaio si legge sulla spesa
  const passa = { q: (m) => ogniGiorno(m) && m.data >= me.dal && m.data <= me.al, tutti: () => true, s: (m) => m.tipo === 'spesa', e: (m) => m.tipo === 'entrata', g: (m) => m.tipo === 'giroconto', r: (m) => m.tipo === 'spesa' && !m.categoria && !m.tassa }[U.filtro], q = U.cerca.q.trim().toLowerCase();
  const tutti = mov.filter((m) => passa(m) || m.id === U.aperto).filter((m) => !q || (m.nome + ' ' + (m.nota || '') + ' ' + (m.descrizione || '') + ' ' + nomeC(m.categoria)).toLowerCase().includes(q)), vis = tutti.slice(0, U.quanti), gruppi = [];
  for (const m of vis) {
    const rb = C.rimborsi.get(m.id) || 0, spesa = m.tipo === 'spesa', aperto = U.aperto === m.id;
    let g = gruppi[gruppi.length - 1];
    if (!g || g.d !== m.data) gruppi.push(g = { $id: m.data, d: m.data, g: perEsteso(m.data), m: [] });
    const eti = m.tipo === 'giroconto' ? (m.fermo === 'entra' ? 'Messi da parte, restano sul conto' : m.fermo === 'libera' ? 'Tornano disponibili' : 'Spostati') : m.tipo === 'entrata' ? etiEntrata(m) : m.tipo === 'rimborso' ? 'Rimborso, riduce la spesa' : m.tassa ? 'Tasse, una volta sola' : (nomeC(m.categoria) || 'Senza categoria: toccala e scegli') + (m.da ? ', pagata con ' + nomeK(m.da) : m.una ? ', una volta sola' : fissa(m) ? ', spesa fissa' : '');
    const altro = (m.quotaPersonale != null ? ' · la tua parte ' + eu(m.quotaPersonale) + ' €' : '') + (rb ? ' · rimborsati ' + eu(rb) + ' €' : '') + (m.attesa ? ' · la banca non l\'ha ancora' : '') + (m.nota ? ' · ' + m.nota : '');
    const dove = nomeK(m.conto) + (m.tipo === 'giroconto' ? ' → ' + nomeK(m.versoConto) : '');
    g.m.push({
      $id: m.id, n: m.nome, i: eu(m.centesimi), ...(m.tipo === 'spesa' ? m.tassa ? { ic: IC.file, icol: '#52607A' } : (({ ic, col }) => ({ ic, icol: col }))(iconaC(m.categoria)) : { ic: IC[{ entrata: 'stip', giroconto: 'giro', rimborso: 'rip' }[m.tipo]], icol: m.tipo === 'giroconto' ? '#52607A' : '#17734A' }), segno: { spesa: '−', entrata: '+', giroconto: '⇄', rimborso: '+' }[m.tipo], col: { spesa: 'var(--ros)', entrata: 'var(--ver)', rimborso: 'var(--ver)' }[m.tipo] || 'inherit', spesa: spesa && !m.tassa, aperto, g: giornoCorto(m.data), cat: eti, conto: dove, altro: altro.slice(3), sotto: eti + ' · ' + dove + altro,
      puoMod: m.tipo !== 'rimborso' && !m.fermo && !m.tassa, mod: () => modificaMovimento(m),
      rimb: () => set({ sel: m.id, foglio: 'rimborso', toast: '', rim: { i: m.quotaPersonale != null ? eu(Math.max(0, m.centesimi - m.quotaPersonale - rb)) : '', k: m.conto, d: oggi() } }),
      dividi: () => set({ sel: m.id, foglio: 'condivisa', toast: '', div: { n: 2, q: eu(m.centesimi / 2) } }), apri: () => set({ aperto: aperto ? '' : m.id }),
      cats: aperto && spesa ? attive.map((c) => ({ n: c.nome, ...chip(c.id === m.categoria), pick: () => { // vale anche per gli altri movimenti con lo stesso nome ancora da rivedere
        const uguali = D.movimenti.filter((x) => !x.via && x.tipo === 'spesa' && !x.categoria && x.id !== m.id && x.nome.toLowerCase() === m.nome.toLowerCase()).map((x) => ({ ...x, categoria: c.id }));
        const r = m.ricorrenza && D.ricorrenze.find((x) => x.id === m.ricorrenza && !x.via);
        cambia({ movimenti: metti('movimenti', { ...m, categoria: c.id }, ...uguali), regole: impara(m.nome, c.id), ...(r && r.categoria !== c.id ? { ricorrenze: metti('ricorrenze', { ...r, categoria: c.id }) } : {}) }, { toast: uguali.length ? 'Categoria salvata, anche per altri ' + uguali.length + ' uguali' : 'Categoria salvata' });
      } })) : [],
      via: () => cambia({ ...liberaPagamento(m), movimenti: D.movimenti.map((x) => (x.id === m.id || (x.collegato === m.id && x.origine === 'fondo') ? { ...x, via: true, mod: adesso() } : x.collegato === m.id && x.tipo === 'rimborso' ? { ...x, collegato: null, mod: adesso() } : x)) }, { toast: 'Movimento eliminato', aperto: '' })
    });
  }
  const attesi = mov.reduce((t, m) => t + (m.quotaPersonale != null ? Math.max(0, m.centesimi - m.quotaPersonale - (C.rimborsi.get(m.id) || 0)) : 0), 0);
  return {
    giorni: gruppi, tabella: pc, elenco: !pc, vuoto: !vis.length, vuotoTesto: mov.length ? 'Nessun movimento in questo filtro.' : 'Nessun movimento. Aggiungi il primo, oppure carica il file della banca.', altri: tutti.length > vis.length ? tutti.length - vis.length : 0, piuRighe: () => set({ quanti: U.quanti + 120 }),
    daRic: attesi ? eu(attesi) : '', ricerca: [base({ l: 'Cerca', v: U.cerca.q, ph: 'Es. pizzeria, benzina', set: (e) => set({ cerca: { q: e.target.value }, quanti: 60 }) })],
    fq: { on: U.filtro === 'q' }, tastiV: [tasto('Carica dalla banca', 'File Excel o CSV', 'carica', vaiDa('importa', { imp: null })), tasto('Aggiungi a mano', 'Spesa, entrata, spostamento', 'piu', () => apriNuovo())], filtri: [['q', 'Di questo mese'], ['tutti', 'Tutti'], ['s', 'Spese'], ['e', 'Entrate'], ['g', 'Tra i miei conti'], ['r', 'Senza categoria']].map((x) => ({ n: x[1], ...chip(U.filtro === x[0]), pick: () => set({ filtro: x[0], aperto: '', quanti: 60 }) }))
  };
}

const modificaMovimento = (m) => set({ foglio: 'nuovo', toast: '', f: { ...F0(), t: m.tipo, imp: eu(m.centesimi), chi: m.nome, c: m.categoria || '', k: m.conto, z: m.versoConto || '', d: m.data, nota: m.nota || '', q: m.quotaPersonale != null ? eu(m.quotaPersonale) : '', id: m.id, det: true, una: !!m.una && !m.da, da: m.da || '', ...(m.tipo === 'entrata' ? daEntrata(m) : {}) } });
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
  if (f.d > oggi()) return no('Data futura: scrivila tra le spese fisse');
  if (f.t === 'giroconto' && f.z == null) return no('Scegli dove vanno i soldi');
  if (f.t === 'giroconto' && f.z === f.k) return no('Scegli due conti diversi');
  const salvD = f.t === 'spesa' && f.da ? vivi(D.salvadanai).find((s) => s.id === f.da) : null, giaD = old && old.da === f.da ? old.centesimi : 0;
  if (salvD && c > (conti_().salv.get(salvD.id) || 0) + giaD) return no('In ' + salvD.nome + ' ci sono solo ' + eu((conti_().salv.get(salvD.id) || 0) + giaD) + ' €');
  if (f.t === 'spesa' && f.rip && !f.chi.trim()) return no('Scrivi il nome: serve per riconoscerla ogni mese');
  const errE = f.t === 'entrata' ? erroreE(f) : '';
  if (errE) return no(errE);
  // un salvadanaio che sta sul conto: i soldi non si muovono, cambia solo a che cosa servono
  const suo = (id) => vivi(D.salvadanai).some((s) => s.id === id && sulConto(s)), fermo = f.t !== 'giroconto' ? undefined : suo(f.z) ? 'entra' : suo(f.k) ? 'libera' : undefined, apre = f.t === 'entrata' && f.g === 'stip' && apreE(f);
  const m = { ...(old || { id: nuovoId('m'), origine: 'manuale', descrizione: '', impronta: null, ricorrenza: null, collegato: null }), data: f.d, tipo: f.t, centesimi: c, conto: f.k, versoConto: f.t === 'giroconto' ? f.z || null : null, nome: f.t === 'entrata' ? nomeE(f) : f.chi.trim() || { giroconto: 'Spostamento', spesa: 'Spesa' }[f.t], categoria: f.t === 'spesa' ? f.c || auto : '', nota: f.nota.trim(), quotaPersonale: f.t === 'spesa' && f.q.trim() ? Math.min(c, cent(f.q)) : null, fermo, ...campiE(f), una: (f.t === 'spesa' && (f.una || !!salvD)) || undefined, da: salvD ? salvD.id : undefined };
  // spesa pagata con un salvadanaio: i soldi escono da lì e il mese non cambia
  const presi = 'ds-' + m.id, giaP = D.movimenti.find((x) => x.id === presi), daSalv = salvD ? [{ ...(giaP || {}), id: presi, data: f.d, tipo: 'giroconto', centesimi: c, conto: salvD.id, versoConto: f.k, nome: 'Da ' + salvD.nome + ': ' + m.nome, descrizione: '', categoria: '', nota: '', origine: 'fondo', fermo: sulConto(salvD) || (conti_().fermi.get(salvD.id) || 0) >= c ? 'libera' : undefined, impronta: null, ricorrenza: null, collegato: m.id, quotaPersonale: null, via: undefined }] : giaP && !giaP.via ? [{ ...giaP, via: true }] : [];
  const nuovi = { movimenti: metti('movimenti', m, ...daSalv) };
  if (f.t === 'spesa' && f.c && f.chi.trim()) nuovi.regole = impara(f.chi, f.c);
  const ric = f.ric && !old && D.ricorrenze.find((r) => r.id === f.ric && !r.via);
  if (ric) { m.ricorrenza = ric.id; m.scadenza = ric.prossima; nuovi.movimenti = metti('movimenti', m); nuovi.ricorrenze = metti('ricorrenze', dopoPaga(ric, m)); }
  if (f.t === 'spesa' && f.rip && !old) { // si ripete: diventa una spesa fissa, con questo come primo pagamento
    const k = nuovaRicorrenza({ nome: m.nome, centesimi: c, conto: f.k, categoria: m.categoria, ogniMesi: f.rip, ultima: f.d });
    m.ricorrenza = k.id; m.scadenza = f.d; m.una = undefined; nuovi.movimenti = metti('movimenti', m, ...daSalv); nuovi.ricorrenze = metti('ricorrenze', k);
  }
  if (apre) nuovi.mesi = apriMese(f.d, m.id);
  // chi ha un cedolino torna in Home, dove trova l'avviso della busta paga
  const conB = !old && m.tipo === 'entrata' && m.voce && m.voce !== 'reg' && m.voce !== 's7' && !D.impostazioni.funzioniSpente.includes('paga');
  cambia(nuovi, { ...(conB && ui && 'foglio' in ui ? { screen: 'home' } : {}), toast: old ? 'Modifica salvata' : nuovi.mesi && nuovi.mesi !== D.mesi ? 'Salvato: mese nuovo dal ' + giornoMese(f.d) : salvatoDove(), ...ui });
  return m;
}
// Uno stipendio apre un mese nuovo solo se arriva almeno 10 giorni dopo quello prima
const apreMese = (d) => { const u = mesiVeri()[0]; return D.impostazioni.tipoMese === 'stipendio' && (!u || (d > u.dal && giorni(u.dal, d) >= 10)); };
function vistaNuovo({ attive, conti, salvad, nomeC, i, me, C, Q, spese, somma, quotidiana }) {
  // quanto resta nella categoria, prima e dopo questa spesa
  const daMese = (f, cat) => { const lim = cat ? Q.quotaG(cat) : 0, imp = Math.abs(cent(f.imp)), sp = lim ? somma(spese.filter((m) => m.categoria === cat && diOgniGiorno(m) && m.id !== f.id)) : 0, n = nomeC(cat), dopo = lim - sp - imp; return !cat ? 'La spesa riduce quello che puoi ancora spendere' : !quotidiana(cat) ? n + ' non è tra le spese di ogni giorno: scende il conto, non "Puoi ancora spendere"' : !lim ? n + ' non ha un limite: riduce quello che puoi ancora spendere' : n + ': ti restano ' + eu(lim - sp) + ' €' + (imp ? ', poi ' + (dopo < 0 ? 'vai oltre di ' + eu(-dopo) : eu(dopo)) + ' €' : ''); };
  const f = U.f, sf = (o) => set({ f: { ...U.f, ...o }, ...(U.prima ? {} : { toast: '' }) }), auto = proponiCategoria(f.chi, '', vivi(D.regole)), cat = f.c || auto, giro = f.t === 'giroconto';
  const scelte = (k) => (c) => ({ n: c.nome, ...chip(f[k] === c.id), pick: () => sf({ [k]: c.id }) });
  return {
    fo: {
      titolo: f.id ? 'Modifica' : 'Aggiungi', salvaN: f.id ? 'Salva le modifiche' : { spesa: 'Salva la spesa', entrata: 'Salva l\'entrata', giroconto: 'Salva lo spostamento' }[f.t], busta: f.t === 'entrata' && !f.id && !i.funzioniSpente.includes('paga') ? () => apriBusta() : null, imp: f.imp, chi: f.chi, spesa: f.t === 'spesa', giro, dove: f.t === 'spesa' ? 'Dove' : 'Descrizione', ph: { spesa: 'Es. pizzeria', giroconto: 'Es. ricarica' }[f.t] || { reg: 'Es. compleanno', una: 'Es. bici venduta' }[f.g] || 'Es. ripetizioni', setI: (e) => sf({ imp: e.target.value }), setC: (e) => sf({ chi: e.target.value }),
      data: [campo('Quando', 'f', 'd', '', { t: 'date' })], campi: [...(f.t === 'spesa' ? [campo('La tua parte, se dividi', 'f', 'q', '€', { ph: 'tutta' })] : []), campo('Nota', 'f', 'nota', '', { ph: 'Es. regalo per Anna' })],
      prop: auto && !f.c ? 'Categoria proposta: ' + nomeC(auto) : 'Categoria', daConto: giro ? 'Da' : f.t === 'spesa' ? 'Con quale conto' : 'Su quale conto',
      tipi: [['spesa', 'Spesa'], ['entrata', 'Entrata'], ['giroconto', 'Sposta']].map((x) => ({ ...segno(x[1], f.t === x[0]), pick: () => sf({ t: x[0], k: f.id ? f.k : contoPer(x[0]) }) })),
      cats: attive.map((c) => ({ n: c.nome, ...chip(cat === c.id), pick: () => sf({ c: c.id }) })), conti: (giro ? conti.concat(salvad) : conti).map(scelte('k')), verso: conti.concat(salvad).filter((c) => c.id !== f.k).map(scelte('z')).concat(giro ? [{ n: 'Fuori dall\'app', ...chip(f.z === ''), pick: () => sf({ z: '' }) }] : []),
      ...vistaEntrata(f, sf, i, modificaMovimento),
      cosaT: f.t === 'spesa' && cat && cosaCi(cat) ? nomeC(cat) + ': ' + cosaCi(cat) : '', cosaOn: U.cosaOn, cosaB: U.cosaOn ? 'Chiudi l\'elenco' : 'Che cosa ci va in ogni categoria?', cosaApri: () => set({ cosaOn: !U.cosaOn }), cosaL: attive.map((c) => ({ $id: c.id, n: c.nome, d: cosaCi(c.id) || 'Nessuna nota', bg: cat === c.id ? 'var(--card)' : 'var(--bg)', pick: () => set({ cosaOn: false, f: { ...U.f, c: c.id } }) })),
      da: f.t !== 'spesa' || f.rip ? [] : [opzione('Soldi del mese', daMese(f, cat), 'mese', !f.da, () => sf({ da: '' })), ...salvad.filter((s) => C.salv.get(s.id) > 0 || f.da === s.id).map((s) => ({ ...opzione(s.nome, 'Il mese non cambia. Dentro ci sono ' + eu(C.salv.get(s.id)) + ' €', 'risp', f.da === s.id, () => sf({ da: s.id })), $id: s.id }))],
      una: f.t === 'spesa' && !f.da ? [...(f.id ? [] : [inter('Si ripete', f.rip ? 'Diventa una spesa fissa: la prossima volta la riconosco' : 'Affitto, bolletta, abbonamento', !!f.rip, () => sf({ rip: f.rip ? 0 : 1, una: false }))]), ...(f.rip ? [] : [inter('Una volta sola', 'Spesa grossa che non si ripete: non tocca "Puoi ancora spendere"', f.una, () => sf({ una: !f.una }))])] : [], conDa: f.t === 'spesa' && !f.rip && salvad.some((x) => C.salv.get(x.id) > 0 || f.da === x.id), colC: f.t === 'spesa' ? 2 : 1, rip: f.rip ? [1, 2, 3, 6, 12].map((n) => ({ n: grande(FREQ[n]), ...chip(f.rip === n), pick: () => sf({ rip: n }) })) : [], conRip: !!f.rip,
      salva: () => salvaMovimento(f, { foglio: '', aperto: '' }) && set({ f: F0(), cosaOn: false })
    }
  };
}

function vistaRimborsi({ C, conti, nomeC }) {
  const sel = D.movimenti.find((m) => m.id === U.sel);
  if (!sel) return { rb: {}, co: {} };
  const ri = cent(U.rim.i), gia = C.rimborsi.get(sel.id) || 0, nome = nomeC(sel.categoria) || 'La spesa', mia = Math.min(sel.centesimi, Math.max(0, cent(U.div.q)));
  return {
    rb: {
      n: sel.nome, i: eu(sel.centesimi), d: perEsteso(sel.data) + ' · ' + (nomeC(sel.categoria) || 'Senza categoria'), campi: [campo('Importo ricevuto', 'rim', 'i', '€', { ph: '0,00' }), campo('Data', 'rim', 'd', '', { t: 'date' })],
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
