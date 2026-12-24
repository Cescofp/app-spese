// MODULO 9: ricorrenze, consigli, buste paga
function avanza(data, mesi, giorno) {
  const [a, m] = data.split('-').map(Number), finale = new Date(Date.UTC(a, m - 1 + mesi + 1, 0)).getUTCDate();
  return new Date(Date.UTC(a, m - 1 + mesi, Math.min(giorno || +data.slice(8), finale))).toISOString().slice(0, 10);
}
const stesso = (a, b) => { a = a.toLowerCase().trim(); b = b.toLowerCase().trim(); return !!a && !!b && (a === b || (Math.min(a.length, b.length) >= 4 && (a.includes(b) || b.includes(a)))); };
// Un movimento paga una ricorrenza: stesso verso, stesso conto, stesso nome, data entro 5 giorni, importo uguale se non è variabile
function paga(m, r) {
  return m.tipo === r.tipo && !m.ricorrenza && Math.abs(giorni(m.data, r.prossima)) <= 5 && (!r.conto || m.conto === r.conto)
    && stesso(m.nome, r.nome) && (r.variabile || m.centesimi === r.centesimi);
}
// Una spesa con lo stesso nome per 2 mesi di fila, con importi diversi al massimo del 10%
function proponiRicorrenza(spese, ricorrenze, nascosti, oggi) {
  const per = new Map();
  for (const m of spese) { const k = m.nome.toLowerCase().trim(); if (k.length > 3) (per.get(k) || per.set(k, []).get(k)).push(m); }
  for (const [k, l] of per) {
    if (nascosti.has('ric-' + k) || ricorrenze.some((r) => stesso(r.nome, k))) continue;
    const s = [...l].sort((a, b) => (a.data < b.data ? 1 : -1)), [u, p] = s;
    if (!p || giorni(u.data, oggi) > 40 || s.filter((x) => x.data.slice(0, 7) === u.data.slice(0, 7)).length > 1) continue;
    const g = giorni(p.data, u.data);
    if (g >= 25 && g <= 36 && Math.abs(u.centesimi - p.centesimi) <= p.centesimi * 0.1) return { chiave: 'ric-' + k, nome: u.nome, centesimi: u.centesimi, conto: u.conto, categoria: u.categoria, prossima: avanza(u.data, 1) };
  }
  return null;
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
// b: progressivi e ultima busta mensile. mesi = buste mensili che mancano, extra = tredicesima e quattordicesima che mancano.
function stimaConguaglio(b, regole) {
  const reddito = b.imponibileAnno + (b.mesi + b.extra) * b.imponibileMese;
  const lorda = irpefLorda(reddito, regole.scaglioni);
  const detrazioni = detrazioneLavoro(reddito, b.giorni) + ulterioreDetrazione(reddito, b.giorni);
  const dovuta = Math.max(0, lorda - detrazioni);
  const mensili = regole.scaglioni.map(([fino, a]) => [fino / 12, a]);
  const trattenuta = b.irpefAnno + b.mesi * b.irpefMese + b.extra * irpefLorda(b.imponibileMese, mensili);
  return { reddito, lorda, detrazioni, dovuta, trattenuta, conguaglio: trattenuta - dovuta, affidabile: reddito > 20000 };
}
// Rimborso possibile con il 730: spese al 19%, altre detrazioni e deduzioni, mai oltre l'IRPEF dovuta
function stima730(d, reddito, dovuta, regole) {
  const spese = (Math.max(0, d.mediche - 129.11) + d.altre) * 0.19;
  const deduzioni = irpefLorda(reddito, regole.scaglioni) - irpefLorda(Math.max(0, reddito - d.deduzioni), regole.scaglioni);
  return Math.min(dovuta, spese + d.detrazioni + deduzioni);
}
// Una paga incassata entro il 12 gennaio appartiene all'anno prima
function annoFiscale(accredito) {
  const [a, m, g] = accredito.split('-').map(Number);
  return m === 1 && g <= 12 ? a - 1 : a;
}
