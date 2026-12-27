// Il mese: dove sono i soldi, avvisi prima di un pagamento, soldi del mese, chiusura del mese
const riga_ = (n, c, segno = '') => ({ n, v: (segno ? segno + ' ' : c < 0 ? '− ' : '') + eu(Math.abs(c)) + ' €', c: segno === '−' ? 'var(--ros)' : segno === '+' ? 'var(--ver)' : 'inherit' });
const toni = { ink: ['var(--ink)', 'var(--bg)', '0'], acc: ['var(--blu)', 'var(--onblu)', '0'], vuo: ['var(--lig)', 'var(--ink)', '0'], gri: ['var(--band)', 'var(--ink)', '0'] };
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
    if (fermo > 0) n.movimenti = metti('movimenti', m, { ...m, id: nuovoId('m'), tipo: 'giroconto', centesimi: fermo, conto: s.id, versoConto: m.conto, nome: 'Usati per la rata finale', categoria: '', origine: 'fondo', fermo: 'libera', finanziamento: undefined, una: undefined, scadenza: undefined });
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
    if (io && !rinviato('av-' + k)) l.push({ ...base_, d: (n < 0 ? 'Era da pagare il ' + giornoMese(x.prossima) : 'Da pagare ' + q) + '. L\'hai già pagata?', paga: () => chiediPaga(x), pagaN: 'Sì, pagata', altro: () => rinvia('av-' + k, aggiungi(o, 1), 'Te lo ricordo domani. La scadenza non cambia'), altroN: 'Chiedimelo domani' });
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
    titolo: q.n || 'Spesa fissa', campi: [campo('Nome', 'rcF', 'n', ''), campo('Importo', 'rcF', 'i', '€'), campo('Prossima data', 'rcF', 'd', '', { t: 'date' }), campo('Finisce il (facoltativo)', 'rcF', 'f', '', { t: 'date' })], spesa: r0.tipo !== 'entrata',
    chi: scelte([['io', 'Pago io'], ['banca', 'Paga la banca da sola']], q.chi, 'chi'), notaChi: notaChi(q.chi, i.preavviso), tipo: scelte([['fissa', 'Spesa fissa'], ['abb', 'Abbonamento'], ['assic', 'Assicurazione'], ['tassa', 'Tassa']], q.ge, 'ge'), freq: scelte([1, 2, 3, 6, 12].map((m) => [m, grande(FREQ[m])]), q.m, 'm'), conti: scelte(conti.map((c) => [c.id, c.nome]), q.k, 'k'), cats: scelte(attive.map((c) => [c.id, c.nome]), q.c, 'c'), varia: [inter('L\'importo cambia ogni volta', 'Per esempio luce e gas', q.v, () => setQ({ v: !q.v }), 'Sì', 'No')],
    lunga: r0.tipo !== 'entrata' && q.m > 1 && cent(q.i) ? 'Ogni mese metto via ' + eu(cent(q.i) / q.m) + ' €. Il pagamento da ' + eu(cent(q.i)) + ' € esce da lì, senza toccare i soldi del mese.' : '',
    salva: () => {
      if (!q.n.trim() || !cent(q.i) || !dataValida(q.d)) return set({ toast: 'Scrivi nome, importo e data', prima: null });
      const x = { ...r0, nome: q.n.trim(), centesimi: Math.abs(cent(q.i)), prossima: q.d, giorno: q.d === r0.prossima ? r0.giorno : +q.d.slice(8), fine: dataValida(q.f) ? q.f : null, ogniMesi: q.m, chi: q.chi, genere: q.ge, conto: q.k || null, categoria: r0.tipo === 'entrata' ? '' : q.c, variabile: q.v };
      if (q.m > 1 && r0.ogniMesi === 1) x.fondoDal = '';
      cambia({ ricorrenze: metti('ricorrenze', x) }, { foglio: '', toast: 'Spesa fissa salvata' });
    },
    adesso: () => { const x = RIC.find((y) => y.id === q.id); if (x) chiediPaga(x); }, salta: () => cambia({ ricorrenze: metti('ricorrenze', dopoPaga(r0, null)) }, { foglio: '', toast: 'Spostata alla prossima data' }), via: () => cambia({ ricorrenze: togli('ricorrenze', q.id) }, { foglio: '', toast: 'Spesa fissa eliminata' })
  };
  return { avvisi: l, conAvvisi: l.length > 0, si, rc };
}
const notaChi = (c, g) => (c === 'io' ? 'Te lo ricordo in "Da fare", da ' + numeroCorto(g) + ' giorni prima: tu tocchi "Sì, pagata".' : 'Ti avviso soltanto. La spesa si registra quando arriva dal file della banca.');
const apriRicorrenza = (r) => set({ foglio: 'ricor', toast: '', rcF: { id: r.id, n: r.nome, i: eu(r.centesimi), d: r.prossima, f: r.fine || '', m: r.ogniMesi, chi: r.chi || 'banca', ge: r.genere || 'fissa', k: r.conto || '', c: r.categoria || '', v: !!r.variabile } });

// Soldi del mese = stipendio − spese fisse − rate − soldi messi via − salvadanai. Poi si dividono in limiti
const nuovaQuota = (id, c) => { const b = D.buste.find((y) => y.categoria === id) || { id: 'b-' + id, categoria: id, saldo: 0 }, a = D.aree.find((y) => y.id === id) || { id, nome: (D.categorie.find((x) => x.id === id) || {}).nome, gruppo: 'desideri' }; return { buste: metti('buste', { ...b, quota: Math.max(0, c) }), aree: metti('aree', { ...a, quota: Math.max(0, c) }) }; };
function vistaPotenza({ C, me, Q, R, attive, salvad }) {
  const som = (l) => l.reduce((t, x) => t + x.c, 0), risp = salvad.filter((s) => accesa(s) && s.scadenza).map((s) => ({ s, c: quotaMese(s, C, me) })).filter((x) => x.c > 0), ris = som(risp);
  const BT = attive.reduce((t, c) => t + Q.quotaG(c.id), 0), B0 = attive.reduce((t, c) => t + Q.quotaFerma(c.id), 0), extra = Q.kq > 1 ? BT - B0 : 0;
  const pot = Q.stip - som(Q.fisse) - som(Q.rate) - som(Q.lunghe) - ris + extra, resta = Q.sec - extra, libero = pot - BT, nG = R.totale;
  if (!['home', 'stip', 'guida', 'reso'].includes(U.screen)) return { sp: { pot: eu(pot) }, potenza: pot };
  const minus = (n, c) => riga_(n, c, '−'), nomi = (l) => elencoDi(l.map((x) => x.r.nome.toLowerCase())), c = (n) => senzaZeri(n) + NBSP + '€', id = me.id || me.dal;
  const pezzi = [['Spese fisse', nomi(Q.fisse), som(Q.fisse), 'var(--ink)', 'var(--bg)'], ['Rate', elencoDi(Q.rate.map((x) => x.f.nome)), som(Q.rate), '#40547C', '#FFFFFF'], ['Messi da parte', elencoDi([...risp.map((x) => x.s.nome), ...Q.lunghe.filter((x) => x.c).map((x) => x.r.nome)]), som(Q.lunghe) + ris, 'var(--lig)', 'var(--ink)'], ['Soldi del mese', 'Per le spese di ogni giorno', Math.max(0, pot), 'var(--blu)', 'var(--onblu)']].filter((x) => x[2] > 0);
  const passo = (k, d) => () => cambia(nuovaQuota(k.id, Math.max(Q.fissaDi(k.id), quotaDi(k.id)) + d), { toast: '' }, false);
  return { potenza: pot, sp: {
    conStip: Q.stip > 0, senzaStip: !Q.stip, pot: eu(Math.abs(pot)), segno: pot < 0 ? MENO : '', neg: pot < 0, sett: eu(Math.max(0, pot) / nG * 7), giorno: eu(Math.max(0, pot) / nG), nomeS: Q.stipPrevisto ? 'Entrate di un mese normale' : 'Stipendio', stip: c(Q.stip), resta: resta > 0 ? eu(resta) : '',
    colonna: pezzi.map(([n, d, v, bg, fg]) => ({ $id: n, n, d, v: c(v), f: v, bg, fg })),
    righe: [riga_(Q.stipPrevisto ? 'Entrate di un mese normale' : 'Stipendio', Q.stip, '+'), ...(extra > 0 ? [riga_('Seconda entrata, parte nei limiti', extra, '+')] : []), ...Q.fisse.map((x) => minus(x.r.nome, x.c)), ...Q.rate.map((x) => minus(x.f.nome + ', rata', x.c)), ...Q.lunghe.filter((x) => x.c).map((x) => minus(x.r.nome + ', messi via per ' + eu(x.r.centesimi) + ' € ' + FREQ[x.r.ogniMesi], x.c)), ...risp.map((x) => minus('Salvadanaio ' + x.s.nome, x.c))],
    limiti: attive.map((k) => ({ $id: k.id, n: k.nome, ...iconaC(k.id), v: c(Q.quotaG(k.id)), d: Q.fissaDi(k.id) ? 'Più ' + c(Q.fissaDi(k.id)) + ' di spese fisse' : cosaCi(k.id), meno: passo(k, -1000), piu: passo(k, 1000), menoN: 'Abbassa ' + k.nome + ' di 10 euro', piuN: 'Alza ' + k.nome + ' di 10 euro' })),
    diviso: Math.abs(libero) < 500, esito: Math.abs(libero) < 500 ? 'Hai diviso tutti i soldi del mese.' : libero > 0 ? 'Restano ' + c(libero) + ' senza un posto.' : 'I limiti superano i soldi del mese di ' + c(-libero) + '.', libero: libero >= 500, troppo: libero <= -500, esitoN: libero >= 500 ? 'Alza un limite, mettili in un salvadanaio, oppure decidi quando chiudi il mese.' : libero <= -500 ? 'Abbassa un limite o ferma un salvadanaio: altrimenti il mese non si regge.' : '',
    inSalv: () => { set({ screen: 'risparmi', foglio: '', toast: '', scia: [...U.scia, { s: 'stip', y: altezza() }], sf: { id: '', n: '', o: eu(libero * 12), a: '', d: avanza(oggi(), 12), m: senzaZeri(libero), on: true, dove: 'altro', sp: true, k: '' } }); mostra('section[aria-label="Nuovo salvadanaio"]'); }, dopo: () => rinvia('na-' + id, '9999-12-31', 'Va bene: decidi quando chiudi il mese'),
    entrate: Q.nel.filter((m) => m.tipo === 'entrata').map((m) => riga_(m.nome + ', ' + giornoMese(m.data) + (genereE(m) === 'sec' ? ' · seconda entrata' : genereE(m) === 'stip' ? (dentroE(m) ? ' · dentro ' + eu(dentroE(m)) + ' € a parte' : '') : m.voce ? ' · a parte' : ' · una volta sola'), m.centesimi, '+')), nienteE: !Q.nel.some((m) => m.tipo === 'entrata'), una: Q.una > 0 ? c(Q.una) + ' di questo mese sono a parte: decidi dove metterli quando chiudi il mese.' : '',
    cambia: vaiDa('conticat', { scheda: 2, ce: null }), scriviE: () => set({ screen: 'avvio', toast: '' }), aggiungi: () => apriNuovo({ t: 'entrata', g: 'sec' })
  } };
}

// Chiudi il mese: una sola domanda su tutto quello che è avanzato. Compare quando si apre il mese nuovo
function vistaReso(X) {
  const { F, salvad, conti } = X, u = F.ultimo, z = u && vivi(D.resoconti).find((x) => x.mese === u.m.id), nomeM = u ? nomeMese(u.m.dal).split(' ')[0].toLowerCase() : '';
  if (!u) { X.resoT = ''; return { rs: { niente: true, attesa: false } }; }
  const dom = u.righe.filter((r) => r.chiedi > 0), chiedi = dom.reduce((t, q) => t + q.chiedi, 0), resta = Math.max(0, u.resta), tutto = resta + chiedi, chiuso = !!(z && z.scelte), c = (n) => senzaZeri(n) + NBSP + '€', c2 = (n) => eu(n) + NBSP + '€';
  X.resoT = chiuso ? grande(nomeM) + ' è chiuso' : tutto >= 100 ? grande(nomeM) + ': ' + c(tutto) : grande(nomeM) + ': niente';
  const parti = [...(resta > 0 ? [c(resta) + ' sul conto'] : []), ...dom.map((r) => c(r.chiedi) + ' da ' + r.c.nome)];
  const rs = { attesa: !chiuso && tutto >= 100 && !(z && z.rinviato), finitoT: grande(nomeM) + ' è finito', invito: 'Ti sono avanzati ' + c(tutto) + '. Decidi dove metterli: è una domanda sola.', apri: vaiDa('reso', { rs: null }), dopo: () => cambia({ resoconti: metti('resoconti', { ...(z || { id: 'x-' + u.m.id, mese: u.m.id }), rinviato: true }) }, { toast: 'Lo trovi nel tasto "Chiudi il mese"' }) };
  if (U.screen !== 'reso') return { rs };
  // le risposte vecchie, anche della versione 1.2.1
  const vecchi = Object.fromEntries(vivi(D.movimenti).filter((m) => m.origine === 'resoconto' && m.id.startsWith('mr-' + u.m.id)).map((m) => [m.versoConto, m.centesimi])), nV = Object.keys(vecchi).length;
  const r = U.rs || { modo: (z && z.modo) || (nV > 1 ? 'dividi' : nV ? (Object.values(vecchi)[0] === tutto ? 'salv' : 'dividi') : 'conto'), s: Object.keys(vecchi)[0] || (salvad.find(accesa) || salvad[0] || {}).id || '', p: Object.fromEntries(Object.entries(vecchi).map(([k, v]) => [k, senzaZeri(v)])), k: (z && z.conto) || contoPer('giroconto'), mod: false }, setR = (o_) => set({ rs: { ...(U.rs || r), ...o_ } });
  const aperto = !chiuso || r.mod, parte = r.modo === 'conto' ? {} : r.modo === 'salv' ? (r.s ? { [r.s]: tutto } : {}) : Object.fromEntries(salvad.map((s) => [s.id, Math.max(0, cent(r.p[s.id] || ''))]).filter((x) => x[1] > 0)), messi = Object.values(parte).reduce((t, x) => t + x, 0), sul = tutto - messi, nomeS_ = (id) => (salvad.find((s) => s.id === id) || {}).nome || '';
  const daSpostare_ = Object.keys(parte).some((id) => !sulConto(salvad.find((s) => s.id === id) || {}));
  const chiudi_ = () => {
    if (r.modo === 'salv' && !r.s) return set({ toast: 'Prima crea un salvadanaio', prima: null });
    if (sul < 0) return set({ toast: 'Hai diviso più soldi di quelli avanzati', prima: null });
    const pre = 'mr-' + u.m.id, vecchiM = vivi(D.movimenti).filter((m) => m.id.startsWith(pre) && m.origine === 'resoconto');
    const nuovi = Object.entries(parte).map(([id, n]) => { const s = salvad.find((y) => y.id === id), v = vecchiM.find((m) => m.versoConto === id); return { ...(v || {}), id: v ? v.id : pre + '-' + id, data: v ? v.data : oggi(), tipo: 'giroconto', centesimi: n, conto: r.k, versoConto: id, nome: 'Avanzo di ' + nomeM + ': ' + s.nome, descrizione: '', categoria: '', nota: '', origine: 'resoconto', fermo: sulConto(s) ? 'entra' : undefined, impronta: v ? v.impronta : null, ricorrenza: null, collegato: null, quotaPersonale: null, via: undefined }; }), via = vecchiM.filter((m) => !nuovi.some((n) => n.id === m.id)).map((m) => ({ ...m, via: true }));
    cambia({ resoconti: metti('resoconti', { ...(z || {}), id: 'x-' + u.m.id, mese: u.m.id, scelte: Object.fromEntries(dom.map((q) => [q.c.id, 'risp'])), modo: r.modo, risparmi: Math.max(0, messi - chiedi), salvadanaio: Object.keys(parte)[0] || '', dove: 'altro', conto: r.k, rinviato: false }), ...(nuovi.length || via.length ? { movimenti: metti('movimenti', ...nuovi, ...via) } : {}) }, { rs: null, toast: '' }, false);
  };
  const tenuti = u.righe.filter((q) => q.sale > 0 || q.f0 > 0).filter((q) => q.resta + q.sale > 0);
  return { rs: { ...rs, titolo: chiuso && !r.mod ? grande(nomeM) + ' è chiuso' : 'Chiudi ' + nomeM, aperto: aperto && tutto > 0, chiuso: chiuso && !r.mod, zero: tutto <= 0 && !chiuso, si: true, tit: tutto > 0 ? 'Ti sono avanzati' : 'Non è avanzato niente', num: eu(tutto), parti: parti.length ? parti.length > 1 ? parti.slice(0, -1).join(', ') + ' e ' + parti[parti.length - 1] + '.' : parti[0] + '.' : 'I soldi di ' + nomeM + ' sono serviti tutti.',
    modi: [opzione('Lasciali sul conto', 'Li ritrovi nel mese nuovo', 'banca', r.modo === 'conto', () => setR({ modo: 'conto' })), opzione('In un salvadanaio', 'Tutti in uno solo', 'risp', r.modo === 'salv', () => setR({ modo: 'salv' })), opzione('Dividili', 'Un po\' qua e un po\' là', 'mov', r.modo === 'dividi', () => setR({ modo: 'dividi' }))],
    quale: r.modo === 'salv' && salvad.length > 0, qualeV: salvad.map((s) => ({ n: s.nome, ...chip(r.s === s.id), pick: () => setR({ s: s.id }) })), divide: r.modo === 'dividi' && salvad.length > 0, campi: salvad.map((s) => base({ l: s.nome, u: '€', v: r.p[s.id] || '', ph: '0', set: (e) => setR({ p: { ...(U.rs || r).p, [s.id]: e.target.value } }) })), senzaS: r.modo !== 'conto' && !salvad.length,
    conDa: messi > 0 && daSpostare_ && conti.length > 1, da: conti.map((k) => ({ n: k.nome, ...chip(r.k === k.id), pick: () => setR({ k: k.id }) })), sul: (sul < 0 ? MENO : '') + eu(Math.abs(sul)), sulC: sul < 0 ? 'var(--ros)' : 'inherit', sulN: sul < 0 ? 'Troppi, di' : 'Restano sul conto', sposta: messi > 0 && daSpostare_ ? 'Ricorda di spostare davvero i soldi con la tua banca: l\'app li segna soltanto.' : '',
    tenuti: tenuti.length ? c2(tenuti.reduce((t, q) => t + q.resta + q.sale, 0)) + ' avanzati da ' + elencoDi(tenuti.map((q) => q.c.nome)) + ' restano nelle loro categorie: servono per i mesi più cari.' : '',
    bottone: chiuso ? 'Salva la risposta nuova' : 'Chiudi ' + nomeM, salva: chiudi_, modifica: () => setR({ ...r, mod: true }), dopoR: [...Object.entries(vecchi).map(([k, v]) => riga_('In ' + nomeS_(k), v)), riga_('Rimasti sul conto', Math.max(0, tutto - Object.values(vecchi).reduce((t, x) => t + x, 0)))].map((x) => ({ ...x, c: 'inherit' })),
    com: u.righe.filter((q) => q.q > 0 || q.speso > 0).map((q) => ({ $id: q.c.id, ...iconaC(q.c.id), n: q.c.nome, d: 'Spesi ' + c(q.speso) + ' su ' + c(q.q), v: q.d < 0 ? MENO + c2(-q.d) : PIU + c2(q.d), c: q.d < 0 ? 'var(--ros)' : 'inherit', p: q.q ? Math.min(100, q.speso / q.q * 100) : 100, bc: q.d < 0 ? 'var(--ogg)' : 'var(--blu)' })), comT: 'Com\'è andato ' + nomeM
  } };
}
