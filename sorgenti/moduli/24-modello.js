// MODULO 25: il modello Excel con tutto quello che si può caricare
// Ogni foglio ha: k codice, n nome del foglio, ic icona, d che cosa ci va, col colonne.
// Ogni colonna: chiave, titolo, tipo, serve (1 = obbligatoria), spiegazione, esempio, scelte.
// Tipi: t testo, e euro, d data, m mese, n numero, s sì o no, l scelta da un elenco
const SCELTE = {
  conto: () => [...TIPI, ['credito', 'Carta di credito']],
  gruppo: () => [['bisogni', 'Necessario'], ['desideri', 'Piacere']],
  mov: () => [['spesa', 'Spesa'], ['entrata', 'Entrata'], ['giroconto', 'Spostamento'], ['rimborso', 'Rimborso']],
  ent: () => [['stip', 'Stipendio'], ...Object.entries(VOCI_S), ['sec', 'Seconda entrata'], ['reg', 'Regalo'], ['una', 'Una volta sola']],
  verso: () => [['spesa', 'Uscita'], ['entrata', 'Entrata']],
  freq: () => Object.entries(FREQ).map(([k, n]) => [+k, grande(n)]),
  chi: () => [['io', 'Pago io'], ['banca', 'Paga la banca da sola']],
  genere: () => [['fissa', 'Spesa fissa'], ['abb', 'Abbonamento'], ['assic', 'Assicurazione'], ['tassa', 'Tassa']],
  forma: () => FORME.map((f) => [f[1], f[2]]),
  fine: () => [['pago', 'Pago'], ['restituisco', 'Restituisco']],
  dove: () => [['altro', 'In un altro conto'], ['conto', 'Su un conto dell\'app']],
  lavoro: () => Object.entries(LAVORI).map(([k, x]) => [k, x.n]),
  sett: () => [['prima', 'Arriva il venerdì prima'], ['dopo', 'Arriva il lunedì dopo'], ['no', 'Non cambia']],
  mese: () => [['stipendio', 'Dallo stipendio'], ['calendario', 'Dal giorno 1']],
  busta: () => BUSTE_TIPI.map((x) => [x, x]),
  unita: () => [['g', 'Giorni'], ['o', 'Ore']],
  affitto: () => [['libero', 'Contratto libero, 4+4'], ['conc', 'Contratto concordato, 3+2'], ['giovani', 'Ho 20-30 anni, reddito basso']]
};
const MODELLO = [
  { k: 'conti', n: 'Conti', ic: 'conti', d: 'Banche, carte, contanti e quanto c\'è dentro', col: [
    ['nome', 'Nome', 't', 1, 'Come lo chiami tu. Usa lo stesso nome negli altri fogli', 'Banca'],
    ['tipo', 'Tipo', 'l', 0, 'Che conto è', 'corrente', 'conto'],
    ['saldo', 'Saldo', 'e', 1, 'Quanto c\'è. Con il meno se sei in rosso', 1250],
    ['data', 'Saldo del giorno', 'd', 0, 'Vuota = è il saldo di adesso. Con una data = è il saldo all\'inizio di quel giorno, e i movimenti da lì in poi lo cambiano', ''],
    ['seguito', 'Nel totale', 's', 0, 'Sì se conta nel totale dei tuoi conti. Vuota = sì', true]] },
  { k: 'salv', n: 'Salvadanai', ic: 'risp', d: 'I tuoi obiettivi e quanto hai già messo da parte', col: [
    ['nome', 'Nome', 't', 1, 'Per che cosa metti da parte', 'Vacanze'],
    ['obiettivo', 'Obiettivo', 'e', 1, 'Quanto vuoi raggiungere', 1200],
    ['gia', 'Già messi da parte', 'e', 0, 'Quanto c\'è dentro adesso', 300],
    ['scadenza', 'Entro il', 'd', 1, 'Quando ti servono', '+200'],
    ['mensile', 'Quanto al mese', 'e', 0, 'Vuota = lo calcola l\'app', ''],
    ['dove', 'Dove stanno i soldi', 'l', 0, 'Su un conto che segui nell\'app, oppure altrove. Vuota = in un altro conto', 'altro', 'dove'],
    ['acceso', 'Acceso', 's', 0, 'No = resta scritto ma non pesa sul mese. Vuota = sì', true]] },
  { k: 'cat', n: 'Categorie', ic: 'etic', d: 'Le categorie delle spese e quanto vuoi spendere al massimo', col: [
    ['nome', 'Nome', 't', 1, 'Usa lo stesso nome negli altri fogli', 'Animali'],
    ['limite', 'Limite al mese', 'e', 0, 'Quanto vuoi spendere al massimo', 60],
    ['gruppo', 'Necessario o piacere', 'l', 0, 'Vuota = piacere', 'bisogni', 'gruppo'],
    ['ogni', 'Spesa di ogni giorno', 's', 0, 'Sì per spesa, bar, benzina. No per affitto e bollette. Vuota = sì', true],
    ['essenziale', 'Essenziale', 's', 0, 'Sì = quello che avanza resta qui per i mesi più cari. Vuota = no', false],
    ['cosa', 'Che cosa ci va', 't', 0, 'Una nota per te', 'Crocchette, veterinario'],
    ['attiva', 'In uso', 's', 0, 'Vuota = sì', true]] },
  { k: 'mov', n: 'Movimenti', ic: 'mov', d: 'Spese, entrate, spostamenti e rimborsi', col: [
    ['data', 'Data', 'd', 1, 'Oggi o prima. Le spese future vanno in Spese fisse', '-3'],
    ['tipo', 'Tipo', 'l', 0, 'Vuota = spesa se l\'importo ha il meno, entrata se non ce l\'ha', 'spesa', 'mov'],
    ['importo', 'Importo', 'e', 1, 'Solo il numero', 45.2],
    ['nome', 'Descrizione', 't', 0, 'Il negozio o il motivo. Per un rimborso, il nome della spesa rimborsata', 'Supermercato'],
    ['cat', 'Categoria', 't', 0, 'Solo per le spese. Vuota = la propone l\'app', 'Cibo'],
    ['conto', 'Conto', 't', 0, 'Da dove escono o dove entrano i soldi. Vuota = il tuo unico conto', 'Banca'],
    ['verso', 'Verso', 't', 0, 'Solo per uno spostamento: il conto o il salvadanaio dove vanno i soldi', ''],
    ['ent', 'Che entrata è', 'l', 0, 'Solo per le entrate', '', 'ent'],
    ['mese', 'Stipendio di', 'm', 0, 'Solo per lo stipendio: il mese lavorato. Vuota = lo ricava l\'app', ''],
    ['dentro', 'Dentro lo stipendio c\'è anche', 't', 0, 'Per esempio: Rimborso 730 400,00; Arretrati 80,00', ''],
    ['parte', 'La tua parte', 'e', 0, 'Se la spesa è divisa con altri', ''],
    ['salv', 'Pagata con', 't', 0, 'Il salvadanaio da cui prendi i soldi. Vuota = i soldi del mese', ''],
    ['una', 'Una volta sola', 's', 0, 'Sì per una spesa grossa e rara. Vuota = no', ''],
    ['dich', 'Va nel 730', 's', 0, 'Solo per una seconda entrata', ''],
    ['nota', 'Nota', 't', 0, 'Quello che vuoi', '']] },
  { k: 'fisse', n: 'Spese fisse', ic: 'casa', d: 'Affitto, bollette, abbonamenti e tutto quello che si ripete', col: [
    ['nome', 'Nome', 't', 1, 'Meglio il nome che scrive la banca', 'Affitto'],
    ['importo', 'Importo', 'e', 1, 'Ogni volta, non al mese', 450],
    ['ogni', 'Ogni quanto', 'l', 0, 'Vuota = ogni mese', 1, 'freq'],
    ['prossima', 'Prossima data', 'd', 1, 'Quando la paghi la prossima volta', '+5'],
    ['tipo', 'Uscita o entrata', 'l', 0, 'Vuota = uscita', 'spesa', 'verso'],
    ['varia', 'Importo che cambia', 's', 0, 'Sì per luce e gas. Vuota = no', false],
    ['conto', 'Conto', 't', 0, 'Vuota = il tuo unico conto', 'Banca'],
    ['cat', 'Categoria', 't', 0, 'Vuota = la propone l\'app', 'Casa'],
    ['genere', 'Che cosa è', 'l', 0, 'Vuota = spesa fissa', 'fissa', 'genere'],
    ['chi', 'Chi paga', 'l', 0, 'Vuota = paghi tu a mano', 'io', 'chi'],
    ['fine', 'Finisce il', 'd', 0, 'Solo se ha una fine', '']] },
  { k: 'rate', n: 'Rate e prestiti', ic: 'rata', d: 'Auto, mutuo, telefono, prestiti', col: [
    ['nome', 'Nome', 't', 1, 'Come lo chiami tu', 'Auto'],
    ['forma', 'Che cosa è', 'l', 0, 'Vuota = prestito personale', 'classico', 'forma'],
    ['importo', 'Rata', 'e', 0, 'Quanto paghi ogni mese. Serve se non usi il foglio Rate una per una', 200],
    ['prima', 'Prima rata il', 'd', 0, 'Anche se è passata. Per una carta revolving: la prossima rata', '-150'],
    ['quante', 'Quante rate', 'n', 0, 'In tutto, comprese quelle pagate', 48],
    ['pagate', 'Rate già pagate', 'n', 0, 'Vuota = quelle con la data passata', 5],
    ['anticipo', 'Anticipo', 'e', 0, 'Quanto hai dato all\'inizio', ''],
    ['finale', 'Rata finale', 'e', 0, 'La cifra alta dopo l\'ultima rata, se c\'è', ''],
    ['fine', 'Alla fine', 'l', 0, 'Paghi la rata finale o restituisci. Vuota = pago', '', 'fine'],
    ['salv', 'Salvadanaio per la rata finale', 't', 0, 'Se lo hai già. Vuota = lo crea l\'app', ''],
    ['gia', 'Già da parte per la rata finale', 'e', 0, 'Solo se il salvadanaio lo crea l\'app', ''],
    ['varia', 'Rata che cambia', 's', 0, 'Sì per un mutuo variabile. Vuota = no', false],
    ['debito', 'Debito di oggi', 'e', 0, 'Solo per una carta revolving', ''],
    ['conto', 'Conto', 't', 0, 'Vuota = il tuo unico conto', 'Banca'],
    ['cat', 'Categoria', 't', 0, 'Vuota = la sceglie l\'app', 'Auto e trasporti']] },
  { k: 'piano', n: 'Rate una per una', ic: 'data', d: 'Solo se le rate hanno date o importi diversi', col: [
    ['nome', 'Rata o prestito', 't', 1, 'Lo stesso nome del foglio Rate e prestiti', 'Auto'],
    ['data', 'Data', 'd', 1, 'Quando scade', '+20'],
    ['importo', 'Importo', 'e', 1, 'Quanto paghi quel mese', 200],
    ['pagata', 'Pagata', 's', 0, 'Vuota = sì se la data è passata', false],
    ['finale', 'È la rata finale', 's', 0, 'Sì solo per la cifra alta alla fine', false]] },
  { k: 'date', n: 'Date da ricordare', ic: 'data', d: 'Bollo, revisione, fine di un\'offerta', col: [
    ['nome', 'Nome', 't', 1, 'Che cosa ricordare', 'Bollo auto'],
    ['data', 'Data', 'd', 1, 'Quando', '+60'],
    ['preavviso', 'Avvisami, giorni prima', 'n', 0, 'Vuota = 30', 30]] },
  { k: 'lavoro', n: 'Lavoro e mese', ic: 'azienda', d: 'Che lavoro fai e quando parte il tuo mese. Una riga sola', una: true, col: [
    ['chi', 'Il tuo lavoro', 'l', 0, 'Cambia i calcoli della busta paga', 'priv', 'lavoro'],
    ['mens', 'Mensilità', 'n', 0, '12, 13 o 14', 13],
    ['dal', 'Assunto dal', 'd', 0, 'Solo se hai iniziato quest\'anno', ''],
    ['al', 'Fino al', 'd', 0, 'Solo se il contratto finisce quest\'anno', ''],
    ['fam', 'Detrazione per familiari', 'e', 0, 'La cifra di un anno, se ce l\'hai', ''],
    ['feste', 'Feste di domenica pagate', 's', 0, 'Vuota = come di solito per il tuo lavoro', ''],
    ['aumento', 'Lordo dopo un aumento', 'e', 0, 'Se sai già quanto prenderai', ''],
    ['aumentoM', 'Aumento da', 'm', 0, 'Il primo mese con il lordo nuovo', ''],
    ['tfr0', 'TFR prima della prima busta', 'e', 0, 'Quanto avevi già maturato', ''],
    ['ore', 'Ore di una giornata', 'n', 0, 'Vuota = 8', 8],
    ['entrate', 'Entrate di un mese normale', 'e', 0, 'Serve per proporti i limiti', 1500],
    ['parte', 'Quando parte il mese', 'l', 0, 'Vuota = resta com\'è', 'stipendio', 'mese'],
    ['giorno', 'Giorno dello stipendio', 'n', 0, 'Da 1 a 31', 27],
    ['sett', 'Se cade nel fine settimana', 'l', 0, 'Vuota = resta com\'è', 'prima', 'sett']] },
  { k: 'buste', n: 'Buste paga', ic: 'file', d: 'Una riga per ogni cedolino, dal più vecchio', col: [
    ['mese', 'Mese', 'm', 1, 'Il mese del cedolino', '-1m'],
    ['tipo', 'Tipo', 'l', 0, 'Vuota = mensile', 'Mensile', 'busta'],
    ['acc', 'Arrivata il', 'd', 0, 'Vuota = la data di sempre', ''],
    ['netto', 'Netto', 'e', 1, 'Quello che arriva sul conto', 1500],
    ['lordo', 'Lordo', 'e', 1, 'Totale competenze. Con NoiPA: fisse più accessorie', 2000],
    ['contr', 'Contributi', 'e', 0, 'INPS a tuo carico', 183.8],
    ['irpef', 'IRPEF', 'e', 0, 'IRPEF netta, dopo le detrazioni', 260],
    ['addiz', 'Regione e Comune', 'e', 0, 'Le addizionali di quel mese', 40],
    ['impo', 'Imponibile fiscale', 'e', 0, 'Vuota = lordo meno contributi', ''],
    ['acces', 'Competenze accessorie', 'e', 0, 'Solo NoiPA: la parte del lordo che non è fissa', ''],
    ['stra', 'Straordinari e turni', 'e', 0, 'Già dentro il lordo: dice che valgono solo quel mese', ''],
    ['pre', 'Premio', 'e', 0, 'Già dentro il lordo', ''],
    ['arr', 'Arretrati', 'e', 0, 'Già dentro il lordo', ''],
    ['fest', 'Feste di domenica pagate', 'n', 0, 'Quanti giorni', ''],
    ['ass', 'Assenza non pagata', 'n', 0, 'Quanti giorni', ''],
    ['rid', 'Soldi a tassa ridotta', 'e', 0, 'Già dentro il lordo', ''],
    ['al', 'Tassa ridotta', 'n', 0, '1, 5 o 15. Vuota = 15', ''],
    ['s7', 'Rimborso del 730', 'e', 0, 'Se è arrivato in questa busta', ''],
    ['cong', 'Tasse a fine anno', 'e', 0, 'Se in questa busta c\'è il conguaglio: con il meno se te l\'hanno tolto', ''],
    ['ese', 'Rimborsi senza tasse', 'e', 0, 'Trasferte, spese anticipate', ''],
    ['bon', 'Bonus in busta', 'e', 0, 'Trattamento integrativo o bonus del mese', ''],
    ['tfrM', 'TFR del mese', 'e', 0, 'La quota maturata', ''],
    ['tfr', 'TFR totale', 'e', 0, 'Il totale maturato, se c\'è scritto', ''],
    ['ferie', 'Ferie che restano', 'n', 0, 'Solo nell\'ultima busta', ''],
    ['ferieU', 'Ferie in', 'l', 0, 'Vuota = giorni', '', 'unita'],
    ['perm', 'Permessi che restano', 'n', 0, 'Solo nell\'ultima busta', ''],
    ['permU', 'Permessi in', 'l', 0, 'Vuota = ore', '', 'unita'],
    ['impoA', 'Imponibile da gennaio', 'e', 0, 'Solo se non hai le buste di prima', ''],
    ['irpefA', 'IRPEF da gennaio', 'e', 0, 'Solo se non hai le buste di prima', ''],
    ['bonA', 'Bonus da gennaio', 'e', 0, 'Solo se non hai le buste di prima', '']] },
  { k: 's730', n: 'Spese 730', ic: 'file', d: 'Una riga per ogni anno', col: [
    ['anno', 'Anno', 'n', 1, 'L\'anno in cui hai pagato, non quello della dichiarazione', '0a'],
    ['mediche', 'Spese mediche', 'e', 0, 'Tutte insieme', 400],
    ['rimb', 'Di cui rimborsate', 'e', 0, 'Da un\'assicurazione o da un fondo', ''],
    ['casa', 'Lavori in casa', 'e', 0, 'Quanto hai speso in tutto', ''],
    ['casaP', 'Percentuale dei lavori', 'n', 0, '50 o 36. Vuota = 50', ''],
    ['mutuo', 'Interessi del mutuo', 'e', 0, 'Solo gli interessi', ''],
    ['affitto', 'Affitto', 'l', 0, 'Solo se il contratto è registrato', '', 'affitto'],
    ['scuola', 'Scuola e università', 'e', 0, '', ''],
    ['pens', 'Fondo pensione', 'e', 0, 'Quanto hai versato tu', ''],
    ['altre', 'Altre spese al 19%', 'e', 0, '', ''],
    ['detrazioni', 'Altre detrazioni', 'e', 0, 'La cifra già calcolata', ''],
    ['deduzioni', 'Altre deduzioni', 'e', 0, '', ''],
    ['altri', 'Altri redditi', 'e', 0, 'Un secondo lavoro, per esempio', ''],
    ['altriT', 'IRPEF già tolta sugli altri redditi', 'e', 0, '', '']] },
  { k: 'parole', n: 'Parole', ic: 'cerca', d: 'Quale parola va in quale categoria', col: [
    ['parola', 'Se il nome contiene', 't', 1, 'Almeno 3 lettere', 'edicola'],
    ['cat', 'Categoria', 't', 1, 'La categoria da mettere', 'Cibo']] },
  { k: 'mesi', n: 'Inizio dei mesi', ic: 'mese', d: 'Solo se non carichi gli stipendi: quando è partito ogni mese', col: [
    ['dal', 'Il mese è iniziato il', 'd', 1, 'Di solito il giorno dello stipendio', '']] }
];
const foglioM = (k) => MODELLO.find((f) => f.k === k);
// Testo da confrontare: minuscole, senza accenti e simboli
const piano_ = (t) => semplice(String(t ?? '')).replace(/[^a-z0-9]+/g, ' ').trim();
const scelteDi = (c) => (c[6] ? SCELTE[c[6]]() : []);

// ---------- scrive un file Excel, senza librerie ----------
const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (b) => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function faiZip(file) { // [nome, testo]
  const pezzi = [], indice = []; let dove = 0;
  const testa = (firma, n) => { const v = new DataView(new ArrayBuffer(n)); v.setUint32(0, firma, true); return v; };
  for (const [nome, testo] of file) {
    const n = utf8(nome), b = utf8(testo), c = crc32(b), l = testa(0x04034b50, 30), i = testa(0x02014b50, 46);
    l.setUint16(4, 20, true); l.setUint16(6, 0x800, true); l.setUint16(12, 0x21, true); l.setUint32(14, c, true); l.setUint32(18, b.length, true); l.setUint32(22, b.length, true); l.setUint16(26, n.length, true);
    i.setUint16(4, 20, true); i.setUint16(6, 20, true); i.setUint16(8, 0x800, true); i.setUint16(14, 0x21, true); i.setUint32(16, c, true); i.setUint32(20, b.length, true); i.setUint32(24, b.length, true); i.setUint16(28, n.length, true); i.setUint32(42, dove, true);
    pezzi.push(new Uint8Array(l.buffer), n, b); indice.push(new Uint8Array(i.buffer), n); dove += 30 + n.length + b.length;
  }
  const f = testa(0x06054b50, 22), peso = indice.reduce((t, x) => t + x.length, 0);
  f.setUint16(8, file.length, true); f.setUint16(10, file.length, true); f.setUint32(12, peso, true); f.setUint32(16, dove, true);
  const tutto = [...pezzi, ...indice, new Uint8Array(f.buffer)], esito = new Uint8Array(tutto.reduce((t, x) => t + x.length, 0)); let p = 0;
  for (const x of tutto) { esito.set(x, p); p += x.length; }
  return esito;
}
const xmlT = (t) => String(t).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const colonna = (n) => { let t = ''; for (n++; n > 0; n = Math.floor((n - 1) / 26)) t = String.fromCharCode(65 + (n - 1) % 26) + t; return t; };
const serie = (d) => Math.round((Date.parse(d + 'T00:00:00Z') + 25569 * GIORNO) / GIORNO);
// Stili: 0 testo, 1 titolo, 2 titolo obbligatorio, 3 esempio, 4 data, 5 euro, 6 mese, 7 esempio data, 8 esempio euro, 9 esempio mese, 10 grande, 11 forte, 12 a capo
const STILI = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="3"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/><numFmt numFmtId="165" formatCode="#,##0.00"/><numFmt numFmtId="166" formatCode="mm/yyyy"/></numFmts><fonts count="6"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Arial"/></font><font><i/><sz val="11"/><color rgb="FF6B7280"/><name val="Arial"/></font><font><b/><sz val="16"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><color rgb="FF14213D"/><name val="Arial"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE2EBF6"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1F4FBF"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="13">'
  + [[0, 0, 0], [0, 5, 2, 1], [0, 1, 3, 1], [0, 2, 0], [164, 0, 0], [165, 0, 0], [166, 0, 0], [164, 2, 0], [165, 2, 0], [166, 2, 0], [0, 3, 0], [0, 4, 0], [0, 0, 0, 1]].map(([f, c, r, w]) => '<xf numFmtId="' + f + '" fontId="' + c + '" fillId="' + r + '" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1"' + (w ? ' applyAlignment="1"><alignment vertical="' + (c ? 'center' : 'top') + '" wrapText="1"/></xf>' : '/>')).join('') + '</cellXfs><cellStyles count="1"><cellStyle name="Normale" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
// fogli: [{ nome, larghe: [n], stili: [stile delle colonne], righe: [[{ v, s }]], blocca, menu: [[colonna, formula, libero]] }]
function faiXlsx(fogli) {
  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', S = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P = 'http://schemas.openxmlformats.org/package/2006/relationships';
  const cella = (x, r, c) => (x == null || x.v === '' || x.v == null ? '' : typeof x.v === 'number' ? '<c r="' + colonna(c) + r + '" s="' + (x.s || 0) + '"><v>' + x.v + '</v></c>' : '<c r="' + colonna(c) + r + '" s="' + (x.s || 0) + '" t="inlineStr"><is><t xml:space="preserve">' + xmlT(x.v) + '</t></is></c>');
  const foglio = (f) => X + '<worksheet xmlns="' + S + '"><sheetViews><sheetView workbookViewId="0"' + (f.griglia === false ? ' showGridLines="0"' : '') + '>' + (f.blocca ? '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>' : '') + '</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>' + f.larghe.map((w, n) => '<col min="' + (n + 1) + '" max="' + (n + 1) + '" width="' + w + '" customWidth="1"' + (f.stili && f.stili[n] ? ' style="' + f.stili[n] + '"' : '') + '/>').join('') + '</cols><sheetData>'
    + f.righe.map((l, n) => '<row r="' + (n + 1) + '"' + (n === 0 && f.blocca ? ' ht="32" customHeight="1"' : '') + '>' + l.map((x, c) => cella(x, n + 1, c)).join('') + '</row>').join('') + '</sheetData>'
    + (f.menu && f.menu.length ? '<dataValidations count="' + f.menu.length + '">' + f.menu.map(([c, formula, libero]) => '<dataValidation type="list" allowBlank="1" showErrorMessage="' + (libero ? 0 : 1) + '" errorTitle="Scegli dal menu" error="Usa una delle scelte del menu." sqref="' + colonna(c) + '2:' + colonna(c) + '3000"><formula1>' + xmlT(formula) + '</formula1></dataValidation>').join('') + '</dataValidations>' : '') + '</worksheet>';
  return faiZip([
    ['[Content_Types].xml', X + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + fogli.map((_, n) => '<Override PartName="/xl/worksheets/sheet' + (n + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('') + '</Types>'],
    ['_rels/.rels', X + '<Relationships xmlns="' + P + '"><Relationship Id="rId1" Type="' + R + '/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml', X + '<workbook xmlns="' + S + '" xmlns:r="' + R + '"><sheets>' + fogli.map((f, n) => '<sheet name="' + xmlT(f.nome) + '" sheetId="' + (n + 1) + '" r:id="rId' + (n + 1) + '"/>').join('') + '</sheets></workbook>'],
    ['xl/_rels/workbook.xml.rels', X + '<Relationships xmlns="' + P + '">' + fogli.map((_, n) => '<Relationship Id="rId' + (n + 1) + '" Type="' + R + '/worksheet" Target="worksheets/sheet' + (n + 1) + '.xml"/>').join('') + '<Relationship Id="rId' + (fogli.length + 1) + '" Type="' + R + '/styles" Target="styles.xml"/></Relationships>'],
    ['xl/styles.xml', STILI],
    ...fogli.map((f, n) => ['xl/worksheets/sheet' + (n + 1) + '.xml', foglio(f)])
  ]);
}

// ---------- il modello ----------
const REGOLE_M = ['Compila solo i fogli che ti servono. Gli altri lasciali vuoti.', 'Non cambiare i nomi dei fogli e i titoli delle colonne.', 'Le colonne con il titolo blu scuro e l\'asterisco servono sempre. Le altre sono facoltative.', 'Date: 15/01/2027. Mesi: 01/2027. Importi: solo il numero, con la virgola.', 'Dove c\'è un menu, scegli una voce. Sono tutte nel foglio Elenchi.', 'Usa sempre lo stesso nome per un conto, una categoria, un salvadanaio.', 'La riga in grigio con scritto ESEMPIO non viene caricata: puoi lasciarla.', 'Le righe già scritte sono i conti, i salvadanai e le categorie che hai nell\'app. Puoi completarle, ma non cambiare i nomi.', 'Una casella vuota non cancella niente: nell\'app resta quello che c\'è.', 'Non scrivere IBAN, numeri di carta, codice fiscale o password.', 'Quando carichi il file, l\'app ti mostra che cosa cambia prima di salvare. Quello che c\'è già non si ripete.'];
// valore dell'app -> cella. es = stile dell'esempio
function cellaM(c, v, es) {
  if (v === '' || v == null) return null;
  const s = es ? { d: 7, e: 8, m: 9 }[c[2]] || 3 : { d: 4, e: 5, m: 6 }[c[2]] || 0;
  if (c[2] === 'l') { const x = scelteDi(c).find((y) => y[0] === v); return x ? { v: x[1], s } : null; }
  if (c[2] === 's') return { v: v ? 'Sì' : 'No', s };
  if (c[2] === 'e') return { v: v / 100, s };
  if (c[2] === 'd') return { v: serie(v), s };
  if (c[2] === 'm') return { v: serie(v + '-01'), s };
  return { v, s };
}
function esempioM(c) { // gli esempi con il più o il meno sono giorni da oggi, così le date hanno sempre senso
  const v = c[5];
  if (v === '' || v == null) return '';
  if (c[2] === 'd') return aggiungi(oggi(), +v);
  if (c[2] === 'm') return avanza(oggi().slice(0, 7) + '-01', parseInt(v, 10)).slice(0, 7);
  if (v === '0a') return +oggi().slice(0, 4);
  return c[2] === 'e' ? Math.round(v * 100) : v;
}
function faiModello(pieno) {
  const elenchi = [...new Set(MODELLO.flatMap((f) => f.col.map((c) => c[6]).filter(Boolean)))], TIT = { conto: 'Tipo di conto', gruppo: 'Necessario o piacere', mov: 'Tipo di movimento', ent: 'Che entrata è', verso: 'Uscita o entrata', freq: 'Ogni quanto', chi: 'Chi paga', genere: 'Spesa fissa: che cosa è', forma: 'Rata o prestito: che cosa è', fine: 'Alla fine', dove: 'Dove stanno i soldi', lavoro: 'Il tuo lavoro', sett: 'Fine settimana', mese: 'Quando parte il mese', busta: 'Tipo di busta', unita: 'Giorni o ore', affitto: 'Affitto' };
  const area = (k) => { const c = colonna(elenchi.indexOf(k)); return 'Elenchi!$' + c + '$2:$' + c + '$' + (SCELTE[k]().length + 1); }, // nel modello vuoto ci sono già i nomi di conti, salvadanai e categorie: così i menu li propongono
    solo = { conti: ['nome', 'tipo', 'seguito'], salv: ['nome'], cat: ['nome', 'gruppo', 'ogni', 'essenziale', 'attiva'] }, datiDi = (k) => (pieno ? righeM(k) : solo[k] ? righeM(k).map((v) => Object.fromEntries(solo[k].map((c) => [c, v[c]]))) : []),
    nomi = Object.fromEntries([['conto', 'conti'], ['cat', 'cat'], ['salv', 'salv']].map(([c, k]) => [c, foglioM(k).n + '!$A$' + (pieno && datiDi(k).length ? 2 : 3) + ':$A$300']));
  const larga = (c) => Math.max(12, Math.min(34, Math.max(c[1].length + 4, c[2] === 't' ? 20 : 0, ...scelteDi(c).map((x) => x[1].length + 3))));
  const fogli = MODELLO.map((f) => {
    const dati = datiDi(f.k);
    const esempio = pieno && dati.length ? [] : [[...f.col.map((c) => cellaM(c, esempioM(c), true)), { v: 'ESEMPIO: questa riga non viene caricata', s: 3 }]];
    return { nome: f.n, blocca: true, larghe: [...f.col.map(larga), 42], stili: f.col.map((c) => ({ d: 4, e: 5, m: 6 }[c[2]] || 0)),
      righe: [[...f.col.map((c) => ({ v: c[1] + (c[3] ? ' *' : ''), s: c[3] ? 2 : 1 })), ...(esempio.length ? [{ v: 'Esempio', s: 1 }] : [])], ...esempio, ...dati.map((v) => f.col.map((c) => cellaM(c, v[c[0]])))],
      menu: f.col.flatMap((c, n) => (c[6] ? [[n, area(c[6])]] : c[2] === 's' ? [[n, '"Sì,No"']] : c[0] === 'conto' ? [[n, nomi.conto, true]] : c[0] === 'cat' ? [[n, nomi.cat, true]] : c[0] === 'salv' ? [[n, nomi.salv, true]] : [])) };
  });
  const leggimi = { nome: 'Leggimi', griglia: false, larghe: [24, 34, 14, 78], righe: [[{ v: 'Le mie spese: ' + (pieno ? 'i tuoi dati' : 'modello da compilare'), s: 10 }], [], ...REGOLE_M.map((t, n) => [{ v: n + 1 + '. ' + t, s: 0 }]), [], [{ v: 'Foglio', s: 1 }, { v: 'Colonna', s: 1 }, { v: 'Serve', s: 1 }, { v: 'Che cosa scrivere', s: 1 }],
    ...MODELLO.flatMap((f) => [[{ v: f.n, s: 11 }, { v: f.d, s: 11 }], ...f.col.map((c) => [null, { v: c[1] }, { v: c[3] ? 'Sempre' : 'Facoltativa' }, { v: c[4] || 'Se ce l\'hai', s: 12 }])])] };
  const alto = Math.max(...elenchi.map((k) => SCELTE[k]().length)), ele = { nome: 'Elenchi', blocca: true, larghe: elenchi.map((k) => Math.max(18, ...SCELTE[k]().map((x) => x[1].length + 3))), righe: [elenchi.map((k) => ({ v: TIT[k] || k, s: 1 })), ...Array.from({ length: alto }, (_, r) => elenchi.map((k) => { const x = SCELTE[k]()[r]; return x ? { v: x[1] } : null; }))] };
  return faiXlsx([leggimi, ...fogli, ele]);
}
// Che cosa chiedere a Claude, o a un altro assistente, per farsi compilare il modello
const richiestaM = () => 'Compila il file Excel che ti allego, "Modello-Le-mie-spese.xlsx", con i dati che trovi nei miei documenti: schermate, PDF, fogli di calcolo o appunti.\n\nRegole:\n1. Leggi prima il foglio Leggimi: spiega ogni colonna.\n2. Non cambiare i nomi dei fogli e i titoli delle colonne.\n3. Scrivi una riga per ogni cosa, sotto la riga di esempio.\n4. Date come 15/01/2027, mesi come 01/2027, importi solo con il numero.\n5. Dove una colonna ha un menu, usa una delle voci del foglio Elenchi, scritta uguale.\n6. Usa sempre lo stesso nome per lo stesso conto, categoria o salvadanaio.\n7. Se un dato non c\'è, lascia la casella vuota. Non inventare e non stimare.\n8. Non scrivere nomi di persone, codice fiscale, IBAN o numeri di carta.\n9. Alla fine controlla i totali, ridammi il file .xlsx e dimmi che cosa non hai trovato o non era chiaro.\n\nI miei documenti sono qui sotto o allegati.';
