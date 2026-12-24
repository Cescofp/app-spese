// MODULO 11: motore delle schermate
// Le schermate sono scritte in HTML nel blocco <template id="schermate">. Il motore sostituisce {{nome}} con i valori,
// ripete i blocchi <sc-for>, mostra i blocchi <sc-if> e aggiorna solo quello che cambia.
const SEGNO = /\{\{\s*([\w$.]+)\s*\}\}/g, SOLO = /^\{\{\s*([\w$.]+)\s*\}\}$/;
function cerca(ambito, percorso) { let v = ambito; for (const p of percorso.split('.')) { if (v == null) return undefined; v = v[p]; } return v; }
function valore(testo, ambito) {
  const solo = SOLO.exec(testo);
  return solo ? cerca(ambito, solo[1]) : testo.replace(SEGNO, (_, p) => { const v = cerca(ambito, p); return v == null || v === false ? '' : v; });
}
let contaNodi = 0;
function numera(n) { n.__n = ++contaNodi; for (const f of n.childNodes) numera(f); return n; }
const PEZZI = {};
function disegna(nodo, ambito, padre) {
  for (const n of nodo.childNodes) {
    if (n.nodeType === 3) {
      const t = n.data.includes('{{') ? valore(n.data, ambito) : n.data;
      if (t == null || t === false || t === '' || (!n.data.includes('{{') && /^\s*\n\s*$/.test(t))) continue;
      const x = document.createTextNode(t); x.__k = ambito.$k + '.' + n.__n; padre.appendChild(x); continue;
    }
    if (n.nodeType !== 1) continue;
    const nome = n.localName;
    if (nome === 'sc-if') { const v = valore(n.getAttribute('value'), ambito); if (v) disegna(n, ambito, padre); continue; }
    if (nome === 'sc-for') {
      const come = n.getAttribute('as');
      (valore(n.getAttribute('list'), ambito) || []).forEach((x, i) => { const a = Object.create(ambito); a[come] = x; a.$k = ambito.$k + '.' + n.__n + '-' + (x && x.$id || i); disegna(n, a, padre); });
      continue;
    }
    if (nome === 'usa') {
      const a = Object.create(ambito);
      for (const { name, value } of n.attributes) a[name] = valore(value, ambito);
      a.$k = ambito.$k + '.' + n.__n;
      disegna(PEZZI[n.getAttribute('pezzo')], a, padre); continue;
    }
    const x = document.createElementNS(n.namespaceURI, nome);
    x.__k = ambito.$k + '.' + n.__n; x.__az = {};
    for (const { name, value } of n.attributes) {
      const v = value.includes('{{') ? valore(value, ambito) : value;
      if (name.startsWith('on')) x.__az[name.slice(2)] = v;
      else if (name === 'value') x.__v = v == null ? '' : String(v);
      else if (name === 'disabled') { if (v) x.setAttribute(name, ''); }
      else if (v != null && !(v === false && !name.startsWith('aria-'))) x.setAttribute(name, v);
    }
    if (nome === 'input') x.__k += x.type; // un campo che cambia tipo è un campo nuovo, con il suo ascoltatore
    disegna(n, ambito, x);
    padre.appendChild(x);
  }
}
function ascolta(x) { // un solo ascoltatore per evento: legge sempre l'azione più recente
  if (x.__ok) return;
  x.__ok = true;
  const via = (nome, ev) => (e) => { const f = x.__az[nome]; if (typeof f === 'function') f(ev ? ev(e) : e); };
  if (x.localName === 'input') {
    const data = /^(date|month)$/.test(x.type);
    if (x.type === 'file') x.addEventListener('change', via('change'));
    else if (data) x.addEventListener('change', (e) => { const v = x.value; if (!v || +v.slice(0, 4) >= 1990) via('change')(e); });
    else x.addEventListener('input', via('change'));
    if (data) x.addEventListener('blur', () => ridisegna());
  }
  if (x.__az.click !== undefined) x.addEventListener('click', via('click'));
}
function finisci(x) { // nodo appena creato
  if (x.nodeType !== 1) return;
  if (x.localName === 'input' && x.type !== 'file') x.value = x.__v ?? '';
  ascolta(x);
  for (const f of x.childNodes) finisci(f);
}
function allinea(v, n) {
  if (v.nodeType === 3) { if (v.data !== n.data) v.data = n.data; return; }
  for (const { name } of [...v.attributes]) if (!n.hasAttribute(name)) v.removeAttribute(name);
  for (const { name, value } of n.attributes) if (v.getAttribute(name) !== value) v.setAttribute(name, value);
  v.__az = n.__az;
  if (v.localName === 'input' && v.type !== 'file' && v.value !== n.__v && !(document.activeElement === v && /^(date|month)$/.test(v.type))) v.value = n.__v ?? '';
  allineaFigli(v, n);
}
function allineaFigli(v, n) {
  const nuovi = [...n.childNodes], chiavi = new Set(nuovi.map((x) => x.__k)), vecchi = new Map();
  for (const x of [...v.childNodes]) { if (chiavi.has(x.__k) && !vecchi.has(x.__k)) vecchi.set(x.__k, x); else x.remove(); }
  let qui = v.firstChild;
  for (const y of nuovi) {
    const x = vecchi.get(y.__k);
    if (!x) { v.insertBefore(y, qui); finisci(y); continue; }
    if (x === qui) qui = qui.nextSibling; else v.insertBefore(x, qui);
    allinea(x, y);
  }
}
let inAttesa = false, dopoDisegno = [];
function ridisegna(poi) {
  if (poi) dopoDisegno.push(poi);
  if (inAttesa) return;
  inAttesa = true;
  requestAnimationFrame(() => {
    inAttesa = false;
    const n = document.createElement('div'), ambito = vista();
    ambito.$k = 'r';
    disegna(PEZZI.schermate, ambito, n);
    allineaFigli(document.getElementById('app'), n);
    const l = dopoDisegno; dopoDisegno = []; l.forEach((f) => f());
  });
}
