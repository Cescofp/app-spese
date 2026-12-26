// Stipendio: disponibile, avvisi prima di una scadenza, potenza di spesa e resoconto di fine mese
const riga_ = (n, c, segno = '') => ({ n, v: (segno ? segno + ' ' : c < 0 ? '− ' : '') + eu(Math.abs(c)) + ' €', c: segno === '−' ? 'var(--ros)' : segno === '+' ? 'var(--ver)' : 'inherit' });
const toni = { ink: ['var(--ink)', 'var(--bg)', '0'], acc: ['var(--acc)', 'var(--on)', '0'], vuo: ['var(--bg)', 'var(--ink)', '1.5px solid var(--ink)'], gri: ['var(--line)', 'var(--ink)', '0'] };
// Una barra divisa in pezzi: [nome, centesimi, tono, da quale parte del totale si scrive il nome]
function barra(l, tot) {
  const cifra = (c) => (c % 100 ? eu(c) : eu(c).slice(0, -3));
  return l.filter((x) => x[1] > 0).map(([t, v, tono, min]) => { const p = v / tot, [bg, fg, bd] = toni[tono]; return { t: p > (min || 0.17) ? t : '', v: p > 0.1 ? cifra(v) + (p > 0.17 ? ' €' : '') : '', f: Math.max(0.05, p).toFixed(3), bg, fg, bd }; });
}
const rinviato = (k) => vivi(D.rinvii).some((x) => x.id === k && x.fino > oggi());
function rinvia(k, fino, toast) { // gli avvisi chiusi si dimenticano dopo 60 giorni
  const vecchi = vivi(D.rinvii).filter((x) => x.mod < new Date(Date.now() - 60 * GIORNO).toISOString() && x.fino < oggi()).map((x) => ({ ...x, via: true }));
  cambia({ rinvii: metti('rinvii', { id: k, fino }, ...vecchi) }, { toast });
}

function vistaDenaro({ tot, disp, via, fondi, fermi, Q, salvad, C }) {
  return { di: {
    disp: eu(disp), via: eu(via), conVia: via > 0, neg: disp < 0, fondi: [...Q.lunghe.filter((x) => x.messo).map((x) => riga_(x.r.nome, x.messo, '−')), ...fondi.map((x) => riga_(x.c.nome, x.v, '−')), ...fermi.map((x) => riga_(x.s.nome + ', sul conto', x.v, '−'))].map((x) => ({ ...x, c: 'inherit' })),
    risp: salvad.map((s) => ({ s, v: C.salv.get(s.id) - Math.max(0, C.fermi.get(s.id)) })).filter((x) => x.v > 0).map((x) => riga_(x.s.nome, x.v)), conRisp: salvad.some((s) => C.salv.get(s.id) - Math.max(0, C.fermi.get(s.id)) > 0), sul: eu(tot)
  } };
}

// Registra il pagamento di una ricorrenza o di una rata
function registraPagamento(x, data = oggi(), ui = {}) {
  if (x.tipo === 'entrata') { // un'entrata chiede sempre che cosa è: apro il modulo già scritto
    const u = vivi(D.movimenti).filter((m) => m.ricorrenza === x.id && m.genere).sort((a, b) => (a.data < b.data ? 1 : -1))[0], d = u ? daEntrata(u) : { g: STIP.test(x.nome) ? 'stip' : '' };
    set({ simX: null });
    return apriNuovo({ t: 'entrata', imp: eu(x.centesimi), chi: x.nome, k: x.conto || contoPer('entrata'), g: d.g, dich: d.dich || '', sq: VOCI_S[d.sq] ? d.sq : '', mm: d.g === 'stip' && !VOCI_S[d.sq] ? 'q' : '', ric: x.id });
  }
  const maxi = x.genere === 'maxi', m = { id: nuovoId('m'), data, tipo: x.tipo, centesimi: x.centesimi, conto: x.conto || ultimoConto(), versoConto: null, nome: x.nome, descrizione: '', categoria: x.tipo === 'spesa' ? x.categoria || '' : '', nota: '', origine: 'ricorrenza', impronta: null, ricorrenza: x.fin ? null : x.id, finanziamento: x.fin || undefined, una: maxi || undefined, scadenza: x.prossima, collegato: null, quotaPersonale: null };
  const n = { movimenti: metti('movimenti', m) };
  if (x.fin) {
    const f = D.finanziamenti.find((y) => y.id === x.fin); n.finanziamenti = metti('finanziamenti', rataPagata(f, x.rata, m));
    const s = maxi && D.salvadanai.find((y) => y.id === f.salvadanaio && !y.via), fermo = s ? conti_().fermi.get(s.id) || 0 : 0;
    if (s) n.salvadanai = metti('salvadanai', { ...s, acceso: false });
    if (fermo > 0) n.movimenti = metti('movimenti', m, { ...m, id: nuovoId('m'), tipo: 'giroconto', centesimi: fermo, conto: s.id, versoConto: m.conto, nome: 'Usati per la maxi rata', categoria: '', origine: 'fondo', fermo: 'libera', finanziamento: undefined, una: undefined, scadenza: undefined });
  } else n.ricorrenze = metti('ricorrenze', dopoPaga(D.ricorrenze.find((y) => y.id === x.id), m));
  cambia(n, { foglio: '', simX: null, toast: x.nome + ': registrata', ...ui });
}
// La stessa spesa già scritta: nome o importo uguale, vicino alla scadenza, non ancora collegata
function simile(x) {
  const da = aggiungi(x.prossima, x.ogniMesi > 1 ? -40 : -15);
  return vivi(D.movimenti).filter((m) => m.tipo === x.tipo && !fissa(m) && !m.tassa && m.data >= da && (stesso(m.nome, x.nome) || m.centesimi === x.centesimi) && (!x.conto || m.conto === x.conto || stesso(m.nome, x.nome))).sort((a, b) => Math.abs(giorni(a.data, x.prossima)) - Math.abs(giorni(b.data, x.prossima)))[0] || null;
}
const chiediPaga = (x) => { const y = simile(x); if (y) return set({ foglio: 'simile', simX: x, simY: y.id, toast: '' }); registraPagamento(x); };
const nomeGiorno = (d) => { const n = giorni(oggi(), d); return n < -1 ? 'in ritardo di ' + -n + ' giorni' : n === -1 ? 'ieri' : n === 0 ? 'oggi' : n === 1 ? 'domani' : n === 2 ? 'dopodomani' : 'tra ' + n + ' giorni'; };

function vistaAvvisi({ RIC, C, i, o, nomeK, nomeC, attive, conti }) {
  const pre = Math.max(0, Math.round(i.preavviso)), l = [];
  for (const x of RIC) {
    const n = giorni(o, x.prossima), io = x.chi === 'io', k = x.id + '-' + x.prossima, conto = nomeK(x.conto), saldo = C.saldi.get(x.conto);
    if (x.tipo === 'entrata' || n > pre) continue;
    const base_ = { $id: k, t: x.nome, i: eu(x.centesimi) }, q = nomeGiorno(x.prossima) + ', ' + giornoMese(x.prossima);
    if (io && !rinviato('av-' + k)) l.push({ ...base_, d: (n < 0 ? 'Era da pagare il ' + giornoMese(x.prossima) : 'Da pagare ' + q) + '. L\'hai già pagata?', paga: () => chiediPaga(x), pagaN: 'Pagata', altro: () => rinvia('av-' + k, aggiungi(o, 1), 'Te lo ricordo domani. La scadenza non cambia'), altroN: 'Rimanda a domani' });
    else if (!io && n >= -2 && !rinviato('av-' + k)) l.push({ ...base_, d: (n < 0 ? 'Doveva uscire da sola il ' + giornoMese(x.prossima) : 'Esce da sola ' + q) + '. ' + (saldo == null ? '' : saldo >= x.centesimi ? 'Su ' + conto + ' i soldi bastano.' : 'Su ' + conto + ' mancano ' + eu(x.centesimi - saldo) + ' €.'), altro: () => rinvia('av-' + k, '9999-12-31', 'Promemoria chiuso'), altroN: 'Ho capito' });
    else if (!io && n < -2 && !rinviato('at-' + k)) l.push({ ...base_, d: 'Doveva uscire il ' + giornoMese(x.prossima) + '. Si collega da sola con il prossimo file della banca, oppure registrala adesso.', paga: () => chiediPaga(x), pagaN: 'Registra adesso', altro: () => rinvia('at-' + k, aggiungi(o, 15), 'Va bene: aspetto il file della banca'), altroN: 'Aspetto il file' });
  }
  // foglio "c'è già una spesa simile"
  const sx = U.simX, sy = U.foglio === 'simile' && D.movimenti.find((m) => m.id === U.simY), si = !sx || !sy ? {} : {
    n: sy.nome, i: eu(sy.centesimi), d: perEsteso(sy.data) + ' · ' + nomeK(sy.conto), nuova: eu(sx.centesimi), altra: () => registraPagamento(sx),
    stessa: () => {
      const m = { ...sy, scadenza: sx.prossima, categoria: sy.categoria || sx.categoria || '', ...(sx.fin ? { finanziamento: sx.fin } : { ricorrenza: sx.id }) };
      cambia({ movimenti: metti('movimenti', m), ...(sx.fin ? { finanziamenti: metti('finanziamenti', rataPagata(D.finanziamenti.find((f) => f.id === sx.fin), sx.rata, m)) } : { ricorrenze: metti('ricorrenze', dopoPaga(D.ricorrenze.find((r) => r.id === sx.id), m)) }) }, { foglio: '', simX: null, toast: 'Collegata: la spesa resta una sola' });
    }
  };
  // foglio di una ricorrenza
  const q = U.rcF, setQ = (x) => set({ rcF: { ...U.rcF, ...x } }), r0 = q && D.ricorrenze.find((r) => r.id === q.id), scelte = (l_, v, k) => l_.map(([a, n]) => ({ n, ...chip(v === a), pick: () => setQ({ [k]: a }) }));
  const rc = !q || !r0 ? {} : {
    titolo: q.n || 'Ricorrenza', campi: [campo('Nome', 'rcF', 'n', ''), campo('Importo', 'rcF', 'i', '€'), campo('Prossima data', 'rcF', 'd', '', { t: 'date' }), campo('Finisce il (facoltativo)', 'rcF', 'f', '', { t: 'date' })], spesa: r0.tipo !== 'entrata',
    chi: scelte([['io', 'Pago io'], ['banca', 'Paga la banca da sola']], q.chi, 'chi'), notaChi: notaChi(q.chi, i.preavviso), tipo: scelte([['fissa', 'Spesa fissa'], ['abb', 'Abbonamento'], ['assic', 'Assicurazione'], ['tassa', 'Tassa']], q.ge, 'ge'), freq: scelte([1, 2, 3, 6, 12].map((m) => [m, grande(FREQ[m])]), q.m, 'm'), conti: scelte(conti.map((c) => [c.id, c.nome]), q.k, 'k'), cats: scelte(attive.map((c) => [c.id, c.nome]), q.c, 'c'), varia: [inter('L\'importo cambia ogni volta', 'Per esempio luce e gas', q.v, () => setQ({ v: !q.v }), 'Sì', 'No')],
    lunga: r0.tipo !== 'entrata' && q.m > 1 && cent(q.i) ? 'Nel mese pesa ' + eu(cent(q.i) / q.m) + ' €. L\'app li mette in un fondo, poi il pagamento da ' + eu(cent(q.i)) + ' € esce da lì.' : '',
    salva: () => {
      if (!q.n.trim() || !cent(q.i) || !dataValida(q.d)) return set({ toast: 'Scrivi nome, importo e data', prima: null });
      const x = { ...r0, nome: q.n.trim(), centesimi: Math.abs(cent(q.i)), prossima: q.d, giorno: q.d === r0.prossima ? r0.giorno : +q.d.slice(8), fine: dataValida(q.f) ? q.f : null, ogniMesi: q.m, chi: q.chi, genere: q.ge, conto: q.k || null, categoria: r0.tipo === 'entrata' ? '' : q.c, variabile: q.v };
      if (q.m > 1 && r0.ogniMesi === 1) x.fondoDal = '';
      cambia({ ricorrenze: metti('ricorrenze', x) }, { foglio: '', toast: 'Ricorrenza salvata' });
    },
    adesso: () => { const x = RIC.find((y) => y.id === q.id); if (x) chiediPaga(x); }, salta: () => cambia({ ricorrenze: metti('ricorrenze', dopoPaga(r0, null)) }, { foglio: '', toast: 'Spostata alla prossima data' }), via: () => cambia({ ricorrenze: togli('ricorrenze', q.id) }, { foglio: '', toast: 'Ricorrenza eliminata' })
  };
  return { avvisi: l, conAvvisi: l.length > 0, si, rc };
}
const notaChi = (c, g) => (c === 'io' ? 'In Home trovi "Pagata" e "Rimanda a domani", da ' + numeroCorto(g) + ' giorni prima.' : 'In Home trovi solo un promemoria. La spesa si registra quando arriva dal file della banca.');
const apriRicorrenza = (r) => set({ foglio: 'ricor', toast: '', rcF: { id: r.id, n: r.nome, i: eu(r.centesimi), d: r.prossima, f: r.fine || '', m: r.ogniMesi, chi: r.chi || 'banca', ge: r.genere || 'fissa', k: r.conto || '', c: r.categoria || '', v: !!r.variabile } });

function vistaPotenza({ C, me, Q, R, attive, salvad }) {
  const som = (l) => l.reduce((t, x) => t + x.c, 0), risp = salvad.filter((s) => accesa(s) && s.scadenza).map((s) => ({ s, c: quotaMese(s, C, me) })).filter((x) => x.c > 0), ris = som(risp);
  const BT = attive.reduce((t, c) => t + Q.quotaG(c.id), 0), B0 = attive.reduce((t, c) => t + Q.quotaFerma(c.id), 0), extra = Q.kq > 1 ? BT - B0 : 0;
  const pot = Q.stip - som(Q.fisse) - som(Q.rate) - som(Q.lunghe) - ris + extra, resta = Q.sec - extra, diff = BT - pot, sup = Q.quotaG('cibo'), nG = R.totale;
  if (!['home', 'stip', 'guida', 'reso'].includes(U.screen)) return { sp: { pot: eu(pot) }, potenza: pot };
  const minus = (n, c) => ({ ...riga_(n, c, '−') }), nomi = (l) => l.map((x) => x.r.nome.toLowerCase()).slice(0, 4).join(', ') + (l.length > 4 ? ' e altre ' + (l.length - 4) : '');
  return { potenza: pot, sp: {
    conStip: Q.stip > 0, senzaStip: !Q.stip, pot: eu(pot), neg: pot < 0, sett: eu(Math.max(0, pot) / nG * 7), giorno: eu(Math.max(0, pot) / nG), resta: resta > 0 ? eu(resta) : '',
    barra: barra([['Fisse', som(Q.fisse), 'ink'], ['Rate', som(Q.rate), 'gri', 0.09], ['Da parte', som(Q.lunghe) + ris, 'vuo'], ['Puoi spendere', Math.max(0, pot), 'acc', 0.25]], Math.max(1, Q.stip + extra)),
    righe: [riga_(Q.stipPrevisto ? 'Entrate di un mese normale' : 'Stipendio', Q.stip, '+'), ...(extra > 0 ? [riga_('Seconda entrata, parte nelle quote', extra, '+')] : []), ...(Q.fisse.length ? [minus('Spese fisse: ' + nomi(Q.fisse), som(Q.fisse))] : []), ...Q.rate.map((x) => minus(x.f.nome, x.c)), ...Q.lunghe.filter((x) => x.c).map((x) => minus('Fondo ' + x.r.nome + ', ' + eu(x.r.centesimi) + ' € ' + FREQ[x.r.ogniMesi], x.c)), ...risp.map((x) => minus('Salvadanaio ' + x.s.nome, x.c))],
    uso: barra([['Supermercato', sup, 'acc', 0.3], ['Tutto il resto', Math.max(0, BT - sup), 'gri']], Math.max(1, BT)), conUso: BT > 0, quote: attive.filter((c) => Q.quotaG(c.id) > 0).map((c) => riga_(c.id === 'cibo' ? c.nome + ', cioè il supermercato' : c.nome, Q.quotaG(c.id))),
    esito: !BT ? 'Scrivi una quota per ogni categoria: qui vedi se ci stanno.' : diff > 50 ? '! Le quote di ogni giorno sommano ' + eu(BT) + ' €: superano la potenza di spesa di ' + eu(diff) + ' €. Abbassa una quota o spegni un salvadanaio.' : diff < -50 ? '✓ Le quote di ogni giorno sommano ' + eu(BT) + ' €. Restano ' + eu(-diff) + ' € senza una quota.' : '✓ Le quote di ogni giorno sommano ' + eu(BT) + ' € e ci stanno.', bd: diff > 50 ? 'var(--ros)' : 'var(--ink)',
    entrate: Q.nel.filter((m) => m.tipo === 'entrata').map((m) => riga_(m.nome + ', ' + giornoMese(m.data) + (genereE(m) === 'sec' ? ' · seconda entrata' : genereE(m) === 'stip' ? (dentroE(m) ? ' · dentro ' + eu(dentroE(m)) + ' € a parte' : '') : m.voce ? ' · a parte' : ' · una volta sola'), m.centesimi, '+')), nienteE: !Q.nel.some((m) => m.tipo === 'entrata'),
    cambia: vaiDa('conticat', { scheda: 2 }), scriviE: () => set({ screen: 'avvio', toast: '' }), aggiungi: () => apriNuovo({ t: 'entrata', g: 'sec' })
  } };
}

// Resoconto: le domande di fine mese. Compare quando si apre il mese nuovo
function vistaReso({ C, F, salvad, conti, nomeK, me }) {
  const u = F.ultimo, z = u && vivi(D.resoconti).find((x) => x.mese === u.m.id), nomeM = u ? nomeMese(u.m.dal).split(' ')[0].toLowerCase() : '';
  if (!u) return { rs: { niente: true, stato: 'Arriva con il prossimo stipendio', titolo: 'Resoconto di fine mese', attesa: false, dom: [], apri: null } };
  const dom0 = u.righe.filter((r) => r.chiedi > 0), chiuso = !!(z && z.scelte), resta = u.resta < 100 ? 0 : u.resta, nDom = dom0.length + (resta > 0 ? 1 : 0), quante = (n) => (n === 1 ? 'una domanda' : n === 2 ? 'due domande' : n === 3 ? 'tre domande' : n + ' domande');
  const rs = { conAttesa: true, titolo: 'Resoconto di ' + nomeM, attesa: !chiuso && nDom > 0 && !(z && z.rinviato), stato: chiuso ? 'Chiuso. Puoi rivedere le risposte' : nDom ? 'Da completare: ' + quante(nDom) : '✓ Niente da decidere', chiusoN: grande(nomeM) + ' è chiuso: rispondi a ' + quante(nDom),
    invito: 'Decidi dove vanno ' + [...dom0.slice(0, 2).map((r) => 'i ' + senzaZeri(r.chiedi) + ' € di ' + r.c.nome), ...(resta > 0 ? ['i ' + senzaZeri(resta) + ' € che restano sul conto'] : [])].join(', ') + '.', apri: () => set({ screen: 'reso', rs: null, toast: '' }), dopo: () => cambia({ resoconti: metti('resoconti', { ...(z || { id: 'x-' + u.m.id, mese: u.m.id }), rinviato: true }) }, { toast: 'Lo trovi in "Stipendio" quando vuoi' }) };
  if (U.screen !== 'reso') return { rs };
  const r = U.rs || { scelte: (z && z.scelte) || {}, x: z && z.risparmi ? senzaZeri(z.risparmi) : '0', sal: (z && z.salvadanaio) || (salvad.find(accesa) || salvad[0] || {}).id || '', dove: (z && z.dove) || 'altro', k: (z && z.conto) || contoPer('giroconto'), mod: false }, setR = (o_) => set({ rs: { ...(U.rs || r), ...o_ } }), scelte = (l, v, f) => l.map(([k, n]) => ({ n, ...chip(v === k), pick: () => f(k) }));
  const aperto = !chiuso || r.mod, x = Math.min(resta, Math.max(0, cent(r.x))), ris = dom0.reduce((t, q) => t + (r.scelte[q.c.id] === 'risp' ? q.chiedi : 0), 0), tot = x + ris, s = salvad.find((y) => y.id === r.sal), stessi = r.dove === 'stesso' || (s && sulConto(s));
  const tenuti = u.righe.reduce((t, q) => t + q.resta + q.sale + (r.scelte[q.c.id] === 'risp' ? 0 : q.chiedi), 0), fondi = tenuti + u.nLun, spesi = (q) => 'spesi ' + senzaZeri(q.speso) + ' di ' + senzaZeri(q.q) + ' €', disp = u.resta - x;
  const tutto = () => { // salva le risposte e sposta i risparmi con un solo giroconto, sempre lo stesso
    if (tot > 0 && !s) return set({ toast: 'Prima crea un salvadanaio in Risparmi', prima: null });
    const id = 'mr-' + u.m.id, m = tot > 0 ? { id, data: oggi(), tipo: 'giroconto', centesimi: tot, conto: r.k, versoConto: s.id, nome: 'Avanzo di ' + nomeM + ': ' + s.nome, descrizione: '', categoria: '', nota: '', origine: 'resoconto', fermo: stessi ? 'entra' : undefined, impronta: null, ricorrenza: null, collegato: null, quotaPersonale: null } : null, c0 = D.movimenti.find((y) => y.id === id);
    if (m && c0 && !c0.via && c0.impronta) m.impronta = c0.impronta;
    cambia({ resoconti: metti('resoconti', { ...(z || {}), id: 'x-' + u.m.id, mese: u.m.id, scelte: Object.fromEntries(dom0.map((q) => [q.c.id, r.scelte[q.c.id] || 'fondo'])), risparmi: x, salvadanaio: tot > 0 ? s.id : '', dove: stessi ? 'stesso' : 'altro', conto: r.k, rinviato: false }), ...(m ? { movimenti: metti('movimenti', { ...m, via: undefined }) } : c0 && !c0.via ? { movimenti: togli('movimenti', id) } : {}) }, { rs: null, toast: '' }, false);
  };
  return { rs: { ...rs, aperto, chiuso: !aperto, titoloA: 'Che cosa è avanzato a ' + nomeM,
    quote: u.righe.filter((q) => q.q > 0 || q.speso > 0).map((q) => ({ n: q.c.nome, d: spesi(q) + (q.d < 0 ? (q.f0 >= -q.d ? ': il resto viene dal suo fondo' : ': li tolgo da quello che resta') : !q.d ? '' : q.c.essenziale ? (q.libero > 0 && !q.sale ? ', il fondo è pieno' : ', resta nel suo fondo') : ', decidi tu'), v: (q.d < 0 ? '− ' : '+ ') + eu(Math.abs(q.d)) + ' €', c: q.d < 0 ? 'var(--ros)' : 'var(--ver)' })),
    dom: dom0.map((q, n) => ({ $id: q.c.id, k: n + 1, t: q.speso ? 'Ti avanzano ' + eu(q.chiedi) + ' € di ' + q.c.nome : 'Non hai speso ' + eu(q.chiedi) + ' € di ' + q.c.nome, v: scelte([['fondo', 'Tienili per ' + q.c.nome], ['risp', 'Mettili nei risparmi']], r.scelte[q.c.id] || 'fondo', (k) => setR({ scelte: { ...r.scelte, [q.c.id]: k } })) })),
    conDec: resta > 0, kDec: dom0.length + 1, tDec: 'Restano ' + eu(resta) + ' €. Quanti ne metti nei risparmi?', resta: eu(resta), poco: !resta ? 'Oltre ai fondi non resta niente da decidere.' : '',
    conto: [riga_('Sul conto a fine ' + nomeM, u.conto), ...u.lunghe.map((y) => riga_('Fondo ' + y.r.nome, y.messo, '−')), ...(u.fermo > 0 ? [riga_('Risparmi ancora sul conto', u.fermo, '−')] : []), ...[riga_('Categorie, nei loro fondi', u.righe.reduce((t, q) => t + q.resta + q.sale, 0), '−'), riga_('Avanzi delle domande qui sopra', u.righe.reduce((t, q) => t + q.chiedi, 0), '−')].filter((y) => y.v !== '− 0,00 €')].map((y) => ({ ...y, c: 'inherit' })),
    campi: [base({ l: 'Nei risparmi', u: '€', v: r.x, ph: '0', set: (e) => setR({ x: e.target.value }) }), base({ l: 'A disposizione', u: '€', v: senzaZeri(resta - x), ph: '0', set: (e) => setR({ x: senzaZeri(Math.max(0, resta - cent(e.target.value))) }) })],
    rapidi: [[0, 'Niente'], [Math.round(resta / 400) * 100, ''], [Math.round(resta / 200) * 100, ''], [resta, 'Tutto']].filter((y, n, l) => l.findIndex((w) => w[0] === y[0]) === n || y[1]).map(([c, n]) => ({ n: n || senzaZeri(c) + ' €', ...chip(x === c), pick: () => setR({ x: senzaZeri(c) }) })),
    conDove: tot > 0 || resta > 0, conSalv: salvad.length > 0, senzaSalv: !salvad.length, salv: scelte(salvad.map((y) => [y.id, y.nome]), r.sal, (k) => setR({ sal: k })), dove: s && sulConto(s) ? [] : scelte([['altro', 'In un altro conto'], ['stesso', 'Sullo stesso conto']], r.dove, (k) => setR({ dove: k })), daQuale: conti.length > 1 && !stessi ? scelte(conti.map((c) => [c.id, c.nome]), r.k, (k) => setR({ k })) : [], conQuale: conti.length > 1 && !stessi, conDoveS: !!s && !sulConto(s),
    disp: eu(disp), barra: barra([['Fondi', fondi, 'vuo'], [stessi ? 'Risparmi' : 'Spostati', tot, 'gri'], ['Disponibile', Math.max(0, disp), 'acc']], Math.max(1, fondi + tot + Math.max(0, disp))),
    nota: 'Sul conto restano ' + eu(u.conto - (stessi ? 0 : tot)) + ' €: ' + eu(fondi) + ' € nei fondi e ' + eu(Math.max(0, disp)) + ' € disponibili.' + (tot > 0 ? (stessi ? ' Gli altri ' + eu(tot) + ' € sono risparmi che restano qui.' : ' Sposta ' + eu(tot) + ' € nell\'altro conto con la tua banca.') : ''),
    bottone: chiuso ? 'Salva le risposte nuove' : 'Chiudi ' + nomeM, salva: tutto, modifica: () => setR({ mod: true }), finito: '✓ ' + grande(nomeM) + ' è a posto', fine: 'Il mese nuovo è partito con questi soldi. Le risposte si possono cambiare anche dopo.',
    dopoR: [riga_('Nei fondi', fondi), riga_(stessi ? 'Risparmi, sullo stesso conto' : 'Spostati nei risparmi', tot), riga_('Rimasti a disposizione', Math.max(0, disp))],
    tetti: u.righe.filter((q) => q.c.essenziale && q.tetto > 0).map((q) => { const v = F.saldo[q.c.id] || 0; return { n: q.c.nome, v: senzaZeri(v) + ' di ' + senzaZeri(q.tetto) + ' €', p: Math.min(100, v / q.tetto * 100) }; })
  } };
}
