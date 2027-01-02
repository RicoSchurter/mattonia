// Rotonde (Rico, 02.01.2027: "posso mettere magari delle rotonde").
// Una rotonda sono 3x3 caselle di strada: 8 dell'anello e l'isola in mezzo. Nelle caselle c'è s.ro = disegno * 10 + posto (1..9, 5 = centro).
// Restano caselle normali: salvataggi, livelli e collegamenti sono gli stessi. Cambiano solo i collegamenti (si entra al centro dei quattro lati),
// il senso di marcia (antiorario, a destra), la precedenza a chi è dentro, i marciapiedi tondi e il disegno, uno solo per tutta la rotonda.
import * as T from 'three';
import { B, Forma, malla, unisci } from './motore.js'; import { CASA, H, acquaA, alt, haLotto, LOT, k2 } from './mondo.js'; import { CAT, DEF } from './dati.js';
import { lampione } from './edifici.js'; import { alberello } from './edifici2.js'; import { spreca } from './curve.js'; import { terreno } from './salite.js'; import { piani } from './incroci.js';
const { PI, abs, min, max, hypot, cos, sin, atan2, floor, round, sqrt, random } = Math, $ = i => document.getElementById(i);
const LATI = [[0, -1], [1, 0], [0, 1], [-1, 0]], sk = (a, b) => a + ',' + b, lim = (v, a, b) => max(a, min(b, v)), ang = (a, b) => ((a - b + PI * 3) % (PI * 2) + PI * 2) % (PI * 2) - PI;
// posto → lato di mezzo (0 nord 1 est 2 sud 3 ovest) e angolo che viene subito dopo quel lato girando in senso antiorario
const LATO = [, -1, 0, -1, 3, -1, 1, -1, 2, -1], ANGOLO = [, 0, -1, 1, -1, -1, -1, 3, -1, 2];
export const NOMI = ['Albero', 'Fontana', 'Fiori', 'Mattoncini'];
const posto = s => s.ro % 10, disegno = s => floor(s.ro / 10), da = p => (p - 1) % 3 - 1, db = p => floor((p - 1) / 3) - 1;
export const centro = s => { const p = posto(s); return [s.a - da(p), s.b - db(p)]; };
const mezzo = s => { const p = posto(s); return [(s.a - da(p)) * CASA + 3, (s.b - db(p)) * CASA + 3]; };
const stessa = (s, t) => { const [a, b] = centro(s), [c, d] = centro(t); return a === c && b === d; };
// da qui si può andare in direzione d?
export const esce = (s, d) => { const p = posto(s), k = LATO[p]; return k >= 0 ? d === k || d === (k + 3) % 4 : ANGOLO[p] >= 0 && d === (ANGOLO[p] + 2) % 4; };
const verso = s => { const p = posto(s), k = LATO[p]; return k >= 0 ? (k + 3) % 4 : (ANGOLO[p] + 2) % 4; };
// due caselle si toccano davvero? Dentro si gira in tondo, fuori si passa solo al centro dei lati
function legate(s, t) {
  const x = t.a - s.a, z = t.b - s.b; if (abs(x) + abs(z) !== 1) return false; if (s.ro && t.ro && stessa(s, t)) return posto(s) !== 5 && posto(t) !== 5; const d = x ? (x > 0 ? 1 : 3) : z > 0 ? 2 : 0;
  return (!s.ro || LATO[posto(s)] === d) && (!t.ro || LATO[posto(t)] === (d + 2) % 4);
}
// i quattro lati: 0 chiuso, 1 ci arriva una strada, 2 una via pedonale
export function bracci(C, a, b) { return LATI.map(([x, z]) => { const s = C.str.get(sk(a + x, b + z)), q = s && C.vicL(s, x, z); return !q ? 0 : C.auto(q) ? 1 : 2; }); }
// ogni rotonda è intera o non è una rotonda. Chi ha perso un pezzo torna strada, e se il pezzo torna (Annulla) torna rotonda
export function controlla(C) {
  let n = 0; const Q = []; C.nro = 0; for (const s of C.str.values()) if (s.ro || s.ro0) { Q.push([s, s.ro]); if (s.ro) { s.ro0 = s.ro; s.ro = undefined; } } if (!Q.length) return;
  for (const [s] of Q) { if (!s.ro0 || s.ro0 % 10 !== 5 || s.l) continue; const L = []; for (let p = 1; p < 10; p++) { const q = C.str.get(sk(s.a + da(p), s.b + db(p))); if (!q?.ro0 || q.ro || q.h !== s.h || q.tu || q.ponte || q.t === 'fer') break; L.push(q); } if (L.length < 9) continue; const v = floor(s.ro0 / 10) % NOMI.length; L.forEach((q, i) => { q.ro = v * 10 + i + 1; q.ro0 = undefined; q.cu = 1; q.sq = 0; }); n++; }
  C.nro = n; for (const [s, v] of Q) if (!s.ro !== !v) { if (!s.ro) s.cu = undefined; C.sporcaStr(s.a, s.b); }
}
// fuori dal cerchio, negli angoli, c'è prato: non è strada
const bordo = (s, x, z) => { let [cx, cz] = mezzo(s), i = Number.isInteger(x) && Number.isInteger(z); const u = x - cx, v = z - cz; if (abs(u) < 5 || abs(v) < 5) return false; const a = i ? min(abs(u), abs(u + 1)) : abs(u), b = i ? min(abs(v), abs(v + 1)) : abs(v); if (i ? max(abs(u), abs(u + 1)) === 7 && max(abs(v), abs(v + 1)) === 7 : hypot(a - 6.72, b - 6.72) < .4) return false; return hypot(a, b) > 9.03; };
const bocca = z => 3.75 - sqrt(max(0, 3.0625 - (9 - z) ** 2)); // mezza larghezza dell'asfalto dove entra una strada
function gradino(C, s, x, z) { const [cx, cz] = mezzo(s), u = x - cx, v = z - cz, r = hypot(u, v); if (r < 2.9) return disegno(s) === 1 && r < 2.5 || r < .6 ? 2 : .36; if (r < 4) return .16; if (r < 7.9) return .12; const k = abs(v) > abs(u) ? (v < 0 ? 0 : 2) : u > 0 ? 1 : 3, [x0, z0] = LATI[k], q = C.str.get(sk((cx - 3) / 6 + x0, (cz - 3) / 6 + z0)); if (abs(k % 2 ? v : u) < bocca(abs(k % 2 ? u : v)) && C.auto(q && C.vicL(q, x0, z0))) return .12; return .22; }

// ---- la città impara le rotonde ----
export function rotonda(Citta) {
  const P = Citta.prototype, lega0 = P.lega, auto0 = P.auto, metti0 = P.mettiStr, salva0 = P.salva, carica0 = P.carica, ric0 = P.ricalcola, tocc0 = P.tocc, pla0 = P.plasma;
  P.lega = function (s, t) { return t && (s.ro || t.ro) && !legate(s, t) ? false : lega0.call(this, s, t); };
  P.auto = function (s) { return s?.ro && s.ro % 10 === 5 ? false : auto0.call(this, s); };
  P.ricalcola = function () { controlla(this); return ric0.call(this); };
  P.tocc = function (x, z) { return this.nro && this.str.get(sk(floor(x / CASA), floor(z / CASA)))?.ro ? true : tocc0.call(this, x, z); };
  P.plasma = function (...a) { this._pla = 1; try { return pla0.apply(this, a); } finally { this._pla = 0; } };
  P.mettiStr = function (a, b, t, forza, tratto, l) {
    const v = this.nro && !l && this.str.get(sk(a, b)); if (!v?.ro) return metti0.call(this, a, b, t, forza, tratto, l); if (t !== null) return 0;
    const [x, z] = centro(v); for (let p = 1; p < 10; p++) { const A = x + da(p), Z = z + db(p); this.str.delete(sk(A, Z)); this.sporcaStr(A, Z); } spreca(this); return 1;
  };
  // salvataggio: dodicesimo numero della riga. Le isole vecchie non ce l'hanno e restano buone
  P.salva = function () { const D = this._roD; if (D?.length) this.applica(D, false); try { const g = salva0.call(this); if (g?.st) { let i = 0; for (const s of this.str.values()) { const r = g.st[i++]; if (!s.ro || r?.[0] !== s.a || r[1] !== s.b) continue; while (r.length < 10) r.push(0); r[10] = 1; r[11] = s.ro; } } return g; } finally { if (D?.length) this.applica(D, true); } };
  P.carica = function (g) { const r = carica0.call(this, g); let c = 0; for (const q of g.st || []) { const v = q[11], s = v > 0 && Number.isInteger(v) && v % 10 && !q[8] && this.str.get(sk(q[0], q[1])); if (s) { s.ro = v; c = 1; } } if (c) controlla(this); return r; };
  // strade su due piani: stesse regole
  const { vicL, coppia, strB, suolo0 } = piani;
  piani.vicL = function (s, x, z) { if (this._dir && s.ro && !esce(s, x ? (x > 0 ? 1 : 3) : z > 0 ? 2 : 0)) return undefined; return vicL.call(this, s, x, z); };
  piani.coppia = function (s) { return this._pla && s.ro ? s : coppia.call(this, s); };
  piani.strB = function (x, z, y) { const s = strB.call(this, x, z, y); return s?.ro && bordo(s, x, z) ? undefined : s; };
  piani.suolo0 = function (x, z, y) { if (this.nro) { const s = this.strA(x, z, y); if (s?.ro) return s.y + gradino(this, s, x, z); } return suolo0.call(this, x, z, y); };
  // la voce in Costruisci > Strade
  if (!DEF.s_rot) { DEF.s_rot = VOCE; CAT.splice(CAT.findIndex(c => c.id === 's_cic') + 1, 0, VOCE); NOMI.forEach((n, v) => { DEF['rot_' + v] = { id: 'rot_' + v, n, cat: 'strade', tipo: 'rotc', c: 0, k: 1, W: 8, D: 8, f: F => { const [x, y, z] = F._o; F.at(x + 4, y, z + 4); isola(F, v); } }; }); }
}
// ---- marciapiedi: quattro nodi per casella, tutti sul cerchio di fuori ----
export function nodiRo(C, s, N) {
  const [cx, cz] = mezzo(s), p = posto(s), k = LATO[p], br = k >= 0 ? C.vicL(s, ...LATI[k]) : 0, y = s.y + .24, met = (u, v, rz) => N.push({ x: cx + u, z: cz + v, y, v: [], s, rz }), giro = (k, a) => { const q = a * PI / 180 + k * PI / 2; met(sin(q) * 8.5, -cos(q) * 8.5); }; // a: gradi dal centro del lato k, in senso orario
  if (p === 5) return; if (k < 0) { const i0 = { 1: 3, 3: 0, 7: 2, 9: 1 }[p]; for (let i = 0; i < 4; i++) giro(i0, 33 + i * 8); return; }
  const rz = C.auto(br) ? k : undefined, w = br ? 2.62 : 1.8, r = br ? 8.5 : 8.31, ro = (u, v) => [[u, v], [-v, u], [-u, -v], [v, -u]][k], sx = ro(-w, -r), dx = ro(w, -r), P = [[], [], [], []], [A, D_] = [[0, 1], [1, 2], [2, 3], [3, 0]][k]; // A a sinistra, D a destra guardando da fuori verso nord
  P[A] = [...sx, rz]; P[D_] = [...dx, rz]; const altri = [0, 1, 2, 3].filter(i => i !== A && i !== D_), q = g => { const a = g * PI / 180 + k * PI / 2; return [sin(a) * 8.5, -cos(a) * 8.5]; }; P[altri[0]] = q(-25); P[altri[1]] = q(25); s._rn = { A, D: D_, sx: altri[0], dx: altri[1] }; for (const [u, v, z] of P) met(u, v, z);
}
export function legaRo(C, s, N, M, lega) {
  const p = posto(s), k = LATO[p]; if (p === 5) return; const i = M.get(C.kS(s)); if (k < 0) { for (let n = 0; n < 3; n++) lega(i + n, i + n + 1); const i0 = { 1: 3, 3: 0, 7: 2, 9: 1 }[p], pre = C.str.get(sk(centro(s)[0] + LATI[i0][0], centro(s)[1] + LATI[i0][1])), dopo = C.str.get(sk(centro(s)[0] + LATI[(i0 + 1) % 4][0], centro(s)[1] + LATI[(i0 + 1) % 4][1])); lega(i, M.get(C.kS(pre)) + pre._rn.dx); lega(i + 3, M.get(C.kS(dopo)) + dopo._rn.sx); return; }
  const n = s._rn; lega(i + n.A, i + n.D, N[i + n.A].rz !== undefined ? 1.6 : 1); lega(i + n.A, i + n.sx); lega(i + n.D, i + n.dx);
  // verso est e verso sud il legame con la strada lo fa chi viene prima, come per tutte le caselle
  if (k === 1 || k === 2) { const q = C.vicL(s, ...LATI[k]), e = q && q.t !== 'fer' ? M.get(C.kS(q)) : undefined; if (e !== undefined) for (const w of [-1, 1]) { const x = s.a * CASA + 3 + LATI[k][0] * 3.42 - LATI[k][1] * w * 2.58, z = s.b * CASA + 3 + LATI[k][1] * 3.42 + LATI[k][0] * w * 2.58; let j = e, d = 99; for (let n = e; N[n]?.s === q; n++) { const l = hypot(N[n].x - x, N[n].z - z); if (l < d) { d = l; j = n; } } lega(i + (w < 0 ? n.A : n.D), j); } }
}

// ---- percorsi: dove passa chi guida ----
const ponte = (A, K, E) => { const n = 24, P = [], f = t => [A[0] * (1 - t) ** 2 + 2 * K[0] * t * (1 - t) + E[0] * t * t, A[1] * (1 - t) ** 2 + 2 * K[1] * t * (1 - t) + E[1] * t * t]; let l = 0, v = f(0); P.push([0, ...v]); for (let i = 1; i <= n; i++) { const q = f(i / n); l += hypot(q[0] - v[0], q[1] - v[1]); P.push([l, ...q]); v = q; } return { l, P }; };
const X1 = 3, Z1 = -6 * cos(PI / 6), ENTRA = ponte([-1, -9], [-1, -6.351], [-X1, Z1]), ESCE = ponte([X1, Z1], [1, -6.351], [1, -9]), LM = 6 * PI / 3, LA = PI, GIRO = 4 * (LM + LA);
const lungoP = (o, l) => { const P = o.P; l = lim(l, 0, o.l); let i = 1; while (i < P.length - 1 && P[i][0] < l) i++; const a = P[i - 1], b = P[i], k = (l - a[0]) / (b[0] - a[0] || 1), dx = b[1] - a[1], dz = b[2] - a[2], n = hypot(dx, dz) || 1; return [a[1] + dx * k, a[2] + dz * k, dx / n, dz / n]; };
// che cosa fa qui: 0 gira, 1 entra, 2 esce. Nell'angolo sempre 3
const fa = (s, di, doo) => { const k = LATO[posto(s)]; return k < 0 ? 3 : di === (k + 2) % 4 ? 1 : doo === k ? 2 : 0; };
const lungh = f => f === 3 ? LA : f === 1 ? ENTRA.l : f === 2 ? ESCE.l : LM;
// punto del percorso [x, z, dx, dz] rispetto al centro della rotonda; r = quanto a destra (1 le auto, 1.7 le bici)
function punto(s, di, doo, u, r) {
  const p = posto(s), f = fa(s, di, doo), k = f === 3 ? ANGOLO[p] : LATO[p], fu = r > 1.2 ? 1.4 : 0; let q, e = fu; if (f === 1 || f === 2) { q = lungoP(f === 1 ? ENTRA : ESCE, u * lungh(f)); const w = f === 1 ? 1 - u : u; e = fu + (r - 1 - fu) * w * w * (3 - 2 * w); } else { const a = f === 3 ? -PI / 6 - u * PI / 6 : PI / 6 - u * PI / 3; q = [6 * sin(a), -6 * cos(a), -cos(a), -sin(a)]; }
  const x = q[0] - q[3] * e, z = q[1] + q[2] * e, g = (a, b) => [[a, b], [-b, a], [-a, -b], [b, -a]][k], [X, Z] = g(x, z), [U, V] = g(q[2], q[3]); return [X, Z, U, V];
}
// un punto l studs più avanti (o più indietro) di dove si è: oltre la casella si continua sull'anello o dritti sulla strada
function asse(s, m, l) {
  const f = fa(s, m.di, m.do), L = lungh(f), u = m.s * L + l; if (u >= 0 && u <= L) return punto(s, m.di, m.do, u / L, 1); const k = f === 3 ? ANGOLO[posto(s)] : LATO[posto(s)], g = (a, b) => [[a, b], [-b, a], [-a, -b], [b, -a]][k];
  if (u < 0 && f === 1) return g(-1, -9 + u); if (u > L && f === 2) return g(1, -9 - u + L); const a0 = f === 3 ? -PI / 6 : PI / 6, a = f === 1 ? -PI / 6 - (u - L) / 6 : f === 2 ? PI / 6 - u / 6 : a0 - u / 6; return g(6 * sin(a), -6 * cos(a));
}
const casella = (C, m) => C.nro ? (q => q?.ro && q.ro % 10 !== 5 ? q : null)(C.str.get(C.kS(m))) : null;
// posizione sull'anello in studs di marcia, da 0 a GIRO. Chi entra conta come se fosse già sul punto dove si infila
const CODA = 2.7, lunghi = (o, m) => max(o.L, m.L) > 4.3; // coda fuori dall'anello; autobus e camion non si affiancano nella bocca
const RIGA = 1.5; // dove ci si ferma prima delle strisce uscendo, da fine casella
const giroK = k => ((4 - k) % 4) * (LM + LA); function dove(s, m) { const f = fa(s, m.di, m.do), p = posto(s); if (f === 3) return giroK(ANGOLO[p]) + LM + m.s * LA; const b = giroK(LATO[p]); return f === 1 ? b + LM - (1 - m.s) * ENTRA.l : b + m.s * (f === 2 ? ESCE.l : LM); }
// chi è ancora sulla strada ma sta entrando dal lato k
const sogliaK = (k, m, V) => giroK(k) + LM - ENTRA.l - (1 - m.s) * V.lung(m);
const avanti = (a, b) => ((b - a) % GIRO + GIRO) % GIRO;
// la strada in quel lato è piena? Si guarda fin dove comincia la coda, e se dopo chi sta già andando c'è ancora posto. Se è piena si fa un altro giro: l'anello resta sempre libero
function pieno(V, c, k, L) {
  const C = V.C, [x, z] = LATI[k]; let q = C.str.get(sk(c[0] + x, c[1] + z)), l = 0, coda = 99; const va = []; for (let n = 0; n < 4; n++) { q = q && C.vicL(q, x, z); if (!q || !C.auto(q) || n && q.ro) break; for (const o of V.M) if (o.a === q.a && o.b === q.b && !o.l === !q.l && o.di === k) { const t = l + o.s * V.lung(o) - o.L / 2; if (!n && o.v < 1.3 && t < L - 1.1) return true; if (o.v < .6) coda = min(coda, t); else va.push([t, o.L + 1]); } l += 6; }
  if (coda > 98) return false; for (const [t, w] of va) if (t < coda) coda -= w; return coda < L + .4;
}
// dove vuole uscire: un lato a caso, mai da dove è venuto se ce n'è un altro
function meta(V, m, c) { const C = V.C, br = bracci(C, ...c), k0 = m.rk ?? -1, va = k => br[k] === 1 && (!m.bi || C.str.get(sk(c[0] + LATI[k][0] * 2, c[1] + LATI[k][1] * 2))?.t === 'cic'), id = c[0] + ',' + c[1]; if (m.rc === id && va(m.rx)) return m.rx; const L = [0, 1, 2, 3].filter(k => va(k) && k !== k0); m.rc = id; return m.rx = L.length ? L[floor(random() * L.length)] : va(k0) ? k0 : -1; }

// prima di muoversi: quanto spazio libero ha davanti (g), e dove andrà dopo
export function guida(V, m, s, ns, res, g) {
  const C = V.C, L2 = m.L / 2, dentro = s.ro ? s : null, c = centro(dentro || ns), M = V.M, nl = ns?.ro ? LATO[posto(ns)] : -1, qui = o => { const q = casella(C, o); return q && (q => q[0] === c[0] && q[1] === c[1])(centro(q)) ? q : null; };
  if (ns?.ro && dentro) { // la prossima casella: si continua o si esce
    if (nl < 0) m.pro = verso(ns); else { const scr = m.giro?.indexOf || m.pia; let k = scr ? m.pro : meta(V, m, c) === nl ? nl : verso(ns); if (k === nl && pieno(V, c, nl, m.L)) { k = verso(ns); if (!scr) { m.rk = nl; m.rc = ''; } } m.pro = k === nl ? nl : verso(ns); }
  } else if (ns?.ro) { m.pro = verso(ns); m.rk = nl; if (m.rc !== c.join()) m.rx = -1; }
  const vg = min(dentro ? 99 : g, m.vm * (dentro ? .66 : lim(.66 + (res - 2) * .07, .66, 1)) / 1.5 + .8), g0 = g; if (dentro && (m.ferma || m.sva)) return g; g = vg;
  if (dentro) {
    const f = fa(s, m.di, m.do), P = dove(s, m), esco = f === 2 ? 1 : ns?.ro && nl >= 0 && m.pro === nl ? 2 : 0, kE = f === 2 ? LATO[posto(s)] : nl, sin_ = f === 2 ? -.2 - (1 - m.s) * .6 : -.8, fine = f === 2 ? (1 - m.s) * ESCE.l : esco ? res + ESCE.l : 99;
    if (m.lat < sin_) m.lat = sin_; // con la sirena si sorpassa, ma uscendo si resta nella propria corsia
    for (const o of M) {
      if (o === m || o.man && !casella(C, o) || C.altro(o, m) || abs(o.x - m.x) > 20 || abs(o.z - m.z) > 20) continue; if (m.sir && abs((o.lat || 0) - (m.lat || 0)) > 1.2) continue; const q = qui(o), D = (o.L + m.L) / 2;
      if (q) { const fo = fa(q, o.di, o.do); if (fo === 1 && esco === 2 && LATO[posto(q)] === kE && lunghi(o, m)) g = min(g, max(.8, res + .5)); if (fo === 2) { const k = LATO[posto(q)], coda = o.s * ESCE.l - o.L / 2; if (f === 2 && q === s) { if (o.s > m.s) g = min(g, (o.s - m.s) * ESCE.l - D); continue; } if (coda > CODA && !(esco && k === kE)) continue; } const d = avanti(P, dove(q, o)); if (d > 1e-6 && d < 15 && f !== 2) g = min(g, d - D); else if (d > 1e-6 && d < 9 && f === 2 && fo === 0 && q === s) g = min(g, (o.s - m.s) * LM > 0 && m.s < .3 ? d - D : 99); }
      else if (o.ris && (1 - o.s) * V.lung(o) < o.L / 2 + .1 && f !== 2) { const i = LATI.findIndex(([x, z]) => o.ris === sk(c[0] + x, c[1] + z)); if (i >= 0) { const d = avanti(P, sogliaK(i, o, V)); if (d < 12) g = min(g, d - D); } } // il muso è già dentro, il resto arriva
      else if (esco && o.a === c[0] + LATI[kE][0] * 2 && o.b === c[1] + LATI[kE][1] * 2 && o.di === kE) g = min(g, fine + o.s * V.lung(o) - D);
    }
    if (m.fe > 4) m.zp = V.t + 4; // ha già aspettato: adesso tocca a lei
    if (esco) { const d = fine - RIGA - L2, t = chiPassa(V, c, kE, m, 1); if (t > 1 ? d > -.5 : t && d > .06 + m.v * m.v / 22 && !(m.zp > V.t)) g = min(g, max(.8, d + .84)); }
    const sx = sin(m.ry), cz = cos(m.ry); if (m.fe < 7) for (const p of V.tra) { if (!(p.ok || !(p.asp > 0)) || C.altro(p, m) || m.zp > V.t && !(p.vr > .1)) continue; const x = p.x - m.x, z = p.z - m.z, d = x * sx + z * cz - L2; if (d > -.2 && d < 2.4 && abs(x * cz - z * sx) < 1.05) g = min(g, d + .2); }
  } else if (ns?.ro && res > L2 - .1) { // sta per entrare: chi è dentro passa per primo
    const k = nl, unisce = giroK(k) + LM, tt = (res + ENTRA.l) / (m.v < 1.2 ? 2.15 : 2.6); let ok = res < L2 + 2.4, occ = m.L + 1.3;
    if (ok && g0 < res - L2 + 1.2 && !m.sir) ok = false; if (ok) for (const o of M) {
      if (o === m || C.altro(o, m) || o.man && !casella(C, o)) continue; const q = qui(o); let pos, esc = 0; if (q) { const fo = fa(q, o.di, o.do), kq = LATO[posto(q)]; occ += o.L + 1.3; if (fo === 2) { if (kq === k ? !lunghi(o, m) : o.s * ESCE.l - o.L / 2 > CODA) continue; } pos = dove(q, o); esc = ANGOLO[posto(q)] === (k + 1) % 4 && o.pro === k && !lunghi(o, m) && !pieno(V, c, k, o.L); }
      else { const i = o.ris && LATI.findIndex(([x, z]) => o.ris === sk(c[0] + x, c[1] + z)); if (!(i >= 0) || !o.ris) continue; if (i === k) continue; occ += o.L + 1.3; pos = giroK(i) + LM - ENTRA.l - (1 - o.s) * V.lung(o); }
      const die = avanti(pos, unisce), ava = GIRO - die, D = (o.L + m.L) / 2; if (!esc && die < D + .9 + min(max(o.v, o.v < .1 ? 0 : 1.4) * tt * (m.sir ? .6 : 1), m.L > 4.3 ? 11 : 9)) { ok = false; break; } if (ava < D + .9 && o.v < 1.2) { ok = false; break; }
    }
    if (ok && occ > 27 && !m.sir) ok = false; if (ok) m.ris = C.kS(ns); else { m.ris = null; g = min(g, res - L2 + .55); }
  } else if (ns?.ro) { const P = sogliaK(nl, m, V); for (const o of M) { const q = o !== m && qui(o); if (!q || fa(q, o.di, o.do) === 2) continue; const d = avanti(P, dove(q, o)); if (d < 9) g = min(g, d - (o.L + m.L) / 2); } }
  return g;
}
// qualcuno sulle strisce del lato k? 2 sta passando dove passo io, 1 aspetta
function chiPassa(V, c, k, m, esce) { let r = 0; const cx = c[0] * CASA + 3, cz = c[1] * CASA + 3; for (const p of V.tra) { const u = p.x - cx, v = p.z - cz; if (abs(u) > 10 || abs(v) > 10) continue; const [x, z] = [[u, v], [v, -u], [-u, -v], [-v, u]][k]; if (z > -7.4 || z < -9.6 || abs(x) > 3.4 || V.C.altro(p, m) || m.zp > V.t && !(p.vr > .1)) continue; const w = [sin(p.ry), cos(p.ry)], vx = [w[0], w[1], -w[0], -w[1]][k], mio = esce ? x : -x, av = esce ? vx : -vx; if (p.ok) { if (mio > -.5 && !(mio > 2.1 && av > 0) || mio <= -.5 && av > 0) r = 2; } else if (p.asp > 1.2 && r < 1) r = 1; } return r; }
// dopo essersi mossa: posizione esatta sull'anello. Torna 1 se ci ha pensato lei
export function mette(V, m, dt, vers) {
  const C = V.C, s = casella(C, m); if (!s) return 0; const [cx, cz] = mezzo(s), e = m.L * .32, p1 = asse(s, m, e), p0 = asse(s, m, -e), q = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2], ry = atan2(p1[0] - p0[0], p1[1] - p0[1]); if (m.v > 0) m.ry += ang(ry, m.ry) * min(1, dt * 16); const sx = sin(m.ry), cc = cos(m.ry); m.x = cx + q[0] - cc * (m.lat || 0); m.z = cz + q[1] + sx * (m.lat || 0);
  const l = m.L * .35, a = sx * l, b = cc * l, y0 = C.suolo(m.x - a, m.z - b, s.y), y1 = C.suolo(m.x + a, m.z + b, s.y), g = y => abs(y - s.y) < .3 ? s.y + .12 : y, h0 = g(y0), h1 = g(y1); m.yy = m.y = (h0 + h1) / 2 - .04; V.tipi[m.t].metti(m.n, m.x, m.y, m.z, m.ry, m.sc ?? 1, m.f, 0, -atan2(h1 - h0, m.L * .7), 0, 0, vers(m)); return 1;
}
// la strada è cambiata sotto le ruote: ognuno torna nel verso giusto, senza sparire
function sistema(V) {
  const C = V.C; for (const m of V.M) { if (m.man || m.k === 'tram') continue; const s = C.str.get(C.kS(m)); if (!s || !C.auto(s)) continue;
    if (s.ro) { m.era = 1; const p = posto(s), k = LATO[p], v = verso(s); m.pro = undefined; m.ris = null; if (k < 0) { m.di = (ANGOLO[p] + 3) % 4; m.do = v; } else if (!(m.di === (k + 2) % 4 && m.do === v || m.di === v && (m.do === v || m.do === k && C.auto(C.vicL(s, ...LATI[k]))))) { m.di = m.do = v; } else continue; const [cx, cz] = mezzo(s); let b = 0, e = 1e9; for (let i = 0; i <= 20; i++) { const q = punto(s, m.di, m.do, i / 20, 1), d = (q[0] + cx - m.x) ** 2 + (q[1] + cz - m.z) ** 2; if (d < e) { e = d; b = i / 20; } } m.s = min(.99, b); }
    else if (m.era) { m.era = 0; const e = d => C.auto(C.vicL(s, ...LATI[d])); if (!e(m.do) || !e((m.di + 2) % 4) && !e(m.di)) { const L = [0, 1, 2, 3].filter(e); if (L.length) { m.do = L.includes(m.do) ? m.do : L[0]; m.di = L.includes((m.do + 2) % 4) ? m.do : (L.find(d => d !== m.do) ?? (m.do + 2) % 4); if (m.di !== m.do) m.di = (m.di + 2) % 4; m.s = .5; m.pro = undefined; m.ris = null; } } } }
  // due nello stesso punto: il più giovane si sposta avanti o svanisce
  for (let i = V.M.length - 1; i >= 0; i--) { const m = V.M[i], s = casella(C, m); if (!s || m.ev || m.mez || m.man) continue; const [cx, cz] = mezzo(s), q = punto(s, m.di, m.do, m.s, 1); if (V.M.some((o, j) => j < i && hypot(o.x - q[0] - cx, o.z - q[1] - cz) < (o.L + m.L) / 2 + .2)) m.sva = 1; }
}
export function vita(Vita) {
  const P = Vita.prototype, { uscite, lung, attra, via, corsia, traffico, guida: gui } = P; let u_ = null;
  P.guida = function (dt) { u_ = null; this._gu = 1; try { return gui.call(this, dt); } finally { this._gu = 0; } };
  // le uscite dell'anello. Senza provenienza conta come un incrocio: nessuno ci nasce e nessuno ci si ferma; per chi guida la precedenza la decide guida() qui sopra
  P.uscite = function (s, d) { if (!s?.ro) return uscite.call(this, s, d); const v = verso(s), k = LATO[posto(s)]; if (d < 0) { const q = u_ === s && this._gu; u_ = null; return q ? [] : [v, v, v]; } u_ = s; return k >= 0 && d !== (k + 2) % 4 && this.C.auto(this.C.vicL(s, ...LATI[k])) ? [v, k] : [v]; };
  P.lung = function (m) { const s = casella(this.C, m); return s ? lungh(fa(s, m.di, m.do)) : lung.call(this, m); };
  P.attra = function (a, b) { return a.s?.ro || b.s?.ro ? (a.rz !== undefined && a.rz === b.rz && a.s === b.s ? 1 : 0) : attra.call(this, a, b); };
  P.corsia = function (x, z) { const s = this.C.nro && this.C.strA(x, z); return s?.ro ? gradino(this.C, s, x, z) < .15 : corsia.call(this, x, z); };
  P.traffico = function () { if (this.C.nro || this._er) { this._er = this.C.nro; sistema(this); } return traffico.call(this); };
  // a piedi sulle strisce: si guarda chi entra e chi esce
  P.via = function (p, a, b) { const s = this.C.nro && !b.zb && this.C.strA(b.x, b.z, p.y); return !s?.ro ? via.call(this, p, a, b) : LATO[posto(s)] >= 0 ? passa(this, p, s) : (p.asp || 0) > .35; };
}
function passa(V, p, s) {
  p.sem = 0; const t = p.asp || 0, k = LATO[posto(s)], c = centro(s), A = c[0] + LATI[k][0] * 2, Z = c[1] + LATI[k][1] * 2; if (t < .35) return false; for (const m of V.M) { if (V.C.altro(m, p)) continue; const L2 = m.L / 2, fr = m.v * m.v / 20 + .25;
    if (m.a === A && m.b === Z) { const l = V.lung(m); if (m.do === (k + 2) % 4) { const d = (1 - m.s) * l - L2; if (d < (m.v < .3 ? -.3 : fr) || m.ris && m.v > .3 && d < 2.6) return false; } if (m.di === k && m.s * l - L2 < .1) return false; }
    else if (m.a === s.a && m.b === s.b) { const q = V.C.str.get(V.C.kS(m)); if (q !== s) continue; const f = fa(s, m.di, m.do); if (f === 2 && m.zp > V.t && t < 14) return false; if (f === 1 && m.s * ENTRA.l - L2 < 1.1) return false; if (f === 2 && (1 - m.s) * ESCE.l - RIGA - L2 < (m.v < .3 ? 0 : fr)) return false; } } return true;
}
export function mezzi(Mezzi) {
  const P = Mezzi.prototype, { curva, sincronizza, nasce } = P;
  P.curva = function (m, k, r) { const s = casella(this.C, m); if (!s) return curva.call(this, m, k, r); const q = punto(s, m.di, m.do, k, r), [cx, cz] = mezzo(s); return [q[0] + cx - m.a * CASA - 3, q[1] + cz - m.b * CASA - 3]; };
  P.sincronizza = function () { this.C._dir = 1; try { sincronizza.call(this); } finally { this.C._dir = 0; } if (!this.C.nro) return; const G = this.G, no = q => G.L[q?.i]?.ro; for (const k in this.tg) this.tg[k] = this.tg[k].filter(q => !no(q)); for (const m of this.M) if (no(m.meta)) { m.meta = null; m.pia = null; if (m.fase) this.riparti(m); } };
  P.nasce = function (k) { const n = this.M.length, r = nasce.call(this, k); if (this.C.nro && this.M.length > n) { const m = this.M[this.M.length - 1]; if (casella(this.C, m)) this.leva(m); } return r; };
}
export function eventi(Eventi) { const P = Eventi.prototype, { albero } = P; P.albero = function (...a) { this.C._dir = 1; try { return albero.apply(this, a); } finally { this.C._dir = 0; } }; }
export function scuolabus(S) { const P = S.prototype, { casella: c } = P; P.casella = function (f) { const r = c.call(this, f); return r?.ro ? null : r; }; }

// ---- disegno: un pezzo solo, tenuto in memoria ----
const COR = 0xEDEAE2, AS = 0x4A4F57, MC = [0xD3D6D9, 0xC4C9CD], BI = 0xF3EFE6, VERDE = 0x62B94C, D = { d: 0 };
const li = r => ({ d: 0, r, li: 1 });
// corona: da a0 ad a1 (radianti, x = cos, z = sin), tra r0 e r1, alta da y0 a y1
function corona(F, cx, cz, r0, r1, a0, a1, y0, y1, c, n, r = .6) {
  F.ini(c, { d: 0, r }); const I = F.i, v = (a, q, y, nx, ny, nz) => { F.vert(cx + cos(a) * q, y, cz + sin(a) * q, nx, ny, nz); return F.p.length / 3 - 1; }, q4 = (a, b, d, e) => I.push(a, b, d, a, d, e); for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n; q4(v(a, r0, y1, 0, 1, 0), v(b, r0, y1, 0, 1, 0), v(b, r1, y1, 0, 1, 0), v(a, r1, y1, 0, 1, 0)); if (y1 - y0 < .03) continue; q4(v(a, r1, y0, cos(a), 0, sin(a)), v(a, r1, y1, cos(a), 0, sin(a)), v(b, r1, y1, cos(b), 0, sin(b)), v(b, r1, y0, cos(b), 0, sin(b))); if (r0 > .05) q4(v(b, r0, y0, -cos(b), 0, -sin(b)), v(b, r0, y1, -cos(b), 0, -sin(b)), v(a, r0, y1, -cos(a), 0, -sin(a)), v(a, r0, y0, -cos(a), 0, -sin(a))); }
  if (a1 - a0 < 6.2 && y1 - y0 >= .03) for (const [a, e] of [[a0, 1], [a1, -1]]) { const nx = sin(a) * e, nz = -cos(a) * e, p = [v(a, r0, y0, nx, 0, nz), v(a, r0, y1, nx, 0, nz), v(a, r1, y1, nx, 0, nz), v(a, r1, y0, nx, 0, nz)]; e > 0 ? q4(p[0], p[1], p[2], p[3]) : q4(p[3], p[2], p[1], p[0]); }
}
// pietre una accanto all'altra, di due grigi, con la fuga sotto
function pietre(F, cx, cz, r0, r1, a0, a1, y0, y1, n, C = MC, sotto = 0xA9AEB3, k0 = 0) { corona(F, cx, cz, r0, r1, a0, a1, y0, y1 - .02, sotto, max(2, n)); const f = .018 / ((r0 + r1) / 2), p = (a1 - a0) / n, s = .012 * Math.sign(r1 - r0); for (let i = 0; i < n; i++) corona(F, cx, cz, r0 + s, r1 - s, a0 + p * i + f, a0 + p * (i + 1) - f, y1 - .05, y1, C[(i + k0) % C.length], p * max(r1, r0) > .7 ? 2 : 1); }
function piatto(F, L, y, c) { let A = 0; L.forEach((p, i) => { const q = L[(i + 1) % L.length]; A += p[0] * q[1] - q[0] * p[1]; }); if (A > 0) L = [...L].reverse(); F.ini(c, { d: 0, r: .6 }); const b = F.p.length / 3; for (const [x, z] of L) F.vert(x, y, z, 0, 1, 0); for (let i = 1; i < L.length - 1; i++) F.i.push(b, b + i, b + i + 1); }
// una figura in piedi che guarda verso nord
function cartello(F, L, z, c) { let A = 0; L.forEach((p, i) => { const q = L[(i + 1) % L.length]; A += p[0] * q[1] - q[0] * p[1]; }); if (A > 0) L = [...L].reverse(); F.ini(c, { d: 0, r: .5, g: .35 }); const b = F.p.length / 3; for (const [x, y] of L) F.vert(x, y, z, 0, 0, -1); for (let i = 1; i < L.length - 1; i++) F.i.push(b, b + i, b + i + 1); }
const fiore = (F, x, y, z, c, i) => { F.cyl(x, y, z, .05, .05, .3, 0x3E9A3A, 5, D); F.sfe(x, y + .36, z, .17, c, { d: 0, an: [4, x, y, z, .05] }, 1, 1.1, 1, 7, 5); };
const ALL = [0xC7202A, 0xF6BE1E, 0xF3EFE6, 0xF08FC0];
// il centro: cordolo, pietre sormontabili per i camion, prato e una cosa bella
function isola(F, v) {
  const Y = .36; pietre(F, 0, 0, 3.12, 4, 0, 2 * PI, -.1, .15, 30, [0xC2AB90, 0xB39A7E, 0xCDB89E], 0x8C7B66); corona(F, 0, 0, 2.84, 3.14, 0, 2 * PI, -.1, .44, 0xB4B0A6, 48); for (let i = 0; i < 24; i++) corona(F, 0, 0, 2.83, 3.15, i * PI / 12 + .008, (i + 1) * PI / 12 - .008, .4, .46, COR, 2); corona(F, 0, 0, 0, 2.86, 0, 2 * PI, 0, Y, VERDE, 40, .7);
  const ce = (r, n, f, o = 0) => { for (let i = 0; i < n; i++) { const a = (i + o) / n * 2 * PI; f(cos(a) * r, sin(a) * r, i, a); } }, erba = (r0, r1) => { for (let i = -3; i < 3; i++) for (let j = -3; j < 3; j++) { const x = i + .5, z = j + .5, r = hypot(x, z); if (r + .3 < r1 && r - .3 > r0) F.bott(x, Y, z, VERDE, D); } };
  if (v === 0) { erba(.5, 2.1); alberello(F, 0, Y, 0, 0x57B04A, 1.75); F.cyl(0, Y - .02, 0, .72, .66, .12, 0x74492A, 16, D); ce(2.42, 20, (x, z, i) => fiore(F, x, Y, z, ALL[i % 4], i)); }
  else if (v === 1) { const G = 0xC6CBD0, A = 0x2FA4D8; corona(F, 0, 0, 1.78, 2.14, 0, 2 * PI, Y, Y + .62, G, 36); for (let i = 0; i < 18; i++) corona(F, 0, 0, 1.72, 2.2, i * PI / 9 + .01, (i + 1) * PI / 9 - .01, Y + .6, Y + .76, i % 2 ? BI : G, 2); F.cyl(0, Y, 0, 1.8, 1.8, .44, A, 30, { d: 0, r: .05 }); F.cyl(0, Y + .4, 0, .42, .3, 1.5, G, 12, D); F.cyl(0, Y + 1.7, 0, .34, 1.1, .32, G, 22, D); F.cyl(0, Y + 1.92, 0, 1, 1, .12, A, 22, { d: 0, r: .05 }); F.cyl(0, Y + 1.95, 0, .2, .15, .8, G, 10, D); F.cyl(0, Y + 2.6, 0, .16, .5, .22, G, 14, D); F.sfe(0, Y + 3.02, 0, .24, 0xF6BE1E, D); ce(1.04, 8, (x, z, i, a) => { F.box(x - .05, Y + .42, z - .05, .1, 1.5, .1, 0xBFE8F6, { d: 0, r: .1, g: .5 }); F.sfe(x * 1.02, Y + .5, z * 1.02, .17, BI, D, 1, .5, 1, 7, 4); }, .5); ce(2.52, 22, (x, z, i) => fiore(F, x, Y, z, i % 2 ? 0xF08FC0 : 0xF3EFE6, i)); }
  else if (v === 2) { const T_ = 0x6B4A2E; corona(F, 0, 0, 0, 2.66, 0, 2 * PI, Y - .02, Y + .05, T_, 36, .95); for (const [r, n, c] of [[2.4, 22, 0xC7202A], [1.95, 18, 0xF6BE1E], [1.5, 14, 0xF3EFE6], [1.05, 10, 0xF08FC0]]) ce(r, n, (x, z, i) => fiore(F, x, Y, z, c, i), r % .9 > .5 ? .5 : 0); F.cyl(0, Y, 0, .62, .5, .5, 0xC8553D, 16, D); F.cyl(0, Y + .46, 0, .58, .58, .1, 0xB5452F, 16, D); F.sfe(0, Y + 1.05, 0, .62, 0x3E9A3A, D, 1, 1, 1, 12, 8); F.sfe(0, Y + 1.85, 0, .42, 0x57B04A, D, 1, 1, 1, 12, 8); }
  else { erba(1.6, 2.25); F.cyl(0, Y - .02, 0, 1.42, 1.34, .26, BI, 28, D); let y = Y + .24; [[0xC7202A, 2], [0xF6BE1E, 2], [0x1B62B8, 2], [0x3E9A3A, 2], [0xEE7B1E, 2]].forEach(([c], i) => { const a = i * .42; F.box(-.82, y, -.82, 1.64, .8, 1.64, c, { d: 0, q: [0, a, 0], r: .28 }); if (i === 4) for (const [x, z] of [[-.41, -.41], [.41, -.41], [-.41, .41], [.41, .41]]) F.cyl(x * cos(a) + z * sin(a), y + .8, -x * sin(a) + z * cos(a), .27, .27, .18, c, 12, D); y += .82; }); ce(2.48, 20, (x, z, i) => fiore(F, x, Y, z, i % 2 ? 0xF6BE1E : 0xF3EFE6, i)); }
}
// tutta la rotonda attorno a (0,0). br = lati aperti, t = tipo di strada
export function disegna(F, v, br, t) {
  const R8 = atan2(9, 3.75), bi = t === 'cic', o = [F.ox, F.oy, F.oz]; corona(F, 0, 0, 3.9, 8.05, 0, 2 * PI, -.14, .1, AS, 72, .75); isola(F, v); corona(F, 0, 0, 4, 4.1, 0, 2 * PI, .1, .118, 0x3A3F47, 60); if (bi) { corona(F, 0, 0, 7.05, 7.8, 0, 2 * PI, .1, .125, 0xC2453B, 72, .8); corona(F, 0, 0, 6.98, 7.06, 0, 2 * PI, .1, .135, BI, 72); }
  for (let k = 0; k < 4; k++) { // ogni lato si disegna guardando da nord e poi si gira
    F.at(...o, (4 - k) % 4); const ap = br[k] === 1, N = -PI / 2, mz = PI / 2 - R8;
    // marciapiede tra questo lato e il prossimo in senso orario
    const a0 = N + (ap ? mz : 0), a1 = br[(k + 1) % 4] === 1 ? -mz : 0, n = max(4, round((a1 - a0) * 8.55)); pietre(F, 0, 0, 8.12, 9, a0, a1, -.1, .22, n, MC, 0xA9AEB3, k % 2); corona(F, 0, 0, 7.99, 8.13, a0, a1, -.1, .245, COR, n * 2); if (!bi) corona(F, 0, 0, 7.89, 7.99, a0, a1, .1, .122, 0x3A3F47, n * 2);
    { const a = -PI / 4; corona(F, 0, 0, 5.93, 6.07, a - .11, a + .13, .1, .142, BI, 4); const T_ = (r, g) => [cos(g) * r, sin(g) * r]; piatto(F, [T_(6.3, a - .1), T_(5.7, a - .1), T_(6, a - .2)], .142, BI); }
    F.cyl(6.72, -.04, -6.72, .5, .46, .2, 0xB4B0A6, 12, D); const kk = F.k; lampione(F, 6.72, .14, -6.72); F.k = kk; // luce in ogni angolo
    if (br[k] === 2) { for (let i = 0; i < 6; i++) { const x = i - 3; F.box(x + .03, -.1, -9, .94, .3, max(.05, 9 - sqrt(81 - max(abs(x), abs(x + 1)) ** 2) + .05), i % 2 ? 0xDCCBB0 : 0xD3C0A2, li(.75)); } }
    if (!ap) continue;
    // la bocca: asfalto che si allarga e marciapiedi che girano morbidi
    { const r = 8, q = []; for (let i = 0; i <= r; i++) { const z = 9 - i * 1.66 / r, w = bocca(z); q.push([w, -z]); } F.ini(AS, { d: 0, r: .75 }); const b = F.p.length / 3; for (const [w, z] of q) { F.vert(-w - .06, .0999, z, 0, 1, 0); F.vert(w + .06, .0999, z, 0, 1, 0); } for (let i = 0; i < r; i++) { const a = b + i * 2; F.i.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    for (const s of [1, -1]) { const C0 = s > 0 ? PI : 2 * PI, C1 = s > 0 ? PI - R8 : 2 * PI + R8, a = min(C0, C1), b = max(C0, C1); pietre(F, 3.75 * s, -9, .75, 1.63, a, b, -.1, .22, 2, MC, 0xA9AEB3, s > 0 ? 1 : 0); corona(F, 3.75 * s, -9, 1.61, 1.76, a, b, -.1, .245, COR, 8); if (!bi) corona(F, 3.75 * s, -9, 1.75, 1.85, a, b, .1, .122, 0x3A3F47, 8); }
    for (let i = 0; i < 4; i++) F.box(-1.78 + i * 1, .1, -8.92, .56, .042, .8, BI, D); // strisce
    for (let i = 0; i < 4; i++) { const x = -1.82 + i * .47; piatto(F, [[x, -7.5], [x + .36, -7.5], [x + .18, -7.94]], .142, BI); } // dare precedenza: i denti guardano chi arriva
    const px = -2.98, pz = -8.62; F.cyl(px, .2, pz, .12, .1, .12, 0x252A31, 8, D); F.cyl(px, .3, pz, .05, .05, 2.75, 0x8D949B, 7, D); F.cyl(px, 1.98, pz, .37, .37, .07, 0x1B62B8, 18, { d: 0, q: [PI / 2, 0, 0], g: .4 }); F.cyl(px, 1.98, pz - .005, .4, .4, .05, BI, 18, { d: 0, q: [PI / 2, 0, 0] });
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + .3, P_ = (r, g) => [px + cos(g) * r, 2.005 + sin(g) * r], L = []; for (const g of [0, .5, 1, 1.3]) L.push(P_(.27, a - g)); for (const g of [1.3, 1, .5, 0]) L.push(P_(.17, a - g)); for (let j = 0; j < 3; j++) cartello(F, [L[j], L[j + 1], L[6 - j], L[7 - j]], pz - .045, BI); cartello(F, [P_(.34, a - 1.25), P_(.1, a - 1.25), P_(.22, a - 1.85)], pz - .045, BI); }
    const tr = (r, z, c) => cartello(F, [[px - r * .87, 2.84 + r * .5], [px + r * .87, 2.84 + r * .5], [px, 2.84 - r]], z, c); F.box(px - .3, 2.72, pz - .02, .6, .3, .05, 0x8D949B, D); tr(.52, pz - .04, 0xC7202A); tr(.31, pz - .05, BI);
  } F.at(...o, 0); return F;
}
export function dati(C, v, br, t) { const k = '#rot|' + [v, br.join(''), t === 'cic' ? 'c' : 'a'].join('|'); let M = C.mod.get(k); if (!M) { const F = new Forma(); disegna(F, v, br, t); M = F.dati(); C.mod.set(k, M); } return M; }
// chiamata da blocco(): la casella del centro porta il disegno di tutte. Torna 1 se la casella non va disegnata come strada
export function pezzo(C, s, L, luci) { if (C._ron?.has(C.kS(s))) return 1; if (!s.ro) return 0; if (posto(s) !== 5) return 1; const d = dati(C, disegno(s), bracci(C, s.a, s.b), s.t), x = s.a * CASA + 3, z = s.b * CASA + 3; L.push({ d, x, y: s.y, z }); for (const l of d.luci) luci.push([l[0] + x, l[1] + s.y, l[2] + z]); return 1; }

// ---- ci sta? ----
const VOCE = { id: 's_rot', n: 'Rotonda', cat: 'strade', tipo: 'mo', rot: 1, c: 60, k: 1, W: 18, D: 18, uno: 'Tocca dove la vuoi, anche su un incrocio', crea: 'Metti qui', f: F => { const [x, y, z] = F._o; F.at(x + 9, y, z + 9); disegna(F, 0, [1, 1, 1, 1], 'asf'); } };
const pianta = o => DEF[o.t]?.cat === 'natura' && DEF[o.t].tipo === 'folla';
// (a, b) = casella del centro. Dà { ok, h, t, D terra da spianare, via alberi, br lati } oppure { m: perché no }
export function prova(C, a, b) {
  const S = [], no = m => ({ m }); let h = null; for (let p = 1; p < 10; p++) { const A = a + da(p), Z = b + db(p), P = C.pila(A, Z), q = P[0]; if (P.length > 1) return no('Qui ci sono due strade una sopra l’altra'); if (!q) continue; if (q.ro) return no('Qui c’è già una rotonda'); if (q.t === 'fer') return no('Qui passano i binari'); if (q.t === 'tra') return no('Qui passa il tram'); if (q.tu) return no('Qui passa una galleria'); if (q.ponte) return no('Qui passa un ponte'); S.push([q, p]); }
  const ce = S.find(x => x[1] === 5); if (ce) h = ce[0].h; else if (S.length) { const c = {}; for (const [q] of S) c[q.h] = (c[q.h] || 0) + 1; h = +Object.keys(c).sort((x, y) => c[y] - c[x])[0]; }
  // le strade che arrivano devono restare attaccate
  const arr = []; for (let k = 0; k < 4; k++) { const [x, z] = LATI[k], q = C.pila(a + x * 2, b + z * 2).find(q => q.t !== 'fer'); if (q) arr.push([k, q]); } if (h === null) { const v = arr.filter(([, q]) => !q.tu); if (v.length) { const c = {}; for (const [, q] of v) c[q.h] = (c[q.h] || 0) + 1; h = +Object.keys(c).sort((x, y) => c[y] - c[x])[0]; } else h = terreno(a, b) ?? terreno(a + 1, b); } if (h === null) return no('Serve terra ferma');
  for (const [q, p] of S) { const k = LATO[p]; for (let d = 0; d < 4; d++) { const u = q.a + LATI[d][0] - a, v = q.b + LATI[d][1] - b; if (abs(u) < 2 && abs(v) < 2) continue; const n = C.vicL(q, ...LATI[d]); if (!n) continue; if (d !== k) return no('C’è un’altra strada troppo vicina'); if (abs(n.h - h) > 1) return no('Qui la strada sale troppo'); } }
  const D = [], via = new Set(); let mi = 99, ma = -99; for (let X = (a - 1) * CASA; X < (a + 2) * CASA; X++) for (let Z = (b - 1) * CASA; Z < (b + 2) * CASA; Z++) { if (!haLotto(floor(X / LOT), floor(Z / LOT))) return no('Serve terra ferma'); const q = H(X, Z); if (q < 1 || acquaA(X, Z) !== undefined) return no('Serve terra ferma'); mi = min(mi, q); ma = max(ma, q); const o = C.chi.get(k2(X, Z)); if (o) { const u = X + .5 - a * CASA - 3, v = Z + .5 - b * CASA - 3; if (o.mo || !pianta(o)) { if (o.mo || DEF[o.t].tipo === 'ed' || hypot(max(0, abs(u) - .5), max(0, abs(v) - .5)) < 9.03) return no('Qui è già occupato'); } else if (hypot(max(0, abs(u) - .5), max(0, abs(v) - .5)) < 9.03 || q !== h) via.add(o); } if (q !== h) D.push([X, Z, q, undefined, h, undefined]); }
  if (ma - h > 3 || h - mi > 3) return no('Serve un posto in piano'); const ti = {}; for (const [q] of S) ti[q.t] = (ti[q.t] || 0) + 1; for (const [, q] of arr) ti[q.t] = (ti[q.t] || 0) + 1; const t = ti.cic && ti.cic >= (ti.asf || 0) + (ti.via || 0) ? 'cic' : ti.via > (ti.asf || 0) ? 'via' : 'asf', br = [0, 0, 0, 0]; for (const [k, q] of arr) if (abs(q.h - h) < 2) br[k] = C.auto(q) && !(q.ro && LATO[posto(q)] !== (k + 2) % 4) ? 1 : q.ro ? 0 : 2; return { ok: 1, a, b, h, t, D, via: [...via], br };
}
const ricorda9 = (C, a, b) => { const M = new Map(); for (let p = 1; p < 10; p++) { const k = sk(a + da(p), b + db(p)), s = C.str.get(k); M.set(k, s ? { s, c: { ...s } } : null); } return M; };
const rimetti9 = (C, M) => { for (const [k, v] of M) { const [a, b] = k.split(',').map(Number); if (v) { for (const q in v.s) if (!(q in v.c)) delete v.s[q]; Object.assign(v.s, v.c); C.str.set(k, v.s); } else C.str.delete(k); C.sporcaStr(a, b); } spreca(C); };
const ordine = (C, K) => { const E = new Map(C.str); C.str.clear(); for (const k of K) if (E.has(k)) { C.str.set(k, E.get(k)); E.delete(k); } for (const [k, v] of E) C.str.set(k, v); };
const sporca9 = (C, a, b) => { for (let p = 1; p < 10; p++) C.sporcaStr(a + da(p), b + db(p)); spreca(C); };
// la mette davvero. Torna come si disfa
export function posa(C, p, v, costo) {
  const { a, b, h } = p, M = ricorda9(C, a, b); for (const o of p.via) C.leva(o); if (p.D.length) C.applica(p.D, true); C.soldi -= costo;
  for (let i = 1; i < 10; i++) { const k = sk(a + da(i), b + db(i)), q = M.get(k)?.c; C.str.set(k, { l: undefined, t: p.t, a: a + da(i), b: b + db(i), ar: q?.ar?.slice(0, 6), h, y: h * B, ponte: false, dep: 0, tu: 0, cu: 1, ro: v * 10 + i, n: q?.n ?? 0, pg: (q ? C.resaStr(q) : 0) + (i === 5 ? costo : 0) }); } sporca9(C, a, b);
  return () => { rimetti9(C, M); if (p.D.length) C.applica(p.D, false); C.rimetti(p.via); C.soldi += costo; };
}
// torna un incrocio normale con le sue strade. Torna [come si disfa, monete rese]
export function togli(C, s) {
  const [a, b] = centro(s), M = ricorda9(C, a, b), br = bracci(C, a, b), n = br.filter(Boolean).length, K = [...C.str.keys()]; let r = 0; for (let i = 1; i < 10; i++) { const k = sk(a + da(i), b + db(i)), q = C.str.get(k); if (n && (i === 5 || LATO[i] >= 0 && br[LATO[i]])) { let pg = q.pg ?? C.resaStr(q); if (i === 5) { const base = DEF['s_' + q.t]?.c || 0, su = max(0, pg - base); r += su; pg -= su; } C.str.set(k, { ...q, ro: undefined, ro0: undefined, cu: undefined, pg, _pz: undefined, _pk: undefined }); } else { r += C.resaStr(q); C.str.delete(k); } } C.soldi += r; sporca9(C, a, b); return [() => { rimetti9(C, M); ordine(C, K); C.soldi -= r; }, r];
}
// la gomma passa su un pezzo: se ne va tutta la rotonda, e Annulla la rimette tutta
export function gomma(C, tr, a, b, ricorda) { const s = C.nro && C.str.get(sk(a, b)); if (!s?.ro || s.l) return 0; const [x, z] = centro(s); let r = 0; for (let p = 1; p < 10; p++) { const q = C.str.get(sk(x + da(p), z + db(p))); ricorda(C, tr, x + da(p), z + db(p)); if (q !== s) r += C.resaStr(q); } C.soldi += r; tr.sp -= r; return C.mettiStr(a, b, null, 0, 1); }

// ---- lo strumento: il dito la muove, si vede vera, poi "Metti qui" ----
let K = null; const mSi = new T.MeshBasicMaterial({ color: 0x4CE07A, transparent: true, opacity: .42, depthWrite: false }), mNo = new T.MeshBasicMaterial({ color: 0xFF4438, transparent: true, opacity: .45, depthWrite: false });
export function strumento(k, MTI) { K = k; const R = new Strumento(k); for (const n of ['scegli', 'tocca', 'metti', 'via', 'poi', 'prova']) { const f = MTI[n].bind(MTI); MTI[n] = (...a) => n === 'scegli' ? (R.via(), a[0].rot ? R.scegli(a[0]) : f(...a)) : n === 'via' ? (R.via(), f()) : R.d ? R[n]?.(...a) : f(...a); } k.ROT = R; return R; }
export class Strumento {
  constructor(k) { this.k = k; this.d = null; this.v = 0; }
  scegli(d) { this.d = d; this.p = null; this.v = this.k.G.st.rov || 0; $('metti').hidden = false; $('mano').hidden = true; $('met2').classList.remove('due'); $('gira').hidden = $('colore').hidden = true; $('colori').hidden = true; this.modi(); this.k.PR?.pulisci?.(); this.vicina(); }
  modi() { const m = $('modi'); m.hidden = false; m.innerHTML = `<div class="tab" role="group" aria-label="Centro">${NOMI.map((n, i) => `<button data-v="${i}"${i === this.v ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"'}>${n}</button>`).join('')}</div>`; m.querySelectorAll('button').forEach(b => b.onclick = () => { this.v = +b.dataset.v; this.k.G.st.rov = this.v || undefined; this.k.snd.clac(0, .5); this.modi(); if (this.p) this.mostra(this.p, 1); }); }
  testo(p) { const a = $('aiuto'), n = p?.br?.filter(Boolean).length; a.classList.toggle('mal', !!p?.m); a.textContent = p?.m || (!p ? this.d.uno : n > 1 ? 'Qui va bene' : n ? 'Qui va bene. Attacca le altre strade ai lati' : 'Poi disegna le strade fino ai lati'); $('metti').textContent = this.d.crea; $('metti').classList.toggle('no', !p?.ok); }
  // il posto migliore attorno al dito: gli incroci e le strade che finiscono attirano
  cerca(x, z, r = 2) { const { G } = this.k, a0 = floor(x / CASA), b0 = floor(z / CASA); let be = null, m = 1e9; for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { const a = a0 + i, b = b0 + j, ce = G.str.get(sk(a, b)), inc = ce && LATI.filter(([x, z]) => G.vicL(ce, x, z)).length > 2, d = hypot(a * 6 + 3 - x, b * 6 + 3 - z); if (!inc && d > 15 || d - 21 > m) continue; const p = prova(G, a, b); if (!p.ok) continue; const n = p.br.filter(Boolean).length, v = d - [0, 3, 5.5, 7.5, 9][n] - (inc ? 6 : 0); if (v < m) { m = v; be = p; } } return be; }
  vicina() { const { G, C } = this.k; let be = null, m = 60; for (const s of G.str.values()) { const d = hypot(s.a * 6 + 3 - C.x, s.b * 6 + 3 - C.z); if (d > m || s.ro || s.l || LATI.filter(([x, z]) => G.vicL(s, x, z)).length < 3) continue; const p = prova(G, s.a, s.b); if (p.ok) { m = d; be = p; } } be ||= this.cerca(C.x, C.z, 2); if (!be) for (let r = 3; r < 9 && !be; r++) be = this.cerca(C.x + (r % 2 ? 1 : -1) * r * 6, C.z + (r % 3 - 1) * r * 6, 2); this.mostra(be || { a: floor(C.x / 6), b: floor(C.z / 6), ...prova(G, floor(C.x / 6), floor(C.z / 6)) }); if (be) this.k.vola(be.a * 6 + 3, be.b * 6 + 3, min(this.k.C.d, 130), undefined, .7); }
  tocca(x, z, inizio) { const a = floor(x / 6), b = floor(z / 6), id = floor(x / 2) + ',' + floor(z / 2) + this.k.G.ver; if (inizio) this.k.snd.clac(0, .4); if (id === this.id) return; this.id = id; const p = this.cerca(x, z) || { a, b, ...prova(this.k.G, a, b) }; if (this.p && p.a === this.p.a && p.b === this.p.b && !p.ok === !this.p.ok) return; if (!inizio) this.k.snd.clac(0, .25); this.mostra(p); }
  // la rotonda vera, sopra il prato già spianato, con le strade vecchie e gli alberi nascosti
  mostra(p, solo) {
    const { G, sc } = this.k; if (!solo) { this.scopri(); this.p = p; } this.butta(); const x = p.a * 6 + 3, z = p.b * 6 + 3; if (!solo && p.ok) { if (p.D.length) { G.applica(p.D, true); G._roD = p.D; } G._ron = new Set(); for (let i = 1; i < 10; i++) { const A = p.a + da(i), Z = p.b + db(i); if (G.str.has(sk(A, Z))) { G._ron.add(sk(A, Z)); G.sporcaStr(A, Z); } } for (const o of p.via) { o.via = true; G.sporca(o); } G.aggiorna(99); }
    const y = p.ok ? p.h * B : max(.6, H(p.a * 6 + 3, p.b * 6 + 3) * B), br = p.br || [0, 0, 0, 0], q = this.q = malla(unisci([{ d: dati(G, this.v, br, p.t || 'asf'), x: 0, y: 0, z: 0 }]), { value: 1e6 }); q.position.set(x, y + .2, z); /* un filo sopra i bottoncini del prato */ q.material.transparent = !p.ok; q.material.opacity = p.ok ? 1 : .72; if (!p.ok) q.material.color?.setRGB(1, .42, .38); sc.add(q); const e = this.e = new T.Mesh(new T.PlaneGeometry(18.5, 18.5).rotateX(-PI / 2), p.ok ? mSi : mNo); e.position.set(x, y + .24, z); e.renderOrder = 5; sc.add(e); this.testo(p);
  }
  butta() { const { sc } = this.k; if (this.q) { sc.remove(this.q); this.q.geometry.dispose(); this.q.material.dispose(); this.q.customDepthMaterial?.dispose(); this.q = null; } if (this.e) { sc.remove(this.e); this.e.geometry.dispose(); this.e = null; } }
  scopri() { const { G } = this.k, p = this.p; if (G._roD) { G.applica(G._roD, false); G._roD = null; } if (G._ron) { const L = [...G._ron]; G._ron = null; for (const k of L) G.sporcaStr(...k.split(',').map(Number)); } if (p?.ok) for (const o of p.via) if (o.via) { o.via = false; G.sporca(o); } if (p?.ok) G.aggiorna(99); }
  via() { if (!this.d) return; this.butta(); this.scopri(); this.d = this.p = this.id = null; }
  metti() {
    const { k } = this, { G } = k, p0 = this.p; if (!p0?.ok) { k.snd.no(); k.avviso(p0?.m || this.d.uno); return; } const q = G.costo(this.d); if (q > G.soldi && !G.libero) { k.snd.no(); k.avviso(k.manca(q - G.soldi)); return; } this.butta(); this.scopri(); this.p = null; const p = prova(G, p0.a, p0.b); if (!p.ok) return this.mostra({ a: p0.a, b: p0.b, ...p }); const v = this.v; k.fai(posa(G, p, v, q)); k.cambiato(); k.chiudiCos(); festa(k, p.a, p.b); k.vola(p.a * 6 + 3, p.b * 6 + 3, min(max(k.C.d, 62), 95), undefined, 1); k.sporco();
  }
}
function festa(k, a, b) { navigator.vibrate?.(12); for (let i = 0; i < 9; i++) k.snd.clac(i * .05, .8); const x = a * 6 + 3, z = b * 6 + 3, y = k.G.suolo(x + 5, z) + .2; for (let i = 0; i < 6; i++) k.V.fx.polvere(x + cos(i) * 7, y, z + sin(i) * 7, 3); }

// ---- le schede ----
const CSS = '.roc{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:2px 0 14px}.roc button{display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px 8px 10px;border-radius:16px;background:#e8edf2;font-size:16px;font-weight:600;color:var(--gr)}.roc img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:11px;display:block;background:#cdeaf5}.roc .on{background:var(--ink);color:#fff}'; let css = 0;
// tocchi la rotonda: il centro che vuoi, oppure la togli
export function scheda({ C, s, el, foglio, bott, fai, cambiato, avviso, snd, chiudi }) {
  if (!css) { css = 1; const q = el('style'); q.textContent = CSS; document.head.append(q); } const [a, b] = centro(s), K0 = sk(a, b), v0 = disegno(s), g = el('div', 'roc'), tutte = v => { for (let p = 1; p < 10; p++) { const q = C.str.get(sk(a + da(p), b + db(p))); if (q?.ro) q.ro = v * 10 + p; } C.sporcaStr(a, b); };
  NOMI.forEach((n, v) => { const e = el('button', v === v0 ? 'on' : ''), i = new Image(); i.alt = ''; K?.foto(DEF['rot_' + v], i); e.append(i, n); e.setAttribute('aria-pressed', v === v0); e.onclick = () => { if (v === v0) return; tutte(v); fai(() => tutte(v0)); snd.clac(0, .7); cambiato(); const q = C.str.get(K0); if (q?.ro) scheda({ C, s: q, el, foglio, bott, fai, cambiato, avviso, snd, chiudi }); }; g.append(e); });
  foglio('Rotonda', g, bott('Togli la rotonda', () => { const q = C.str.get(K0); if (!q?.ro) return chiudi(); const [f, r] = togli(C, q); fai(f); snd.clac(); chiudi(); cambiato(); avviso(r ? `Tolta: +${r} monete` : 'Tolta'); K?.pillola?.(); }, 'gr'));
}
// tocchi un incrocio (o la casella accanto, il dito è grosso) dove ci sta: un bottone solo
export function invita({ C, s, bott, fai, cambiato, avviso, snd, chiudi }) {
  if (s.ro || s.l || s.t === 'fer') return null; const inc = q => q && !q.l && !q.ro && LATI.filter(([x, z]) => C.vicL(q, x, z)).length > 2; if (!inc(s)) s = LATI.map(([x, z]) => C.vicL(s, x, z)).find(inc); if (!s) return null; const p = prova(C, s.a, s.b); if (!p.ok) return null; const q = C.costo(VOCE); const e = bott(q ? `Fai una rotonda: ${q} monete` : 'Fai una rotonda', () => { const p = prova(C, s.a, s.b); if (!p.ok) { snd.no(); return avviso(p.m); } if (q > C.soldi && !C.libero) { snd.no(); return avviso(K ? K.manca(q - C.soldi) : 'Monete finite'); } fai(posa(C, p, C.st.rov || 0, q)); cambiato(); chiudi(); if (K) festa(K, p.a, p.b); K?.pillola?.(); }); e.id = 'rotb'; return e;
}
