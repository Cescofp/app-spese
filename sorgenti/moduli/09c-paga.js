// MODULO 9c: calcoli della paga. Importi in euro, ogni riga arrotondata al centesimo. Non leggono e non cambiano i dati
// Regole IRPEF per anno. Ogni anno si aggiunge una riga dopo la verifica sulle fonti ufficiali.
const IRPEF = {
  2026: { scaglioni: [[28000, 23], [50000, 33], [Infinity, 43]] }
};
const regoleIrpef = (anno) => (IRPEF[anno] ? anno : Math.max(...Object.keys(IRPEF).map(Number)));
// Ogni lavoro ha le sue regole. cong = mese del conguaglio, add = mesi con le addizionali, feste = la domenica festiva è pagata in più, mens = mensilità possibili,
// rid = tasse ridotte possibili, lim = quanto può avere il 15% in un anno, cuneo = spettano gli sconti per i dipendenti, det = quale detrazione
const LAVORI = {
  priv: { n: 'Azienda privata', d: 'Impiegato, operaio, apprendista, dirigente', ic: 'azienda', cong: 12, add: [1, 11], feste: true, mens: [13, 14], rid: [1, 5, 15], lim: 1500, tfr: true, ferie: true, contr: true, irpef: true, cuneo: true, nota: 'Tasse a fine anno di solito a dicembre. Regione e Comune da gennaio a novembre.' },
  noipa: { n: 'Scuola o Stato, con NoiPA', d: 'Docenti, ATA, ministeri', ic: 'scuola', cong: 2, add: [3, 11], feste: false, mens: [13], rid: [15], lim: 800, tfr: false, ferie: false, contr: true, irpef: true, cuneo: true, pubb: true, nota: 'Tasse a fine anno a febbraio. Regione e Comune da marzo a novembre. Sul cedolino non ci sono ferie e TFR maturato.' },
  ente: { n: 'Comune, sanità, altro ente', d: 'Il cedolino è del tuo ente', ic: 'comune', cong: 2, add: [3, 11], feste: false, mens: [13], rid: [15], lim: 800, tfr: false, ferie: true, contr: true, irpef: true, cuneo: true, pubb: true, nota: 'Tasse a fine anno tra dicembre e febbraio, secondo l\'ente: qui conto febbraio.' },
  edile: { n: 'Operaio edile', d: 'Ferie e tredicesima dalla Cassa Edile', ic: 'edile', cong: 12, add: [1, 11], feste: false, mens: [12], rid: [1, 5, 15], lim: 1500, tfr: true, ferie: false, contr: true, irpef: true, cuneo: true, nota: 'Ferie e tredicesima arrivano dalla Cassa Edile, non in busta: quando le ricevi, segnale come entrata.' },
  agenz: { n: 'Agenzia, a chiamata, a giornata', d: 'Ferie e tredicesima spesso già nella paga', ic: 'agenz', cong: 12, add: [1, 11], feste: false, mens: [12, 13], rid: [1, 5, 15], lim: 1500, tfr: true, ferie: false, contr: true, irpef: true, cuneo: true, varia: true, nota: 'Le ore cambiano: la previsione ripete l\'ultimo mese ed è solo indicativa.' },
  domest: { n: 'Colf, badante, baby sitter', d: 'La famiglia non trattiene le tasse', ic: 'domest', cong: 0, add: null, feste: false, mens: [13], rid: [], lim: 0, tfr: true, ferie: true, contr: true, irpef: false, cuneo: true, nota: 'Sul prospetto non ci sono tasse: le paghi tu con il 730. L\'app stima quanto.' },
  collab: { n: 'Collaboratore o tirocinio', d: 'Niente ferie, tredicesima e TFR', ic: 'collab', cong: 12, add: [1, 11], feste: false, mens: [12], rid: [], lim: 0, tfr: false, ferie: false, contr: true, irpef: true, cuneo: false, nota: 'Un terzo dei contributi lo paghi tu. Non maturi ferie, tredicesima e TFR.' },
  pens: { n: 'Pensione', d: 'INPS o altra cassa', ic: 'pens', cong: 2, add: [1, 11], feste: false, mens: [13, 14], rid: [], lim: 0, tfr: false, ferie: false, contr: false, irpef: true, cuneo: false, det: 'pens', nota: 'Tasse a fine anno tra gennaio e febbraio. La quattordicesima arriva a luglio, solo sotto un certo reddito.' }
};
const lavoroDi = (chi) => LAVORI[chi] || { ...LAVORI.priv, n: 'Da scegliere', d: 'Scegli il tuo lavoro', strano: true };

function irpefLorda(reddito, scaglioni) {
  let da = 0, tot = 0;
  for (const [fino, aliquota] of scaglioni) {
    tot += Math.max(0, Math.min(reddito, fino) - da) * aliquota / 100;
    da = fino;
  }
  return tot;
}
function detrazioneLavoro(r, giorni) {
  const base = r <= 15000 ? 1955 : r <= 28000 ? 1910 + 1190 * (28000 - r) / 13000 : r <= 50000 ? 1910 * (50000 - r) / 22000 : 0;
  return base * giorni / 365 + (r > 25000 && r <= 35000 ? 65 : 0);
}
function detrazionePensione(r, giorni) {
  const base = r <= 8500 ? 1955 : r <= 28000 ? 700 + 1255 * (28000 - r) / 19500 : r <= 50000 ? 700 * (50000 - r) / 22000 : 0;
  return base * giorni / 365 + (r > 25000 && r <= 29000 ? 50 : 0);
}
function ulterioreDetrazione(r, giorni) {
  const base = r > 20000 && r <= 32000 ? 1000 : r > 32000 && r <= 40000 ? 1000 * (40000 - r) / 8000 : 0;
  return base * giorni / 365;
}
const r2 = (x) => Math.round((x + (x < 0 ? -1e-9 : 1e-9)) * 100) / 100;
const pagaLorda = (r, T) => r2(irpefLorda(Math.max(0, r), T.scaglioni));
const aliquotaDi = (r, T) => T.scaglioni.find(([fino]) => r <= fino)[1] / 100;
const pagaLavoro = (r, g, L) => (L && L.det === 'pens' ? r2(r <= 8500 ? Math.max(713, detrazionePensione(r, g)) : detrazionePensione(r, g)) : r2(r <= 15000 ? Math.max(690, detrazioneLavoro(r, g)) : detrazioneLavoro(r, g)));
const pagaUlteriore = (r, g, L) => (L && !L.cuneo ? 0 : r2(ulterioreDetrazione(r, g)));
// Somma del cuneo fino a 20.000 €, trattamento integrativo fino a 28.000 €
function pagaBonus(lav, r, g, fam, T, L) {
  if (L && L.det === 'pens') return 0;
  const anno = lav * 365 / g, s = r <= 20000 && !(L && !L.cuneo) ? lav * (anno <= 8500 ? 0.071 : anno <= 15000 ? 0.053 : 0.048) : 0, d = pagaLavoro(r, g), l = pagaLorda(r, T);
  return r2(s + (r <= 15000 ? (l > d - 75 * g / 365 ? 1200 * g / 365 : 0) : r <= 28000 ? Math.min(1200 * g / 365, Math.max(0, d + fam - l)) : 0));
}

// Feste che cadono di domenica: chi è pagato a mese prende un giorno in più. Il 4 novembre si celebra sempre la prima domenica
const FESTE = ['01-01', '01-06', '04-25', '05-01', '06-02', '08-15', '10-04', '11-01', '12-08', '12-25', '12-26'];
function festeDomenica(a, m) {
  const l = FESTE.filter((d) => +d.slice(0, 2) === m && !(d === '10-04' && a < 2026) && new Date(Date.UTC(a, m - 1, +d.slice(3))).getUTCDay() === 0).map((d) => +d.slice(3) + ' ' + MESI[m - 1]);
  if (m === 11) l.push('4 novembre');
  return l;
}
const giorniMese = (a, m) => new Date(Date.UTC(a, m, 0)).getUTCDate();

// Il mese normale: l'ultima busta senza quello che vale solo quel mese (straordinari, feste, arretrati, assenze, conguaglio)
function meseNormale(u, T) {
  const a = +u.m.slice(0, 4), m = +u.m.slice(5), c = u.lordo > 0 ? u.contr / u.lordo : 0, solo = (u.vari || 0) - (u.meno || 0), lordo = r2(u.lordo - (u.rid || 0) - solo), impo = r2(u.impo - solo * (1 - c));
  const lorda = r2(pagaLorda(impo * 12, T) / 12), marg = aliquotaDi(Math.max(0, impo * 12), T), irpef = r2(Math.max(0, u.irpef + (u.cong || 0) - solo * (1 - c) * marg));
  return { a, m, c, lordo, impo, irpef, marg, lorda, det: r2(lorda - irpef), g: giorniMese(a, m) };
}
// Un mese futuro: stesso lordo, sconto sui giorni del mese, feste di domenica pagate in più
function prevediMese(N, a, m, T, feste, aum) {
  const key = a + '-' + String(m).padStart(2, '0'), su = aum && aum.lordo > 0 && aum.m && key >= aum.m ? aum.lordo - N.lordo : 0, f = feste ? festeDomenica(a, m) : [], base = N.lordo + su, ex = r2(base / 26 * f.length), lordo = r2(base + ex), piu = (su + ex) * (1 - N.c);
  const contr = r2(lordo * N.c), impo = r2(N.impo + piu), g = giorniMese(a, m), det = N.det > 0 ? r2(N.det * g / N.g) : N.det, irpef = r2(Math.max(0, r2(pagaLorda(impo * 12, T) / 12) - det));
  return { key, a, m, lordo, contr, impo, irpef, det, f, ex, exN: r2(ex * (1 - N.c) * (1 - N.marg)), su, suN: r2(su * (1 - N.c) * (1 - N.marg)), g };
}

// 730: una voce per ogni spesa. Tutto entra nello stesso conto e non supera mai l'IRPEF dovuta
const LIMITI730 = { franchigia: 129.11, mutuo: 4000, scuola: 1000, altre: Infinity, pens: 5300 };
function affitto730(tipo, r) {
  if (tipo === 'giovani') return r <= 15493.71 ? 991.6 : 0;
  if (tipo === 'conc') return r <= 15493.71 ? 495.8 : r <= 30987.41 ? 247.9 : 0;
  if (tipo === 'libero') return r <= 15493.71 ? 300 : r <= 30987.41 ? 150 : 0;
  return 0;
}
function voci730(z, R, T) {
  const netta = r2(Math.max(0, (z.mediche || 0) - (z.rimb || 0))), base = r2(Math.max(0, netta - LIMITI730.franchigia)), med = r2(base * 0.19), casa = r2((z.casa || 0) * (z.casaP || 50) / 1000), mutuo = r2(Math.min(z.mutuo || 0, LIMITI730.mutuo) * 0.19), scuola = r2((z.scuola || 0) * 0.19), affitto = affitto730(z.affitto, R), altre = r2((z.altre || 0) * 0.19), detr = z.detr || 0;
  const dedT = Math.min(z.pens || 0, LIMITI730.pens) + (z.ded || 0), dPens = r2(pagaLorda(R, T) - pagaLorda(R - Math.min(z.pens || 0, LIMITI730.pens), T)), ded = r2(pagaLorda(R, T) - pagaLorda(R - dedT, T));
  return { netta, base, med, casa, mutuo, scuola, affitto, altre, detr, pens: dPens, ded: r2(ded - dPens), sconti: r2(med + casa + mutuo + scuola + affitto + altre + detr + ded) };
}

// d.ult = l'ultima busta normale, d.tot = totali dell'anno. I mesi che mancano ripetono il mese normale con i loro giorni e le loro feste
function calcolaPaga(d, T) {
  const L = lavoroDi(d.chi), u = d.ult, Y = d.anno, mU = d.mese, fineA = Y + '-12-31', iniA = Y + '-01-01', N = meseNormale(u, T);
  const dal = !d.tutto && d.dal > iniA ? d.dal : iniA, al = !d.tutto && d.al && d.al < fineA ? d.al : fineA, g = Math.max(1, Math.min(365, giorni(dal, al) + 1) - (d.tutto ? 0 : d.nonPag || 0));
  const mFine = +al.slice(5, 7), n = Math.max(0, mFine - mU), passati = Math.max(1, mU - +dal.slice(5, 7) + 1), con13 = d.mens >= 13, x13 = con13 && (mU < mFine || mU === 12) && !d.ha13 ? 1 : 0, x14 = d.mens === 14 && mU < 7 && !d.ha14 && mFine > mU ? 1 : 0;
  const mancano = Array.from({ length: n }, (_, k) => prevediMese(N, Y, mU + k + 1, T, d.feste, d.aum)), somma_ = (k) => r2(mancano.reduce((t, x) => t + x[k], 0));
  const R = r2(d.tot.impo + somma_('impo') + (x13 + x14) * N.impo), irpef13 = N.lorda, fam = d.fam || 0;
  const lorda = pagaLorda(R, T), detL = pagaLavoro(R, g, L), detU = pagaUlteriore(R, g, L), dovuta = r2(Math.max(0, lorda - detL - detU - fam)), persa = r2(dovuta - (lorda - detL - detU - fam));
  // conguaglio: trattenuta prevista meno dovuta, più i bonus che spettano meno quelli avuti
  const mesi = L.irpef ? somma_('irpef') : 0, extra = L.irpef ? r2((x13 + x14) * irpef13) : 0, bSp = pagaBonus(R, R, g, fam, T, L), bAv = r2(d.tot.bonus * (1 + n / passati)), tutto_ = r2(d.tot.irpef + mesi + extra - dovuta + bSp - bAv), cong = L.irpef ? tutto_ : 0;
  // 730
  const z = d.s730, w = voci730(z, R, T), A = z.altri || 0, RT = r2(R + A), dov2 = r2(Math.max(0, pagaLorda(RT, T) - pagaLavoro(RT, g, L) - pagaUlteriore(RT, g, L) - fam)), bon2 = pagaBonus(R, RT, g, fam, T, L);
  const taglio = r2(Math.max(0, w.sconti - dov2)), peso = A ? r2(dov2 - dovuta + bSp - bon2) : 0, daPagare = L.irpef ? 0 : tutto_, tot730 = r2(w.sconti - taglio - peso + (A ? z.altriT || 0 : 0) + daPagare);
  return { L, N, Y, g, n, x13, x14, R, lorda, detL, detU, fam, dovuta, persa, mesi, extra, irpef13, mancano, bSp, bAv, cong, congM: L.cong === 12 ? Y + '-12' : L.cong ? (Y + 1) + '-0' + L.cong : '', w, taglio, peso, altriT: A ? z.altriT || 0 : 0, daPagare, tot730, dov2 };
}
// Il netto mese per mese, dal mese dopo l'ultima busta. d.rimborsi = 730 attesi in busta { 'AAAA-MM': euro }
function nettiFuturi(d, o, T) {
  const { L, N, Y } = o, u = d.ult, l = [], conA = (m) => !!L.add && m >= L.add[0] && m <= L.add[1], bonM = r2(d.tot.bonus / Math.max(1, d.mese)), inA = conA(N.m) ? u.addiz : 0, solo = (u.vari || 0) - (u.meno || 0);
  if (!(u.lordo > 0) || !u.netto) return l;
  // quello che resta tra lordo e netto si ripete: mensa, sindacato, prestiti. Sotto un euro è solo arrotondamento
  let altre = r2(u.lordo + (u.esenti || 0) + bonM - u.contr - u.irpef - (u.ridT || 0) - inA - u.netto); if (Math.abs(altre) < 1) altre = 0;
  const norm = r2(N.lordo - r2(N.lordo * N.c) - r2(Math.max(0, N.lorda - (N.det > 0 ? N.det * 30.4 / N.g : N.det))) - (u.addiz || 0) - altre + bonM), tondo = (x) => (d.interi ? Math.round(x) : r2(x));
  o.norm = tondo(norm); o.altre = altre; o.bonM = bonM;
  for (let k = 1; k <= 24; k++) {
    const t0 = N.a * 12 + N.m - 1 + k + d.salta, a = Math.floor(t0 / 12), m = t0 % 12 + 1, key = a + '-' + String(m).padStart(2, '0');
    if (k > 12 && !Object.keys(d.rimborsi).some((x) => x >= key)) break;
    if (!d.tutto && d.al && key > d.al.slice(0, 7)) break;
    const x = prevediMese(N, a, m, T, d.feste, d.aum), ad = conA(m) ? u.addiz || 0 : 0, cg = key === o.congM && Math.abs(o.cong) >= 0.01 ? o.cong : 0, s7 = d.rimborsi[key] || 0, extra = [];
    const irpef = L.irpef ? x.irpef : 0, netto = tondo(x.lordo - x.contr - irpef - ad - altre + bonM + cg + s7), v = [['Lordo', x.lordo], ...(x.contr ? [['Contributi', -x.contr]] : []), ...(irpef ? [['IRPEF', -irpef]] : []), ...(ad ? [['Regione e Comune', -ad]] : []), ...(altre ? [[altre > 0 ? 'Altre trattenute' : 'Altre voci', -altre]] : []), ...(bonM ? [['Bonus', bonM]] : []), ...(cg ? [['Tasse a fine anno', cg]] : []), ...(s7 ? [[s7 > 0 ? 'Rimborso del 730' : '730 da pagare', s7]] : [])];
    const im13 = r2(x.lordo - x.ex - r2((x.lordo - x.ex) * N.c)), t13 = L.irpef ? r2(pagaLorda((N.impo + x.su * (1 - N.c)) * 12, T) / 12) : 0, net13 = tondo(im13 - t13), sotto13 = [['Lordo', r2(x.lordo - x.ex)], ...(N.c ? [['Contributi', -r2((x.lordo - x.ex) * N.c)]] : []), ...(t13 ? [['IRPEF, senza sconti', -t13]] : [])];
    if (d.mens >= 13 && m === 12 && (a > Y || o.x13)) extra.push(['Tredicesima', net13, sotto13]);
    if (d.mens === 14 && m === 7 && (a > Y || o.x14)) extra.push(['Quattordicesima', net13, sotto13]);
    const p = d.premio;
    if (p && p.lordo > 0 && p.m === key) { // premio: tassa ridotta fino al limite dell'anno, il resto come lo stipendio
      const cp = r2(p.lordo * N.c), im = r2(p.lordo - cp), al_ = p.tassa === 'n' ? N.marg : p.tassa / 100, posto = p.tassa === 15 ? Math.max(0, (L.lim || 1500) - (p.usati || 0)) : im, rid = Math.min(im, posto), t1 = r2(rid * al_), t2 = r2((im - rid) * N.marg);
      extra.push(['Premio o compensi extra', r2(im - t1 - t2), [['Lordo', p.lordo], ['Contributi', -cp], ['Tassa al ' + String(r2(al_ * 100)).replace('.', ',') + '%', -t1], ...(t2 ? [['Tassa al ' + r2(N.marg * 100) + '%, sulla parte oltre il limite', -t2]] : [])]]);
    }
    const dg = N.det > 0 ? r2(x.det - N.det * 30.4 / N.g) : 0, cause = [...(!ad && u.addiz ? [['Niente Regione e Comune', u.addiz]] : []), ...(x.f.length ? [[x.f.join(' e ') + ' di domenica', x.exN]] : []), ...(x.su ? [['Aumento di stipendio', x.suN]] : []), ...(Math.abs(dg) >= 5 ? [['Mese di ' + x.g + ' giorni', dg]] : []), ...(cg ? [['Tasse a fine anno', cg]] : []), ...(s7 ? [[s7 > 0 ? 'Rimborso del 730' : '730 da pagare', s7]] : [])];
    l.push({ key, a, m, v, netto, puro: r2(netto - cg - s7), extra, tutto: r2(netto + extra.reduce((t, y) => t + y[1], 0)), cause, x, irpef, ad, cg, s7 });
  }
  return l;
}
// Quanto sbaglia la previsione: la rifaccio sui mesi passati e la confronto con le buste vere. Restituisce lo scarto di mezzo
function scartoPrevisione(buste, T, L, feste, interi) {
  const s = [];
  for (let k = 1; k < buste.length; k++) {
    const p = buste[k - 1], v = buste[k], t0 = +p.m.slice(0, 4) * 12 + +p.m.slice(5);
    if (Math.floor(t0 / 12) + '-' + String(t0 % 12 + 1).padStart(2, '0') !== v.m || !(p.lordo > 0) || !p.netto || !v.netto || !(p.contr >= 0)) continue;
    const N = meseNormale(p, T), a = +v.m.slice(0, 4), m = +v.m.slice(5), conA = (q) => !!L.add && q >= L.add[0] && q <= L.add[1], x = prevediMese(N, a, m, T, feste);
    const altre = r2(p.lordo + (p.esenti || 0) - p.contr - p.irpef - (p.ridT || 0) - (conA(N.m) ? p.addiz : 0) - p.netto), n = x.lordo - x.contr - (L.irpef ? x.irpef : 0) - (conA(m) ? p.addiz || v.addiz : 0) - (Math.abs(altre) < 1 ? 0 : altre);
    s.push(Math.abs((interi ? Math.round(n) : n) - (v.netto - (v.esenti || 0) - (v.cong || 0))));
  }
  s.sort((a, b) => a - b);
  return s.length < 3 ? null : { mezzo: s[Math.floor(s.length / 2)], quanti: s.length };
}

// Per le tasse conta l'anno della busta. Eccezione di legge: la busta di dicembre pagata dopo il 12 gennaio vale nell'anno nuovo
function meseFisco(b) {
  const a = +b.mese.slice(0, 4);
  return b.mese.slice(5) === '12' && dataValida(b.accredito) && b.accredito > (a + 1) + '-01-12' ? (a + 1) + '-01' : b.mese;
}
