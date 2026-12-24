// Tasse: scadenze, 730 e F24. L'app prepara i dati, il pagamento si fa dalla banca
const annoPag = (fine) => { const o = oggi(), a = +o.slice(0, 4); return lavorativo(a + '-' + fine) >= o ? a : a + 1; }; // il primo anno con il termine non ancora passato
const NT0 = (t) => ({ t: t || 'imu', imm: '3918', com: D.impostazioni.comune || '', num: '1', rata: oggi().slice(5) > '06-20' && oggi().slice(5) <= '12-16' ? 'saldo' : 'acconto', calc: true, ren: '', ali: '', mol: '160', poss: '100', mesi: '12', imp: '', vers: oggi().slice(5) > '07-31' && oggi().slice(5) <= '11-30' ? 'nov' : 'giu', lug: false, sal: '', acc: '', reg: '', cre: '', adC: '', adA: '', tImp: '', rn: '1', rt: '1', tA: oggi().slice(0, 4), tD: '', an: '', fondo: false, alt: [{ s: 'ER', c: '', e: '', r: '', a: String(+oggi().slice(0, 4) - 1), i: '' }] });
const dataPiena = (d) => giornoMese(d) + ' ' + d.slice(0, 4);
const fraQuanto = (d) => { const n = giorni(oggi(), d); return n < 0 ? 'scaduto da ' + -n + (n === -1 ? ' giorno' : ' giorni') : n === 0 ? 'oggi' : n === 1 ? 'domani' : 'tra ' + n + ' giorni'; };
// Una riga come la chiede la banca. Le caselle vuote sono scritte "vuoto": così non le inventi
const rigaF24 = (r) => ({ c: r.c || '····', d: (CODICI[r.c] || 'Codice scritto da te') + ' · ' + SEZIONI[r.s], i: eu(r.centesimi), celle: [['Sezione', r.s], ['Codice ente', r.s === 'ER' ? 'vuoto' : r.e || '····'], ['Anno', r.a || '····'], ...(codiceImu(r.c) ? [['Acconto', /^(acconto|tutto)/.test(r.x) ? 'X' : 'vuoto'], ['Saldo', /^(saldo|tutto)/.test(r.x) ? 'X' : 'vuoto'], ['Immobili', r.n]] : []), ['Rateazione', r.r || 'vuoto'], ['A debito', eu(r.centesimi)]].map(([n, v]) => ({ n, v })) });
const testoF24 = (f) => [f.nome, 'Da pagare entro il ' + dataPiena(f.scadenza), ''].concat(f.righe.map((r) => { const x = rigaF24(r); return x.c + '  ' + x.d + '\r\n' + x.celle.map((k) => '  ' + k.n + ': ' + k.v).join('\r\n'); }), ['', 'Totale a debito: ' + eu(totaleF24(f)) + ' €']).join('\r\n');

function vistaTasse({ C, i, o, conti, me }) {
  const scr = U.screen, tutti_ = perScadenza(vivi(D.f24)), aperti = tutti_.filter((x) => !x.pagato), pagati = tutti_.filter((x) => x.pagato).reverse(), acceso = !i.funzioniSpente.includes('paga');
  const apri = (x) => () => set({ screen: 'f24uno', f24Id: x.id, f24P: { d: oggi() }, toast: '' });
  // avvisi in Home: da 30 giorni prima, più forti negli ultimi 2
  const avF = !acceso ? [] : aperti.filter((x) => giorni(o, x.scadenza) <= 30 && (giorni(o, x.scadenza) <= 2 || !rinviato('f24-' + x.id))).map((x) => { const n = giorni(o, x.scadenza); return { $id: x.id, t: 'F24: ' + x.nome, i: eu(totaleF24(x)), d: n < 0 ? 'È scaduto il ' + giornoMese(x.scadenza) + '. Paga presto: sanzione e interessi crescono con i giorni.' : 'Da pagare entro il ' + giornoMese(x.scadenza) + ', ' + fraQuanto(x.scadenza) + '.', bd: n <= 2 ? 'var(--ros)' : 'var(--ink)', apri: apri(x), dopo: n > 2 ? () => rinvia('f24-' + x.id, aggiungi(x.scadenza, -2), 'Te lo ricordo di nuovo 2 giorni prima') : null }; });
  if (!['tasse', 's730', 'f24', 'f24nuovo', 'f24uno'].includes(scr)) return { avF, tx: {}, fx: {}, fu: {} };
  const scelte = (l, v, f) => l.map(([k, n]) => ({ n, ...chip(v === k), pick: () => f(k) })), voce = (x) => ({ $id: x.id, n: x.nome, i: eu(totaleF24(x)), d: x.pagato ? 'pagato il ' + dataPiena(x.pagato) : 'entro il ' + dataPiena(x.scadenza) + ', ' + fraQuanto(x.scadenza), apri: apri(x) });
  const T = i.cosaTasse, date = [], giorno = (fine, n, d) => { const x = lavorativo(annoPag(fine) + '-' + fine); date.push({ d0: x, n, d, g: giornoMese(x), t: fraQuanto(x) }); }, nuovo = (t) => () => set({ screen: 'f24nuovo', nf24: NT0(t), toast: '' });
  if (T.includes('imu')) { giorno('06-16', 'IMU, acconto', 'oppure tutto l\'anno in una volta'); giorno('12-16', 'IMU, saldo', 'con le aliquote definitive del Comune'); }
  if (T.includes('irpef') || T.includes('ced')) { const n = [T.includes('irpef') ? 'IRPEF' : '', T.includes('ced') ? 'cedolare' : ''].filter(Boolean).join(' e '); giorno('06-30', n + ', saldo e primo acconto', 'fino al 30 luglio con lo 0,40% in più'); giorno('11-30', n + ', secondo acconto', 'non si divide in rate'); }
  if (T.includes('dat') || T.includes('irpef')) giorno('09-30', 'Invio del 730', 'sui redditi del ' + (annoPag('09-30') - 1));
  date.sort((a, b) => (a.d0 < b.d0 ? -1 : 1));
  const p0 = aperti[0], tx = {
    pross: p0 ? { n: p0.nome, i: eu(totaleF24(p0)), q: giornoMese(p0.scadenza) + ', ' + fraQuanto(p0.scadenza), apri: apri(p0) } : null, conF: aperti.length ? aperti.length + (aperti.length === 1 ? ' da pagare' : ' da pagare') : 'Niente da pagare', totF: aperti.length ? eu(aperti.reduce((t, x) => t + totaleF24(x), 0)) + ' €' : '',
    cosa: [['imu', 'IMU'], ['irpef', '730 senza sostituto'], ['ced', 'Affitti con cedolare'], ['dat', '730 con datore di lavoro']].map(([k, n]) => { const on = T.includes(k); return { n: (on ? '✓ ' : '') + n, ...chip(on), pick: () => imposta({ cosaTasse: on ? T.filter((x) => x !== k) : [...T, k] }) }; }), date, vuoto: !date.length,
    come: scelte([['dat', 'Con il datore di lavoro'], ['senza', 'Senza sostituto']], i.come730, (k) => imposta({ come730: k })), senza: i.come730 === 'senza', comeN: i.come730 === 'dat' ? 'Rimborso o debito passano in busta paga. Non ti serve un F24.' : 'Il rimborso arriva dall\'Agenzia delle Entrate. Il debito lo paghi tu con l\'F24, entro il 30 giugno.', anno730: '730 del ' + annoPag('09-30') + ', sui redditi del ' + (annoPag('09-30') - 1) + '. È una stima: il conto ufficiale è nella dichiarazione.',
    f730: nuovo('irpef'), nuovo: nuovo(T.includes('imu') ? 'imu' : T.includes('irpef') ? 'irpef' : T.includes('ced') ? 'ced' : 'imu'), gruppi: [{ n: 'Da pagare', v: aperti.map(voce) }, { n: 'Pagati', v: pagati.map(voce) }].filter((g) => g.v.length)
  };

  // costruzione guidata: ogni tipo sa quali codici usare
  let fx = {};
  if (scr === 'f24nuovo') {
    const f = U.nf24 || NT0(), setF = (o_) => set({ nf24: { ...(U.nf24 || f), ...o_ } }), D_ = (x) => Math.max(0, leggiImporto(x)), pz = (x) => Math.max(0, leggiPercento(x)), c = (l, k, u, x = {}) => base({ l, u: u || '', v: f[k] ?? '', set: (e) => setF({ [k]: e.target.value }), ...x }), righe = [], ente = f.com.trim().toUpperCase();
    let nome = '', scade = '';
    const piu = (s, cod, euro_, x = {}) => { const cs = Math.round(euro_ * 100); if (cs > 0) righe.push({ s, c: cod, e: s === 'ER' ? '' : ente, x: '', n: '', r: '0101', a: '', centesimi: cs, ...x }); };
    fx = { imu: f.t === 'imu', redd: f.t === 'irpef' || f.t === 'ced', tari: f.t === 'tari', altro: f.t === 'altro', tipi: scelte([['imu', 'IMU'], ['irpef', 'IRPEF dalla dichiarazione'], ['ced', 'Cedolare secca'], ['tari', 'TARI'], ['altro', 'Altro codice']], f.t, (k) => setF({ t: k, an: '' })), des: { imu: 'La tassa del Comune su seconde case, terreni e aree.', irpef: 'Il debito del 730 senza sostituto o del modello Redditi.', ced: 'La tassa sugli affitti di case con cedolare secca.', tari: 'I rifiuti, quando il Comune chiede di pagare con F24.', altro: 'Scrivi tu i codici che leggi su un avviso.' }[f.t] };
    const annoC = (fine) => { const n = Math.round(leggiImporto(f.an)); return n >= 2000 && n < 2100 ? n : annoPag(fine); };
    if (fx.imu) {
      const ter = f.imm === '3914', area = f.imm === '3916', fine = f.rata === 'saldo' ? '12-16' : '06-16', AN = annoC(fine), anno = imuAnno(f.imm, D_(f.ren), pz(f.ali), D_(f.mol), pz(f.poss), D_(f.mesi)), q = f.rata === 'tutto' ? anno : due2(anno / 2);
      piu('EL', f.imm, f.calc ? q : D_(f.imp), { x: f.rata, n: String(Math.round(D_(f.num)) || 1), r: '', a: String(AN) }); nome = 'IMU ' + AN + ', ' + { acconto: 'acconto', saldo: 'saldo', tutto: 'tutto insieme' }[f.rata]; scade = lavorativo(AN + '-' + fine);
      const E = euro, conto = !f.calc || !anno ? '' : (area ? E(D_(f.ren)) + ' × ' : E(D_(f.ren)) + (ter ? ' × 1,25 × 135 × ' : ' × 1,05 × ' + f.mol + ' × ')) + f.ali + '%' + (pz(f.poss) !== 100 ? ' × ' + f.poss + '%' : '') + (D_(f.mesi) < 12 ? ' × ' + f.mesi + '/12' : '') + ' = ' + E(anno) + ' € all\'anno';
      Object.assign(fx, { imm: scelte([['3918', 'Seconda casa o altro fabbricato'], ['3914', 'Terreno'], ['3916', 'Area fabbricabile'], ['3912', 'Prima casa di lusso']], f.imm, (k) => setF({ imm: k })), immN: f.imm === '3912' ? 'La prima casa paga solo se è di categoria A/1, A/8 o A/9.' : ter ? 'Molti terreni non pagano: controlla le esenzioni del tuo Comune.' : '', c1: [c('Codice del Comune', 'com', '', { ph: 'Es. H501' }), c('Quanti immobili', 'num', '', { im: 'numeric' }), c('Anno', 'an', '', { im: 'numeric', ph: String(AN) })],
        rata: scelte([['acconto', 'Acconto'], ['saldo', 'Saldo'], ['tutto', 'Tutto insieme']], f.rata, (k) => setF({ rata: k })), calc: scelte([[true, 'Calcolalo'], [false, 'Lo so già']], f.calc, (k) => setF({ calc: k })), conto, contoN: 'Rendita e dati catastali sono nella visura. L\'aliquota è sul sito del Comune.' + (area || ter ? '' : ' Moltiplicatore: 160 per case, box e cantine, 80 per uffici, 55 per negozi.'), conCalc: f.calc,
        c2: f.calc ? [c(area ? 'Valore dell\'area' : ter ? 'Reddito dominicale' : 'Rendita catastale', 'ren', '€', { ph: '0,00' }), c('Aliquota', 'ali', '%', { ph: 'Es. 1,06' }), ...(area || ter ? [] : [c('Moltiplicatore', 'mol', '×')]), c('Quota tua', 'poss', '%'), c('Mesi di possesso', 'mesi', 'mesi')] : [c('Importo da pagare', 'imp', '€', { ph: '0,00' })] });
    } else if (fx.redd) {
      const ced = f.t === 'ced', giu = f.vers === 'giu', AN = annoC(giu ? '06-30' : '11-30'), aT = D_(f.acc), { giugno, novembre } = dividiAcconto(aT), m = giu && f.lug ? 1.004 : 1, prima = String(AN - 1), ora = String(AN);
      if (giu) { piu('ER', ced ? '1842' : '4001', D_(f.sal) * m, { a: prima }); piu('ER', ced ? '1840' : '4033', giugno * m, { a: ora }); if (!ced) { piu('RG', '3801', D_(f.reg) * m, { e: f.cre.trim(), a: prima }); piu('EL', '3844', D_(f.adC) * m, { a: prima }); piu('EL', '3843', D_(f.adA) * m, { a: ora }); } } else piu('ER', ced ? '1841' : '4034', novembre, { a: ora });
      nome = (ced ? 'Cedolare secca' : 'IRPEF') + ', ' + (giu ? 'saldo ' + prima + (giugno ? ' e acconto ' + ora : '') : 'secondo acconto ' + ora); scade = lavorativo(AN + (giu ? (f.lug ? '-07-30' : '-06-30') : '-11-30'));
      Object.assign(fx, { vers: scelte([['giu', 'Saldo e primo acconto'], ['nov', 'Secondo acconto']], f.vers, (k) => setF({ vers: k })), conQuando: giu, quando: scelte([[false, 'Entro il 30 giugno'], [true, 'Entro il 30 luglio, +0,40%']], f.lug, (k) => setF({ lug: k })), c1: [...(giu ? [c('Saldo ' + prima, 'sal', '€', { ph: '0,00' })] : []), c('Acconto ' + ora + ', totale', 'acc', '€', { ph: '0,00' }), ...(giu && !ced ? [c('Addizionale regionale', 'reg', '€', { ph: '0,00' }), c('Codice Regione', 'cre', '', { ph: 'Es. 08' }), c('Addiz. comunale, saldo', 'adC', '€', { ph: '0,00' }), c('Addiz. comunale, acconto', 'adA', '€', { ph: '0,00' }), c('Codice del Comune', 'com', '', { ph: 'Es. H501' })] : []), c('Anno in cui paghi', 'an', '', { im: 'numeric', ph: ora })],
        reddN: aT <= 51.65 ? 'L\'acconto non si paga fino a 51,65 €.' : giugno ? 'Acconto diviso in due: ' + euro(giugno) + ' € a giugno (40%) e ' + euro(novembre) + ' € a novembre (60%).' : 'Sotto 257,52 € l\'acconto si paga tutto a novembre.' });
    } else if (fx.tari) {
      const due = (x) => String(Math.round(D_(x)) || 1).padStart(2, '0');
      piu('EL', '3944', D_(f.tImp), { r: due(f.rn) + due(f.rt), a: f.tA.trim() }); nome = 'TARI ' + f.tA.trim() + (+f.rt > 1 ? ', rata ' + f.rn + ' di ' + f.rt : ''); scade = f.tD;
      fx.c1 = [c('Importo', 'tImp', '€', { ph: '0,00' }), c('Codice del Comune', 'com', '', { ph: 'Es. H501' }), c('Rata numero', 'rn', '', { im: 'numeric' }), c('Su quante rate', 'rt', '', { im: 'numeric' }), c('Anno', 'tA', '', { im: 'numeric' }), c('Scadenza', 'tD', '', { t: 'date' })];
    } else {
      const mod = (j, o_) => setF({ alt: (U.nf24 || f).alt.map((x, k) => (k === j ? { ...x, ...o_ } : x)) });
      f.alt.forEach((x) => { const cs = Math.round(D_(x.i) * 100); if (cs > 0) righe.push({ s: x.s, c: x.c.trim().toUpperCase(), e: x.s === 'ER' ? '' : x.e.trim().toUpperCase(), x: '', n: '1', r: x.r.trim(), a: x.a.trim(), centesimi: cs }); }); nome = 'F24, codice ' + (f.alt[0].c.trim() || '····'); scade = f.tD;
      Object.assign(fx, { piu: () => setF({ alt: [...f.alt, { ...f.alt[0], c: '', i: '' }] }), c1: [c('Scadenza', 'tD', '', { t: 'date' })], righe: f.alt.map((x, j) => { const k = (l, y, u, ph) => base({ l, u: u || '', v: x[y], ph: ph || '', set: (e) => mod(j, { [y]: e.target.value }) }); return { n: 'Riga ' + (j + 1), sez: scelte([['ER', 'Stato'], ['RG', 'Regione'], ['EL', 'Comune']], x.s, (q) => mod(j, { s: q })), campi: [k('Codice tributo', 'c', '', 'Es. 4001'), ...(x.s === 'ER' ? [] : [k('Codice ente', 'e', '', 'Es. H501')]), k('Rateazione', 'r', '', 'Es. 0101'), k('Anno', 'a'), k('Importo', 'i', '€', '0,00')], togli: j ? () => setF({ alt: f.alt.filter((y, n) => n !== j) }) : null }; }) });
    }
    const tot = righe.reduce((t, r) => t + r.centesimi, 0), okD = dataValida(scade), mesi = okD && scade > o ? mesiDa(me.dal, scade) : 1, quota = Math.round(tot / mesi);
    const manca = !tot ? 'Scrivi gli importi' : righe.some((r) => !/^[A-Z0-9]{4}$/.test(r.c)) ? 'Il codice tributo ha 4 caratteri' : righe.some((r) => r.s === 'EL' && !/^[A-Z]\d{3}$/.test(r.e)) ? 'Il codice del Comune ha una lettera e tre cifre, come H501' : righe.some((r) => r.s === 'RG' && !/^\d\d$/.test(r.e)) ? 'Il codice della Regione ha due cifre, come 08' : righe.some((r) => !/^\d{4}$/.test(r.a)) ? 'Scrivi l\'anno con quattro cifre' : !okD ? 'Scrivi la scadenza' : '';
    Object.assign(fx, { anteprima: righe.map(rigaF24), niente: righe.length ? '' : 'Scrivi gli importi: qui vedi le caselle da riempire.', tot: eu(tot), scad: okD ? 'Da pagare entro il ' + dataPiena(scade) + ', ' + fraQuanto(scade) + '.' : '',
      fondo: [inter('Metti via un po\' ogni mese', tot && okD && scade > o ? eu(quota) + ' € per ' + mesi + (mesi === 1 ? ' mese' : ' mesi') + ': la potenza di spesa si abbassa' : 'La potenza di spesa si abbassa un po\' ogni mese', f.fondo, () => setF({ fondo: !f.fondo }), 'Sì', 'No')],
      salva: () => {
        if (manca) return set({ toast: manca, prima: null });
        const id = nuovoId('t'), sal = f.fondo && scade > o ? nuovoId('s') : '', nuovi = { f24: metti('f24', { id, nome, scadenza: scade, pagato: '', movimento: '', righe, salvadanaio: sal }) };
        if (sal) nuovi.salvadanai = metti('salvadanai', { id: sal, nome, obiettivo: tot, saldo: 0, saldoFermo: 0, scadenza: scade, acceso: true, dove: 'conto', mensile: quota, nato: o, f24: id });
        if (/^[A-Z]\d{3}$/.test(ente) && ente !== i.comune) nuovi.impostazioni = { ...D.impostazioni, comune: ente };
        cambia(nuovi, { f24Id: id, f24P: { d: oggi() }, screen: 'f24uno', nf24: null, toast: 'F24 salvato: ti avviso 30 giorni prima' });
      } });
  }

  // un F24 salvato
  const u = scr === 'f24uno' && vivi(D.f24).find((x) => x.id === U.f24Id); let fu = {};
  if (u) {
    const t = totaleF24(u), sl = vivi(D.salvadanai).find((x) => x.id === u.salvadanaio), K = conti.some((c) => c.id === U.f24K) ? U.f24K : contoPer('spesa');
    fu = { si: true, n: u.nome, i: eu(t), righe: u.righe.map(rigaF24), aperto: !u.pagato, stato: u.pagato ? '✓ Pagato il ' + dataPiena(u.pagato) : 'Da pagare entro il ' + dataPiena(u.scadenza) + ', ' + fraQuanto(u.scadenza), fondo: sl && !u.pagato ? 'Nel fondo: ' + eu(C.salv.get(sl.id)) + ' € di ' + eu(sl.obiettivo) + ' €. Metti via ' + eu(quotaMese(sl, C, me)) + ' € al mese.' : '',
      copia: () => copiaTesto(testoF24(u), 'Dati copiati: incollali dove ti servono'), scarica: () => { scaricaTesto(chiaveTesto(u.nome) + '.txt', testoF24(u) + '\r\n', 'text/plain'); set({ toast: 'Riepilogo scaricato', prima: null }); }, via: () => cambia({ f24: togli('f24', u.id), ...(sl ? { salvadanai: togli('salvadanai', sl.id) } : {}) }, { screen: 'f24', toast: 'F24 eliminato' }),
      conti: scelte(conti.map((c) => [c.id, c.nome]), K, (k) => set({ f24K: k })), quando: [campo('Pagato il', 'f24P', 'd', '', { t: 'date' })],
      paga: () => {
        const d = U.f24P.d; if (!dataValida(d) || d > o) return set({ toast: 'Scrivi una data valida, non futura', prima: null });
        const m = { id: nuovoId('m'), data: d, tipo: 'spesa', centesimi: t, conto: K, versoConto: null, nome: 'F24 ' + u.nome, descrizione: '', categoria: '', nota: '', origine: 'manuale', impronta: null, ricorrenza: null, collegato: null, quotaPersonale: null, una: true, tassa: true };
        cambia({ movimenti: metti('movimenti', m), f24: metti('f24', { ...u, pagato: d, movimento: m.id }), ...(sl ? { salvadanai: togli('salvadanai', sl.id) } : {}) }, { toast: 'F24 segnato pagato' });
      } };
  }
  return { avF, tx, fx, fu };
}
const perScadenza = (l) => [...l].sort((a, b) => (a.scadenza < b.scadenza ? -1 : 1));
