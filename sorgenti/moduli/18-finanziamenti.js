// Finanziamenti: elenco, forma, rate una per una
const CAT_FORMA = { 'Auto e moto': 'auto', Casa: 'casa', 'Tasse e bollette': 'casa' };
const meseAnno = (d) => MESI[+d.slice(5, 7) - 1] + ' ' + d.slice(0, 4);
const NF0 = () => { const f = FORME.find((x) => !D.impostazioni.formeSpente.includes(x[1])) || FORME[0]; return { n: '', f: f[1], op: opzioniDi(f), v: { ini: '', r: '', n: '', pag: '', ant: '', fin: '', gia: '', ver: '', deb: '' }, pago: true, dove: 'altro', k: '', c: '', xls: false, letto: null, colle: null }; };
const opzioniDi = (f) => Object.fromEntries(Object.entries(f[4]).map(([k, v]) => [k, !!v]));
const finanziaDa = (p) => set({ screen: 'finnuovo', toast: '', nf: { ...NF0(), n: p.nome, k: p.conto, v: { ...NF0().v, ini: p.data, r: senzaZeri(p.centesimi) }, colle: p.ids } });
function pesoRate(f, me) {
  const pr = prossimaRata(f), s = vivi(D.salvadanai).find((x) => x.id === f.salvadanaio), C = conti_(), acc = f.maxi && f.fine === 'pago' && !f.maxiPagata && s && accesa(s) ? quotaMese(s, C, me) : 0, i = pr && f.forma !== 'quinto' && pr.data <= aggiungi(me.al, 31) ? pr.centesimi : 0;
  return { pr, s, sa: s ? C.salv.get(s.id) || 0 : 0, acc, i, pesa: i + acc };
}
function vistaFinanz(X) {
  const { me, i, conti, attive, salvad, C, o } = X, scr = U.screen, l = vivi(D.finanziamenti);
  if (!['finanz', 'finnuovo', 'fin'].includes(scr)) return { fi: {}, fd: {}, nf: {}, rt: {}, ex: {} };
  const N = 'inherit', scelte = (l_, v, f) => l_.map(([k, n]) => ({ n, ...chip(v === k), pick: () => f(k) })), via = (id) => () => cambia({ finanziamenti: togli('finanziamenti', id) }, { screen: 'finanz', toast: 'Finanziamento eliminato' });
  const fi = {
    tot: eu(l.reduce((t, f) => t + pesoRate(f, me).pesa, 0)), vuoto: !l.length, nuovo: () => set({ screen: 'finnuovo', nf: NF0(), toast: '' }), forme: vai('imposta'),
    lista: l.map((f) => { const p = pesoRate(f, me), y = forma(f.forma), rev = f.forma === 'revolving', pag = rev ? 0 : f.rate.filter((r) => r.pagata).length; return { $id: f.id, n: f.nome, d: y[0] + ' · ' + y[2].toLowerCase(), p: rev ? 0 : pag / Math.max(1, f.rate.length) * 100, pag: rev ? 'Debito ' + eu(f.debito) + ' €' : pag + (pag === 1 ? ' rata pagata di ' : ' rate pagate di ') + f.rate.length, i: eu(p.pesa), pross: (p.pr ? 'Prossima: ' + eu(p.pr.centesimi) + ' €, ' + giornoMese(p.pr.data) + '. ' : rev || f.maxi ? '' : '✓ Finito.') + (f.maxi ? (f.maxiPagata ? 'Maxi rata pagata.' : f.fine === 'pago' ? 'Maxi rata di ' + eu(f.maxi) + ' € a ' + meseAnno(f.maxiData) + '.' : 'Alla fine restituisci.') : ''), apri: () => set({ screen: 'fin', finId: f.id, vediP: false, tutteR: false, toast: '' }) }; })
  };

  // dettaglio
  const f = l.find((x) => x.id === U.finId); let fd = {}, rt = {};
  const salvaF = (o_, più = {}, ui = {}) => cambia({ finanziamenti: metti('finanziamenti', { ...f, ...o_ }), ...più }, ui);
  if (f && scr === 'fin') {
    const y = forma(f.forma), rev = f.forma === 'revolving', p = pesoRate(f, me), rate = perData(f.rate), pg = rate.filter((r) => r.pagata), res = rate.filter((r) => !r.pagata), tutte = rate.length, L = f.forma === 'leasing', ult = tutte ? rate[tutte - 1].data : o;
    const mv = (r) => (r && r.movimento ? D.movimenti.find((m) => m.id === r.movimento && !m.via) : null), stona = (r) => { const m = mv(r); return !!m && m.centesimi !== r.centesimi; };
    const segna = (r) => (r.pagata ? { ...r, pagata: '', movimento: '', anticipata: false } : { ...r, pagata: r.data > o ? o : r.data, anticipata: r.data > o });
    const conRate = (g) => f.rate.map(g), una = (r, g) => conRate((w) => (w.id === r.id ? g(w) : w));
    const riga = (r) => { const tardi = !r.pagata && r.data < o, nn = rate.indexOf(r) + 1, male = tardi || stona(r); return { $id: r.id, p: !!r.pagata, n: grande(meseAnno(r.data)), i: eu(r.centesimi), d: 'rata ' + nn + ' di ' + tutte + (r.pagata ? ' · pagata ' + (r.anticipata ? 'in anticipo, ' : '') + 'il ' + giornoMese(r.pagata) : tardi ? ' · non pagata, in ritardo' : ' · ' + giornoMese(r.data)) + (r.mano ? ' · cambiata da te' : '') + (stona(r) ? ' · il movimento dice ' + eu(mv(r).centesimi) + ' €' : ''), c: male ? 'var(--ros)' : 'var(--mute)', s: r.pagata ? '✓' : tardi ? '!' : '', bg: r.pagata ? 'var(--ink)' : tardi ? 'var(--ros)' : 'var(--bg)', bd: r.pagata ? 'var(--ink)' : tardi ? 'var(--ros)' : 'var(--mute)', et: (r.pagata ? 'Togli la spunta a ' : 'Segna pagata ') + meseAnno(r.data),
      segna: () => salvaF({ rate: una(r, segna) }, {}, { toast: r.pagata ? 'Rata di nuovo da pagare' : 'Rata segnata pagata, senza un movimento' }), apri: () => set({ foglio: 'rata', rtF: { id: r.id, i: eu(r.centesimi), d: r.data }, toast: '' }) }; };
    fd = {
      si: true, n: f.nome, forma: y[0] + ' · ' + y[2].toLowerCase(), pesa: eu(p.pesa), conBarra: p.acc > 0 && p.i > 0, barra: barra([['Rata', p.i, 'ink'], ['Per la maxi rata', p.acc, 'acc']], Math.max(1, p.pesa)), conLinea: tutte > 0,
      linea: [...barra([[pg.length + ' pagate', pg.length, 'ink', 0.2], [res.length + ' da pagare', res.length, 'gri', 0.2]], Math.max(1, tutte)).map((b) => ({ ...b, v: '' })), ...(f.maxi ? [{ t: L ? 'riscatto' : 'maxi', v: '', f: 0.22, bg: 'var(--acc)', fg: 'var(--on)', bd: '0' }] : [])], da: tutte ? meseAnno(rate[0].data) : '', a: rev ? 'fine non prevedibile' : meseAnno(f.maxi ? f.maxiData : ult),
      righe: [...(rev ? [['Debito di oggi', eu(f.debito) + ' €'], ['Prossima rata', giornoMese(f.prossima)]] : [['Già pagato in rate', eu(pg.reduce((t, r) => t + r.centesimi, 0)) + ' €'], ['Ancora da pagare in rate', eu(res.reduce((t, r) => t + r.centesimi, 0)) + ' €'], ['Ultima rata', meseAnno(ult)]]), ...(f.anticipo ? [['Anticipo già pagato', eu(f.anticipo) + ' €']] : []), ...(f.versato ? [['Versamento anticipato', eu(f.versato) + ' €']] : []), ...(f.forma === 'quinto' ? [['Trattenuta in busta', 'non tocca il conto']] : []), ['Categoria', X.nomeC(f.categoria) || 'nessuna'], ['Conto', f.conto ? X.nomeK(f.conto) : 'qualsiasi']].map(([n, v]) => ({ n, v, c: N })),
      maxi: !!f.maxi, maxiN: L ? 'Riscatto finale' : 'Maxi rata finale', maxiI: eu(f.maxi || 0), maxiD: !f.maxi ? '' : f.maxiPagata ? '✓ Pagata il ' + giornoMese(f.maxiPagata) + ' ' + f.maxiPagata.slice(0, 4) + '.' : 'Scade a ' + meseAnno(f.maxiData) + '. ' + (f.fine === 'pago' ? (p.acc ? 'Per arrivarci metti via ' + eu(p.acc) + ' € al mese.' : 'I soldi ci sono già o il salvadanaio è spento.') : 'Se restituisci non serve mettere via niente. Controlla prima che il contratto lo permetta.'),
      conFine: !!f.maxi && !f.maxiPagata, fine: scelte([['pago', L ? 'Riscatto' : 'Pago'], ['restituisco', 'Restituisco']], f.fine, (k) => salvaF({ fine: k }, p.s ? { salvadanai: metti('salvadanai', { ...p.s, acceso: k === 'pago' }) } : {}, { toast: k === 'pago' ? 'Torno a mettere via i soldi per la fine' : 'Non metto più via niente: la potenza di spesa sale' })),
      salv: f.fine === 'pago' && !!p.s && !f.maxiPagata, gia: eu(p.sa), dove: p.s ? 'Salvadanaio "' + p.s.nome + '", ' + (sulConto(p.s) ? 'su un conto dell\'app' : 'in un altro conto') : '', apriSalv: () => { const s = X.salvad.find((x) => x.id === f.salvadanaio); if (s) set({ screen: 'risparmi', toast: '', sf: { id: s.id, n: s.nome, o: eu(s.obiettivo), a: eu(p.sa), d: s.scadenza, m: s.quotaMia ? senzaZeri(s.mensile) : '', on: accesa(s), dove: s.dove || 'altro', sp: true, k: '' } }); },
      conRate: !rev, conPag: pg.length > 0, vediP: U.vediP, mostraP: () => set({ vediP: !U.vediP }), nomeP: U.vediP ? 'Nascondi le ' + pg.length + ' pagate' : 'Mostra le ' + pg.length + ' pagate', rate: [...(U.vediP ? pg : []), ...res.slice(0, U.tutteR ? 999 : 6)].map(riga), altre: res.length > 6, mostra: () => set({ tutteR: !U.tutteR }), nomeA: U.tutteR ? 'Mostra solo le prossime 6' : 'Mostra tutte le ' + res.length + ' da pagare', excel: () => set({ foglio: 'rateexcel', exF: null, toast: '' }),
      rev, debito: rev ? [vivo('Debito di oggi', 'fd-' + f.id, senzaZeri(f.debito), '€', (x) => salvaF({ debito: Math.max(0, cent(x)) }, {}, {})), vivo('Rata al mese', 'fr-' + f.id, senzaZeri(f.rata), '€', (x) => salvaF({ rata: Math.max(0, cent(x)) }, {}, {}))] : [], registra: p.pr && f.forma !== 'quinto' ? () => { const x = ripetute().find((z) => z.id === 'f-' + f.id); if (x) chiediPaga(x); } : null, via: via(f.id)
    };
    const z = U.rtF && f.rate.find((r) => r.id === U.rtF.id);
    if (z && U.foglio === 'rata') {
      const c = Math.abs(cent(U.rtF.i)), d = U.rtF.d, m = mv(z), dopoP = f.rate.filter((r) => r.pagata && r.id !== z.id && r.data >= z.data && !r.mano).length, fatto = (o_, toast, più = {}) => salvaF(o_, più, { foglio: '', rtF: null, toast });
      rt = {
        titolo: 'Rata di ' + meseAnno(z.data), aperta: !z.pagata, campi: [campo('Importo', 'rtF', 'i', '€'), campo('Data', 'rtF', 'd', '', { t: 'date' })],
        nota: z.pagata ? 'È già pagata. Qui cambi l\'elenco e i totali del finanziamento. I movimenti e il saldo restano uguali.' : 'Puoi cambiare solo questa rata, oppure anche quelle dopo ancora da pagare.',
        mov: m ? (c && c !== m.centesimi ? '! Il movimento del ' + giornoMese(m.data) + ' dice ' + eu(m.centesimi) + ' €. Se viene dalla banca, la cifra giusta è quella.' : '✓ Uguale al movimento del ' + giornoMese(m.data) + ': ' + eu(m.centesimi) + ' €') : '', movC: m && c && c !== m.centesimi ? 'var(--ros)' : 'var(--line)',
        salva: () => (!c || !dataValida(d) ? set({ toast: 'Scrivi importo e data', prima: null }) : z.pagata && !z.anticipata && d > o ? set({ toast: 'È già pagata: la data non può essere futura', prima: null }) : fatto({ rate: una(z, (r) => ({ ...r, centesimi: c, data: d, mano: true, ...(r.pagata && !r.movimento && !r.anticipata ? { pagata: d } : {}) })) }, z.pagata ? 'Rata pagata cambiata' : 'Rata cambiata')),
        nomeTutte: z.pagata ? 'Cambia anche le pagate dopo questa' : 'Cambia l\'importo da qui in poi', conTutte: !z.pagata || dopoP > 0,
        tutte: () => (!c ? set({ toast: 'Scrivi un importo', prima: null }) : fatto({ rate: conRate((r) => (!!r.pagata === !!z.pagata && r.data >= z.data && (r.id === z.id || !r.mano) ? { ...r, centesimi: c } : r)) }, (z.pagata ? 'Cambiate le pagate da ' : 'Cambiate tutte le rate da ') + meseAnno(z.data))),
        oggi: () => { const x = { fin: f.id, rata: z.id, nome: f.nome, tipo: 'spesa', centesimi: c || z.centesimi, conto: f.conto, categoria: f.categoria, ogniMesi: 1, prossima: z.data, genere: 'rata' }; if (f.forma === 'quinto') return fatto({ rate: una(z, (r) => ({ ...r, pagata: o, anticipata: true })) }, 'Rata pagata in anticipo, oggi'); registraPagamento(x, o, { rtF: null, toast: 'Rata pagata oggi, in anticipo' }); },
        fondo: () => { const nd = avanza(ult, 1, +rate[0].data.slice(8)), s = p.s; fatto({ rate: una(z, (r) => ({ ...r, data: nd, mano: true })), ...(f.maxi ? { maxiData: avanza(f.maxiData, 1) } : {}) }, 'Spostata a ' + meseAnno(nd), s ? { salvadanai: metti('salvadanai', { ...s, scadenza: avanza(s.scadenza, 1) }) } : {}); },
        segna: () => fatto({ rate: una(z, segna) }, z.pagata ? 'Rata di nuovo da pagare' : 'Rata segnata pagata'), nomeSegna: z.pagata ? 'Segna come da pagare' : 'Segna come già pagata, senza movimento'
      };
    }
  }

  // file con le rate
  const E = U.exF, ex = {
    p1: !E || !E.rate, p2: !!(E && E.rate), err: (E && E.err) || '', torna: () => set({ exF: null }), file: (e) => leggiRate(e.target.files[0], e.target), modello: scaricaModello,
    col: [['Data', 'Quando scade la rata', 'Serve'], ['Importo', 'Quanto paghi quel mese', 'Serve'], ['Pagata', 'sì oppure no. Se è vuota, le scadute sono pagate', 'Facoltativa'], ['Nota', 'Scrivi "Maxi rata" sull\'ultima riga, se c\'è', 'Facoltativa']].map(([n, d, v]) => ({ n, d, v }))
  };
  if (ex.p2) {
    const r = E.rate, p = r.filter((x) => x.pagata).length;
    Object.assign(ex, {
      letto: '✓ File letto: ' + r.length + (r.length === 1 ? ' rata' : ' rate') + (E.maxi ? ' e una cifra finale' : '') + (E.scartate ? '. ' + E.scartate + ' righe senza data o importo saltate' : ''),
      esito: [['Prima rata', meseAnno(r[0].data)], ['Ultima rata', meseAnno(r[r.length - 1].data)], ['Già pagate', p + ' di ' + r.length], ['Totale delle rate', eu(r.reduce((t, x) => t + x.centesimi, 0)) + ' €'], ...(E.maxi ? [['Cifra finale, ' + meseAnno(E.maxi.data), eu(E.maxi.centesimi) + ' €']] : [])].map(([n, v]) => ({ n, v, c: N })),
      usa: () => {
        if (scr === 'finnuovo') { const n = U.nf; return set({ foglio: '', exF: null, nf: { ...n, letto: { rate: r }, op: { ...n.op, ...(E.maxi && 'fin' in n.op ? { fin: true } : {}) }, v: { ...n.v, ini: r[0].data, n: String(r.length), pag: String(p), r: senzaZeri(r[0].centesimi), ...(E.maxi ? { fin: senzaZeri(E.maxi.centesimi) } : {}) } }, toast: 'Elenco letto: ' + r.length + ' rate', prima: null }); }
        // le rate già collegate a un movimento restano collegate, se la data è la stessa
        const vecchie = new Map(f.rate.filter((x) => x.movimento).map((x) => [x.data.slice(0, 7), x])), rate = r.map((x) => { const v = vecchie.get(x.data.slice(0, 7)); return v ? { ...x, pagata: v.pagata, movimento: v.movimento } : x; });
        salvaF({ rate, ...(E.maxi ? { maxi: E.maxi.centesimi, maxiData: E.maxi.data, fine: f.fine || 'pago' } : {}) }, {}, { foglio: '', exF: null, toast: 'Elenco sostituito: ' + r.length + ' rate' });
      }
    });
  }

  // nuovo finanziamento
  let nf = {};
  if (scr === 'finnuovo') {
    const n = U.nf || NF0(), vive = FORME.filter((x) => !i.formeSpente.includes(x[1])), fo = vive.find((x) => x[1] === n.f) || vive[0], v = n.v, op = fo[1] === n.f ? n.op : opzioniDi(fo), ora_ = () => U.nf || n, setN = (o_) => set({ nf: { ...ora_(), f: fo[1], op: ora_().f === fo[1] ? ora_().op : op, ...o_ } }), setV = (o_) => setN({ v: { ...ora_().v, ...o_ } }), scegli = (x) => set({ nf: { ...n, f: x[1], op: opzioniDi(x), c: '' } });
    const rev = fo[1] === 'revolving', can = ['leasing', 'noleggio'].includes(fo[1]), qu = fo[1] === 'quinto', okD = dataValida(v.ini), nR = Math.min(600, Math.max(0, Math.round(leggiImporto(v.n)))), c = Math.abs(cent(v.r)), attesoP = okD ? rateScadute(v.ini, nR, o) : 0, pag = Math.min(nR, v.pag.trim() ? Math.max(0, Math.round(leggiImporto(v.pag))) : attesoP);
    const rate = rev || !okD ? [] : n.letto ? n.letto.rate : pianoRate(v.ini, nR, c, pag), ult = rate.length ? rate[rate.length - 1].data : o, res = rate.filter((r) => !r.pagata), pr = res[0], mD = avanza(ult, 1), mx = op.fin && n.pago ? cent(v.fin) : 0, dS = aggiungi(mD.slice(0, 8) + '01', -1), usato = salvad.find((s) => s.id === n.dove), gia = usato ? C.salv.get(usato.id) || 0 : cent(v.gia), acc = mx && dS > o ? Math.round(quotaPerMese(mx, gia, mesiDa(me.dal, dS))) : 0, ora = rev ? c : pr && !qu && pr.data <= aggiungi(me.al, 31) ? pr.centesimi : 0;
    const cN = (l_, k, u, x = {}) => base({ l: l_, u: u || '', v: v[k], ph: u ? '0,00' : '', set: (e) => setV({ [k]: e.target.value }), ...x }), cat = n.c || CAT_FORMA[fo[0]] || (attive.find((a) => a.id === 'svago') || attive[0] || {}).id, conto = n.k || contoPer('spesa');
    const OP = { ant: ['Anticipo iniziale', 'Già pagato: conta nel costo totale, non nel mese'], fin: [can ? 'Riscatto finale' : 'Maxi rata finale', 'Una cifra alta il mese dopo l\'ultima rata'], var: ['La rata può cambiare', 'Se dalla banca arriva una rata diversa, chiedo se aggiornare le successive'], ver: ['Versamento anticipato', 'Una cifra già versata in più. Poi scrivi la rata nuova che ti dà la finanziaria'] };
    nf = {
      cat: [...new Set(vive.map((x) => x[0]))].map((k) => ({ n: k, ...chip(k === fo[0]), pick: () => scegli(vive.find((x) => x[0] === k)) })), forme: vive.filter((x) => x[0] === fo[0]).map((x) => ({ n: x[2], ...chip(x === fo), pick: () => scegli(x) })), des: fo[3],
      nome: [base({ l: 'Nome', v: n.n, ph: 'Es. ' + { 'Auto e moto': 'Auto nuova', Casa: 'Mutuo', Acquisti: 'Telefono', Prestiti: 'Prestito', Studio: 'Università', 'Tasse e bollette': 'Bolletta del gas' }[fo[0]], set: (e) => setN({ n: e.target.value }) })],
      campi: rev ? [cN('Debito di oggi', 'deb', '€'), cN('Rata al mese', 'r', '€'), cN('Prossima rata il', 'ini', '', { t: 'date' })] : [cN('Prima rata il', 'ini', '', { t: 'date' }), cN(can ? 'Canone' : 'Rata', 'r', '€'), cN(can ? 'Quanti canoni' : 'Quante rate', 'n', '', { im: 'numeric' }), cN('Già pagate', 'pag', '', { im: 'numeric', ph: okD && nR ? String(attesoP) : '' })],
      conCat: !qu, cats: scelte(attive.map((a) => [a.id, a.nome]), cat, (k) => setN({ c: k })), conti: scelte(conti.map((k) => [k.id, k.nome]), conto, (k) => setN({ k })), conConti: conti.length > 1 && !qu,
      opz: Object.keys(fo[4]).map((k) => { const on = !!op[k]; return { $id: k, sw: [inter(OP[k][0], OP[k][1], on, () => setN({ op: { ...op, [k]: !on } }), 'Sì', 'No')], conCampi: on && k !== 'var', campi: k === 'fin' ? [cN('Importo', 'fin', '€'), ...(n.pago && !usato ? [cN('Già da parte', 'gia', '€')] : [])] : [cN('Importo', k, '€')], conFine: on && k === 'fin', fine: scelte([[true, can ? 'Riscatto' : 'Pago'], [false, 'Restituisco']], n.pago, (x) => setN({ pago: x })), conDove: on && k === 'fin' && n.pago && (gia > 0 || !!usato || salvad.length > 0), dove: scelte([['altro', 'In un altro conto'], ['conto', 'Su un conto dell\'app'], ...salvad.filter(accesa).map((x) => [x.id, 'Salvadanaio: ' + x.nome])], n.dove, (x) => setN({ dove: x })), nota: n.dove === 'conto' ? 'Li tolgo da "Disponibile": non li spendi per sbaglio.' : n.dove === 'altro' ? 'I conti dell\'app non cambiano.' : 'Uso quel salvadanaio, senza crearne uno nuovo.' }; }),
      conRate: !rev, elenco: scelte([[false, 'Lo crea l\'app'], [true, 'Lo carico da un file']], n.xls, (x) => setN({ xls: x, letto: x ? n.letto : null })), excel: n.xls, apriExcel: () => set({ foglio: 'rateexcel', exF: null, toast: '' }),
      elencoNota: n.xls ? (n.letto ? '✓ Elenco letto dal file: ' + rate.length + ' rate, ' + (rate.length - res.length) + ' già pagate.' : 'Usa il piano della finanziaria: bastano la data e l\'importo di ogni rata.') : rate.length ? rate.length + ' rate da ' + eu(c) + ' €, da ' + meseAnno(rate[0].data) + ' a ' + meseAnno(ult) + '. Dopo aver salvato puoi cambiarle una per una.' : 'Scrivi la data della prima rata e il numero di rate.',
      pesa: eu(ora + acc), conBarra: ora > 0 && acc > 0, barra: barra([[can ? 'Canone' : 'Rata', ora, 'ink'], ['Da parte per la fine', acc, 'acc']], Math.max(1, ora + acc)),
      righe: (rev ? [['Durata minima', c ? 'almeno ' + Math.ceil(cent(v.deb) / c) + ' mesi' : '—']] : [['Rate pagate', (rate.length - res.length) + ' di ' + rate.length], ...(rate.length ? [['Ultima rata', meseAnno(ult)]] : []), ['Ancora da pagare in rate', eu(res.reduce((t, r) => t + r.centesimi, 0)) + ' €'], ...(op.fin ? [[can ? 'Riscatto' : 'Maxi rata', n.pago ? eu(cent(v.fin)) + ' €' : 'restituisci, 0 €']] : []), ...(qu ? [['Trattenuta in busta', eu(c) + ' €']] : [])]).map(([a, b]) => ({ n: a, v: b, c: N })),
      nota: rev ? 'Il minimo non conta interessi e spese nuove. L\'app aggiorna il debito, non promette una data.' : qu ? 'Lo stipendio arriva già ridotto: togliere ancora la rata la conterebbe due volte.' : !rate.length ? 'Completa i dati per vedere quanto pesa.' : !pr ? 'Tutte le rate sono pagate.' : !ora ? 'Le rate non sono ancora iniziate. Da ' + meseAnno(pr.data) + ' peserà ' + eu(pr.centesimi) + ' € al mese.' : 'Dopo ' + meseAnno(mx ? mD : ult) + ' si liberano ' + eu(ora + acc) + ' € al mese.',
      salva: () => {
        if (!n.n.trim() || !okD || !c || (rev ? !cent(v.deb) : !rate.length)) return set({ toast: rev ? 'Scrivi nome, debito, rata e data' : 'Scrivi nome, prima rata, importo e numero di rate', prima: null });
        const id = nuovoId('f'), nuovi = {}; let sal = usato && mx ? usato.id : '';
        if (mx && !usato) { sal = nuovoId('s'); nuovi.salvadanai = metti('salvadanai', { id: sal, nome: (can ? 'Riscatto ' : 'Maxi rata ') + n.n.trim(), obiettivo: mx, saldo: gia, saldoFermo: n.dove === 'conto' ? gia : 0, scadenza: dS > o ? dS : mD, acceso: true, dove: n.dove, mensile: acc, nato: o, finanziamento: id }); }
        const x = { id, nome: n.n.trim(), forma: fo[1], conto: qu ? null : conto, categoria: qu ? '' : cat, chi: 'banca', anticipo: op.ant ? cent(v.ant) : 0, versato: op.ver ? cent(v.ver) : 0, variabile: !!op.var, rate: rate.map((r) => ({ ...r })), rata: c, debito: rev ? cent(v.deb) : 0, prossima: rev ? v.ini : '', giorno: +v.ini.slice(8), maxi: op.fin ? cent(v.fin) : 0, maxiData: op.fin ? mD : '', maxiPagata: '', fine: op.fin ? (n.pago ? 'pago' : 'restituisco') : '', salvadanaio: sal };
        // rate già scritte tra i movimenti: le collego, così non contano come spese di ogni giorno
        const presi = [], liberi = vivi(D.movimenti).filter((m) => m.tipo === 'spesa' && !fissa(m) && !m.tassa && (!x.conto || m.conto === x.conto));
        if (!rev && !qu) x.rate = x.rate.map((r) => { const m = liberi.find((y) => !presi.some((p) => p.id === y.id) && y.centesimi === r.centesimi && Math.abs(giorni(y.data, r.data)) <= 10 && ((n.colle || []).includes(y.id) || stesso(y.nome, x.nome) || r.centesimi >= 5000)); if (!m) return r; presi.push({ ...m, finanziamento: id, scadenza: r.data, categoria: cat, una: undefined }); return { ...r, pagata: m.data, movimento: m.id }; });
        if (presi.length) nuovi.movimenti = metti('movimenti', ...presi);
        cambia({ finanziamenti: metti('finanziamenti', x), ...nuovi }, { finId: id, screen: 'fin', nf: null, vediP: false, tutteR: false, toast: presi.length ? 'Salvato: collegate ' + presi.length + ' rate già pagate' : 'Finanziamento salvato' });
      }
    };
  }
  return { fi, fd, nf, rt, ex };
}
async function leggiRate(file, campo_) {
  if (!file) return;
  try { const r = rateDaFile(await leggiFile(file), oggi()); set({ exF: r || { err: 'Non trovo le colonne Data e Importo. Usa il modello: basta una riga per ogni rata.' } }); } catch (e) { set({ exF: { err: e.message && !/undefined|null|not a|cannot/i.test(e.message) ? e.message : 'Non riesco a leggere questo file. Salvalo in formato Excel o CSV.' } }); }
  if (campo_) campo_.value = '';
}
// Modello da compilare: un CSV si apre con Excel, Numeri e Google Fogli
function scaricaModello() { scaricaTesto('Modello-piano-rate.csv', '\uFEFFData;Importo;Pagata;Nota\r\n15/01/2027;200,00;No;Riga di esempio: cancellala\r\n', 'text/csv'); set({ toast: 'Modello scaricato: aprilo con Excel o Numeri', prima: null }); }
async function scaricaTesto(nome, testo, tipo) {
  if (suIphone()) { try { const file = new File([testo], nome, { type: tipo }); if (navigator.canShare && navigator.canShare({ files: [file] })) return await navigator.share({ files: [file] }); } catch (e) { if (e && e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([testo], { type: tipo })); a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
