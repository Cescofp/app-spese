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
  d.impostazioni = { mod: MAI, pronta: false, tipoMese: 'stipendio', giornoStipendio: 15, fineSettimana: 'prima', entrateMese: 0, percentuali: { bisogni: 50, desideri: 30, risparmi: 20 }, avvisoMese: 15, avvisoSettimana: 30, margineRicarica: 15, vicinoQuota: 80, obiettivoSpesa: 0, funzioniSpente: [], notifiche: { ritmo: true, settimana: true, ricariche: true, scadenze: true, stipendio: true, importi: false }, mensilita: 13, mancano: null, dati730: { mediche: 0, altre: 0, detrazioni: 0, deduzioni: 0 }, saldiVisti: '' };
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
  x.impostazioni.dati730 = { ...n.impostazioni.dati730, ...(d.impostazioni || {}).dati730 };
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
  if (nuovi.movimenti || nuovi.ricorrenze) segnaPagate();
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
        esito = { ...u.dati, formato: FORMATO, app: VERSIONE, aggiornato: adesso(), dispositivo: dispositivo() };
        for (const n of LISTE) esito[n] = esito[n].filter((x) => !(x.via && x.mod < limite));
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
      sistemaMesi();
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
function conti_() {
  const mov = vivi(D.movimenti), rimborsi = new Map(), saldi = new Map(vivi(D.conti).map((c) => [c.id, c.saldoIniziale])), dal = new Map(vivi(D.conti).map((c) => [c.id, c.dataSaldo]));
  const salv = new Map(vivi(D.salvadanai).map((s) => [s.id, s.saldo]));
  const piu = (id, data, c) => { if (saldi.has(id)) { if (data >= dal.get(id)) saldi.set(id, saldi.get(id) + c); } else if (salv.has(id)) salv.set(id, salv.get(id) + c); };
  for (const m of mov) {
    piu(m.conto, m.data, m.tipo === 'entrata' || m.tipo === 'rimborso' ? m.centesimi : -m.centesimi);
    if (m.tipo === 'giroconto' && m.versoConto) piu(m.versoConto, m.data, m.centesimi);
    if (m.tipo === 'rimborso' && m.collegato) rimborsi.set(m.collegato, (rimborsi.get(m.collegato) || 0) + m.centesimi);
  }
  return { mov, rimborsi, saldi, salv, vera: (m) => spesaVera(m, rimborsi.get(m.id) || 0) };
}
// Saldo di un conto a una certa data
function saldoAl(conto, data) {
  const c = D.conti.find((x) => x.id === conto);
  return vivi(D.movimenti).filter((m) => m.data >= c.dataSaldo && m.data <= data).reduce((t, m) => t + (m.conto === conto ? (m.tipo === 'entrata' || m.tipo === 'rimborso' ? m.centesimi : -m.centesimi) : 0) + (m.tipo === 'giroconto' && m.versoConto === conto ? m.centesimi : 0), c.saldoIniziale);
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
  return metti('mesi', { ...u, al: aggiungi(dal, -1), quote: Object.fromEntries(vivi(D.buste).map((b) => [b.categoria, b.quota])) }, n);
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
  const ord = [...inizi.keys()].sort(), esito = [], usati = new Set();
  ord.forEach((dal, i) => {
    const v = inizi.get(dal), n = meseNuovo(dal);
    let id = v ? v.id : dal.slice(0, 7);
    if (usati.has(id)) id = dal;
    usati.add(id);
    esito.push({ ...(v || n), id, nome: nomeMese(dal), dal, al: ord[i + 1] ? aggiungi(ord[i + 1], -1) : v && v.dal === dal ? v.al : n.al, movimento: null });
  });
  return metti('mesi', ...esito);
}
// Dopo ogni modifica dei movimenti: segna le ricorrenze pagate e sposta la prossima data
function segnaPagate() {
  let ric = D.ricorrenze, mov = D.movimenti, toccato = false;
  for (const r0 of vivi(ric)) {
    let r = r0;
    for (let i = 0; i < 12; i++) {
      const m = mov.find((x) => !x.via && paga(x, r));
      if (!m) break;
      toccato = true;
      mov = mov.map((x) => (x === m ? { ...m, ricorrenza: r.id, categoria: m.categoria || (m.tipo === 'spesa' ? r.categoria || '' : ''), mod: adesso() } : x));
      const dopo = { ...r, prossima: avanza(r.prossima, r.ogniMesi, r.giorno), mod: adesso() };
      ric = ric.map((x) => (x.id === r.id ? dopo : x)); r = dopo;
    }
  }
  if (toccato) D = { ...D, ricorrenze: ric, movimenti: mov };
}
function impara(nome, categoria, lista = D.regole) {
  const testo = nome.toLowerCase().trim();
  if (testo.length < 3 || !categoria) return lista;
  const id = 'r-' + chiaveTesto(testo), x = lista.find((r) => r.testo === testo && !r.via) || lista.find((r) => r.id === id);
  const n = { id: x ? x.id : id, testo, categoria, conferme: x && !x.via && x.categoria === categoria ? x.conferme + 1 : 1, mod: adesso() };
  return x ? lista.map((r) => (r === x ? n : r)) : [...lista, n];
}
