// MODULO 26: legge il modello compilato, lo confronta con i dati di adesso e li unisce. Non cambia niente prima del sì della persona
const nomeDi = (id) => ((D.conti.find((c) => c.id === id) || D.salvadanai.find((s) => s.id === id)) || {}).nome || '';
const catDi = (id) => (D.categorie.find((c) => c.id === id) || {}).nome || '';
const pieni = (o) => Object.fromEntries(Object.entries(o).filter(([, x]) => x !== '' && x != null));
// I dati di adesso, scritti come righe del modello
function esistenti(k) {
  const C = conti_(), i = D.impostazioni, p = i.paga;
  if (k === 'conti') return vivi(D.conti).map((c) => ({ id: c.id, adesso: C.saldi.get(c.id), v: { nome: c.nome, tipo: c.tipo, saldo: c.saldoIniziale, data: c.dataSaldo, seguito: !!c.seguito } }));
  if (k === 'salv') return vivi(D.salvadanai).map((s) => ({ id: s.id, adesso: C.salv.get(s.id), v: pieni({ nome: s.nome, obiettivo: s.obiettivo, gia: C.salv.get(s.id), scadenza: s.scadenza, mensile: s.quotaMia ? s.mensile : '', dove: s.dove || 'altro', acceso: accesa(s) }) }));
  if (k === 'cat') return vivi(D.categorie).map((c) => ({ id: c.id, v: pieni({ nome: c.nome, limite: (D.buste.find((b) => b.categoria === c.id && !b.via) || {}).quota || '', gruppo: (D.aree.find((a) => a.id === c.id) || {}).gruppo || 'desideri', ogni: !!c.quotidiana, essenziale: !!c.essenziale, cosa: c.cosa, attiva: c.attiva !== false }) }));
  if (k === 'mov') return vivi(D.movimenti).filter((m) => m.origine !== 'fondo').sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : a.id < b.id ? -1 : 1)).map((m) => {
    const g = m.tipo === 'entrata' ? genereE(m) : '', ent = m.tipo !== 'entrata' ? '' : g === 'sec' ? 'sec' : m.voce === 'reg' ? 'reg' : VOCI_S[m.voce] ? m.voce : g === 'stip' ? 'stip' : 'una', orig = m.tipo === 'rimborso' && m.collegato && D.movimenti.find((x) => x.id === m.collegato);
    return { id: m.id, v: pieni({ data: m.data, tipo: m.tipo, importo: m.centesimi, nome: orig ? orig.nome : m.nome, cat: m.tipo === 'spesa' ? catDi(m.categoria) : '', conto: nomeDi(m.conto), verso: m.tipo === 'giroconto' ? nomeDi(m.versoConto) : '', ent, mese: ent === 'stip' ? (eMese(m.voce) ? m.voce : mesePaga(m.data)) : '', dentro: ent === 'stip' ? (m.dentro || []).map((x) => VOCI_S[x.k] + ' ' + eu(x.c)).join('; ') : '', parte: m.quotaPersonale ?? '', salv: m.da ? nomeDi(m.da) : '', una: m.una && !m.da ? true : '', dich: m.dich ? m.dich === 'si' : '', nota: m.nota }) };
  });
  if (k === 'fisse') return vivi(D.ricorrenze).map((r) => ({ id: r.id, v: pieni({ nome: r.nome, importo: r.centesimi, ogni: r.ogniMesi, prossima: r.prossima, tipo: r.tipo, varia: !!r.variabile, conto: nomeDi(r.conto), cat: catDi(r.categoria), genere: r.genere || 'fissa', chi: r.chi || 'io', fine: r.fine }) }));
  if (k === 'rate') return vivi(D.finanziamenti).map((f) => { const r = perData(f.rate || []), rev = f.forma === 'revolving'; return { id: f.id, v: pieni({ nome: f.nome, forma: f.forma, importo: f.rata || (r[0] || {}).centesimi, prima: rev ? f.prossima : (r[0] || {}).data, quante: rev ? '' : r.length, pagate: rev ? '' : r.filter((x) => x.pagata).length, anticipo: f.anticipo || '', finale: f.maxi || '', fine: f.maxi ? f.fine || 'pago' : '', salv: f.maxi && f.salvadanaio ? nomeDi(f.salvadanaio) : '', varia: !!f.variabile, debito: rev ? f.debito : '', conto: nomeDi(f.conto), cat: catDi(f.categoria) }) }; });
  if (k === 'piano') return vivi(D.finanziamenti).filter((f) => f.forma !== 'revolving').flatMap((f) => { const r = perData(f.rate || []), n = r.filter((x) => x.pagata).length, liscio = r.length > 0 && pianoRate(r[0].data, r.length, f.rata || r[0].centesimi, n).every((x, j) => x.data === r[j].data && x.centesimi === r[j].centesimi && !!x.pagata === !!r[j].pagata); return r.map((x) => ({ id: f.id + x.id, liscio, v: { nome: f.nome, data: x.data, importo: x.centesimi, pagata: !!x.pagata, finale: false } })); });
  if (k === 'date') return vivi(D.scadenze).map((x) => ({ id: x.id, v: { nome: x.nome, data: x.data, preavviso: x.preavviso } }));
  if (k === 'parole') return vivi(D.regole).map((r) => ({ id: r.id, v: { parola: r.testo, cat: catDi(r.categoria) } }));
  if (k === 'mesi') return mesiVeri().reverse().map((m) => ({ id: m.id, v: { dal: m.dal } }));
  if (k === 'lavoro') return [{ id: 'lavoro', v: pieni({ chi: p.scelto || vivi(D.bustePaga).length ? p.chi : '', mens: i.mensilita, dal: p.tutto ? '' : p.dal, al: p.tutto ? '' : p.al, fam: p.famOn ? p.fam : '', feste: p.feste ?? '', aumento: p.aum && p.aum.lordo ? p.aum.lordo : '', aumentoM: p.aum && p.aum.lordo ? p.aum.m : '', tfr0: p.tfr0 || '', ore: p.oreG || '', entrate: i.entrateMese || '', parte: i.pronta ? i.tipoMese : '', giorno: i.pronta ? i.giornoStipendio : '', sett: i.pronta ? i.fineSettimana : '' }) }];
  if (k === 's730') { const anni = [...new Set([...Object.keys(i.d730 || {}).map(Number), ...(Object.values({ ...i.dati730, altriOn: 0 }).some(Boolean) ? [annoVecchio730()] : [])])].sort(); return anni.map((a) => { const z = dati730(a); return { id: a, v: pieni({ anno: a, ...Object.fromEntries(['mediche', 'rimb', 'casa', 'mutuo', 'affitto', 'scuola', 'pens', 'altre', 'detrazioni', 'deduzioni'].map((q) => [q, z[q] || ''])), casaP: z.casa ? z.casaP : '', altri: z.altriOn ? z.altri || '' : '', altriT: z.altriOn ? z.altriT || '' : '' }) }; }).filter((x) => Object.keys(x.v).length > 1); }
  if (k === 'buste') return [...busteOrdinate()].reverse().map((b) => ({ id: b.id, v: pieni({ mese: b.mese, tipo: b.tipo, acc: b.accredito, netto: b.netto, lordo: b.lordo, contr: b.contributi || '', irpef: b.irpef || '', addiz: b.addizionali || '', impo: b.imponibile || '', acces: b.accessorie || '', stra: (b.vari || 0) - (b.arr || 0) - (b.pre || 0) - (b.festeC || 0) || '', pre: b.pre || '', arr: b.arr || '', fest: b.feste || '', ass: b.menoG || '', rid: b.rid || '', al: b.rid ? b.ridA : '', s7: b.s7 || '', cong: b.cong || '', ese: (b.esenti || 0) - (b.s7 || 0) || '', bon: b.bonusM || '', tfrM: b.tfrM || '', tfr: b.tfr || '', ferie: b.ferie || '', ferieU: b.ferie ? b.ferieU || 'o' : '', perm: b.permessi || '', permU: b.permessi ? b.permU || 'o' : '', impoA: b.cat ? '' : b.imponibileAnno || '', irpefA: b.cat ? '' : b.irpefAnno || '', bonA: b.cat ? '' : b.bonus || '' }) }));
  return [];
}
const righeM = (k) => esistenti(k).filter((x) => !x.liscio).map((x) => x.v);

// ---------- lettura ----------
const MESE3 = (t) => MESI.findIndex((m) => m.startsWith(t.slice(0, 3))) + 1;
function leggiMeseM(x) {
  if (typeof x === 'number') { const d = leggiData(x); return d.slice(0, 7); }
  const t = String(x).trim().toLowerCase(); let m;
  if ((m = /^(\d{4})[-/.](\d{1,2})(?:[-/.]\d{1,2})?/.exec(t))) return +m[2] >= 1 && +m[2] <= 12 ? m[1] + '-' + m[2].padStart(2, '0') : '';
  if ((m = /^(\d{1,2})[-/.](\d{4})$/.exec(t))) return +m[1] >= 1 && +m[1] <= 12 ? m[2] + '-' + m[1].padStart(2, '0') : '';
  if ((m = /^([a-z]{3,})\.? (\d{4})$/.exec(t))) { const n = MESE3(m[1]); return n ? m[2] + '-' + String(n).padStart(2, '0') : ''; }
  return leggiData(x).slice(0, 7);
}
// una casella: { v } se va bene, { e } se non si capisce, null se è vuota
function leggiCellaM(c, x) {
  if (x === '' || x == null || (typeof x === 'string' && !x.trim())) return null;
  const t = typeof x === 'string' ? x.trim() : x, q = '"' + String(t).slice(0, 24) + '"';
  if (c[2] === 't') return { v: String(t) };
  if (c[2] === 'e') { const n = leggiSoldi(t); return n == null || !Number.isFinite(n) ? { e: c[1] + ': ' + q + ' non è un importo' } : { v: n }; }
  if (c[2] === 'd') { const d = leggiData(t); return d ? { v: d } : { e: c[1] + ': ' + q + ' non è una data. Scrivi per esempio 15/01/2027' }; }
  if (c[2] === 'm') { const m = leggiMeseM(t); return m ? { v: m } : { e: c[1] + ': ' + q + ' non è un mese. Scrivi per esempio 01/2027' }; }
  if (c[2] === 'n') { const n = typeof t === 'number' ? t : parseFloat(String(t).replace(',', '.')); return Number.isFinite(n) ? { v: Math.round(n * 100) / 100 } : { e: c[1] + ': ' + q + ' non è un numero' }; }
  if (c[2] === 's') { const p = piano_(t); return /^(s|si|x|yes|y|vero|true|1)$/.test(p) ? { v: true } : /^(n|no|falso|false|0)$/.test(p) ? { v: false } : { e: c[1] + ': scrivi Sì o No' }; }
  const l = scelteDi(c), p = piano_(t), giusta = l.find((y) => piano_(y[1]) === p) || l.find((y) => piano_(y[0]) === p), vicine = p.length > 2 ? l.filter((y) => piano_(y[1]).startsWith(p)) : [];
  return giusta ? { v: giusta[0] } : vicine.length === 1 ? { v: vicine[0][0] } : { e: c[1] + ': ' + q + ' non è tra le scelte del foglio Elenchi' };
}
// Dai fogli del file alle righe. Un foglio si riconosce dal nome; se è cambiato, dai titoli
function leggiModello(fogli) {
  const righe = [], visti = new Set();
  const colonne = (f, r) => { const t = r.map((x) => piano_(x)); return f.col.map((c) => t.indexOf(piano_(c[1]))); };
  for (const g of fogli) {
    const testa = (f) => { for (let r = 0; r < Math.min(12, g.length); r++) { const c = colonne(f, g[r]); if (f.col.every((x, n) => !x[3] || c[n] >= 0) && c.filter((x) => x >= 0).length >= Math.min(2, f.col.length)) return { r, c }; } return null; };
    const nome = piano_(g.nome || ''); let f = MODELLO.find((x) => piano_(x.n) === nome), h = f && testa(f);
    if (!f && !['leggimi', 'elenchi'].includes(nome)) for (const x of MODELLO) { const y = testa(x), forza = y ? y.c.filter((z) => z >= 0).length : 0; if (y && forza >= Math.min(3, x.col.length) && (!h || forza > h.c.filter((z) => z >= 0).length)) { f = x; h = y; } }
    if (f && !h && g.length > 1) { righe.push({ f: f.k, r: 1, v: {}, err: ['Mancano dei titoli: ' + f.col.filter((c) => c[3] && !colonne(f, g[0] || []).some((n, j) => f.col[j] === c && n >= 0)).map((c) => c[1]).join(', ') + '. Scarica di nuovo il modello'] }); visti.add(f.k); }
    if (!f || !h) continue;
    visti.add(f.k);
    g.slice(h.r + 1).forEach((l, n) => {
      if (!l.some((x) => String(x ?? '').trim() !== '') || l.some((x) => typeof x === 'string' && /^ESEMPIO\b/.test(x.trim()))) return;
      const v = {}, err = [];
      f.col.forEach((c, j) => { const x = h.c[j] < 0 ? null : leggiCellaM(c, l[h.c[j]]); if (!x) return; if (x.e) err.push(x.e); else v[c[0]] = x.v; });
      if (!Object.keys(v).length && !err.length) return;
      const manca = f.col.filter((c) => c[3] && !(c[0] in v) && !err.some((e) => e.startsWith(c[1] + ':')));
      righe.push({ f: f.k, r: l.riga || h.r + 2 + n, v, err, manca: manca.map((c) => c[1]) });
    });
  }
  return { righe, visti };
}

// ---------- confronto ----------
const RIF = { conto: ['conti'], cat: ['cat'], salv: ['salv'], verso: ['conti', 'salv'] }; // colonne che nominano altre cose
function uguali(c, a, b) { return c[2] === 't' ? (['cosa', 'nota'].includes(c[0]) ? a === b : piano_(a) === piano_(b)) : a === b; }
const differenze = (f, v, w, salta = []) => f.col.filter((c) => c[0] in v && !salta.includes(c[0]) && !(c[0] in w ? uguali(c, v[c[0]], w[c[0]]) : v[c[0]] === false || (c[2] !== 's' && c[2] !== 'l' && !v[c[0]])));
const CHIAVI = { conti: (v) => piano_(v.nome), salv: (v) => piano_(v.nome), cat: (v) => piano_(v.nome), fisse: (v) => piano_(v.nome) + '|' + (v.tipo || 'spesa'), rate: (v) => piano_(v.nome), piano: (v) => piano_(v.nome) + '|' + v.data.slice(0, 7), date: (v) => piano_(v.nome) + '|' + v.data, buste: (v) => v.mese + '|' + (v.tipo || 'Mensile'), s730: (v) => v.anno, parole: (v) => piano_(v.parola), mesi: (v) => v.dal, lavoro: () => 'lavoro' };
const DI_SERIE = { conti: { tipo: 'corrente', seguito: true }, salv: { dove: 'altro', acceso: true }, cat: { gruppo: 'desideri', ogni: true, essenziale: false, attiva: true }, fisse: { ogni: 1, tipo: 'spesa', varia: false, genere: 'fissa', chi: 'io' }, rate: { forma: 'personale', varia: false, fine: 'pago' }, date: { preavviso: 30 }, buste: { tipo: 'Mensile' } };
function preparaCarico(fogli) {
  const { righe, visti } = leggiModello(fogli), di = (k) => righe.filter((r) => r.f === k), buone = (k) => di(k).filter((r) => !r.err.length), o = oggi(), avvisi = [];
  // se una cosa c'è già nell'app, basta il nome: le caselle vuote restano come sono
  for (const r of righe) if (r.manca && r.manca.length) {
    const nome = { conti: 'nome', salv: 'nome', cat: 'nome', fisse: 'nome', rate: 'nome', buste: 'mese', s730: 'anno' }[r.f], ch = CHIAVI[r.f];
    if (!(nome && nome in r.v && esistenti(r.f).some((x) => ch({ ...DI_SERIE[r.f], ...x.v }) === ch(r.v)))) r.err.push('Manca: ' + r.manca.join(', '));
  }
  // importi sempre positivi, tranne dove il segno dice qualcosa
  for (const r of righe) for (const c of foglioM(r.f).col) if (c[2] === 'e' && c[0] in r.v && r.v[c[0]] < 0 && !(r.f === 'conti' && c[0] === 'saldo') && c[0] !== 'cong' && r.f !== 'mov') r.v[c[0]] = -r.v[c[0]];
  // nomi che si possono usare: quelli dell'app e quelli del file
  const nomi = Object.fromEntries(['conti', 'salv', 'cat', 'rate'].map((k) => [k, new Map([...esistenti(k), ...buone(k)].map((x) => [piano_(x.v.nome), x.v.nome]))])), unico = nomi.conti.size === 1 ? [...nomi.conti.values()][0] : '', nuoveCat = new Map();
  for (const r of righe) {
    const v = r.v, no = (t) => r.err.push(t);
    if (r.f === 'mov' && !r.err.some((e) => e.startsWith('Tipo:'))) {
      if (v.importo != null) { if (!v.tipo) v.tipo = v.importo < 0 ? 'spesa' : 'entrata'; v.importo = Math.abs(v.importo); if (!v.importo) no('Importo: scrivi una cifra diversa da zero'); }
      if (v.data > o) no('Data futura: mettila nel foglio Spese fisse');
      if (!v.conto) { if (unico) v.conto = unico; else no('Manca: Conto'); }
      if (v.tipo === 'entrata' && !v.ent) { const g = tipoEntrata({ nome: v.nome || '', descrizione: '', gruppo: '' }); if (v.mese || (g && g.genere === 'stip')) v.ent = 'stip'; else if (g) v.ent = g.voce || g.genere; else { v.ent = 'una'; r.chiedi = true; } } // se non si capisce, lo sceglie la persona nell'anteprima
      if (v.tipo === 'entrata' && v.dentro) { const l = v.dentro.split(/[;\n]/).map((x) => x.trim()).filter(Boolean).map((x) => { const m = /^(.*?)[\s:]+([\d.,]+)\s*€?$/.exec(x), k = m && Object.keys(VOCI_S).find((q) => piano_(VOCI_S[q]) === piano_(m[1]) || piano_(m[1]).startsWith(piano_(VOCI_S[q]).split(' o ')[0])); return k ? { k, c: Math.abs(leggiSoldi(m[2])) } : null; }); if (l.some((x) => !x || !x.c)) no('Dentro lo stipendio c\'è anche: scrivi per esempio Rimborso 730 400,00'); else if (l.reduce((t, x) => t + x.c, 0) >= v.importo) no('Le voci comprese superano lo stipendio'); else r.dentro = l; }
      if (v.tipo === 'giroconto') { if (v.verso && piano_(v.verso) === piano_(v.conto)) no('Conto e Verso sono uguali'); } else delete v.verso;
      if (!v.nome) { if (v.tipo === 'spesa') no('Manca: Descrizione'); else if (v.tipo === 'giroconto') v.nome = 'Spostamento'; else if (v.tipo === 'rimborso') no('Manca: Descrizione, cioè il nome della spesa rimborsata'); }
      if (v.tipo !== 'spesa') { delete v.cat; delete v.parte; delete v.salv; delete v.una; }
      if (v.tipo !== 'entrata') { delete v.ent; delete v.mese; delete v.dentro; delete v.dich; }
    }
    if (r.f === 'fisse' && !r.err.length && v.prossima < aggiungi(o, -5)) { // una data vecchia si porta avanti, se nell'app non è scritta uguale
      r.giorno = +v.prossima.slice(8); if (!esistenti('fisse').some((x) => piano_(x.v.nome) === piano_(v.nome) && x.v.prossima === v.prossima)) while (v.prossima < aggiungi(o, -5)) v.prossima = avanza(v.prossima, v.ogni || 1, r.giorno);
    }
    if (r.f === 'lavoro') { if (v.mens && ![12, 13, 14].includes(v.mens)) no('Mensilità: scrivi 12, 13 o 14'); if (v.giorno != null && !(v.giorno >= 1 && v.giorno <= 31)) no('Giorno dello stipendio: da 1 a 31'); if (di('lavoro')[0] !== r) no('Serve una riga sola'); }
    if (r.f === 'buste') { if (v.contr > v.lordo) no('Contributi più alti del lordo'); if (v.irpef > v.lordo) no('IRPEF più alta del lordo'); if (v.al && ![1, 5, 15].includes(v.al)) no('Tassa ridotta: scrivi 1, 5 o 15'); if (v.mese && v.mese > avanza(o.slice(0, 7) + '-01', 1).slice(0, 7)) no('Mese futuro'); }
    if (r.f === 's730') { if (v.anno && !(v.anno >= 2015 && v.anno <= +o.slice(0, 4) + 1)) no('Anno: scrivilo con quattro cifre'); }
    if (r.f === 'parole' && v.parola && v.parola.trim().length < 3) no('Se il nome contiene: almeno 3 lettere');
    if (r.f === 'rate' && !r.err.length) {
      const c = esistenti('rate').some((x) => piano_(x.v.nome) === piano_(v.nome)), rev = v.forma === 'revolving', serve = c ? [] : rev ? ['debito', 'importo', 'prima'] : buone('piano').some((x) => piano_(x.v.nome) === piano_(v.nome)) ? [] : ['importo', 'prima', 'quante'], m = serve.filter((q) => !v[q]);
      if (m.length) no('Manca: ' + m.map((q) => foglioM('rate').col.find((x) => x[0] === q)[1]).join(', '));
      if (v.quante && v.quante > 600) no('Quante rate: al massimo 600');
    }
    if (r.f === 'piano' && v.nome && !nomi.rate.has(piano_(v.nome))) no('"' + v.nome + '" non c\'è nel foglio Rate e prestiti');
    if (r.f === 'mesi' && v.dal > o) no('Data futura');
    for (const [c, dove] of Object.entries(RIF)) {
      if (!v[c] || !foglioM(r.f).col.some((x) => x[0] === c)) continue;
      const p = piano_(v[c]), giusto = dove.map((k) => nomi[k].get(p)).find(Boolean);
      if (giusto) v[c] = giusto;
      else if (c === 'conto' && r.f === 'mov' && v.tipo === 'giroconto' && nomi.salv.get(p)) v[c] = nomi.salv.get(p);
      else if (c === 'cat') { if (!nuoveCat.has(p)) nuoveCat.set(p, v[c].trim()); v[c] = nuoveCat.get(p); }
      else { const ci = dove.flatMap((k) => [...nomi[k].values()]); no('"' + v[c] + '" non c\'è' + (ci.length ? ' tra i tuoi: ' + ci.slice(0, 6).join(', ') + (ci.length > 6 ? '…' : '') + '. Correggi il nome, o aggiungilo' : ': aggiungilo') + ' nel foglio ' + dove.map((k) => foglioM(k).n).join(' o ')); }
    }
  }
  for (const n of nuoveCat.values()) if (righe.some((r) => !r.err.length && r.v.cat === n)) righe.push({ f: 'cat', r: 0, v: { nome: n }, err: [], auto: true });
  if (nuoveCat.size) avvisi.push('Categorie che non avevi: ' + [...nuoveCat.values()].join(', ') + '. Le aggiungo io. Se è solo un nome scritto male, correggi il file.');
  // ogni riga: nuovo, uguale, diverso, dubbio oppure errore
  for (const f of MODELLO) {
    const mie = di(f.k), ok = mie.filter((r) => !r.err.length), ES = esistenti(f.k).map((x) => ({ ...x })); mie.filter((r) => r.err.length).forEach((r) => { r.st = 'errore'; });
    if (f.k === 'mov') { confrontaMov(ok, ES); continue; }
    if (f.k === 'mesi') { for (const r of ok) { const x = ES.find((e) => e.v.dal === r.v.dal), y = ES.find((e) => Math.abs(giorni(e.v.dal, r.v.dal)) <= 6); r.st = x ? 'uguale' : y ? 'diverso' : 'nuovo'; if (y && !x) { r.id = y.id; r.dif = [['Inizio', giornoMese(y.v.dal), giornoMese(r.v.dal)]]; } } continue; }
    const ch = CHIAVI[f.k], gruppi = new Map(); for (const r of ok) { const k = ch(r.v); gruppi.set(k, [...(gruppi.get(k) || []), r]); }
    for (const [k, l0] of gruppi) {
      let l = l0;
      if (['cat', 'conti', 'salv'].includes(f.k) && l.length > 1 && !['saldo', 'data', 'obiettivo', 'gia', 'scadenza'].some((c) => new Set(l.filter((r) => c in r.v).map((r) => r.v[c])).size > 1)) { const u = l[l.length - 1]; u.v = Object.assign({}, ...l.map((r) => r.v)); u.manca = []; l.slice(0, -1).forEach((r) => { r.st = 'uguale'; }); l = [u]; } // la stessa cosa scritta due volte: la seconda riga completa la prima
      const E = ES.filter((x) => ch({ ...DI_SERIE[f.k], ...x.v }) === k), salta = f.k === 'conti' ? ['saldo', 'data'] : f.k === 'salv' ? ['gia'] : f.k === 'rate' ? ['gia'] : [], usa = (r, x, st) => { r.st = st; r.id = x.id; r.di = x; x.preso = true; };
      const senza = (r) => (f.k === 'conti' ? ['data', ...(r.v.data ? [] : ['saldo'])] : salta), dif = (r, x) => (f.k === 'conti' && r.v.data && x.v.data !== r.v.data ? [f.col.find((c) => c[0] === 'data')] : []).concat(differenze(f, r.v, f.k === 'lavoro' ? x.v : { ...DI_SERIE[f.k], ...x.v }, senza(r)));
      for (const r of l) { const x = E.find((y) => !y.preso && !dif(r, y).length); if (x) usa(r, x, 'uguale'); }
      const R = l.filter((r) => !r.st), V = E.filter((x) => !x.preso), scrivi = (r, x) => { // una casella che da me è vuota si riempie senza chiedere; se dentro c'è altro, decide la persona
        const d = dif(r, x), w = { ...DI_SERIE[f.k], ...x.v }, urta = d.filter((c) => c[0] in w); r.vuoti = d.filter((c) => !(c[0] in w)).map((c) => c[0]); usa(r, x, urta.length ? 'diverso' : 'nuovo'); r.completa = !urta.length;
        r.dif = (urta.length ? urta : d).map((c) => [c[1], mostraM(c, x.v[c[0]]), mostraM(c, r.v[c[0]])]);
      };
      for (const r of R) { const x = R.length === 1 && V.length === 1 ? V[0] : V.find((y) => !y.preso && y.v.importo === r.v.importo); if (x) scrivi(r, x); }
      R.filter((r) => !r.st).forEach((r, n) => { if (r.manca && r.manca.length) { r.st = 'errore'; r.err.push('Manca: ' + r.manca.join(', ')); } else if (f.k !== 'fisse' && (E.length || l.indexOf(r) > 0)) { r.st = 'errore'; r.err.push('Riga doppia: c\'è già più in alto'); } else r.st = 'nuovo'; });
    }
  }
  const I = { righe, visti, avvisi, sc: {}, du: {}, en: '', ap: '' };
  // saldo e soldi già da parte senza data: il confronto si fa dopo i movimenti nuovi
  const S = simulaCarico(I);
  for (const r of righe) if (r.di && ['uguale', 'diverso'].includes(r.st)) {
    const s = r.f === 'conti' && !r.v.data && r.v.saldo != null ? [r.v.saldo, S.saldi.get(r.id), 'Saldo di adesso'] : r.f === 'salv' && r.v.gia != null ? [r.v.gia, S.salv.get(r.id), 'Già messi da parte'] : null;
    if (s && s[0] !== s[1]) { r.dif = [...(r.dif || []), [s[2], eu(s[1]) + ' €', eu(s[0]) + ' €']]; r.st = 'diverso'; r.saldo = true; }
  }
  return I;
}
function mostraM(c, v) {
  if (v == null || v === '') return 'vuoto';
  return c[2] === 'e' ? eu(v) + ' €' : c[2] === 'd' ? giornoMese(v) + ' ' + v.slice(0, 4) : c[2] === 'm' ? MESI[+v.slice(5) - 1] + ' ' + v.slice(0, 4) : c[2] === 's' ? (v ? 'sì' : 'no') : c[2] === 'l' ? (scelteDi(c).find((x) => x[0] === v) || ['', String(v)])[1] : String(v);
}
// I movimenti si riconoscono da data, tipo, importo e conto. Il nome può essere diverso: la banca scrive in un altro modo
function confrontaMov(righe, ES) {
  const base = (v) => [v.tipo, v.importo, piano_(v.conto), v.tipo === 'giroconto' ? piano_(v.verso) : ''].join('|'), per = new Map();
  for (const x of ES) { const k = base(x.v) + '|' + x.v.data; per.set(k, [...(per.get(k) || []), x]); }
  const trova = (r, g, stesso_) => (per.get(base(r.v) + '|' + aggiungi(r.v.data, g)) || []).find((x) => !x.preso && (!stesso_ || piano_(x.v.nome) === piano_(r.v.nome) || ['entrata', 'giroconto'].includes(r.v.tipo)));
  const lega = (r, x, st) => { x.preso = true; r.st = st; r.id = x.id; r.di = x; };
  for (const r of righe) { const x = trova(r, 0, true); if (x) lega(r, x, 'uguale'); }
  for (const r of righe) if (!r.st) { const x = trova(r, 0) || trova(r, 1) || trova(r, -1); if (x) { lega(r, x, 'dubbio'); r.dif = [['Movimento', giornoMese(x.v.data) + ', ' + (x.v.nome || ''), giornoMese(r.v.data) + ', ' + (r.v.nome || '')]]; } }
  const stip = new Map(ES.filter((x) => x.v.ent === 'stip' && x.v.mese).map((x) => [x.v.mese, x]));
  for (const r of righe) if (!r.st) { const ms = r.v.ent === 'stip' ? r.v.mese || mesePaga(r.v.data) : '', x = ms && stip.get(ms); if (x) { r.st = 'dubbio'; r.solo = true; r.di = x; r.dif = [['Stipendio', MESI[+ms.slice(5) - 1] + ', ' + eu(x.v.importo) + ' €', eu(r.v.importo) + ' €']]; } else r.st = 'nuovo'; }
}

// ---------- unione ----------
// Un numero ricavato dal contenuto: lo stesso file caricato su telefono e PC non crea doppioni
function codiceDa(t) { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); }
function idNuovo(lista, pre, chiave) { let id = pre + codiceDa(chiave), n = 1; while (D[lista].some((x) => x.id === id && !x.via)) id = pre + codiceDa(chiave + '#' + ++n); return id; }
const siApplica = (I, r) => r.st === 'nuovo' || (r.st === 'diverso' && (I.sc[r.f] === 'file' || (r.vuoti || []).length > 0)) || (r.st === 'dubbio' && I.du[r.f] === 'file');
// Prova l'unione su una copia dei dati e restituisce il risultato. I dati veri non cambiano
function simulaCarico(I) {
  const vera = D;
  try {
    // "Tieni i miei": della riga passano solo le caselle che da me sono vuote
    const parte_ = (r) => (r.st !== 'diverso' || I.sc[r.f] === 'file' ? r : { ...r, saldo: false, v: Object.fromEntries(Object.entries(r.v).filter(([c]) => foglioM(r.f).col.find((x) => x[0] === c)[3] ? !['saldo', 'obiettivo', 'importo', 'netto', 'lordo', 'prossima', 'scadenza'].includes(c) : r.vuoti.includes(c))) });
    const usa = (k) => I.righe.filter((r) => r.f === k && siApplica(I, r)).map(parte_), o = oggi(), scrivi = (lista, ...x) => { D = { ...D, [lista]: metti(lista, ...x) }; }, trova = (lista, n) => (n ? vivi(D[lista]).find((x) => piano_(x.nome) === piano_(n)) : null), idC = (n) => (trova('conti', n) || {}).id || null, idK = (n) => (trova('categorie', n) || {}).id || '', unico = vivi(D.conti).length === 1 ? vivi(D.conti)[0].id : null;
    const tolte = (v, w) => ({ ...w, ...pieni(v) });
    for (const r of usa('lavoro')) {
      const v = r.v, i = D.impostazioni, p = { ...i.paga }; if (v.chi) { if (p.chi !== v.chi) p.feste = undefined; p.chi = v.chi; p.scelto = true; } if (v.dal || v.al) { p.tutto = false; p.dal = v.dal || p.dal; p.al = v.al || p.al; } if (v.fam) { p.famOn = true; p.fam = v.fam; } if (v.feste != null) p.feste = v.feste; if (v.aumento || v.aumentoM) p.aum = { ...(p.aum || {}), ...(v.aumento ? { lordo: v.aumento } : {}), ...(v.aumentoM ? { m: v.aumentoM } : {}) }; if (v.tfr0) { p.tfr0 = v.tfr0; p.tfr = p.tfr && p.tfr !== 'no' ? p.tfr : 'mese'; } if (v.ore) p.oreG = v.ore;
      const M = lavoroDi(p.chi).mens, mens = v.mens || i.mensilita;
      D = { ...D, impostazioni: { ...i, paga: p, mensilita: M.includes(mens) ? mens : M[0], ...(v.entrate ? { entrateMese: v.entrate } : {}), ...(v.parte ? { tipoMese: v.parte } : {}), ...(v.giorno ? { giornoStipendio: Math.round(v.giorno) } : {}), ...(v.sett ? { fineSettimana: v.sett } : {}) } };
    }
    for (const r of usa('cat')) {
      const v = tolte(r.v, r.di ? r.di.v : DI_SERIE.cat), id = r.id || chiaveTesto(v.nome), c = D.categorie.find((x) => x.id === id && !x.via), a = D.aree.find((x) => x.id === id && !x.via), b = D.buste.find((x) => x.categoria === id && !x.via);
      scrivi('categorie', { ...(c || {}), id, nome: v.nome.trim(), area: id, quotidiana: v.ogni, essenziale: v.essenziale, attiva: v.attiva, ...(v.cosa ? { cosa: v.cosa } : {}), via: undefined });
      scrivi('aree', { ...(a || {}), id, nome: v.nome.trim(), gruppo: v.gruppo, quota: v.limite ?? (a ? a.quota : 0), via: undefined }); scrivi('buste', { ...(b || { saldo: 0 }), id: b ? b.id : 'b-' + id, categoria: id, quota: v.limite ?? (b ? b.quota : 0), via: undefined });
    }
    for (const r of usa('conti')) { if (r.di) { const c = D.conti.find((x) => x.id === r.id), v = r.v; scrivi('conti', { ...c, ...(v.tipo ? { tipo: v.tipo } : {}), ...(v.seguito != null ? { seguito: v.seguito } : {}), ...(v.data ? { dataSaldo: v.data, saldoIniziale: v.saldo } : {}) }); } else { const v = tolte(r.v, DI_SERIE.conti); r.nid = idNuovo('conti', 'c', 'conto|' + piano_(v.nome)); scrivi('conti', { id: r.nid, nome: v.nome.trim(), tipo: v.tipo, seguito: v.seguito, saldoIniziale: v.saldo, dataSaldo: v.data || o, profiloImport: null }); } }
    const me = tuttiMesi()[0], mensile = (ob, gia, sc) => Math.round(quotaPerMese(ob, gia, mesiDa(me.dal, sc)));
    for (const r of usa('salv')) {
      const s = r.di && D.salvadanai.find((x) => x.id === r.id), v = r.di ? tolte(r.v, r.di.v) : tolte(r.v, { gia: 0, ...DI_SERIE.salv }), mia = r.v.mensile != null || !!(s && s.quotaMia);
      if (!s) r.nid = idNuovo('salvadanai', 's', 'salv|' + piano_(v.nome));
      scrivi('salvadanai', { ...(s || { nato: o, saldo: v.gia, saldoFermo: v.dove === 'conto' ? v.gia : 0 }), id: s ? s.id : r.nid, nome: v.nome.trim(), obiettivo: v.obiettivo, scadenza: v.scadenza, mensile: r.v.mensile ?? (s && s.quotaMia ? s.mensile : mensile(v.obiettivo, v.gia, v.scadenza)), quotaMia: mia, dove: v.dove, acceso: v.acceso });
    }
    // movimenti
    const conto = (n) => idC(n) || (trova('salvadanai', n) || {}).id || null, conta = new Map(), nuovi = [], stipendi = [], rimborsi = [], suo = (id) => { const s = vivi(D.salvadanai).find((x) => x.id === id); return !!s && sulConto(s); }, vivo_ = new Set(vivi(D.movimenti).map((m) => m.id)), regole = vivi(D.regole);
    for (const r of [...usa('mov')].sort((a, b) => (a.v.data < b.v.data ? -1 : a.v.data > b.v.data ? 1 : a.r - b.r))) {
      const v = r.v, k = [v.data, v.tipo, v.importo, piano_(v.conto), piano_(v.verso), piano_(v.nome)].join('|'), n = (conta.get(k) || 0) + 1; conta.set(k, n);
      let id = 'x' + codiceDa(k + '#' + n), j = n; while (vivo_.has(id)) id = 'x' + codiceDa(k + '#' + ++j); vivo_.add(id); r.nid = id;
      const da = conto(v.conto), a = v.tipo === 'giroconto' ? conto(v.verso) : null, stip = v.ent === 'stip', mese = stip ? v.mese || mesePaga(v.data) : '', sal = v.salv ? trova('salvadanai', v.salv) : null;
      const m = { id, data: v.data, tipo: v.tipo, centesimi: v.importo, conto: da, versoConto: a, nome: v.tipo === 'entrata' ? v.nome || (stip ? 'Stipendio di ' + nomeS(mese) : VOCI_S[v.ent] || (v.ent === 'reg' ? 'Regalo' : 'Entrata')) : v.tipo === 'rimborso' ? 'Rimborso ' + v.nome.replace(/^rimborso\s+/i, '') : v.nome, descrizione: '', categoria: v.tipo === 'spesa' ? idK(v.cat) || proponiCategoria(v.nome, '', regole) : '', nota: v.nota || '', origine: 'manuale', impronta: null, ricorrenza: null, collegato: null, quotaPersonale: v.parte != null ? Math.min(v.importo, Math.abs(v.parte)) : null, fermo: v.tipo !== 'giroconto' ? undefined : suo(a) ? 'entra' : suo(da) ? 'libera' : undefined };
      if (v.tipo === 'entrata') { m.genere = stip ? 'stip' : v.ent === 'sec' ? 'sec' : 'una'; m.voce = stip ? mese : VOCI_S[v.ent] || v.ent === 'reg' ? v.ent : undefined; if (stip && r.dentro && r.dentro.length) m.dentro = r.dentro; if (v.ent === 'sec' && v.dich != null) m.dich = v.dich ? 'si' : 'no'; if (stip) stipendi.push(v.data); }
      if (v.tipo === 'spesa' && (v.una || sal)) m.una = true;
      if (v.tipo === 'rimborso') rimborsi.push(m);
      nuovi.push(m);
      if (sal) { m.da = sal.id; nuovi.push({ id: 'ds-' + id, data: v.data, tipo: 'giroconto', centesimi: v.importo, conto: sal.id, versoConto: da, nome: 'Da ' + sal.nome + ': ' + m.nome, descrizione: '', categoria: '', nota: '', origine: 'fondo', fermo: sulConto(sal) ? 'libera' : undefined, impronta: null, ricorrenza: null, collegato: id, quotaPersonale: null }); }
    }
    if (nuovi.length) {
      scrivi('movimenti', ...nuovi);
      const spese = vivi(D.movimenti).filter((m) => m.tipo === 'spesa').sort((a, b) => (a.data < b.data ? 1 : -1));
      for (const m of rimborsi) { const n = piano_(m.nome.slice(9)), s = spese.find((x) => x.data <= m.data && piano_(x.nome) === n) || spese.find((x) => x.data <= m.data && stesso(x.nome, m.nome.slice(9))); if (s) m.collegato = s.id; }
      if (rimborsi.length) scrivi('movimenti', ...rimborsi);
    }
    // mesi: dalle date degli stipendi e dal foglio Inizio dei mesi
    const inizi = [...stipendi, ...usa('mesi').map((r) => r.v.dal)];
    if (inizi.length && D.impostazioni.tipoMese === 'stipendio') D = { ...D, mesi: mesiDaStipendi(inizi) };
    // il saldo scritto nel file è quello vero: sistemo il punto di partenza
    let C = conti_();
    const prima = { saldi: C.saldi, salv: C.salv };
    for (const r of usa('conti')) if (!r.v.data && r.v.saldo != null && (!r.di || r.saldo || r.st === 'diverso')) { const id = r.nid || r.id, c = D.conti.find((x) => x.id === id), d = r.v.saldo - C.saldi.get(id); if (d) scrivi('conti', { ...c, saldoIniziale: c.saldoIniziale + d }); }
    for (const r of usa('salv')) if (r.v.gia != null || r.nid) { const id = r.nid || r.id, s = D.salvadanai.find((x) => x.id === id), g = r.v.gia ?? 0, d = r.di && r.v.gia == null ? 0 : g - C.salv.get(id); if (d || sulConto(s)) scrivi('salvadanai', { ...s, saldo: s.saldo + d, saldoFermo: sulConto(s) ? (s.saldoFermo || 0) + g - C.fermi.get(id) : s.saldoFermo || 0 }); }
    // la cifra scritta comprende già la parte di questo mese: l'app non la aggiunge un'altra volta
    const mv = mesiVeri()[0]; if (mv) for (const r of usa('salv')) if (r.nid && sulConto(D.salvadanai.find((x) => x.id === r.nid))) scrivi('movimenti', { id: 'av-' + mv.id + '-' + r.nid, data: mv.dal, tipo: 'giroconto', centesimi: 0, conto: null, versoConto: r.nid, nome: 'Già compresa', origine: 'fondo', fermo: 'entra', via: true });
    // spese fisse
    for (const r of usa('fisse')) {
      const x = r.di && D.ricorrenze.find((y) => y.id === r.id), v = r.di ? tolte(r.v, r.di.v) : tolte(r.v, DI_SERIE.fisse);
      const y = { ...(x || { fondoDal: '' }), id: x ? x.id : (r.nid = idNuovo('ricorrenze', 'k', 'fissa|' + piano_(v.nome) + '|' + v.importo + '|' + v.tipo)), nome: v.nome.trim(), tipo: v.tipo, centesimi: v.importo, variabile: v.varia, conto: idC(v.conto) || (x ? x.conto : unico), categoria: v.tipo === 'spesa' ? idK(v.cat) || proponiCategoria(v.nome, '', regole) : '', ogniMesi: v.ogni, prossima: v.prossima, giorno: r.giorno || (x && !('prossima' in r.v) ? x.giorno : +v.prossima.slice(8)), fine: v.fine || null, chi: v.chi, genere: v.genere };
      scrivi('ricorrenze', y); if (!x) { const vecchi = vecchiDi(y); if (vecchi.length) scrivi('movimenti', ...vecchi); }
    }
    // rate e prestiti
    const piani = usa('piano'), toccati = new Set(piani.map((r) => piano_(r.v.nome))), scritte = (n) => piani.filter((r) => !r.v.finale && piano_(r.v.nome) === piano_(n)).length;
    for (const r of usa('rate')) {
      const x = r.di && D.finanziamenti.find((y) => y.id === r.id), v = r.di ? tolte(r.v, r.di.v) : tolte(r.v, DI_SERIE.rate), rev = v.forma === 'revolving', fo = forma(v.forma), quinto = v.forma === 'quinto', q = Math.round(v.quante || 0); toccati.add(piano_(v.nome));
      const pag = v.pagate != null ? Math.min(q, Math.round(v.pagate)) : rev || !v.prima ? 0 : rateScadute(v.prima, q, o), cambiaPiano = !x || ['prima', 'quante', 'importo', 'pagate'].some((c) => c in r.v && r.v[c] !== r.di.v[c]);
      // se il foglio Rate una per una le ha tutte, valgono quelle. Se ne ha solo alcune, correggono il piano
      let rate = x ? x.rate : []; if (!x && scritte(v.nome) >= Math.max(1, q)) rate = []; else if (!rev && v.prima && q && v.importo && cambiaPiano) { const vecchie = new Map((x ? x.rate : []).filter((y) => y.movimento).map((y) => [y.data.slice(0, 7), y])); rate = pianoRate(v.prima, q, v.importo, pag).map((y) => { const w = vecchie.get(y.data.slice(0, 7)); return w ? { ...y, pagata: w.pagata, movimento: w.movimento } : y; }); }
      scrivi('finanziamenti', { ...(x || { chi: 'banca', versato: 0, maxiPagata: '', salvadanaio: '' }), id: x ? x.id : (r.nid = idNuovo('finanziamenti', 'f', 'rata|' + piano_(v.nome))), nome: v.nome.trim(), forma: v.forma, conto: quinto ? null : idC(v.conto) || (x ? x.conto : unico), categoria: quinto ? '' : idK(v.cat) || (x ? x.categoria : vivi(D.categorie).some((c) => c.id === (CAT_FORMA[fo[0]] || 'svago')) ? CAT_FORMA[fo[0]] || 'svago' : ''), anticipo: v.anticipo || 0, variabile: v.varia, rate, rata: v.importo || 0, debito: rev ? v.debito || 0 : 0, prossima: rev ? v.prima || '' : '', giorno: v.prima ? +v.prima.slice(8) : 1, maxi: v.finale || 0, fine: v.finale ? v.fine : '', ...(x ? {} : { maxiData: '' }), ...(r.v.salv && trova('salvadanai', r.v.salv) ? { salvadanaio: trova('salvadanai', r.v.salv).id } : {}), _gia: r.v.gia || 0 });
      const suo_ = r.v.salv && trova('salvadanai', r.v.salv); if (suo_) scrivi('salvadanai', { ...suo_, finanziamento: x ? x.id : r.nid });
    }
    for (const r of piani) {
      const f = trova('finanziamenti', r.v.nome); if (!f) continue; const v = r.v, l = [...f.rate], j = l.findIndex((x) => x.data.slice(0, 7) === v.data.slice(0, 7));
      if (v.finale) { scrivi('finanziamenti', { ...f, maxi: v.importo, maxiData: v.data, maxiPagata: v.pagata ? v.data : '', fine: f.fine || 'pago' }); continue; }
      const y = { ...(j >= 0 ? l[j] : { id: 'r' + codiceDa(v.data) }), data: v.data, centesimi: v.importo, pagata: (v.pagata ?? v.data < o) ? (j >= 0 && l[j].pagata) || (v.data > o ? o : v.data) : '' }; if (j >= 0) l[j] = y; else l.push(y);
      scrivi('finanziamenti', { ...f, rate: perData(l), rata: f.rata || v.importo, giorno: f.rate.length ? f.giorno : +v.data.slice(8) });
    }
    for (const n of toccati) {
      const f0 = trova('finanziamenti', n); if (!f0) continue; const { _gia, ...f } = f0, ult = perData(f.rate).slice(-1)[0], can = ['leasing', 'noleggio'].includes(f.forma);
      if (f.maxi && !f.maxiData && ult) f.maxiData = avanza(ult.data, 1);
      if (f.maxi && f.maxiData && !f.maxiPagata && f.fine === 'pago' && !vivi(D.salvadanai).some((s) => s.id === f.salvadanaio)) {
        const nome = (can ? 'Riscatto ' : 'Rata finale ') + f.nome, c = trova('salvadanai', nome), dS = aggiungi(f.maxiData.slice(0, 8) + '01', -1), sc = dS > o ? dS : f.maxiData, s = c || { id: idNuovo('salvadanai', 's', 'finale|' + piano_(f.nome)), nome, obiettivo: f.maxi, saldo: _gia || 0, saldoFermo: 0, scadenza: sc, acceso: true, dove: 'altro', mensile: mensile(f.maxi, _gia || 0, sc), nato: o };
        scrivi('salvadanai', { ...s, finanziamento: f.id }); f.salvadanaio = s.id;
      }
      // rate già scritte tra i movimenti: le collego, così non contano due volte
      const presi = [], liberi = vivi(D.movimenti).filter((m) => m.tipo === 'spesa' && !fissa(m) && !m.tassa && (!f.conto || m.conto === f.conto));
      if (!['revolving', 'quinto'].includes(f.forma)) f.rate = f.rate.map((r) => { if (r.movimento) return r; const m = liberi.find((y) => !presi.some((p) => p.id === y.id) && y.centesimi === r.centesimi && Math.abs(giorni(y.data, r.data)) <= 10 && (stesso(y.nome, f.nome) || r.centesimi >= 5000)); if (!m) return r; presi.push({ ...m, finanziamento: f.id, scadenza: r.data, categoria: f.categoria, una: undefined }); return { ...r, pagata: m.data, movimento: m.id }; });
      scrivi('finanziamenti', f); if (presi.length) scrivi('movimenti', ...presi);
    }
    for (const r of usa('date')) { const x = r.di && D.scadenze.find((y) => y.id === r.id); scrivi('scadenze', { ...(x || {}), id: x ? x.id : idNuovo('scadenze', 'd', 'data|' + piano_(r.v.nome) + r.v.data), nome: r.v.nome.trim(), data: r.v.data, preavviso: Math.max(0, Math.round(r.v.preavviso ?? (x ? x.preavviso : 30))) }); }
    for (const r of usa('parole')) { const c = idK(r.v.cat); if (c) D = { ...D, regole: impara(r.v.parola, c, D.regole) }; }
    for (const r of usa('s730')) { const { anno, ...v } = r.v; D = { ...D, impostazioni: { ...D.impostazioni, ...con730(anno, { ...v, ...(v.altri != null || v.altriT != null ? { altriOn: true } : {}) }) } }; }
    // buste paga: gli stessi calcoli del modulo
    const buste = [...usa('buste')].sort((a, b) => (a.v.mese < b.v.mese ? -1 : 1)), noi = D.impostazioni.paga.chi === 'noipa';
    for (const r of buste) {
      const v = r.di ? tolte(r.v, r.di.v) : tolte(r.v, DI_SERIE.buste), t = (c) => (c ? eu(c) : ''), co = [], x = {}, piu = (k, q) => { if (q) { co.push(k); x[k] = String(q); } };
      ['stra', 'pre', 'arr', 'rid', 's7', 'ese', 'bon'].forEach((k) => piu(k, v[k] ? eu(v[k]) : '')); piu('fest', v.fest ? String(v.fest).replace('.', ',') : ''); piu('ass', v.ass ? String(v.ass).replace('.', ',') : '');
      const b = { ...BP0(), id: r.di ? r.id : '', m: v.mese, t: v.tipo, acc: v.acc || '', co, x, al: v.al || 15, sempre: true, v: { ...V0(), netto: t(v.netto), lordo: t(v.lordo), fisse: t(v.lordo - (noi ? v.acces || 0 : 0)), acc: t(v.acces), contr: t(v.contr), irpef: t(v.irpef), addiz: t(v.addiz), impo: t(v.impo) }, mano: { netto: true, lordo: true, fisse: true, acc: true, contr: true, irpef: true, addiz: true, impo: v.impo != null }, tI: v.impoA ? t(v.impoA) : '', tR: t(v.irpefA) || '0', tB: t(v.bonA) };
      const y = bustaDa(b, null, calcolaBusta(b, null)); r.nid = y.id;
      Object.assign(y, { cong: v.cong || 0, tfrM: v.tfrM || y.tfrM || 0, tfr: v.tfr || y.tfr || 0, ferie: v.ferie || 0, permessi: v.perm || 0, ferieU: v.ferie ? v.ferieU || 'g' : y.ferieU, permU: v.perm ? v.permU || 'o' : y.permU, via: undefined });
      if (!v.acc) y.accredito = accreditoPer(v.mese); if (!noi) { y.fisse = 0; y.accessorie = 0; }
      scrivi('bustePaga', y);
    }
    if (buste.length) { const p = D.impostazioni.paga, tf = buste.some((r) => r.v.tfr) ? 'tot' : buste.some((r) => r.v.tfrM) ? 'mese' : ''; D = { ...D, bustePaga: conTotali(D.bustePaga), impostazioni: { ...D.impostazioni, paga: { ...p, scelto: true, ...(tf && !p.tfr ? { tfr: tf } : {}) } } }; }
    C = conti_();
    // saldi e salv: con i movimenti nuovi, prima di sistemare il punto di partenza. dopo e dopoS: alla fine
    return { dati: D, saldi: prima.saldi, salv: prima.salv, dopo: C.saldi, dopoS: C.salv };
  } finally { D = vera; }
}

// ---------- pagina ----------
const RIGA_M = { // come si legge una riga nell'anteprima: [titolo, sotto, a destra]
  conti: (v) => [v.nome, NOTIPO[v.tipo || 'corrente'], v.saldo != null ? eu(v.saldo) + ' €' : ''], salv: (v) => [v.nome, 'Entro il ' + giornoMese(v.scadenza) + ' ' + v.scadenza.slice(0, 4), eu(v.gia || 0) + ' di ' + eu(v.obiettivo) + ' €'], cat: (v) => [v.nome, v.cosa || '', v.limite ? eu(v.limite) + ' €' : ''],
  mov: (v) => [v.nome || (v.ent === 'stip' ? 'Stipendio' : grande(({ spesa: 'spesa', entrata: 'entrata', giroconto: 'spostamento', rimborso: 'rimborso' })[v.tipo])), giornoMese(v.data) + ' ' + v.data.slice(0, 4) + ' · ' + v.conto + (v.verso ? ' verso ' + v.verso : v.cat ? ' · ' + v.cat : ''), (v.tipo === 'spesa' ? MENO : v.tipo === 'giroconto' ? '' : PIU) + eu(v.importo) + ' €'],
  fisse: (v) => [v.nome, grande(FREQ[v.ogni || 1]) + ', la prossima il ' + giornoMese(v.prossima), eu(v.importo) + ' €'], rate: (v) => [v.nome, forma(v.forma || 'personale')[2] + (v.quante ? ', ' + v.quante + ' rate' : ''), v.importo ? eu(v.importo) + ' €' : ''], piano: (v) => [v.nome, (v.finale ? 'Rata finale del ' : 'Rata del ') + giornoMese(v.data) + ' ' + v.data.slice(0, 4), eu(v.importo) + ' €'],
  date: (v) => [v.nome, giornoMese(v.data) + ' ' + v.data.slice(0, 4), ''], lavoro: (v) => ['Lavoro e mese', [v.chi && lavoroDi(v.chi).n, v.mens && v.mens + ' mensilità', v.giorno && 'stipendio il giorno ' + v.giorno].filter(Boolean).join(', '), ''], buste: (v) => [(v.tipo && v.tipo !== 'Mensile' ? v.tipo + ', ' : '') + MESI[+v.mese.slice(5) - 1] + ' ' + v.mese.slice(0, 4), 'Lordo ' + eu(v.lordo) + ' €', eu(v.netto) + ' €'],
  s730: (v) => ['Anno ' + v.anno, Object.keys(v).length - 1 + ' voci', ''], parole: (v) => ['"' + v.parola + '"', 'va in ' + v.cat, ''], mesi: (v) => ['Mese dal ' + giornoMese(v.dal), v.dal.slice(0, 4), '']
};
const NOMI_ST = { nuovo: ['nuovo', 'nuovi'], uguale: ['già presente', 'già presenti'], diverso: ['diverso dal tuo', 'diversi dai tuoi'], dubbio: ['forse già presente', 'forse già presenti'], errore: ['da correggere', 'da correggere'] };
async function scaricaModelloM(pieno) {
  const nome = pieno ? 'I-miei-dati-Le-mie-spese.xlsx' : 'Modello-Le-mie-spese.xlsx';
  await scaricaTesto(nome, faiModello(pieno), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  set({ ctF: nome, toast: 'File pronto: ' + nome, prima: null });
}
async function apriCarico(file, campo_) {
  if (!file) return;
  let ct = null;
  try {
    const fogli = await leggiFile(file); ct = preparaCarico(fogli);
    if (!ct.righe.length) ct = { err: ct.visti.size ? 'Il file è vuoto: scrivi almeno una riga sotto l\'esempio.' : 'Questo file non è il modello. Se è un estratto conto della banca, usa "Carica dalla banca".' };
  } catch (e) { ct = { err: e.message && !/undefined|null|not a|cannot|invalid|function/i.test(e.message) ? e.message : 'Non riesco a leggere questo file. Salvalo in formato Excel, .xlsx, e riprova.' }; }
  if (campo_) campo_.value = '';
  set({ ct, toast: '', y: 0 }); const m = document.querySelector('main'); if (m) m.scrollTop = 0;
}
function confermaCarico() {
  const I = U.ct, S = simulaCarico(I), n = {}, prima = D, quanti = I.righe.filter((r) => siApplica(I, r)).length;
  for (const l of LISTE) if (S.dati[l] !== D[l]) n[l] = S.dati[l];
  if (S.dati.impostazioni !== D.impostazioni) n.impostazioni = S.dati.impostazioni;
  if (!Object.keys(n).length) return set({ toast: 'Non c\'è niente di nuovo da caricare', prima: null });
  cambia(n, { toast: '' }, false);
  // per annullare: che cosa ho aggiunto e com'era quello che ho cambiato
  const diario = { liste: {}, imp: n.impostazioni ? { prima: prima.impostazioni, mod: D.impostazioni.mod } : null };
  for (const l of LISTE) if (D[l] !== prima[l]) { const v = new Map(prima[l].map((x) => [x.id, x])); diario.liste[l] = D[l].filter((x) => v.get(x.id) !== x).map((x) => ({ id: x.id, mod: x.mod, prima: v.get(x.id) || null })); }
  set({ ct: { fatto: true, quanti, diario, fuori: I.righe.filter((r) => r.st === 'errore').length, riv: vivi(D.movimenti).filter((m) => m.tipo === 'spesa' && !m.categoria && !m.tassa).length } });
}
function annullaCarico() { // toglie quello che ha aggiunto e rimette quello che ha cambiato. Le modifiche fatte dopo restano
  const g = U.ct.diario, n = {};
  for (const [l, v] of Object.entries(g.liste)) { const m = new Map(v.map((x) => [x.id, x])); n[l] = D[l].map((x) => { const y = m.get(x.id); return !y ? x : !y.prima || y.prima.via ? { ...x, via: true, mod: adesso() } : x.mod === y.mod ? { ...y.prima, mod: adesso() } : x; }); }
  if (g.imp && D.impostazioni.mod === g.imp.mod) n.impostazioni = g.imp.prima;
  cambia(n, { ct: null, toast: 'Caricamento annullato: dati come prima' }, false);
}
// le prime differenze, da leggere sopra la domanda: chi, che cosa, com'è da te e com'è nel file
const diffM = (l) => [...l.slice(0, 4).map((r, j) => ({ $id: j, n: RIGA_M[r.f]({ ...(r.di ? r.di.v : {}), ...r.v })[0], d: (r.dif || []).slice(0, 3).map(([c, a, b]) => c + ': da te ' + a + ', nel file ' + b).join('. ') + ((r.dif || []).length > 3 ? ' e altro.' : '') })), ...(l.length > 4 ? [{ $id: 'x', n: 'E altre ' + (l.length - 4), d: 'Tocca il foglio per vederle tutte.' }] : [])];
let memoCt = null;
function vistaCarica({ conti, salvad }) {
  if (U.screen !== 'carica') return { ct: {} };
  const I = U.ct, q = (n, k) => n + ' ' + NOMI_ST[k][n === 1 ? 0 : 1];
  const ct = { p1: !I || !!I.err, p2: !!I && !!I.righe, p3: !!I && !!I.fatto, err: (I && I.err) || '', vuoto: () => scaricaModelloM(false), pieno: () => scaricaModelloM(true), pronto: U.ctF || '', copia: () => copiaTesto(richiestaM(), 'Richiesta copiata: incollala in una chat con Claude e allega il modello'), file: (e) => apriCarico(e.target.files[0], e.target), fogliM: MODELLO.map((f) => ({ $id: f.k, n: f.n, d: f.d, ic: IC[f.ic] })), lascia: () => set({ ct: null }) };
  if (ct.p3) return { ct: Object.assign(ct, { fine: I.quanti === 1 ? 'Ho caricato 1 riga' : 'Ho caricato ' + I.quanti + ' righe', fuori: I.fuori ? (I.fuori === 1 ? '1 riga era' : I.fuori + ' righe erano') + ' da correggere e non l\'ho caricata.' : '', riv: I.riv ? (I.riv === 1 ? '1 spesa è' : I.riv + ' spese sono') + ' senza categoria. ' + (I.riv === 1 ? 'La trovi' : 'Le trovi') + ' in "Da fare".' : '', annulla: annullaCarico, home: () => set({ screen: 'home', ct: null, toast: '' }), altro: () => set({ ct: null }), avvio: !D.impostazioni.pronta, vaiAvvio: () => set({ screen: 'avvio', ct: null, toast: '' }) }) };
  if (!ct.p2) return { ct };
  const chiave = JSON.stringify([I.sc, I.du, I.en]); if (!memoCt || memoCt.I !== I.righe || memoCt.chiave !== chiave) memoCt = { I: I.righe, chiave, S: simulaCarico(I) };
  const S = memoCt.S, C = conti_(), quanti = I.righe.filter((r) => siApplica(I, r) && !r.auto).length, setI = (o) => set({ ct: { ...U.ct, ...o } });
  const errori = new Map(); for (const r of I.righe) if (r.st === 'errore') for (const e of r.err) { const k = foglioM(r.f).n + '|' + e; errori.set(k, [...(errori.get(k) || []), r.r]); }
  const fogli = MODELLO.map((f) => {
    const l = I.righe.filter((r) => r.f === f.k && !r.auto); if (!l.length) return null;
    const ch = f.k === 'mov' ? l.filter((r) => r.chiedi && siApplica(I, r)) : [], scelta = I.en || '', N = (k) => l.filter((r) => r.st === k), on = I.ap === f.k, mostra_ = l.filter((r) => r.st !== 'errore' && r.st !== 'uguale'), dv = N('diverso').length, du = N('dubbio').length;
    return { $id: f.k, n: f.n, ic: IC[f.ic], d: ['nuovo', 'diverso', 'dubbio', 'uguale', 'errore'].filter((k) => N(k).length).map((k) => q(N(k).length, k)).join(' · '), on, fr: on ? SU_ : GIU_, apri: () => setI({ ap: on ? '' : f.k }),
      dvL: diffM(N('diverso')), duL: diffM(N('dubbio')),
      dv: dv > 0, dvT: dv === 1 ? 'Una riga è diversa da quella che hai. Quale tengo?' : dv + ' righe sono diverse da quelle che hai. Quali tengo?', dvS: [['', 'Tieni i miei'], ['file', 'Usa il file']].map(([k, n]) => ({ n, ...chip((I.sc[f.k] || '') === k), pick: () => setI({ sc: { ...I.sc, [f.k]: k } }) })),
      du: du > 0, duT: du === 1 ? (N('dubbio')[0].solo ? 'C\'è già lo stipendio di quel mese. È lo stesso?' : 'Una riga ha lo stesso importo di un movimento che c\'è già, lo stesso giorno o quello vicino. È lo stesso?') : du + ' righe sembrano già presenti: stesso importo negli stessi giorni, o stipendio dello stesso mese. Sono gli stessi?', duS: [['', du === 1 ? 'Sì, saltalo' : 'Sì, saltali'], ['file', du === 1 ? 'No, aggiungilo' : 'No, aggiungili']].map(([k, n]) => ({ n, ...chip((I.du[f.k] || '') === k), pick: () => setI({ du: { ...I.du, [f.k]: k } }) })),
      en: ch.length > 0, enT: ch.length === 1 ? 'Un\'entrata non dice che cos\'è: ' + (ch[0].v.nome || 'senza nome') + ', ' + eu(ch[0].v.importo) + ' €. Scegli tu.' : ch.length + ' entrate non dicono che cosa sono: ' + ch.slice(0, 4).map((r) => (r.v.nome || 'senza nome') + ' ' + eu(r.v.importo) + ' €').join(', ') + (ch.length > 4 ? '…' : '') + '. Scegli tu.', enS: [['una', 'Una volta sola'], ['sec', 'Seconda entrata'], ['reg', 'Regalo']].map(([k, n]) => ({ n, ...chip(scelta === k), pick: () => { I.righe.forEach((r) => { if (r.chiedi) r.v.ent = k; }); setI({ en: k }); } })),
      righe: on ? mostra_.slice(0, 40).map((r, j) => { const [n, d, v] = RIGA_M[f.k]({ ...(r.di ? r.di.v : {}), ...r.v }); return { $id: j, n, d: r.dif ? r.dif.map(([c, a, b]) => c + ': ' + a + ' → ' + b).join(' · ') : d, v, st: r.completa ? 'Completa' : r.st === 'nuovo' ? 'Nuovo' : (r.st === 'diverso' ? I.sc : I.du)[r.f] === 'file' ? 'Dal file' : r.st === 'dubbio' ? 'Saltato' : 'Resta il tuo' }; }) : [], altre: on && mostra_.length > 40 ? 'E altre ' + (mostra_.length - 40) + ' righe.' : '', solo: on && !mostra_.length ? 'Niente di nuovo in questo foglio.' : '' };
  }).filter(Boolean);
  const manca_ = !I.en && I.righe.some((r) => r.chiedi && siApplica(I, r));
  const saldi = [...vivi(S.dati.conti).map((c) => ({ n: c.nome, a: C.saldi.get(c.id), b: S.dopo.get(c.id) })), ...vivi(S.dati.salvadanai).map((s) => ({ n: s.nome, a: C.salv.get(s.id), b: S.dopoS.get(s.id) }))].filter((x) => x.a !== x.b).map((x) => ({ $id: x.n, n: x.n, v: x.a == null ? eu(x.b) + ' €' : eu(x.a) + ' → ' + eu(x.b) + ' €' }));
  return { ct: Object.assign(ct, { fogli, avvisi: I.avvisi, saldi, conSaldi: saldi.length > 0, errN: [...errori].slice(0, 30).map(([k, l], j) => { const [n, e] = [k.slice(0, k.indexOf('|')), k.slice(k.indexOf('|') + 1)]; return { $id: j, t: n + ', ' + (l.length === 1 ? 'riga ' + l[0] : 'righe ' + l.slice(0, 8).join(', ') + (l.length > 8 ? ' e altre ' + (l.length - 8) : '')), d: e }; }), conErr: errori.size > 0, errT: (() => { const n = I.righe.filter((r) => r.st === 'errore').length; return n === 1 ? '1 riga da correggere' : n + ' righe da correggere'; })(),
    ok: quanti > 0 && !manca_, prima_: quanti > 0 && manca_ ? 'Prima di unire, scegli che cosa sono le entrate senza tipo, qui sopra in Movimenti.' : '', bott: quanti === 1 ? 'Unisci ai miei dati: 1 riga' : 'Unisci ai miei dati: ' + quanti + ' righe', nien: quanti ? '' : errori.size ? 'Per ora non c\'è niente da aggiungere: correggi le righe qui sopra e carica di nuovo il file.' : I.righe.some((r) => r.st === 'diverso' || r.st === 'dubbio') ? 'Con queste scelte non c\'è niente da aggiungere.' : 'Non c\'è niente da aggiungere: quello che si legge nel file c\'è già.', unisci: confermaCarico }) };
}
