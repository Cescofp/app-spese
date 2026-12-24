const VERSIONE = '1.0', FORMATO = 1;

// MODULO 1: numeri
// Scrive un numero come euro italiani: 1234.5 diventa "1.234,50"
function euro(n) {
  const p = Math.abs(n).toFixed(2).split('.');
  return (n < 0 && Math.abs(n) >= 0.005 ? '−' : '') + p[0].replace(/\B(?=(\d{3})+$)/g, '.') + ',' + p[1];
}
// Legge un importo scritto a mano: "62,50", "62.50", "1.000", "1.234,5"
function leggiImporto(s) {
  s = String(s ?? '').trim().replace('−', '-');
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return parseFloat(s) || 0;
}
// Legge una percentuale: qui il punto è sempre un decimale
function leggiPercento(s) { return parseFloat(String(s ?? '').trim().replace('−', '-').replace(',', '.')) || 0; }
const cent = (s) => Math.round(leggiImporto(s) * 100);
const eu = (c) => euro(c / 100);

// MODULO 2: mesi
// Le date sono testi "AAAA-MM-GG". L'elenco dei mesi va dal più recente al più vecchio.
const GIORNO = 86400000;
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const SETT = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
const grande = (t) => t.charAt(0).toUpperCase() + t.slice(1);
function giorni(da, a) { return Math.round((Date.parse(a) - Date.parse(da)) / GIORNO); }
function aggiungi(data, n) { return new Date(Date.parse(data) + n * GIORNO).toISOString().slice(0, 10); }
function oggi() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function giornoMese(d) { return +d.slice(8) + ' ' + MESI[+d.slice(5, 7) - 1]; }
function giornoCorto(d) { return +d.slice(8) + ' ' + MESI[+d.slice(5, 7) - 1].slice(0, 3); }
function giornoSett(d) { return SETT[new Date(d).getUTCDay()]; }
function perEsteso(d) { return grande(giornoSett(d)) + ' ' + giornoMese(d) + (d.slice(0, 4) === oggi().slice(0, 4) ? '' : ' ' + d.slice(0, 4)); }
function dataValida(d) { return /^\d{4}-\d{2}-\d{2}$/.test(d || '') && !isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d; }
// campo: "dal" oppure "al". Restituisce il nuovo elenco, o null se le date non sono valide.
function cambiaMese(mesi, i, campo, valore, oggi) {
  const l = mesi.map((m) => ({ ...m }));
  l[i][campo] = valore;
  if (campo === 'dal' && l[i + 1]) l[i + 1].al = aggiungi(valore, -1);
  if (campo === 'al' && l[i - 1]) l[i - 1].dal = aggiungi(valore, 1);
  const corto = l.some((m) => giorni(m.dal, m.al) < 1);
  return corto || l[0].dal > oggi || l[0].al <= oggi ? null : l;
}
// Data di stipendio di un certo mese. giorno: da 1 a 31.
// fineSettimana: "prima" = venerdì prima, "dopo" = lunedì dopo, "no" = nessuno spostamento
function dataStipendio(anno, mese, giorno, fineSettimana) {
  const finale = new Date(Date.UTC(anno, mese, 0)).getUTCDate();
  const nominale = new Date(Date.UTC(anno, mese - 1, Math.min(giorno, finale))).toISOString().slice(0, 10);
  const g = new Date(nominale).getUTCDay();
  let data = nominale;
  if (fineSettimana === 'prima' && g % 6 === 0) data = aggiungi(nominale, g === 0 ? -2 : -1);
  if (fineSettimana === 'dopo' && g % 6 === 0) data = aggiungi(nominale, g === 0 ? 1 : 2);
  return { data, nominale };
}
// Data prevista dello stipendio successivo
function prossimoStipendio(ultimo, giorno, fineSettimana) {
  const [a, m] = ultimo.split('-').map(Number);
  for (let i = 0; i < 4; i++) {
    const s = dataStipendio(a, m + i, giorno, fineSettimana);
    if (giorni(ultimo, s.data) >= 15) return s;
  }
}
// Il nome del mese è quello in cui cade la sua metà: 15/12-14/01 è dicembre, 27/12-26/01 è gennaio
function nomeMese(dal) { const d = aggiungi(dal, 15); return grande(MESI[+d.slice(5, 7) - 1]) + ' ' + d.slice(0, 4); }

// MODULO 3: categorie
// Regole di partenza. Le regole confermate dalla persona si controllano prima di queste.
const REGOLE = [
  ['superm|alimentar|pane|macell|ipermerc|discount|ortofrutt', 'cibo'],
  ['bar\\b|pizz|ristor|sushi|kebab|gelat|trattor|osteria|caff[eè]|autogrill', 'ristoranti'],
  ['benz|carbur|gasolio|distrib|treno|trenitalia|italo\\b|bus|parch|officina|pedagg|telepass|autostrad|taxi', 'auto'],
  ['farmac|medic|dentist|ottic', 'salute'],
  ['affitto|bollett|luce\\b|gas\\b|internet|condomin|acqua\\b', 'casa'],
  ['palestr|piscina|corsa', 'sport'],
  ['cinema|regal|libr|gioc|concert|teatro', 'svago']
];
// personali: [{ testo, categoria, conferme }]. A parità vince la regola con più conferme.
function proponiCategoria(nome, descrizione, personali) {
  const ordinate = [...personali].sort((a, b) => b.conferme - a.conferme || b.testo.length - a.testo.length);
  for (const testo of [nome, descrizione]) {
    const t = String(testo || '').toLowerCase();
    if (!t) continue;
    const mia = ordinate.find((r) => t.includes(r.testo.toLowerCase()));
    if (mia) return mia.categoria;
    const base = REGOLE.find((r) => new RegExp('(^|[^a-zà-ù])(' + r[0] + ')', 'i').test(t));
    if (base) return base[1];
  }
  return '';
}

// MODULO 4: calcoli e buste
// speso = spese quotidiane del mese meno i rimborsi. soglia: 0,15 significa 15%
function ritmo(budget, speso, dal, al, oggi, soglia = 0.15) {
  const totale = giorni(dal, al) + 1, passati = Math.min(totale, giorni(dal, oggi) + 1);
  const atteso = budget * passati / totale, scarto = atteso ? speso / atteso - 1 : 0;
  return {
    totale, passati, atteso, restano: budget - speso, scarto,
    stato: scarto > soglia ? 'sopra' : scarto < -soglia ? 'sotto' : 'in linea',
    alGiorno: Math.max(0, budget - speso) / Math.max(1, totale - passati)
  };
}
function settimanaEccessiva(budget, totale, spesoUltimi7, soglia = 0.3) { return budget > 0 && spesoUltimi7 > budget / totale * 7 * (1 + soglia); }
function alloStipendio(saldo, uscite, entrate, restano) { return saldo - uscite + entrate - Math.max(0, restano); }
function quotaPerMese(obiettivo, saldo, mesi) { return Math.max(0, obiettivo - saldo) / Math.max(1, mesi); }
function ricarica(uscite, saldo, margine) { return Math.max(0, uscite * (1 + margine / 100) - saldo); }
function statoArea(speso, quota, vicino = 0.8) { return speso > quota ? 'sopra' : quota > 0 && speso >= quota * vicino ? 'vicino' : 'in linea'; }
// voci: [{ quota, busta, speso }]. Le voci di un'area si compensano tra loro.
function chiudiBuste(voci) {
  const nuove = voci.map((v) => v.busta + v.quota - v.speso), totale = nuove.reduce((a, b) => a + b, 0);
  if (totale <= 0) return nuove.map(() => 0);
  const positive = nuove.reduce((a, b) => a + Math.max(0, b), 0);
  return nuove.map((n) => Math.max(0, n) / positive * totale);
}
// Spesa che conta davvero: la quota personale, meno i rimborsi che superano la parte degli altri
function spesaVera(m, rimborsato) { return Math.max(0, Math.min(m.quotaPersonale ?? m.centesimi, m.centesimi - rimborsato)); }

// MODULO 5: unione delle modifiche
// Ogni elemento ha id e mod (data e ora dell'ultima modifica). Un elemento eliminato resta con via: true.
// base = ultima versione comune, qui = dispositivo, la = GitHub
const MAI = '2000-01-01T00:00:00.000Z'; // valori di partenza, mai toccati dalla persona
function unisci(base, qui, la) {
  const mappa = (l) => new Map(l.map((x) => [x.id, x]));
  const B = mappa(base), Q = mappa(qui), L = mappa(la), esito = [], conflitti = [];
  for (const id of new Set([...L.keys(), ...Q.keys()])) {
    const b = B.get(id), q = Q.get(id), l = L.get(id);
    if (!q || !l) { esito.push(q || l); continue; }
    const cambiatoQui = !b || q.mod !== b.mod, cambiatoLa = !b || l.mod !== b.mod;
    if (cambiatoQui && cambiatoLa && q.mod !== l.mod) { conflitti.push({ id, qui: q, la: l }); esito.push(l); }
    else esito.push(cambiatoQui ? q : l);
  }
  return { esito, conflitti };
}
const LISTE = ['conti', 'movimenti', 'categorie', 'aree', 'buste', 'regole', 'mesi', 'salvadanai', 'ricorrenze', 'scadenze', 'saldiVerificati', 'profiliImport', 'bustePaga', 'simulazioni', 'prove', 'consigliNascosti'];
// In questi elenchi vale la modifica più recente, senza domande: sbagliare qui non sposta soldi
const AUTOMATICHE = new Set(['categorie', 'aree', 'buste', 'regole', 'mesi', 'saldiVerificati', 'profiliImport', 'consigliNascosti']);
function uguale(a, b) { const s = ({ mod, ...x }) => JSON.stringify(Object.keys(x).sort().map((k) => [k, x[k]])); return s(a) === s(b); }
// Unisce due copie complete di dati.json
function fondi(base, qui, la) {
  const dati = { ...la }, conflitti = [];
  for (const nome of LISTE) {
    const u = unisci(base[nome] || [], qui[nome] || [], la[nome] || []);
    const scelte = new Map();
    for (const c of u.conflitti) {
      if (AUTOMATICHE.has(nome) || c.qui.mod === MAI || c.la.mod === MAI || uguale(c.qui, c.la) || (c.qui.via && c.la.via)) scelte.set(c.id, c.qui.mod > c.la.mod ? c.qui : c.la);
      else conflitti.push({ lista: nome, ...c });
    }
    dati[nome] = u.esito.map((x) => scelte.get(x.id) || x);
  }
  dati.impostazioni = (qui.impostazioni.mod || MAI) > ((la.impostazioni || {}).mod || MAI) ? qui.impostazioni : { ...qui.impostazioni, ...la.impostazioni };
  return { dati, conflitti };
}
// Riassunto di che cosa contiene una copia: serve per capire se due copie sono uguali
function firma(d) { return LISTE.map((n) => (d[n] || []).map((x) => x.id + '@' + x.mod).sort().join(',')).join('|') + '|' + (d.impostazioni || {}).mod; }

// MODULO 6: import, pulizia e confronto
// Toglie IBAN, numeri di carta e nomi delle persone dai bonifici
function pulisci(testo) {
  return String(testo ?? '')
    .replace(/\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){2,7}(?: ?[A-Z0-9]{1,4})?\b/g, '[iban]')
    .replace(/\b[A-Z]{2}[*•xX]{3,}\d{2,}\b/g, '[iban]')
    .replace(/\d(?:[ -]?\d){12,40}/g, '[numero]')
    .replace(/(bonifico.*?\b(?:a favore di|beneficiario|ordinante|da|a))\s+.+$/i, '$1 [persona]')
    .replace(/\s+/g, ' ').trim();
}
function impronta(r) { return [r.conto, r.data, r.centesimi, r.tipo, pulisci(r.descrizione).toLowerCase()].join('|'); }
// Due righe identiche nello stesso file sono due spese vere: la seconda riceve "#2"
function impronte(righe) {
  const conta = new Map();
  return righe.map((r) => { const i = impronta(r), n = (conta.get(i) || 0) + 1; conta.set(i, n); return n > 1 ? i + '#' + n : i; });
}
// righe = file della banca, movimenti = app
function confronta(righe, movimenti) {
  const vivi = movimenti.filter((m) => !m.via);
  const viste = new Set(vivi.flatMap((m) => [m.impronta, m.improntaAltra]).filter(Boolean)), usati = new Set();
  const nuovi = [], doppioni = [], dubbi = [], imp = impronte(righe);
  righe.forEach((r, n) => {
    const i = imp[n];
    if (viste.has(i)) { doppioni.push(r); return; }
    const vicino = (m) => !usati.has(m.id) && m.centesimi === r.centesimi && Math.abs(giorni(m.data, r.data)) <= 3;
    // l'altra metà di un giroconto già scritto
    const giro = vivi.find((m) => m.tipo === 'giroconto' && vicino(m) && (r.tipo === 'entrata' ? m.versoConto === r.conto && !m.improntaAltra : m.conto === r.conto && !m.impronta));
    if (giro) { usati.add(giro.id); doppioni.push({ ...r, aggancia: { id: giro.id, campo: r.tipo === 'entrata' ? 'improntaAltra' : 'impronta', valore: i } }); return; }
    const simili = vivi.filter((m) => !m.impronta && vicino(m) && m.conto === r.conto && (m.tipo === r.tipo || (m.tipo === 'rimborso' && r.tipo === 'entrata')));
    if (simili.length) { dubbi.push({ riga: { ...r, impronta: i }, simili }); usati.add(simili[0].id); }
    else nuovi.push({ ...r, descrizione: pulisci(r.descrizione), impronta: i });
  });
  return { nuovi, doppioni, dubbi };
}
// Righe nuove che sono l'altra metà di un movimento di un altro conto: stesso importo, verso opposto, 3 giorni
function trovaGiroconti(nuovi, movimenti) {
  const usati = new Set(), coppie = [];
  for (const r of nuovi) {
    const m = movimenti.find((x) => !x.via && !usati.has(x.id) && x.conto !== r.conto && !x.ricorrenza && x.centesimi === r.centesimi
      && ((r.tipo === 'spesa' && x.tipo === 'entrata') || (r.tipo === 'entrata' && x.tipo === 'spesa')) && Math.abs(giorni(x.data, r.data)) <= 3);
    if (m) { usati.add(m.id); coppie.push({ riga: r, altro: m }); }
  }
  return coppie;
}
