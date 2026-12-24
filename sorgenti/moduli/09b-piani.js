// MODULO 14: finanziamenti
// tipo, id, nome, spiegazione, opzioni possibili (1 accesa in partenza, 0 spenta)
const FORME = [
  ['Auto e moto', 'classico', 'Finanziamento classico', 'Rate uguali e auto subito tua.', { ant: 0, ver: 0 }],
  ['Auto e moto', 'maxi', 'Con maxi rata finale', 'Rate basse e una cifra alta alla fine. Alla fine paghi o restituisci.', { ant: 0, fin: 1, ver: 0 }],
  ['Auto e moto', 'leasing', 'Leasing', 'Paghi un canone. Alla fine riscatti l\'auto o la restituisci.', { ant: 0, fin: 1 }],
  ['Auto e moto', 'noleggio', 'Noleggio a lungo termine', 'Paghi un canone. Alla fine restituisci: il riscatto non c\'è.', { ant: 0 }],
  ['Casa', 'fisso', 'Mutuo a tasso fisso', 'La rata resta uguale fino alla fine.', { ant: 0, ver: 0 }],
  ['Casa', 'variabile', 'Mutuo variabile o misto', 'La rata può cambiare durante gli anni.', { var: 1, ant: 0, ver: 0 }],
  ['Casa', 'lavori', 'Prestito per lavori', 'Rate uguali per ristrutturare o arredare.', { ver: 0 }],
  ['Acquisti', 'finalizzato', 'Acquisto a rate', 'Telefono, mobili, elettrodomestici.', { ant: 0, ver: 0 }],
  ['Acquisti', 'tre', 'Paga in 3 o 4 rate', 'Poche rate vicine. Finisce presto.', {}],
  ['Acquisti', 'revolving', 'Carta revolving', 'Il debito cresce e cala con le spese. Non c\'è una data di fine.', {}],
  ['Prestiti', 'personale', 'Prestito personale', 'Rate uguali, senza un acquisto collegato.', { ver: 0 }],
  ['Prestiti', 'quinto', 'Cessione del quinto', 'La rata esce dallo stipendio prima che arrivi sul conto.', { ver: 0 }],
  ['Prestiti', 'famiglia', 'Prestito da amici o famiglia', 'Di solito senza interessi. Date e cifre le decidete voi.', { var: 0, ver: 0 }],
  ['Studio', 'studio', 'Prestito per lo studio', 'Spesso le rate iniziano dopo la fine degli studi.', { ver: 0 }],
  ['Tasse e bollette', 'rateazione', 'Rateizzazione', 'Tasse, multe o bollette divise in rate.', {}]
];
const forma = (id) => FORME.find((f) => f[1] === id) || FORME[0];
const perData = (l) => [...l].sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : 0));
// Una riga per ogni rata. pagata = data del pagamento, vuota se è ancora da pagare
function pianoRate(prima, quante, centesimi, pagate) {
  return Array.from({ length: Math.min(600, Math.max(0, quante)) }, (_, k) => { const data = avanza(prima, k, +prima.slice(8)); return { id: 'r' + (k + 1), data, centesimi, pagata: k < pagate ? data : '' }; });
}
const rateScadute = (prima, quante, oggi) => { let n = 0; while (n < quante && n < 600 && avanza(prima, n, +prima.slice(8)) <= oggi) n++; return n; };
// La prossima cosa da pagare di un finanziamento
function prossimaRata(f) {
  if (f.forma === 'revolving') return f.debito > 0 ? { id: 'rev', data: f.prossima, centesimi: Math.min(f.rata, f.debito) } : null;
  return perData(f.rate.filter((r) => !r.pagata))[0] || null;
}
// Legge un elenco di rate da un file: bastano le colonne Data e Importo
function rateDaFile(fogli, oggi) {
  for (const righe of fogli) {
    for (let t = 0; t < Math.min(30, righe.length); t++) {
      const n = righe[t].map((x) => String(x ?? '').trim()), trova = (...e) => { for (const x of e) { const i = n.findIndex((y) => y.length < 40 && x.test(y)); if (i >= 0) return i; } return -1; };
      const d = trova(/^data/i, /^scaden/i), im = trova(/^importo/i, /^rata\b(?!.*(n|num))/i, /^(totale )?rata$/i, /^canone/i), pg = trova(/^pagat/i, /^stato/i), nt = trova(/^nota|^note|^descr/i);
      if (d < 0 || im < 0 || d === im) continue;
      const rate = []; let maxi = null, scartate = 0;
      for (const r of righe.slice(t + 1)) {
        if (!r.some((x) => x !== '' && x != null)) continue;
        const nota = nt >= 0 ? String(r[nt] ?? '') : '', data = leggiData(r[d] ?? ''), c = Math.abs(leggiSoldi(r[im] ?? '') || 0);
        if (/esempio/i.test(nota)) continue;
        if (!data || !c) { scartate++; continue; }
        if (/maxi|riscatto|finale/i.test(nota)) { maxi = { data, centesimi: c }; continue; }
        const p = pg >= 0 ? String(r[pg] ?? '').trim().toLowerCase() : '';
        rate.push({ data, centesimi: c, pagata: /^(s|si|sì|x|yes|vero|true|1|pagat)/.test(p) ? (data > oggi ? oggi : data) : p ? '' : data < oggi ? data : '' });
      }
      if (rate.length) return { rate: perData(rate).map((r, k) => ({ id: 'r' + (k + 1), ...r })), maxi, scartate };
    }
  }
  return null;
}

// MODULO 15: codici dell'F24. Controllati a dicembre 2026 sul sito dell'Agenzia delle Entrate.
const CODICI = { 4001: 'IRPEF, saldo', 4033: 'IRPEF, primo acconto', 4034: 'IRPEF, secondo acconto o unico', 3801: 'Addizionale regionale', 3844: 'Addizionale comunale, saldo', 3843: 'Addizionale comunale, acconto', 1840: 'Cedolare secca, primo acconto', 1841: 'Cedolare secca, secondo acconto o unico', 1842: 'Cedolare secca, saldo', 3912: 'IMU abitazione principale', 3914: 'IMU terreni', 3916: 'IMU aree fabbricabili', 3918: 'IMU altri fabbricati', 3944: 'TARI' };
const SEZIONI = { ER: 'Stato', RG: 'Regione', EL: 'Comune' };
const codiceImu = (c) => /^39(12|14|16|18)$/.test(c);
// Se il termine cade di sabato o domenica, si paga il lunedì
const lavorativo = (d) => { const g = new Date(d).getUTCDay(); return g === 6 ? aggiungi(d, 2) : g === 0 ? aggiungi(d, 1) : d; };
const due2 = (x) => Math.round(x * 100) / 100;
// IMU di un anno intero, in euro. tipo: codice tributo
function imuAnno(tipo, base, aliquota, moltiplicatore, quota, mesi) {
  const b = tipo === '3916' ? base : tipo === '3914' ? base * 1.25 * 135 : base * 1.05 * moltiplicatore;
  return due2(b * aliquota / 100 * quota / 100 * Math.min(12, mesi) / 12);
}
// Acconto IRPEF o cedolare: non dovuto fino a 51,65 euro, tutto a novembre sotto 257,52, altrimenti 40% e 60%
function dividiAcconto(tot) {
  if (tot <= 51.65) return { giugno: 0, novembre: 0 };
  if (tot < 257.52) return { giugno: 0, novembre: due2(tot) };
  const giugno = due2(tot * 0.4);
  return { giugno, novembre: due2(tot - giugno) };
}
const totaleF24 = (f) => f.righe.reduce((t, r) => t + r.centesimi, 0);

// MODULO 16: spese che si ripetono, trovate da sole
const GENERICO = /^(bonifico|pagamento|movimento della banca|inviato a|ricevuto da|spesa$|pos\b|addebito|prelievo|operazione)/i;
const chiaveNome = (n) => n.toLowerCase().replace(/[^a-zà-ù ]+/g, ' ').replace(/\s+/g, ' ').trim();
const PASSI_ = [[1, 25, 36], [2, 55, 67], [3, 85, 98], [6, 174, 191], [12, 355, 376]];
// Bastano due pagamenti con lo stesso ritmo e lo stesso nome, oppure lo stesso importo. Decide sempre la persona.
function proponiRicorrenze(spese, note, nascosti, oggi, quotidiane = new Set()) {
  const nomi = new Map(), cifre = new Map(), dentro = (m, k, x) => (m.get(k) || m.set(k, []).get(k)).push(x), esito = [], presi = new Set();
  for (const s of spese) {
    const k = chiaveNome(s.nome);
    if (k.length > 3 && !GENERICO.test(s.nome)) dentro(nomi, k, s);
    if (s.centesimi >= 500) dentro(cifre, s.conto + '|' + s.centesimi, s);
  }
  const prova = (chiave, l, perNome) => {
    const s = [...l].sort((a, b) => (a.data < b.data ? 1 : -1)), [u, p] = s;
    if (!p || presi.has(u.id) || nascosti.has('ric-' + chiave)) return;
    const g = giorni(p.data, u.data), passo = PASSI_.find((x) => g >= x[1] && g <= x[2]);
    if (!passo || giorni(u.data, oggi) > passo[2] + 10) return;
    for (let i = 1; i + 1 < s.length && i < 4; i++) if (giorni(s[i + 1].data, s[i].data) < passo[1]) return; // compare anche in mezzo: non è un ritmo
    const pari = Math.abs(u.centesimi - p.centesimi) <= p.centesimi * 0.1;
    if (perNome && !pari && (quotidiane.has(u.categoria) || !u.categoria || Math.abs(g - passo[0] * 30.4) > 4)) return;
    if (!perNome && u.centesimi < 5000 && !(GENERICO.test(u.nome) && GENERICO.test(p.nome))) return;
    if (note.some((r) => r.tipo !== 'entrata' && (stesso(r.nome, u.nome) || (r.centesimi === u.centesimi && (!r.conto || r.conto === u.conto) && r.ogniMesi === passo[0])))) return;
    s.slice(0, 4).forEach((x) => presi.add(x.id));
    esito.push({ chiave: 'ric-' + chiave, nome: u.nome, centesimi: u.centesimi, variabile: !pari, conto: u.conto, categoria: u.categoria || p.categoria || '', ogniMesi: passo[0], ultima: u.data, prima: p.data, ids: s.map((x) => x.id) });
  };
  for (const [k, l] of nomi) prova(k, l, true);
  for (const [k, l] of cifre) prova(k, l, false);
  return esito;
}
