// Le forme della montagna: solo numeri. Un "campo" è un pezzo di terra com'è adesso e come diventerebbe.
import { PEZ, LOT, CASA, H, acquaA, haLotto, k2, rum } from './mondo.js';
import { DEF } from './dati.js'; import { caso } from './motore.js';
const { floor, ceil, round, min, max, abs, hypot, sin, cos, PI, atan2 } = Math, lim = (v, a, b) => v < a ? a : v > b ? b : v, sm = t => { t = lim(t, 0, 1); return t * t * (3 - 2 * t); }, mp = (a, b, t) => a + (b - a) * t, cre = v => 1 - abs(2 * v - 1);
// ---- com'è la terra adesso, a pezzi di 24, letta una volta sola ----
// tipo: 0 libera, 1 cosa fissa (casa, strada, oggetto), 2 acqua, 3 mare o fuori, 4 strada che può passare in galleria, 5 sopra una galleria
export class Terreno {
  constructor(C) { this.C = C; this.m = new Map(); }
  pulisci() { this.m.clear(); this.q?.clear(); }
  pezzo(a, b) {
    const k = a * 1e4 + b; let p = this.m.get(k); if (p) return p; const C = this.C, h = new Int16Array(PEZ * PEZ), t = new Uint8Array(PEZ * PEZ), v = new Int16Array(PEZ * PEZ); let i = 0;
    for (let x = a * PEZ; x < (a + 1) * PEZ; x++) for (let z = b * PEZ; z < (b + 1) * PEZ; z++, i++) { const q = acquaA(x, z), y = h[i] = H(x, z); v[i] = y; if (!haLotto(floor(x / LOT), floor(z / LOT)) || y < 1 && q === undefined) { t[i] = 3; continue; } if (q !== undefined) { t[i] = 2; v[i] = q; continue; }
      const L = C.pila(floor(x / CASA), floor(z / CASA)); if (L.length) { const s = L[0]; v[i] = s.h; t[i] = L.length > 1 || s.ponte ? 1 : s.tu ? 5 : 4; if (s.ponte) v[i] = y; continue; } const o = C.chi.get(k2(x, z)); if (o && !(DEF[o.t].cat === 'natura' && DEF[o.t].tipo === 'folla')) t[i] = 1; }
    this.m.set(k, p = { h, t, v }); return p;
  }
  // la stessa terra con sopra un progetto non ancora fatto: L = [x, z, w, d, tipo, quota]
  sopra(c, L) { const n = new Terreno(this.C), me = this; n.pezzo = function (a, b) { const k = a * 1e4 + b; let p = this.m.get(k); if (p) return p; const q = me.pezzo(a, b); p = { h: q.h.slice(), t: q.t.slice(), v: q.v.slice() }; const X = a * PEZ, Z = b * PEZ; if (c.i(X, Z) >= 0) for (let i = 0; i < PEZ * PEZ; i++) { const j = c.i(X + floor(i / PEZ), Z + i % PEZ); if (c.n[j] !== c.o[j]) { p.h[i] = c.n[j]; if (p.t[i] === 0) p.v[i] = c.n[j]; } } for (const [x, z, w, d, t, v] of L) for (let i = max(x, X); i < min(x + w, X + PEZ); i++) for (let j = max(z, Z); j < min(z + d, Z + PEZ); j++) { const e = (i - X) * PEZ + j - Z; p.t[e] = t; p.v[e] = v; } this.m.set(k, p); return p; }; return n; }
  // una casella da 6: [quota in mezzo, più bassa, più alta, tipo]. Tipo: 0 libera, 1 occupata, 2 acqua o mare
  cas(a, b) { const k = a * 1e4 + b; let r = (this.q ||= new Map()).get(k); if (r) return r; const p = this.pezzo(floor(a / 4), floor(b / 4)), i0 = (((a % 4) + 4) % 4) * 6, j0 = (((b % 4) + 4) % 4) * 6, L = []; let t = 0, fu = 0, la = 0; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const e = (i0 + i) * PEZ + j0 + j, y = p.t[e]; if (y === 1 || y === 4 || y === 5) t = 1; else if (y === 2 || y === 3) { fu++; if (y === 2) la = 1; } else L.push(p.h[e]); } if (!t && fu) t = 2; if (L.length) L.sort((x, y) => x - y); else L.push(3); this.q.set(k, r = [L.length >> 1 ? L[L.length >> 1] : L[0], L[0], L[L.length - 1], t, fu, la]); return r; }
}
export class Campo {
  constructor(te, x0, z0, x1, z1) { const a0 = floor(x0 / PEZ), b0 = floor(z0 / PEZ), a1 = floor(x1 / PEZ), b1 = floor(z1 / PEZ); Object.assign(this, { te, a0, b0, na: a1 - a0 + 1, nb: b1 - b0 + 1, x0: a0 * PEZ, z0: b0 * PEZ }); const w = this.w = this.na * PEZ, d = this.d = this.nb * PEZ; this.o = new Int16Array(w * d); this.n = new Int16Array(w * d); this.t = new Uint8Array(w * d); this.v = new Int16Array(w * d); for (let a = 0; a < this.na; a++) for (let b = 0; b < this.nb; b++) { const p = te.pezzo(a0 + a, b0 + b); for (let i = 0; i < PEZ; i++) { const r = (a * PEZ + i) * d + b * PEZ; this.o.set(p.h.subarray(i * PEZ, (i + 1) * PEZ), r); this.t.set(p.t.subarray(i * PEZ, (i + 1) * PEZ), r); this.v.set(p.v.subarray(i * PEZ, (i + 1) * PEZ), r); } } this.n.set(this.o); this.gal = []; }
  i(x, z) { const a = x - this.x0, b = z - this.z0; return a < 0 || b < 0 || a >= this.w || b >= this.d ? -1 : a * this.d + b; }
  alt(x, z) { const i = this.i(x, z); return i < 0 ? H(x, z) : this.n[i]; }
  // le cose che ci sono già restano alla loro quota: attorno il monte scende dolce fino a loro. S = quanto è ripido il raccordo
  rispetta(F, S = 1.15, forza) {
    const { w, d, t, v, o, n } = this, N = w * d, hi = new Float32Array(N).fill(99), lo = new Float32Array(N).fill(-99), gal = new Map(); this.gal = [];
    // una strada coperta per intero passa in galleria, le altre stanno in una valletta
    if (forza) for (let a = 0; a < w; a += CASA) for (let b = 0; b < d; b += CASA) { const i = a * d + b; if (t[i] !== 4) continue; let m = 99; for (let p = 0; p < CASA; p++) for (let q = 0; q < CASA; q++) m = min(m, F[i + p * d + q]); if (m >= v[i] + 7) gal.set(i, 1); }
    // gallerie di una casella sola no
    for (const i of [...gal.keys()]) { let c = 0; for (const k of [CASA * d, -CASA * d, CASA, -CASA]) if (gal.has(i + k)) c++; if (!c) gal.delete(i); }
    for (const i of gal.keys()) { for (let p = 0; p < CASA; p++) for (let q = 0; q < CASA; q++) t[i + p * d + q] = 6; this.gal.push([this.x0 + floor(i / d), this.z0 + i % d]); }
    for (let i = 0; i < N; i++) { const k = t[i]; if (k === 1 || k === 4) hi[i] = lo[i] = v[i]; else if (k === 2) hi[i] = lo[i] = v[i]; else if (k === 3) { hi[i] = 1; } }
    const dg = S * 1.38; for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) { const i = a * d + b; let h = hi[i], l = lo[i]; if (a) { h = min(h, hi[i - d] + S); l = max(l, lo[i - d] - S); if (b) { h = min(h, hi[i - d - 1] + dg); l = max(l, lo[i - d - 1] - dg); } if (b < d - 1) { h = min(h, hi[i - d + 1] + dg); l = max(l, lo[i - d + 1] - dg); } } if (b) { h = min(h, hi[i - 1] + S); l = max(l, lo[i - 1] - S); } hi[i] = h; lo[i] = l; }
    for (let a = w - 1; a >= 0; a--) for (let b = d - 1; b >= 0; b--) { const i = a * d + b; let h = hi[i], l = lo[i]; if (a < w - 1) { h = min(h, hi[i + d] + S); l = max(l, lo[i + d] - S); if (b) { h = min(h, hi[i + d - 1] + dg); l = max(l, lo[i + d - 1] - dg); } if (b < d - 1) { h = min(h, hi[i + d + 1] + dg); l = max(l, lo[i + d + 1] - dg); } } if (b < d - 1) { h = min(h, hi[i + 1] + S); l = max(l, lo[i + 1] - S); } hi[i] = h; lo[i] = l; }
    for (let i = 0; i < N; i++) { const k = t[i]; if (k === 1 || k === 2 || k === 3 || k === 4) { n[i] = o[i]; continue; } let f = F[i]; if (k === 6) { n[i] = round(max(min(f, max(o[i], hi[i])), v[i] + 6)); continue; } if (f > o[i]) f = min(f, max(o[i], hi[i])); else if (f < o[i]) f = max(f, min(o[i], lo[i])); if (k === 5) f = max(f, min(o[i], v[i] + 6)); n[i] = lim(round(f), 1, 44); }
  }
  // l'elenco delle caselle che cambiano, come lo vuole la città
  D() { const L = [], { w, d, n, o } = this; for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) { const i = a * d + b; if (n[i] !== o[i]) L.push([a + this.x0, b + this.z0, o[i], undefined, n[i], undefined]); } return L; }
}
// unione morbida: due monti vicini si toccano con una valletta, non con uno spigolo
const smax = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return max(a, b) + h * h * k * .25; };
const ru = (x, z, s) => rum(x + s * 13.7 + 300, z + s * 7.3 + 300);
// profilo di un monte: t = 1 in cima, 0 al piede, sotto zero fuori
const pro = (t, A) => t <= 0 ? t * A * .9 : A * (.62 * Math.pow(t, 1.5) + .38 * sm(t));
// ogni forma: (u, v) dal centro, in bottoncini -> livelli sopra il piano, oppure niente
export const FORME = {
  collina: (u, v, g) => { const { R, A, s } = g, w = (ru(u * .05, v * .05, s) - .5) * R * .5, d = (hypot(u, v) + w * 1.3) / R, t = 1 - d; return t <= 0 ? t * A * 1.4 : A * (.72 * sm(t * 1.25) + .28 * t) + (ru(u * .13, v * .13, s) - .5) * A * .22 * min(1, t * 4); },
  monte: (u, v, g) => creste(g.S ||= radici(g.R, g.A, g.s), u, v, g.s, g.A),
  // due monti e in mezzo un passo piano, comodo per una strada o un rifugio
  sella: (u, v, g) => { const { R, A, s } = g, q = round(A * .42), S = g.S ||= (() => { const L = [...radici(R * 1.05, A, s, -R), ...radici(R * .95, A * .86, s + 5, R * .96)]; pz(L, [-R, 0, A], [0, 0, q + 2], R * 1.5); pz(L, [0, 0, q + 2], [R * .96, 0, A * .86], R * 1.5); return L; })(), h = creste(S, u, v, s, A), e = hypot(u / (R * .5), v / (R * .58)) + (ru(u * .09, v * .09, s) - .5) * .9; if (e > 1.5) return h; const m = e < .85 ? 1 : 1 - sm((e - .85) / .65); return mp(h, max(q, h > q ? q : mp(h, q, .9)), m); },
  // piano grande in alto, bordi a balze: la parte piatta è tutta alla stessa quota
  altopiano: (u, v, g) => { const { R, A, s } = g, w = (ru(u * .04, v * .04, s) - .5) * R * .62 + (ru(u * .16, v * .16, s) - .5) * 3.5, d = hypot(u, v) + w, R0 = R * .68; if (d < R0) return A; const t = 1 - (d - R0) / (R - R0), c = cre(ru(u * .11, v * .11, s + 2)) * .22; return t <= 0 ? t * A : A * lim(.5 * t + .5 * sm(t * 1.15) + (t < .93 ? (c - .1) * sin(t * PI) : 0), 0, 1) - (t < .97 ? .55 : 0); },
  // gradoni larghi che seguono il pendio: orti, vigne, case
  terrazze: (u, v, g) => { const { R, A, s } = g, w = (ru(u * .045, v * .045, s) - .5) * R * .6, d = (hypot(u, v * 1.05 + R * .12) + w) / R, t = 1 - d; if (t <= 0) return t * A * 1.5; const f = A * min(1, t * 1.25), q = min(A, floor(f / 3 + .5) * 3), k = lim((v + R * .3 + (ru(u * .1, v * .1, s + 3) - .5) * 9) / 5, 0, 1); return k > .5 ? q : min(A, f + (ru(u * .2, v * .2, s) - .5) * 1.2); },
};
// l'ossatura: creste che partono dalla cima e scendono girando, ognuna con qualche costola. Ogni pezzo: [x0, z0, h0, x1, z1, h1, dx, dz, l2, larghezza]
const pz = (L, a, b, W) => { const dx = b[0] - a[0], dz = b[1] - a[1]; L.push([a[0], a[1], a[2], b[0], b[1], b[2], dx, dz, dx * dx + dz * dz || 1, W]); };
function radici(R, A, s, ox = 0) {
  const L = [], c = (i, j = 0) => caso(i * 3.1 + s * 17.3, j * 5.7 + s * 3.9), n = R > 30 ? 5 : 4, a0 = c(1) * 6.28; for (let k = 0; k < n; k++) { const gr = k < 2 ? 1 : .55 + c(k, 2) * .35; let a = a0 + (k + (c(k, 1) - .5) * .55) * 6.283 / n, p = [ox, 0, A], le = R * (.78 + c(k, 3) * .2) * (.75 + gr * .25); const N = 5; for (let i = 1; i <= N; i++) { const t = i / N; a += (c(k * 9 + i, 4) - .5) * .8; const q = [p[0] + cos(a) * le / N, p[1] + sin(a) * le / N, max(0, A * (Math.pow(1 - t, 1.1) * (.5 + .5 * gr) + (i === 1 ? .05 : 0) * gr + (c(k * 9 + i, 5) - .45) * .13 * (1 - t)))]; pz(L, p, q, R); if (i > 1 && i < N) for (const v of c(k * 9 + i, 6) > .5 ? [1] : [-1]) { const b = a + v * (.75 + c(k, i) * .5), l = le * .34 * (1.15 - t * .5); pz(L, q, [q[0] + cos(b) * l, q[1] + sin(b) * l, q[2] * .35], R * .8); } p = q; } }
  return L;
}
function creste(S, u, v, s, A) {
  const R = S.R ||= S[0][9], x = u + (ru(u * .07, v * .07, s) - .5) * R * .2, z = v + (ru(u * .07, v * .07, s + 9) - .5) * R * .2; let m = -9; for (const q of S) { const t = lim(((x - q[0]) * q[6] + (z - q[1]) * q[7]) / q[8], 0, 1), h = q[2] + (q[5] - q[2]) * t, dx = x - q[0] - q[6] * t, dz = z - q[1] - q[7] * t, d = Math.sqrt(dx * dx + dz * dz), W = q[9] * (.16 + .5 * Math.sqrt(h / A)), k = 1 - (Math.sqrt(d * d + 4) - 1.4) / W, f = k > 0 ? h * (.8 * k + .2 * k * k) : k * W * .35; m = m > f + 2.4 || f > m + 2.4 ? (m > f ? m : f) : smax(m, f, 2.4); }
  return m <= 0 ? m : m + (ru(u * .3, v * .3, s) - .5) * 1.3 * min(1, m / 4) + (cre(ru(u * .13, v * .13, s + 4)) - .5) * A * .1 * min(1, m / 6);
}
// distanza da una linea disegnata: [distanza, punto lungo la linea 0..1, lunghezza percorsa]
const linea = (P, x, z) => { let m = 1e9, s = 0, c = 0; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], dx = P[i][0] - a, dz = P[i][1] - b, l = P.l[i], t = lim(((x - a) * dx + (z - b) * dz) / (l * l || 1), 0, 1), d = hypot(x - a - dx * t, z - b - dz * t); if (d < m) { m = d; s = c + t * l; } c += l; } return [m, c ? s / c : 0, s]; };
export function pulita(Q) { // punti ogni 5 bottoncini, curve ammorbidite
  let P = [Q[0]]; for (const q of Q) { const u = P[P.length - 1]; if (hypot(q[0] - u[0], q[1] - u[1]) > 5) P.push(q); } const f = Q[Q.length - 1]; if (P.length < 2 || hypot(f[0] - P[P.length - 1][0], f[1] - P[P.length - 1][1]) > 2) P.push(f); for (let k = 0; k < 2; k++) P = P.map((p, i) => i && i < P.length - 1 ? [(P[i - 1][0] + 2 * p[0] + P[i + 1][0]) / 4, (P[i - 1][1] + 2 * p[1] + P[i + 1][1]) / 4] : p); P.l = P.map((p, i) => i ? hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0); P.L = P.l.reduce((a, b) => a + b, 0); return P;
}
// ---- le forme messe sulla terra ----
export function forma(te, g) {
  const { R, A, f } = g, E = f === 'sella' ? R * 2.15 : R * 1.3, ca = cos(g.r || 0), sa = sin(g.r || 0), c = new Campo(te, floor(g.x - E), floor(g.z - E), ceil(g.x + E), ceil(g.z + E)), F = new Float32Array(c.w * c.d), fn = FORME[f];
  // il piano di un altopiano è sopra quello che c'è già in mezzo
  let ba = 3; if (f === 'altopiano') { const L = []; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const q = H(floor(g.x + a * R * .2), floor(g.z + b * R * .2)); if (q > 0) L.push(q); } L.sort((a, b) => a - b); ba = max(3, L[L.length >> 1] || 3); } c.ba = ba;
  // i numeri della forma si calcolano una volta: trascinarla costa pochissimo
  const e = ceil(E), n1 = e * 2 + 1, kg = [f, R, A, g.s, g.r].join(); if (g.kg !== kg) { g.kg = kg; g.S = null; g.L = new Float32Array(n1 * n1).fill(NaN); } const M_ = g.L, X = floor(g.x), Z = floor(g.z);
  for (let a = 0; a < c.w; a++) for (let b = 0; b < c.d; b++) { const i = a * c.d + b, xi = c.x0 + a - X, zi = c.z0 + b - Z, o = c.o[i]; if (abs(xi) > e || abs(zi) > e || c.t[i] === 3) { F[i] = o; continue; } const im = (xi + e) * n1 + zi + e; let h = M_[im]; if (h !== h) { const x = xi + .5, z = zi + .5; h = M_[im] = fn(x * ca + z * sa, -x * sa + z * ca, g); } if (h < -4) { F[i] = o; continue; } if (f === 'altopiano') { const q = ba + h; F[i] = h >= A ? q : smax(o, q, 2); if (h >= A && o > q) F[i] = o > q + 7 ? o : q; } else if (f === 'terrazze') F[i] = max(o, 3 + h); else F[i] = smax(o, 2.45 + h, 2.6); }
  c.rispetta(F, 1.15, 1); if (f === 'terrazze') { const M = c.pia = []; for (let i = 0; i < c.n.length; i++) if (c.n[i] > 3 && c.n[i] !== c.o[i] && c.n[i] === round(F[i])) M.push(i); } return c;
}
export function catena(te, g) {
  const P = g.P, { R, A, s } = g, E = R * 1.5, S = [], c0 = (i, j = 0) => caso(i * 3.1 + s * 17.3, j * 5.7 + s * 3.9), n = max(1, round(P.L / (R * 1.25))), al = l => { const t = l / P.L, e = min(1, min(l, P.L - l) / (R * .8)), i = t * n; return A * (.42 + .58 * (e * e * (3 - 2 * e))) * (.76 + .24 * Math.pow(abs(cos(i * PI + PI * .5 * (n > 1 ? 1 : 1) + PI * .5)), .8) * (.8 + .4 * c0(round(i), 2)) / 1.0); }; let l = 0, lato = 1, pr = -99; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l1 = l + P.l[i]; pz(S, [a[0] - g.P[0][0], a[1] - P[0][1], al(l)], [b[0] - P[0][0], b[1] - P[0][1], al(l1)], R * 1.35); if (l1 - pr > R * .5) { pr = l1; lato = -lato; const di = atan2(b[1] - a[1], b[0] - a[0]) + lato * (1.05 + c0(i, 3) * .7), q = [b[0] - P[0][0], b[1] - P[0][1], al(l1) * .93], le = R * (.55 + c0(i, 4) * .3), m = [q[0] + cos(di) * le * .5, q[1] + sin(di) * le * .5, q[2] * .62]; pz(S, q, m, R * 1.1); const d2 = di + (c0(i, 5) - .5) * .9; pz(S, m, [m[0] + cos(d2) * le * .6, m[1] + sin(d2) * le * .6, q[2] * .15], R); } l = l1; }
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of P) { x0 = min(x0, x); x1 = max(x1, x); z0 = min(z0, z); z1 = max(z1, z); } const c = new Campo(te, floor(x0 - E), floor(z0 - E), ceil(x1 + E), ceil(z1 + E)), F = new Float32Array(c.w * c.d), [X, Z] = P[0];
  // solo i pezzi di cresta vicini a ogni quadrato da 12: con una linea lunga resta veloce
  for (let qa = 0; qa < c.w; qa += 12) for (let qb = 0; qb < c.d; qb += 12) { const mx = c.x0 + qa + 6 - X, mz = c.z0 + qb + 6 - Z, V = S.filter(q => { const t = lim(((mx - q[0]) * q[6] + (mz - q[1]) * q[7]) / q[8], 0, 1); return hypot(mx - q[0] - q[6] * t, mz - q[1] - q[7] * t) < q[9] * .75 + 14; }); for (let a = qa; a < qa + 12; a++) for (let b = qb; b < qb + 12; b++) { const i = a * c.d + b, o = c.o[i]; if (!V.length || c.t[i] === 3) { F[i] = o; continue; } const h = creste(V, c.x0 + a + .5 - X, c.z0 + b + .5 - Z, s, A); F[i] = h < -4 ? o : smax(o, 2.45 + h, 2.6); } }
  c.rispetta(F, 1.15, 1); return c;
}
// una valle lungo il dito: fondo piano e largo, versanti che salgono. In mezzo ai monti scava, sul piano alza i due fianchi
export function valle(te, g) {
  const P = g.P, { R, A, s } = g, E = R * 2.9; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of P) { x0 = min(x0, x); x1 = max(x1, x); z0 = min(z0, z); z1 = max(z1, z); } const c = new Campo(te, floor(x0 - E), floor(z0 - E), ceil(x1 + E), ceil(z1 + E)), F = new Float32Array(c.w * c.d), q0 = max(3, te.C ? H(floor(P[0][0]), floor(P[0][1])) : 3), e = P[P.length - 1], q1 = max(3, H(floor(e[0]), floor(e[1])));
  for (let a = 0; a < c.w; a++) for (let b = 0; b < c.d; b++) { const i = a * c.d + b, x = c.x0 + a + .5, z = c.z0 + b + .5, o = c.o[i]; F[i] = o; if (c.t[i] === 3) continue; const w = (ru(x * .05, z * .05, s) - .5) * R * .5, [d0, k] = linea(P, x, z); if (d0 > E) continue; const d = max(0, d0 + w * min(1, d0 / R)), fo = mp(q0, q1, k), sc = fo + (d < R * .55 ? 0 : (d - R * .55) * 1.05), ca = sin(PI * lim(k * 1.1 - .05, 0, 1)) ** .5, t = d < R * .55 ? 0 : d < R * 1.5 ? sm((d - R * .55) / (R * .95)) : 1 - sm((d - R * 1.5) / (R * 1.3)), h = A * t * (.72 + .5 * cre(ru(x * .06, z * .06, s + 1))) * ca + (ru(x * .25, z * .25, s) - .5) * t;
    let f = o > sc ? max(sc, o > fo + A + 6 ? mp(sc, o, .25) : sc) : o; if (d >= R * .5) f = max(f, 3 + h); F[i] = f; }
  c.rispetta(F); return c;
}
// ---- pianura in quota ----
// T = caselle da 6 ("a,b") tutte alla quota Q; i bordi si raccordano con un muretto basso e poi il pendio
export function pianura(te, T, Q, al = 2, pas = 1.05, ferme) {
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [a, b] of T) { x0 = min(x0, a * CASA); x1 = max(x1, a * CASA + CASA); z0 = min(z0, b * CASA); z1 = max(z1, b * CASA + CASA); } const E = 26, c = new Campo(te, x0 - E, z0 - E, x1 + E, z1 + E), N = c.w * c.d, di = new Float32Array(N).fill(99), F = new Float32Array(N), d = c.d; c.pia = [];
  const Qd = T[0].length > 2 ? new Float32Array(N).fill(Q) : null; for (const [a, b, q] of T) for (let p = 0; p < CASA; p++) for (let r = 0; r < CASA; r++) { const i = c.i(a * CASA + p, b * CASA + r), t = c.t[i]; if (i < 0 || t === 3 || t === 1 || t === 2) continue; di[i] = 0; if (Qd) Qd[i] = q; c.pia.push(i); } c.pS = new Uint8Array(N); for (const i of c.pia) c.pS[i] = 1;
  const fe = ferme && new Set(); if (fe) for (const [a, b] of ferme) for (let p = 0; p < CASA; p++) for (let r = 0; r < CASA; r++) fe.add(c.i(a * CASA + p, b * CASA + r)); const giro = (i, j, k) => { if (di[j] + k < di[i]) { di[i] = di[j] + k; if (Qd) Qd[i] = Qd[j]; } }; for (let a = 0; a < c.w; a++) for (let b = 0; b < d; b++) { const i = a * d + b; if (a) { giro(i, i - d, 1); if (b) giro(i, i - d - 1, 1.4); if (b < d - 1) giro(i, i - d + 1, 1.4); } if (b) giro(i, i - 1, 1); } for (let a = c.w - 1; a >= 0; a--) for (let b = d - 1; b >= 0; b--) { const i = a * d + b; if (a < c.w - 1) { giro(i, i + d, 1); if (b) giro(i, i + d - 1, 1.4); if (b < d - 1) giro(i, i + d + 1, 1.4); } if (b < d - 1) giro(i, i + 1, 1); }
  for (let i = 0; i < N; i++) { const o = c.o[i], k = di[i], q = Qd ? Qd[i] : Q; if (k === 0) { F[i] = q; continue; } if (k > 25 || fe?.has(i)) { F[i] = o; continue; } const x = c.x0 + floor(i / d), z = c.z0 + i % d, w = (rum(x * .2, z * .2) - .5) * min(3, k), e = al + max(0, k - 1.2) * pas + w; F[i] = lim(o, q - e, q + e); }
  c.rispetta(F); for (const i of c.pia) { const q = Qd ? Qd[i] : Q; if (c.n[i] === q) continue; if ([d, -d, 1, -1].some(k => c.t[i + k] === 2 && c.v[i + k] > q)) continue; c.n[i] = q; } return c;
}
