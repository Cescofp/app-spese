// MODULO 12: dati, modifiche e sincronizzazione
// D = dati, BASE = ultima versione uguale a GitHub, G = collegamento, CONFL = scelte in attesa, U = schermata
let D = null, BASE = null, G = null, CONFL = [];
const adesso = () => new Date().toISOString();
const vivi = (l) => (l || []).filter((x) => !x.via);
let contaId = 0;
const nuovoId = (p) => p + Date.now().toString(36) + (++contaId % 1296).toString(36).padStart(2, '0') + Math.floor(Math.random() * 1296).toString(36).padStart(2, '0');
const chiaveTesto = (t) => t.toLowerCase().trim().replace(/[^a-z0-9à-ù]+/g, '-').slice(0, 40);

const CATEGORIE = [['casa', 'Casa', 'bisogni', false, true], ['cibo', 'Cibo', 'bisogni', true, true], ['auto', 'Auto e trasporti', 'bisogni', true, true], ['salute', 'Salute', 'bisogni', true, true], ['ristoranti', 'Ristoranti e bar', 'desideri', true, false], ['sport', 'Sport', 'desideri', false, false], ['svago', 'Svago e regali', 'desideri', true, false]];
// Come dividere una cifra di partenza tra le categorie. Si corregge dopo il primo mese.
const PESI = { casa: 0.5, cibo: 0.27, auto: 0.16, salute: 0.07, ristoranti: 0.42, sport: 0.18, svago: 0.4 };
function datiNuovi() {
  const d = { formato: FORMATO, app: VERSIONE, aggiornato: adesso(), dispositivo: '' };
  for (const n of LISTE) d[n] = [];
  d.categorie = CATEGORIE.map(([id, nome, , quotidiana, essenziale]) => ({ id, mod: MAI, nome, area: id, quotidiana, essenziale, attiva: true }));
  d.aree = CATEGORIE.map(([id, nome, gruppo]) => ({ id, mod: MAI, nome, gruppo, quota: 0 }));
  d.buste = CATEGORIE.map(([id]) => ({ id: 'b-' + id, mod: MAI, categoria: id, quota: 0, saldo: 0 }));
  d.impostazioni = { mod: MAI, pronta: false, tipoMese: 'stipendio', giornoStipendio: 15, fineSettimana: 'prima', entrateMese: 0, percentuali: { bisogni: 50, desideri: 30, risparmi: 20 }, avvisoMese: 15, avvisoSettimana: 30, margineRicarica: 15, vicinoQuota: 80, obiettivoSpesa: 0, sogliaGrossa: 10, preavviso: 2, modoQuote: 'fisse', formeSpente: [], come730: 'dat', fondiDal: '', fondiMese: '', funzioniSpente: [], notifiche: { ritmo: true, settimana: true, ricariche: true, scadenze: true, stipendio: true, importi: false }, mensilita: 13, mancano: null, dati730: { mediche: 0, rimb: 0, altriOn: false, altri: 0, altriT: 0, altre: 0, detrazioni: 0, deduzioni: 0 }, mese730: 7, paga: { chi: 'priv', tutto: true, dal: '', al: '', nonPag: 0, famOn: false, fam: 0, estesa: true }, premio: { lordo: 0, m: '', tassa: 'n', usati: 0 }, saldiVisti: '' };
  return d;
}
// Dati letti da fuori: completa quello che manca, senza toccare il resto
function completa(d) {
  const n = datiNuovi(), x = { ...n, ...d };
  for (const l of LISTE) if (!Array.isArray(x[l])) x[l] = [];
  for (const l of ['categorie', 'aree', 'buste']) if (!x[l].length) x[l] = n[l];
  x.impostazioni = { ...n.impostazioni, ...d.impostazioni };
  x.impostazioni.notifiche = { ...n.impostazioni.notifiche, ...(d.impostazioni || {}).notifiche };
  x.impostazioni.percentuali = { ...n.impostazioni.percentuali, ...(d.impostazioni || {}).percentuali };
  for (const k of ['dati730', 'paga', 'premio']) x.impostazioni[k] = { ...n.impostazioni[k], ...(d.impostazioni || {})[k] };
  if (d.impostazioni && !('d730' in d.impostazioni)) x.impostazioni.paga.estesa = true; // la busta della 1.3 ha sempre i calcoli completi
  x.formato = FORMATO;
  return x;
}

// Modifiche. Non cambiano mai un oggetto: ne creano uno nuovo, così "Annulla" è sempre possibile.
function metti(lista, ...nuovi) { // aggiunge o sostituisce per id
  const m = new Map(nuovi.map((x) => [x.id, { ...x, mod: adesso() }])), l = D[lista].map((x) => { const y = m.get(x.id); if (y) m.delete(x.id); return y || x; });
  return [...l, ...m.values()];
}
const togli = (lista, id) => D[lista].map((x) => (x.id === id ? { ...x, via: true, mod: adesso() } : x));
function cambia(nuovi, ui = {}, annullabile = true) {
  const prima = D;
  D = { ...D, ...nuovi };
  if (nuovi.impostazioni) D.impostazioni = { ...nuovi.impostazioni, mod: adesso() };
  if (nuovi.movimenti || nuovi.ricorrenze || nuovi.finanziamenti) segnaPagate();
  if (nuovi.mesi || nuovi.salvadanai || nuovi.ricorrenze || nuovi.impostazioni) sistemaFondi();
  if (ui.toast !== undefined) U.prima = annullabile ? prima : null;
  salva();
  set(ui);
}
const imposta = (o, ui) => cambia({ impostazioni: { ...D.impostazioni, ...o } }, ui, false);
function annulla() { // torna alla versione di prima, con date nuove: così anche l'altro dispositivo si corregge
  const p = U.prima, o = { ...D };
  for (const n of LISTE) {
    const v = new Map(p[n].map((x) => [x.id, x]));
    o[n] = D[n].map((x) => { const y = v.get(x.id); return !y ? { ...x, via: true, mod: adesso() } : y === x ? x : { ...y, mod: adesso() }; });
  }
  if (p.impostazioni !== D.impostazioni) o.impostazioni = { ...p.impostazioni, mod: adesso() };
  D = o; U.prima = null;
  salva(); set({ toast: '' });
}

// Scrittura sul dispositivo, in fila: una scrittura vecchia non può superare una nuova
let fila = Promise.resolve(), modifiche = 0, pianoSync = 0;
function inFila(f) { fila = fila.then(f, f); return fila; }
function salva() {
  modifiche++;
  memoria.scrivi('attesa', 'true');
  const n = modifiche;
  inFila(async () => { if (n === modifiche && D) await conserva(); });
  clearTimeout(pianoSync);
  pianoSync = setTimeout(() => sincronizza(), 2000);
}
async function conserva() {
  const ok = await scriviSegreto('dati', D);
  if (!ok) set({ toast: 'Memoria piena: scarica subito una copia dei dati', prima: null });
}
const conservaGit = () => inFila(async () => { if (D) { await scriviSegreto('github', G); await scriviSegreto('conflitti', CONFL); } });

// Sincronizzazione
const S = { stato: 'no', errore: '', prove: null, occupato: false, ancora: false };
const dispositivo = () => memoria.leggi('dispositivo') || (largo() ? 'PC' : 'telefono');
function fermaGit(errore, stato = 'no') { S.stato = stato; S.errore = errore; S.occupato = false; ridisegna(); return false; }
async function sincronizza(forza = false) {
  if (!G || !D) return false;
  if (S.occupato) { S.ancora = true; return false; }
  S.occupato = true; S.ancora = false; ridisegna();
  try {
    if (!S.prove || !S.prove.privata || forza) {
      const c = await controllaGit();
      S.prove = c.prove;
      if (c.errore) return fermaGit(c.errore, c.errore === 'internet' || c.errore === 'limite' ? 'attesa' : 'no');
    }
    for (let giro = 0; giro < 4; giro++) {
      const r = await leggiRemoto();
      if (!D) return fermaGit('', 'no');
      if (r.dati && r.dati.formato > FORMATO) return fermaGit('vecchia');
      const prima = D, u = r.dati ? fondi(BASE || { impostazioni: {} }, prima, completa(r.dati)) : { dati: prima, conflitti: [] };
      let esito = u.dati;
      const cambiati = r.dati ? LISTE.reduce((t, n) => { const v = new Map((r.dati[n] || []).map((x) => [x.id, x.mod])); return t + u.dati[n].filter((x) => v.get(x.id) !== x.mod).length; }, 0) + (u.dati.impostazioni.mod !== (r.dati.impostazioni || {}).mod ? 1 : 0) : 1;
      if (forza || !r.dati || cambiati) {
        const limite = new Date(Date.now() - 90 * GIORNO).toISOString();
        esito = { ...u.dati, formato: FORMATO, app: VERSIONE, aggiornato: adesso(), dispositivo: dispositivo(), sintesi: sintesi(u.dati) };
        for (const n of LISTE) esito[n] = esito[n].filter((x) => !(x.via && x.mod < limite));
        if (r.dati && r.dati.formato < FORMATO) await conservaVecchi(r.dati, true); // la versione di prima resta in un file a parte
        const w = await scriviRemoto(esito, r.sha, dispositivo() + ': ' + (!cambiati ? 'collegamento' : cambiati === 1 ? '1 modifica' : cambiati + ' modifiche'));
        if (w.status === 409 || w.status === 422) { await new Promise((k) => setTimeout(k, 400 * (giro + 1))); continue; }
        if (!w.ok) { G.scrivere = false; return fermaGit(w.status === 401 ? 'chiave' : 'scrivere'); }
        G.scrivere = true;
      }
      if (!D) return fermaGit('', 'no');
      G.ultimo = esito.aggiornato; G.chi = esito.dispositivo; G.visto = adesso();
      const nuoveScelte = u.conflitti.filter((c) => !CONFL.some((x) => x.lista === c.lista && x.id === c.id && x.qui.mod === c.qui.mod));
      CONFL = [...CONFL.filter((x) => !u.conflitti.some((c) => c.id === x.id && c.lista === x.lista)), ...u.conflitti];
      const intatto = D === prima;
      D = intatto ? esito : fondi(prima, D, esito).dati;
      BASE = esito;
      if (intatto) memoria.scrivi('attesa', 'false');
      const d = D, b = BASE;
      inFila(async () => { if (D) { await scriviSegreto('base', b); await scriviSegreto('dati', D === d ? d : D); await scriviSegreto('github', G); await scriviSegreto('conflitti', CONFL); } });
      S.prove = { ...S.prove, internet: true };
      S.stato = 'attivo'; S.errore = ''; S.occupato = false;
      sistemaMesi(); sistemaFondi(true);
      if (nuoveScelte.length && !U.foglio) set({ foglio: 'conflitto', toast: '', prima: null }); else ridisegna();
      if (S.ancora || !intatto) { clearTimeout(pianoSync); pianoSync = setTimeout(() => sincronizza(), 1500); }
      return true;
    }
    return fermaGit('occupato', 'attesa');
  } catch (e) {
    if (e.stato === 401) return fermaGit('chiave');
    if (e.stato === 403 || e.stato === 429) return fermaGit('limite', 'attesa');
    if (e.stato === 404) return fermaGit('cartella');
    if (e.stato === 'rovinato') return fermaGit('rovinato');
    if (e.name === 'TypeError') { if (S.prove) S.prove.internet = false; return fermaGit('internet', 'attesa'); }
    return fermaGit('altro', 'attesa');
  }
}

// Calcoli sui dati, rifatti a ogni disegno
// Un giroconto verso un salvadanaio può essere solo un promemoria: i soldi restano sul conto.
// fermo: 'entra' = messi da parte ma ancora sul conto, 'libera' = tornano disponibili, 'esce' = spostati davvero più tardi
const effetto = (m, conto) => (m.fermo === 'entra' || m.fermo === 'libera' ? 0 : (m.conto === conto ? (m.tipo === 'entrata' || m.tipo === 'rimborso' ? m.centesimi : -m.centesimi) : 0) + (m.tipo === 'giroconto' && m.versoConto === conto ? m.centesimi : 0));
function conti_() {
  const mov = vivi(D.movimenti), rimborsi = new Map(), saldi = new Map(vivi(D.conti).map((c) => [c.id, c.saldoIniziale])), dal = new Map(vivi(D.conti).map((c) => [c.id, c.dataSaldo]));
  const salv = new Map(vivi(D.salvadanai).map((s) => [s.id, s.saldo])), fermi = new Map(vivi(D.salvadanai).map((s) => [s.id, s.saldoFermo || 0])), entrati = [];
  const piu = (id, data, c) => { if (saldi.has(id)) { if (data >= dal.get(id)) saldi.set(id, saldi.get(id) + c); } else if (salv.has(id)) { salv.set(id, salv.get(id) + c); } };
  const ferma = (id, c) => { if (fermi.has(id)) fermi.set(id, fermi.get(id) + c); };
  for (const m of mov) {
    if (m.tipo === 'giroconto' && (salv.has(m.versoConto) || salv.has(m.conto))) entrati.push(m);
    if (m.fermo === 'entra') { if (salv.has(m.versoConto)) salv.set(m.versoConto, salv.get(m.versoConto) + m.centesimi); ferma(m.versoConto, m.centesimi); continue; }
    if (m.fermo === 'libera') { if (salv.has(m.conto)) salv.set(m.conto, salv.get(m.conto) - m.centesimi); ferma(m.conto, -m.centesimi); continue; }
    if (m.fermo === 'esce') { if (saldi.has(m.conto) && m.data >= dal.get(m.conto)) saldi.set(m.conto, saldi.get(m.conto) - m.centesimi); ferma(m.versoConto, -m.centesimi); continue; }
    piu(m.conto, m.data, m.tipo === 'entrata' || m.tipo === 'rimborso' ? m.centesimi : -m.centesimi);
    if (m.tipo === 'giroconto' && m.versoConto) piu(m.versoConto, m.data, m.centesimi);
    if (m.tipo === 'rimborso' && m.collegato) rimborsi.set(m.collegato, (rimborsi.get(m.collegato) || 0) + m.centesimi);
  }
  // quanto è entrato in un salvadanaio tra due date. senza = origine da non contare
  const nelSalv = (id, da, a, senza) => entrati.reduce((t, m) => t + (m.fermo === 'esce' || m.data < da || m.data > a || (senza && (m.origine === senza || m.collegato)) ? 0 : (m.versoConto === id ? m.centesimi : 0) - (m.conto === id ? m.centesimi : 0)), 0);
  return { mov, rimborsi, saldi, salv, fermi, nelSalv, vera: (m) => spesaVera(m, rimborsi.get(m.id) || 0) };
}
// Saldo di un conto a una certa data
function saldoAl(conto, data) {
  const c = D.conti.find((x) => x.id === conto);
  return vivi(D.movimenti).filter((m) => m.data >= c.dataSaldo && m.data <= data).reduce((t, m) => t + effetto(m, conto), c.saldoIniziale);
}
const mesiVeri = () => vivi(D.mesi).sort((a, b) => (a.dal < b.dal ? 1 : -1));
// Tutti i mesi dal più recente: quelli veri, più quelli vecchi ricavati dal giorno abituale fino al primo movimento
function tuttiMesi() {
  const l = mesiVeri(), i = D.impostazioni, primo = vivi(D.movimenti).reduce((t, m) => (m.data < t ? m.data : t), '9999');
  if (!l.length) { const o = oggi(), dal = o.slice(0, 8) + '01'; l.push({ id: 'v-' + dal, finto: true, dal, al: aggiungi(avanza(dal, 1), -1) }); }
  while (l[l.length - 1].dal > primo && l.length < 40) {
    const u = l[l.length - 1], [a, m] = u.dal.split('-').map(Number);
    let dal = i.tipoMese === 'stipendio' ? dataStipendio(a, m - 1, i.giornoStipendio, i.fineSettimana).data : new Date(Date.UTC(a, m - 2, 1)).toISOString().slice(0, 10);
    if (giorni(dal, u.dal) < 15) dal = dataStipendio(a, m - 2, i.giornoStipendio, i.fineSettimana).data;
    l.push({ id: 'v-' + dal, finto: true, dal, al: aggiungi(u.dal, -1) });
  }
  return l;
}
function meseNuovo(dal) {
  const i = D.impostazioni, al = i.tipoMese === 'stipendio' ? aggiungi(prossimoStipendio(dal, i.giornoStipendio, i.fineSettimana).data, -1) : aggiungi(avanza(dal.slice(0, 8) + '01', 1), -1);
  let id = dal.slice(0, 7);
  if (D.mesi.some((m) => m.id === id && !m.via && m.dal !== dal)) id = dal;
  return { id, nome: nomeMese(dal), dal, al, movimento: null };
}
// Uno stipendio apre un mese: quello di prima finisce il giorno precedente e conserva le quote di allora
function apriMese(dal, movimento) {
  const l = mesiVeri(), u = l[0], n = { ...meseNuovo(dal), movimento: movimento || null };
  if (!u) return metti('mesi', n);
  if (dal <= u.dal) return D.mesi;
  return metti('mesi', { ...u, al: aggiungi(dal, -1), ...quoteDelMese(u) }, n);
}
// Con i mesi dal giorno 1, il mese nuovo si apre da solo
function sistemaMesi() {
  if (!D || !D.impostazioni.pronta || D.impostazioni.tipoMese !== 'calendario') return;
  const o = oggi(), u = mesiVeri()[0];
  if (u && u.al >= o) return;
  const dal = o.slice(0, 8) + '01';
  D = { ...D, mesi: u ? apriMese(dal) : metti('mesi', meseNuovo(dal)) };
  salva();
}
// Date degli stipendi trovati in un file: costruisce i mesi passati con le date vere
function mesiDaStipendi(date) {
  const buone = [...new Set(date)].sort().filter((d, i, l) => !i || giorni(l[i - 1], d) >= 15), veri = mesiVeri();
  const inizi = new Map(veri.map((m) => [m.dal, m]));
  for (const d of buone) {
    const vicino = [...inizi.keys()].find((x) => Math.abs(giorni(x, d)) <= 6);
    if (vicino) { const m = inizi.get(vicino); inizi.delete(vicino); inizi.set(d, m); } else inizi.set(d, null);
  }
  const ord = [...inizi.keys()].sort(), esito = [], usati = new Set(), corso = veri[0];
  ord.forEach((dal, i) => {
    const v = inizi.get(dal), n = meseNuovo(dal);
    let id = v ? v.id : dal.slice(0, 7);
    if (usati.has(id)) id = dal;
    usati.add(id);
    const chiuso = !!ord[i + 1] && corso && dal >= corso.dal && !(v && v.quote); // un mese che si chiude adesso conserva le quote di oggi
    esito.push({ ...(v || n), id, nome: nomeMese(dal), dal, al: ord[i + 1] ? aggiungi(ord[i + 1], -1) : v && v.dal === dal ? v.al : n.al, movimento: null, ...(chiuso ? quoteDelMese(v || corso) : {}) });
  });
  return metti('mesi', ...esito);
}
// Dopo ogni modifica dei movimenti: segna le ricorrenze e le rate pagate e sposta la prossima data
function segnaPagate() {
  let ric = D.ricorrenze, fin = D.finanziamenti, mov = D.movimenti, toccato = false;
  const collega = (r, m, extra) => { toccato = true; const x = { ...m, ...extra, scadenza: r.prossima, categoria: m.categoria || (m.tipo === 'spesa' ? r.categoria || '' : ''), mod: adesso() }; mov = mov.map((y) => (y === m ? x : y)); return x; };
  for (const r0 of vivi(ric)) {
    let r = r0;
    for (let i = 0; i < 12; i++) {
      const m = mov.find((x) => !x.via && paga(x, r));
      if (!m) break;
      const x = collega(r, m, { ricorrenza: r.id }), dopo = { ...dopoPaga(r, x), mod: adesso() };
      ric = ric.map((y) => (y.id === r.id ? dopo : y)); r = dopo;
    }
  }
  for (const f0 of vivi(fin)) {
    let f = f0;
    for (let i = 0; i < 12; i++) {
      const p = f.forma === 'quinto' ? null : prossimaRata(f), r = p && { tipo: 'spesa', prossima: p.data, conto: f.conto, nome: f.nome, centesimi: p.centesimi, categoria: f.categoria }, m = r && mov.find((x) => !x.via && paga(x, r));
      if (!m) break;
      const x = collega(r, m, { finanziamento: f.id }), dopo = { ...rataPagata(f, p.id, x), mod: adesso() };
      fin = fin.map((y) => (y.id === f.id ? dopo : y)); f = dopo;
    }
  }
  if (toccato) D = { ...D, ricorrenze: ric, movimenti: mov, finanziamenti: fin };
}
// Una ricorrenza dopo il pagamento m: la data va avanti e il suo fondo riparte dal mese dopo
function dopoPaga(r, m) {
  const x = { ...r, prossima: avanza(r.prossima, r.ogniMesi, r.giorno) };
  if (r.variabile && m) x.centesimi = m.centesimi;
  if (r.ogniMesi > 1 && r.tipo !== 'entrata') {
    const l = mesiVeri(), me = l[0], d = m ? m.data : oggi(), k = l.find((y) => d >= y.dal && d <= y.al) || me;
    if (!me) return x;
    x.prima = { prossima: r.prossima, fondoDal: r.fondoDal || me.dal, centesimi: r.centesimi, ogniMesi: r.ogniMesi, giorno: r.giorno, pagata: d };
    x.quotaMese = k.id === me.id ? { mese: me.id, c: Math.round(fondoRic(r, me.dal).quota) + (r.quotaMese && r.quotaMese.mese === me.id ? r.quotaMese.c : 0) } : r.quotaMese || null;
    x.fondoDal = aggiungi(k.al < d ? d : k.al, 1);
  }
  return x;
}
// Un finanziamento dopo il pagamento di una rata. Se la banca ha un importo diverso, vale quello
function rataPagata(f, idRata, m, ancheDopo) {
  if (idRata === 'maxi') return { ...f, maxiPagata: m.data, maxiMovimento: m.id };
  if (f.forma === 'revolving') return { ...f, debito: Math.max(0, f.debito - m.centesimi), prossima: avanza(f.prossima, 1, f.giorno) };
  const r0 = f.rate.find((r) => r.id === idRata);
  return { ...f, rate: f.rate.map((r) => (r.id === idRata ? { ...r, pagata: m.data, movimento: m.id, centesimi: m.centesimi, anticipata: m.data < r.data && giorni(m.data, r.data) > 10 } : ancheDopo && !r.pagata && !r.mano && r.data > r0.data ? { ...r, centesimi: m.centesimi } : r)) };
}
// Se elimini un pagamento, la sua scadenza torna da pagare
function liberaPagamento(m) {
  const n = {};
  if (m.ricorrenza && m.scadenza) {
    const r = D.ricorrenze.find((x) => x.id === m.ricorrenza && !x.via);
    if (r && r.prossima === avanza(m.scadenza, r.ogniMesi, r.giorno)) n.ricorrenze = metti('ricorrenze', { ...r, prossima: m.scadenza, ...(r.prima && r.prima.prossima === m.scadenza ? { fondoDal: r.prima.fondoDal, centesimi: r.prima.centesimi, prima: null, quotaMese: null } : {}) });
  }
  if (m.finanziamento) {
    const f = D.finanziamenti.find((x) => x.id === m.finanziamento && !x.via);
    if (f && f.maxiMovimento === m.id) n.finanziamenti = metti('finanziamenti', { ...f, maxiPagata: '', maxiMovimento: '' });
    else if (f && f.forma === 'revolving') n.finanziamenti = metti('finanziamenti', { ...f, debito: f.debito + m.centesimi, prossima: m.scadenza || f.prossima });
    else if (f && f.rate.some((r) => r.movimento === m.id)) n.finanziamenti = metti('finanziamenti', { ...f, rate: f.rate.map((r) => (r.movimento === m.id ? { ...r, pagata: '', movimento: '', anticipata: false } : r)) });
  }
  const t = m.tassa && D.f24.find((x) => x.movimento === m.id && !x.via);
  if (t) n.f24 = metti('f24', { ...t, pagato: '', movimento: '' });
  return n;
}
function impara(nome, categoria, lista = D.regole) {
  const testo = nome.toLowerCase().trim();
  if (testo.length < 3 || !categoria) return lista;
  const id = 'r-' + chiaveTesto(testo), x = lista.find((r) => r.testo === testo && !r.via) || lista.find((r) => r.id === id);
  const n = { id: x ? x.id : id, testo, categoria, conferme: x && !x.via && x.categoria === categoria ? x.conferme + 1 : 1, mod: adesso() };
  return x ? lista.map((r) => (r === x ? n : r)) : [...lista, n];
}
