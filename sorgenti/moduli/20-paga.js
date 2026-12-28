// MODULO 21: numeri spiegati, stipendio, buste paga, 730, TFR
// Una zona è un numero con la sua tendina. Dentro ci sono le voci che lo compongono, e ogni voce si apre
const SU_ = 'M5 15l7-7 7 7', GIU_ = 'M5 9l7 7 7-7', NBSP = '\u00a0', MENO = '−' + NBSP, PIU = '+' + NBSP;
const zona = (k) => { const on = !!U.calc[k]; return { on, fr: on ? SU_ : GIU_, apri: () => set({ calc: { ...U.calc, [k]: !on } }) }; };
// n = nome, v = cifra, c = colore, sotto = di che cosa è fatta, d = riga piccola, b = barretta [pieno %, tacca % o null, testo a sinistra, testo a destra]
function voce(k, n, v, c, sotto = [], d = '', b = null) {
  const id = k + ':' + n, ha = sotto.length > 0, on = ha && !!U.voce[id];
  return { $id: id, n, v, c, d, sotto, ferma: !ha, on, fr: on ? SU_ : GIU_, apri: ha ? () => set({ voce: { ...U.voce, [id]: !on } }) : null, barra: !!b, p: b ? Math.max(0, Math.min(100, b[0])) : 0, tacca: !!b && b[1] != null, o: b && b[1] != null ? Math.min(99, b[1]) : 0, sx: b ? b[2] : '', dx: b ? b[3] : '' };
}
const tendina = (k) => ({ on: !!U.av2[k], fr: U.av2[k] ? SU_ : GIU_, apri: () => set({ av2: { ...U.av2, [k]: !U.av2[k] } }) });
const siNo = (v, f) => [['Sì', true], ['No', false]].map(([n, k]) => ({ n, ...chip(v === k), pick: () => f(k) }));
// Una scelta grande con icona, nome e spiegazione
const opzione = (n, d, ic, on, pick, v = '') => ({ $id: n, n, d, ic: ic ? IC[ic] : '', on, pick, v, bd: on ? '2px solid var(--blu)' : '1.5px solid var(--line)', bg: on ? 'var(--soft)' : 'var(--bg)', pal: on ? '7px solid var(--blu)' : '2px solid var(--mute)' });
const segno = (n, on, pick) => ({ n, on, pick, bg: on ? 'var(--ink)' : 'transparent', fg: on ? 'var(--bg)' : 'var(--ink)' });
const rigaV = (n, d, ic, apri, v = '', v2 = '', c = 'inherit') => ({ $id: n, n, d, ic: IC[ic], apri, ferma: !apri, v, v2, c });

const BUSTE_TIPI = ['Mensile', 'Tredicesima', 'Quattordicesima', 'Altro'], ORD_T = { Mensile: 1, Altro: 2, Quattordicesima: 3, Tredicesima: 4 };
const nomeBusta = (b) => (b.tipo === 'Mensile' ? grande(MESI[+b.mese.slice(5) - 1]) : b.tipo + ', ' + MESI[+b.mese.slice(5) - 1]) + ' ' + b.mese.slice(0, 4);
const posto = (b) => meseFisco(b) + b.mese + (ORD_T[b.tipo] || 2) + (b.accredito || '');
const busteOrdinate = () => [...vivi(D.bustePaga)].sort((a, b) => (posto(a) < posto(b) ? 1 : -1));
const annoB = (b) => +meseFisco(b).slice(0, 4);
// I totali da gennaio li somma l'app. Quelli copiati dal cedolino restano come sono
function conTotali(lista) {
  const l = vivi(lista).sort((a, b) => (posto(a) < posto(b) ? -1 : 1)), nuovi = new Map(); let p = null;
  for (const x of l) {
    const y = p && annoB(p) === annoB(x) ? p : null;
    let b = x;
    if (x.cat) { const t = { imponibileAnno: (y ? y.imponibileAnno : 0) + (x.imponibile || 0), irpefAnno: (y ? y.irpefAnno : 0) + (x.irpef || 0), bonus: (y ? y.bonus || 0 : 0) + (x.bonusM || 0) }; if (Object.keys(t).some((k) => t[k] !== x[k])) { b = { ...x, ...t, mod: adesso() }; nuovi.set(x.id, b); } }
    p = b;
  }
  return nuovi.size ? lista.map((x) => nuovi.get(x.id) || x) : lista;
}

// 730: le spese sono divise per anno. I dati della versione vecchia valgono per l'ultimo anno con una busta
const Z0 = { mediche: 0, rimb: 0, casa: 0, casaP: 50, mutuo: 0, affitto: '', scuola: 0, pens: 0, altre: 0, detrazioni: 0, deduzioni: 0, altriOn: false, altri: 0, altriT: 0 };
const annoVecchio730 = () => { const b = busteOrdinate().find((x) => x.tipo === 'Mensile'); return b ? annoB(b) : +oggi().slice(0, 4); };
function dati730(anno) { const i = D.impostazioni, t = i.d730; return { ...Z0, ...(t ? t[anno] : anno === annoVecchio730() ? i.dati730 : null) }; }
function con730(anno, o) { // le impostazioni con le spese di quell'anno
  const i = D.impostazioni, t = { ...(i.d730 || { [annoVecchio730()]: i.dati730 }) }, z = { ...dati730(anno), ...o }; t[anno] = z;
  // la versione 1.2.1 legge ancora le vecchie sei caselle
  const u = t[Math.max(...Object.keys(t).map(Number))], v = { ...Z0, ...u };
  return { d730: t, dati730: { mediche: v.mediche, rimb: v.rimb, altriOn: v.altriOn, altri: v.altri, altriT: v.altriT, altre: v.altre + v.scuola + Math.min(v.mutuo, 400000), detrazioni: v.detrazioni + Math.round(v.casa * v.casaP / 1000), deduzioni: v.deduzioni + v.pens } };
}
const scrivi730 = (anno, o, ui) => imposta(con730(anno, o), ui);
const euro730 = (z) => { const e = (c) => (c || 0) / 100; return { mediche: e(z.mediche), rimb: e(z.rimb), casa: e(z.casa), casaP: z.casaP || 50, mutuo: e(z.mutuo), affitto: z.affitto, scuola: e(z.scuola), pens: e(z.pens), altre: e(z.altre), detr: e(z.detrazioni), ded: e(z.deduzioni), altri: z.altriOn ? e(z.altri) : 0, altriT: e(z.altriT) }; };

const inEuro = (b) => { const e = (c) => (c || 0) / 100; return { m: b.mese, impo: e(b.imponibile), irpef: e(b.irpef), lordo: e(b.lordo), contr: e(b.contributi), addiz: e(b.addizionali), netto: e(b.netto), vari: e(b.vari), esenti: e(b.esenti), rid: e(b.rid), ridT: e(b.ridT), meno: e(b.meno), cong: e(b.cong), bonusM: e(b.bonusM) }; };
const pagateFeste = (p) => (p.feste == null ? !!lavoroDi(p.chi).feste : p.feste);
// Quando i totali li somma l'app, una busta saltata falsa il conto delle tasse: dico quali mancano. Se i totali sono copiati dal cedolino non serve
function buchiAnno(anno, d, qui, ult) {
  if (!ult.cat || d.mese < 1) return [];
  const da = d.dal && d.dal.slice(0, 4) === String(anno) && !d.tutto ? +d.dal.slice(5, 7) : 1, l = [];
  let piu = 0; // dal mese con i totali copiati in poi
  for (const b of qui) if (!b.cat && b.imponibileAnno > 0) piu = Math.max(piu, +b.mese.slice(5) + (+b.mese.slice(0, 4) < anno ? -12 : 0));
  for (let m = Math.max(da, piu + 1); m < d.mese; m++) { const k = anno + '-' + String(m).padStart(2, '0'); if (!qui.some((b) => b.tipo === 'Mensile' && b.mese === k)) l.push({ m: k, t: 'Mensile', n: MESI[m - 1] }); }
  if (d.mens === 14 && d.mese >= 7 && piu < 7 && da <= 6 && !qui.some((b) => b.tipo === 'Quattordicesima')) l.push({ m: anno + '-07', t: 'Quattordicesima', n: 'quattordicesima' });
  return l;
}
// Tutto quello che serve per un anno: buste, mese normale, totali. null se manca la busta mensile
function contoAnno(anno, ord = busteOrdinate()) {
  const i = D.impostazioni, p = i.paga, L = lavoroDi(p.chi), qui = ord.filter((b) => annoB(b) === anno), men = qui.filter((b) => b.tipo === 'Mensile'), ult = men[0];
  if (!ult) return null;
  const T = IRPEF[regoleIrpef(anno)], base_ = men.find((b) => +b.mese.slice(5) !== L.cong || b.cong) || ult, slitta = men.some((b) => +b.mese.slice(0, 4) < anno), e = (c) => (c || 0) / 100, dentro = (v) => vivi(D.movimenti).some((m) => (m.dentro || []).some((x) => x.k === v) && (m.voce || m.data).slice(0, 4) === String(anno) && (m.voce || m.data).slice(0, 7) <= ult.mese), mese = +ult.mese.slice(0, 4) < anno ? 0 : +ult.mese.slice(5);
  const vere = ord.filter((b) => b.tipo === 'Mensile' && b.netto).slice(0, 6), interi = vere.length > 1 && vere.every((b) => (b.netto - (b.esenti || 0)) % 100 === 0);
  const d = { chi: p.chi, anno, mese, slitta, mens: L.mens.includes(i.mensilita) ? i.mensilita : L.mens[0], tutto: p.tutto, dal: dataValida(p.dal) ? p.dal : '', al: dataValida(p.al) ? p.al : '', nonPag: p.nonPag, fam: p.famOn ? e(p.fam) : 0, feste: pagateFeste(p), aum: p.aum && p.aum.lordo ? { lordo: e(p.aum.lordo), m: p.aum.m } : null, interi,
    ult: inEuro(base_), salta: (+ult.mese.slice(0, 4) - +base_.mese.slice(0, 4)) * 12 + +ult.mese.slice(5) - +base_.mese.slice(5), tot: { impo: e(Math.max(...qui.map((b) => b.imponibileAnno || 0))), irpef: e(Math.max(...qui.map((b) => b.irpefAnno || 0))), bonus: e(Math.max(...qui.map((b) => b.bonus || 0))) },
    ha13: qui.some((b) => b.tipo === 'Tredicesima') || !!ult.con13 || dentro('t13'), ha14: qui.some((b) => b.tipo === 'Quattordicesima') || dentro('t14'), s730: euro730(dati730(anno)), premio: { lordo: e(i.premio.lordo), m: i.premio.m, tassa: i.premio.tassa, usati: e(i.premio.usati) }, rimborsi: {} };
  const o = calcolaPaga(d, T);
  return { anno, L, T, d, o, ult, qui, men, ord, buchi: buchiAnno(anno, d, qui, ult) };
}
// Netti futuri, con il 730 di quest'anno e quello dell'anno prima se deve ancora arrivare
function previsione(K) {
  const i = D.impostazioni, me = String(i.mese730 || 7).padStart(2, '0');
  if (i.come730 !== 'senza') {
    for (const x of [K, contoAnno(K.anno - 1, K.ord)]) if (x) { const k = x.anno + 1 + '-' + me; if (Math.abs(x.o.tot730) >= 0.01 && !arrivato730(x.anno + 1)) K.d.rimborsi[k] = x.o.tot730; }
  }
  return nettiFuturi(K.d, K.o, K.T);
}
// 730 già arrivati: dalle buste e dalle entrate segnate
function ricevuti730() {
  const l = []; const mio = new Set();
  for (const b of busteOrdinate()) { const c = b.s7 || (b.tipo === 'Mensile' && +b.mese.slice(5) >= 6 ? b.esenti || 0 : 0); if (c) { l.push({ a: +b.mese.slice(0, 4), c, d: 'Nella busta di ' + MESI[+b.mese.slice(5) - 1], certo: !!b.s7 }); if (b.movimento) mio.add(b.movimento); } }
  for (const m of vivi(D.movimenti)) if (m.tipo === 'entrata' && !mio.has(m.id)) { const c = m.voce === 's7' ? m.centesimi : ((m.dentro || []).find((x) => x.k === 's7') || {}).c || 0; if (c && !l.some((x) => x.a === +m.data.slice(0, 4) && Math.abs(x.c - c) < 100)) l.push({ a: +m.data.slice(0, 4), c, d: 'Sul conto il ' + giornoMese(m.data), certo: true }); }
  return l.sort((a, b) => b.a - a.a);
}
const arrivato730 = (a) => ricevuti730().some((x) => x.a === a);

// TFR: si parte dall'ultimo totale scritto e si aggiunge la quota di ogni busta dopo
const quotaTfr = (b) => b.tfrM || Math.round((b.lordo || 0) * (1 / 13.5 - 0.005));
function contoTfr(ord) {
  const p = D.impostazioni.paga, cr = [...ord].reverse(), k = cr.map((b) => (b.tfr > 0 ? 1 : 0)).lastIndexOf(1), parte = k >= 0 ? cr[k].tfr : p.tfr0 || 0, dopo = k >= 0 ? cr.slice(k + 1) : cr.filter((b) => !p.tfr0 || +b.mese.slice(0, 4) > (p.tfr0a || 0)), quote = dopo.reduce((t, b) => t + quotaTfr(b), 0);
  const a = cr.length ? +cr[cr.length - 1].mese.slice(0, 4) : +oggi().slice(0, 4), anno = cr.filter((b) => +b.mese.slice(0, 4) === a).reduce((t, b) => t + quotaTfr(b), 0);
  return { modo: p.tfr || (k >= 0 ? 'tot' : ''), parte, da: k >= 0 ? cr[k] : null, quote, quante: dopo.length, tot: parte + quote, anno, a };
}

// ---------- la busta ----------
const CAMPI_B = {
  comune: [['netto', 'Netto', 'Quello che arriva sul conto'], ['lordo', 'Lordo', 'Totale competenze'], ['contr', 'Contributi', 'INPS a tuo carico'], ['irpef', 'IRPEF', 'IRPEF netta, dopo le detrazioni'], ['addiz', 'Regione e Comune', 'La rata delle addizionali']],
  noipa: [['netto', 'Totale netto', 'Arriva sul conto il 23 del mese'], ['fisse', 'Competenze fisse', 'Stipendio base e assegni'], ['acc', 'Competenze accessorie', 'Indennità e compensi extra'], ['contr', 'Ritenute previdenziali', 'I contributi'], ['irpef', 'IRPEF', 'Seconda parte del cedolino, voce IRPEF'], ['addiz', 'Regione e Comune', 'Con l\'IRPEF fa le Ritenute fiscali']],
  domest: [['netto', 'Netto', 'Quello che ricevi'], ['lordo', 'Lordo', 'Totale del mese'], ['contr', 'Contributi', 'La tua parte']],
  pens: [['netto', 'Netto', 'Quello che arriva sul conto'], ['lordo', 'Pensione lorda', 'Prima delle tasse'], ['irpef', 'IRPEF', 'Le tasse del mese'], ['addiz', 'Regione e Comune', 'La rata delle addizionali']]
};
const campiB = (chi) => CAMPI_B[chi] || CAMPI_B.comune;
// Che cosa può esserci di diverso in un mese: codice, nome, che cosa scrivere, unità
const DIVERSO = [['stra', 'Straordinari e turni', 'Quanto, lordo', '€'], ['rid', 'Soldi a tassa ridotta', 'Quanto, lordo', '€'], ['fest', 'Feste di domenica', 'Quanti giorni pagati in più', 'giorni'], ['pre', 'Premio', 'Quanto, lordo', '€'], ['s7', 'Rimborso del 730', 'Quanto', '€'], ['arr', 'Arretrati', 'Quanto, lordo', '€'], ['ese', 'Rimborsi senza tasse', 'Trasferte, spese anticipate', '€'], ['bon', 'Bonus in busta', 'Trattamento integrativo o bonus del mese', '€'], ['ass', 'Assenza non pagata', 'Quanti giorni', 'giorni']];
const nomeMeseK = (k) => MESI[+k.slice(5) - 1];
// La data di accredito più probabile: come l'ultima volta, altrimenti secondo il lavoro
function accreditoPer(mese, ord = busteOrdinate()) {
  const u = ord.find((b) => b.tipo === 'Mensile' && b.accredito && Math.abs(giorni(b.mese + '-15', b.accredito)) < 75), i = D.impostazioni;
  // la busta di dicembre di solito arriva entro il 12 gennaio: dopo conterebbe nell'anno nuovo
  const entro = (d) => (mese.slice(5) === '12' && d > (+mese.slice(0, 4) + 1) + '-01-12' && !ord.some((b) => meseFisco(b) !== b.mese) ? (+mese.slice(0, 4) + 1) + '-01-12' : d);
  if (u) return entro(avanza(mese + '-01', (+u.accredito.slice(0, 4) - +u.mese.slice(0, 4)) * 12 + +u.accredito.slice(5, 7) - +u.mese.slice(5), +u.accredito.slice(8)));
  if (i.paga.chi === 'noipa') return avanza(mese + '-01', 0, 23);
  if (i.paga.chi === 'pens') return mese + '-01';
  return entro(avanza(mese + '-01', i.giornoStipendio <= 20 ? 1 : 0, i.giornoStipendio || 27));
}
// I numeri che l'app si aspetta su una busta. null se non ha ancora una busta da cui partire
function proposta(m, t, senza) {
  const ord = busteOrdinate().filter((b) => b.id !== senza), a = +m.slice(0, 4), prima = ord.filter((b) => b.mese < m || (t !== 'Mensile' && b.mese === m)), K = prima.some((b) => b.tipo === 'Mensile') ? contoAnno(annoB(prima.find((b) => b.tipo === 'Mensile')), prima) : null;
  if (!K || !(K.d.ult.lordo > 0)) return null;
  const { L, d, o, T } = K, N = o.N, l = previsione(K), u = d.ult, r = l.find((x) => x.key === m), altre = o.altre || 0, q = { c: N.c, marg: L.irpef ? N.marg : 0, norm: N.lordo, da: K.ult, L, interi: d.interi, altre, bon: o.bonM || 0 };
  if (t === 'Mensile') {
    const x = prevediMese(N, a, +m.slice(5), T, d.feste, d.aum), conA = !!L.add && +m.slice(5) >= L.add[0] && +m.slice(5) <= L.add[1], cg = r ? r.cg : 0;
    return { ...q, lordo: x.lordo, contr: x.contr, impo: x.impo, irpef: L.irpef ? r2(Math.max(0, x.irpef - cg)) : 0, addiz: conA ? u.addiz : 0, feste: x.f, ex: x.ex, cong: cg, s7: r ? r.s7 : 0 };
  }
  if (t === 'Altro') return null;
  const lordo = N.lordo, contr = r2(lordo * N.c);
  return { ...q, altre: 0, bon: 0, lordo, contr, impo: N.impo, irpef: L.irpef ? N.lorda : 0, addiz: 0, feste: [], ex: 0, cong: 0, s7: 0 };
}
// Apre la busta: nuova, da una già scritta oppure da uno stipendio appena registrato
function apriBusta(o = {}) {
  const ord = busteOrdinate(), u = ord.find((b) => b.tipo === 'Mensile'), dopo = u ? avanza(u.mese + '-01', 1).slice(0, 7) : avanza(oggi().slice(0, 7) + '-01', D.impostazioni.paga.chi === 'noipa' || D.impostazioni.giornoStipendio > 20 ? 0 : -1).slice(0, 7), m = o.m || dopo, t = o.t || 'Mensile';
  const p = o.id ? null : proposta(m, t), b = { ...BP0(), m, t, acc: accreditoPer(m, ord), ...o };
  b.f = o.f || (p ? 'chiede' : 'cambia');
  if (p && b.arrivati) { const att = calcolaBusta({ ...b, f: 'cambia' }, p).netto; b.v = { ...b.v, netto: eu(b.arrivati) }; b.mano = { ...b.mano, netto: true }; if (Math.abs(att - b.arrivati / 100) > 5) b.f = 'cambia'; else { b.v = V0(); b.mano = {}; } }
  set({ screen: 'busta', foglio: '', toast: '', bp: b });
}
function modificaBusta(b) {
  const v = (c) => (c ? eu(c) : ''), x = {}, co = [], piu = (k, c, unit) => { if (c) { co.push(k); x[k] = unit ? String(c).replace('.', ',') : eu(c); } }, resto = (b.vari || 0) - (b.arr || 0) - (b.pre || 0) - (b.festeC || 0);
  piu('stra', resto); piu('rid', b.rid); piu('fest', b.feste, true); piu('pre', b.pre); piu('s7', b.s7); piu('arr', b.arr); piu('ese', (b.esenti || 0) - (b.s7 || 0)); piu('bon', b.bonusM); piu('ass', b.menoG, true);
  apriBusta({ id: b.id, mov: b.movimento || '', m: b.mese, t: b.tipo, acc: b.accredito || '', f: 'cambia', sempre: !b.meno,  v: { netto: v(b.netto), lordo: v(b.lordo), fisse: v(b.fisse || b.lordo), acc: v(b.accessorie), contr: v(b.contributi), irpef: eu(b.irpef || 0), addiz: v(b.addizionali), impo: v(b.imponibile) }, mano: { netto: true, lordo: true, fisse: true, acc: true, contr: true, irpef: true, addiz: true, impo: true }, co, x, al: b.ridA || 15, tI: b.cat ? '' : v(b.imponibileAnno), tR: b.cat ? '' : eu(b.irpefAnno || 0), tB: b.cat ? '' : v(b.bonus), tMano: !b.cat });
}
// I numeri del modulo. Quelli scritti a mano restano; gli altri li calcolo dalla proposta e da quello che c'è di diverso
function calcolaBusta(b, p) {
  const L = lavoroDi(D.impostazioni.paga.chi), noi = D.impostazioni.paga.chi === 'noipa', e = (k) => cent(b.v[k] ?? '') / 100, q = (k) => (b.co.includes(k) ? Math.abs(cent(b.x[k] ?? '')) / 100 : 0), man = (k) => !!b.mano[k] || !p, 
    // senza una proposta il lordo di un mese normale si ricava dal totale: tolgo le voci in più, e feste e assenze valgono un ventiseiesimo l'una
    norm = p ? p.norm : Math.max(0, (e('lordo') ? e('lordo') - q('stra') - q('pre') - q('arr') - q('rid') : e('fisse')) / Math.max(0.1, 1 + (q('fest') - q('ass')) / 26));
  const giorno_ = norm / 26, festeN = b.co.includes('fest') ? q('fest') : p && !b.id ? p.feste.length : 0, festeE = r2(giorno_ * festeN), meno = r2(giorno_ * q('ass')), rid = q('rid'), solo = r2(q('stra') + q('pre') + q('arr') + festeE), c = p ? p.c : 0;
  const atteso = p ? r2(p.lordo - p.ex + solo + rid - meno) : 0;
  const acc = noi ? (man('acc') ? e('acc') : r2(q('stra') + q('pre') + rid)) : 0, fisse = noi ? (man('fisse') ? e('fisse') : r2(atteso - acc)) : 0, lordo = noi ? r2(fisse + acc) : man('lordo') ? e('lordo') : atteso;
  const contr = !L.contr ? 0 : man('contr') ? e('contr') : r2(lordo * c), cr = lordo > 0 ? contr / lordo : 0, impRid = r2(rid * (1 - cr)), ridT = r2(impRid * b.al / 100), scarto = p ? r2(p.impo - (p.lordo - p.contr)) : 0;
  const impo = b.mano.impo ? e('impo') : r2(lordo - contr - impRid + scarto), irpef = !L.irpef ? 0 : man('irpef') ? e('irpef') : r2(Math.max(0, p.irpef + (impo - p.impo) * p.marg)), addiz = !L.add ? 0 : man('addiz') ? e('addiz') : p.addiz;
  const s7 = q('s7'), ese = q('ese'), bon = b.co.includes('bon') ? q('bon') : p ? p.bon : 0, altre = p ? p.altre : 0, giusto = r2(lordo - contr - irpef - ridT - addiz - altre + bon + s7 + ese), netto = man('netto') ? e('netto') : p && p.interi ? Math.round(giusto) : giusto;
  return { lordo, fisse, acc, contr, impo, irpef, addiz, netto, rid, impRid, ridT, solo, meno, menoG: q('ass'), festeN, festeE, s7, ese, bon, altre, resta: r2(r2(lordo - contr - irpef - ridT - addiz + bon + s7 + ese) - netto), giusto, norm, cambio: p ? r2(lordo - atteso) : 0, cong: p && !b.mano.irpef ? p.cong : 0, cr };
}
function salvaBusta(b, p) {
  const x = calcolaBusta(b, p), no = (toast) => set({ toast, prima: null });
  if (!/^\d{4}-\d{2}$/.test(b.m || '')) return no('Scegli il mese della busta');
  if (!x.netto && !x.impo) return no('Scrivi almeno il netto e il lordo');
  if (!x.lordo && !x.impo) return no('Scrivi il lordo');
  if (x.contr > x.lordo && x.lordo) return no('I contributi non possono superare il lordo');
  if (x.irpef > Math.max(x.impo, x.lordo)) return no('L\'IRPEF non può superare il lordo');
  const nuova = bustaDa(b, p, x);
  const lista = conTotali(metti('bustePaga', nuova)), pagaN = { ...D.impostazioni.paga, scelto: true };
  cambia({ bustePaga: lista, impostazioni: { ...D.impostazioni, paga: pagaN } }, { bp: { ...b, id: nuova.id, f: 'fatto' }, toast: '' });
}
// La busta da salvare, dai numeri del modulo
function bustaDa(b, p, x) {
  const C = (n) => Math.round(n * 100), v = vivi(D.bustePaga).find((y) => y.id === b.id) || vivi(D.bustePaga).find((y) => y.mese === b.m && y.tipo === b.t), pg = D.impostazioni.paga, da = !pg.tutto && pg.dal > b.m.slice(0, 5) + '01-01' ? pg.dal : b.m.slice(0, 5) + '01-01', conT = b.tI.trim() !== '' && cent(b.tI) > 0;
  const solo = b.sempre || !p ? x.solo : r2(x.solo + Math.max(0, x.cambio)), meno = b.sempre || !p ? x.meno : r2(x.meno + Math.max(0, -x.cambio));
  const nuova = { ...(v || {}), id: v ? v.id : 'l-' + b.m + '-' + chiaveTesto(b.t), mese: b.m, tipo: b.t, accredito: dataValida(b.acc) ? b.acc : accreditoPer(b.m), lordo: C(x.lordo), contributi: C(x.contr), imponibile: C(x.impo), irpef: C(x.irpef), addizionali: C(x.addiz), netto: C(x.netto), vari: C(solo), meno: C(meno), menoG: x.menoG || 0, feste: x.festeN || 0, festeC: C(x.festeE), arr: b.co.includes('arr') ? Math.abs(cent(b.x.arr)) : 0, pre: b.co.includes('pre') ? Math.abs(cent(b.x.pre)) : 0, rid: C(x.rid), ridA: x.rid ? b.al : 0, ridT: C(x.ridT), s7: C(x.s7), esenti: C(x.s7 + x.ese), bonusM: C(x.bon), cong: C(x.cong), fisse: C(x.fisse), accessorie: C(x.acc), movimento: b.mov || (v ? v.movimento : ''), giorni: Math.max(1, Math.min(365, giorni(da, aggiungi(avanza(b.m + '-01', 1), -1)) + 1 - (pg.tutto ? 0 : pg.nonPag || 0))), ferie: v ? v.ferie : 0, permessi: v ? v.permessi : 0, tfr: v ? v.tfr : 0, premio: v ? v.premio : 0, imponibileAnno: 0, irpefAnno: 0, bonus: 0, cat: !conT };
  if (conT) Object.assign(nuova, { imponibileAnno: cent(b.tI), irpefAnno: cent(b.tR), bonus: cent(b.tB) || C(x.bon) });
  return nuova;
}

// ---------- viste ----------
function vistaPaga({ i }) {
  const vuote = { sti: {}, pg: {}, bu: {}, cg: {}, z7: {}, tf: {}, fe: {}, la: {}, dv: {} };
  if (!['tasse', 's730', 'paga', 'busta', 'cong', 'tfr', 'ferie', 'lavoro', 'dove', 'ridotta'].includes(U.screen)) return vuote;
  const p = i.paga, L = lavoroDi(p.chi), G_ = 'var(--ver)', R_ = 'var(--ros)', I_ = 'inherit', soldi = (x) => (x < 0 ? MENO : PIU) + euro(Math.abs(x)) + NBSP + '€', nudo = (x) => euro(x) + NBSP + '€', tondi = (x) => (x < 0 ? MENO : '') + euro(Math.abs(Math.round(x))).replace(',00', '') + NBSP + '€', piuMeno = (x) => (x < 0 ? '−' : '+') + euro(Math.abs(Math.round(x))).replace(',00', ''), righe = (l) => l.map(([n, v]) => ({ n, v: typeof v === 'number' ? soldi(v) : v }));
  const pro = (o, ui) => imposta({ paga: { ...D.impostazioni.paga, ...o } }, ui), ord = busteOrdinate(), anni = [...new Set(ord.filter((b) => b.tipo === 'Mensile').map(annoB))].sort((a, b) => b - a), ultA = anni[0] || +oggi().slice(0, 4), scr = U.screen;
  const K = anni.length ? contoAnno(ultA, ord) : null, l = K ? previsione(K) : [], nomeM = nomeMeseK;
  const vuoto = !K, completa = !!K && l.length > 0, senza = i.come730 === 'senza';
  // il conguaglio dell'anno chiuso conta finché non è arrivato (pubblico e pensioni: a febbraio)
  const Kc = K && L.cong === 2 && anni.includes(ultA - 1) && +K.ult.mese.slice(5) < 2 ? contoAnno(ultA - 1, ord) : K, o = Kc ? Kc.o : null, inPari = o && Math.abs(o.cong) < 1, fatta = o && L.cong === 12 && Kc.ult.mese.slice(5) === '12';
  const tfrS = contoTfr(ord), nuovoM = K ? avanza(K.ult.mese + '-01', 1).slice(0, 7) : '', nuova = () => apriBusta();

  // Stipendio: presente e previsione
  const sti = { vuoto, completa, manca: !!K && !l.length, lavoro: L.n, tab: [segno('Presente', U.stV !== 'poi', () => set({ stV: 'ora' })), segno('Previsione', U.stV === 'poi', () => set({ stV: 'poi' }))], ora: U.stV !== 'poi' && !!K, poi: U.stV === 'poi' && !!K, strano: !!L.strano, nuova, nuovaN: K ? 'Aggiungi la busta di ' + nomeM(nuovoM) : 'Aggiungi la prima busta', completaU: K ? () => modificaBusta(K.ult) : null };
  // 730 da mostrare: finché si può presentare (30 settembre) è quello dell'anno prima
  const oggiA = +oggi().slice(0, 4), a7 = U.anno730 || (oggi().slice(5) <= '09-30' && (anni.includes(oggiA - 1) || (D.impostazioni.d730 || {})[oggiA - 1]) ? oggiA - 1 : anni.length && !anni.includes(oggiA) ? ultA : oggiA), K7 = anni.includes(a7) ? (a7 === ultA ? K : contoAnno(a7, ord)) : null, t7 = K7 ? K7.o.tot730 : 0, z = dati730(a7), ferieB = ord.find((b) => b.ferie || b.permessi);
  const quanto = (n, u) => numeroCorto(n) + ' ' + (u === 'g' ? (n === 1 ? 'giorno' : 'giorni') : n === 1 ? 'ora' : 'ore');
  sti.tasti = [tasto('Nuova busta', K ? grande(nomeM(nuovoM)) : 'La prima', 'piu', nuova), tasto('Tutte le buste', ord.length ? String(ord.length) : 'Nessuna', 'stip', vaiDa('paga')), tasto('Rimborso del 730', K7 ? tondi(t7) : 'Le tue spese', 'file', vaiDa('s730')), tasto('Tasse a fine anno', o && L.irpef ? (inPari ? 'In pari' : tondi(o.cong)) : L.irpef ? 'Il conguaglio' : 'Con il 730', 'data', vaiDa(L.irpef ? 'cong' : 's730')),
    ...(L.tfr && p.tfr !== 'no' ? [tasto('TFR', tfrS.tot ? tondi(tfrS.tot / 100) : 'Facoltativo', 'risp', vaiDa('tfr'))] : []), ...(L.ferie ? [tasto('Ferie e permessi', ferieB ? [ferieB.ferie ? quanto(ferieB.ferie, ferieB.ferieU) : '', ferieB.permessi && !ferieB.ferie ? quanto(ferieB.permessi, ferieB.permU) : ''].filter(Boolean).join('') : 'Facoltativo', 'svago', vaiDa('ferie'))] : []), tasto('Il tuo lavoro', L.n, L.ic, vaiDa('lavoro')), tasto('Dove leggo i numeri', 'Il cedolino spiegato', 'cerca', vaiDa('dove'))];
  if (K && scr === 'tasse') Object.assign(sti, vistaPresente(), l.length ? vistaPrevisione() : {});

  const avvBuchi = (K_) => (K_ && K_.buchi.length ? { ci: true, t: K_.buchi.length === 1 ? 'Manca una busta: ' + K_.buchi[0].n : 'Mancano ' + K_.buchi.length + ' buste: ' + elencoDi(K_.buchi.map((x) => x.n)), d: 'Senza, il conto delle tasse del ' + K_.anno + ' è sbagliato. In alternativa apri la busta di ' + nomeM(K_.ult.mese) + ' e copia i totali da gennaio.', add: () => apriBusta({ m: K_.buchi[0].m, t: K_.buchi[0].t }), addN: 'Aggiungi: ' + K_.buchi[0].n, tot: () => modificaBusta(K_.ult) } : { ci: false });
  sti.bk = avvBuchi(K);
  function vistaPresente() {
    const annoG = anni.includes(U.annoP) ? U.annoP : ultA, men = ord.filter((b) => b.tipo === 'Mensile' && +b.mese.slice(0, 4) === annoG && b.netto).reverse(), u = K.ult, puro = (b) => (b.netto - (b.esenti || 0) - (b.cong || 0)) / 100, ordN = men.map(puro).sort((a, b) => a - b), norm = ordN.length ? ordN[Math.floor((ordN.length - 1) / 2)] : 0, rif = men.find((b) => puro(b) === norm);
    const s = men.find((b) => b.id === U.stS) || men[men.length - 1], mx = Math.max(40, ...men.map((b) => Math.abs(puro(b) - norm))), alt = (d) => Math.max(3, Math.round(Math.abs(d) / mx * (d < 0 ? 58 : 108)));
    const giu = men.some((b) => puro(b) - norm < -3);
    const barre = men.map((b) => { const d = puro(b) - norm, on = s && b.id === s.id; return { $id: b.id, i: nomeM(b.mese)[0].toUpperCase(), et: grande(nomeM(b.mese)) + ': ' + tondi(b.netto / 100), on, su: d >= 0 ? alt(d) : 0, giu: d < 0 ? alt(d) : 0, c: on ? 'var(--blu)' : 'var(--lig)', cg: on ? 'var(--ogg)' : 'var(--lig)', w: on ? 750 : 500, fg: on ? 'var(--ink)' : 'var(--mute)', v: Math.abs(d) >= mx * 0.3 || on ? piuMeno(d) : '', r: b.esenti ? '730' : '', pick: () => set({ stS: b.id }) }; });
    // perché un mese è diverso: la somma delle righe fa sempre la differenza
    const perche = (b) => {
      const e = (k, y = b) => (y[k] || 0) / 100, c = b.lordo ? b.contributi / b.lordo : 0, mg = L.irpef ? aliquotaDi(e('imponibile') * 12, K.T) : 0, nettoDi = (x) => r2(x * (1 - c) * (1 - mg)), d = r2(puro(b) - norm), l_ = [];
      if (!rif || rif.id === b.id) return [{ n: 'È il tuo mese normale', v: '' }, ...(b.esenti ? [{ n: 'Rimborso senza tasse, anche il 730', v: soldi(e('esenti')) }] : [])];
      const extra = nettoDi(e('vari') - e('festeC')), fst = nettoDi(e('festeC')), ass = -nettoDi(e('meno')), rid = r2(e('rid') * (1 - c) - e('ridT')), base_ = nettoDi((e('lordo') - e('vari') - e('rid') + e('meno')) - (e('lordo', rif) - e('vari', rif) - e('rid', rif) + e('meno', rif))), add = r2(e('addizionali', rif) - e('addizionali'));
      if (Math.abs(extra) >= 5) l_.push(['Straordinari, feste e altro in più', extra]); if (Math.abs(fst) >= 5) l_.push([b.feste === 1 ? 'Una festa di domenica' : 'Feste di domenica: ' + b.feste, fst]);
      if (Math.abs(rid) >= 5) l_.push(['Soldi a tassa ridotta', rid]); if (Math.abs(ass) >= 5) l_.push(['Giorni di assenza', ass]); if (Math.abs(base_) >= 5) l_.push([base_ > 0 ? 'Stipendio base più alto' : 'Stipendio base più basso', base_]); if (Math.abs(add) >= 5) l_.push([add > 0 ? 'Regione e Comune più bassi' : 'Regione e Comune più alti', add]);
      const resto = r2(d - l_.reduce((t, x) => t + x[1], 0)); if (Math.abs(resto) >= 5) l_.push([resto > 0 ? 'Meno tasse del solito' : 'Più tasse del solito', resto]);
      const esito = righe(l_.map(([n, v]) => [n, v]));
      if (!esito.length) esito.push({ n: 'Un mese normale', v: '' });
      if (b.cong) esito.push({ n: 'Tasse a fine anno', v: soldi(e('cong')) }); if (b.esenti) esito.push({ n: 'Rimborso senza tasse, anche il 730', v: soldi(e('esenti')) });
      return esito;
    };
    const e = (k) => (s[k] || 0) / 100, lordo = e('lordo'), altre = s && lordo ? r2(lordo + e('esenti') + e('bonusM') - e('contributi') - e('irpef') - e('ridT') - e('addizionali') - e('netto')) : 0, tasca = s ? r2(e('netto') - e('esenti') - e('bonusM')) : 0;
    const pezzi = !s || !lordo ? [] : [['In tasca', tasca, 'var(--blu)'], ['Contributi per la pensione', e('contributi'), 'var(--ink)'], ['Tasse, cioè IRPEF', r2(e('irpef') + e('ridT')), 'var(--ogg)'], ['Regione e Comune', e('addizionali'), 'var(--lig)'], ['Altre trattenute', altre >= 1 ? altre : 0, 'var(--mute)']].filter((x) => x[1] > 0).map(([n, q, c]) => ({ n, v: nudo(q), c, f: (q / lordo * 100).toFixed(1) }));
    const dd = r2(puro(u) - norm);
    return { ult: 'Ultimo stipendio, ' + nomeM(u.mese) + (u.mese.slice(0, 4) === oggi().slice(0, 4) ? '' : ' ' + u.mese.slice(0, 4)), num: u.netto ? eu(u.netto).replace(',00', '') : '—', frase: !u.netto ? 'Manca il netto: aprila e completala.' : men.length < 3 || +u.mese.slice(0, 4) !== annoG ? (u.esenti ? 'Dentro ci sono ' + nudo(u.esenti / 100) + ' di rimborsi senza tasse.' : 'Con tre buste ti dico qual è il tuo mese normale.') : (Math.abs(dd) < 5 ? 'È il tuo mese normale.' : 'È ' + tondi(Math.abs(dd)) + (dd > 0 ? ' sopra' : ' sotto') + ' il tuo mese normale, che è ' + tondi(norm) + '.') + (u.esenti ? ' In più ci sono ' + nudo(u.esenti / 100) + ' di rimborsi.' : ''),
      anno: annoG, anniG: anni.length > 1 ? anni.slice(0, 4).map((a) => ({ n: String(a), ...chip(a === annoG), pick: () => set({ annoP: a, stS: '' }) })) : [], conAnni: anni.length > 1, conG: men.length > 1, barre, hg: giu ? 64 : 8, norm: tondi(norm), nome: s ? grande(nomeM(s.mese)) : '', netto: s ? eu(s.netto).replace(',00', '') + NBSP + '€' : '', perche: s ? perche(s) : [], apriS: s ? () => modificaBusta(s) : null, pezzi, conPezzi: pezzi.length > 0, lordo: nudo(lordo), nomeP: s ? nomeM(s.mese) : '' };
  }
  function vistaPrevisione() {
    const v0 = l[0], sc = scartoPrevisione([...ord].reverse().filter((b) => b.tipo === 'Mensile').map(inEuro), K.T, L, K.d.feste, K.d.interi), giusto = sc ? Math.max(1, Math.round(sc.mezzo)) : 0, acc = (r) => accreditoPer(r.key, ord), perche = (r) => (r.cause.length ? r.cause.map(([n, v]) => n + ': ' + soldi(Math.round(v)).replace(',00', '')).join('. ') + '.' : 'Un mese normale.');
    const carta = (r) => ({ $id: r.key, m: grande(nomeM(r.key)) + (r.a === oggiA ? '' : ' ' + r.a), n: tondi(r.netto), d: perche(r), q: 'Arriva verso il ' + giornoMese(acc(r)), ex: r.extra.map((x) => x[0] + ', a parte: ' + tondi(x[1])).join('. '), conEx: r.extra.length > 0 });
    const dopo = l.slice(3, 12), largo_ = Math.max(30, giusto * 3), min_ = Math.min(...dopo.map((r) => r.puro)) - largo_, max_ = Math.max(...dopo.map((r) => r.puro)) + largo_, passo = [20, 50, 100, 200, 500, 1000].find((x) => (max_ - min_) / x <= 4) || 2000, g0 = Math.floor(min_ / passo) * passo, g1 = Math.ceil(max_ / passo) * passo, y = (q) => (q - g0) / Math.max(1, g1 - g0) * 150;
    const eventi = []; for (const r of l) { r.cause.forEach(([n, q]) => { if (/domenica|730|fine anno|Aumento/.test(n)) eventi.push(rigaV(n, grande(nomeM(r.key)) + ' ' + r.a, /730/.test(n) ? 'file' : 'data', /730/.test(n) ? vaiDa('s730') : /fine anno/.test(n) ? vaiDa('cong') : null, soldi(Math.round(q)).replace(',00', ''))); }); r.extra.forEach((x) => eventi.push({ ...rigaV(x[0], grande(nomeM(r.key)) + ' ' + r.a + ', a parte', 'stip', null, PIU + tondi(x[1])), $id: x[0] + r.key })); }
    const pr = i.premio, setP = (x) => imposta({ premio: { ...D.impostazioni.premio, ...x } }), au = p.aum || {}, setA = (x) => pro({ aum: { ...(D.impostazioni.paga.aum || {}), ...x } });
    return { pross: 'Prossimo stipendio, ' + nomeM(v0.key), numP: euro(v0.netto).replace(',00', ''), fraseP: 'Arriva verso il ' + giornoMese(acc(v0)) + '.' + (sc ? ' Può cambiare di circa ' + tondi(giusto) + ' in più o in meno.' : ' Con quattro buste di fila ti dico anche di quanto posso sbagliare.'), tre: l.slice(0, 3).map(carta), notaT: sc ? 'Ho rifatto il conto sui tuoi ' + sc.quanti + ' mesi passati: di solito sbaglio di ' + tondi(giusto) + '.' : 'Ripeto l\'ultima busta, con i giorni e le feste di ogni mese.',
      conDopo: dopo.length > 1, dopoN: dopo.length ? 'Da ' + nomeM(dopo[0].key) + ' a ' + nomeM(dopo[dopo.length - 1].key) + ' ' + dopo[dopo.length - 1].a + '. Senza 730 e tasse a fine anno.' : '', fasce: dopo.map((r) => ({ $id: r.key, i: nomeM(r.key)[0].toUpperCase(), b: y(r.puro - largo_).toFixed(0), h: Math.max(8, y(r.puro + largo_) - y(r.puro - largo_)).toFixed(0), t: (y(r.puro) - 2).toFixed(0), et: grande(nomeM(r.key)) + ': circa ' + tondi(r.puro) })), linee: Array.from({ length: Math.round((g1 - g0) / passo) + 1 }, (_, n) => ({ $id: 'l' + n, v: tondi(g0 + n * passo), b: y(g0 + n * passo).toFixed(0) })), dice: 'Previsione: ' + dopo.map((r) => nomeM(r.key) + ' ' + tondi(r.puro)).join(', '),
      eventi, conEventi: eventi.length > 0, tuttiM: { ...zona('np'), voci: l.flatMap((r) => [voce('np', grande(nomeM(r.key)) + ' ' + r.a, nudo(r.netto), I_, righe(r.v), r.cause.map((x) => x[0]).join(', ')), ...r.extra.map((x) => voce('np', x[0] + ', ' + nomeM(r.key), nudo(x[1]), I_, righe(x[2])))]) },
      regole: K.anno + 1 > regoleIrpef(K.anno + 1) ? 'Per il ' + (K.anno + 1) + ' uso le regole IRPEF del ' + regoleIrpef(K.anno + 1) + ': quando la legge nuova è ufficiale aggiorno l\'app.' : '',
      premio: [vivo('Premio in arrivo, lordo', 'pr-l', pr.lordo ? eu(pr.lordo) : '', '€', (x) => setP({ lordo: Math.max(0, cent(x)) }), { ph: '0,00' }), vivo('In quale mese', 'pr-m', pr.m, '', (x) => setP({ m: x }), { t: 'month' })], conTassa: pr.lordo > 0, tassa: [['n', 'Come lo stipendio'], ...L.rid.map((k) => [k, k + '%'])].map(([k, n]) => ({ n, ...chip(pr.tassa === k), pick: () => setP({ tassa: k }) })), usatiOn: pr.tassa === 15, usati: [vivo('Già tassati al 15% in quell\'anno', 'pr-u', pr.usati ? eu(pr.usati) : '', '€', (x) => setP({ usati: Math.max(0, cent(x)) }), { ph: '0,00' })],
      aum: [vivo('Nuovo lordo al mese', 'au-l', au.lordo ? eu(au.lordo) : '', '€', (x) => setA({ lordo: Math.max(0, cent(x)) }), { ph: 'nessuno' }), vivo('Da quale mese', 'au-m', au.m || '', '', (x) => setA({ m: x }), { t: 'month' })] };
  }

  // tutte le buste
  const pg = { vuoto: !ord.length, nuova, gruppi: [...new Set(ord.map((b) => b.mese.slice(0, 4)))].map((a) => ({ $id: a, a, v: ord.filter((b) => b.mese.slice(0, 4) === a).map((b) => ({ $id: b.id, n: nomeBusta(b), d: 'Arrivata il ' + giornoMese(b.accredito) + (b.lordo ? ' · lordo ' + eu(b.lordo) + ' €' : ' · da completare'), i: b.netto ? eu(b.netto) + ' €' : 'Completa', apri: () => modificaBusta(b), via: () => { const t = togli('bustePaga', b.id); cambia({ bustePaga: conTotali(t) }, { toast: 'Busta eliminata' }); } })) })) };

  // tasse a fine anno, cioè il conguaglio
  let cg = { ...zona('cg'), on: true, vuoto: !o, nuova, num: '0,00', verso: 'Aggiungi una busta paga: ti dico se a fine anno paghi o ricevi.', voci: [], fine: 'Tasse a fine anno', tot: nudo(0), nota: '' };
  if (o) {
    const manca = [o.n ? (o.n === 1 ? '1 busta' : o.n + ' buste') : '', o.x13 ? 'la tredicesima' : '', o.x14 ? 'la quattordicesima' : ''].filter(Boolean).join(' e '), totI = Kc.d.tot.irpef;
    cg = { ...zona('cg'), on: true, vuoto: false, anno: Kc.anno, num: euro(Math.abs(o.cong)), verso: fatta ? 'L\'anno è completo: di solito la busta di dicembre contiene già il conguaglio.' : inPari ? 'Sei in pari: niente da pagare e niente da ricevere.' : (o.cong > 0 ? 'Ti tornano' : 'Li paghi') + ' nella busta di ' + nomeM(o.congM) + ' ' + o.congM.slice(0, 4) + '.', riga: manca ? 'Conto anche quello che manca nell\'anno: ' + manca + '.' : '', bk: avvBuchi(Kc), tit: inPari ? 'Tasse a fine anno' : o.cong > 0 ? 'A tuo favore' : 'Da pagare',
      voci: [voce('cg', 'IRPEF già trattenuta', soldi(totI), G_), ...(o.mesi || o.extra ? [voce('cg', 'IRPEF dei mesi che mancano', soldi(r2(o.mesi + o.extra)), G_, righe([...o.mancano.map((x) => [grande(MESI[x.m - 1]), L.irpef ? x.irpef : 0]), ...(o.extra ? [['Tredicesima e altre, senza sconti', o.extra]] : [])]))] : []),
        voce('cg', 'IRPEF dovuta sull\'anno', soldi(-o.dovuta), R_, righe([['Sul reddito di ' + nudo(o.R), -o.lorda], [L.det === 'pens' ? 'Detrazione per la pensione, ' + o.g + ' giorni' : 'Detrazione da lavoro, ' + o.g + ' giorni', o.detL], ...(o.detU ? [['Ulteriore detrazione', o.detU]] : []), ...(o.fam ? [['Familiari a carico', o.fam]] : []), ...(o.persa ? [['Detrazioni oltre l\'imposta: non contano', -o.persa]] : [])])),
        ...(o.bSp || o.bAv ? [voce('cg', 'Bonus che ti spettano', soldi(o.bSp), G_), voce('cg', 'Bonus avuti, contando i mesi che mancano', soldi(-o.bAv), R_)] : [])],
      fine: 'Tasse a fine anno', tot: soldi(o.cong), nota: 'Solo IRPEF e bonus. Regione e Comune si pagano l\'anno dopo. Il conto ufficiale lo fa chi ti paga.' + (p.chi === 'noipa' && o.cong < -1 ? ' NoiPA prende il debito a febbraio, finché lo stipendio basta. I bonus da restituire possono andare a rate.' : ''), vecchie: regoleIrpef(Kc.anno) !== Kc.anno ? 'Le regole IRPEF del ' + Kc.anno + ' non sono ancora nell\'app: uso quelle del ' + regoleIrpef(Kc.anno) + '.' : '' };
  }

  // 730
  const w = K7 ? K7.o.w : null, chiave7 = (k) => '7-' + a7 + '-' + k, c7 = (n, k, x = {}) => vivo(n, chiave7(k), z[k] ? senzaZeri(z[k]) : '', '€', (t) => scrivi730(a7, { [k]: Math.max(0, cent(t)) }), { ph: '0', ...x }), torna = (q) => (K7 ? (q > 0 ? tondi(q) + ' ti tornano' : 'Ora non torna niente') : 'Serve una busta per il conto');
  const secT = vivi(D.movimenti).filter((m) => m.tipo === 'entrata' && m.genere === 'sec' && m.dich === 'si' && +m.data.slice(0, 4) === a7).reduce((t, m) => t + m.centesimi, 0);
  const sp = (k, n, d, ic, q, campi, nota, extra = {}) => { const ha = campi.some((x) => x.v && x.v !== '0'); return { $id: k, n, d, ic: IC[ic], q: q > 0.005 ? '+' + NBSP + nudo(q) : '', campi, nota, ...extra, on: ha || !!U.v7[k] || !!extra.sempre, apri: () => set({ v7: { ...U.v7, [k]: !U.v7[k] } }), chiusa: !(ha || U.v7[k]) }; };
  const med0 = w && z.mediche ? (w.base > 0 ? '19% della parte sopra 129,11 €: ' + nudo(w.base) + '.' : 'Sotto 129,11 € l\'anno non torna niente: mancano ' + nudo(r2(129.11 - w.netta)) + '.') : 'Farmacia, visite, dentista, occhiali. Conta la parte sopra 129,11 €.';
  const spese7 = scr !== 's730' ? [] : [
    sp('mediche', 'Spese mediche', med0, 'salute', w ? w.med : 0, [c7('Pagate nel ' + a7, 'mediche'), c7('Rimborsate da un fondo', 'rimb')], 'Servono carta o bonifico, tranne che per farmaci e strutture pubbliche.'),
    sp('casa', 'Lavori in casa', 'Ristrutturazione: torna una parte in 10 anni.', 'casa', w ? w.casa : 0, [c7('Spesa totale', 'casa')], 'Pagati con bonifico per ristrutturazioni. Tetto di 96.000 € per casa.', { scelte: [[50, 'Prima casa, 50%'], [36, 'Altra casa, 36%']].map(([k, n]) => ({ n, ...chip(z.casaP === k), pick: () => scrivi730(a7, { casaP: k }) })), conS: true }),
    sp('pens', 'Fondo pensione', 'Quello che versi tu si toglie dal reddito.', 'graf', w ? w.pens : 0, [c7('Versati da te', 'pens')], 'Fino a 5.300 € l\'anno. Non contare il TFR e quello che è già dedotto in busta.'),
    sp('mutuo', 'Interessi del mutuo', 'Solo per comprare la prima casa.', 'banca', w ? w.mutuo : 0, [c7('Interessi pagati', 'mutuo')], 'Torna il 19%, fino a 4.000 € di interessi.'),
    sp('affitto', 'Affitto', 'Se abiti in affitto con contratto registrato.', 'domest', w ? w.affitto : 0, [], K7 ? 'Conta il reddito dell\'anno: ' + nudo(K7.o.R) + '. Sopra 30.987 € non torna niente.' : '', { conS: true, sempre: !!z.affitto, scelte: [['', 'No'], ['libero', 'Contratto libero, 4+4'], ['conc', 'Contratto concordato, 3+2'], ['giovani', 'Ho 20-30 anni, reddito basso']].map(([k, n]) => ({ n, ...chip((z.affitto || '') === k), pick: () => scrivi730(a7, { affitto: k }) })) }),
    sp('scuola', 'Scuola e università', 'Mensa, tasse, iscrizioni. Anche dei figli.', 'scuola', w ? w.scuola : 0, [c7('Pagate nel ' + a7, 'scuola')], 'Torna il 19%. Per la scuola conta fino a 1.000 € per figlio: scrivi al massimo quella cifra.'),
    sp('altre', 'Altre spese al 19%', 'Sport dei figli, assicurazione sulla vita, veterinario, abbonamento ai mezzi.', 'etic', w ? w.altre : 0, [c7('Somma delle altre spese', 'altre')], 'Tetti: sport 210 € per figlio, vita 530 €, mezzi 250 €, veterinario sopra 129,11 € e fino a 550 €.'),
    sp('detr', 'Altre detrazioni o deduzioni', 'Voci che conosci già dal 730 dell\'anno scorso.', 'file', w ? r2(w.detr + w.ded) : 0, [c7('Detrazioni, quanto ti spetta', 'detrazioni'), c7('Deduzioni, quanto hai speso', 'deduzioni')], 'Detrazione: si toglie dalle tasse. Deduzione: si toglie dal reddito.')
  ];
  const da129 = w && w.sconti < 0.005, ricev = ricevuti730(), z7 = { ...zona('z7'), bk: avvBuchi(K7), anni: [oggiA - 1, oggiA].filter((a) => a === oggiA || anni.includes(a) || a === a7).map((a) => ({ n: 'Spese del ' + a, ...chip(a === a7), pick: () => { U.bozze = {}; set({ anno730: a }); } })), sub: 'Dichiarazione del ' + (a7 + 1) + ', sulle spese del ' + a7, vuoto: !K7, pieno: !!K7, nuova, tit: t7 < -0.005 ? 'Da pagare, circa' : 'Ti tornano, circa', num: euro(Math.abs(t7)),
    riga: !K7 ? '' : Math.abs(t7) < 0.01 ? (da129 ? 'Scrivi le tue spese qui sotto: il conto si aggiorna mentre scrivi.' : 'Le tue spese per ora non fanno tornare niente.') : senza ? (t7 > 0 ? 'Arrivano sul conto dall\'Agenzia delle Entrate, di solito entro la fine dell\'anno. Non sono nella busta paga.' : 'Li paghi tu, di solito entro il 30 giugno.') : (t7 > 0 ? 'Arrivano' : 'Li tolgono') + ' nella busta di ' + MESI[(i.mese730 || 7) - 1] + ' ' + (a7 + 1) + '. Li ho già messi nella previsione.',
    spese: spese7, voci: !K7 ? [] : [...[['Spese mediche', w.med], ['Lavori in casa', w.casa], ['Fondo pensione', w.pens], ['Interessi del mutuo', w.mutuo], ['Affitto', w.affitto], ['Scuola e università', w.scuola], ['Altre spese al 19%', w.altre], ['Altre detrazioni', w.detr], ['Altre deduzioni', w.ded]].filter((x) => x[1] > 0).map(([n, q]) => voce('z7', n, soldi(q), G_)), ...(K7.o.taglio ? [voce('z7', 'Oltre le tasse dell\'anno: non torna', soldi(-K7.o.taglio), R_)] : []), ...(K7.o.peso ? [voce('z7', 'Tasse sugli altri redditi', soldi(-K7.o.peso), R_)] : []), ...(K7.o.altriT ? [voce('z7', 'IRPEF già trattenuta su quelli', soldi(K7.o.altriT), G_)] : []), ...(K7.o.daPagare ? [voce('z7', 'IRPEF dell\'anno, mai trattenuta', soldi(K7.o.daPagare), K7.o.daPagare < 0 ? R_ : G_)] : [])], fine: t7 < -0.005 ? 'Da pagare' : 'Ti tornano', tot: soldi(t7), massimo: K7 ? 'Al massimo recuperi le tasse dell\'anno: ' + nudo(K7.o.dov2) + '.' : '',
    altri: siNo(!!z.altriOn, (k) => scrivi730(a7, { altriOn: k })), altriOn: !!z.altriOn, altriC: [c7('Quanto', 'altri'), c7('IRPEF già trattenuta', 'altriT')], sec: secT > 0, secT: eu(secT), usaSec: () => { U.bozze = {}; scrivi730(a7, { altri: secT }, { toast: 'Cifra copiata' }); },
    come: [opzione('Nella busta paga', 'Lo presenti con il datore di lavoro o l\'ente', 'stip', !senza, () => imposta({ come730: 'dat' })), opzione('Sul conto', 'Senza datore di lavoro: paga l\'Agenzia delle Entrate', 'banca', senza, () => imposta({ come730: 'senza' }))], conMese: !senza, mese: [[7, 'Luglio'], [8, 'Agosto'], [9, 'Settembre'], [10, 'Ottobre'], [11, 'Novembre'], [12, 'Dicembre']].map(([k, n]) => ({ n, ...chip(i.mese730 === k), pick: () => imposta({ mese730: k }) })), scade: 'Si presenta entro il 30 settembre ' + (a7 + 1) + '.',
    ricev: ricev.map((x) => ({ $id: x.a + x.d, n: x.certo ? '730 del ' + x.a : 'Rimborso senza tasse del ' + x.a, d: x.d + (x.certo ? '' : '. Se era il 730, apri la busta e segnalo'), v: eu(x.c) + ' €', ic: IC.ok, c: I_, ferma: true })), niente: !ricev.length };

  // TFR
  const setT = (k) => pro({ tfr: k }), uB = ord[0], tfMen = ord.find((b) => b.tipo === 'Mensile'), campoB = (n, id, k, u = '€') => vivo(n, 'b-' + k + '-' + id, uB && uB[k] ? eu(uB[k]) : '', u, (t) => cambia({ bustePaga: metti('bustePaga', { ...D.bustePaga.find((b) => b.id === id), [k]: Math.max(0, cent(t)) }) }, {}, false), { ph: '0,00' });
  const tf = { modo: tfrS.modo, ha: ord.length > 0 && tfrS.modo !== 'no', tot: eu(tfrS.tot), num: tfrS.tot ? eu(tfrS.tot) : '', nuova, vuoto: !ord.length, scelte: [opzione('Solo la quota del mese', 'Le somme le faccio io', 'data', tfrS.modo === 'mese', () => setT('mese')), opzione('Il totale maturato', 'Lo copi com\'è', 'risp', tfrS.modo === 'tot', () => setT('tot')), opzione('Non c\'è scritto niente', tfMen && tfMen.lordo ? 'Lo calcolo dal lordo: circa ' + tondi((tfMen.lordo / 13.5 - tfMen.lordo * 0.005) / 100) + ' al mese' : 'Lo calcolo dal lordo', 'aiuto', tfrS.modo === 'calc', () => setT('calc')), opzione('Va in un fondo pensione', 'Conto quanto ci hai versato', 'graf', tfrS.modo === 'fondo', () => setT('fondo')), opzione('Non mi interessa', 'Non te lo chiedo più', 'x', tfrS.modo === 'no', () => setT('no'))],
    campi: !uB || !['mese', 'tot'].includes(tfrS.modo) ? [] : [tfrS.modo === 'mese' ? campoB('Quota TFR, ' + nomeBusta(uB).toLowerCase(), uB.id, 'tfrM') : campoB('Totale maturato, ' + nomeBusta(uB).toLowerCase(), uB.id, 'tfr')], conP: ord.length > 0 && !tfrS.da && tfrS.modo && tfrS.modo !== 'no', prima: [vivo('Totale prima di queste buste, se lo sai', 't0', p.tfr0 ? eu(p.tfr0) : '', '€', (t) => pro({ tfr0: Math.max(0, cent(t)), tfr0a: ord.length ? +ord[ord.length - 1].mese.slice(0, 4) - 1 : 0 }), { ph: '0,00' })],
    conto: [...(tfrS.parte ? [riga_(tfrS.da ? 'Totale scritto nella busta di ' + nomeM(tfrS.da.mese) + ' ' + tfrS.da.mese.slice(0, 4) : 'Prima di queste buste', tfrS.parte)] : []), ...(tfrS.quante ? [riga_(tfrS.quante === 1 ? 'Quota di una busta' : 'Quote di ' + tfrS.quante + ' buste', tfrS.quote, '+')] : [])].map((x) => ({ ...x, c: I_ })), annoT: tfrS.anno ? 'Nel ' + tfrS.a + ' ne hai maturati circa ' + eu(tfrS.anno) + ' €.' : '', fondo: tfrS.modo === 'fondo' };

  // ferie e permessi
  const fe = { ha: !!uB, vuoto: !uB, nuova };
  if (uB) {
    const oreG = p.oreG || 8, setB = (x) => cambia({ bustePaga: metti('bustePaga', { ...D.bustePaga.find((b) => b.id === uB.id), ...x }) }, {}, false), uni = (k, v) => [['g', 'Giorni'], ['o', 'Ore']].map(([q, n]) => segno(n, v === q, () => setB({ [k]: q }))), fU = uB.ferieU || (uB.ferie ? 'o' : 'g'), pU = uB.permU || 'o', altro = (n, u) => (!n ? '' : u === 'g' ? 'Cioè ' + numeroCorto(n * oreG) + ' ore.' : 'Cioè ' + numeroCorto(n / oreG) + ' giorni.'), nb = nomeBusta(uB).toLowerCase(), pre = ord.find((b) => b.id !== uB.id && (b.ferie || b.permessi));
    Object.assign(fe, { di: 'Sul cedolino di ' + nb, num: uB.ferie ? quanto(uB.ferie, fU) : pre && pre.ferie ? quanto(pre.ferie, pre.ferieU) : '—', num2: uB.permessi ? quanto(uB.permessi, pU) : pre && pre.permessi ? quanto(pre.permessi, pre.permU) : '—', vecchi: !(uB.ferie || uB.permessi) && pre ? 'Sono quelli di ' + nomeBusta(pre).toLowerCase() + '.' : '',
      righe: [{ $id: 'f', n: 'Ferie che ti restano', campi: [vivo('Quante', 'fe-' + uB.id, uB.ferie ? numeroCorto(uB.ferie) : '', fU === 'g' ? 'giorni' : 'ore', (t) => setB({ ferie: leggiImporto(t), ferieU: fU }), { ph: '0' })], un: uni('ferieU', fU), d: altro(uB.ferie, fU) }, { $id: 'p', n: 'Permessi che ti restano', campi: [vivo('Quanti', 'pe-' + uB.id, uB.permessi ? numeroCorto(uB.permessi) : '', pU === 'g' ? 'giorni' : 'ore', (t) => setB({ permessi: leggiImporto(t), permU: pU }), { ph: '0' })], un: uni('permU', pU), d: altro(uB.permessi, pU) }],
      ore: [vivo('Ore di una giornata di lavoro', 'fe-ore', numeroCorto(oreG), 'ore', (t) => pro({ oreG: Math.max(1, leggiImporto(t) || 8) }))] });
  }

  // il tuo lavoro
  const la = { nota: L.nota || 'Scegli il lavoro: cambiano i campi della busta, il mese del conguaglio e i calcoli.', strano: !!L.strano, scelte: Object.entries(LAVORI).map(([k, x]) => opzione(x.n, x.d, x.ic, p.chi === k, () => imposta({ paga: { ...D.impostazioni.paga, chi: k, scelto: true, feste: undefined }, mensilita: x.mens.includes(i.mensilita) ? i.mensilita : x.mens[0] }))),
    conMens: L.mens.length > 1, mens: L.mens.map((n) => ({ n: n + ' mensilità', ...chip(i.mensilita === n || (!L.mens.includes(i.mensilita) && n === L.mens[0])), pick: () => imposta({ mensilita: n }) })), tutto: siNo(p.tutto, (k) => pro({ tutto: k })), parte: !p.tutto,
    date: [vivo('Dal', 'pg-dal', p.dal, '', (x) => pro({ dal: x }), { t: 'date' }), vivo('Al, se è finito', 'pg-al', p.al, '', (x) => pro({ al: x }), { t: 'date' }), vivo('Giorni senza paga', 'pg-np', p.nonPag ? String(p.nonPag) : '', 'giorni', (x) => pro({ nonPag: Math.max(0, Math.round(leggiImporto(x))) }), { im: 'numeric', ph: '0' })],
    conIrpef: L.irpef || p.chi === 'domest', fam: siNo(p.famOn, (k) => pro({ famOn: k })), famOn: p.famOn, famC: [vivo('Detrazione per familiari, tutto l\'anno', 'pg-fam', p.fam ? senzaZeri(p.fam) : '', '€', (x) => pro({ fam: Math.max(0, cent(x)) }), { ph: '0,00' })],
    conFeste: ['priv', 'edile', 'agenz', 'ente'].includes(p.chi) || L.strano, feste: siNo(pagateFeste(p), (k) => pro({ feste: k })), conRid: L.rid.length > 0, rid: vaiDa('ridotta'), torna: U.scia.length ? indietro('tasse') : vai('tasse') };

  // dove leggo i numeri
  const dq = U.dvK || (p.chi === 'noipa' ? 'noipa' : ['pens', 'domest'].includes(p.chi) ? p.chi : 'priv');
  const dv = { tab: [['priv', 'Azienda o ente'], ['noipa', 'NoiPA'], ['pens', 'Pensione'], ['domest', 'Colf e badanti']].map(([k, n]) => ({ n, ...chip(dq === k), pick: () => set({ dvK: k }) })), tit: CEDOLINI[dq].tit, nota: CEDOLINI[dq].nota, gr: CEDOLINI[dq].gr.map(([t, l_]) => ({ t, l: l_.map(([n, v, k]) => ({ n, v, k, cl: k ? 'cr si' : 'cr' })) })), sp: CEDOLINI[dq].sp.map(([k, n, d]) => ({ k, n, d })) };

  return { sti, pg, bu: scr === 'busta' ? vistaBusta() : {}, cg, z7, tf, fe, la, dv };

  // la busta: una domanda sola, poi solo le differenze
  function vistaBusta() {
    const b = U.bp, pr = proposta(b.m, b.t, b.id), x = calcolaBusta(b, pr), nome = b.t === 'Mensile' ? 'Busta di ' + nomeM(b.m || oggi()) : b.t + ' di ' + nomeM(b.m || oggi()), sb = (y) => set({ bp: { ...U.bp, ...y }, toast: '' }), F = campiB(p.chi), scrivi = (k) => (ev) => sb({ v: { ...U.bp.v, [k]: ev.target.value }, mano: { ...U.bp.mano, [k]: ev.target.value.trim() !== '' || !pr } }), giaV = vivi(D.bustePaga).find((y) => y.id === b.id), stessa = vivi(D.bustePaga).find((y) => y.id !== b.id && y.mese === b.m && y.tipo === b.t);
    const valore_ = (k) => (b.mano[k] ? b.v[k] : pr || k === 'impo' ? (x[k] ? euro(x[k]) : k === 'irpef' || k === 'addiz' || k === 'acc' ? '0,00' : '') : b.v[k]), visibili = F.filter(([k]) => !(k === 'addiz' && pr && !x.addiz && b.f === 'chiede'));
    const cambioM = (o_) => { const q = { ...U.bp, ...o_ }; const n = proposta(q.m, q.t, q.id); set({ bp: { ...q, ...(b.id ? {} : { acc: 'acc' in o_ ? o_.acc : accreditoPer(q.m), v: b.mano.netto && b.arrivati ? { ...V0(), netto: b.v.netto } : V0(), mano: b.mano.netto && b.arrivati ? { netto: true } : {}, f: n ? (b.arrivati ? 'cambia' : 'chiede') : 'cambia' }) }, toast: '' }); };
    const lontana = dataValida(b.acc) && b.m && (giorni(b.m + '-15', b.acc) > 75 || giorni(b.m + '-15', b.acc) < -31), fisco = dataValida(b.acc) && b.m && meseFisco({ mese: b.m, accredito: b.acc }) !== b.m, prime = !pr && b.t === 'Mensile' && +String(b.m).slice(5) > 1 && !ord.some((y) => y.id !== b.id && annoB(y) === +String(b.m).slice(0, 4) && y.mese < b.m);
    const co = DIVERSO.filter(([k]) => !(k === 'rid' && !L.rid.length) && !(k === 'fest' && !pagateFeste(p)) && !(['stra', 'pre', 'arr', 'ass', 'fest', 'bon'].includes(k) && p.chi === 'pens' && k !== 'arr') && !(k === 'bon' && !L.cuneo && p.chi !== 'collab')), levaCo = (k) => () => { const on = b.co.includes(k); sb({ co: on ? b.co.filter((y) => y !== k) : [...b.co, k], x: { ...b.x, ...(on ? {} : { [k]: b.x[k] ?? (k === 'fest' ? String(pr ? pr.feste.length || 1 : 1) : k === 's7' && pr && pr.s7 > 0 ? euro(pr.s7) : k === 'ass' ? '1' : '') }) } }); };
    const avv = !b.v.netto && !pr ? '' : !x.lordo || !x.netto ? '' : x.contr > x.lordo ? '! I contributi superano il lordo.' : x.resta < -1 ? '! Il netto è ' + nudo(-x.resta) + ' più alto dei conti. C\'è un rimborso, un bonus o il 730? Toccalo qui sopra.' : x.resta > x.lordo * 0.1 ? '! Mancano ' + nudo(x.resta) + ' nei conti. Se non sono trattenute, per esempio un prestito, ricontrolla i numeri.' : x.resta > 1 ? 'Ci sono ' + nudo(x.resta) + ' di altre trattenute, per esempio mensa o sindacato. Le ripeto nei prossimi mesi.' : '✓ I conti tornano.';
    const usati = ord.filter((y) => y.id !== b.id && y.mese.slice(0, 4) === String(b.m).slice(0, 4) && y.ridA === 15).reduce((t, y) => t + (y.rid || 0), 0) / 100, lim = L.lim || 1500, limN = b.al === 15 ? 'Quest\'anno ' + nudo(usati + x.rid) + ' su ' + euro(lim).replace(',00', '') + ' €.' + (usati + x.rid > lim ? ' ! La parte oltre il limite paga come lo stipendio.' : '') : b.al === 5 ? 'Aumento del contratto nazionale. Solo privati, con reddito 2025 fino a 33.000 €.' : 'Premio di risultato, con un accordo aziendale. Fino a 5.000 € l\'anno.';
    return {
      titolo: giaV && b.f !== 'fatto' ? nomeBusta({ mese: b.m, tipo: b.t }) : nome, sub: L.n + (dataValida(b.acc) ? ', arriva il ' + giornoMese(b.acc) : ''), chiede: b.f === 'chiede', cambia: b.f === 'cambia', fatto: b.f === 'fatto', nuovaB: !b.id,
      lavoro: { mostra: !ord.length || !!L.strano, n: L.n, d: L.strano ? 'Sceglilo prima: cambiano i campi' : L.nota, apri: vaiDa('lavoro'), ic: IC[L.ic] },
      dati: visibili.map(([k, n, d]) => ({ $id: k, n, d: k === 'irpef' && x.cong ? 'Con le tasse a fine anno, ' + nudo(Math.abs(x.cong)) + (x.cong > 0 ? ' a tuo favore' : ' da pagare') : k === 'lordo' && pr && pr.feste.length && !b.co.includes('fest') ? 'Totale competenze, con ' + pr.feste.join(' e ') + ' di domenica' : d, v: nudo(x[k] || 0), val: valore_(k), set: scrivi(k) })),
      da: pr ? 'Li ho calcolati io dalla busta di ' + nomeM(pr.da.mese) + '. Qualche euro di differenza è normale: scegli Sì.' : '', si: () => salvaBusta(U.bp, pr), no: () => sb({ f: 'cambia' }), torna: () => sb({ f: 'chiede', co: [], x: {}, mano: {}, v: V0() }), conTorna: !!pr && !b.id && !b.arrivati, primaV: !pr && !b.id, nonPrima: !(!pr && !b.id), nonFatto: b.f !== 'fatto',
      arrivati: b.arrivati && pr ? 'Sul conto sono arrivati ' + nudo(b.arrivati / 100) + '. Io ne aspettavo ' + tondi(calcolaBusta({ ...b, mano: {}, v: V0(), co: [], x: {} }, pr).netto) + '.' : '',
      tCose: pr ? 'Che cosa c\'è di diverso?' : 'C\'è qualcosa solo di questo mese?', nCose: pr ? 'Tocca solo quello che vedi sul cedolino. Il resto non serve.' : 'Serve per non ripeterlo nella previsione. I numeri qui sotto restano quelli del cedolino.', cose: co.map(([k, n]) => ({ $id: k, n, ...chip(b.co.includes(k)), pick: levaCo(k) })), campi: co.filter(([k]) => b.co.includes(k)).map(([k, n, d, u]) => ({ $id: k, campi: [base({ l: n, u, v: b.x[k] ?? '', ph: '0', set: (ev) => sb({ x: { ...U.bp.x, [k]: ev.target.value } }) })], d, rid: k === 'rid', al: L.rid.map((q) => ({ n: q + '%', ...chip(b.al === q), pick: () => sb({ al: q }) })), limN: k === 'rid' ? limN : '', nota: k === 'arr' ? 'Se sono di anni passati hanno una tassa a parte: controlla che l\'IRPEF qui sotto sia quella del cedolino.' : k === 'pre' ? 'Se ha la tassa all\'1%, usa "Soldi a tassa ridotta".' : '' })), ridA: vaiDa('ridotta'),
      tNum: pr ? 'Ora i numeri diventano' : 'Copia questi numeri dal cedolino', nNum: pr ? 'Se sul cedolino sono diversi, scrivi quelli del cedolino.' : 'Bastano ' + ['zero', 'uno', 'due', 'tre', 'quattro', 'cinque', 'sei'][F.length] + ' numeri.', impo: { v: b.mano.impo ? b.v.impo : x.impo > 0 ? euro(x.impo) : '', set: scrivi('impo'), d: 'Lo calcolo io: lordo meno contributi' + (x.rid ? ' e soldi a tassa ridotta' : '') + '. Correggilo solo se è diverso.', mostra: L.irpef },
      conCambio: pr && Math.abs(x.cambio) > 5, cambioT: 'Il lordo è ' + nudo(Math.abs(x.cambio)) + (x.cambio > 0 ? ' più alto' : ' più basso') + ' del solito. Resta così anche nei prossimi mesi?', cambioS: [['No, solo questo mese', false], ['Sì, d\'ora in poi', true]].map(([n, k]) => ({ n, ...chip(b.sempre === k), pick: () => sb({ sempre: k }) })),
      prime, totC: [base({ l: p.chi === 'noipa' ? 'Imponibile AC' : 'Imponibile da gennaio', u: '€', v: b.tI, ph: '0,00', set: (ev) => sb({ tI: ev.target.value }) }), ...(L.irpef ? [base({ l: p.chi === 'noipa' ? 'IRPEF AC' : 'IRPEF da gennaio', u: '€', v: b.tR, ph: '0,00', set: (ev) => sb({ tR: ev.target.value }) })] : [])], totN: prime ? 'Serve solo questa volta, per le tasse a fine anno. Sul cedolino si chiamano ' + (p.chi === 'noipa' ? '"Importi progressivi", riga AC.' : '"progressivi" o "totali annui".') + ' Se hai le altre buste dell\'anno puoi anche aggiungerle dopo, una per una: allora lascia vuoto.' : 'Totali copiati dal cedolino.', conTot: prime || !!b.tMano,
      conti: [riga_('Lordo', Math.round(x.lordo * 100)), ...[['Contributi', x.contr], ['IRPEF', x.irpef], ['Tassa ridotta', x.ridT], ['Regione e Comune', x.addiz], ['Altre trattenute', x.resta > 1 ? x.resta : 0]].filter((y) => y[1] > 0).map(([n, v]) => riga_(n, Math.round(v * 100), '−')), ...[['Bonus', x.bon], ['Rimborso del 730', x.s7], ['Altri rimborsi', x.ese]].filter((y) => y[1] > 0).map(([n, v]) => riga_(n, Math.round(v * 100), '+'))].map((y) => ({ ...y, c: I_ })), nettoT: nudo(x.netto), conConti: x.lordo > 0, avv, ridN: x.rid ? 'La tassa ridotta è un conto a parte: ' + nudo(x.impRid) + ' non entrano nelle tasse a fine anno né nel 730.' : '',
      quale: [base({ l: 'Mese della busta', v: b.m, t: 'month', set: (ev) => ev.target.value && cambioM({ m: ev.target.value }) }), base({ l: 'Arrivata sul conto il', v: b.acc, t: 'date', set: (ev) => sb({ acc: ev.target.value }) })], tipi: BUSTE_TIPI.filter((n) => n !== 'Quattordicesima' || (L.mens.includes(14) && i.mensilita === 14) || b.t === n).filter((n) => n !== 'Tredicesima' || L.mens.some((q) => q >= 13) || b.t === n).map((n) => ({ n, ...chip(b.t === n), pick: () => cambioM({ t: n }) })),
      avvD: lontana ? '! La data è lontana dal mese della busta: controllala.' : fisco ? 'Arriva dopo il 12 gennaio: per le tasse conta nell\'anno nuovo.' : '', conAvvD: lontana || fisco, stessa: stessa && !b.id ? 'La busta di ' + nomeM(b.m) + ' c\'è già.' : '', apriStessa: stessa ? () => modificaBusta(stessa) : null,
      salva: () => salvaBusta(U.bp, pr), salvaN: giaV ? 'Salva le modifiche' : 'Salva la busta', fine: 'Busta di ' + nomeM(b.m || oggi()) + ' salvata', dopo: [...(L.tfr && p.tfr !== 'no' ? [rigaV('TFR di questa busta', 'Facoltativo. Solo se vuoi sapere quanto hai maturato', 'risp', vai('tfr'))] : []), ...(L.ferie ? [rigaV('Ferie e permessi che ti restano', 'Facoltativo. In giorni o in ore', 'svago', vai('ferie'))] : []), rigaV('Aggiungi la busta dopo', 'Se ne hai altre da scrivere', 'piu', () => apriBusta())], fineT: 'Netto ' + nudo(giaV ? giaV.netto / 100 : x.netto) + '. Ho aggiornato tasse a fine anno, previsione e totali.'
    };
  }
}
// Il disegno di ogni cedolino: [titolo, righe [nome, cifra, numero da cercare]] e la spiegazione dei numeri. Cifre inventate
const CEDOLINI = {
  priv: { tit: 'Un cedolino privato', gr: [['Voci del mese', [['Retribuzione', '2.113,00'], ['Contributi INPS', '200,52', '3'], ['IRPEF lorda', '439,87'], ['Detrazioni', '271,55'], ['Addizionali regionale e comunale', '49,00', '5']]], ['Totali', [['Totale competenze', '2.113,00', '2'], ['Totale trattenute', '417,84'], ['NETTO DEL MESE', '1.695,00', '1']]], ['Dati fiscali', [['Imponibile IRPEF', '1.912,48'], ['IRPEF netta', '168,32', '4']]], ['TFR, ferie e permessi', [['Quota TFR del mese', '145,95', '6'], ['Ferie residue', '6 giorni', '6']]]], sp: [['1', 'Netto', 'Netto del mese, netto a pagare, netto in busta. Serve per il grafico dello stipendio e per i soldi del mese.'], ['2', 'Lordo', 'Totale competenze, totale lordo. Serve per la previsione.'], ['3', 'Contributi', 'INPS, contributi a carico del dipendente, IVS. Si tolgono prima delle tasse.'], ['4', 'IRPEF', 'IRPEF netta, ritenute IRPEF, imposta netta. Serve per le tasse a fine anno.'], ['5', 'Regione e Comune', 'Addizionali. Se sono due righe, sommale.'], ['6', 'TFR, ferie, permessi', 'Facoltativi: non cambiano soldi del mese, tasse e previsione.']], nota: 'Ogni azienda usa un modello diverso: conta il nome, non il posto.' },
  noipa: { tit: 'Il cedolino NoiPA, prima parte', gr: [['Dati riepilogativi della retribuzione', [['Competenze fisse', '1.980,00', '1'], ['Competenze accessorie', '200,00', '2'], ['Ritenute previdenziali', '240,00', '3'], ['Ritenute fiscali', '260,00', '4'], ['Conguagli', '0,00'], ['Totale netto', '1.680,00', '5'], ['Quinto cedibile', '320,00']]], ['Importi progressivi', [['Imponibile AC', '20.460,00', '6'], ['IRPEF AC', '2.728,00', '6'], ['Imponibile AP, IRPEF AP', 'anno prima'], ['Aliquota massima e media', '23,00']]]], sp: [['1', 'Competenze fisse', 'Lo stipendio base e gli altri assegni.'], ['2', 'Competenze accessorie', 'Indennità, straordinari, fondo d\'istituto. Una parte può avere la tassa ridotta al 15%.'], ['3', 'Ritenute previdenziali', 'I contributi per la pensione e per TFR o TFS.'], ['4', 'Ritenute fiscali', 'IRPEF e, da marzo a novembre, Regione e Comune. Le trovi divise nella seconda parte, "Dati di dettaglio".'], ['5', 'Totale netto', 'Quello che arriva sul conto.'], ['6', 'AC, anno corrente', 'I totali da gennaio. A gennaio e febbraio c\'è anche AP: è l\'anno prima.']], nota: 'Sul cedolino NoiPA non ci sono il TFR maturato e le ferie: il primo è sul sito INPS, le ferie sono in segreteria o sul portale del tuo ente.' },
  pens: { tit: 'Il cedolino della pensione', gr: [['Dettaglio del mese', [['Pensione lorda', '1.500,00', '2'], ['IRPEF', '215,00', '3'], ['Addizionale regionale e comunale', '32,00', '4'], ['Netto', '1.253,00', '1']]]], sp: [['1', 'Netto', 'Quello che arriva sul conto, di solito il primo del mese.'], ['2', 'Pensione lorda', 'Prima delle tasse.'], ['3', 'IRPEF', 'Le tasse del mese. A gennaio e febbraio può esserci il conguaglio.'], ['4', 'Regione e Comune', 'Addizionali, da gennaio a novembre.']], nota: 'Lo scarichi dal sito INPS con SPID o CIE: "Cedolino pensione e servizi collegati".' },
  domest: { tit: 'Il prospetto di colf e badanti', gr: [['Prospetto paga', [['Totale lordo', '1.100,00', '2'], ['Contributi a tuo carico', '30,00', '3'], ['Netto', '1.070,00', '1']]]], sp: [['1', 'Netto', 'Quello che ricevi.'], ['2', 'Lordo', 'Paga, vitto e alloggio, ore in più.'], ['3', 'Contributi', 'La tua parte: il resto lo paga la famiglia.']], nota: 'Le tasse non ci sono: la famiglia non le trattiene. Le paghi tu con il 730.' }
};
