// MODULO 17: fondi, potenza di spesa e quadro del mese. Leggono D e non lo cambiano
const GENERI = { fissa: 'Spesa fissa', abb: 'Abbonamento', assic: 'Assicurazione', tassa: 'Tassa', rata: 'Finanziamento', maxi: 'Finanziamento' };
const STIP = /stipend|emolument|salario/i;
const viva = (r) => !r.fine || r.prossima <= r.fine;
const fissa = (m) => !!(m.ricorrenza || m.finanziamento);
const diOgniGiorno = (m) => m.tipo === 'spesa' && !fissa(m) && !m.una && !m.tassa;
// Che entrata è: stipendio, seconda entrata (solo se la segni tu) oppure una volta sola
// Due stipendi a meno di 15 giorni (la tredicesima, per esempio): il secondo conta "una volta sola", finché non lo cambi tu
let ricordo = { di: null, veri: null };
function stipendiVeri() {
  if (ricordo.di === D.movimenti && ricordo.mesi === D.mesi) return ricordo.veri;
  const apre = new Set(vivi(D.mesi).map((x) => x.movimento).filter(Boolean)), veri = new Set(); let prima = '';
  for (const m of vivi(D.movimenti).filter((x) => x.tipo === 'entrata' && (apre.has(x.id) || x.genere === 'stip' || (!x.genere && STIP.test(x.nome + ' ' + (x.descrizione || ''))))).sort((a, b) => (a.data < b.data ? -1 : 1))) {
    if (!apre.has(m.id) && prima && giorni(prima, m.data) < 15) continue;
    veri.add(m.id); prima = m.data;
  }
  ricordo = { di: D.movimenti, mesi: D.mesi, veri };
  return veri;
}
const genereE = (m) => m.genere || (stipendiVeri().has(m.id) ? 'stip' : 'una');
const accesa = (s) => s.acceso !== false;
const sulConto = (s) => s.dove === 'conto';
// Il giorno in cui il mese parte di solito, senza anticipi e fine settimana: serve per contare i mesi
function nominale(d) {
  const i = D.impostazioni, [a, m] = d.split('-').map(Number), g = i.tipoMese === 'stipendio' ? i.giornoStipendio : 1;
  return [-1, 0, 1].map((k) => dataStipendio(a, m + k, g, 'no').nominale).sort((x, y) => Math.abs(giorni(x, d)) - Math.abs(giorni(y, d)))[0];
}
function quantiMesi(da, a) { const g = D.impostazioni.tipoMese === 'stipendio' ? D.impostazioni.giornoStipendio : 1; let n = 0; while (n < 600 && avanza(da, n, g) <= a) n++; return n; }
const mesiDa = (da, a) => Math.max(1, (+a.slice(0, 4) - +da.slice(0, 4)) * 12 + +a.slice(5, 7) - +da.slice(5, 7) + (a.slice(8) < da.slice(8) ? -1 : 0));
// Fondo di una spesa che non si paga ogni mese: importo diviso per i mesi che mancavano quando è partito
function fondoRic(r, dal) {
  const s = nominale(r.fondoDal || dal), T = Math.max(1, quantiMesi(s, r.prossima)), k = Math.min(T, quantiMesi(s, nominale(dal)));
  return { quota: k ? r.centesimi / T : 0, messo: r.centesimi * k / T, mesi: T };
}
// Tutto quello che si ripete: ricorrenze scritte da te, più la prossima rata di ogni finanziamento
function ripetute() {
  const l = vivi(D.ricorrenze).filter(viva).map((r) => ({ ...r, chi: r.chi || 'banca', genere: r.genere || 'fissa' }));
  for (const f of vivi(D.finanziamenti)) {
    const r = f.forma === 'quinto' ? null : prossimaRata(f), x = { fin: f.id, tipo: 'spesa', variabile: false, conto: f.conto || null, categoria: f.categoria, ogniMesi: 1, fine: null, chi: f.chi || 'banca' };
    if (r) l.push({ ...x, id: 'f-' + f.id, rata: r.id, nome: f.nome, centesimi: r.centesimi, prossima: r.data, giorno: +r.data.slice(8), genere: 'rata' });
    if (f.maxi && f.fine === 'pago' && !f.maxiPagata && f.maxiData <= aggiungi(oggi(), 60)) l.push({ ...x, id: 'x-' + f.id, rata: 'maxi', nome: 'Maxi rata, ' + f.nome, centesimi: f.maxi, prossima: f.maxiData, giorno: +f.maxiData.slice(8), genere: 'maxi' });
  }
  return l;
}
const quotaDi = (id) => (vivi(D.buste).find((b) => b.categoria === id) || {}).quota || 0;
// Quello che un mese ha già di fisso e quello che resta per ogni giorno
function quadroMese(me, C) {
  const i = D.impostazioni, nel = C.mov.filter((m) => m.data >= me.dal && m.data <= me.al), pagato = new Map(), perCat = new Map(), fisse = [], lunghe = [], rate = [];
  const cat = (id, c) => perCat.set(id || '', (perCat.get(id || '') || 0) + c);
  for (const m of nel) if (m.tipo === 'spesa' && fissa(m) && !m.una) { const k = m.ricorrenza || m.finanziamento; pagato.set(k, (pagato.get(k) || 0) + C.vera(m)); }
  for (const r of vivi(D.ricorrenze)) {
    if (r.tipo === 'entrata') continue;
    if (r.ogniMesi > 1) {
      const f = viva(r) ? fondoRic(r, me.dal) : { quota: 0, messo: 0, mesi: 0 }, c = Math.round((r.quotaMese && r.quotaMese.mese === me.id ? r.quotaMese.c : 0) + f.quota);
      if (c || f.messo) { lunghe.push({ r, c, messo: Math.round(f.messo), mesi: f.mesi }); cat(r.categoria, c); }
    } else {
      const c = (pagato.get(r.id) || 0) + (viva(r) && r.prossima <= me.al ? r.centesimi : 0);
      if (c) { fisse.push({ r, c }); cat(r.categoria, c); }
    }
  }
  for (const f of vivi(D.finanziamenti)) {
    if (f.forma === 'quinto') continue;
    const c = f.forma === 'revolving' ? (pagato.get(f.id) || 0) + (f.debito > 0 && f.prossima <= me.al ? Math.min(f.rata, f.debito) : 0)
      : f.rate.reduce((t, r) => t + ((r.pagata ? r.pagata >= me.dal && r.pagata <= me.al : r.data <= me.al) ? r.centesimi : 0), 0);
    if (c) { rate.push({ f, c }); cat(f.categoria, c); }
  }
  const di = (g) => nel.reduce((t, m) => t + (m.tipo === 'entrata' && genereE(m) === g ? (g === 'stip' ? pagaE(m) : m.centesimi) : 0), 0), vero = di('stip'), stip = vero || i.entrateMese, sec = di('sec');
  const kq = i.modoQuote === 'perc' && stip > 0 ? 1 + sec / stip : 1, fissaDi = (id) => perCat.get(id) || 0;
  return { nel, fisse, lunghe, rate, stip, stipPrevisto: !vero, sec, una: di('una') + nel.reduce((t, m) => t + (m.tipo === 'entrata' ? dentroE(m) : 0), 0), kq, fissaDi, quotaG: (id) => Math.round(Math.max(0, quotaDi(id) - fissaDi(id)) * kq), quotaFerma: (id) => Math.max(0, quotaDi(id) - fissaDi(id)) };
}
// Quote da conservare quando un mese si chiude
function quoteDelMese(me) {
  const q = quadroMese(me, conti_()), l = vivi(D.categorie).filter((c) => c.attiva !== false);
  return { quote: Object.fromEntries(vivi(D.buste).map((b) => [b.categoria, b.quota])), ogniGiorno: Object.fromEntries(l.map((c) => [c.id, q.quotaG(c.id)])) };
}
// Soldi già messi via per le spese non mensili, alla fine di un mese chiuso
function lungheAl(m) {
  return vivi(D.ricorrenze).filter((r) => r.tipo !== 'entrata' && r.ogniMesi > 1).map((r) => {
    const x = r.fondoDal && r.fondoDal > m.al ? (r.prima && r.prima.pagata > m.al ? r.prima : null) : viva(r) ? r : null;
    return { r, messo: x && x.fondoDal <= m.al ? Math.round(fondoRic(x, m.dal).messo) : 0 };
  }).filter((x) => x.messo > 0);
}
const fermoAl = (d) => vivi(D.salvadanai).reduce((t, s) => t + (s.nato && s.nato > d ? 0 : s.saldoFermo || 0), 0) + vivi(D.movimenti).reduce((t, m) => t + (m.data > d || !m.fermo ? 0 : m.fermo === 'entra' ? m.centesimi : -m.centesimi), 0);
// Fondi delle categorie. Si ricalcolano sempre dai mesi chiusi: un import in ritardo li corregge
function fondiCategorie(C, attive) {
  const i = D.impostazioni, l = mesiVeri(), k = i.fondiMese ? l.findIndex((m) => m.id === i.fondiMese) : -1, saldo = {}, ripetuti = {};
  const chiusi = (k >= 0 ? l.slice(1, k + 1) : l.slice(1).filter((m) => i.fondiDal && m.dal >= i.fondiDal)).filter((m) => m.quote).reverse();
  let ultimo = null;
  for (const m of chiusi) {
    const ris = vivi(D.resoconti).find((x) => x.mese === m.id && x.scelte), spese = C.mov.filter((x) => x.data >= m.dal && x.data <= m.al && diOgniGiorno(x)), lun = lungheAl(m), nLun = lun.reduce((t, x) => t + x.messo, 0), fermo = fermoAl(m.al);
    const conto = vivi(D.conti).filter((c) => c.seguito).reduce((t, c) => t + saldoAl(c.id, m.al), 0);
    const righe = attive.map((c) => {
      const q = (m.ogniGiorno || {})[c.id] ?? (m.quote[c.id] || 0), speso = spese.reduce((t, x) => t + (x.categoria === c.id ? C.vera(x) : 0), 0), d = q - speso, f0 = saldo[c.id] || 0, tetto = c.tetto ?? q;
      const r = { c, q, speso, d, f0, tetto, resta: Math.max(0, f0 + Math.min(0, d)), scoperto: Math.max(0, -(f0 + d)), sale: 0, chiedi: 0, libero: 0 };
      if (d > 0 && c.essenziale) { r.sale = Math.max(0, Math.min(tetto, f0 + d) - f0); r.libero = d - r.sale; } else if (d > 0) r.chiedi = d;
      ripetuti[c.id] = q > 0 && f0 + d < 0 ? (ripetuti[c.id] || 0) + 1 : 0;
      return r;
    });
    // gli avanzi devono esistere davvero sul conto: se i soldi non bastano si riducono in proporzione
    const base_ = conto - nLun - fermo - righe.reduce((t, r) => t + r.resta, 0), cresce = righe.reduce((t, r) => t + r.sale + r.chiedi, 0), parte = cresce > 0 ? Math.min(1, Math.max(0, base_) / cresce) : 1;
    for (const r of righe) {
      if (parte < 1) { r.sale = Math.floor(r.sale * parte); r.chiedi = Math.floor(r.chiedi * parte); }
      if (r.chiedi < 100) { r.sale += r.chiedi; r.chiedi = 0; } // per meno di un euro non faccio domande
      r.scelta = ris ? ris.scelte[r.c.id] || 'fondo' : 'fondo';
      saldo[r.c.id] = r.resta + r.sale + (r.scelta === 'fondo' ? r.chiedi : 0);
    }
    ultimo = { m, ris, righe, conto, lunghe: lun, nLun, fermo, resta: base_ - righe.reduce((t, r) => t + r.sale + r.chiedi, 0) };
  }
  return { saldo, ripetuti, ultimo: ultimo && l[1] && ultimo.m.id === l[1].id ? ultimo : null };
}
// Quota del mese di un salvadanaio: resta ferma anche se durante il mese aggiungi soldi
function quotaMese(s, C, me) {
  const a0 = (C.salv.get(s.id) || 0) - C.nelSalv(s.id, me.dal, '9999'), manca = Math.max(0, s.obiettivo - a0);
  return Math.round(Math.min(manca, s.mensile ?? manca / mesiDa(me.dal, s.scadenza)));
}
// Sistema da solo quello che non chiede una scelta: inizio dei fondi e quota dei salvadanai che stanno sul conto
function sistemaFondi(scrivi) {
  if (!D || !D.impostazioni.pronta) return;
  const me = mesiVeri()[0], prima = D;
  if (!me) return;
  if (!D.impostazioni.fondiDal) D = { ...D, impostazioni: { ...D.impostazioni, fondiDal: me.dal, fondiMese: me.id, mod: adesso() } };
  const ric = vivi(D.ricorrenze).filter((r) => r.ogniMesi > 1 && r.tipo !== 'entrata' && !r.fondoDal);
  if (ric.length) D = { ...D, ricorrenze: metti('ricorrenze', ...ric.map((r) => ({ ...r, fondoDal: me.dal }))) };
  // la cessione del quinto si paga da sola in busta: le rate scadute sono pagate
  const q5 = vivi(D.finanziamenti).filter((f) => f.forma === 'quinto' && f.rate.some((r) => !r.pagata && r.data <= oggi()));
  if (q5.length) D = { ...D, finanziamenti: metti('finanziamenti', ...q5.map((f) => ({ ...f, rate: f.rate.map((r) => (!r.pagata && r.data <= oggi() ? { ...r, pagata: r.data } : r)) }))) };
  const C = conti_(), senza = vivi(D.salvadanai).filter((s) => s.mensile == null && s.scadenza && s.obiettivo > 0);
  if (senza.length) D = { ...D, salvadanai: metti('salvadanai', ...senza.map((s) => ({ ...s, mensile: quotaMese(s, C, me) }))) };
  const conto = (vivi(D.conti).find((c) => c.seguito) || {}).id, nuovi = [];
  if (me.al >= oggi() || D.impostazioni.tipoMese === 'stipendio') for (const s of vivi(D.salvadanai)) {
    if (!accesa(s) || !sulConto(s) || !conto) continue;
    const id = 'av-' + me.id + '-' + s.id, c = quotaMese(s, C, me);
    if (c > 0 && !D.movimenti.some((m) => m.id === id)) nuovi.push({ id, data: s.nato && s.nato > me.dal ? s.nato : me.dal, tipo: 'giroconto', centesimi: c, conto, versoConto: s.id, nome: 'Messi da parte: ' + s.nome, descrizione: '', categoria: '', nota: '', origine: 'fondo', fermo: 'entra', impronta: null, ricorrenza: null, collegato: null, quotaPersonale: null });
  }
  if (nuovi.length) D = { ...D, movimenti: metti('movimenti', ...nuovi) };
  if (scrivi && D !== prima) { salva(); ridisegna(); }
}
// Poche cifre per gli avvisi della sera: li calcola l'app, così le notifiche dicono le stesse cose della Home
function sintesi(dati = D) {
  const qui = D; D = dati;
  try { return faiSintesi(); } finally { D = qui; }
}
function faiSintesi() {
  const me = mesiVeri()[0];
  if (!me) return null;
  const q = quadroMese(me, conti_()), l = vivi(D.categorie).filter((c) => c.attiva !== false && c.quotidiana);
  return { dal: me.dal, al: me.al, budget: l.reduce((t, c) => t + q.quotaG(c.id), 0), quotidiane: l.map((c) => c.id), prossime: ripetute().filter((r) => r.tipo !== 'entrata' && r.prossima <= aggiungi(oggi(), 40)).map((r) => ({ nome: r.nome, data: r.prossima, centesimi: r.centesimi, conto: r.conto, chi: r.chi })) };
}

// Copia dei dati di una versione vecchia, prima di scrivere nel formato nuovo. Resta sul dispositivo e su GitHub
const COPIA_VECCHIA = 'copia-prima-della-1.2.json';
async function conservaVecchi(d, remoto) {
  if (!memoria.leggi('copiavecchia')) await scriviSegreto('copiavecchia', d);
  if (remoto && G) await copiaSuGithub(COPIA_VECCHIA, d);
}
