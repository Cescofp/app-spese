function vistaInvesti() {
  const q = U.inv, set_ = (o) => set({ inv: { ...q, ...o } }), e = (x) => Math.max(0, leggiImporto(x)), pz = (x) => Math.max(0, leggiPercento(x));
  const p = { cap: e(q.cap), ver: e(q.ver), freq: q.freq, aum: leggiPercento(q.aum), anni: Math.min(50, Math.max(1, Math.round(pz(q.anni)) || 1)), fix: e(q.fix), pct: pz(q.pct), can: e(q.can), bol: pz(q.bol), inf: leggiPercento(q.inf), neg: Math.round(pz(q.neg)), per: Math.max(-99, leggiPercento(q.per)), str: q.str.map((x) => ({ w: pz(x.w), r: Math.max(-99, leggiPercento(x.r)), d: pz(x.d), t: pz(x.t), x: Math.min(100, pz(x.x)), p: x.p })) };
  const R = simula(p), Z = simula(p, true), E = euro, P1 = (n) => (n < 0 ? '−' : '') + Math.abs(n).toFixed(2).replace('.', ',') + '%';
  const camp = (l, k, u, ph) => ({ l, u, v: q[k], ph: ph || '0', set: (ev) => set_({ [k]: ev.target.value }) }), mod = (i, o) => set_({ str: q.str.map((x, j) => (j === i ? { ...x, ...o } : x)) });
  const pesi = p.str.reduce((t, x) => t + x.w, 0), perso = Z.netto - R.netto, costi = R.c.banca + R.c.prod + R.c.bollo + R.c.tasse, max = Math.max(1, ...R.anni.map((a) => Math.max(a[1], a[2])));
  const via = (k) => R.anni.map((a, i) => (i ? 'L' : 'M') + (i / Math.max(1, R.anni.length - 1) * 314).toFixed(1) + ' ' + (140 - Math.max(0, a[k]) / max * 120).toFixed(1)).join('');
  const frase = E(p.ver) + ' € ' + { 1: 'al mese', 3: 'ogni 3 mesi', 12: 'all\'anno' }[p.freq] + ' per ' + p.anni + ' anni' + (p.cap ? ', più ' + E(p.cap) + ' € subito' : '');
  const sint = [['Versato', E(R.vers) + ' €'], ['Guadagno netto', (R.netto >= R.vers ? '+ ' : '− ') + E(Math.abs(R.netto - R.vers)) + ' €'], ['Rendimento netto medio annuo', P1(R.tir)], ['Valore in euro di oggi', E(R.netto / Math.pow(1 + p.inf / 100, p.anni)) + ' €']];
  if (R.cassa > 0) sint.push(['Di cui dividendi incassati', E(R.cassa) + ' €']);
  const sal = vivi(D.simulazioni);
  return {
    anni: p.anni, netto: E(R.netto), frase, sintesi: sint.map((x) => ({ n: x[0], v: x[1] })), g: { v: via(1), n: via(2), max: Math.round(max).toString().replace(/\B(?=(\d{3})+$)/g, '.') }, tab: U.invTab, tabNome: U.invTab ? 'Nascondi gli anni' : 'Mostra anno per anno', apriTab: () => set({ invTab: !U.invTab }), righe: R.anni.slice(1).map((a) => ({ a: a[0], v: E(a[1]), n: E(a[2]) })),
    costi: [['Costi della banca', R.c.banca], ['Costi dei prodotti', R.c.prod], ['Imposta di bollo', R.c.bollo], ['Tasse su dividendi e guadagni', R.c.tasse], ['Rendimento perso su questi importi', perso - costi]].map((x) => ({ n: x[0], v: E(x[1]) })), perso: E(perso),
    c1: [camp('Capitale iniziale', 'cap', '€'), camp('Versamento', 'ver', '€'), camp('Durata', 'anni', 'anni'), camp('Aumento del versamento ogni anno', 'aum', '%')], freq: [[1, 'Ogni mese'], [3, 'Ogni 3 mesi'], [12, 'Ogni anno']].map((x) => ({ n: x[1], ...chip(q.freq === x[0]), pick: () => set_({ freq: x[0] }) })),
    str: q.str.map((x, i) => { const c = (l, k, u) => ({ l, u, v: x[k], ph: '0', set: (ev) => mod(i, { [k]: ev.target.value }) }); return { nome: x.n, setN: (ev) => mod(i, { n: ev.target.value }), via: () => set_({ str: q.str.filter((y, j) => j !== i) }), campi: [c('Peso', 'w', '%'), c('Rendimento medio annuo', 'r', '%'), c('Di cui dividendi', 'd', '%'), c('Costo annuo del prodotto (TER)', 't', '%'), c('Tassa sui guadagni', 'x', '%')], div: [['acc', 'Li reinveste il fondo'], ['rei', 'Li reinvesto io'], ['cash', 'Li incasso']].map((y) => ({ n: y[1], ...chip(x.p === y[0]), pick: () => mod(i, { p: y[0] }) })), spiega: { acc: 'Fondo ad accumulazione: paghi la tassa solo alla vendita.', rei: 'Ogni dividendo paga la tassa, poi il netto torna investito.', cash: 'Ogni dividendo paga la tassa, poi il netto resta sul conto.' }[x.p] }; }),
    pesiNo: q.str.length > 0 && Math.abs(pesi - 100) > 0.01, pesi: numeroCorto(pesi), piu: () => set_({ str: [...q.str, { n: '', w: '', r: '', d: '', t: '', x: '26', p: 'acc' }] }),
    c3: [camp('Commissione fissa', 'fix', '€'), camp('Commissione in percentuale', 'pct', '%'), camp('Canone annuo', 'can', '€'), camp('Imposta di bollo annua', 'bol', '%')], c4: [camp('Inflazione media', 'inf', '%'), camp('Anno difficile', 'neg', 'n°', 'nessuno'), camp('Rendimento in quell\'anno', 'per', '%')],
    nome: U.invNome, setNome: (ev) => set({ invNome: ev.target.value }), salva: () => cambia({ simulazioni: metti('simulazioni', { id: nuovoId('i'), nome: U.invNome.trim() || 'Simulazione ' + (sal.length + 1), netto: E(R.netto), frase: frase + ' · ' + P1(R.tir) + ' netto all\'anno', valori: q }) }, { invNome: '', toast: 'Simulazione salvata' }),
    sal: sal.map((x) => ({ $id: x.id, n: x.nome, netto: x.netto, d: x.frase, apri: () => set({ inv: x.valori, toast: 'Simulazione riaperta', prima: null }), via: () => cambia({ simulazioni: togli('simulazioni', x.id) }, { toast: 'Simulazione eliminata' }) })), nienteSal: !sal.length, azzera: () => set_({ cap: '', ver: '', aum: '', anni: '', fix: '', pct: '', can: '', bol: '', inf: '', neg: '', per: '', str: [{ n: '', w: '100', r: '', d: '', t: '', x: '', p: 'acc' }] })
  };
}

// Stato del collegamento, mostrato in alto e nella schermata GitHub
const ERRORI = {
  internet: 'Internet assente. Le modifiche partono appena torna.', chiave: 'La chiave non è valida: è scaduta o copiata a metà. Creane una nuova con il punto 2.',
  cartella: 'Cartella non trovata. Creala con il punto 1. Se c\'è già, nella chiave scegli "Only select repositories" e poi quella cartella.', pubblica: 'La cartella è pubblica: chiunque vedrebbe le tue spese. Rendila privata. L\'app non salva niente finché resta pubblica.',
  scrivere: 'Manca il permesso di scrivere. Nella chiave, Contents deve essere "Read and write".', vecchia: 'Questa app è più vecchia dei tuoi dati. Apri Strumenti, poi "Aggiorna l\'app".', limite: 'GitHub ha rifiutato la richiesta, forse per troppe chiamate. Riprovo tra poco.',
  occupato: 'Un altro dispositivo sta salvando. Riprovo tra poco.', rovinato: 'Il file dati.json su GitHub non si legge. Non lo sovrascrivo: apri la storia del file su GitHub e ripristina la versione prima.', altro: 'GitHub non ha risposto come previsto. Riprovo tra poco.'
};
const oraDi = (iso) => { const d = new Date(iso), g = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); return (g === oggi() ? 'oggi' : g === aggiungi(oggi(), -1) ? 'ieri' : 'il ' + giornoMese(g)) + ' alle ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
function vistaStato(OK, NO, ATT) {
  const st = !G ? 'no' : S.stato, attivo = st === 'attivo', attesa = !!G && (st === 'attesa' || S.occupato) && !attivo;
  const nome = attivo ? 'Attivo' : attesa ? 'In attesa' : 'Non attivo', P = S.prove || {}, sc = G && G.scadenza ? giorni(oggi(), G.scadenza) : null;
  return {
    stato: nome, breve: ['conticat', 'busta', 'copia', 'finanz', 'finnuovo', 'fin', 'f24nuovo', 'imposta'].includes(U.screen) ? nome : attivo ? 'GitHub attivo' : attesa ? 'GitHub in attesa' : 'GitHub non attivo', icona: attivo ? OK : attesa ? ATT : NO, bg: attivo ? 'var(--ink)' : 'var(--bg)', fg: attivo ? 'var(--bg)' : 'var(--ink)', quando: G && G.ultimo ? 'Dati aggiornati ' + oraDi(G.ultimo) : 'I dati sono solo qui',
    prove: [['Internet', G ? P.internet !== false : navigator.onLine !== false], ['Chiave valida', P.chiave], ['Cartella ' + ((G && G.cartella) || 'dati-spese') + ' trovata', P.cartella], ['Cartella privata', P.privata], ['Permesso di scrivere', !!G && G.scrivere && P.privata]].map((x) => ({ n: x[0], s: x[1] ? '✓' : S.occupato && G ? '…' : '✕' })),
    nota: !G ? 'I movimenti sono salvati solo su questo dispositivo. Con questi tre punti si salvano anche su GitHub e arrivano sugli altri dispositivi.' : S.errore ? ERRORI[S.errore] : attivo && G.ultimo ? 'Ultimo salvataggio: ' + oraDi(G.ultimo) + ', da ' + (G.chi || 'un dispositivo') + '.' : 'Controllo in corso…',
    scade: sc == null ? '' : sc < 0 ? '! La chiave è scaduta. Creane una nuova.' : (sc <= 14 ? '! ' : '') + 'La chiave scade tra ' + sc + (sc === 1 ? ' giorno.' : ' giorni.'), fine: G ? 'Chiave ••••' + G.chiave.slice(-4) + ', utente ' + G.utente : '', on: !!G, no: !G, occupato: S.occupato
  };
}
async function collega() {
  const t = U.git, utente = t.u.trim().replace(/^@/, '').replace(/^https?:\/\/github\.com\//, '').split('/')[0], cartella = t.r.trim().split('/').pop(), chiave = t.k.trim();
  const no = (toast) => set({ toast, prima: null });
  if (!chiave) return no('Incolla la chiave');
  if (!cartella) return no('Scrivi il nome della cartella');
  if (/^gh[opusr]_/.test(chiave)) return no('Questa chiave apre tutto il tuo GitHub. Creane una nuova con il punto 2');
  if (!/^github_pat_\w{20,}$/.test(chiave)) return no('La chiave deve iniziare con github_pat_ ed essere intera');
  if (dataValida(t.s) && t.s < oggi()) return no('La data di scadenza della chiave è già passata');
  G = { utente, cartella, chiave, scadenza: dataValida(t.s) ? t.s : aggiungi(oggi(), 90), ultimo: '', chi: '', scrivere: false };
  S.prove = null; S.errore = ''; S.stato = 'attesa'; BASE = null;
  const ok = await sincronizza(true);
  if (!ok) { const err = S.errore; if (err !== 'internet') { G = null; S.stato = 'no'; memoria.togli('github'); } else conservaGit(); return no(ERRORI[err] || 'Collegamento non riuscito'); }
  conservaGit();
  set({ git: { u: '', r: 'dati-spese', k: '', s: '' }, gitPiu: false, toast: 'Collegamento attivo', prima: null });
  const m = document.querySelector('main'); if (m) m.scrollTop = 0;
  if (!D.impostazioni.pronta && vivi(D.conti).length && mesiVeri().length) imposta({ pronta: true });
}
async function copiaTesto(t, fatto) {
  let ok = false;
  try { await navigator.clipboard.writeText(t); ok = true; } catch { // metodo di riserva per i file locali
    const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select();
    try { ok = document.execCommand('copy'); } catch { ok = false; } a.remove();
  }
  set({ toast: ok ? fatto : 'Copia non riuscita su questo dispositivo: prova dal PC', prima: null });
}
const PASSI = [
  ['Non hai un account GitHub?', ['Apri github.com e premi Sign up. È gratis.', 'Inserisci email, password e nome utente.', 'Conferma il codice che arriva per email.', 'In Settings, Password and authentication, attiva la verifica in due passaggi.']],
  ['Cartella dei dati, a mano', ['Su GitHub premi +, poi New repository.', 'In Repository name scrivi: dati-spese', 'Scegli Private. Se scegli Public, tutti vedono le tue spese.', 'Premi Create repository. Il file dei dati lo crea l\'app.']],
  ['Chiave, a mano', ['Su GitHub premi la tua foto, poi Settings, poi Developer settings.', 'Premi Personal access tokens, poi Fine-grained tokens, poi Generate new token.', 'Scrivi un nome e scegli una scadenza di 90 giorni.', 'In Repository access scegli Only select repositories, poi dati-spese.', 'In Permissions aggiungi Contents e scegli Read and write. Nient\'altro.', 'Premi Generate token e copia la chiave. Inizia con github_pat_ e si vede una volta sola.']],
  ['Attiva le notifiche (facoltativo)', ['Premi il pulsante qui sotto per copiare il file degli avvisi.', 'Su GitHub apri dati-spese, poi Add file e Create new file.', 'Come nome scrivi: .github/workflows/avvisi.yml', 'Incolla il testo e premi Commit changes. Se il file c\'è già, aprilo, premi la matita, cancella tutto e incolla quello nuovo.', 'Sul telefono installa l\'app GitHub, entra con il tuo account e accetta le notifiche.', 'Su GitHub apri Actions, poi Avvisi della sera, poi Run workflow. Entro qualche minuto arriva la prova.']]
];
// Link già compilati: cartella privata, chiave con il solo permesso Contents e 90 giorni
const nomeCartella = () => U.git.r.trim().split('/').pop() || 'dati-spese';
// Pagina GitHub di questa copia dell'app: lì c'è la guida per farsi la propria. Vuota se l'app non sta su GitHub Pages
const paginaGuida = () => { const u = /^([a-z0-9-]+)\.github\.io$/i.exec(location.hostname), r = location.pathname.split('/')[1]; return u && r && !r.includes('.') ? 'https://github.com/' + u[1] + '/' + r : ''; };
const linkCartella = () => 'https://github.com/new?name=' + encodeURIComponent(nomeCartella()) + '&visibility=private';
const linkChiave = () => 'https://github.com/settings/personal-access-tokens/new?name=' + encodeURIComponent('app-spese-' + dispositivo().toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 12) + '-' + oggi()) + '&description=' + encodeURIComponent('Solo la cartella ' + nomeCartella()) + '&expires_in=90&contents=write';
function vistaGit({ nomeC, nomeK }) {
  if (U.screen !== 'github' && U.foglio !== 'conflitto') return { gi: {}, passi: [], errori: [], cf: {} };
  const c = CONFL[0], CAMPI = { nome: 'Nome', genere: 'Tipo di entrata', voce: 'Quale stipendio', dentro: 'Dentro c\'è anche', dich: 'Nel 730', cosa: 'Che cosa ci va', irpef: 'IRPEF', imponibileAnno: 'Imponibile da gennaio', irpefAnno: 'IRPEF da gennaio', bonus: 'Bonus', lordo: 'Lordo', centesimi: 'Importo', data: 'Data', categoria: 'Categoria', conto: 'Conto', versoConto: 'Verso', nota: 'Nota', quotaPersonale: 'La tua parte', obiettivo: 'Obiettivo', saldo: 'Messi da parte', scadenza: 'Scadenza', prossima: 'Prossima data', netto: 'Netto', imponibile: 'Imponibile', saldoIniziale: 'Saldo di partenza', preavviso: 'Preavviso', ipotesi: 'Prova', esito: 'Esito', rate: 'Rate', debito: 'Debito', maxi: 'Maxi rata', righe: 'Righe', pagato: 'Pagato il', mensile: 'Quota al mese' };
  const mostra = (k, v) => (v == null || v === '' || (k === 'maxi' && !v) || (k === 'debito' && !v) || (Array.isArray(v) && !v.length) ? '—' : k === 'rate' ? v.filter((x) => x.pagata).length + ' pagate di ' + v.length + ', ' + eu(v.reduce((t, x) => t + x.centesimi, 0)) + ' €' : k === 'dentro' ? v.map((x) => (VOCI_S[x.k] || x.k) + ' ' + eu(x.c) + ' €').join(', ') : k === 'voce' ? (v === 'reg' ? 'Regalo' : grande(nomeS(v))) : k === 'genere' ? { stip: 'Stipendio', sec: 'Seconda entrata', una: 'A parte' }[v] || v : k === 'dich' ? (v === 'si' ? 'Sì' : 'No') : k === 'righe' ? eu(v.reduce((t, x) => t + x.centesimi, 0)) + ' €' : ['centesimi', 'quotaPersonale', 'obiettivo', 'saldo', 'netto', 'imponibile', 'saldoIniziale', 'debito', 'maxi', 'mensile', 'irpef', 'imponibileAnno', 'irpefAnno', 'bonus', 'lordo'].includes(k) && typeof v === 'number' ? eu(v) + ' €' : k === 'categoria' ? nomeC(v) || v : k === 'conto' || k === 'versoConto' ? nomeK(v) : /^\d{4}-\d\d-\d\d$/.test(v) ? giornoMese(v) : String(v));
  const scegli = (qui) => () => { const [x, ...resto] = CONFL; CONFL = resto; conservaGit(); if (qui) cambia({ [x.lista]: metti(x.lista, x.qui) }, {}, false); set({ foglio: resto.length ? 'conflitto' : '', toast: qui ? 'Versione salvata su tutti i dispositivi' : 'Tenuta la versione di GitHub', prima: null }); };
  const righe = (x, y) => (x.via ? [{ n: 'Eliminato', v: 'sì', bg: 'var(--card)', w: 800 }] : Object.keys(CAMPI).filter((k) => k in c.qui || k in c.la).filter((k) => mostra(k, c.qui[k]) !== '—' || mostra(k, c.la[k]) !== '—').map((k) => { const d = y.via || mostra(k, x[k]) !== mostra(k, y[k]); return { n: CAMPI[k], v: mostra(k, x[k]), bg: d ? 'var(--card)' : 'transparent', w: d ? 800 : 400 }; }));
  return {
    gi: {
      campi: [campo('Chiave', 'git', 'k', '', { t: 'password', ph: 'github_pat_…', ac: 'off' })], piu: U.gitPiu, piuNome: U.gitPiu ? 'Nascondi le altre opzioni' : 'Altre opzioni', apriPiu: () => set({ gitPiu: !U.gitPiu }),
      campiPiu: [campo('Nome utente di GitHub', 'git', 'u', '', { ph: 'Lo legge dalla chiave', ac: 'off' }), campo('Nome della cartella', 'git', 'r', ''), campo('La chiave scade il', 'git', 's', '', { t: 'date' })], linkCartella: linkCartella(), linkChiave: linkChiave(), cartella: nomeCartella(),
      guida: !!paginaGuida(), web: sulWeb() && !paginaGuida(), locale: !sulWeb(), copiaGuida: () => copiaTesto(paginaGuida(), 'Link della guida copiato: ora incollalo in un messaggio'), indirizzo: location.origin + location.pathname, copiaIndirizzo: () => copiaTesto(location.origin + location.pathname, 'Indirizzo copiato: ora incollalo in un messaggio'),
      bottone: S.occupato ? 'Controllo in corso…' : 'Collega GitHub', collega: () => !S.occupato && collega(), adesso: () => { S.errore = ''; sincronizza(true); }, adessoNome: S.occupato ? 'Sincronizzo…' : 'Sincronizza ora', scollegaNo: !U.gitNo, scollegaSi: U.gitNo, chiedi: () => set({ gitNo: true }), lascia: () => set({ gitNo: false }),
      scollega: () => { G = null; BASE = null; S.stato = 'no'; S.errore = ''; S.prove = null; memoria.togli('github'); memoria.togli('base'); set({ gitNo: false, toast: 'Dispositivo scollegato', prima: null }); }, conflitti: CONFL.length, apriC: () => set({ foglio: 'conflitto', toast: '' })
    },
    passi: PASSI.map((p, i) => ({ copia: i === 3 ? () => copiaTesto(document.getElementById('file-avvisi').textContent.trim() + '\n', 'File copiato: ora incollalo su GitHub') : null, k: i + 1, t: p[0], r: p[1], on: U.passo === i + 1, f: U.passo === i + 1 ? '−' : '+', apri: () => set({ passo: U.passo === i + 1 ? 0 : i + 1 }) })),
    errori: [['La chiave non è valida', 'È scaduta o copiata a metà. Creane una nuova: punti 2 e 3.'], ['Cartella non trovata', 'Crea la cartella con il punto 1. Se c\'è già, la chiave non vale per quella cartella: creane un\'altra.'], ['Manca il permesso di scrivere', 'Nella chiave, Contents deve essere Read and write.'], ['Hai modificato da telefono e PC insieme', 'L\'app unisce i movimenti. Se lo stesso movimento è diverso, ti chiede quale tenere.'], ['Hai perso un dispositivo', 'Su GitHub elimina la chiave di quel dispositivo. Le altre continuano a funzionare.']].map((x) => ({ t: x[0], r: x[1] })),
    cf: c ? { si: true, quanti: CONFL.length > 1 ? 'Ne restano ' + CONFL.length + '.' : '', ver: [['Questo dispositivo, ' + oraDi(c.qui.mod), 'Tieni questa', c.qui, c.la, true], ['L\'altro dispositivo, ' + oraDi(c.la.mod), 'Tieni quella su GitHub', c.la, c.qui, false]].map(([t, b, x, y, q]) => ({ t, b, r: righe(x, y), pick: scegli(q) })) } : { niente: true, ver: [] }
  };
}

function vistaCopia({ gOn, mov, conti, salvad }) {
  if (U.screen !== 'copia') return { cp: {} };
  const P = U.cp, ids = P && new Set(vivi(P.dati.movimenti).map((m) => m.id)), qui = new Set(mov.map((m) => m.id)), manca = P ? vivi(P.dati.movimenti).filter((m) => !qui.has(m.id)) : [], solo = P ? mov.filter((m) => !ids.has(m.id)) : [], q = P && P.dati.aggiornato ? giornoMese(P.dati.aggiornato.slice(0, 10)) + ' ' + P.dati.aggiornato.slice(0, 4) : '';
  return { cp: {
    dentro: [['Movimenti', mov.length], ['Conti', conti.length], ['Regole imparate', vivi(D.regole).length], ['Salvadanai', salvad.length], ['Ricorrenze e scadenze', vivi(D.ricorrenze).length + vivi(D.scadenze).length], ['Finanziamenti', vivi(D.finanziamenti).length], ['Buste paga', vivi(D.bustePaga).length], ['F24', vivi(D.f24).length]].map(([n, v]) => ({ n, v: String(v) })),
    scarica: scaricaCopia, fatta: !!U.cpF, nomeFile: U.cpF, nota: gOn ? 'Con GitHub attivo i dati sono già salvati: la copia è una protezione in più. Fanne una al mese.' : 'Senza GitHub è la tua unica protezione: fanne una al mese.',
    vecchia: memoria.leggi('copiavecchia') ? scaricaVecchia : null, p1: !P, p2: !!P && !P.chiedi, p3: !!P && P.chiedi, del: q, scegli: (e) => scegliCopia(e.target.files[0], e.target), chiedi: () => set({ cp: { ...P, chiedi: true } }), torna: () => set({ cp: { ...P, chiedi: false } }), lascia: () => set({ cp: null }),
    confronto: P ? [['Movimenti nella copia', ids.size], ['Mancano su questo dispositivo', manca.length], ['Solo qui, non nella copia', solo.length]].map(([n, v]) => ({ n, v: String(v) })) : [], persi: 'Perdi ' + solo.length + ' movimenti che non sono nella copia e le modifiche fatte dopo il ' + q + '.',
    unisci: () => { // aggiunge solo quello che manca o è stato eliminato qui
      const n = {}; let quanti = 0;
      for (const l of LISTE) { const vivo_ = new Set(vivi(D[l]).map((x) => x.id)), m = vivi(P.dati[l]).filter((x) => !vivo_.has(x.id) && !(l === 'mesi' && D.mesi.some((y) => !y.via && y.dal <= x.al && y.al >= x.dal))); if (m.length) { n[l] = metti(l, ...m); quanti += m.length; } }
      if (!quanti) return set({ cp: null, toast: 'Non manca nulla: dati uguali a prima', prima: null });
      cambia(n, { cp: null, toast: manca.length ? 'Movimenti recuperati: ' + manca.length : 'Dati recuperati: ' + quanti });
    },
    sostituisci: () => {
      const n = {};
      for (const l of LISTE) { const m = new Map(P.dati[l].map((x) => [x.id, x])); n[l] = [...P.dati[l].map((x) => ({ ...x, mod: adesso() })), ...D[l].filter((x) => !m.has(x.id)).map((x) => ({ ...x, via: true, mod: adesso() }))]; }
      cambia({ ...n, impostazioni: { ...P.dati.impostazioni, pronta: true } }, { cp: null, toast: 'Dati sostituiti con la copia' });
    }
  } };
}
async function scaricaVecchia() {
  try { const d = await leggiSegreto('copiavecchia'); await scaricaTesto('dati-spese-prima-della-1.2.json', scriviJson(d), 'application/json'); set({ toast: 'Copia vecchia scaricata', prima: null }); } catch { set({ toast: 'Non riesco a leggere la copia vecchia', prima: null }); }
}
async function scaricaCopia() {
  const nome = 'dati-spese-' + oggi() + '.json', testo = scriviJson({ ...D, aggiornato: adesso(), app: VERSIONE });
  if (suIphone()) { // sull'iPhone il file passa dalla condivisione: "Salva su File"
    try {
      const file = new File([testo], nome, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return set({ cpF: nome, toast: 'Copia pronta', prima: null }); }
    } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([testo], { type: 'application/json' })); a.download = nome;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  set({ cpF: nome, toast: 'Copia scaricata', prima: null });
}
async function scegliCopia(file, campo_) {
  if (!file) return;
  try {
    const d = JSON.parse(await file.text());
    if (!d || !Array.isArray(d.movimenti) || !Array.isArray(d.conti) || typeof d.formato !== 'number') throw new Error('altro');
    if (d.formato > FORMATO) return set({ toast: 'Questa app è più vecchia della copia. Apri Strumenti, poi "Aggiorna l\'app".', prima: null });
    set({ cp: { dati: completa(d), chiedi: false }, toast: '' });
  } catch { set({ toast: 'Questo file non è una copia dell\'app', prima: null }); }
  if (campo_) campo_.value = '';
}

// Aggiornare l'app: i passaggi cambiano se è una copia su GitHub, un altro indirizzo web o un file locale
function vistaAggiorna() {
  if (U.screen !== 'aggiorna') return { ag: {} };
  const copia = paginaGuida(), web = sulWeb();
  const riapri = ['Chiudi l\'app e riaprila', 'Tieni internet acceso. Fallo su ogni telefono e PC, poi controlla il numero qui sopra.'];
  const passi = copia ? [
    ['Apri la tua copia su GitHub', 'Meglio dal PC. Entra con il tuo account.', copia],
    ['Premi Sync fork, poi Update branch', 'Sync fork sta sopra l\'elenco dei file. Se compare anche Discard commits, non premerlo.'],
    ['Aspetta qualche minuto', 'GitHub prepara la versione nuova. Possono servire fino a 10 minuti.'], riapri
  ] : web ? [['Aspetta la versione nuova', 'La pubblica chi gestisce questo indirizzo.'], riapri] : [
    ['Scarica una copia dei dati', 'Strumenti, poi "Copia dei dati". Con GitHub attivo i dati sono già al sicuro.'],
    ['Sostituisci il file', 'Metti il file nuovo nella stessa cartella, con lo stesso nome di quello vecchio.'],
    ['Apri il file nuovo', 'Se ti chiede di creare una password, collega GitHub o ricarica la copia: i dati tornano.']
  ];
  const aiuti = copia ? [
    ['Non vedi Sync fork', 'Sei nella cartella originale, non in una copia. Salta i punti 1 e 2.'],
    ['Update branch non c\'è', 'La tua copia ha già l\'ultima versione. Vai al punto 4.'],
    ['Il numero non cambia', 'Aspetta altri 10 minuti. Poi chiudi l\'app del tutto e riaprila con internet acceso.'],
    ['Si apre l\'app GitHub', 'Tieni premuto il pulsante del punto 1 e apri il link nel browser.']
  ] : web ? [['Il numero non cambia', 'Chiudi l\'app del tutto e riaprila con internet acceso.']] : [];
  const novita = ['Home: ogni numero dice come nasce. "Dettaglio" apre le voci che lo compongono e la somma torna sempre.', 'Ogni riquadro ha il pulsante per la sua sezione. Quando torni indietro, ritrovi lo stesso punto.', 'Barrette con i nomi: quanto hai speso, quanto resta e dove dovresti essere oggi.', 'Entrate: scegli tu il tipo. Per lo stipendio scegli il mese, e puoi dire se dentro ci sono 730, tredicesima o altro.', 'Tredicesima, 730, arretrati e premi restano fuori dalla potenza di spesa.', 'Buste paga nuove: bastano cinque numeri. Valgono anche per NoiPA. Se vuoi, vedi il netto dei prossimi 12 mesi.', '730 con spese mediche rimborsate e altri redditi.', 'Salvadanai spenti fuori dalla Home. "Modifica" si apre sotto il salvadanaio che tocchi.', '"Che cosa ci va": una riga per ricordare che cosa mettere in ogni categoria.', 'Sblocco con impronta o volto. La password resta.', 'Corretto "Allo stipendio": ora toglie anche le quote non spese di casa, sport e simili.'];
  return { ag: { novita, avvisi: G ? 'serve solo se arrivi dalla 1.1 o da una versione prima.' : '', vaiAvvisi: () => set({ screen: 'github', passo: 4, toast: '' }), nota: web ? 'Password, dati e collegamento a GitHub restano al loro posto.' : 'Usi l\'app da un file: per aggiornarla si cambia il file.', passi: passi.map(([t, d, link], n) => ({ k: n + 1, t, d, link: link || '' })), aiuti: aiuti.map(([t, r]) => ({ t, r })), conAiuti: aiuti.length > 0 } };
}

const USO = [
  ['Ogni giorno', ['Premi "+ Nuovo movimento".', 'Scrivi importo e posto. La categoria arriva da sola: se è sbagliata, toccane un\'altra.', 'Se è una spesa grossa che non si ripete, accendi "Una volta sola".', 'Premi Salva. Se non hai tempo, lo recuperi con l\'import della settimana.']],
  ['Ogni settimana', ['Apri Strumenti, poi "Importa Excel o CSV", e carica il file della banca. Rispondi alle domande finché la differenza è zero.', 'In Home tocca "Da rivedere" e scegli le categorie che mancano.', 'In Home tocca "Vedi i conti", poi "Verifica un saldo", e confrontalo con la banca.']],
  ['Quando arriva lo stipendio', ['Registralo come Entrata, tocca "Stipendio" e scegli il mese: la sua data apre il mese nuovo. Se arriva dal file della banca, lo fa da solo.', 'Se dentro c\'è anche il 730, la tredicesima o altro, aggiungi la voce con il suo importo: resta fuori dalla potenza di spesa.', 'Rispondi al resoconto: dove vanno i soldi avanzati nel mese prima.', 'In Home tocca "metti via" per spostare la quota nei salvadanai.', 'Se la data è diversa dal previsto, tocca "Cambia" in Home e correggila.']],
  ['Quando arriva un\'altra entrata', ['Premi "+ Nuovo movimento", poi "+ Entrata". Il tipo lo scegli tu: l\'app non lo indovina.', 'Tredicesima, quattordicesima, 730, arretrati e premi: tocca "Stipendio" e scegli la voce nel menu. Non aprono un mese nuovo.', '"Seconda entrata" è un lavoretto o un affitto: dici anche se va dichiarata nel 730.', '"Regalo" e "Una volta sola" entrano nel saldo, non nella potenza di spesa.']],
  ['Quando un numero non ti torna', ['In Home leggi la riga sotto il numero: dice da dove viene.', 'Tocca "Dettaglio": vedi le voci, e la loro somma fa quel numero.', 'Tocca una voce con la freccia: vedi le singole spese.', 'Il pulsante accanto apre la sezione. La freccia in alto ti riporta nello stesso punto della Home.']],
  ['Quando una spesa si ripete', ['Apri Strumenti, poi "Ricorrenze e scadenze". L\'app propone quelle che trova dopo due pagamenti.', 'Scegli chi paga: tu, oppure la banca da sola. Due giorni prima arriva l\'avviso in Home.', 'Le spese ogni 2, 3, 6 o 12 mesi hanno un fondo: metti via una parte ogni mese.']],
  ['Quando hai un finanziamento', ['Apri Strumenti, poi "Finanziamenti", poi "Nuovo finanziamento".', 'Scegli che cosa finanzi e in che forma. Compila solo i campi che vedi.', 'Per le rate: le crea l\'app, oppure carichi il piano in Excel o CSV.', 'Il file della banca segna le rate pagate. Le puoi cambiare una per una, anche quelle già pagate.']],
  ['Quando arriva la busta paga', ['Dopo uno stipendio la Home ti ricorda "Completa la busta paga". Se non hai il cedolino, tocca "Più tardi".', 'Copia i cinque numeri: imponibile e IRPEF del mese, imponibile e IRPEF da gennaio, bonus da gennaio.', 'In "La tua situazione" scegli chi ti paga: privato e NoiPA hanno regole diverse.', 'Se vuoi il netto dei prossimi mesi, accendi "Calcoli avanzati" e aggiungi lordo, contributi, addizionali e netto.', 'Non ti serve questa sezione? Spegni "Tasse" in Impostazioni: spariscono anche gli avvisi.']],
  ['Quando devi pagare un F24', ['Apri Tasse, poi "F24", poi "Prepara un F24".', 'Scegli che cosa paghi e scrivi i dati: vedi le caselle già compilate.', 'Copiale nell\'F24 semplificato della tua banca. L\'app non paga al posto tuo.', 'Quando hai pagato, premi "Segna pagato".']],
  ['Una volta al mese', ['Guarda "Soglie per area" in Analisi e tocca un\'area per vedere le spese.', 'Correggi le quote in Strumenti, "Conti, categorie e regole".', 'Scarica una copia dei dati e conservala sul PC.']],
  ['Quando esce una versione nuova', ['Apri Strumenti, poi "Aggiorna l\'app".', 'Segui i punti: password, dati e collegamento restano al loro posto.', 'Aggiorna tutti i dispositivi: quello vecchio smette di sincronizzare finché non lo aggiorni.']],
  ['Se vuoi entrare con l\'impronta', ['Apri Strumenti, poi "Impostazioni", poi "Password e sblocco".', 'Accendi "Impronta o volto", scrivi una volta la password e segui il dispositivo.', 'Vale solo su quel dispositivo. La password funziona sempre.', 'Funziona con l\'indirizzo web dell\'app, non aprendo un file.']],
  ['Quando cambi telefono', ['Apri l\'indirizzo dell\'app sul telefono nuovo, oppure copia lì il file.', 'Crea la password e collega GitHub con una chiave nuova: i dati arrivano da soli.', 'Se la usavi, riaccendi "Impronta o volto": vale per un dispositivo alla volta.', 'Su GitHub elimina la chiave del telefono vecchio.', 'Senza GitHub: apri "Copia dei dati" e ricarica l\'ultima copia.']],
  ['Se dimentichi la password', ['All\'apertura tocca "Ho dimenticato la password".', 'L\'app cancella i dati da questo dispositivo: nessuno può leggerli senza password.', 'Crea una password nuova e ricollega GitHub con una chiave nuova. I dati tornano.', 'Perdi solo le modifiche non ancora sincronizzate.']]
];
function vistaGuida(X) {
  if (U.screen !== 'guida') return { gl: {} };
  const { C, conti, tot, B, quot, R, i, uT, altreT, stip, me, salvad, disp, via } = X, pot = vistaPotenza(X).potenza;
  const E = eu, seg = conti.filter((c) => c.seguito), v0 = salvad.find((s) => s.scadenza), a0 = v0 && C.salv.get(v0.id), ecc = Math.round(R.scarto * 100), resta = Math.max(0, B - quot);
  const T = [
    ['Home', [['Sul conto', 'Tutti i soldi che vedi nell\'app della banca, sommati per i conti accesi.', 'somma dei conti con "Nel saldo".', seg.length ? seg.map((c) => E(C.saldi.get(c.id))).join(' + ') + ' = ' + E(tot) + ' €' : ''], ['Fondo', 'Soldi ancora sul conto, ma già destinati: per una spesa non mensile, per quello che è avanzato in una categoria o per un salvadanaio.', '', E(via) + ' € in tutto'], ['Disponibile', 'Quello che puoi usare senza toccare i fondi. È il numero grande in Home.', 'sul conto − fondi.', E(tot) + ' − ' + E(via) + ' = ' + E(disp) + ' €'], ['Potenza di spesa', 'Quanto puoi spendere in tutto il mese per le spese di ogni giorno.', 'entrate − spese fisse − rate − fondi − salvadanai.', E(pot) + ' € in ' + R.totale + ' giorni'], ['Spese quotidiane', 'Le spese che decidi giorno per giorno: cibo, bar, benzina, svago. Affitto, abbonamenti e rate sono fuori.', 'budget − speso.', B ? E(B) + ' − ' + E(quot) + ' = ' + E(B - quot) + ' € che restano' : ''], ['Ritmo atteso', 'Quanto avresti speso fino a oggi, spendendo la stessa cifra ogni giorno. È la tacca colorata sulle barrette.', 'budget × giorni passati ÷ giorni del mese.', B ? E(B) + ' × ' + R.passati + ' ÷ ' + R.totale + ' = ' + E(R.atteso) + ' €' : ''], ['Sopra il ritmo', 'Hai speso molto più del ritmo atteso. L\'avviso parte oltre il ' + numeroCorto(i.avvisoMese) + '%: lo cambi in Impostazioni.', 'speso ÷ ritmo atteso − 1.', B ? E(quot) + ' ÷ ' + E(R.atteso) + ' − 1 = ' + (ecc > 0 ? '+' : ecc < 0 ? '−' : '') + Math.abs(ecc) + '%' : ''], ['Allo stipendio', 'Quanto ti resta disponibile il giorno prima del prossimo stipendio. Non conta entrate future.', 'disponibile − uscite in arrivo − spese quotidiane che restano − altre quote non spese.', E(disp) + ' − ' + E(uT) + ' − ' + E(resta) + (altreT ? ' − ' + E(altreT) : '') + ' = ' + E(stip) + ' €'], ['Mese', 'Parte quando arriva lo stipendio e finisce il giorno prima di quello dopo. Le date si cambiano mese per mese.', '', 'Dal ' + giornoMese(me.dal) + ' al ' + giornoMese(me.al) + ': ' + R.totale + ' giorni']]],
    ['Movimenti', [['Giroconto', 'Soldi spostati tra due tuoi conti o verso un salvadanaio. Non è una spesa.'], ['Da rivedere', 'Una spesa senza categoria. Finché non la scegli, conta tra le spese quotidiane.'], ['Rimborso', 'Soldi che tornano indietro per una spesa già fatta. Riduce quella spesa, non aumenta le entrate.'], ['Da ricevere dagli altri', 'La parte di una spesa divisa che gli altri ti devono ancora dare.', 'spesa − la tua parte − rimborsi arrivati.'], ['Una volta sola', 'Una spesa grossa che non si ripete. Conta nel mese e nel saldo, non nelle medie e nel ritmo.'], ['Seconda entrata', 'Un\'entrata oltre allo stipendio, come un lavoretto o un affitto. Conta solo quando la segni tu: l\'app non la prevede.'], ['A parte', 'Tredicesima, 730, arretrati, premi e regali: entrano nel saldo, non nella potenza di spesa. A fine mese decidi dove vanno.'], ['In attesa', 'Una spesa scritta da te che la banca non mostra ancora. L\'app la controlla al prossimo file.'], ['Regola', 'Una parola che l\'app collega a una categoria. La impara quando confermi o cambi una categoria.']]],
    ['Analisi', [['Quota', 'La cifra massima che vuoi spendere in una categoria in un mese. Comprende anche la parte fissa.', 'parte fissa + parte di ogni giorno.'], ['Categoria essenziale', 'Casa, cibo, trasporti, salute: quello che avanza resta nel suo fondo senza chiederti niente.'], ['Tetto del fondo', 'Il massimo che una categoria essenziale tiene da parte. Oltre, l\'app ti chiede dove mettere il resto.'], ['Resoconto', 'Le domande di fine mese: dove vanno i soldi avanzati. Arriva quando si apre il mese nuovo.'], ['Bisogni, desideri, risparmi', 'Tre gruppi per capire dove vanno le entrate. Le percentuali si scelgono nel primo avvio. Le entrate "una volta sola" non contano.', 'spesa del gruppo ÷ entrate del mese.'], ['Ricorrenza', 'Una spesa o un\'entrata che si ripete: affitto, abbonamenti, bollette.'], ['Scadenza', 'Una data da ricordare, senza importo: fine di un\'offerta, rinnovo di un contratto.']]],
    ['Risparmi', [['Salvadanaio', 'Soldi messi da parte per un obiettivo. Quando è acceso, toglie la sua quota dalla potenza di spesa.'], ['Maxi rata', 'La cifra alta alla fine di un finanziamento. L\'app ti fa mettere via una parte ogni mese.', '(maxi rata − messi da parte) ÷ mesi che mancano.'], ['Quota per mese', 'Quanto mettere da parte ogni mese per arrivare in tempo.', '(obiettivo − messi da parte) ÷ mesi che mancano.', v0 ? v0.nome + ': (' + E(v0.obiettivo) + ' − ' + E(a0) + ') ÷ ' + mesiDa(me.dal, v0.scadenza) + ' = ' + E(quotaPerMese(v0.obiettivo, a0, mesiDa(me.dal, v0.scadenza))) + ' €' : ''], ['Fondo di emergenza', 'Soldi per gli imprevisti, sempre disponibili. Di solito coprono da 3 a 6 mesi di spese essenziali.']]],
    ['Tasse: buste paga, 730, F24', [['F24', 'Il modulo per pagare tasse e tributi. L\'app prepara i dati, il pagamento lo fai dalla banca.'], ['Codice tributo', 'Quattro cifre che dicono che cosa paghi. Per esempio 3918 è l\'IMU sulle seconde case.'], ['Codice ente', 'A chi vanno i soldi: il Comune (una lettera e tre cifre) o la Regione (due cifre).'], ['Rateazione', 'Quale rata paghi e su quante: 0101 vuol dire tutto in una volta, 0206 la seconda di sei.'], ['Sostituto d\'imposta', 'Chi trattiene le tasse per te, di solito il datore di lavoro.'], ['Imponibile fiscale', 'La parte dello stipendio su cui si paga l\'IRPEF.', 'lordo − contributi a tuo carico.'], ['Conguaglio', 'La correzione di fine anno: confronta l\'IRPEF già trattenuta con quella dovuta davvero.', 'IRPEF trattenuta − IRPEF dovuta. Con il + è a tuo favore.'], ['Progressivi', 'I totali da gennaio a oggi, scritti di solito in fondo al cedolino. Nei cedolini NoiPA sono nella riga AC. La riga AP è l\'anno prima.'], ['Bonus', 'Soldi in più in busta per redditi bassi: "Trattamento Integrativo" fino a 28.000 €, "Bonus art. 1 c. 4" fino a 20.000 €. Se il reddito cambia, a fine anno si correggono.'], ['Ulteriore detrazione', 'Uno sconto IRPEF per redditi tra 20.000 e 40.000 €. Sul cedolino può chiamarsi "art. 1 c. 6". È già dentro l\'IRPEF del mese: nel campo Bonus scrivi 0.'], ['Addizionali', 'Le tasse di Regione e Comune. Si pagano l\'anno dopo, a rate: fino a novembre, da gennaio o da marzo.'], ['Netto previsto', 'Quanto dovrebbe arrivare nei prossimi 12 mesi, se lo stipendio resta uguale all\'ultima busta.'], ['Detrazione', 'Uno sconto sull\'imposta. 100 € di detrazione valgono 100 € in meno di IRPEF.'], ['Deduzione', 'Uno sconto sul reddito. Il risparmio dipende dalla tua aliquota.', 'deduzione × aliquota.']]],
    ['Investimenti', [['Rendimento netto', 'Quanto resta all\'anno, in media, dopo costi e tasse.'], ['TER', 'Il costo annuo di un fondo o di un ETF. Si toglie dal valore, senza un addebito visibile.'], ['Fondo ad accumulazione', 'Un fondo che reinveste i dividendi da solo. La tassa si paga solo alla vendita.'], ['Imposta di bollo', 'La tassa annua sugli investimenti: di solito 0,20% del valore.'], ['Inflazione', 'L\'aumento dei prezzi. Con la stessa cifra, tra dieci anni compri meno cose.']]],
    ['GitHub e sicurezza', [['Password dell\'app', 'Apre i dati su questo dispositivo. Non sta scritta da nessuna parte: se la dimentichi, nessuno può recuperarla.'], ['Impronta o volto', 'Il dispositivo ti riconosce e apre la chiave che protegge i dati. L\'app non vede l\'impronta né il volto.'], ['Chiave di GitHub', 'Permette all\'app di leggere e scrivere solo la tua cartella dei dati. Sul dispositivo è cifrata con la password.'], ['Sincronizzazione', 'Telefono e PC leggono e scrivono lo stesso file, quindi vedono gli stessi dati.'], ['Conflitto', 'Hai cambiato lo stesso movimento da due dispositivi. L\'app ti chiede quale versione tenere.'], ['Notifica', 'Un avviso che GitHub manda al telefono la sera. Funziona solo con i dati già sincronizzati.']]]
  ];
  const q = U.gq.q.trim().toLowerCase();
  const gruppi_ = T.map(([t, l]) => ({ t, voci: l.filter((x) => !q || (x[0] + ' ' + x[1]).toLowerCase().includes(q)).map(([n, s, c, e]) => { const on = q ? true : U.gOn.includes(n); return { $id: n, n, s, c, e, on, f: on ? '−' : '+', apri: () => set({ gOn: U.gOn.includes(n) ? U.gOn.filter((y) => y !== n) : [...U.gOn, n] }) }; }) })).filter((g) => g.voci.length);
  return { gl: { cerca: [campo('Cerca una parola', 'gq', 'q', '', { ph: 'Es. ritmo' })], tutto: !q, uso: USO.map((p, n) => ({ k: n + 1, t: p[0], r: p[1], on: U.gU === n + 1, f: U.gU === n + 1 ? '−' : '+', apri: () => set({ gU: U.gU === n + 1 ? 0 : n + 1 }) })), gruppi: gruppi_, niente: !gruppi_.length } };
}
