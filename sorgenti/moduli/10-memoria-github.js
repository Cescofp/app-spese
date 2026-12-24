// MODULO 10: password, memoria cifrata e sincronizzazione con GitHub
const b64 = (u) => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
const daB64 = (t) => Uint8Array.from(atob(t.replace(/\s/g, '')), (c) => c.charCodeAt(0));
const utf8 = (t) => new TextEncoder().encode(t);

// Memoria del browser. Ogni accesso può fallire: in quel caso l'app lo dice.
const memoria = {
  leggi(k) { try { return localStorage.getItem('spese.' + k); } catch { return null; } },
  scrivi(k, v) { try { localStorage.setItem('spese.' + k, v); return true; } catch { return false; } },
  togli(k) { try { localStorage.removeItem('spese.' + k); } catch { /* niente da togliere */ } },
  funziona() { const ok = this.scrivi('prova', '1') && this.leggi('prova') === '1'; this.togli('prova'); return ok; }
};

// Cassaforte. Una chiave casuale cifra i dati. La password apre solo la chiave casuale:
// così si può cambiare la password senza riscrivere i dati.
const GIRI = 600000;
const puoCifrare = () => !!(window.crypto && crypto.subtle);
const caso = (n) => crypto.getRandomValues(new Uint8Array(n));
let CHIAVE = null; // vive solo nella memoria della pagina aperta, mai sul dispositivo
async function daPassword(password, sale, giri) {
  const m = await crypto.subtle.importKey('raw', utf8(password.normalize('NFKC')), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sale, iterations: giri }, m, { name: 'AES-GCM', length: 256 }, false, ['wrapKey', 'unwrapKey']);
}
async function chiudiCassaforte(password, chiave) {
  const sale = caso(16), iv = caso(12), k = await daPassword(password, sale, GIRI);
  const busta = new Uint8Array(await crypto.subtle.wrapKey('raw', chiave, k, { name: 'AES-GCM', iv }));
  return memoria.scrivi('cassaforte', JSON.stringify({ v: 1, giri: GIRI, sale: b64(sale), iv: b64(iv), chiave: b64(busta) }));
}
async function apriCassaforte(password, perCambio = false) { // errore se la password è sbagliata
  const c = JSON.parse(memoria.leggi('cassaforte')), k = await daPassword(password, daB64(c.sale), c.giri);
  return crypto.subtle.unwrapKey('raw', daB64(c.chiave), k, { name: 'AES-GCM', iv: daB64(c.iv) }, 'AES-GCM', perCambio, ['encrypt', 'decrypt']);
}
async function creaCassaforte(password) {
  const chiave = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
  if (!await chiudiCassaforte(password, chiave)) throw new Error('memoria');
  CHIAVE = await apriCassaforte(password);
}
async function flusso(byte, f) { return new Uint8Array(await new Response(new Blob([byte]).stream().pipeThrough(f)).arrayBuffer()); }
// "c:" testo cifrato, "a:" testo aperto (solo se il dispositivo non può cifrare)
async function scriviSegreto(nome, oggetto) {
  const testo = JSON.stringify(oggetto);
  if (!CHIAVE) return memoria.scrivi(nome, 'a:' + testo);
  const corto = typeof CompressionStream === 'function', dentro = corto ? await flusso(utf8(testo), new CompressionStream('gzip')) : utf8(testo);
  const iv = caso(12), chiuso = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: utf8(nome) }, CHIAVE, dentro));
  const tutto = new Uint8Array(13 + chiuso.length);
  tutto[0] = corto ? 1 : 0; tutto.set(iv, 1); tutto.set(chiuso, 13);
  return memoria.scrivi(nome, 'c:' + b64(tutto));
}
async function leggiSegreto(nome) {
  const t = memoria.leggi(nome);
  if (!t) return null;
  if (t.startsWith('a:')) return JSON.parse(t.slice(2));
  const u = daB64(t.slice(2)), aperto = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.subarray(1, 13), additionalData: utf8(nome) }, CHIAVE, u.subarray(13)));
  return JSON.parse(new TextDecoder().decode(u[0] ? await flusso(aperto, new DecompressionStream('gzip')) : aperto));
}
// Password proposta: 5 parole a caso. Basta ricordarle nell'ordine.
const PAROLE = 'acqua albero ancora anello angolo aratro arco argine aria asino atlante autunno bagno balcone barca basilico bastone biglia bosco bottega bravo brezza brina bruco budino bussola calice calma camino campo canale canto capanna carota carta castello cavallo cedro cera cervo chiave chiodo ciliegia cima circo cometa conca corda corallo corvo cratere cucina cupola dado danza delfino deserto diario dogana domino drago duna eco edera elica erba esame estate fabbro faro favola felce fenice festa fiaba fico fiume foca foglia fontana forno fragola freccia frutto fumo fungo gallo gambero gatto gelso gemma ghiaccio giada girasole globo golfo gomma gondola granchio grano grotta gufo idea imbuto inchiostro isola istrice lago lampo lana lancia latte lavagna leone lepre libro limone linea liuto lontra luce luna lupo maglia magnete mandorla mango mappa mare marmo martello medusa melone menta mercato merlo miele miniera molo monte mosaico mulino muro nastro nave nebbia neve nido nocciola nodo nube nuvola oasi oca olmo ombra onda opera orbita orchidea origano orso orto osso ostrica otto pagina palude pane papavero parete passero pecora penna pepe perla pesca piano pietra pigna pino pioggia pirata piuma polo polvere pompa ponte porta pozzo prato prisma prua quadro quercia radice ragno rame ramo rana razzo rete riccio rima riso roccia rosa rovere rubino ruota sabbia sale salice sasso scala scoglio secchio sella seme sentiero sera sole sorgente spiga stella strada sughero tamburo tavolo tegola tempesta terra tetto tigre timone topo torre trave treno trifoglio tromba tulipano uovo uva valle vapore vaso vela vento verde vetro viola violino volpe vulcano zaino zattera zebra zenzero zucca'.split(' ');
function proponiPassword() { return Array.from({ length: 5 }, () => { let n; do n = new DataView(caso(2).buffer).getUint16(0); while (n >= 65536 - 65536 % PAROLE.length); return PAROLE[n % PAROLE.length]; }).join(' '); }
function passwordDebole(p) { return p.length < 12 ? 'Usa almeno 12 caratteri.' : /^\d+$/.test(p) ? 'Solo numeri si indovinano in fretta: usa parole.' : new Set(p).size < 5 ? 'Troppo ripetitiva: usa parole diverse.' : ''; }

// GitHub. G = { utente, cartella, chiave, scadenza, ultimo, chi, scrivere }
const API = 'https://api.github.com';
async function chiama(percorso, opz = {}, grezzo = false) {
  const r = await fetch(API + percorso, { ...opz, cache: 'no-store', headers: { Authorization: 'Bearer ' + G.chiave, Accept: grezzo ? 'application/vnd.github.raw+json' : 'application/vnd.github+json' } }); // solo intestazioni che GitHub accetta da una pagina web
  const scade = r.headers.get('github-authentication-token-expiration'); // non tutti i browser lo ricevono
  if (scade && dataValida(scade.slice(0, 10))) G.scadenza = scade.slice(0, 10);
  return r;
}
const cartellaGit = () => '/repos/' + encodeURIComponent(G.utente) + '/' + encodeURIComponent(G.cartella);
// Controlla chiave e cartella. Restituisce { prove, errore }. Il permesso di scrivere si scopre solo scrivendo.
async function controllaGit() {
  const p = { internet: false, chiave: false, cartella: false, privata: false };
  let r;
  try { r = await chiama('/user'); } catch { return { prove: p, errore: 'internet' }; }
  p.internet = true;
  if (r.status === 401) return { prove: p, errore: 'chiave' };
  p.chiave = true;
  if (!G.utente) { try { G.utente = (await r.json()).login || ''; } catch { G.utente = ''; } if (!G.utente) return { prove: p, errore: 'altro' }; } // il nome utente arriva dalla chiave
  try { r = await chiama(cartellaGit()); } catch { return { prove: { ...p, internet: false }, errore: 'internet' }; }
  if (r.status === 403 || r.status === 429) return { prove: p, errore: 'limite' };
  if (!r.ok) return { prove: p, errore: 'cartella' };
  p.cartella = true;
  p.privata = (await r.json()).private === true;
  return { prove: p, errore: p.privata ? '' : 'pubblica' };
}
async function leggiRemoto() {
  const via = cartellaGit() + '/contents/dati.json', r = await chiama(via);
  if (r.status === 404) return { dati: null, sha: null };
  if (!r.ok) throw Object.assign(new Error('lettura'), { stato: r.status });
  const j = await r.json();
  let testo;
  if (j.encoding === 'base64' && j.content) testo = new TextDecoder().decode(daB64(j.content));
  else { const g = await chiama(via, {}, true); if (!g.ok) throw Object.assign(new Error('lettura'), { stato: g.status }); testo = await g.text(); }
  if (!testo.trim()) return { dati: null, sha: j.sha };
  let dati;
  try { dati = JSON.parse(testo); } catch { throw Object.assign(new Error('rovinato'), { stato: 'rovinato' }); }
  return { dati, sha: j.sha };
}
// Un elemento per riga: la storia di GitHub resta leggibile
function scriviJson(d) {
  return '{\n' + Object.entries(d).map(([k, v]) => ' ' + JSON.stringify(k) + ': ' + (Array.isArray(v) && v.length ? '[\n' + v.map((x) => '  ' + JSON.stringify(x)).join(',\n') + '\n ]' : JSON.stringify(v))).join(',\n') + '\n}\n';
}
function scriviRemoto(dati, sha, messaggio) {
  return chiama(cartellaGit() + '/contents/dati.json', { method: 'PUT', body: JSON.stringify({ message: messaggio, content: b64(utf8(scriviJson(dati))), ...(sha ? { sha } : {}) }) });
}
// Un file in più nella cartella privata, scritto una volta sola: se c'è già resta com'è
async function copiaSuGithub(nome, dati) {
  const r = await chiama(cartellaGit() + '/contents/' + nome, { method: 'PUT', body: JSON.stringify({ message: 'Copia automatica dei dati, prima del formato ' + FORMATO, content: b64(utf8(scriviJson(dati))) }) });
  return r.ok || r.status === 409 || r.status === 422;
}
