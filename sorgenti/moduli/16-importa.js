// MODULO 18: import dei file della banca, in quattro passi. Finché non premi Salva non cambia niente
const SALVAD = /salvadanaio|accantonament|arrotondament/i;
const imp_ = (o) => set({ imp: { ...(U.imp || { fase: 1 }), ...o } });
const rispondi = (k, v) => () => imp_({ r: { ...U.imp.r, [k]: v } });
const sogliaGrossa = () => { const i = D.impostazioni; return i.entrateMese ? Math.round(i.entrateMese * i.sogliaGrossa / 100) : 15000; };
async function fileBanca(file, conto, campo_) {
  if (!file) return;
  imp_({ fase: 1, err: '', leggo: true, conto });
  try {
    const fogli = await leggiFile(file);
    let righe = null, trovate = null;
    for (const f of fogli) if ((trovate = trovaColonne(f))) { righe = f; break; }
    if (!trovate) throw new Error('Non trovo una colonna con le date e una con gli importi. Controlla che sia la lista dei movimenti.');
    const forma_ = trovate.titoli.filter(Boolean).join('|'), profilo = vivi(D.profiliImport).find((p) => p.conto === conto && p.forma === forma_);
    imp_({ leggo: false, righe, trovate, forma: forma_, col: profilo ? profilo.col : trovate.col, fase: 1.5, nome: file.name });
    if (profilo) controlla();
  } catch (e) { imp_({ leggo: false, fase: 1, err: e.message && !/undefined|null|not a|cannot/i.test(e.message) ? e.message : 'Non riesco a leggere questo file. Scaricalo di nuovo dalla banca in formato Excel o CSV.' }); }
  if (campo_) campo_.value = '';
}
function controlla() {
  const I = U.imp, b = righeBanca(I.righe, I.trovate, I.col, I.conto);
  if (!b.righe.length) return imp_({ fase: 1.5, err: 'Con queste colonne non trovo nessun movimento: controlla la scelta.' });
  if (!vivi(D.profiliImport).some((p) => p.conto === I.conto && p.forma === I.forma)) cambia({ profiliImport: metti('profiliImport', { id: 'p-' + I.conto + '-' + chiaveTesto(I.forma), conto: I.conto, forma: I.forma, col: I.col }) }, {}, false);
  set({ imp: { ...U.imp, fase: 2, err: '', saltate: b.saltate, ...accoppia(b, I.conto), r: {}, no: {}, seme: nuovoId('m') } });
}
// Il nome della banca e quello scritto da te, compresi i nomi già confermati una volta
const suoNome = (r, x) => stesso(r.nome, x.nome) || stesso(r.descrizione, x.nome) || (x.alias || []).some((a) => stesso(r.nome, a));
const conAlias = (x, r) => (suoNome(r, x) || GENERICO.test(r.nome) ? x : { ...x, alias: [...(x.alias || []), r.nome].slice(-5) });
// Dice per ogni riga della banca che cosa è: già presente, uguale a una spesa scritta, una ricorrenza, un giroconto, nuova
function accoppia(b, K) {
  const imp = impronte(b.righe), B_ = b.righe.map((r, n) => ({ ...r, n, impronta: imp[n] })), L = B_.map(() => null), usati = new Set(), mov = vivi(D.movimenti);
  const dal = B_.reduce((t, r) => (r.data < t ? r.data : t), '9999'), al = B_.reduce((t, r) => (r.data > t ? r.data : t), ''), dist = (m, r) => Math.abs(giorni(m.data, r.data));
  const lega = (r, id, x) => { L[r.n] = { id, ...x }; if (id) usati.add(id); }, libere = () => B_.filter((r) => !L[r.n]);
  // 1. già importate, anche come metà di un giroconto
  const viste = new Map(); for (const m of mov) { if (m.impronta) viste.set(m.impronta, m); if (m.improntaAltra) viste.set(m.improntaAltra, m); }
  for (const r of B_) { const m = viste.get(r.impronta); if (m) lega(r, m.id, { come: 'gia' }); }
  const verso = (r) => (r.tipo === 'entrata' ? 1 : -1);
  for (const r of libere()) {
    const m = mov.find((x) => x.tipo === 'giroconto' && !usati.has(x.id) && x.centesimi === r.centesimi && dist(x, r) <= (x.attesa ? 15 : 3) && effetto(x, K) * verso(r) > 0 && (r.tipo === 'entrata' ? !x.improntaAltra : !x.impronta));
    if (m) lega(r, m.id, { come: 'gia', campo: r.tipo === 'entrata' ? 'improntaAltra' : 'impronta' });
  }
  // 2. spese scritte a mano: sicure se importo e giorno coincidono, altrimenti decide la persona
  const mie = mov.filter((m) => m.tipo !== 'giroconto' && !m.impronta && !usati.has(m.id) && effetto(m, K)), coppie_ = [];
  for (const r of libere()) for (const m of mie) {
    if (effetto(m, K) * verso(r) < 0) continue;
    const g = dist(m, r), pari = m.centesimi === r.centesimi, nome = stesso(m.nome, r.nome);
    if (pari && (g <= 1 || (nome && g <= 5) || (m.attesa && g <= 15))) coppie_.push([g + (nome ? 0 : 0.5), r, m, 'unita']);
    else if (pari && g <= 3) coppie_.push([10 + g, r, m, 'dubbio']);
    else if (!pari && g <= 10 && (nome ? fissa(m) || g <= 1 : fissa(m) && g <= 4 && !!r.nome && proponiCategoria(r.nome, r.descrizione + ' ' + (r.gruppo || ''), vivi(D.regole)) === m.categoria && !!m.categoria) && Math.abs(m.centesimi - r.centesimi) <= Math.max(m.centesimi, r.centesimi) * 0.5) coppie_.push([20 + g, r, m, 'dubbio']);
  }
  coppie_.sort((x, y) => x[0] - y[0]);
  for (const [, r, m, come] of coppie_) if (!L[r.n] && !usati.has(m.id)) lega(r, m.id, { come });
  // 3. ricorrenze e rate attese. Ogni scadenza si paga una volta sola
  const fisseCat = new Set(vivi(D.categorie).filter((c) => !c.quotidiana).map((c) => c.id)), reg = vivi(D.regole), catDi = (r) => proponiCategoria(r.nome, r.descrizione + ' ' + (r.gruppo || ''), reg);
  const attesa = (x, tipo) => {
    const l = libere().filter((r) => r.tipo === tipo && (!x.conto || x.conto === K) && dist({ data: x.prossima }, r) <= 10).map((r) => ({ r, g: dist({ data: x.prossima }, r), nome: suoNome(r, x), pari: r.centesimi === x.centesimi, simile: tipo === 'spesa' && dist({ data: x.prossima }, r) <= 5 && fisseCat.has(x.categoria) && Math.abs(r.centesimi - x.centesimi) <= x.centesimi * 0.5 && catDi(r) === x.categoria && !GENERICO.test(r.nome) })).filter((y) => y.nome || (y.pari && !x.variabile && y.g <= 5) || y.simile);
    const y = l.sort((p, q) => (q.nome + q.pari) - (p.nome + p.pari) || Math.abs(p.r.centesimi - x.centesimi) - Math.abs(q.r.centesimi - x.centesimi) || p.g - q.g)[0];
    // solo l'importo uguale: sicuro se è una cifra insolita o grossa, altrimenti lo chiedo
    return y && { ...y, dubbio: !y.nome && !y.pari, forse: !y.nome && y.pari && y.r.centesimi % 100 === 0 && y.r.centesimi < sogliaGrossa() && !GENERICO.test(y.r.nome) };
  };
  for (const r0 of vivi(D.ricorrenze).filter(viva)) {
    let x = r0;
    for (let k = 0; k < 40 && viva(x) && x.prossima <= aggiungi(al, 10); k++) {
      const y = attesa(x, x.tipo);
      if (y) lega(y.r, '', { come: y.forse ? 'forse' : y.pari || (x.variabile && !y.dubbio) ? 'ric' : 'cambia', ric: r0.id, scad: x.prossima, atteso: x.centesimi });
      x = { ...x, prossima: avanza(x.prossima, x.ogniMesi, x.giorno) };
    }
  }
  for (const f of vivi(D.finanziamenti).filter((x) => x.forma !== 'quinto')) {
    if (f.forma === 'revolving') { const y = f.debito > 0 && attesa({ alias: f.alias, conto: f.conto, prossima: f.prossima, nome: f.nome, centesimi: f.rata, variabile: false }, 'spesa'); if (y) lega(y.r, '', { come: 'rata', fin: f.id, rata: 'rev', scad: f.prossima, atteso: f.rata }); continue; }
    for (const q of [...perData(f.rate), ...(f.maxi && f.fine === 'pago' && !f.maxiPagata ? [{ id: 'maxi', data: f.maxiData, centesimi: f.maxi }] : [])]) {
      if (q.movimento || q.data > aggiungi(al, 10) || q.data < aggiungi(dal, -10)) continue;
      const y = attesa({ alias: f.alias, conto: f.conto, prossima: q.data, nome: f.nome, centesimi: q.centesimi, variabile: false }, 'spesa');
      if (y) lega(y.r, '', { come: y.forse ? 'forse' : y.pari ? 'rata' : 'rataDiversa', fin: f.id, rata: q.id, scad: q.data, atteso: q.centesimi, gia: !!q.pagata });
    }
  }
  // pagamenti più vecchi della stessa spesa: li collego senza toccare la prossima data
  for (const r0 of vivi(D.ricorrenze).filter(viva)) for (const r of libere()) {
    if (r.tipo !== r0.tipo || r.data >= aggiungi(r0.prossima, -10) || (r0.conto && r0.conto !== K) || !suoNome(r, r0) || !(r0.variabile || r.centesimi === r0.centesimi)) continue;
    let k = 1; while (k < 60 && avanza(r0.prossima, -k * r0.ogniMesi, r0.giorno) > aggiungi(r.data, 10)) k++;
    if (dist({ data: avanza(r0.prossima, -k * r0.ogniMesi, r0.giorno) }, r) <= 10) lega(r, '', { come: 'vecchia', ric: r0.id });
  }
  // 4. giroconti e salvadanai
  const salvR = libere().filter((r) => SALVAD.test(r.nome + ' ' + r.descrizione)), resto = libere().filter((r) => !salvR.includes(r)), coppie = trovaGiroconti(resto, mov.filter((m) => !usati.has(m.id) && !m.fermo)), presi = new Set(coppie.map((x) => x.riga));
  const altri = vivi(D.conti).filter((k) => k.id !== K && k.nome.length >= 4), nomi = resto.filter((r) => !presi.has(r)).map((r) => ({ riga: r, conto: altri.find((k) => (r.nome + ' ' + r.descrizione).toLowerCase().includes(k.nome.toLowerCase())) })).filter((x) => x.conto);
  nomi.forEach((x) => presi.add(x.riga));
  // 5. domande: importi grossi e spese che sembrano ripetersi
  const nuove = resto.filter((r) => !presi.has(r)), sg = sogliaGrossa(), grosse = new Map();
  for (const r of nuove) if (r.tipo === 'spesa' && r.centesimi >= sg) { const k = GENERICO.test(r.nome) ? '|' + r.centesimi : chiaveNome(r.nome) + '|' + r.centesimi; (grosse.get(k) || grosse.set(k, []).get(k)).push(r); }
  const big = [...grosse.values()].map((l) => ({ righe: l.map((r) => r.n), nome: l[0].nome, centesimi: l[0].centesimi, date: l.map((r) => r.data).sort() })).sort((x, y) => (x.date[x.date.length - 1] < y.date[y.date.length - 1] ? 1 : -1)), inBig = new Set(big.flatMap((x) => x.righe));
  const giorno = new Set(vivi(D.categorie).filter((c) => c.quotidiana).map((c) => c.id)), regole = vivi(D.regole), spese = [...mov.filter((m) => diOgniGiorno(m) && !usati.has(m.id)), ...mov.filter((m) => diOgniGiorno(m) && usati.has(m.id)), ...nuove.filter((r) => r.tipo === 'spesa' && !inBig.has(r.n)).map((r) => ({ ...r, id: 'riga-' + r.n, categoria: proponiCategoria(r.nome, r.descrizione + ' ' + r.gruppo, regole) }))];
  const rip = proponiRicorrenze(spese, [...vivi(D.ricorrenze), ...ripetute().filter((x) => x.fin)], new Set(vivi(D.consigliNascosti).map((x) => x.id)), oggi(), giorno).filter((p) => p.ids.some((x) => x.startsWith('riga-'))).slice(0, 8);
  // entrate nuove che non riconosco: chiedo una volta per nome che cosa sono
  const ignote = new Map();
  for (const r of nuove) if (r.tipo === 'entrata' && !tipoEntrata(r)) { const k = chiaveNome(r.nome) || r.nome; (ignote.get(k) || ignote.set(k, []).get(k)).push(r); }
  const ent = [...ignote.values()].map((l) => ({ righe: l.map((r) => r.n), nome: l[0].nome, centesimi: l.reduce((t, r) => t + r.centesimi, 0), date: l.map((r) => r.data).sort() })).sort((x, y) => (x.date[x.date.length - 1] < y.date[y.date.length - 1] ? 1 : -1));
  const altra = (r) => { const m = L[r.n] && L[r.n].id && mov.find((x) => x.id === L[r.n].id); return m && m.genere && m.genere !== 'stip'; }; // già scritta come tredicesima, regalo o altro
  const stip = [...new Set(B_.filter((r) => r.tipo === 'entrata' && !altra(r) && (tipoEntrata(r) || {}).genere === 'stip').map((r) => r.data))].sort();
  return { B: B_, L, dal, al, attese: b.attese || [], usati: [...usati], salvR, coppie, nomi, big, rip, ent, stip, salvIn: (vivi(D.salvadanai).find((s) => !sulConto(s)) || {}).id ?? '', usaMesi: D.impostazioni.tipoMese === 'stipendio' && stip.length > 0 };
}
// Applica le risposte senza salvare: serve per il confronto con la banca e, alla fine, per il salvataggio
function costruisci(I) {
  const R = I.r, K = I.conto, regole = vivi(D.regole), M = new Map(), ric = new Map(D.ricorrenze.map((x) => [x.id, x])), fin = new Map(D.finanziamenti.map((x) => [x.id, x])), toccati = { ric: new Set(), fin: new Set() }, imparato = [], poi = [], conta = { unite: 0, nuove: 0, gia: 0, corrette: 0 };
  const prendi = (id) => M.get(id) || D.movimenti.find((x) => x.id === id), metti_ = (m) => M.set(m.id, m), cambiaRic = (x) => { ric.set(x.id, x); toccati.ric.add(x.id); }, cambiaFin = (x) => { fin.set(x.id, x); toccati.fin.add(x.id); };
  const nuovo = (r, x = {}) => { conta.nuove++; const m = { id: I.seme + '-' + r.n, data: r.data, tipo: r.tipo, centesimi: r.centesimi, conto: r.conto, versoConto: null, nome: r.nome, descrizione: pulisci(r.descrizione), categoria: r.tipo === 'spesa' ? proponiCategoria(r.nome, r.descrizione + ' ' + r.gruppo, regole) : '', nota: '', origine: 'import', impronta: r.impronta, ricorrenza: null, collegato: null, quotaPersonale: null, ...(r.tipo === 'entrata' ? generi.get(r.n) || {} : {}), ...x }; metti_(m); return m; };
  const giro = (r, altro) => (r.tipo === 'spesa' ? nuovo(r, { tipo: 'giroconto', categoria: '', versoConto: altro || null }) : nuovo(r, { tipo: 'giroconto', categoria: '', conto: altro || null, versoConto: r.conto, impronta: null, improntaAltra: r.impronta }));
  const presi = new Set(), righeRic = new Map(), generi = generiEntrate(I);
  I.coppie.forEach((c, n) => { if (I.no['c' + n]) return; presi.add(c.riga.n); conta.unite++; const r = c.riga, a = prendi(c.altro.id); metti_(r.tipo === 'entrata' ? { ...a, tipo: 'giroconto', versoConto: r.conto, categoria: '', quotaPersonale: null, improntaAltra: r.impronta, una: undefined, genere: undefined } : { ...a, tipo: 'giroconto', conto: r.conto, versoConto: a.conto, categoria: '', impronta: r.impronta, improntaAltra: a.impronta || null, una: undefined, genere: undefined }); });
  I.nomi.forEach((c, n) => { if (I.no['n' + n]) return; presi.add(c.riga.n); giro(c.riga, c.conto.id); });
  if (I.salvIn !== 'spese') I.salvR.forEach((r) => { presi.add(r.n); giro(r, I.salvIn); });
  // due stipendi vicini: il secondo non gonfia la potenza di spesa
  const st = I.B.filter((r) => r.tipo === 'entrata' && (tipoEntrata(r) || {}).genere === 'stip' && !(I.L[r.n] && I.L[r.n].come === 'gia')).sort((a, b) => (a.data < b.data ? -1 : 1));
  st.forEach((r, k) => { if (k && giorni(st[k - 1].data, r.data) < 15 && r.data >= aggiungi(I.al, -45)) imparato.push({ n: 'Due stipendi vicini', d: 'Conto "una volta sola" i ' + eu(r.centesimi) + ' € del ' + giornoMese(r.data) + '. Se vuoi spenderli nel mese, apri il movimento e scegli "Seconda entrata".' }); });
  // spese grosse e ripetizioni confermate
  I.big.forEach((g, n) => {
    const a = R['b' + n] || {}, l = g.righe.map((k) => I.B[k]).filter((r) => !presi.has(r.n));
    if (!l.length || !a.v) return;
    const nome = l[0].nome;
    if (a.v === 'una' || (a.v === 'rip' && a.tipo === 'fin')) { l.forEach((r) => { presi.add(r.n); nuovo(r, { una: true }); }); if (a.v === 'una') imparato.push({ n: nome + ', una volta sola', d: 'Conta nel mese e nel saldo, non nelle medie e nel ritmo.' }); else { poi.push({ nome, centesimi: g.centesimi, data: g.date[0], conto: K, ids: l.map((r) => I.seme + '-' + r.n) }); imparato.push({ n: nome + ': finanziamento', d: 'Dopo il salvataggio ti chiedo tipo e forma.' }); } return; }
    if (!a.tipo) return;
    const x = { ...nuovaRicorrenza({ nome, centesimi: g.centesimi, conto: K, categoria: proponiCategoria(nome, l[0].descrizione + ' ' + l[0].gruppo, regole), ogniMesi: a.ogni || 1, ultima: g.date[g.date.length - 1], genere: a.tipo }), id: I.seme + '-kb' + n };
    cambiaRic(x); l.forEach((r) => { presi.add(r.n); nuovo(r, { ricorrenza: x.id }); });
    imparato.push({ n: nome + ', ' + eu(g.centesimi) + ' € ' + FREQ[x.ogniMesi], d: x.ogniMesi > 1 ? 'Metto via ' + eu(g.centesimi / x.ogniMesi) + ' € al mese in un fondo.' : 'Entra nelle spese fisse e abbassa la potenza di spesa.' });
  });
  I.rip.forEach((p, n) => {
    if (R['p' + n] !== 'si') return;
    const x = { ...nuovaRicorrenza(p), id: I.seme + '-kp' + n }; cambiaRic(x);
    p.ids.forEach((id) => { if (id.startsWith('riga-')) { const r = I.B[+id.slice(5)]; if (!presi.has(r.n)) { presi.add(r.n); nuovo(r, { ricorrenza: x.id, categoria: x.categoria }); } } else metti_({ ...prendi(id), ricorrenza: x.id }); });
    imparato.push({ n: p.nome + ', ' + eu(p.centesimi) + ' € ' + FREQ[p.ogniMesi], d: 'La prossima volta la riconosco da sola.' });
  });
  for (const r of [...I.B].sort((a, b) => (a.data < b.data ? -1 : 1))) {
    if (presi.has(r.n)) continue;
    const l = I.L[r.n], a = R['r' + r.n];
    if (!l) { nuovo(r); continue; }
    if (l.come === 'gia') {
      const m = prendi(l.id), x = { ...m }; let tocca = false; conta.gia++;
      if (l.campo) { x[l.campo] = r.impronta; tocca = true; }
      if (m.attesa) { x.attesa = undefined; tocca = true; }
      if (m.centesimi !== r.centesimi && Math.abs(effetto(m, K)) === m.centesimi) { x.centesimi = r.centesimi; if (x.quotaPersonale != null) x.quotaPersonale = Math.min(x.quotaPersonale, r.centesimi); tocca = true; conta.corrette++; }
      if (tocca) metti_(x);
    } else if (l.come === 'unita' || (l.come === 'dubbio' && a === 'si')) { // vale la data e l'importo della banca
      const m = prendi(l.id); conta.unite++;
      metti_({ ...m, data: r.data, centesimi: r.centesimi, quotaPersonale: m.quotaPersonale == null ? null : Math.min(m.quotaPersonale, r.centesimi), impronta: r.impronta, descrizione: pulisci(r.descrizione), attesa: undefined });
      const rc_ = l.come === 'dubbio' && m.ricorrenza && ric.get(m.ricorrenza); if (rc_ && conAlias(rc_, r) !== rc_) cambiaRic(conAlias(rc_, r));
      if (m.centesimi !== r.centesimi) { if (l.come === 'dubbio') imparato.push({ n: m.nome, d: 'Vale l\'importo della banca: ' + eu(r.centesimi) + ' €, non ' + eu(m.centesimi) + ' €.' }); const f = m.finanziamento && fin.get(m.finanziamento); if (f && f.rate) cambiaFin({ ...f, rate: f.rate.map((q) => (q.movimento === m.id ? { ...q, centesimi: r.centesimi, pagata: r.data } : q)) }); }
    } else if (l.come === 'ric' || l.come === 'vecchia' || (['cambia', 'forse'].includes(l.come) && l.ric && (a === 'sempre' || a === 'questa'))) {
      const x = ric.get(l.ric), m = nuovo(r, { ricorrenza: x.id, nome: GENERICO.test(r.nome) ? x.nome : r.nome, scadenza: l.scad, ...(x.categoria ? { categoria: r.tipo === 'spesa' ? x.categoria : '' } : {}) });
      if (l.come !== 'vecchia') { righeRic.set(x.id, (righeRic.get(x.id) || 0) + 1); cambiaRic(dopoPaga({ ...conAlias(x, r), prossima: l.scad, ...(a === 'sempre' ? { centesimi: r.centesimi } : {}) }, m)); }
      if (a === 'sempre') imparato.push({ n: x.nome, d: 'Da adesso l\'importo previsto è ' + eu(r.centesimi) + ' €.' });
    } else if (l.come === 'rata' || (['rataDiversa', 'forse'].includes(l.come) && l.fin && (a === 'sempre' || a === 'questa'))) {
      const f = conAlias(fin.get(l.fin), r), m = nuovo(r, { finanziamento: f.id, nome: GENERICO.test(r.nome) ? f.nome : r.nome, scadenza: l.scad, categoria: f.categoria || '', ...(l.rata === 'maxi' ? { una: true } : {}) });
      cambiaFin(rataPagata(f, l.rata, m, a === 'sempre'));
      if (a === 'sempre') imparato.push({ n: f.nome, d: 'Ho aggiornato a ' + eu(r.centesimi) + ' € anche le prossime rate.' });
    } else nuovo(r);
  }
  // movimenti dell'app che la banca non ha: spiegano la differenza
  const toccatiB = new Set(I.L.filter((l) => l && l.id).map((l) => l.id)), dubbiNo = new Set(I.B.filter((r) => I.L[r.n] && I.L[r.n].come === 'dubbio' && R['r' + r.n] !== 'si').map((r) => I.L[r.n].id));
  const colpe = vivi(D.movimenti).filter((m) => (!toccatiB.has(m.id) || dubbiNo.has(m.id)) && !I.coppie.some((c, n) => !I.no['c' + n] && c.altro.id === m.id) && effetto(m, K) && ((m.data >= I.dal && m.data <= I.al) || (m.attesa && m.data < I.dal)));
  let conti = null, eA = 0, uA = 0;
  for (const m of colpe) {
    const e = effetto(m, K), a = R['c' + m.id] || (I.attese.some((x) => x.centesimi === m.centesimi && Math.abs(giorni(x.data, m.data)) <= 5) ? 'att' : '');
    if (!a) { if (e > 0) eA += e; else uA -= e; continue; }
    const y = prendi(m.id);
    if (a === 'dopp') metti_({ ...y, via: true });
    else if (a === 'att') metti_({ ...y, attesa: true });
    else { // pagata in contanti: esce da questo conto
      let c = vivi(D.conti).find((x) => x.tipo === 'contanti' && x.id !== K) || conti;
      if (!c) c = conti = { id: I.seme + '-cc', nome: 'Contanti', tipo: 'contanti', seguito: false, saldoIniziale: 0, dataSaldo: I.dal, profiloImport: null };
      metti_({ ...y, attesa: undefined, ...(y.conto === K ? { conto: c.id } : { versoConto: c.id }) });
    }
  }
  const eB = I.B.reduce((t, r) => t + (r.tipo === 'entrata' ? r.centesimi : 0), 0), uB = I.B.reduce((t, r) => t + (r.tipo === 'spesa' ? r.centesimi : 0), 0);
  return { M, ric: [...toccati.ric].map((x) => ric.get(x)), fin: [...toccati.fin].map((x) => fin.get(x)), conti, colpe, eB, uB, eA: eB + eA, uA: uB + uA, dif: eA + uA, imparato, poi, conta };
}
// Che entrata è, da quello che scrive la banca. Vuoto = non lo so, lo chiedo
function tipoEntrata(r) {
  const t = r.nome + ' ' + r.descrizione, st = STIP.test(t + ' ' + (r.gruppo || '')), solo = !/stipend|salario/i.test(t);
  const v = /tredicesima|\b13\s?[ªa°^]?\s?mensilit/i.test(t) ? 't13' : /quattordicesima|\b14\s?[ªa°^]?\s?mensilit/i.test(t) ? 't14' : /rimborso\s+(da\s+)?(modello\s+|mod\.?\s*)?730|rimborso\s+irpef|rimborso\s+fiscal/i.test(t) ? 's7' : /\barretrat/i.test(t) ? 'arr' : '';
  if (v && solo) return { genere: 'una', voce: v };
  if (st) return { genere: 'stip' };
  const k = chiaveNome(r.nome), m = k.length > 3 && !GENERICO.test(r.nome) ? vivi(D.movimenti).filter((x) => x.tipo === 'entrata' && x.genere && x.genere !== 'stip' && !VOCI_S[x.voce] && chiaveNome(x.nome) === k).sort((a, b) => (a.data < b.data ? 1 : -1))[0] : null;
  return m ? { genere: m.genere, ...(m.voce ? { voce: m.voce } : {}), ...(m.dich ? { dich: m.dich } : {}) } : null;
}
// Tipo di ogni entrata del file. Due stipendi a meno di 15 giorni: il secondo resta fuori dalla potenza di spesa
function generiEntrate(I) {
  const M = new Map(), date = vivi(D.movimenti).filter((m) => m.tipo === 'entrata' && genereE(m) === 'stip').map((m) => m.data), usate = new Set(vivi(D.movimenti).map((m) => m.voce).filter(eMese)), dette = new Map();
  I.ent.forEach((g, n) => { const a = I.r['e' + n]; if (a && a.v) g.righe.forEach((k) => dette.set(k, a.v === 'stip' ? { genere: 'stip' } : a.v === 'sec' ? { genere: 'sec', ...(a.dich ? { dich: a.dich } : {}) } : { genere: 'una', ...(a.v === 'reg' ? { voce: 'reg' } : {}) })); });
  for (const r of [...I.B].sort((a, b) => (a.data < b.data ? -1 : 1))) {
    if (r.tipo !== 'entrata' || (I.L[r.n] && ['gia', 'unita'].includes(I.L[r.n].come))) continue;
    const l = I.L[r.n], pre = l && l.ric ? vivi(D.movimenti).find((m) => m.ricorrenza === l.ric && m.genere && m.genere !== 'stip') : null; // un'entrata ricorrente resta del tipo dell'ultima volta
    const g = dette.get(r.n) || tipoEntrata(r) || (pre && { genere: pre.genere, ...(pre.voce ? { voce: pre.voce } : {}), ...(pre.dich ? { dich: pre.dich } : {}) });
    if (!g) continue;
    if (g.genere !== 'stip') { M.set(r.n, g); continue; }
    if (date.some((d) => Math.abs(giorni(d, r.data)) < 15)) { M.set(r.n, { genere: 'una' }); continue; }
    const voce_ = mesePaga(r.data); date.push(r.data);
    M.set(r.n, usate.has(voce_) ? { genere: 'stip' } : { genere: 'stip', voce: voce_ }); usate.add(voce_);
  }
  return M;
}
function confermaImport() {
  const I = U.imp, T = costruisci(I);
  if (T.dif) return set({ toast: 'Prima spiega la differenza con la banca', prima: null });
  const n = { movimenti: metti('movimenti', ...T.M.values()) };
  if (T.ric.length) n.ricorrenze = metti('ricorrenze', ...T.ric);
  if (T.fin.length) n.finanziamenti = metti('finanziamenti', ...T.fin);
  if (T.conti) n.conti = metti('conti', T.conti);
  const no = I.rip.filter((p, k) => I.r['p' + k] === 'no'); if (no.length) n.consigliNascosti = metti('consigliNascosti', ...no.map((p) => ({ id: p.chiave })));
  const detti = I.ent.flatMap((g, k) => ((I.r['e' + k] || {}).v === 'stip' ? g.date : [])); // stipendi che mi hai indicato tu
  if (D.impostazioni.tipoMese === 'stipendio' && (I.usaMesi || (!I.stip.length && detti.length))) n.mesi = mesiDaStipendi([...I.stip, ...detti]);
  const q = T.conta.nuove;
  cambia(n, { imp: { fase: 6, conto: I.conto, quanti: q, unite: T.conta.unite, poi: T.poi }, vs: { on: true, k: I.conto, s: '' }, toast: q === 1 ? '1 movimento salvato' : q + ' movimenti salvati' });
}
function vistaImporta({ conti, salvad, nomeK, i }) {
  if (U.screen !== 'importa') return { imp: {} };
  const I = U.imp || { fase: 1 }, conto = conti.some((c) => c.id === U.impC) ? U.impC : (conti[0] || {}).id, si = (k) => !I.no[k], volta = (k) => () => imp_({ no: { ...I.no, [k]: si(k) } });
  const soldi = (c, e) => ({ i: (e ? '+ ' : '− ') + eu(c) + ' €', c: e ? 'var(--ver)' : 'var(--ros)' }), scelte = (l, v, f) => l.map(([k, n]) => ({ n, ...chip(v === k), pick: f(k) }));
  const base_ = {
    f1: I.fase === 1, f0: I.fase === 1.5, f2: I.fase === 2, f3: I.fase === 3, f4: I.fase === 4, f5: I.fase === 5, f6: I.fase === 6, err: I.err || '', fasi: ['Anteprima', 'Conflitti', 'Confronto', 'Salva'].map((n, j) => ({ n, c: I.fase >= j + 2 ? 'var(--ink)' : 'var(--line)' })), senza: !conti.length, con: conti.length > 0, leggo: I.leggo ? 'Leggo il file…' : 'Scegli il file Excel o CSV',
    conti: conti.map((c) => ({ n: c.nome, ...chip(conto === c.id), pick: () => set({ impC: c.id }) })), file: (e) => fileBanca(e.target.files[0], conto, e.target), altro: () => set({ imp: null })
  };
  if (I.fase === 1.5) {
    const t = I.trovate.titoli.filter(Boolean), due = !I.col.importo, r1 = righeBanca(I.righe, I.trovate, I.col, I.conto).righe[0];
    const val = (k) => (!r1 ? '! non si legge' : k === 'data' ? giornoMese(r1.data) + ' ' + r1.data.slice(0, 4) : k === 'descrizione' ? r1.nome : (k === 'uscite' ? r1.tipo === 'spesa' : k === 'entrate' ? r1.tipo === 'entrata' : true) ? (r1.tipo === 'spesa' ? '− ' : '+ ') + eu(r1.centesimi) + ' €' : '—');
    const C = [['data', 'Data del movimento'], ['descrizione', 'Descrizione'], ...(due ? [['entrate', 'Entrate'], ['uscite', 'Uscite']] : [['importo', 'Importo']])];
    Object.assign(base_, { col: C.map(([k, n]) => ({ n, v: t.map((x) => ({ n: x, ...chip(I.col[k] === x), pick: () => imp_({ col: { ...I.col, [k]: x }, err: '' }) })) })), riga: C.map(([k, n]) => ({ n, v: val(k) })), colOk: controlla });
  }
  if (I.fase >= 2 && I.fase <= 5) {
    const R = I.r, T = costruisci(I), nBig = I.big.filter((g, n) => { const a = R['b' + n]; return !a || !a.v || (a.v === 'rip' && !a.tipo); }).length, nRip = I.rip.filter((p, n) => !R['p' + n]).length, chiedi7 = !i.funzioniSpente.includes('paga'), okE = (a) => !!a && !!a.v && (a.v !== 'sec' || !chiedi7 || !!a.dich), nEnt = I.ent.filter((g, n) => !okE(R['e' + n])).length, daDire = I.B.filter((r) => I.L[r.n] && ['dubbio', 'cambia', 'forse', 'rataDiversa'].includes(I.L[r.n].come)), nDub = daDire.filter((r) => !R['r' + r.n]).length, unite = I.B.filter((r) => I.L[r.n] && I.L[r.n].come === 'unita');
    const manca = I.fase === 2 ? nBig + nRip + nEnt : I.fase === 3 ? nDub : 0, pronto = I.fase === 2 || I.fase === 3 ? !manca : I.fase === 4 ? !T.dif : true, saltaC = !daDire.length && !unite.length;
    const setB = (n, o) => () => imp_({ r: { ...R, ['b' + n]: { ...(R['b' + n] || {}), ...o } } }), periodo = 'dal ' + giornoMese(I.dal) + ' al ' + giornoMese(I.al), quandoB = (g) => (g.date.length === 1 ? giornoMese(g.date[0]) : g.date.length + ' volte, l\'ultima il ' + giornoMese(g.date[g.date.length - 1]));
    const noteRiga = (r) => { const l = I.L[r.n]; return !l ? '' : { gia: 'già presente', unita: 'uguale a una scritta da te', dubbio: 'somiglia a una spesa scritta da te: la guardiamo dopo', ric: 'la conosco, è una spesa fissa', vecchia: 'la conosco, è una spesa fissa', cambia: 'spesa fissa con un importo diverso: la guardiamo dopo', forse: 'forse è una spesa fissa: la guardiamo dopo', rata: 'rata: la segno pagata', rataDiversa: 'rata con un importo diverso: la guardiamo dopo' }[l.come]; };
    const righe = [...I.B].sort((a, b) => (a.data < b.data ? 1 : -1)).filter((r) => !(I.L[r.n] && I.L[r.n].come === 'gia')), giro = I.coppie.length + I.nomi.length;
    Object.assign(base_, {
      op: pronto ? 1 : 0.45, bottone: I.fase === 4 ? (pronto ? 'Continua: salva' : 'Prima azzera la differenza') : manca ? (manca === 1 ? 'Manca 1 risposta' : 'Mancano ' + manca + ' risposte') : I.fase === 2 && !saltaC ? 'Continua: conflitti' : 'Continua: confronto',
      avanti: () => { if (!pronto) return set({ toast: I.fase === 4 ? 'Spiega la differenza con la banca' : 'Rispondi alle domande evidenziate', prima: null }); imp_({ fase: I.fase === 2 && saltaC ? 4 : I.fase + 1 }); const m = document.querySelector('main'); if (m) m.scrollTop = 0; }, indietro: () => imp_({ fase: I.fase === 4 && saltaC ? 2 : I.fase - 1 }),
      testa: nomeK(I.conto) + ', ' + periodo + '. Nomi, IBAN e numeri di carta sono stati tolti.', periodo: grande(periodo) + ' vale il conto della banca.',
      conta: [['Righe nel file', I.B.length], ['Già presenti, saltate', T.conta.gia], ...(I.saltate.stato ? [['Non ancora contabilizzate, saltate', I.saltate.stato]] : [])].map(([n, v]) => ({ n, v: String(v) })),
      big: I.big.map((g, n) => { const a = R['b' + n] || {}; return { $id: 'b' + n, n: g.nome, ...soldi(g.centesimi, false), d: quandoB(g) + ' · importo alto: ' + (i.entrateMese ? 'almeno il ' + numeroCorto(i.sogliaGrossa) + '% delle entrate' : 'da ' + senzaZeri(sogliaGrossa()) + ' € in su'), bd: a.v && (a.v === 'una' || a.tipo) ? '1px solid var(--line)' : '2px solid var(--ink)', v: scelte([['una', 'Una volta sola'], ['rip', 'Si ripete']], a.v, (k) => setB(n, { v: k, ogni: a.ogni || 1 })), rip: a.v === 'rip', ogni: scelte([[1, 'Mese'], [2, '2 mesi'], [3, '3 mesi'], [6, '6 mesi'], [12, 'Anno']], a.ogni || 1, (k) => setB(n, { ogni: k })), tipo: scelte([['fissa', 'Spesa fissa'], ['abb', 'Abbonamento'], ['assic', 'Assicurazione'], ['fin', 'Finanziamento']], a.tipo, (k) => setB(n, { tipo: k })) }; }),
      tutteUna: nBig > 2 ? () => imp_({ r: { ...R, ...Object.fromEntries(I.big.map((g, n) => ['b' + n, R['b' + n]]).map(([k, a]) => [k, a && a.v && (a.v === 'una' || a.tipo) ? a : { v: 'una' }])) } }) : null, quanteUna: nBig,
      rip: I.rip.map((p, n) => ({ $id: 'p' + n, n: p.nome, ...soldi(p.centesimi, false), d: giornoMese(p.ultima) + ' · ' + (p.variabile ? 'importo simile a quella del ' : 'uguale a quella del ') + giornoMese(p.prima), bd: R['p' + n] ? '1px solid var(--line)' : '2px solid var(--ink)', t: 'La segno come spesa che si ripete ' + FREQ[p.ogniMesi] + '?', v: scelte([['si', 'Sì'], ['no', 'No']], R['p' + n], (k) => rispondi('p' + n, k)) })), conDom: I.big.length + I.rip.length + I.ent.length > 0,
      ent: I.ent.map((g, n) => { const a = R['e' + n] || {}, setE = (o) => () => imp_({ r: { ...R, ['e' + n]: { ...a, ...o } } }); return { $id: 'e' + n, n: g.nome, ...soldi(g.centesimi, true), d: quandoB(g), bd: okE(a) ? '1px solid var(--line)' : '2px solid var(--ink)', v: scelte([['stip', 'Stipendio'], ['sec', 'Seconda entrata'], ['reg', 'Regalo'], ['una', 'Una volta sola']], a.v, (k) => setE({ v: k })), dich: a.v === 'sec' && chiedi7, d7: scelte([['si', 'Sì'], ['no', 'No']], a.dich, (k) => setE({ dich: k })) }; }),
      tutteEnt: nEnt > 2 ? () => imp_({ r: { ...R, ...Object.fromEntries(I.ent.map((g, n) => ['e' + n, okE(R['e' + n]) ? R['e' + n] : { v: 'una' }])) } }) : null, quanteEnt: nEnt,
      giroAltri: !I.tutti && giro > 5 ? giro - 5 : 0, giroTutti: () => imp_({ tutti: true }), conGiro: giro > 0,
      giro: [...I.coppie.map((c, n) => inter(eu(c.riga.centesimi) + ' €, ' + giornoCorto(c.riga.data), (c.riga.tipo === 'entrata' ? nomeK(c.altro.conto) + ' → ' + nomeK(I.conto) : nomeK(I.conto) + ' → ' + nomeK(c.altro.conto)) + ' · ' + c.altro.nome, si('c' + n), volta('c' + n), 'Sì', 'No')), ...I.nomi.map((c, n) => inter(eu(c.riga.centesimi) + ' €, ' + giornoCorto(c.riga.data), (c.riga.tipo === 'entrata' ? c.conto.nome + ' → ' + nomeK(I.conto) : nomeK(I.conto) + ' → ' + c.conto.nome) + ' · ' + c.riga.nome, si('n' + n), volta('n' + n), 'Sì', 'No'))].slice(0, I.tutti ? undefined : 5),
      conSalv: I.salvR.length > 0, salvT: I.salvR.length + ' righe, ' + eu(I.salvR.reduce((t, r) => t + (r.tipo === 'spesa' ? 1 : -1) * r.centesimi, 0)) + ' € in tutto.', salvV: [...salvad.filter((s) => !sulConto(s)).map((s) => [s.id, s.nome]), ['', 'Un salvadanaio fuori dall\'app'], ['spese', 'Sono spese normali']].map(([k, n]) => ({ n, ...chip(I.salvIn === k), pick: () => imp_({ salvIn: k }) })),
      stip: I.stip.length && i.tipoMese === 'stipendio' ? [inter('Usa le date degli stipendi', I.stip.length === 1 ? 'Trovato 1 stipendio, il ' + giornoMese(I.stip[0]) : 'Trovati ' + I.stip.length + ' stipendi: i mesi partono da quelle date', I.usaMesi, () => imp_({ usaMesi: !I.usaMesi }), 'Sì', 'No')] : [],
      ante: righe.slice(0, I.vedi ? 400 : 6).map((r) => ({ $id: 'a' + r.n, n: r.nome, d: giornoCorto(r.data) + (noteRiga(r) ? ' · ' + noteRiga(r) : r.tipo === 'spesa' ? ' · nuova' : ' · entrata nuova'), ...soldi(r.centesimi, r.tipo === 'entrata') })), conAnte: righe.length > 0, altre: !I.vedi && righe.length > 6 ? righe.length - 6 : 0, vedi: () => imp_({ vedi: true }), nienteNuovo: !righe.length,
      unite: unite.slice(0, 12).map((r) => ({ $id: 'u' + r.n, n: r.nome, d: giornoCorto(r.data) + ' · stesso conto e stesso importo', ...soldi(r.centesimi, r.tipo === 'entrata') })), conUnite: unite.length > 0, quanteUnite: unite.length > 12 ? 'e altre ' + (unite.length - 12) : '',
      dubbi: daDire.map((r) => {
        const l = I.L[r.n], k = 'r' + r.n, m = l.id && D.movimenti.find((x) => x.id === l.id), nome = m ? m.nome : l.ric ? D.ricorrenze.find((x) => x.id === l.ric).nome : D.finanziamenti.find((x) => x.id === l.fin).nome, rata = l.come === 'rataDiversa', v = R[k];
        return { $id: k, t: rata ? 'Rata di ' + nome + ': l\'importo è diverso' : nome + ': è la stessa spesa?', bi: soldi(r.centesimi, r.tipo === 'entrata').i, bd_: giornoMese(r.data) + ' · ' + r.nome, ai: soldi(m ? m.centesimi : l.atteso, r.tipo === 'entrata').i, ad: giornoMese(m ? m.data : l.scad) + (m ? ' · ' + m.nome : ''), chi: m ? 'Scritta da te' : 'Prevista', col: soldi(1, r.tipo === 'entrata').c, bd: v ? 'var(--line)' : 'var(--ink)',
          v: scelte(m ? [['si', 'Sì, è la stessa'], ['due', 'No, sono due']] : l.come === 'forse' ? [['questa', 'Sì, è la stessa'], ['no', 'No, è un\'altra']] : rata ? [['sempre', 'Sì, cambia anche le prossime'], ['questa', 'Solo questa'], ['no', 'Non è la rata']] : [['sempre', 'Sì, e l\'importo nuovo resta'], ['questa', 'Sì, solo questa volta'], ['no', 'No, è un\'altra']], v, (x) => rispondi(k, x)),
          nota: v === 'si' ? 'Resta una spesa sola da ' + eu(r.centesimi) + ' €, con la data della banca.' : v === 'due' ? 'Le tengo tutte e due. Il confronto con la banca dirà se torna.' : !v && l.come !== 'forse' ? 'Se dici sì, vale l\'importo della banca.' : v === 'questa' && l.come === 'forse' ? 'La prossima volta la riconosco da questo nome.' : '' };
      }),
      conf: [{ n: 'Entrate', b: '+ ' + eu(T.eB), a: '+ ' + eu(T.eA), c: 'var(--ver)' }, { n: 'Uscite', b: '− ' + eu(T.uB), a: '− ' + eu(T.uA), c: 'var(--ros)' }], dif: eu(T.dif) + ' €', difC: T.dif ? 'var(--ros)' : 'var(--ver)', torna: !T.dif && !T.colpe.length ? '✓ App e banca coincidono: non c\'è niente da spiegare.' : '',
      colpe: T.colpe.map((m) => { const e = effetto(m, I.conto), v = R['c' + m.id] || (I.attese.some((x) => x.centesimi === m.centesimi && Math.abs(giorni(x.data, m.data)) <= 5) ? 'att' : ''); return { $id: 'c' + m.id, n: m.nome, ...soldi(m.centesimi, e > 0), d: giornoMese(m.data) + ', ' + (m.origine === 'import' ? 'importata prima' : 'scritta a mano') + ' su ' + nomeK(I.conto) + '. Nel file della banca ' + (v === 'att' && !R['c' + m.id] ? 'c\'è, ma non è ancora contabilizzata.' : 'non c\'è.'), bd: v ? 'var(--line)' : 'var(--ros)', v: scelte([['cont', e > 0 ? 'Ricevuta in contanti' : 'Pagata in contanti'], ['dopp', 'È un doppione'], ['att', 'La banca non l\'ha ancora']], v, (k) => rispondi('c' + m.id, k)), e: { cont: 'La sposto su Contanti.', dopp: 'La elimino: la spesa resta una sola.', att: 'Resta in attesa. La controllo al prossimo file.' }[v] || '' }; }),
      tutteAtt: T.colpe.filter((m) => !R['c' + m.id]).length > 4 ? () => imp_({ r: { ...R, ...Object.fromEntries(T.colpe.filter((m) => !R['c' + m.id]).map((m) => ['c' + m.id, 'att'])) } }) : null,
      fine: [['Righe nel file', String(I.B.length)], ['Nuove', String(T.conta.nuove)], ['Unite a spese già scritte', String(T.conta.unite)], ['Già presenti', String(T.conta.gia)], ...(T.conta.corrette ? [['Importi corretti come in banca', String(T.conta.corrette)]] : []), ...T.colpe.slice(0, 6).map((m) => [m.nome, { cont: 'spostata in contanti', dopp: 'eliminata', att: 'in attesa' }[R['c' + m.id] || 'att']])].map(([n, v]) => ({ n, v, c: 'inherit' })).concat([{ n: 'Uscite per la banca', v: '− ' + eu(T.uB) + ' €', c: 'var(--ros)' }, { n: 'Uscite per l\'app', v: '− ' + eu(T.uA) + ' €', c: 'var(--ros)' }, { n: 'Differenza', v: '0,00 €, torna', c: 'var(--ver)' }]),
      conImparato: T.imparato.length > 0, imparato: T.imparato, salva: confermaImport, salvaN: T.conta.nuove ? 'Salva ' + T.conta.nuove + (T.conta.nuove === 1 ? ' movimento' : ' movimenti') : T.M.size ? 'Conferma' : 'Chiudi: niente di nuovo',
      vecchie: (() => { const n = I.B.filter((r) => !(I.L[r.n] && I.L[r.n].come === 'gia') && r.data < D.conti.find((c) => c.id === I.conto).dataSaldo).length; return n ? n + ' movimenti sono di prima del saldo di partenza: entrano nelle analisi, non cambiano il saldo.' : ''; })()
    });
  }
  if (I.fase === 6) Object.assign(base_, { quanti: I.quanti === 1 ? '1 movimento salvato' : I.quanti + ' movimenti salvati', poi: (I.poi || []).map((p) => ({ n: 'Completa il finanziamento: ' + p.nome, apri: () => finanziaDa(p) })) });
  return { imp: base_ };
}
