// MODULO 21: numeri spiegati e buste paga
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

const BUSTE_TIPI = ['Mensile', 'Tredicesima', 'Quattordicesima', 'Altro'], CHI_PAGA = { priv: 'Azienda privata', noipa: 'NoiPA', ente: 'Altro ente pubblico', altro: 'Altro' };
const nomeBusta = (b) => (b.tipo === 'Mensile' ? grande(MESI[+b.mese.slice(5) - 1]) : b.tipo + ', ' + MESI[+b.mese.slice(5) - 1]) + ' ' + b.mese.slice(0, 4);
const busteOrdinate = () => [...vivi(D.bustePaga)].sort((a, b) => (mesePagato(a) + a.accredito + a.mese < mesePagato(b) + b.accredito + b.mese ? 1 : -1));
// Apre il modulo: vuoto, da una busta già scritta oppure da uno stipendio appena registrato
function apriBusta(o = {}) {
  const u = busteOrdinate().find((b) => b.tipo === 'Mensile'), m = u ? avanza(u.mese + '-01', 1).slice(0, 7) : oggi().slice(0, 7);
  set({ screen: 'busta', foglio: '', toast: '', bp: { ...BP0(), m: m > oggi().slice(0, 7) ? oggi().slice(0, 7) : m, ...o } });
}
function modificaBusta(b, tendine) {
  const v = (c) => (c ? eu(c) : '');
  apriBusta({ id: b.id, mov: b.movimento || '', m: b.mese, t: b.tipo, acc: b.accredito, impo: v(b.imponibile), irpef: eu(b.irpef || 0), pImpo: v(b.imponibileAnno), pIrpef: eu(b.irpefAnno || 0), bonus: eu(b.bonus || 0), lordo: v(b.lordo), contr: v(b.contributi), addiz: v(b.addizionali), netto: v(b.netto), vari: v(b.vari), esenti: v(b.esenti), con13: b.con13 ?? null, ferie: b.ferie ? numeroCorto(b.ferie) : '', rol: b.permessi ? numeroCorto(b.permessi) : '', tfr: v(b.tfr) });
  if (tendine) set({ av2: { ...U.av2, ...tendine } });
}
// Che cosa serve al calcolo, preso dalle buste, dalle impostazioni e dalle entrate
function datiPaga(ult, qui, i) {
  const p = i.paga, z = i.dati730, e = (c) => (c || 0) / 100, k = mesePagato(ult), dentro = (v) => vivi(D.movimenti).some((m) => (m.dentro || []).some((x) => x.k === v) && (m.voce || m.data).slice(0, 4) === k.slice(0, 4) && (m.voce || m.data).slice(0, 7) <= k);
  return { chi: p.chi, mens: i.mensilita, tutto: p.tutto, dal: dataValida(p.dal) ? p.dal : '', al: dataValida(p.al) ? p.al : '', nonPag: p.nonPag, fam: p.famOn ? e(p.fam) : 0, estesa: p.estesa,
    ult: { m: k, impo: e(ult.imponibile), irpef: e(ult.irpef), pImpo: e(Math.max(...qui.map((b) => b.imponibileAnno || 0))), pIrpef: e(Math.max(...qui.map((b) => b.irpefAnno || 0))), bonus: e(Math.max(...qui.map((b) => b.bonus || 0))), lordo: e(ult.lordo), contr: e(ult.contributi), addiz: e(ult.addizionali), netto: e(ult.netto), vari: e(ult.vari), esenti: e(ult.esenti) },
    ha13: qui.some((b) => b.tipo === 'Tredicesima') || !!ult.con13 || dentro('t13'), ha14: qui.some((b) => b.tipo === 'Quattordicesima') || dentro('t14'),
    s730: { mediche: e(z.mediche), rimb: e(z.rimb), altri: z.altriOn ? e(z.altri) : 0, altriT: e(z.altriT), altre: e(z.altre), detr: e(z.detrazioni), ded: e(z.deduzioni), mese: i.mese730 }, premio: { lordo: e(i.premio.lordo), m: i.premio.m, tassa: i.premio.tassa, usati: e(i.premio.usati) } };
}

function vistaPaga({ i }) {
  if (!['tasse', 's730', 'paga', 'busta'].includes(U.screen)) return { pg: {}, bp: {}, pn: {}, cg: {}, np: {}, z7: {} };
  const p = i.paga, G_ = 'var(--ver)', R_ = 'var(--ros)', I_ = 'inherit', soldi = (x) => (x < 0 ? MENO : PIU) + euro(Math.abs(x)) + NBSP + '€', nudo = (x) => euro(x) + NBSP + '€', nomeM = (k) => MESI[+k.slice(5) - 1], righe = (l) => l.map(([n, v]) => ({ n, v: typeof v === 'number' ? soldi(v) : v }));
  const pro = (o) => imposta({ paga: { ...D.impostazioni.paga, ...o } }), pubb = p.chi === 'noipa' || p.chi === 'ente', ord = busteOrdinate(), annoB = (b) => +mesePagato(b).slice(0, 4);
  // l'anno da guardare: l'ultimo. Con il conguaglio a febbraio, a gennaio resta quello chiuso
  const anni = [...new Set(ord.filter((b) => b.tipo === 'Mensile').map(annoB))].sort((a, b) => b - a), soloGen = pubb && anni.length > 1 && !ord.some((b) => b.tipo === 'Mensile' && annoB(b) === anni[0] && mesePagato(b).slice(5) > '01');
  const anno = anni.includes(U.annoP) ? U.annoP : soloGen ? anni[1] : anni[0] || +oggi().slice(0, 4), qui = ord.filter((b) => annoB(b) === anno), ult = qui.find((b) => b.tipo === 'Mensile'), annoR = IRPEF[anno] ? anno : Math.max(...Object.keys(IRPEF).map(Number));
  const d = ult ? datiPaga(ult, qui, i) : null, o = d ? calcolaPaga(d, IRPEF[annoR]) : null, z = i.dati730, inPari = o && Math.abs(o.cong) < 1;
  const pn = {
    strano: p.chi === 'altro', est: p.estesa, on: !!U.av2.pn, fr: U.av2.pn ? SU_ : GIU_, apri: tendina('pn').apri, breve: [CHI_PAGA[p.chi], i.mensilita + ' mensilità', p.tutto ? 'tutto l\'anno' : 'parte dell\'anno', p.famOn ? 'familiari a carico' : 'nessun familiare a carico'].join(', '),
    chi: Object.entries(CHI_PAGA).map(([k, n]) => ({ n, ...chip(p.chi === k), pick: () => pro({ chi: k }) })),
    chiN: { priv: 'Conguaglio di solito a dicembre. Addizionali da gennaio a novembre.', noipa: 'Conguaglio a febbraio. Addizionali da marzo a novembre.', ente: 'Conguaglio tra dicembre e febbraio, secondo l\'ente: qui conto febbraio.', altro: 'Colf, badanti e contratti particolari: regole proprie.' }[p.chi],
    mens: [13, 14].map((n) => ({ n: n + ' mensilità', ...chip(i.mensilita === n), pick: () => imposta({ mensilita: n }) })), tutto: siNo(p.tutto, (k) => pro({ tutto: k })), parte: !p.tutto,
    date: [vivo('Dal', 'pg-dal', p.dal, '', (x) => pro({ dal: x }), { t: 'date' }), vivo('Al, se è finito', 'pg-al', p.al, '', (x) => pro({ al: x }), { t: 'date' }), vivo('Giorni senza paga', 'pg-np', p.nonPag ? String(p.nonPag) : '', 'giorni', (x) => pro({ nonPag: Math.max(0, Math.round(leggiImporto(x))) }), { im: 'numeric', ph: '0' })],
    fam: siNo(p.famOn, (k) => pro({ famOn: k })), famOn: p.famOn, famC: [vivo('Detrazione per familiari, tutto l\'anno', 'pg-fam', p.fam ? senzaZeri(p.fam) : '', '€', (x) => pro({ fam: Math.max(0, cent(x)) }), { ph: '0,00' })],
    leva: [inter('Calcoli avanzati', p.estesa ? 'Vedi anche il netto dei prossimi mesi' : 'Spenti: vedi solo conguaglio e 730', p.estesa, () => pro({ estesa: !p.estesa }))]
  };
  const pg = { vuoto: !ult, pieno: !!ult, cong: '0,00', versoMin: '', r730: '0,00', nuova: () => apriBusta({ bonus: '0' }), conAnni: anni.length > 1, anni: anni.slice(0, 4).map((a) => ({ n: String(a), ...chip(a === anno), pick: () => set({ annoP: a }) })),
    vecchie: annoR !== anno ? 'Le regole IRPEF del ' + anno + ' non sono ancora nell\'app: la stima usa quelle del ' + annoR + '.' : '',
    lista: ord.map((b) => ({ $id: b.id, n: nomeBusta(b), d: 'arrivata il ' + giornoMese(b.accredito) + ' · imponibile ' + eu(b.imponibile) + ' €', i: b.netto ? eu(b.netto) + ' €' : '', apri: () => modificaBusta(b), via: () => cambia({ bustePaga: togli('bustePaga', b.id) }, { toast: 'Busta eliminata' }) })) };
  let cg = { ...zona('cg'), anno, num: '0,00', verso: 'Aggiungi l\'ultima busta paga', riga: '', voci: [], fine: 'Conguaglio', tot: nudo(0), nota: '' }, np = { ci: false, manca: false }, sette = { num: '0,00', tit: '730 stimato', riga: 'Aggiungi l\'ultima busta paga: senza reddito la stima resta a zero.', voci: [], tot: nudo(0) };
  if (o) {
    const fatta = !pubb && d.ult.m.slice(5) === '12', manca = [o.n ? (o.n === 1 ? '1 busta' : o.n + ' buste') : '', o.x13 ? 'la tredicesima' : '', o.x14 ? 'la quattordicesima' : ''].filter(Boolean).join(' e ');
    cg = { ...zona('cg'), anno, num: euro(Math.abs(o.cong)), verso: inPari ? '= In pari' : (o.cong > 0 ? '+ A tuo favore' : '− Da pagare') + (fatta ? '' : ', nella busta di ' + nomeM(o.congM) + ' ' + o.congM.slice(0, 4)), riga: (manca ? 'Conto anche quello che manca nell\'anno: ' + manca + '.' : 'L\'anno è completo.') + (fatta ? ' Di solito la busta di dicembre contiene già il conguaglio: se è così, qui resta poco o niente.' : ''),
      voci: [voce('cg', 'IRPEF già trattenuta', soldi(d.ult.pIrpef), G_), ...(o.mesi || o.extra ? [voce('cg', 'IRPEF dei mesi che mancano', soldi(r2(o.mesi + o.extra)), G_, righe([...(o.mesi ? [[o.n + (o.n === 1 ? ' busta da ' : ' buste da ') + nudo(o.irpefF), o.mesi]] : []), ...(o.extra ? [['Tredicesima e altre, senza detrazioni', o.extra]] : [])]))] : []),
        voce('cg', 'IRPEF dovuta sull\'anno', soldi(-o.dovuta), R_, righe([['Sul reddito di ' + nudo(o.R), -o.lorda], ['Detrazione da lavoro, ' + o.g + ' giorni', o.detL], ...(o.detU ? [['Ulteriore detrazione', o.detU]] : []), ...(o.fam ? [['Familiari a carico', o.fam]] : []), ...(o.persa ? [['Detrazioni oltre l\'imposta: non contano', -o.persa]] : [])])),
        ...(o.bSp || o.bAv ? [voce('cg', 'Bonus che ti spettano', soldi(o.bSp), G_), voce('cg', 'Bonus avuti, contando i mesi che mancano', soldi(-o.bAv), R_)] : [])],
      fine: 'Conguaglio', tot: soldi(o.cong), nota: 'Solo IRPEF e bonus. Le addizionali si pagano l\'anno dopo. Il calcolo ufficiale lo fa chi ti paga.' + (p.chi === 'noipa' && o.cong < -1 ? ' NoiPA prende il debito a febbraio, finché lo stipendio basta. I bonus da restituire possono andare a rate.' : '') };
    const voci = [voce('z7', 'Spese mediche', soldi(o.med), G_, [{ n: 'Pagate', v: nudo(d.s730.mediche) }, ...(d.s730.rimb ? [{ n: 'Rimborsate', v: MENO + nudo(d.s730.rimb) }] : []), { n: 'Parte che non conta', v: MENO + nudo(r2(Math.min(o.netta, 129.11))) }, { n: 'Il 19% di ' + nudo(o.base), v: nudo(o.med) }]), ...(o.altre ? [voce('z7', 'Altre spese al 19%', soldi(o.altre), G_)] : []), ...(o.detr ? [voce('z7', 'Altre detrazioni', soldi(o.detr), G_)] : []), ...(o.ded ? [voce('z7', 'Deduzioni', soldi(o.ded), G_)] : []), ...(o.taglio ? [voce('z7', 'Oltre l\'IRPEF dovuta: non torna', soldi(-o.taglio), R_)] : []), ...(d.s730.altri ? [voce('z7', 'Tasse sugli altri redditi', soldi(-o.peso), R_), ...(o.altriT ? [voce('z7', 'IRPEF già trattenuta su quelli', soldi(o.altriT), G_)] : [])] : [])];
    sette = { num: euro(Math.abs(o.tot730)), tit: o.tot730 < -0.005 ? '730: da pagare' : '730: rimborso possibile', riga: '730 del ' + (o.Y + 1) + ', sui redditi del ' + o.Y + '. È una stima.', voci, tot: soldi(o.tot730) };
    if (p.estesa && !o.righe.length) np = { ci: false, manca: p.tutto || !p.al || p.al.slice(0, 7) > d.ult.m, completa: () => modificaBusta(ult, { a: true }) };
    else if (p.estesa) {
      const w = o.righe, v0 = w[0], mx = Math.max(...w.map((r) => r.tutto)), per = (r) => [r.senzaA ? 'senza addizionali' : '', r.conCong && !inPari ? 'con il conguaglio' : '', r.con730 ? 'con il 730' : ''].filter(Boolean).join(', ');
      np = { ...zona('np'), ci: true, manca: false, mese: nomeM(v0.key) + ' ' + v0.y, num: euro(v0.netto), riga: grande(per(v0) || 'mese normale') + '.' + (v0.extra.length ? ' ' + v0.extra.map((x) => x[0] + ' in più: ' + nudo(x[1])).join('. ') + '.' : ''),
        dice: 'Netto previsto dei prossimi mesi: ' + w.map((r) => nomeM(r.key) + ' ' + euro(r.tutto) + ' euro').join(', '), barre: w.map((r) => ({ $id: r.key, n: 'GFMAMGLASOND'[r.m - 1], h: Math.max(2, Math.round(r.netto / mx * 92)), x: Math.max(0, Math.round((r.tutto - r.netto) / mx * 92)) })),
        voci: w.flatMap((r) => [voce('np', grande(nomeM(r.key)) + ' ' + r.y, nudo(r.netto), I_, righe(r.v), per(r)), ...r.extra.map((x) => voce('np', x[0] + ', ' + nomeM(r.key), nudo(x[1]), 'var(--acc)', righe(x[2])))]), nota: 'I mesi del ' + (o.Y + 1) + ' usano le regole IRPEF del ' + annoR + ' e le stesse addizionali. Quando escono quelle nuove, la previsione cambia.' };
    }
    Object.assign(pg, { cong: euro(Math.abs(o.cong)), versoMin: inPari ? 'in pari' : o.cong > 0 ? 'a tuo favore' : 'da pagare', r730: (o.tot730 < -0.005 ? MENO : '') + euro(Math.abs(o.tot730)) });
  }
  // 730
  const c7 = (l, k) => vivo(l, '7-' + k, z[k] ? senzaZeri(z[k]) : '', '€', (x) => imposta({ dati730: { ...D.impostazioni.dati730, [k]: Math.max(0, cent(x)) } }), { ph: '0' });
  const secT = vivi(D.movimenti).filter((m) => m.tipo === 'entrata' && m.genere === 'sec' && m.dich === 'si' && +m.data.slice(0, 4) === anno).reduce((t, m) => t + m.centesimi, 0);
  const z7 = { ...zona('z7'), ...sette, fine: o && o.tot730 < -0.005 ? 'Da pagare' : 'Rimborso', nota: '', med: [c7('Pagate nell\'anno', 'mediche'), c7('Rimborsate da un fondo', 'rimb')], altri: siNo(!!z.altriOn, (k) => imposta({ dati730: { ...D.impostazioni.dati730, altriOn: k } })), altriOn: !!z.altriOn, altriC: [c7('Quanto', 'altri'), c7('IRPEF già trattenuta', 'altriT')],
    sec: secT > 0, secT: eu(secT), usaSec: () => { U.bozze = {}; imposta({ dati730: { ...D.impostazioni.dati730, altri: secT } }, { toast: 'Cifra copiata' }); }, p: tendina('z'), altre: [c7('Altre spese al 19%', 'altre'), c7('Altre detrazioni', 'detrazioni'), c7('Deduzioni, es. fondo pensione', 'deduzioni')],
    mese: [[7, 'Luglio'], [8, 'Agosto'], [9, 'Settembre'], [12, 'Dicembre']].map(([k, n]) => ({ n, ...chip(i.mese730 === k), pick: () => imposta({ mese730: k }) })) };
  // nuova busta
  const b = U.bp, e = (k) => cent(b[k] ?? '') / 100, chiave = /^\d{4}-\d{2}$/.test(b.m || '') ? mesePagato({ mese: b.m, accredito: b.acc }) : '', mB = +chiave.slice(5), inA = pubb ? mB >= 3 && mB <= 11 : mB <= 11, resta = r2(e('lordo') + e('esenti') + e('bonus') / Math.max(1, mB || 1) - e('contr') - e('irpef') - (inA ? e('addiz') : 0) - e('netto')), f1 = (k, l) => campo(l, 'bp', k, '€', { ph: '0,00' }), pr = i.premio, setP = (x) => imposta({ premio: { ...D.impostazioni.premio, ...x } });
  const bp = {
    titolo: b.id ? 'Modifica la busta' : 'Nuova busta paga', quale: [campo('Mese di riferimento', 'bp', 'm', '', { t: 'month' }), campo('Data di accredito', 'bp', 'acc', '', { t: 'date' })], tipi: BUSTE_TIPI.map((n) => ({ n, ...chip(b.t === n), pick: () => set({ bp: { ...b, t: n } }) })),
    dove: p.chi === 'noipa' ? 'I totali da gennaio sono in fondo al cedolino, nella riga AC. A gennaio e febbraio, quelli dell\'anno chiuso sono nella riga AP.' : 'I totali da gennaio di solito sono in fondo al cedolino e si chiamano "progressivi".',
    base: [f1('impo', 'Imponibile fiscale del mese'), f1('irpef', 'IRPEF del mese'), f1('pImpo', 'Imponibile da gennaio'), f1('pIrpef', 'IRPEF da gennaio')], bonus: [f1('bonus', 'Bonus avuti da gennaio')],
    contr1: !e('impo') ? 'Copia i numeri: controllo che stiano insieme.' : e('pImpo') && e('pImpo') < e('impo') ? '! L\'imponibile da gennaio non può essere più basso di quello del mese.' : e('irpef') > e('impo') ? '! L\'IRPEF non può superare l\'imponibile.' : e('pIrpef') && e('pIrpef') < e('irpef') ? '! L\'IRPEF da gennaio non può essere più bassa di quella del mese.' : '✓ I numeri stanno insieme.',
    // a dicembre i totali possono contenere già la tredicesima: dal cedolino non si capisce, quindi lo chiedo
    con13: b.t === 'Mensile' && mB === 12 && !ord.some((x) => x.tipo === 'Tredicesima' && mesePagato(x).slice(0, 4) === chiave.slice(0, 4)), tred: siNo(b.con13 ?? null, (k) => set({ bp: { ...U.bp, con13: k } })),
    a: tendina('a'), b: tendina('b'), c: tendina('c'), d: tendina('d'), net: [f1('lordo', 'Lordo, totale competenze'), f1('contr', 'Contributi a tuo carico'), f1('addiz', 'Addizionali, rata di un mese'), f1('netto', 'Netto in busta')],
    contr2: !e('lordo') || !e('netto') ? 'Copia lordo, contributi e netto: controllo se i conti tornano.' : e('lordo') - e('contr') < e('impo') - 1 ? '! Lordo meno contributi è più basso dell\'imponibile: controlla i numeri.' : resta < -1 ? '! Il netto è più alto di ' + euro(-resta) + ' €. C\'è un rimborso, un bonus o il 730? Scrivilo tra le voci di questo mese.' : 'Contributi: ' + String(r2(e('contr') / e('lordo') * 100)).replace('.', ',') + '% del lordo. ' + (resta > 0.01 ? 'Altre trattenute: ' + euro(resta) + ' €, le ripeto ogni mese.' : '✓ I conti tornano.'),
    vari: [f1('vari', 'Straordinari e turni, lordo'), f1('esenti', 'Rimborsi senza tasse, anche il 730')], premioT: pr.lordo && pr.m >= oggi().slice(0, 7) ? eu(pr.lordo) + ' € lordi a ' + nomeM(pr.m) : 'Nessuno previsto',
    premio: [vivo('Quanto, lordo', 'pr-l', pr.lordo ? eu(pr.lordo) : '', '€', (x) => setP({ lordo: Math.max(0, cent(x)) }), { ph: '0,00' }), vivo('Mese in cui arriva', 'pr-m', pr.m, '', (x) => setP({ m: x }), { t: 'month' })], tassa: [['n', 'Come lo stipendio'], [1, '1%'], [5, '5%'], [15, '15%']].map(([k, n]) => ({ n, ...chip(pr.tassa === k), pick: () => setP({ tassa: k }) })), usatiOn: pr.tassa === 15,
    usati: [vivo('Già tassati al 15% in quell\'anno', 'pr-u', pr.usati ? eu(pr.usati) : '', '€', (x) => setP({ usati: Math.max(0, cent(x)) }), { ph: '0,00' })], usatiN: 'Il 15% vale fino a ' + (pubb ? '800' : '1.500') + ' € l\'anno. La parte oltre paga come lo stipendio.',
    facol: [campo('Ferie residue', 'bp', 'ferie', 'ore'), campo('Permessi residui', 'bp', 'rol', 'ore'), campo('TFR maturato', 'bp', 'tfr', '€')],
    salva: () => {
      if (!chiave || !e('impo') || (!e('irpef') && !e('pIrpef') && !/\d/.test(b.irpef || ''))) return set({ toast: 'Servono mese, imponibile e IRPEF', prima: null });
      const c = (k) => cent(b[k] ?? ''), acc = dataValida(b.acc) ? b.acc : b.m + '-15', stessa = vivi(D.bustePaga).find((x) => x.mese === b.m && x.tipo === b.t), v = vivi(D.bustePaga).find((x) => x.id === b.id) || stessa, prima = ord.find((x) => x !== v && mesePagato(x).slice(0, 4) === chiave.slice(0, 4) && (x.accredito < acc || (x.accredito === acc && x.mese < b.m)));
      const da = !p.tutto && p.dal > b.m.slice(0, 5) + '01-01' ? p.dal : b.m.slice(0, 5) + '01-01', nuova = { ...(v || {}), id: v ? v.id : 'l-' + b.m + '-' + chiaveTesto(b.t), mese: b.m, tipo: b.t, accredito: acc, lordo: c('lordo'), contributi: c('contr'), imponibile: c('impo'), irpef: c('irpef'), addizionali: c('addiz'), netto: c('netto'), imponibileAnno: c('pImpo') || (prima ? prima.imponibileAnno : 0) + c('impo'), irpefAnno: c('pIrpef') || (prima ? prima.irpefAnno : 0) + c('irpef'), bonus: c('bonus'), vari: c('vari'), esenti: c('esenti'), con13: b.con13 == null ? undefined : b.con13, giorni: Math.max(1, Math.min(365, giorni(da, aggiungi(avanza(b.m + '-01', 1), -1)) + 1 - (p.tutto ? 0 : p.nonPag))), ferie: leggiImporto(b.ferie), permessi: leggiImporto(b.rol), tfr: c('tfr'), premio: v ? v.premio || 0 : 0, movimento: b.mov || '' };
      let l = metti('bustePaga', nuova); if (stessa && v !== stessa) l = l.map((x) => (x.id === stessa.id ? { ...x, via: true, mod: adesso() } : x));
      cambia({ bustePaga: l }, { screen: 'paga', annoP: 0, bp: BP0(), toast: 'Busta salvata' });
    }
  };
  return { pg, bp, pn, cg, np, z7 };
}
