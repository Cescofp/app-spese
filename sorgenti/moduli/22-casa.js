// MODULO 23: "Questo mese". Ogni numero ha una riga che lo spiega e una tendina con le stesse voci: la somma torna sempre
// Che cosa ci va in ogni categoria: una riga facoltativa, scritta da te
const COSA_CI = { casa: 'affitto, bollette, internet', cibo: 'supermercato, forno, mercato', auto: 'benzina, parcheggi, mezzi, assicurazione', salute: 'farmacia, visite, dentista', ristoranti: 'bar, pizzeria, consegne a casa', sport: 'palestra, attrezzatura, gare', svago: 'cinema, libri, regali' };
const cosaCi = (id) => { const c = D.categorie.find((x) => x.id === id); return c && c.cosa != null ? c.cosa : COSA_CI[id] || ''; };
const elencoDi = (l, max = 3) => { const n = l.slice(0, l.length > max + 1 ? max : l.length), altri = l.length - n.length; return altri ? n.join(', ') + ' e altre ' + altri + ' voci' : n.length > 1 ? n.slice(0, -1).join(', ') + ' e ' + n[n.length - 1] : n.join(''); };

// Il metro del mese: le tacche sono i giorni, il nastro è quello che hai speso, la riga è oggi
function metro(speso, tot, passati, giorniM, dal, al) {
  const o = Math.min(100, passati / giorniM * 100), t = (lungo) => Array.from({ length: giorniM + 1 }, (_, n) => ((n % 7 === 0 || n === giorniM) === lungo ? 'M' + (n / giorniM * 310).toFixed(1) + ' 0V' + (lungo ? 14 : 7) : '')).join('');
  return { o, p: Math.max(0, Math.min(100, tot ? speso / tot * 100 : 0)), tx: -o, lunghe: t(true), corte: t(false), dal, al };
}
const tasto = (n, d, ic, apri) => ({ $id: n, n, d, ic: IC[ic], apri });

function vistaCasa(X, R) {
  if (X.scr !== 'home') return { hq: {}, ha: {}, hc: [], tastiM: [], hv: {}, mt: {} };
  const { C, i, attive, conti, salvad, me, spese, somma, B, quot, uscite, uT, stip, Q, fondi, fermi, disp, via, daSpostare, tot, altreQ, altreT, ogniGiorno, fun, RIC } = X;
  const e = (n) => (n < 0 ? MENO : '') + eu(Math.abs(n)) + NBSP + '€', c = (n) => (n < 0 ? MENO : '') + senzaZeri(Math.abs(n)) + NBSP + '€', meno = (n) => MENO + e(n), M = ' ' + MENO, ROS = 'var(--ros)', N = 'inherit', r = (n, v) => ({ n, v });
  const destinati = [...Q.lunghe.filter((x) => x.messo).map((x) => [x.r.nome, x.messo, ', messi via per il prossimo pagamento']), ...fondi.map((x) => [x.c.nome, x.v, ', avanzati nei mesi scorsi']), ...fermi.map((x) => [x.s.nome, x.v, ', risparmi ancora sul conto'])].sort((a, b) => b[1] - a[1]);
  const fuori = uscite.filter((x) => x.ogniMesi === 1 && x.genere !== 'maxi'), dalF = uscite.filter((x) => x.ogniMesi > 1 || x.genere === 'maxi'), fine = giornoMese(me.al), pot = X.potenza;
  // Puoi ancora spendere: limite scritto da te − parte fissa − quello che hai speso
  const oggiQ = spese.filter(ogniGiorno), resta = B - quot, mancano = R.totale - R.passati, att = Math.round(R.atteso), dif = quot - att, al = Math.round(resta / Math.max(1, mancano)), sopra = resta < 0, quotaT = R.passati / R.totale;
  const cat = [...attive.filter((k) => k.quotidiana), { id: '', nome: 'Senza categoria' }].map((k) => {
    const l = oggiQ.filter((m) => (m.categoria || '') === k.id), g = k.id ? Q.quotaG(k.id) : 0, q = k.id ? quotaDi(k.id) : 0, fissa_ = k.id ? Q.fissaDi(k.id) : 0, ferma = Math.max(0, q - fissa_);
    const fisse = !k.id ? [] : [...Q.fisse.filter((x) => x.r.categoria === k.id).map((x) => r(x.r.nome + ', spesa fissa', meno(x.c))), ...Q.lunghe.filter((x) => x.r.categoria === k.id && x.c).map((x) => r(x.r.nome + ', un mese messo via', meno(x.c))), ...Q.rate.filter((x) => x.f.categoria === k.id).map((x) => r(x.f.nome + ', rata', meno(x.c)))];
    return { id: k.id, n: k.nome, q, g, speso: somma(l), l, righe: [...(q ? [r('Limite del mese, scritto da te', e(q))] : [r(k.id ? 'Nessun limite' : 'Nessun limite: scegli la categoria in Movimenti', '')]), ...fisse, ...(fissa_ > q ? [r('La parte fissa supera il limite', PIU + e(fissa_ - q))] : []), ...(g > ferma ? [r('In più dalla seconda entrata', PIU + e(g - ferma))] : []), ...l.map((m) => r(giornoCorto(m.data) + ' · ' + m.nome, meno(C.vera(m)))), ...(g > 0 ? [r('A oggi il previsto è ' + e(Math.round(g * quotaT)), '')] : [])] };
  });
  const vive = cat.filter((x) => x.g > 0 || x.speso > 0), tutteF = attive.filter((k) => quotaDi(k.id) > 0 && !Q.quotaG(k.id)), peggio = [...cat].sort((a, b) => (b.speso - b.g * quotaT) - (a.speso - a.g * quotaT))[0];
  const hc = vive.map((x) => { const ris = x.g - x.speso; return { ...voce('q', x.n, x.g ? e(Math.abs(ris)) : e(x.speso), ris < 0 ? ROS : N, x.righe), $id: 'c' + x.id, ...iconaC(x.id), dopo: !x.g ? ' spesi' : ris < 0 ? ' in più' : ' restano', conB: x.g > 0, p: x.g ? Math.min(100, x.speso / x.g * 100) : 0, o: Math.min(99, quotaT * 100), bc: ris < 0 ? 'var(--ogg)' : 'var(--blu)', dd: x.g ? 'Spesi ' + c(x.speso) + ' su ' + c(x.g) + ' al mese' : 'Non hanno un limite' }; });
  const rientro = !mancano ? 'Oggi è l\'ultimo giorno del mese.' : c(al) + ' al giorno fino al ' + fine;
  const hq = { ...zona('q'), senza: !B, con: B > 0, titolo: sopra ? 'Hai speso più del limite' : 'Puoi ancora spendere', num: (sopra ? MENO : '') + eu(Math.abs(resta)),
    riga: sopra ? 'Fino al ' + fine + ' ogni spesa in più toglie soldi ad altro.' : !mancano ? rientro : 'Sono ' + rientro + '.',
    riga2: dif === 0 ? 'Oggi sei proprio al previsto.' : 'Oggi sei ' + c(Math.abs(dif)) + (dif > 0 ? ' sopra' : ' sotto') + ' il previsto' + (R.stato === 'sopra' ? '.' : ': va bene.'), dice: 'Spesi ' + e(quot) + ' su ' + e(B) + '. Oggi è il giorno ' + R.passati + ' di ' + R.totale + '.',
    voci: [voce('q', 'Limiti del mese', PIU + e(B), N, vive.filter((x) => x.g > 0).map((x) => r(x.n, e(x.g)))), voce('q', 'Già spesi', meno(quot), ROS, cat.filter((x) => x.speso > 0).map((x) => r(x.n, meno(x.speso))))], fine: sopra ? 'Oltre il limite' : 'Puoi ancora spendere', tot: e(resta), nota: sopra || !mancano ? '' : c(resta) + ' diviso i ' + mancano + ' giorni che mancano, da domani, fa ' + e(al) + ' al giorno.',
    notaC: tutteF.length ? elencoDi(tutteF.map((x) => x.nome)) + (tutteF.length > 1 ? ' non compaiono: sono tutte spese fisse.' : ' non compare: è tutta spesa fissa.') : '' };
  X.alto = R.stato === 'sopra' && B > 0 ? { t: 'Stai spendendo più del previsto', d: 'Hai speso ' + e(Math.max(0, dif)) + ' in più, oltre il margine del ' + numeroCorto(i.avvisoMese) + '%.' + (peggio ? ' Pesa di più ' + peggio.n + ': ' + e(peggio.speso) + (peggio.g ? ', contro ' + e(Math.round(peggio.g * quotaT)) + ' previsti a oggi.' : ', e non ha un limite.') : '') + (sopra ? ' I limiti del mese sono finiti.' : !mancano ? '' : ' Per rientrare: ' + rientro + '.') } : null;
  // Dai conti a fine mese: ogni riga toglie una parte
  const q0 = Math.max(0, resta), inArrivo = [...fuori.map((x) => r(giornoCorto(x.prossima) + ' · ' + x.nome, meno(x.centesimi))), ...daSpostare.map((x) => r('Da mettere in ' + x.s.nome, meno(x.v)))], largo_ = Math.max(1, tot);
  let ora = tot; const fetta = (v) => { ora -= v; const da = Math.max(0, ora), fin = Math.max(da, Math.min(largo_, ora + v)); return { l: da / largo_ * 100, w: (fin - da) / largo_ * 100, bc: 'var(--lig)' }; };
  const righe = [
    { ...voce('s', 'Soldi sui conti', e(tot), N, conti.filter((k) => k.seguito).map((k) => r(k.nome, e(C.saldi.get(k.id))))), l: 0, w: 100, bc: 'var(--ink)', forte: 700 },
    ...(via > 0 ? [{ ...voce('s', 'Già messi da parte', meno(via), N, destinati.map((x) => r(x[0] + x[2], meno(x[1])))), ...fetta(via) }] : []),
    ...(uT ? [{ ...voce('s', 'Bollette e rate da pagare', meno(uT), N, inArrivo), ...fetta(uT) }] : []),
    ...(q0 ? [{ ...voce('s', 'Spese del mese che restano', meno(q0), N, vive.filter((x) => x.g).map((x) => r(x.n, x.g - x.speso < 0 ? PIU + e(x.speso - x.g) : meno(x.g - x.speso)))), ...fetta(q0) }] : []),
    ...(altreT ? [{ ...voce('s', 'Altri limiti non ancora spesi', meno(altreT), N, altreQ.map((x) => r(x.c.nome, meno(x.v)))), ...fetta(altreT) }] : [])
  ];
  const ha = { righe, n: stip < 0 ? 'Ti mancano il ' + fine : 'Ti avanzano il ' + fine, tot: e(Math.abs(stip)), c: stip < 0 ? ROS : N, w: Math.max(0, Math.min(100, stip / largo_ * 100)), liberi: 'Liberi adesso, tolti i soldi già messi da parte: ' + e(disp) + '.' + (disp < 0 ? ' I soldi messi da parte sono più di quelli sul conto: abbassa un limite o usa un avanzo.' : ''),
    nota: dalF.map((x) => x.nome + ', ' + giornoCorto(x.prossima) + ': ' + e(x.centesimi) + (x.genere === 'maxi' ? ' dal suo salvadanaio.' : ' dai soldi già messi via.')).join(' ') + (dalF.length ? ' Qui non contano: sono già da parte.' : '') };
  X.stipFine = stip;
  // I tasti: tutte le funzioni del mese, in vista, con il loro numero
  const fisseM = RIC.filter((x) => x.tipo !== 'entrata' && x.genere !== 'maxi' && x.genere !== 'rata').reduce((t, x) => t + x.centesimi / x.ogniMesi, 0), rateM = vivi(D.finanziamenti).reduce((t, f) => t + pesoRate(f, me).pesa, 0), sca = [...vivi(D.scadenze)].filter((s) => s.data >= oggi()).sort((a, b) => (a.data < b.data ? -1 : 1))[0], tutteQ = attive.reduce((t, k) => t + Q.quotaG(k.id), 0);
  const tastiM = [tasto('Soldi del mese', c(pot), 'stip', vaiDa('stip')), tasto('Conti', c(tot), 'conti', () => set({ foglio: 'saldo', toast: '', vs: { on: false, k: '', s: '' } })), tasto('Limiti', tutteQ ? c(tutteQ) : 'Da scrivere', 'limite', vaiDa('conticat', { scheda: 2, ce: null })), tasto('Spese fisse', fisseM ? c(Math.round(fisseM)) + ' al mese' : 'Nessuna', 'casa', vaiDa('ricorr')), tasto('Rate e prestiti', rateM ? c(rateM) + ' al mese' : 'Nessuna', 'rata', vaiDa('finanz')), tasto('Date da ricordare', sca ? giornoCorto(sca.data) + ', ' + sca.nome : 'Nessuna', 'data', () => { vaiDa('ricorr')(); mostra('#date-ricordare'); }), tasto('Chiudi il mese', X.resoT || 'Dal prossimo stipendio', 'ok', vaiDa('reso', { rs: null })), ...(fun.calendario ? [tasto('Calendario', 'Giorno per giorno', 'mese', vaiDa('calendario'))] : [])];
  return { hq, ha, hc, tastiM, mt: metro(quot, B, R.passati, R.totale, giornoMese(me.dal), fine), hv: { quote: vaiDa('conticat', { scheda: 2, ce: null }), spese: vaiDa('movimenti', { filtro: 'q', cerca: { q: '' } }), conti: () => set({ foglio: 'saldo', toast: '', vs: { on: false, k: '', s: '' } }) } };
}

// Da fare: tutti gli avvisi in un posto solo. Ognuno dice che cosa succede e ha il suo tasto
function vistaDaFare(X, { avvisi, avB, avBr, vicine, rs, sett7, settGiorno, limSett }) {
  if (X.scr !== 'home') return { df: { ci: false, l: [] } };
  const { me, Q, attive, riv, sett, vaiRiv } = X, l = [], c = (n) => senzaZeri(n) + NBSP + '€', id = me.id || me.dal, piu = (x) => l.push({ v: '', b: null, bN: '', b2: null, b2N: '', ...x });
  avvisi.forEach((x) => piu({ $id: 'p' + x.$id, t: x.t, d: x.d, v: MENO + x.i + NBSP + '€', b: x.paga || x.altro, bN: x.paga ? x.pagaN : x.altroN, b2: x.paga ? x.altro : null, b2N: x.altroN }));
  if (rs.attesa) piu({ $id: 'rs', t: rs.finitoT, d: rs.invito, b: rs.apri, bN: 'Decidi', b2: rs.dopo, b2N: 'Più tardi' });
  avB.forEach((x) => piu({ $id: 'b' + x.$id, t: 'Busta paga di ' + x.n, d: 'Hai il cedolino? Bastano pochi secondi: i numeri li propongo io.', b: x.apri, bN: 'Aggiungi la busta', b2: x.dopo, b2N: 'Più tardi' }));
  if (X.stipFine < 0 && X.tot > 0 && !rinviato('nr-' + id)) { const imp = X.salvad.find((s) => /imprevist/i.test(s.nome)), ha = imp ? X.C.salv.get(imp.id) : 0; piu({ $id: 'nr', t: 'Il mese non si regge', d: 'Con queste spese ti mancano ' + c(-X.stipFine) + ' prima del prossimo stipendio.' + (ha > 0 ? ' In ' + imp.nome + ' hai ' + c(ha) + '.' : ' Abbassa un limite o ferma un salvadanaio.'), b: ha > 0 ? () => apriNuovo({ t: 'giroconto', imp: eu(Math.min(ha, -X.stipFine)), k: imp.id, z: ultimoConto(), chi: 'Da ' + imp.nome }) : vaiDa('conticat', { scheda: 2, ce: null }), bN: ha > 0 ? 'Usa ' + imp.nome : 'Cambia i limiti', b2: ha > 0 ? vaiDa('conticat', { scheda: 2, ce: null }) : vaiDa('risparmi'), b2N: ha > 0 ? 'Cambia i limiti' : 'Vedi i salvadanai' }); }
  if (X.alto) piu({ $id: 'al', t: X.alto.t, d: X.alto.d, b: vaiDa('movimenti', { filtro: 'q', cerca: { q: '' } }), bN: 'Vedi le spese' });
  if (sett) piu({ $id: 'se', t: 'Settimana cara', d: 'Negli ultimi 7 giorni hai speso ' + sett7 + ' €: oltre il ' + limSett + '% in più della media di ' + settGiorno + ' €.', b: vaiDa('movimenti', { filtro: 'q', cerca: { q: '' } }), bN: 'Vedi le spese' });
  if (riv.length) piu({ $id: 'rv', t: riv.length === 1 ? 'Una spesa senza categoria' : riv.length + ' spese senza categoria', d: 'Scegli la categoria: la prossima volta la riconosco da sola.', b: vaiRiv, bN: 'Scegli' });
  vicine.forEach((x) => piu({ $id: 'v' + x.$id, t: x.n, d: x.d || '', v: x.d ? x.t : '', b: x.via, bN: x.d ? 'Apri' : x.t }));
  const libero = X.potenza - attive.reduce((t, k) => t + Q.quotaG(k.id), 0);
  if (Q.stip > 0 && libero >= 500 && !rinviato('na-' + id)) piu({ $id: 'na', t: c(libero) + ' senza un posto', d: 'Dei soldi del mese, questi non hanno un limite né un salvadanaio.', b: vaiDa('stip'), bN: 'Dai un posto', b2: () => rinvia('na-' + id, '9999-12-31', 'Va bene: decidi quando chiudi il mese'), b2N: 'Decido a fine mese' });
  avBr.forEach((x) => piu({ $id: 'br' + x.$id, t: 'Busta paga di ' + x.n, d: 'Quando vuoi.', b: x.apri, bN: 'Aggiungi la busta' }));
  return { df: { ci: l.length > 0, l, t: l.length === 1 ? 'Da fare: una cosa' : 'Da fare: ' + l.length + ' cose' } };
}
