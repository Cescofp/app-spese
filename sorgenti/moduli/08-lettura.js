// MODULO 8: lettura di XLSX e CSV, senza librerie
async function sgonfia(byte) { // decompressione "deflate" con lo strumento del browser
  return new Uint8Array(await new Response(new Blob([byte]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
}
// Un file XLSX è un archivio ZIP: restituisce una funzione che legge un file interno come testo
function apriZip(b) {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let f = b.length - 22;
  while (f >= 0 && v.getUint32(f, true) !== 0x06054b50) f--;
  if (f < 0) throw new Error('archivio rovinato');
  const voci = new Map();
  for (let i = v.getUint32(f + 16, true), n = v.getUint16(f + 10, true); n > 0; n--) {
    const ln = v.getUint16(i + 28, true), nome = new TextDecoder().decode(b.subarray(i + 46, i + 46 + ln));
    voci.set(nome, { metodo: v.getUint16(i + 10, true), peso: v.getUint32(i + 20, true), dove: v.getUint32(i + 42, true) });
    i += 46 + ln + v.getUint16(i + 30, true) + v.getUint16(i + 32, true);
  }
  return async (nome) => {
    const x = voci.get(nome);
    if (!x) return '';
    const da = x.dove + 30 + v.getUint16(x.dove + 26, true) + v.getUint16(x.dove + 28, true), pezzo = b.subarray(da, da + x.peso);
    return new TextDecoder().decode(x.metodo ? await sgonfia(pezzo) : pezzo);
  };
}
const xml = (t) => new DOMParser().parseFromString(t, 'application/xml');
const tutti = (n, tag) => [...n.getElementsByTagNameNS('*', tag)];
// Restituisce i fogli del file, ognuno come elenco di righe
async function leggiXlsx(b) {
  const leggi = apriZip(b), cartella = xml(await leggi('xl/workbook.xml')), legami = xml(await leggi('xl/_rels/workbook.xml.rels'));
  const dove = new Map(tutti(legami, 'Relationship').map((r) => [r.getAttribute('Id'), r.getAttribute('Target')]));
  const testi = tutti(xml(await leggi('xl/sharedStrings.xml') || '<a/>'), 'si').map((s) => tutti(s, 't').filter((t) => t.parentNode.localName !== 'rPh').map((t) => t.textContent).join(''));
  const fogli = [];
  for (const f of tutti(cartella, 'sheet')) {
    const id = f.getAttribute('r:id') || f.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id'), t = dove.get(id) || '';
    const doc = xml(await leggi(t.startsWith('/') ? t.slice(1) : 'xl/' + t) || '<a/>');
    const righe = tutti(doc, 'row').map((riga, n) => {
      const celle = [];
      tutti(riga, 'c').forEach((c, i) => {
        const rif = (c.getAttribute('r') || '').replace(/\d+/g, ''), tipo = c.getAttribute('t'), val = tutti(c, 'v')[0];
        const col = rif ? [...rif].reduce((n, l) => n * 26 + l.charCodeAt(0) - 64, 0) - 1 : i;
        celle[col] = tipo === 's' ? testi[+val?.textContent] ?? '' : tipo === 'inlineStr' ? tutti(c, 't').map((x) => x.textContent).join('') : !val ? '' : tipo === 'str' || tipo === 'd' || tipo === 'b' ? val.textContent : Number(val.textContent);
      });
      const l = Array.from(celle, (x) => x ?? '');
      l.riga = +riga.getAttribute('r') || n + 1; // il numero che la persona vede in Excel
      return l;
    });
    righe.nome = f.getAttribute('name') || '';
    fogli.push(righe);
  }
  return fogli;
}
function leggiCsv(testo) {
  testo = testo.replace(/^\uFEFF/, '');
  const inizio = testo.split(/\r?\n/).slice(0, 20).join('\n');
  const sep = [';', '\t', ','].map((s) => [s, inizio.split(s).length]).sort((a, b) => b[1] - a[1])[0][0];
  const righe = [];
  let riga = [], cella = '', dentro = false;
  for (let i = 0; i < testo.length; i++) {
    const c = testo[i];
    if (dentro) { if (c === '"' && testo[i + 1] === '"') { cella += '"'; i++; } else if (c === '"') dentro = false; else cella += c; }
    else if (c === '"' && !cella) dentro = true;
    else if (c === sep) { riga.push(cella.trim()); cella = ''; }
    else if (c === '\n') { riga.push(cella.trim()); righe.push(riga); riga = []; cella = ''; }
    else if (c !== '\r') cella += c;
  }
  if (cella || riga.length) { riga.push(cella.trim()); righe.push(riga); }
  return righe;
}
// Legge un file scelto dalla persona. Restituisce un elenco di fogli.
async function leggiFile(file) {
  const b = new Uint8Array(await file.arrayBuffer()), inizio = String.fromCharCode(...b.subarray(0, 5));
  if (inizio.startsWith('PK')) return leggiXlsx(b);
  if (inizio.startsWith('%PDF')) throw new Error('Questo è un PDF. Scarica dalla banca il file Excel o CSV.');
  if (b[0] === 0xD0 && b[1] === 0xCF) throw new Error('Questo è un vecchio file .xls. Aprilo e salvalo come .xlsx o .csv.');
  let testo = new TextDecoder('utf-8').decode(b);
  if (testo.includes('\uFFFD')) testo = new TextDecoder('windows-1252').decode(b);
  if (/<table/i.test(testo)) return [...new DOMParser().parseFromString(testo, 'text/html').querySelectorAll('table')].map((t) => [...t.rows].map((r) => [...r.cells].map((c) => c.textContent.trim())));
  return [leggiCsv(testo)];
}
// Date: numero di Excel (giorni dal 30/12/1899), AAAA-MM-GG, GG/MM/AAAA, "3 dic 2026"
function leggiData(v) {
  if (typeof v === 'number') return v > 20000 && v < 80000 ? new Date(Math.floor(v) * GIORNO - 25569 * GIORNO).toISOString().slice(0, 10) : '';
  const t = String(v ?? '').trim().toLowerCase();
  let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(t), d = '';
  if (m) d = m[1] + '-' + m[2] + '-' + m[3];
  else if ((m = /^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{2,4})/.exec(t))) d = (m[3].length === 2 ? '20' + m[3] : m[3]) + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0');
  else if ((m = /^(\d{1,2}) ([a-z]{3})[a-z]*\.? (\d{4})/.exec(t))) { const i = MESI.findIndex((x) => x.startsWith(m[2])); if (i >= 0) d = m[3] + '-' + String(i + 1).padStart(2, '0') + '-' + m[1].padStart(2, '0'); }
  return dataValida(d) ? d : '';
}
// Soldi scritti dalla banca: -4.99 EUR, 1.234,56, (12,00). Restituisce centesimi con il segno, o null
function leggiSoldi(v) {
  if (typeof v === 'number') return Math.round(v * 100);
  let t = String(v ?? '').replace(/[−–]/g, '-').replace(/[^\d.,()+-]/g, '');
  if (!/\d/.test(t)) return null;
  const meno = t.includes('-') || t.includes('(');
  t = t.replace(/[()+-]/g, '');
  const u = Math.max(t.lastIndexOf(','), t.lastIndexOf('.')), dopo = t.length - u - 1;
  const decimale = u >= 0 && (dopo !== 3 || (t.includes(',') && t.includes('.')));
  const n = decimale ? parseFloat(t.slice(0, u).replace(/[.,]/g, '') + '.' + t.slice(u + 1)) : parseFloat(t.replace(/[.,]/g, ''));
  return Math.round(n * 100) * (meno ? -1 : 1);
}
// Riconosce le colonne dai titoli. Restituisce { riga, titoli, col } oppure null
const TITOLI = {
  data: [/^data$/i, /^data (contab|operaz|registr|movim)/i, /^data/i, /^date$/i],
  importo: [/^importo/i, /ammontare/i, /^amount/i, /^valore$/i],
  entrate: [/entrat|accredit|avere/i], uscite: [/uscit|addebit|^dare/i],
  descrizione: [/^operazione$/i, /^nome$/i, /esercente|merchant/i, /causale/i, /^descrizione/i, /^movimento$/i, /dettagl|concetto|name/i],
  dettagli: [/dettagl/i, /^descrizione/i, /^movimento$/i],
  gruppo: [/^categoria/i, /^tipo$/i], stato: [/contabilizz/i, /^stato$/i]
};
function trovaColonne(righe) {
  for (let r = 0; r < Math.min(30, righe.length); r++) {
    const titoli = righe[r].map((x) => String(x ?? '').trim()), trova = (k, no) => { for (const e of TITOLI[k]) { const i = titoli.findIndex((t) => t && t.length < 40 && t !== no && e.test(t)); if (i >= 0) return titoli[i]; } return ''; };
    const col = { data: trova('data'), importo: trova('importo'), entrate: '', uscite: '' };
    if (!col.importo) { col.entrate = trova('entrate'); col.uscite = trova('uscite'); }
    if (!col.data || !(col.importo || (col.entrate && col.uscite))) continue;
    col.descrizione = trova('descrizione');
    col.dettagli = trova('dettagli', col.descrizione); col.gruppo = trova('gruppo', col.descrizione); col.stato = trova('stato');
    return { riga: r, titoli, col };
  }
  return null;
}
const CONTABILE = /^(s[iì]|yes|approvat|contabilizzat|eseguit|complet|booked)/i;
// Trasforma le righe della banca in movimenti da confrontare
function righeBanca(righe, trovate, col, conto) {
  const t = trovate.titoli, cella = (r, nome) => (nome ? r[t.indexOf(nome)] ?? '' : ''), esito = [], attese = [], saltate = { stato: 0, vuote: 0 };
  for (const r of righe.slice(trovate.riga + 1)) {
    const data = leggiData(cella(r, col.data));
    let c = col.importo ? leggiSoldi(cella(r, col.importo)) : (Math.abs(leggiSoldi(cella(r, col.entrate)) || 0) - Math.abs(leggiSoldi(cella(r, col.uscite)) || 0));
    if (!data || !c) { if (r.some((x) => x !== '')) saltate.vuote++; continue; }
    const stato = String(cella(r, col.stato)).replace(/[^\p{L} ]/gu, '').trim();
    if (stato && !CONTABILE.test(stato)) { saltate.stato++; attese.push({ data, centesimi: Math.abs(c), tipo: c > 0 ? 'entrata' : 'spesa' }); continue; }
    const persone = r.some((x) => /👤|a una persona|da una persona/i.test(String(x))), gruppo = String(cella(r, col.gruppo));
    let nome = String(cella(r, col.descrizione)).trim(), det = String(cella(r, col.dettagli)).trim();
    if (det && (!nome || /^(pagamento|operazione|acquisto)\b/i.test(nome))) [nome, det] = [det, nome];
    if (persone) { nome = c > 0 ? 'Ricevuto da una persona' : 'Inviato a una persona'; det = ''; }
    const bonifico = /bonifico/i.test(nome + ' ' + det), perche = bonifico && !/stipend|emolument|salario|pension/i.test(nome) ? motivo(r.join(' ')) : '';
    if (bonifico) det = '';
    const intero = pulisci((nome + ' ' + det).trim()).slice(0, 160); // serve per riconoscere la riga: non si accorcia
    nome = grande(pulisci(nome).replace(/^addebito( diretto| sdd)?( disposto)?( a favore di)?\s+(?=\S)/i, '').replace(/\s+mandato\b.*$/i, '').slice(0, 60)) || 'Movimento della banca';
    if (perche) nome = perche + ', bonifico' + (c > 0 ? ' ricevuto' : '');
    esito.push({ conto, data, centesimi: Math.abs(c), tipo: c > 0 ? 'entrata' : 'spesa', nome, descrizione: intero || nome, gruppo: gruppo.replace(/[^\p{L} ]/gu, '').trim() });
  }
  return { righe: esito, saltate, attese };
}
