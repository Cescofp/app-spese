// MODULO 9: ricorrenze e consigli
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
