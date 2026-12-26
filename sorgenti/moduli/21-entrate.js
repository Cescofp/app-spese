// MODULO 22: tipi di entrata. Lo stipendio dice quale mese paga e che cosa c'è dentro in più
// m.genere = stip, sec, una. m.voce = mese dello stipendio (2026-12), t13, t14, s7, arr, ext oppure reg. m.dentro = voci comprese, fuori dalla potenza di spesa
const VOCI_S = { t13: 'Tredicesima', t14: 'Quattordicesima', s7: 'Rimborso 730', arr: 'Arretrati', ext: 'Premio o compensi extra' };
const eMese = (k) => /^\d{4}-\d\d$/.test(k || ''), nomeS = (k) => (eMese(k) ? MESI[+k.slice(5) - 1] : VOCI_S[k] || '');
const dentroE = (m) => (m.genere === 'stip' || !m.genere ? m.dentro || [] : []).reduce((t, x) => t + x.c, 0);
const pagaE = (m) => m.centesimi - dentroE(m); // la parte che conta nella potenza di spesa
const etiEntrata = (m) => { const g = genereE(m), l = g === 'stip' ? m.dentro || [] : []; return l.length ? 'Stipendio, dentro c\'è: ' + l.map((x) => VOCI_S[x.k].toLowerCase() + ' ' + eu(x.c) + ' €').join(', ') : g === 'stip' ? 'Stipendio' : g === 'sec' ? 'Seconda entrata' : m.voce === 'reg' ? 'Regalo' : VOCI_S[m.voce] ? 'Fuori dalla potenza di spesa' : 'Entrata, una volta sola'; };
// Il mese pagato da uno stipendio arrivato in quella data: come l'ultima volta, altrimenti il mese stesso
function mesePaga(data) {
  const u = vivi(D.movimenti).filter((m) => m.tipo === 'entrata' && eMese(m.voce)).sort((a, b) => (a.data < b.data ? 1 : -1))[0], n = u ? (+u.voce.slice(0, 4) - +u.data.slice(0, 4)) * 12 + +u.voce.slice(5) - +u.data.slice(5, 7) : 0;
  return avanza(data.slice(0, 7) + '-01', Math.abs(n) <= 2 ? n : 0).slice(0, 7);
}
const stessoStip = (k, id) => (eMese(k) ? vivi(D.movimenti).find((m) => m.tipo === 'entrata' && m.genere === 'stip' && m.voce === k && m.id !== id) : null);
const apreE = (f) => eMese(f.sq) && !f.id && apreMese(f.d) && !vivi(D.movimenti).some((m) => m.tipo === 'entrata' && eMese(m.voce) && m.voce >= f.sq);
const dentroF = (f) => (f.dn || []).reduce((t, x) => t + Math.abs(cent(x.v)), 0);
function erroreE(f) {
  if (!f.g) return 'Scegli che entrata è';
  if (f.g === 'sec' && !D.impostazioni.funzioniSpente.includes('paga') && !f.dich) return 'Scegli se va dichiarata nel 730';
  if (f.g !== 'stip') return '';
  if (!f.sq) return 'Scegli quale stipendio';
  if (stessoStip(f.sq, f.id)) return 'Questo stipendio c\'è già: aprilo per cambiarlo';
  const v = eMese(f.sq) && (f.dn || []).find((x) => !cent(x.v));
  if (v) return 'Scrivi quanto è: ' + VOCI_S[v.k];
  return eMese(f.sq) && dentroF(f) >= Math.abs(cent(f.imp)) ? 'Le voci comprese superano lo stipendio' : '';
}
// Dal modulo ai campi del movimento. La versione 1.2 legge solo genere: le voci a parte per lei sono "una volta sola"
function campiE(f) {
  if (f.t !== 'entrata') return { genere: undefined, voce: undefined, dentro: undefined, dich: undefined };
  const mese = f.g === 'stip' && eMese(f.sq);
  return { genere: mese ? 'stip' : f.g === 'sec' ? 'sec' : 'una', voce: f.g === 'stip' ? f.sq : f.g === 'reg' ? 'reg' : undefined, dentro: mese && f.dn.length ? f.dn.map((x) => ({ k: x.k, c: Math.abs(cent(x.v)) })) : undefined, dich: f.g === 'sec' ? f.dich || undefined : undefined };
}
const nomeE = (f) => (f.g === 'stip' ? (eMese(f.sq) ? 'Stipendio di ' + nomeS(f.sq) : VOCI_S[f.sq]) : f.chi.trim() || (f.g === 'reg' ? 'Regalo' : 'Entrata'));
// Da un movimento già scritto al modulo
const daEntrata = (m) => { const g = genereE(m); return { g: g === 'una' && VOCI_S[m.voce] ? 'stip' : m.voce === 'reg' ? 'reg' : g, sq: m.voce && m.voce !== 'reg' ? m.voce : '', dn: (m.dentro || []).map((x) => ({ k: x.k, v: eu(x.c) })), dich: m.dich || '' }; };

function vistaEntrata(f, sf, i, modifica) {
  if (f.t !== 'entrata') return { entrata: false, conDesc: true };
  const mese = eMese(f.sq), imp = Math.abs(cent(f.imp)), dn = f.dn, ex = dentroF(f), dup = f.g === 'stip' ? stessoStip(f.sq, f.id) : null, oggiM = oggi().slice(0, 7), sola = !!f.sq && !mese;
  const stile = (on) => ({ on, bg: on ? 'var(--card)' : 'var(--bg)', w: on ? 700 : 400 }), mesi = Array.from({ length: 14 }, (_, n) => avanza(oggiM + '-01', 1 - n).slice(0, 7)).slice(0, f.tutti ? 14 : 3), resto = Object.keys(VOCI_S).filter((k) => !dn.some((x) => x.k === k));
  const chiudiM = f.mm;
  return {
    entrata: true, conDesc: !['', null, 'stip'].includes(f.g), quale: [['stip', 'Stipendio'], ['sec', 'Seconda entrata'], ['reg', 'Regalo'], ['una', 'Una volta sola']].map(([k, n]) => ({ n, ...chip(f.g === k), pick: () => sf({ g: k, mm: k === 'stip' && !f.sq ? 'q' : '' }) })),
    conN: ['sec', 'reg', 'una'].includes(f.g), tipoN: { sec: i.modoQuote === 'perc' ? 'Le quote di ogni giorno salgono in proporzione.' : 'Le quote non cambiano: a fine mese decidi dove metterla.', reg: 'Entra nel saldo, non nella potenza di spesa.', una: 'Per esempio una vendita: entra nel saldo, non nella potenza di spesa.' }[f.g] || '',
    stipOn: f.g === 'stip', q: { v: mese ? grande(nomeS(f.sq)) + ' ' + f.sq.slice(0, 4) : nomeS(f.sq) || 'Scegli dal menu', w: f.sq ? 700 : 400, on: chiudiM === 'q', fr: chiudiM === 'q' ? SU_ : GIU_, apri: () => sf({ mm: chiudiM === 'q' ? '' : 'q' }),
      voci: [...mesi.map((k) => ({ $id: k, n: grande(nomeS(k)) + ' ' + k.slice(0, 4), d: stessoStip(k, f.id) ? 'già registrato' : '', ...stile(f.sq === k), pick: () => sf({ sq: k, mm: '' }) })), ...(f.tutti ? [] : [{ $id: 'altro', n: 'Un altro mese…', d: '', ...stile(false), pick: () => sf({ tutti: true }) }]), ...Object.keys(VOCI_S).map((k) => ({ $id: k, n: VOCI_S[k], d: { s7: 'arrivato da solo', arr: 'arrivati da soli', ext: 'da soli' }[k] || 'arrivata da sola', ...stile(f.sq === k), pick: () => sf({ sq: k, mm: '', dn: [] }) }))] },
    dup: !!dup, dupN: dup ? 'Lo stipendio di ' + nomeS(f.sq) + ' c\'è già: ' + eu(dup.centesimi) + ' €, il ' + giornoMese(dup.data) + '. Aprilo per aggiungere il 730 o la tredicesima.' : '', apriDup: () => dup && modifica(dup),
    meseOn: mese && !dup && chiudiM !== 'q', altre: resto.length > 0, dd: { v: dn.length ? 'Aggiungi un\'altra voce' : 'Niente altro', on: chiudiM === 'd', fr: chiudiM === 'd' ? SU_ : GIU_, w: 400, apri: () => sf({ mm: chiudiM === 'd' ? '' : 'd' }),
      voci: [...(dn.length ? [] : [{ $id: 'no', n: 'Niente altro', d: '', ...stile(true), pick: () => sf({ mm: '' }) }]), ...resto.map((k) => ({ $id: k, n: VOCI_S[k], d: '', ...stile(false), pick: () => sf({ mm: '', dn: [...dn, { k, v: '' }] }) }))] },
    dn: dn.map((x, n) => ({ $id: x.k, n: VOCI_S[x.k], v: x.v, set: (e) => sf({ dn: U.f.dn.map((y, m) => (m === n ? { ...y, v: e.target.value } : y)) }), via: () => sf({ dn: dn.filter((y, m) => m !== n) }) })),
    conRis: f.g === 'stip' && !!f.sq && !dup && !chiudiM && imp > 0, ris: sola ? [{ n: 'Nella potenza di spesa', v: '0,00 €' }, { n: 'A parte', v: eu(imp) + ' €' }] : [{ n: 'Nella potenza di spesa', v: eu(Math.max(0, imp - ex)) + ' €' }, ...(ex ? [{ n: 'A parte', v: eu(ex) + ' €' }] : [])],
    risN: sola ? 'Non apre un mese nuovo. A fine mese decidi dove vanno questi soldi.' : ex >= imp ? '! Le voci comprese superano lo stipendio.' : (apreE(f) ? 'Apre il mese nuovo.' : 'Conta nel mese della sua data: ' + (dataValida(f.d) ? giornoMese(f.d) : '—') + '.') + (ex ? ' A fine mese decidi dove vanno i soldi a parte.' : ''),
    dichOn: f.g === 'sec' && !i.funzioniSpente.includes('paga'), dich: [['si', 'Sì'], ['no', 'No']].map(([k, n]) => ({ n, ...chip(f.dich === k), pick: () => sf({ dich: k }) })), conDich: !!f.dich, dichN: f.dich === 'si' ? 'Quando fai i conti del 730 la ritrovi in Tasse.' : 'Resta fuori dai calcoli delle tasse.'
  };
}

// Avviso "Completa la busta paga". Si ricava dalle entrate: un mese nuovo prende il posto di quello prima, e una busta salvata lo chiude
function busteDaFare() {
  const buste = vivi(D.bustePaga), da = aggiungi(oggi(), -60), l = vivi(D.movimenti).filter((m) => m.tipo === 'entrata' && m.data >= da && (eMese(m.voce) || (VOCI_S[m.voce] && m.voce !== 's7'))).sort((a, b) => (a.data < b.data ? 1 : -1)), visti = new Set(), esito = [];
  for (const m of l) {
    const k = eMese(m.voce) ? 'mese' : m.voce, tipo = { mese: 'Mensile', t13: 'Tredicesima', t14: 'Quattordicesima' }[k] || 'Altro', mese = eMese(m.voce) ? m.voce : m.data.slice(0, 7);
    if (visti.has(k)) continue;
    visti.add(k);
    if (buste.some((b) => b.movimento === m.id || (tipo !== 'Altro' && b.tipo === tipo && b.mese === mese))) continue;
    esito.push({ m, tipo, mese, nome: eMese(m.voce) ? nomeS(m.voce) : VOCI_S[m.voce].toLowerCase(), tardi: rinviato('bp-' + m.id) });
  }
  return esito;
}
function vistaBusteDaFare(fun) {
  const v = (x) => ({ $id: x.m.id, n: x.nome, apri: () => { const s7 = (x.m.dentro || []).find((y) => y.k === 's7'); apriBusta({ mov: x.m.id, m: x.mese, t: x.tipo, acc: x.m.data, bonus: '0', netto: eu(x.m.centesimi), esenti: s7 ? eu(s7.c) : '' }); }, dopo: () => rinvia('bp-' + x.m.id, '9999-12-31', 'La trovi più in basso, in una riga') }), l = fun.paga ? busteDaFare() : [];
  return { avB: l.filter((x) => !x.tardi).map(v), avBr: l.filter((x) => x.tardi).map(v) };
}
