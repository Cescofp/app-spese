// p: valori già letti come numeri. puro = true calcola senza costi e tasse.
function simula(p, puro) {
  const S = p.str.filter((x) => x.w > 0), W = S.reduce((t, x) => t + x.w, 0) || 1;
  const M = p.anni * 12, V = S.map(() => 0), B = S.map(() => 0), fl = Array(M + 1).fill(0), anni = [];
  const c = { banca: 0, prod: 0, bollo: 0, tasse: 0 };
  let vers = 0, cassa = 0;
  const k = puro ? 0 : 1, som = () => V.reduce((a, b) => a + b, 0);
  const vendi = () => {
    let netto = 0, tax = 0, com = 0;
    S.forEach((x, i) => {
      const q = V[i] > 0 ? Math.min(V[i], k * (p.fix + V[i] * p.pct / 100)) : 0, t = k * Math.max(0, V[i] - B[i]) * x.x / 100;
      com += q; tax += t; netto += V[i] - q - t;
    });
    return { netto, tax, com };
  };
  if (!S.length) return { netto: 0, vers: 0, cassa: 0, tir: 0, c, anni: [[0, 0, 0]] };
  anni.push([0, p.cap, p.cap]);
  for (let m = 0; m < M; m++) {
    const y = Math.floor(m / 12), n = (m === 0 ? p.cap : 0) + (m % p.freq === 0 ? p.ver * Math.pow(1 + p.aum / 100, y) : 0);
    if (n > 0) {
      const q = Math.min(n, k * (p.fix * S.length + n * p.pct / 100));
      c.banca += q; vers += n; fl[m] -= n;
      S.forEach((x, i) => { V[i] += (n - q) * x.w / W; B[i] += (n - q) * x.w / W; });
    }
    S.forEach((x, i) => {
      const R = y + 1 === p.neg ? p.per : x.r, acc = x.p === 'acc';
      V[i] *= Math.pow(Math.max(0, 1 + (acc ? R : R - x.d) / 100), 1 / 12);
      const q = k * V[i] * (1 - Math.pow(1 - Math.min(99, x.t) / 100, 1 / 12));
      V[i] -= q; c.prod += q;
      if (!acc && x.d > 0) {
        const g = V[i] * x.d / 1200, t = k * g * x.x / 100;
        c.tasse += t;
        if (x.p === 'rei') { V[i] += g - t; B[i] += g - t; } else { cassa += g - t; fl[m + 1] += g - t; }
      }
    });
    if ((m + 1) % 12 === 0) {
      const T = som(), b = k * T * p.bol / 100, a = Math.min(Math.max(0, T - b), k * p.can);
      if (T > 0) S.forEach((x, i) => { const f = (T - b - a) / T; V[i] *= f; B[i] *= f; });
      c.bollo += b; c.banca += a;
      anni.push([y + 1, vers, vendi().netto + cassa]);
    }
  }
  const f = vendi(); c.tasse += f.tax; c.banca += f.com; fl[M] += f.netto;
  let lo = -0.9, hi = 1;
  const van = (r) => fl.reduce((t, x, i) => t + x / Math.pow(1 + r, i / 12), 0);
  for (let i = 0; i < 80; i++) { const h = (lo + hi) / 2; if (van(h) > 0) lo = h; else hi = h; }
  return { netto: f.netto + cassa, vers, cassa, tir: vers ? lo * 100 : 0, c, anni };
}
