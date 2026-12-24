function vistaAnalisi(X) {
  const { C, i, o, scr, attive, quota, mesi, me, mov, nelMese, spese, somma, fun, mancaG, Q, F, fondi, RIC } = X;
  if (!['analisi', 'calendario', 'home', 'paga'].includes(scr)) return { an: {}, aree: [], mesi: [], cons: [], cal: {}, im: {}, gruppi: [] };
  const nel = nelMese(me), S = new Set(D.salvadanai.map((s) => s.id)), totS = somma(spese), eT = somma(nel.filter((m) => m.tipo === 'entrata')), eN = somma(nel.filter((m) => m.tipo === 'entrata' && genereE(m) !== 'una'));
  const parte = nel.filter((m) => m.tipo === 'giroconto').reduce((t, m) => t + (m.fermo === 'esce' ? 0 : (S.has(m.versoConto) ? m.centesimi : 0) - (S.has(m.conto) ? m.centesimi : 0)), 0);
  const aree = attive.map((c) => {
    const vo = spese.filter((m) => m.categoria === c.id), og = somma(vo.filter(diOgniGiorno)), una = somma(vo.filter((m) => m.una || m.tassa)), pagate = somma(vo.filter((m) => fissa(m) && !m.una)), lun = Q.lunghe.filter((x) => x.r.categoria === c.id && x.c), acc = lun.reduce((t, x) => t + x.c, 0);
    const lunPag = somma(vo.filter((m) => m.ricorrenza && Q.lunghe.some((x) => x.r.id === m.ricorrenza))), fisso = pagate - lunPag + acc, q = quota(c.id), qG = Q.quotaG(c.id), piena = Math.max(q, Q.fissaDi(c.id) + qG), tot = og + una + fisso, f = (fondi.find((x) => x.c.id === c.id) || {}).v || 0;
    const st = !q ? 'senza' : !qG ? (og > 0 ? 'sopra' : 'fissa') : statoArea(og, qG, i.vicinoQuota / 100);
    return { $id: c.id, on: U.areaOn === c.id, apri: () => set({ areaOn: U.areaOn === c.id ? '' : c.id }), n: c.nome, s: eu(tot), q: q ? senzaZeri(piena) : '—', pf: piena ? Math.min(100, fisso / piena * 100) : 0, vf: fisso > 0 && piena ? 'block' : 'none', p: piena ? Math.min(100, (og + una) / piena * 100) : 0,
      voci: [...vo.map((m) => ({ n: giornoMese(m.data) + ' · ' + m.nome + (fissa(m) ? ', fissa' : m.una ? ', una volta sola' : ''), v: '− ' + eu(C.vera(m)) + ' €' })), ...lun.map((x) => ({ n: 'Quota del mese per ' + x.r.nome, v: '− ' + eu(x.c) + ' €' })), ...(f > 0 ? [{ n: 'Nel fondo, dai mesi scorsi', v: '+ ' + eu(f) + ' €' }] : []), ...(vo.length || lun.length || f > 0 ? [] : [{ n: 'Nessuna spesa in questo mese', v: '' }])],
      st: { senza: 'Senza quota: scrivila in Conti, categorie e regole', fissa: '✓ Tutta spesa fissa', sopra: '↑ Sopra la quota di ' + eu(og - qG) + ' €' + (f + Math.max(0, og - qG) > 0 && (F.saldo[c.id] || 0) >= og - qG ? ', coperta dal suo fondo' : ''), vicino: '! Vicino alla quota', 'in linea': '✓ In linea' }[st] + (fisso > 0 && qG ? ' · ogni giorno: ' + eu(og) + ' di ' + senzaZeri(qG) + ' €' : '') + (f > 0 ? ' · nel fondo ' + eu(f) + ' €' : '') + (F.ripetuti[c.id] >= 2 ? ' · sforamento ripetuto' : ''), breve: { sopra: '↑ sopra la quota', vicino: '! vicino alla quota' }[st] || '' };
  });
  const gr = { bisogni: 0, desideri: 0 }, areaDi = (id) => (vivi(D.aree).find((a) => a.id === id) || {}).gruppo || 'desideri';
  spese.forEach((m) => { gr[m.tassa ? 'bisogni' : m.categoria ? areaDi(m.categoria) : 'desideri'] += C.vera(m); });
  const base_ = eN || i.entrateMese, // le entrate "una volta sola" non cambiano le percentuali
    gruppi = base_ ? [['bisogni', 'Bisogni', gr.bisogni], ['desideri', 'Desideri', gr.desideri], ['risparmi', 'Risparmi', Math.max(0, parte)]].map(([k, n, x]) => { const p = x / base_ * 100, ob = i.percentuali[k]; return { n, v: eu(x) + ' €', p: Math.min(100, p), ob: Math.min(100, ob), t: Math.round(p) + '% delle entrate, obiettivo ' + numeroCorto(ob) + '%' }; }) : [];
  const ultimi = mesi.slice(0, 6).reverse().map((m) => ({ n: nomeMese(m.dal).slice(0, 3).toLowerCase(), t: somma(nelMese(m).filter((x) => x.tipo === 'spesa')), ora: m === mesi[0] })), massimo = Math.max(i.obiettivoSpesa, 1, ...ultimi.map((m) => m.t));
  const nasc = new Set(vivi(D.consigliNascosti).map((x) => x.id)), perMese = (m) => ({ dal: m.dal, spese: nelMese(m).filter((x) => x.tipo === 'spesa' && !x.una && !x.tassa).map((x) => ({ id: x.id, nome: x.nome, categoria: x.categoria, vera: C.vera(x), data: x.data, ricorrenza: x.ricorrenza })) });
  const cons = scr === 'analisi' && fun.consigli ? consigliSpese(mesi.slice(0, 12).map(perMese), attive, nasc).map((x) => ({ $id: x.id, t: x.t, d: x.d, via: () => cambia({ consigliNascosti: metti('consigliNascosti', { id: x.id }) }, { toast: 'Consiglio nascosto' }) })) : [];
  // calendario
  const [an, mm] = U.calM.split('-').map(Number), primo = (new Date(Date.UTC(an, mm - 1, 1)).getUTCDay() + 6) % 7, quanti = new Date(Date.UTC(an, mm, 0)).getUTCDate();
  const rateAl = (d) => vivi(D.finanziamenti).flatMap((f) => (f.rate || []).filter((r) => !r.pagata && r.data === d).map((r) => ({ nome: f.nome, tipo: 'spesa', centesimi: r.centesimi })));
  const ricAl = (d) => [...rateAl(d), ...vivi(D.ricorrenze).filter((r) => { if (r.prossima > d || d < o) return false; let x = r.prossima; for (let n = 0; n < 40 && x < d; n++) x = avanza(x, r.ogniMesi, r.giorno); return x === d && (!r.fine || d <= r.fine); })], scaAl = (d) => vivi(D.scadenze).filter((s) => s.data === d);
  const delG = new Map(); if (scr === 'calendario') mov.forEach((m) => { if (m.data.startsWith(U.calM)) (delG.get(m.data) || delG.set(m.data, []).get(m.data)).push(m); });
  const spesoG = (d) => somma((delG.get(d) || []).filter((m) => m.tipo === 'spesa')), sposta = (n) => () => { const m = avanza(U.calM + '-01', n).slice(0, 7); set({ calM: m, calG: o.startsWith(m) ? o : m + '-01' }); };
  const celle = scr !== 'calendario' ? [] : Array.from({ length: Math.ceil((primo + quanti) / 7) * 7 }, (_, n) => {
    const g = n - primo + 1, ok = g >= 1 && g <= quanti, d = U.calM + '-' + String(Math.max(1, g)).padStart(2, '0'), x = ok ? spesoG(d) : 0, p = ok && (ricAl(d).length + scaAl(d).length) > 0, on = ok && d === U.calG;
    return { g: ok ? g : '', s: x ? Math.round(x / 100) : p ? '●' : '', on, vis: ok ? 'visible' : 'hidden', bg: on ? 'var(--ink)' : 'var(--card)', fg: on ? 'var(--bg)' : 'var(--ink)', bd: ok && d === o ? 'var(--acc)' : on ? 'var(--ink)' : 'transparent', et: ok ? giornoMese(d) + (x ? ', speso ' + eu(x) + ' euro' : '') + (p ? ', uscita o scadenza prevista' : '') : '', pick: () => ok && set({ calG: d }) };
  });
  const righe = [...(delG.get(U.calG) || []).map((m) => ({ n: m.nome, d: { spesa: X.nomeC(m.categoria) || 'Da rivedere', entrata: 'Entrata', giroconto: 'Giroconto', rimborso: 'Rimborso' }[m.tipo], v: { spesa: '− ', entrata: '+ ', giroconto: '⇄ ', rimborso: '+ ' }[m.tipo] + eu(m.tipo === 'spesa' ? C.vera(m) : m.centesimi) + ' €' })), ...ricAl(U.calG).map((r) => ({ n: r.nome, d: r.tipo === 'entrata' ? 'Entrata prevista' : 'Uscita prevista', v: (r.tipo === 'entrata' ? '+ ' : '− ') + eu(r.centesimi) + ' €' })), ...scaAl(U.calG).map((s) => ({ n: s.nome, d: 'Scadenza', v: mancaG(s.data) }))];
  return {
    an: { e: eu(eT), s: eu(totS), p: eu(parte), g: eu(somma(nel.filter((m) => m.tipo === 'giroconto' && !m.fermo && !S.has(m.versoConto) && !S.has(m.conto)))), r: (eT - totS < 0 ? '− ' : '+ ') + eu(Math.abs(eT - totS)) }, aree, gruppi, conGruppi: gruppi.length > 0,
    im: { ob: senzaZeri(i.obiettivoSpesa), alt: i.obiettivoSpesa / massimo * 148, conOb: i.obiettivoSpesa > 0, mese: nomeMese(me.dal).split(' ')[0] }, mesi: ultimi.map((m) => ({ n: m.n, v: Math.round(m.t / 100).toString().replace(/\B(?=(\d{3})+$)/g, '.'), h: m.t / massimo * 148, c: m.ora ? 'var(--mute)' : 'var(--ink)' })),
    cons, niCons: !cons.length, cal: { titolo: grande(MESI[mm - 1]) + ' ' + an, prima: sposta(-1), dopo: sposta(1), celle, giorno: perEsteso(U.calG), tot: spesoG(U.calG) ? '− ' + eu(spesoG(U.calG)) + ' €' : '', righe, vuoto: !righe.length }
  };
}

function vistaRicorrenze({ mov, attive, conti, o, mancaG, nomeC, nomeK, RIC, i, quotidiana }) {
  if (U.screen !== 'ricorr') return { ri: {} };
  const N = U.nric, giorno = new Set(attive.filter((c) => c.quotidiana).map((c) => c.id)), prop = proponiRicorrenze(mov.filter(diOgniGiorno), vivi(D.ricorrenze).concat(RIC.filter((x) => x.fin)), new Set(vivi(D.consigliNascosti).map((x) => x.id)), o, giorno);
  const finite = vivi(D.ricorrenze).filter((r) => !viva(r));
  return { ri: {
    tot: eu(RIC.filter((r) => r.tipo !== 'entrata' && r.genere !== 'maxi').reduce((t, r) => t + r.centesimi / r.ogniMesi, 0)),
    prop: prop.slice(0, 5).map((p) => ({ $id: p.chiave, n: p.nome + ', ' + eu(p.centesimi) + ' €' + (p.variabile ? ' circa' : ''), d: 'Due pagamenti a distanza di ' + (p.ogniMesi === 1 ? 'un mese' : p.ogniMesi + ' mesi') + ': ' + giornoCorto(p.prima) + ' e ' + giornoCorto(p.ultima) + '.', si: () => { const x = nuovaRicorrenza(p); cambia({ ricorrenze: metti('ricorrenze', x), movimenti: metti('movimenti', ...D.movimenti.filter((m) => p.ids.includes(m.id)).map((m) => ({ ...m, ricorrenza: x.id }))) }, { toast: 'Aggiunta: d\'ora in poi la riconosco da sola' }); }, no: () => cambia({ consigliNascosti: metti('consigliNascosti', { id: p.chiave }) }, { toast: 'Proposta ignorata' }) })),
    niente: !RIC.length, lista: RIC.map((r) => ({ $id: r.id, n: r.nome, i: (r.tipo === 'entrata' ? '+ ' : '− ') + eu(r.centesimi), col: r.tipo === 'entrata' ? 'var(--ver)' : 'var(--ros)', d: (r.tipo === 'entrata' ? 'Entrata' : GENERI[r.genere]) + ', ' + (r.genere === 'maxi' ? 'una volta sola' : FREQ[r.ogniMesi]) + (r.ogniMesi > 1 && r.tipo !== 'entrata' ? ' · ' + eu(r.centesimi / r.ogniMesi) + ' € al mese nel fondo' : '') + (r.variabile ? ' · importo variabile' : ''), q: (r.prossima < o ? 'prevista il ' : 'prossima ') + giornoMese(r.prossima) + ' · ' + (r.tipo === 'entrata' ? 'te la ricordo quando arriva la data' : r.chi === 'io' ? 'paghi tu' : 'paga la banca'), apri: () => (r.fin ? set({ screen: 'fin', finId: r.fin, vediP: false, tutteR: false, toast: '' }) : apriRicorrenza(r)) })),
    finite: finite.map((r) => ({ $id: r.id, n: r.nome, d: 'finita il ' + giornoMese(r.fine) + ' ' + r.fine.slice(0, 4), apri: () => apriRicorrenza(r) })), conFinite: finite.length > 0,
    chi: [['io', 'Pago io'], ['banca', 'Paga la banca da sola']].map(([k, n]) => ({ n, ...chip(N.chi === k), pick: () => set({ nric: { ...N, chi: k } }) })), chiN: notaChi(N.chi, i.preavviso), genere: [['fissa', 'Spesa fissa'], ['abb', 'Abbonamento'], ['assic', 'Assicurazione'], ['tassa', 'Tassa']].map(([k, n]) => ({ n, ...chip(N.ge === k), pick: () => set({ nric: { ...N, ge: k } }) })),
    tipi: [['spesa', '− Uscita'], ['entrata', '+ Entrata']].map(([t, n]) => ({ n, ...chip(N.t === t), pick: () => set({ nric: { ...N, t } }) })),
    campi: [campo('Nome', 'nric', 'n', '', { ph: 'Es. Streaming' }), campo('Importo', 'nric', 'i', '€', { ph: '0,00' }), campo('Prossima data', 'nric', 'd', '', { t: 'date' }), campo('Finisce il (facoltativo)', 'nric', 'f', '', { t: 'date' })],
    freq: [1, 2, 3, 6, 12].map((m) => ({ n: grande(FREQ[m]), ...chip(N.m === m), pick: () => set({ nric: { ...N, m } }) })), conti: conti.map((c) => ({ n: c.nome, ...chip((N.k || ultimoConto()) === c.id), pick: () => set({ nric: { ...N, k: c.id } }) })), spesa: N.t === 'spesa', cats: attive.map((c) => ({ n: c.nome, ...chip((N.c || proponiCategoria(N.n, '', vivi(D.regole))) === c.id), pick: () => set({ nric: { ...N, c: c.id } }) })),
    varia: [inter('L\'importo cambia ogni volta', 'Per esempio luce e gas', N.v, () => set({ nric: { ...N, v: !N.v } }), 'Sì', 'No')],
    add: () => {
      if (!N.n.trim() || !cent(N.i) || !dataValida(N.d)) return set({ toast: 'Scrivi nome, importo e data', prima: null });
      const r = { id: nuovoId('k'), nome: N.n.trim(), tipo: N.t, centesimi: Math.abs(cent(N.i)), variabile: N.v, conto: N.k || ultimoConto() || null, categoria: N.t === 'spesa' ? N.c || proponiCategoria(N.n, '', vivi(D.regole)) : '', ogniMesi: N.m, prossima: N.d, giorno: +N.d.slice(8), fine: dataValida(N.f) ? N.f : null, chi: N.chi, genere: N.ge, fondoDal: '' }, vecchi = vecchiDi(r);
      cambia({ ricorrenze: metti('ricorrenze', r), ...(vecchi.length ? { movimenti: metti('movimenti', ...vecchi) } : {}) }, { nric: U0().nric, toast: 'Ricorrenza aggiunta' });
    },
    sca: vivi(D.scadenze).sort((a, b) => (a.data < b.data ? -1 : 1)).map((x) => ({ $id: x.id, n: x.nome, d: giornoMese(x.data) + ' ' + x.data.slice(0, 4) + ' · avviso ' + x.preavviso + ' giorni prima', tra: mancaG(x.data), via: () => cambia({ scadenze: togli('scadenze', x.id) }, { toast: 'Scadenza eliminata' }) })),
    campiS: [campo('Nome', 'nsca', 'n', '', { ph: 'Es. Bollo auto' }), campo('Data', 'nsca', 'd', '', { t: 'date' }), campo('Preavviso', 'nsca', 'p', 'giorni', { im: 'numeric' })],
    addS: () => (U.nsca.n.trim() && dataValida(U.nsca.d) ? cambia({ scadenze: metti('scadenze', { id: nuovoId('d'), nome: U.nsca.n.trim(), data: U.nsca.d, preavviso: Math.max(0, Math.round(leggiImporto(U.nsca.p))) }) }, { nsca: { n: '', d: '', p: '30' }, toast: 'Scadenza aggiunta' }) : set({ toast: 'Scrivi nome e data', prima: null }))
  } };
}

// I pagamenti già scritti di una ricorrenza nuova diventano spese fisse, senza toccare la prossima data
const vecchiDi = (r) => vivi(D.movimenti).filter((m) => m.tipo === r.tipo && !fissa(m) && !m.tassa && !m.una && (!r.conto || m.conto === r.conto || stesso(m.nome, r.nome)) && m.data < aggiungi(r.prossima, -5) && m.data > aggiungi(oggi(), -400) && stesso(m.nome, r.nome) && (r.variabile || m.centesimi === r.centesimi)).map((m) => ({ ...m, ricorrenza: r.id, categoria: m.categoria || r.categoria || '' }));
// Ricorrenza nuova da pagamenti già fatti: la prossima data è dopo l'ultimo
function nuovaRicorrenza(p) {
  const r = { id: nuovoId('k'), nome: p.nome.replace(/, bonifico$/, ''), tipo: 'spesa', centesimi: p.centesimi, variabile: !!p.variabile, conto: p.conto, categoria: p.categoria || '', ogniMesi: p.ogniMesi, prossima: p.ultima, giorno: +p.ultima.slice(8), fine: null, chi: 'banca', genere: p.genere || 'fissa', fondoDal: '' };
  let x = dopoPaga(r, { data: p.ultima, centesimi: p.centesimi });
  while (x.prossima < aggiungi(oggi(), -10)) x = { ...x, prossima: avanza(x.prossima, x.ogniMesi, x.giorno) };
  return { ...x, prima: null, quotaMese: null };
}

function aggiungiConto() {
  const a = U.av, nome = a.n.trim();
  if (!nome) return set({ toast: 'Scrivi il nome del conto', prima: null });
  if (vivi(D.conti).some((c) => c.nome.toLowerCase() === nome.toLowerCase())) return set({ toast: 'Hai già un conto con questo nome', prima: null });
  cambia({ conti: metti('conti', { id: nuovoId('c'), nome, tipo: a.t, seguito: true, saldoIniziale: cent(a.s), dataSaldo: oggi(), profiloImport: null }) }, { av: { ...a, n: '', s: '' }, ncOn: false, toast: 'Conto aggiunto' });
}
function vistaConti({ C, conti, cat, attive, quota, B, nomeC, mov, Q }) {
  const tipi = (scelto, pick) => TIPI.map(([t, n]) => ({ n, ...chip(scelto === t), pick: () => pick(t) })), avCampi = [campo('Nome del conto', 'av', 'n', '', { ph: 'Es. Banca A' }), campo('Saldo di oggi', 'av', 's', '€', { ph: '0,00' })];
  const comune = { avConti: conti.map((c) => ({ $id: c.id, n: c.nome, t: NOTIPO[c.tipo], s: eu(C.saldi.get(c.id)) })), avTipi: tipi(U.av.t, (t) => set({ av: { ...U.av, t } })), avCampi, avAdd: () => aggiungiConto() };
  if (U.screen !== 'conticat') return { cn: {}, ...comune };
  const E = U.ce, regola = U.nr, quotaCampo = (c) => vivo('Quota al mese', 'q-' + c.id, quota(c.id) ? senzaZeri(quota(c.id)) : '', '€', (x) => { const b = D.buste.find((y) => y.categoria === c.id) || { id: 'b-' + c.id, categoria: c.id, saldo: 0 }, a = D.aree.find((y) => y.id === c.id) || { id: c.id, nome: c.nome, gruppo: 'desideri' }; cambia({ buste: metti('buste', { ...b, quota: Math.max(0, cent(x)) }), aree: metti('aree', { ...a, quota: Math.max(0, cent(x)) }) }, {}, false); }, { ph: '0' });
  const gruppo = (c) => (D.aree.find((a) => a.id === c.id) || {}).gruppo;
  return { ...comune, cn: {
    totQ: eu(attive.reduce((t, c) => t + quota(c.id), 0)), schede: ['Conti', 'Categorie', 'Regole'].map((n, j) => ({ n, ...chip(U.scheda === j + 1), pick: () => set({ scheda: j + 1, ce: null }) })), s1: U.scheda === 1, s2: U.scheda === 2, s3: U.scheda === 3,
    conti: conti.map((c) => {
      const ap = E && E.id === c.id, usato = mov.some((m) => m.conto === c.id || m.versoConto === c.id);
      return { $id: c.id, sw: [inter(c.nome, NOTIPO[c.tipo] + ' · ' + eu(C.saldi.get(c.id)) + ' €', c.seguito, () => cambia({ conti: metti('conti', { ...c, seguito: !c.seguito }) }, {}, false), 'Nel saldo', 'Fuori')], ap, no: !ap, mod: () => set({ ce: { id: c.id, n: c.nome, t: c.tipo, s: eu(c.saldoIniziale), d: c.dataSaldo } }),
        campi: ap ? [campo('Nome del conto', 'ce', 'n', ''), campo('Saldo di partenza', 'ce', 's', '€'), campo('Saldo di partenza del', 'ce', 'd', '', { t: 'date' })] : [], tipi: ap ? tipi(E.t, (t) => set({ ce: { ...E, t } })) : [],
        salva: () => (E.n.trim() && dataValida(E.d) ? cambia({ conti: metti('conti', { ...c, nome: E.n.trim(), tipo: E.t, saldoIniziale: cent(E.s), dataSaldo: E.d }) }, { ce: null, toast: 'Conto salvato' }) : set({ toast: 'Scrivi nome e data', prima: null })), chiudi: () => set({ ce: null }),
        via: () => (usato ? set({ toast: 'Ha dei movimenti: spegnilo invece di eliminarlo', prima: null }) : cambia({ conti: togli('conti', c.id) }, { ce: null, toast: 'Conto eliminato' })) };
    }), niente: !conti.length, nuovo: () => set({ ncOn: !U.ncOn }), nuovoOn: U.ncOn, nuovoNo: !U.ncOn,
    budget: eu(B), cat: cat.map((c) => ({
      barra: barra([['Fissa ', Q.fissaDi(c.id), 'gri'], ['Ogni giorno ', Q.quotaG(c.id), 'acc']], Math.max(1, Q.fissaDi(c.id) + Q.quotaG(c.id))).map((b, n, l) => { const f = Q.fissaDi(c.id) > 0 && n === 0; return { ...b, f: Math.max(0.55, +b.f), t: '', v: (f ? 'Fissa ' : 'Ogni giorno ') + senzaZeri(f ? Q.fissaDi(c.id) : Q.quotaG(c.id)) + ' €' }; }), conBarra: quota(c.id) > 0 || Q.fissaDi(c.id) > 0,
      nota: Q.fissaDi(c.id) > 0 ? 'Nella parte fissa di questo mese: ' + [...Q.fisse.concat(Q.lunghe).filter((x) => x.r.categoria === c.id && x.c).map((x) => x.r.nome + ' ' + eu(x.c)), ...Q.rate.filter((x) => x.f.categoria === c.id).map((x) => x.f.nome + ' ' + eu(x.c))].join(', ') + '.' : quota(c.id) ? 'Tutta la quota è di ogni giorno.' : '',
      manca: Q.fissaDi(c.id) > quota(c.id) ? '! La quota non copre la parte fissa: mancano ' + eu(Q.fissaDi(c.id) - quota(c.id)) + ' €.' : '',
      tetto: c.essenziale && Q.quotaG(c.id) > 0 ? [vivo('Tetto del fondo', 't-' + c.id, c.tetto != null ? senzaZeri(c.tetto) : '', '€', (x) => cambia({ categorie: metti('categorie', { ...c, tetto: x.trim() ? Math.max(0, cent(x)) : null }) }, {}, false), { ph: senzaZeri(Q.quotaG(c.id)) + ', una quota' })] : null, conTetto: c.essenziale && Q.quotaG(c.id) > 0,
      $id: c.id, campi: [vivo('Nome', 'n-' + c.id, c.nome, '', (x) => x.trim() && cambia({ categorie: metti('categorie', { ...c, nome: x.trim() }) }, {}, false)), quotaCampo(c)], on: c.attiva !== false,
      int: [inter('Essenziale', c.essenziale ? 'Quello che avanza resta nel suo fondo' : 'A fine mese ti chiedo dove metterlo', c.essenziale, () => cambia({ categorie: metti('categorie', { ...c, essenziale: !c.essenziale }) }, {}, false), 'Sì', 'No'), inter('Spesa quotidiana', 'La parte non fissa entra nel ritmo di spesa', c.quotidiana, () => cambia({ categorie: metti('categorie', { ...c, quotidiana: !c.quotidiana }) }, {}, false), 'Sì', 'No'), inter('In uso', 'Spenta: non compare tra le scelte', c.attiva !== false, () => cambia({ categorie: metti('categorie', { ...c, attiva: c.attiva === false }) }, {}, false), 'Sì', 'No')],
      gr: [['bisogni', 'Bisogno'], ['desideri', 'Desiderio']].map(([k, n]) => ({ n, ...chip(gruppo(c) === k), pick: () => cambia({ aree: metti('aree', { ...(D.aree.find((a) => a.id === c.id) || { id: c.id, nome: c.nome, quota: 0 }), gruppo: k }) }, {}, false) }))
    })),
    ncOn: !!U.ncat, ncNo: !U.ncat, ncApri: () => set({ ncat: { n: '' } }), ncChiudi: () => set({ ncat: null }), ncCampi: U.ncat ? [campo('Nome della categoria', 'ncat', 'n', '', { ph: 'Es. Animali' })] : [],
    ncAdd: () => { const n = U.ncat.n.trim(), id = chiaveTesto(n); if (!n) return set({ toast: 'Scrivi il nome della categoria', prima: null }); if (D.categorie.some((c) => c.id === id)) return set({ toast: 'Questa categoria c\'è già', prima: null }); cambia({ categorie: metti('categorie', { id, nome: n, area: id, quotidiana: true, essenziale: false, attiva: true }), aree: metti('aree', { id, nome: n, gruppo: 'desideri', quota: 0 }), buste: metti('buste', { id: 'b-' + id, categoria: id, quota: 0, saldo: 0 }) }, { ncat: null, toast: 'Categoria aggiunta' }); },
    reg: vivi(D.regole).sort((a, b) => (a.mod < b.mod ? 1 : -1)).map((r) => ({ $id: r.id, t: r.testo, c: nomeC(r.categoria), k: r.conferme === 1 ? 'confermata 1 volta' : 'confermata ' + r.conferme + ' volte', via: () => cambia({ regole: togli('regole', r.id) }, { toast: 'Regola eliminata' }) })), nienteReg: !vivi(D.regole).length,
    regCampi: [campo('Se il nome contiene', 'nr', 't', '', { ph: 'Es. edicola' })], regCat: attive.map((c) => ({ n: c.nome, ...chip(regola.c === c.id), pick: () => set({ nr: { ...regola, c: c.id } }) })),
    regAdd: () => { if (regola.t.trim().length < 3) return set({ toast: 'Scrivi una parola di almeno 3 lettere', prima: null }); const t = regola.t.trim().toLowerCase(); cambia({ regole: impara(t, regola.c), movimenti: D.movimenti.map((m) => (!m.via && m.tipo === 'spesa' && !m.categoria && m.nome.toLowerCase().includes(t) ? { ...m, categoria: regola.c, mod: adesso() } : m)) }, { nr: { t: '', c: regola.c }, toast: 'Regola aggiunta' }); }
  } };
}

// Il tuo stipendio: stessi campi nel primo avvio e nelle impostazioni
function vistaStipendio(i) {
  const u = mesiVeri()[0], P = U.stp || { u: u ? u.dal : '', g: String(i.giornoStipendio), r: i.fineSettimana }, G_ = Math.round(leggiImporto(P.g)), ok = dataValida(P.u) && G_ >= 1 && G_ <= 31;
  const cambiaStp = (x) => {
    const n = { ...P, ...x }, g = Math.round(leggiImporto(n.g));
    if (n.u > oggi()) return set({ toast: 'Scrivi l\'ultimo stipendio già arrivato', prima: null });
    if (!dataValida(n.u) || !(g >= 1 && g <= 31)) return set({ stp: n, toast: '' });
    const imp = { ...D.impostazioni, giornoStipendio: g, fineSettimana: n.r }, l = mesiVeri(), al = aggiungi(prossimoStipendio(n.u, g, n.r).data, -1);
    D = { ...D, impostazioni: imp };
    if (!l.length) return cambia({ impostazioni: imp, mesi: metti('mesi', { ...meseNuovo(n.u), al }) }, { stp: n, toast: '' }, false);
    if (l[1] && n.u <= l[1].dal) return set({ stp: n, toast: 'Questa data è dentro un mese già chiuso: correggila da Home, "Cambia"', prima: null });
    cambia({ impostazioni: imp, mesi: metti('mesi', { ...l[0], dal: n.u, al, nome: nomeMese(n.u) }, ...(l[1] ? [{ ...l[1], al: aggiungi(n.u, -1) }] : [])) }, { stp: n, toast: '' }, false);
  };
  const prossimi = [];
  for (let d = P.u, n = 0; ok && n < 5; n++) { const s = prossimoStipendio(d, G_, P.r); prossimi.push({ n: giornoSett(s.data) + ' ' + giornoMese(s.data), v: s.data === s.nominale ? '' : (s.data < s.nominale ? 'anticipato: il ' : 'spostato: il ') + +s.nominale.slice(8) + ' è ' + giornoSett(s.nominale) }); d = s.data; }
  const m = u, vecchio = ok && prossimoStipendio(P.u, G_, P.r).data <= oggi();
  return {
    campi: [base({ l: 'Ultimo stipendio arrivato il', v: P.u, t: 'date', set: (e) => e.target.value && cambiaStp({ u: e.target.value }) }), base({ l: 'Di solito arriva il giorno', u: 'del mese', v: P.g, im: 'numeric', set: (e) => cambiaStp({ g: e.target.value }) })],
    regole: [['prima', 'Arriva il venerdì prima'], ['dopo', 'Arriva il lunedì dopo'], ['no', 'Non cambia']].map(([k, n]) => ({ n, ...chip(P.r === k), pick: () => cambiaStp({ r: k }) })), prossimi, conDate: prossimi.length > 0,
    mese: !ok ? '! Scrivi la data e un giorno da 1 a 31.' : vecchio ? '! Con questa data il mese è già finito. Scrivi l\'ultimo stipendio arrivato.' : m ? 'Mese in corso: dal ' + giornoMese(m.dal) + ' al ' + giornoMese(m.al) + ', ' + (giorni(m.dal, m.al) + 1) + ' giorni.' : ''
  };
}
const cambiaMod = (tipo) => { const l = mesiVeri(), n = { impostazioni: { ...D.impostazioni, tipoMese: tipo } }; D = { ...D, impostazioni: n.impostazioni }; if (tipo === 'calendario' && (!l.length || !l[0].dal.endsWith('-01'))) { const dal = oggi().slice(0, 8) + '01'; n.mesi = l.length && l[0].dal < dal ? apriMese(dal) : l.length ? metti('mesi', { ...l[0], dal, al: meseNuovo(dal).al }) : metti('mesi', meseNuovo(dal)); } cambia(n, { stp: null }, false); };
function iniziaApp() {
  const i = D.impostazioni;
  if (!vivi(D.conti).length) return set({ toast: 'Aggiungi almeno un conto', prima: null });
  if (!mesiVeri().length) return set({ toast: i.tipoMese === 'stipendio' ? 'Scrivi la data dell\'ultimo stipendio' : 'Scegli il tuo mese', prima: null });
  const n = { impostazioni: { ...i, pronta: true } }, vuote = !vivi(D.buste).some((b) => b.quota > 0);
  if (i.entrateMese && vuote) { // prima proposta: percentuali divise tra le categorie, a passi di 5 euro
    const q = (id) => { const g = (CATEGORIE.find((c) => c[0] === id) || [])[2]; return g ? Math.round(i.entrateMese * i.percentuali[g] / 100 * PESI[id] / 500) * 500 : 0; };
    n.buste = metti('buste', ...vivi(D.buste).filter((b) => PESI[b.categoria]).map((b) => ({ ...b, quota: q(b.categoria) })));
    n.aree = metti('aree', ...vivi(D.aree).filter((a) => PESI[a.id]).map((a) => ({ ...a, quota: q(a.id) })));
    if (!i.obiettivoSpesa) n.impostazioni.obiettivoSpesa = Math.round(i.entrateMese * (i.percentuali.bisogni + i.percentuali.desideri) / 10000) * 100;
  }
  cambia(n, { screen: 'home', toast: vuote && i.entrateMese ? 'Tutto pronto: le quote sono una proposta, correggile quando vuoi' : 'Tutto pronto' }, false);
}
function vistaImpostazioni({ i, conti, o }) {
  if (!['imposta', 'avvio'].includes(U.screen)) return { st: {}, ip: {}, nt: {}, ca: {}, av: {}, pwd: {} };
  const perc = (l, k, min = 0) => vivo(l, 'i-' + k, numeroCorto(i[k]), '%', (x) => imposta({ [k]: Math.max(min, leggiPercento(x)) })), nome = memoria.leggi('dispositivo'), sca = vivi(D.scadenze).find((s) => s.data > o);
  const scelte = (l, v, f) => l.map(([k, n]) => ({ n, ...chip(v === k), pick: () => f(k) })), entr = i.entrateMese, soglia = sogliaGrossa();
  const ip = {
    modo: scelte([['fisse', 'Restano ferme in euro'], ['perc', 'Salgono in percentuale']], i.modoQuote, (k) => imposta({ modoQuote: k })), modoN: i.modoQuote === 'fisse' ? 'La seconda entrata resta da decidere a fine mese.' : 'Se le entrate salgono del 10%, ogni quota di ogni giorno sale del 10%. Le spese fisse non cambiano.',
    sog: [vivo('Una spesa è grossa da', 'i-sg', numeroCorto(i.sogliaGrossa), '%', (x) => imposta({ sogliaGrossa: Math.max(0, leggiPercento(x)) })), vivo('Avviso prima di una ricorrenza', 'i-pv', numeroCorto(i.preavviso), 'giorni', (x) => imposta({ preavviso: Math.min(30, Math.max(0, Math.round(leggiPercento(x)))) }), { im: 'numeric' })], sogN: (entr ? 'Con le tue entrate il ' + numeroCorto(i.sogliaGrossa) + '% vale ' + eu(soglia) + ' €.' : 'Finché non scrivi le entrate di un mese normale, la soglia è ' + eu(soglia) + ' €.') + ' Da questa cifra in su, l\'import ti chiede se la spesa si ripete.',
    forme: [...new Set(FORME.map((f) => f[0]))].map((k) => ({ n: k, v: FORME.filter((f) => f[0] === k).map((f) => { const on = !i.formeSpente.includes(f[1]); return { n: (on ? '✓ ' : '') + f[2], ...chip(on), pick: () => (on && FORME.length - i.formeSpente.length === 1 ? set({ toast: 'Lasciane accesa almeno una', prima: null }) : imposta({ formeSpente: on ? [...i.formeSpente, f[1]] : i.formeSpente.filter((x) => x !== f[1]) })) }; }) })),
    campi: [perc('Spesa del mese oltre il ritmo', 'avvisoMese'), perc('Spesa della settimana oltre la media', 'avvisoSettimana'), perc('Area vicina alla quota', 'vicinoQuota'), perc('Margine per le ricariche', 'margineRicarica'), vivo('Obiettivo di spesa al mese', 'i-ob', i.obiettivoSpesa ? senzaZeri(i.obiettivoSpesa) : '', '€', (x) => imposta({ obiettivoSpesa: Math.max(0, cent(x)) }), { ph: 'nessuno' })],
    disp: [vivo('Nome del dispositivo', 'disp', nome || dispositivo(), '', (x) => { memoria.scrivi('dispositivo', x.trim().slice(0, 30)); ridisegna(); })],
    fun: [['previsione', 'Allo stipendio', 'Disponibile previsto e prossime uscite in Home'], ['revisione', 'Revisione della settimana', 'Controlli da completare in Home'], ['investimenti', 'Investimenti', 'Simulatore in Risparmi'], ['calendario', 'Calendario', 'Spese per giorno in Analisi'], ['consigli', 'Consigli dalle spese', 'Aumenti e spese insolite in Analisi'], ['paga', 'Tasse', 'Buste paga, 730 e F24 nella loro sezione'], ['prove', 'Prove', 'Esperimenti in Strumenti']].map(([k, n, d]) => { const on = !i.funzioniSpente.includes(k); return inter(n, d, on, () => imposta({ funzioniSpente: on ? [...i.funzioniSpente, k] : i.funzioniSpente.filter((x) => x !== k) })); })
  };
  const N = i.notifiche, nn = (n, d, k) => inter(n, d, N[k], () => imposta({ notifiche: { ...N, [k]: !N[k] } }));
  const nt = {
    nota: G ? 'Le manda GitHub ogni sera, verso le 20:17, con i dati dell\'ultima sincronizzazione. Ogni avviso arriva una volta sola.' : 'Servono GitHub attivo e il passo 4 della guida.',
    voci: [nn('Ritmo di spesa', 'La spesa del mese corre troppo', 'ritmo'), nn('Spesa della settimana', 'Ultimi 7 giorni oltre la media', 'settimana'), nn('Ricariche', 'Un conto non basta per i prossimi 7 giorni', 'ricariche'), nn('Scadenze', 'Ricorrenze da pagare, F24 e date da ricordare', 'scadenze'), nn('Stipendio', 'Previsto ma non ancora registrato', 'stipendio'), nn('Mostra gli importi', 'Spento: chi vede lo schermo non legge cifre', 'importi')],
    esempio: N.ritmo || !sca ? 'La spesa del mese è sopra il ritmo.' + (N.importi ? ' +26%. Per rientrare: 23,10 € al giorno fino al 14/01.' : '') : sca.nome + ': tra ' + giorni(o, sca.data) + ' giorni.', guida: () => set({ screen: 'github', passo: 4, toast: '' })
  };
  const minuti = +(memoria.leggi('blocco') || 15);
  const pwd = {
    si: !!memoria.leggi('cassaforte'), no: !memoria.leggi('cassaforte'), blocca: () => blocca(), tempi: [[5, '5 minuti'], [15, '15 minuti'], [30, '30 minuti'], [60, '1 ora']].map(([m, n]) => ({ n, ...chip(minuti === m), pick: () => { memoria.scrivi('blocco', String(m)); ridisegna(); } })),
    apri: () => set({ vecchiaPw: '', pw: '', pw2: '', pwErr: '', pwCambio: true }), on: !!U.pwCambio, off: !U.pwCambio, chiudi: () => set({ pwCambio: false, vecchiaPw: '', pw: '', pw2: '' }), err: U.pwErr, attesa: U.pwAttesa, bottone: U.pwAttesa ? 'Attendi…' : 'Salva la password nuova',
    campi: [base({ l: 'Password di adesso', v: U.vecchiaPw, t: 'password', ac: 'current-password', set: (e) => set({ vecchiaPw: e.target.value }) }), base({ l: 'Password nuova', v: U.pw, t: U.pwVedi ? 'text' : 'password', ac: 'new-password', set: (e) => set({ pw: e.target.value }) }), base({ l: 'Ripeti la password nuova', v: U.pw2, t: U.pwVedi ? 'text' : 'password', ac: 'new-password', set: (e) => set({ pw2: e.target.value }) })],
    vedi: () => set({ pwVedi: !U.pwVedi }), vediNome: U.pwVedi ? 'Nascondi' : 'Mostra', salva: cambiaPassword
  };
  const ca = { no: !U.canc, on: U.canc, chiedi: () => set({ canc: true }), annulla: () => set({ canc: false }), nota: G ? (memoria.leggi('attesa') === 'true' ? 'Attenzione: ci sono modifiche non ancora arrivate su GitHub. ' : '') + 'I dati restano su GitHub: li ritrovi quando ricolleghi il dispositivo.' : 'Senza GitHub non puoi recuperarli. Scarica prima una copia.', si: () => cancellaTutto() };
  const P = i.percentuali, t = P.bisogni + P.desideri + P.risparmi, v = i.entrateMese;
  const av = {
    mesi: [['stipendio', 'Da stipendio a stipendio'], ['calendario', 'Dal giorno 1 al 31']].map(([k, n]) => ({ n, ...chip(i.tipoMese === k), pick: () => cambiaMod(k) })), stip: i.tipoMese === 'stipendio', cal: i.tipoMese === 'calendario', inizia: iniziaApp, pronta: i.pronta, prima: !i.pronta, bottone: i.pronta ? 'Torna all\'app' : 'Inizia a usare l\'app', conConti: conti.length > 0,
    entrate: [vivo('Entrate di un mese normale', 'ent', v ? senzaZeri(v) : '', '€', (x) => imposta({ entrateMese: Math.max(0, cent(x)) }), { ph: 'Es. 1.650' })],
    quote: [['bisogni', 'Bisogni', 'casa, cibo, trasporti, salute'], ['desideri', 'Desideri', 'ristoranti, sport, svago'], ['risparmi', 'Risparmi', 'salvadanai e investimenti']].map(([k, n, d]) => { const c = vivo(n, 'p-' + k, numeroCorto(P[k]), '%', (x) => imposta({ percentuali: { ...P, [k]: Math.max(0, leggiPercento(x)) } })); return { n, d, v: c.v, set: c.set, e: v ? eu(v * P[k] / 100) + ' €' : '—' }; }),
    nota: Math.abs(t - 100) > 0.01 ? '! Le percentuali fanno ' + numeroCorto(t) + '%. Correggile fino a 100%.' : v ? 'È una proposta di partenza: l\'app la divide tra le categorie. Le cifre si correggono dopo il primo mese.' : 'Scrivi le entrate per vedere le cifre.'
  };
  return { st: vistaStipendio(i), ip, nt, ca, av, pwd };
}

function vistaProve({ mov, somma, attive, nomeC, o }) {
  if (U.screen !== 'prove') return { pr: {} };
  const tutte = vivi(D.prove), q = tutte.find((p) => !p.esito), P = U.npr, dal = (c, a, b) => somma(mov.filter((m) => m.tipo === 'spesa' && m.categoria === c && m.data >= a && m.data <= b));
  const g = q ? Math.max(1, Math.min(q.giorni, giorni(q.inizio, o) + 1)) : 1, ora = q ? dal(q.categoria, q.inizio, aggiungi(q.inizio, g - 1)) / g : 0, var_ = q && q.primaAlGiorno ? (ora / q.primaAlGiorno - 1) * 100 : 0;
  const chiudiP = (esito) => () => cambia({ prove: metti('prove', { ...q, duranteAlGiorno: Math.round(ora), esito }) }, { toast: 'Prova chiusa' });
  return { pr: {
    attiva: !!q, nuova: !q, ipo: q ? q.ipotesi : '', g, n: q ? q.giorni : 0, p: q ? g / q.giorni * 100 : 0, righe: q ? [{ n: 'Categoria', v: nomeC(q.categoria) }, { n: 'Prima, al giorno', v: eu(q.primaAlGiorno) + ' €' }, { n: 'Durante la prova, al giorno', v: eu(ora) + ' €' }, { n: 'Obiettivo', v: '− ' + q.obiettivo + '%' }] : [],
    esito: !q ? '' : !q.primaAlGiorno ? 'Prima della prova non c\'erano spese in questa categoria: confronto non possibile.' : (var_ <= 0 ? '↓ ' : '↑ ') + Math.abs(Math.round(var_)) + '% finora: ' + (-var_ >= q.obiettivo ? 'obiettivo raggiunto' : var_ <= 0 ? 'va nella direzione giusta' : 'stai spendendo di più'),
    tengo: chiudiP('tenuta'), lascio: chiudiP('lasciata'), campi: [campo('Che cosa vuoi provare', 'npr', 'ipo', '', { ph: 'Es. Caffè al bar solo il venerdì' })], campi2: [campo('Quanto vuoi ridurre la spesa', 'npr', 'ob', '%')],
    cat: attive.map((c) => ({ n: c.nome, ...chip(P.c === c.id), pick: () => set({ npr: { ...P, c: c.id } }) })), dur: [14, 28, 56].map((n) => ({ n: n / 7 + ' settimane', ...chip(P.n === n), pick: () => set({ npr: { ...P, n } }) })),
    avvia: () => { if (!P.ipo.trim()) return set({ toast: 'Scrivi che cosa vuoi provare', prima: null }); const primo = mov.reduce((t, m) => (m.data < t ? m.data : t), o), da = primo > aggiungi(o, -60) ? primo : aggiungi(o, -60), gg = Math.max(1, giorni(da, o)); cambia({ prove: metti('prove', { id: nuovoId('e'), ipotesi: P.ipo.trim(), categoria: P.c, inizio: o, giorni: P.n, obiettivo: Math.round(leggiPercento(P.ob)), primaAlGiorno: Math.round(dal(P.c, da, aggiungi(o, -1)) / gg), duranteAlGiorno: null, esito: null }) }, { npr: { ipo: '', c: P.c, n: 28, ob: '20' }, toast: 'Prova iniziata oggi' }); },
    fine: tutte.filter((p) => p.esito).reverse().map((p) => ({ $id: p.id, n: p.ipotesi, d: nomeC(p.categoria) + ': da ' + eu(p.primaAlGiorno) + ' € a ' + eu(p.duranteAlGiorno || 0) + ' € al giorno. Regola ' + p.esito + '.' })), nienteFine: !tutte.some((p) => p.esito)
  } };
}

function vistaPaga({ i }) {
  if (!['tasse', 's730', 'paga', 'busta'].includes(U.screen)) return { pg: {}, bp: {} };
  const l = vivi(D.bustePaga), nomeB = (b) => (b.tipo === 'Mensile' ? grande(MESI[+b.mese.slice(5) - 1]) : b.tipo + ', ' + MESI[+b.mese.slice(5) - 1]) + ' ' + b.mese.slice(0, 4), ord = [...l].sort((a, b) => (a.mese + a.accredito < b.mese + b.accredito ? 1 : -1));
  const anno = ord[0] ? annoFiscale(ord[0].accredito) : +oggi().slice(0, 4), qui = ord.filter((b) => annoFiscale(b.accredito) === anno), ult = qui.find((b) => b.tipo === 'Mensile'), top = qui[0];
  const annoR = IRPEF[anno] ? anno : Math.max(...Object.keys(IRPEF).map(Number)), T = IRPEF[annoR], mU = ult ? +ult.mese.slice(5) : 0, exF = qui.filter((b) => /esima$/.test(b.tipo)).length;
  const man = i.mancano || {}, nM = man.mesi ?? (ult ? 12 - mU : 0), nE = man.extra ?? Math.max(0, i.mensilita - 12 - exF), fine = ult ? ult.mese.slice(0, 5) + '12-31' : '';
  const gg = ult ? Math.min(365, ult.giorni + (nM ? giorni(aggiungi(avanza(ult.mese + '-01', 1), -1), fine) : 0)) : 365;
  const st = ult ? stimaConguaglio({ imponibileAnno: Math.max(ult.imponibileAnno, top.imponibileAnno) / 100, irpefAnno: Math.max(ult.irpefAnno, top.irpefAnno) / 100, imponibileMese: ult.imponibile / 100, irpefMese: ult.irpef / 100, mesi: nM, extra: nE, giorni: gg }, T) : { reddito: 0, lorda: 0, detrazioni: 0, dovuta: 0, trattenuta: 0, conguaglio: 0, affidabile: true };
  const verso = Math.abs(st.conguaglio) < 1 ? 'in pari' : st.conguaglio > 0 ? 'a tuo favore' : 'da pagare', d = i.dati730, c730 = (l_, k) => vivo(l_, '7-' + k, d[k] ? senzaZeri(d[k]) : '', '€', (x) => imposta({ dati730: { ...d, [k]: Math.max(0, cent(x)) } }), { ph: '0' });
  const pg = {
    vuoto: !ult, pieno: !!ult, anno, cong: euro(Math.abs(st.conguaglio)), versoMin: verso, verso: { 'in pari': '= In pari', 'a tuo favore': '+ A tuo favore, nella busta di dicembre', 'da pagare': '− Da pagare, nella busta di dicembre' }[verso], basso: !!ult && !st.affidabile, vecchie: annoR !== anno ? 'Le regole IRPEF del ' + anno + ' non sono ancora nell\'app: la stima usa quelle del ' + annoR + '.' : '',
    righe: [['Reddito imponibile previsto', st.reddito], ['IRPEF lorda', st.lorda], ['Detrazioni da lavoro', st.detrazioni], ['IRPEF dovuta', st.dovuta], ['IRPEF trattenuta, prevista a fine anno', st.trattenuta]].map((x) => ({ n: x[0], v: euro(x[1]) + ' €' })),
    mens: [13, 14].map((n) => ({ n: n + ' mensilità', ...chip(i.mensilita === n), pick: () => imposta({ mensilita: n, mancano: null }) })), manca: [['Buste mensili', 'mesi', nM], ['Tredicesima e altre', 'extra', nE]].map(([t, k, v]) => vivo(t, 'm-' + k, String(v), 'mancanti', (x) => imposta({ mancano: { mesi: nM, extra: nE, [k]: Math.max(0, Math.round(leggiImporto(x))) } }), { im: 'numeric' })),
    lista: ord.map((b) => ({ $id: b.id, n: nomeB(b), d: 'accredito ' + giornoMese(b.accredito) + ' · imponibile ' + eu(b.imponibile) + ' €', i: eu(b.netto), via: () => cambia({ bustePaga: togli('bustePaga', b.id) }, { toast: 'Busta eliminata' }) })), nuova: () => set({ screen: 'busta', bp: BP0(), toast: '' }),
    r730: euro(stima730({ mediche: d.mediche / 100, altre: d.altre / 100, detrazioni: d.detrazioni / 100, deduzioni: d.deduzioni / 100 }, st.reddito, st.dovuta, T)), c730: [c730('Spese mediche', 'mediche'), c730('Altre spese al 19%', 'altre'), c730('Altre detrazioni', 'detrazioni'), c730('Deduzioni, es. fondo pensione', 'deduzioni')]
  };
  const b = U.bp, e = (k) => cent(b[k] ?? ''), m1 = e('lordo') - e('contr') - e('impo'), m2 = e('lordo') - e('contr') - e('irpef') - e('addiz') - e('netto');
  const bp = {
    quale: [campo('Mese di riferimento', 'bp', 'm', '', { t: 'month' }), campo('Data di accredito', 'bp', 'acc', '', { t: 'date' })], tipi: ['Mensile', 'Tredicesima', 'Quattordicesima', 'Altro'].map((n) => ({ n, ...chip(b.t === n), pick: () => set({ bp: { ...b, t: n } }) })),
    mese: [['Lordo, totale competenze', 'lordo'], ['Contributi a tuo carico', 'contr'], ['Imponibile fiscale', 'impo'], ['IRPEF netta trattenuta', 'irpef'], ['Addizionali trattenute', 'addiz'], ['Netto in busta', 'netto']].map(([t, k]) => campo(t, 'bp', k, '€', { ph: '0,00' })),
    check: !e('lordo') ? 'Copia i sei importi: qui controllo se i conti tornano.' : Math.abs(m1) > 100 ? '! Lordo meno contributi non fa l\'imponibile: differenza ' + eu(m1) + ' €. Può dipendere da premi, rimborsi o fondo pensione.' : Math.abs(m2) > 100 ? '! Il netto non torna: differenza ' + eu(m2) + ' €. Controlla le altre trattenute.' : '✓ I conti tornano.',
    prog: [campo('Imponibile fiscale dell\'anno', 'bp', 'pImpo', '€', { ph: '0,00' }), campo('IRPEF trattenuta nell\'anno', 'bp', 'pIrpef', '€', { ph: '0,00' }), campo('Giorni di detrazione', 'bp', 'gg', 'giorni', { ph: '365', im: 'numeric' })],
    facol: [campo('Ferie residue', 'bp', 'ferie', 'ore'), campo('Permessi residui', 'bp', 'rol', 'ore'), campo('TFR maturato', 'bp', 'tfr', '€'), campo('Premio con tassa ridotta', 'bp', 'premio', '€')],
    salva: () => {
      if (!/^\d{4}-\d{2}$/.test(b.m || '') || !e('impo') || !e('netto')) return set({ toast: 'Servono mese, imponibile e netto', prima: null });
      const acc = dataValida(b.acc) ? b.acc : b.m + '-15', v = l.find((x) => x.mese === b.m && x.tipo === b.t), p = ord.find((x) => x !== v && annoFiscale(x.accredito) === annoFiscale(acc) && (x.accredito < acc || (x.accredito === acc && x.mese < b.m)));
      cambia({ bustePaga: metti('bustePaga', { id: v ? v.id : 'l-' + b.m + '-' + chiaveTesto(b.t), mese: b.m, tipo: b.t, accredito: acc, lordo: e('lordo'), contributi: e('contr'), imponibile: e('impo'), irpef: e('irpef'), addizionali: e('addiz'), netto: e('netto'), imponibileAnno: e('pImpo') || (p ? p.imponibileAnno : 0) + e('impo'), irpefAnno: e('pIrpef') || (p ? p.irpefAnno : 0) + e('irpef'), giorni: Math.round(leggiImporto(b.gg)) || Math.min(365, (p ? p.giorni : 0) + (b.t === 'Mensile' ? new Date(Date.UTC(+b.m.slice(0, 4), +b.m.slice(5), 0)).getUTCDate() : 0)), ferie: leggiImporto(b.ferie), permessi: leggiImporto(b.rol), tfr: e('tfr'), premio: e('premio') }), impostazioni: { ...i, mancano: null } }, { screen: 'paga', toast: 'Busta salvata' });
    }
  };
  return { pg, bp };
}
