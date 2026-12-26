// MODULO 9: ricorrenze, consigli, buste paga
function avanza(data, mesi, giorno) {
  const [a, m] = data.split('-').map(Number), finale = new Date(Date.UTC(a, m - 1 + mesi + 1, 0)).getUTCDate();
  return new Date(Date.UTC(a, m - 1 + mesi, Math.min(giorno || +data.slice(8), finale))).toISOString().slice(0, 10);
}
const stesso = (a, b) => { a = a.toLowerCase().trim(); b = b.toLowerCase().trim(); return !!a && !!b && (a === b || (Math.min(a.length, b.length) >= 4 && (a.includes(b) || b.includes(a)))); };
// Un movimento paga una ricorrenza: stesso verso, stesso conto, stesso nome, data entro 5 giorni, importo uguale se non è variabile
function paga(m, r) {
  return m.tipo === r.tipo && !m.ricorrenza && !m.finanziamento && !m.tassa && Math.abs(giorni(m.data, r.prossima)) <= 5 && (!r.conto || m.conto === r.conto)
    && stesso(m.nome, r.nome) && (r.variabile || m.centesimi === r.centesimi);
}
const mediana = (l) => { const s = [...l].sort((a, b) => a - b), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : 0; };
// mesi: dal più recente, ognuno con le sue spese [{ id, nome, categoria, vera, data }]. Importi in centesimi.
function consigliSpese(mesi, categorie, nascosti) {
  const esito = [], ora = mesi[0], prima = mesi.slice(1, 4).filter((m) => m.spese.length);
  if (!ora) return esito;
  const somma = (l) => l.reduce((t, x) => t + x.vera, 0), di = (m, c) => m.spese.filter((x) => x.categoria === c.id);
  for (const c of categorie) {
    const s = somma(di(ora, c)), media = prima.length ? somma(prima.flatMap((m) => di(m, c))) / prima.length : 0;
    if (prima.length === 3 && media && s > media * 1.1 && s > media + 5000) esito.push({ id: 'cresce-' + c.id + '-' + ora.dal, t: c.nome, d: eu(s - media) + ' € in più della media degli ultimi 3 mesi.' });
    const storia = mesi.flatMap((m) => di(m, c)).map((x) => x.vera), med = mediana(storia), mad = mediana(storia.map((x) => Math.abs(x - med)));
    for (const x of di(ora, c)) {
      const strana = storia.length < 8 ? x.vera > 20000 : mad > 0 && 0.6745 * (x.vera - med) / mad > 3.5 && x.vera > 2000;
      if (strana) esito.push({ id: 'insolita-' + x.id, t: 'Spesa insolita', d: x.nome + ', ' + eu(x.vera) + ' €, il ' + giornoMese(x.data) + '. In ' + c.nome + ' di solito spendi circa ' + eu(med) + ' €.' });
    }
    const piccole = (m) => di(m, c).filter((x) => x.vera < 1000).length, mp = prima.length ? prima.reduce((t, m) => t + piccole(m), 0) / prima.length : 0;
    if (!c.essenziale && prima.length === 3 && piccole(ora) >= 5 && piccole(ora) > mp * 1.5) esito.push({ id: 'piccole-' + c.id + '-' + ora.dal, t: 'Piccole spese frequenti', d: c.nome + ': ' + piccole(ora) + ' spese sotto 10 €, contro ' + Math.round(mp) + ' di media.' });
  }
  const nomi = new Set();
  for (const x of ora.spese) {
    const k = x.nome.toLowerCase();
    if (nomi.has(k)) continue;
    nomi.add(k);
    const v = (mesi[1]?.spese || []).filter((y) => y.nome.toLowerCase() === k), qui = ora.spese.filter((y) => y.nome.toLowerCase() === k);
    if (v.length === 1 && qui.length === 1 && x.ricorrenza && x.vera > v[0].vera * 1.05 && x.vera - v[0].vera >= 100) esito.push({ id: 'rincaro-' + x.id, t: x.nome, d: 'Il costo passa da ' + eu(v[0].vera) + ' € a ' + eu(x.vera) + ' €.' });
  }
  return esito.filter((x) => !nascosti.has(x.id)).slice(0, 8);
}

// Regole IRPEF per anno. Ogni anno si aggiunge una riga dopo la verifica sulle fonti ufficiali.
const IRPEF = {
  2026: { scaglioni: [[28000, 23], [50000, 33], [Infinity, 43]] }
};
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
function ulterioreDetrazione(r, giorni) {
  const base = r > 20000 && r <= 32000 ? 1000 : r > 32000 && r <= 40000 ? 1000 * (40000 - r) / 8000 : 0;
  return base * giorni / 365;
}
// Busta paga: conguaglio, 730 e netto dei prossimi mesi. Importi in euro, ogni riga arrotondata al centesimo.
const r2 = (x) => Math.round((x + (x < 0 ? -1e-9 : 1e-9)) * 100) / 100;
const pagaLorda = (r, T) => r2(irpefLorda(r, T.scaglioni));
const aliquotaDi = (r, T) => T.scaglioni.find(([fino]) => r <= fino)[1] / 100;
const pagaLavoro = (r, g) => r2(r <= 15000 ? Math.max(690, detrazioneLavoro(r, g)) : detrazioneLavoro(r, g));
const pagaUlteriore = (r, g) => r2(ulterioreDetrazione(r, g));
// Somma del cuneo fino a 20.000 €, trattamento integrativo fino a 28.000 €
function pagaBonus(lav, r, g, fam, T) {
  const anno = lav * 365 / g, s = r <= 20000 ? lav * (anno <= 8500 ? 0.071 : anno <= 15000 ? 0.053 : 0.048) : 0, d = pagaLavoro(r, g), l = pagaLorda(r, T);
  return r2(s + (r <= 15000 ? (l > d - 75 * g / 365 ? 1200 * g / 365 : 0) : r <= 28000 ? Math.min(1200 * g / 365, Math.max(0, d + fam - l)) : 0));
}
// d.ult = ultima busta mensile, con i totali da gennaio. I mesi che mancano ripetono quella busta, senza le voci di un mese solo.
function calcolaPaga(d, T) {
  const u = d.ult, Y = +u.m.slice(0, 4), mU = +u.m.slice(5), pubb = d.chi === 'noipa' || d.chi === 'ente', fineA = Y + '-12-31', iniA = Y + '-01-01';
  const dal = !d.tutto && d.dal > iniA ? d.dal : iniA, al = !d.tutto && d.al && d.al < fineA ? d.al : fineA, g = Math.max(1, Math.min(365, giorni(dal, al) + 1) - (d.tutto ? 0 : d.nonPag || 0));
  const mFine = +al.slice(5, 7), n = Math.max(0, mFine - mU), passati = Math.max(1, mU - +dal.slice(5, 7) + 1), x13 = mU < mFine || (mU === 12 && !d.ha13) ? (d.ha13 ? 0 : 1) : 0, x14 = d.mens === 14 && mU < 7 && !d.ha14 && mFine > mU ? 1 : 0;
  const est = d.estesa && u.lordo > 0, c = est ? u.contr / u.lordo : 0, vari = est ? u.vari || 0 : 0, impoF = r2(u.impo - vari * (1 - c)), R = r2(u.pImpo + (n + x13 + x14) * impoF), marg = aliquotaDi(R, T), irpefF = r2(Math.max(0, u.irpef - vari * (1 - c) * marg)), irpef13 = r2(pagaLorda(impoF * 12, T) / 12), fam = d.fam || 0;
  const lorda = pagaLorda(R, T), detL = pagaLavoro(R, g), detU = pagaUlteriore(R, g), dovuta = r2(Math.max(0, lorda - detL - detU - fam)), persa = r2(dovuta - (lorda - detL - detU - fam));
  // conguaglio: trattenuta prevista meno dovuta, più i bonus che spettano meno quelli avuti
  const mesi = r2(n * irpefF), extra = r2((x13 + x14) * irpef13), bSp = pagaBonus(R, R, g, fam, T), bAv = r2(u.bonus * (1 + n / passati)), cong = r2(u.pIrpef + mesi + extra - dovuta + bSp - bAv);
  // 730: il 19% delle spese, detrazioni e deduzioni, mai oltre l'IRPEF dovuta. Gli altri redditi aggiungono imposta
  const z = d.s730, netta = r2(Math.max(0, z.mediche - z.rimb)), base = r2(Math.max(0, netta - 129.11)), med = r2(base * 0.19), altre = r2(z.altre * 0.19), ded = r2(lorda - pagaLorda(Math.max(0, R - z.ded), T)), A = z.altri || 0, R2 = r2(R + A), dov2 = r2(Math.max(0, pagaLorda(R2, T) - pagaLavoro(R2, g) - pagaUlteriore(R2, g) - fam)), bon2 = pagaBonus(R, R2, g, fam, T);
  const sconti = r2(med + altre + z.detr + ded), taglio = r2(Math.max(0, sconti - dov2)), peso = A ? r2(dov2 - dovuta + bSp - bon2) : 0, tot730 = r2(sconti - taglio - peso + (A ? z.altriT : 0));
  const o = { Y, g, n, x13, x14, R, lorda, detL, detU, fam, dovuta, persa, mesi, extra, irpefF, irpef13, bSp, bAv, cong, congM: pubb ? (Y + 1) + '-02' : Y + '-12', c, est, netta, base, med, altre, ded, detr: z.detr, sconti, taglio, peso, altriT: A ? z.altriT : 0, tot730, righe: [] };
  if (!est || !u.netto) return o;
  // netto dei prossimi 12 mesi
  const conA = (m) => (pubb ? m >= 3 && m <= 11 : m <= 11), bonM = r2(u.bonus / passati), lordoF = r2(u.lordo - vari), contrF = r2(lordoF * c), qui = conA(mU) ? u.addiz : 0;
  o.altreT = r2(u.lordo + (u.esenti || 0) + bonM - u.contr - u.irpef - qui - u.netto); o.addiz = u.addiz; o.lordoF = lordoF;
  for (let k = 1; k <= 12; k++) {
    const m0 = mU + k - 1, y = Y + Math.floor(m0 / 12), m = m0 % 12 + 1, key = y + '-' + String(m).padStart(2, '0'), v = [['Lordo', lordoF], ['Contributi', -contrF], ['IRPEF', -irpefF]], extraV = [];
    if (!d.tutto && d.al && key > d.al.slice(0, 7)) break;
    if (conA(m) && u.addiz) v.push(['Addizionali regionale e comunale', -u.addiz]);
    if (Math.abs(o.altreT) >= 0.01) v.push([o.altreT > 0 ? 'Altre trattenute' : 'Altre voci', -o.altreT]);
    if (bonM) v.push(['Bonus', bonM]);
    if (key === o.congM && Math.abs(cong) >= 0.01) v.push(['Conguaglio ' + Y, cong]);
    if (y === Y + 1 && m === z.mese && Math.abs(tot730) >= 0.01) v.push([tot730 > 0 ? 'Rimborso 730' : '730 da pagare', tot730]);
    const impo13 = r2(lordoF - contrF), net13 = r2(impo13 - irpef13), sotto13 = [['Lordo', lordoF], ['Contributi', -contrF], ['IRPEF, senza detrazioni', -irpef13]];
    if (m === 12 && (y > Y || x13)) extraV.push(['Tredicesima', net13, sotto13]);
    if (m === 7 && d.mens === 14 && (y > Y || x14)) extraV.push(['Quattordicesima', net13, sotto13]);
    const p = d.premio;
    if (p && p.lordo > 0 && p.m === key) { // premio: tassa ridotta fino al limite dell'anno, il resto come lo stipendio
      const cp = r2(p.lordo * c), im = r2(p.lordo - cp), aliq = p.tassa === 'n' ? marg : p.tassa / 100, posto = p.tassa === 15 ? Math.max(0, (pubb ? 800 : 1500) - (p.usati || 0)) : im, rid = Math.min(im, posto), t1 = r2(rid * aliq), t2 = r2((im - rid) * marg);
      extraV.push(['Premio o compensi extra', r2(im - t1 - t2), [['Lordo', p.lordo], ['Contributi', -cp], ['Tassa al ' + String(r2(aliq * 100)).replace('.', ',') + '%', -t1], ...(t2 ? [['Tassa al ' + r2(marg * 100) + '%, sulla parte oltre il limite', -t2]] : [])]]);
    }
    const netto = r2(v.reduce((t, w) => t + w[1], 0));
    o.righe.push({ key, m, y, v, netto, extra: extraV, tutto: r2(netto + extraV.reduce((t, w) => t + w[1], 0)), senzaA: !conA(m) && u.addiz > 0, conCong: key === o.congM, con730: y === Y + 1 && m === z.mese && Math.abs(tot730) >= 0.01 });
  }
  return o;
}
// Una paga incassata entro il 12 gennaio appartiene all'anno prima
function annoFiscale(accredito) {
  const [a, m, g] = accredito.split('-').map(Number);
  return m === 1 && g <= 12 ? a - 1 : a;
}
// Il mese che conta per le tasse è quello in cui la paga arriva. Entro il giorno 12 vale ancora il mese prima
function mesePagato(b) {
  const a = dataValida(b.accredito) ? b.accredito : b.mese + '-15';
  return a.slice(0, 7) > b.mese && +a.slice(8) <= 12 ? avanza(a.slice(0, 7) + '-01', -1).slice(0, 7) : a.slice(0, 7);
}
