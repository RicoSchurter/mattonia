// Forme dell'acqua: laghetti, ruscelli e fiumi come numeri. Un "banco" è la terra come sarebbe, senza toccare quella vera.
import { CASA, LOT, H, acquaA, haLotto, k2, dk } from './mondo.js';
import { DEF } from './dati.js'; import { caso } from './motore.js';
const { floor, round, min, max, abs, hypot, sin, cos, atan2, PI, ceil } = Math, T2 = PI * 2, DI = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export const SENTIERO = /^(via|lastra|scacchi|rosone|grad)/, piccolo = r => (r.k === 'r' || r.k === 'f') && r.w < 4;
export class Banco {
  // com = come la terra era prima dell'anteprima: chiave -> [h, a]
  constructor(com) { this.m = new Map(); this.com = com; }
  h(x, z) { const k = k2(x, z), q = this.m.get(k) || this.com?.get(k); return q ? q[0] : H(x, z); }
  a(x, z) { const k = k2(x, z), q = this.m.get(k) || this.com?.get(k); return q ? q[1] : acquaA(x, z); }
  set(x, z, h, a) { this.m.set(k2(x, z), [h, a]); }
  // l'elenco delle caselle che cambiano, come lo vuole la città
  D() { const L = []; for (const [k, [h, a]] of this.m) { const [x, z] = dk(k), q = this.com?.get(k), h0 = q ? q[0] : H(x, z), a0 = q ? q[1] : acquaA(x, z); if (h !== h0 || a !== a0) L.push([x, z, h0, a0, h, a, undefined]); } return L; }
}
// ---- registro: file di caselle [x, z, quante, prima, dopo, acqua o -1] ----
export function file(D) { const S = [...D].sort((p, q) => p[0] - q[0] || p[1] - q[1]), R = []; let u = null; for (const [x, z, h0, , h1, a1] of S) { const a = a1 ?? -1; if (u && u[0] === x && u[1] + u[2] === z && u[3] === h0 && u[4] === h1 && u[5] === a) u[2]++; else R.push(u = [x, z, 1, h0, h1, a]); } return R.flat(); }
export function* celle(u) { for (let i = 0; i < (u?.length || 0); i += 6) for (let n = 0; n < u[i + 2]; n++) yield [u[i], u[i + 1] + n, u[i + 3], u[i + 4], u[i + 5]]; }
// la terra torna com'era, solo dove nessuno l'ha più toccata
export function togli(b, r) { for (const [x, z, h0, h1, a] of celle(r.u)) { const q = b.a(x, z); if (b.h(x, z) === h1 && (q ?? -1) === a) b.set(x, z, h0, undefined); } }
// acqua senza registro: il buco si chiude con la quota della riva più vicina
export function chiudi(b, L) { let F = [], S = new Map(L.map(c => [k2(c[0], c[1]), c])); for (const c of L) for (const [p, q] of DI) { const X = c[0] + p, Z = c[1] + q; if (S.has(k2(X, Z)) || b.a(X, Z) !== undefined) continue; const h = b.h(X, Z); if (h >= 1) { F.push([c[0], c[1], min(h, c[2])]); break; } } const V = new Map(); while (F.length) { const N = []; for (const [x, z, h] of F) { const k = k2(x, z); if (!S.has(k) || V.has(k)) continue; V.set(k, h); for (const [p, q] of DI) N.push([x + p, z + q, h]); } F = N; } for (const c of L) b.set(c[0], c[1], max(1, V.get(k2(c[0], c[1])) ?? c[2]), undefined); }
// ---- cosa c'è sopra ----
export function cosa(G, x, z) { const s = G.strA(x, z); if (s) return s; const o = G.chi.get(k2(x, z)); if (!o || o._mia) return G.pLis?.has(k2(x, z)) ? 'via' : null; return o; }
export const pianta = o => !!o && DEF[o.t]?.cat === 'natura' && DEF[o.t].tipo === 'folla';
const nomeO = o => { if (o === 'via') return 'un vialetto'; if (o.a !== undefined) return 'una strada'; const d = DEF[o.t]; return o.mo ? 'un sentiero' : d?.cat === 'case' ? 'una casa' : d?.tipo === 'ed' ? 'un edificio' : 'una cosa tua'; };
// una casella sola qui può diventare acqua? Torna 1 sì, 2 sì ma serve un ponte, 3 sì con passerella, o il perché no
function puo(G, x, z, r, T) {
  if (!haLotto(floor(x / LOT), floor(z / LOT))) return 'mare'; const o = cosa(G, x, z); if (!o) return 1; if (T.mie?.has(o)) return 1; if (pianta(o)) { T.togli.add(o); return 1; } const c = r.k === 'r' || r.k === 'f';
  if (o === 'via') return piccolo(r) ? 3 : o; if (o.a !== undefined) { if (!c || o.ro || o.l || G.pila(o.a, o.b).length > 1) return o; if (o.tu) return 1; return 2; }
  if (c && !o.mo && DEF[o.t]?.tipo === 'pic') { if (/^pont/.test(o.t)) return 1; if (SENTIERO.test(o.t) && piccolo(r)) return 3; } return o;
}
// ---- rumore dolce, sempre uguale per lo stesso seme ----
const on = (s, i) => caso(s * 3.17 + i * 11.3, i * 7.7 + s) * T2;
// ---- laghetto: raggio che cambia piano girando attorno, più quello che il dito ha tirato ----
export const NB = 16;
export function raggio(r, t) { const s = r.s, q = ((t / T2 * NB) % NB + NB) % NB, i = floor(q), f = q - i, B = r.b, g = j => B ? B[((j % NB) + NB) % NB] || 0 : 0, e = f * f * (3 - 2 * f); return max(1.6, r.R * (1 + .13 * cos(2 * t + on(s, 1)) + .1 * cos(3 * t + on(s, 2)) + .045 * cos(5 * t + on(s, 3))) + g(i) * (1 - e) + g(i + 1) * e); }
function forma(r) {
  const S = new Map(); if (r.k === 'm') { for (let i = 0; i < r.g.length; i += 3) for (let n = 0; n < r.g[i + 2]; n++) { const x = r.x + r.g[i], z = r.z + r.g[i + 1] + n; S.set(k2(x, z), [x, z]); } return S; }
  const M = ceil(r.R * 1.4 + 2 + max(0, ...(r.b || [0]))); for (let x = -M; x <= M; x++) for (let z = -M; z <= M; z++) { const d = hypot(x + .5, z + .5); if (d <= raggio(r, atan2(z + .5, x + .5))) S.set(k2(r.x + x, r.z + z), [r.x + x, r.z + z]); }
  // niente dentini di un bottoncino solo
  for (let g = 0; g < 2; g++) { for (const [k, [x, z]] of [...S]) { let n = 0; for (const [p, q] of DI) if (S.has(k2(x + p, z + q))) n++; if (n < 2) S.delete(k); } for (const [, [x, z]] of [...S]) for (const [p, q] of DI) { const X = x + p, Z = z + q; if (S.has(k2(X, Z))) continue; let n = 0; for (const [i, j] of DI) if (S.has(k2(X + i, Z + j))) n++; if (n > 2) S.set(k2(X, Z), [X, Z]); } } return S;
}
// la riva che non va bene si addolcisce, quella bassa si alza di poco: l'acqua non esce mai
function sponde(G, b, A, lev) {
  let F = []; const V = new Set(A.keys()); for (const [k, [x, z]] of A) { const l = lev(k); for (const [p, q] of DI) F.push([x + p, z + q, l, 1]); }
  for (let g = 1; g < 7 && F.length; g++) { const N = []; for (const [x, z, l] of F) { const k = k2(x, z); if (V.has(k)) continue; V.add(k); if (b.a(x, z) !== undefined) continue; const h = b.h(x, z), o = cosa(G, x, z); if (h < 1 || o && !pianta(o)) continue; if (g === 1 && h < l) b.set(x, z, l, undefined); else if (h > l + 2 && h > l + ceil(g * 1.3)) b.set(x, z, l + ceil(g * 1.3), undefined); else continue; for (const [p, q] of DI) N.push([x + p, z + q, l]); } F = N; }
}
export function lago(G, b, r, T) {
  const S = forma(r), A = new Map(), no = new Map(), per = new Map(); let fuori = 0;
  for (const [k, [x, z]] of S) { const e = puo(G, x, z, r, T); if (e === 1) { const h = b.h(x, z); if (b.a(x, z) !== undefined) continue; if (h < 1) { fuori++; continue; } A.set(k, [x, z]); } else if (e === 'mare') fuori++; else { no.set(k, [x, z]); const n = nomeO(e); per.set(n, (per.get(n) || 0) + 1); } }
  // un bottoncino di riva attorno alle cose, e mai attaccati al mare
  for (const [x, z] of no.values()) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) A.delete(k2(x + i, z + j)); for (const [k, [x, z]] of [...A]) for (const [p, q] of DI) { const h = b.h(x + p, z + q), h2 = b.h(x + p * 2, z + q * 2); if ((h < 1 || h2 < 1) && b.a(x + p, z + q) === undefined) { A.delete(k); fuori++; break; } const o = A.has(k2(x + p, z + q)) ? null : cosa(G, x + p, z + q); if (o && !pianta(o) && !T.mie?.has(o)) { A.delete(k); break; } }
  const tot = S.size, R = []; for (const [x, z] of A.values()) for (const [p, q] of DI) { const X = x + p, Z = z + q; if (!A.has(k2(X, Z)) && b.a(X, Z) === undefined && b.h(X, Z) >= 1) R.push(b.h(X, Z)); }
  if (no.size > tot * .3 || A.size < min(8, tot * .4)) return { m: no.size ? 'Qui c’è ' + [...per].sort((p, q) => q[1] - p[1])[0][0] + ': spostalo un po’' : fuori ? 'Serve terra ferma' : 'Qui c’è già l’acqua', S, no }; if (fuori > tot * .35) return { m: 'Serve terra ferma', S, no };
  let L = null, L2 = 0; if (r.k === 'm' && !r.pi) { const Q = new Map(); for (const [k, [x, z]] of A) { let m = 99; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const h = b.h(x + i, z + j); if (h >= 1) m = min(m, b.a(x + i, z + j) ?? h); } Q.set(k, max(1, m)); } L = k => Q.get(k); } else { R.sort((p, q) => p - q); L2 = R.length ? R[floor(R.length * .18)] : 3; let M = 0; for (const [x, z] of A.values()) M = max(M, b.h(x, z)); if (M - L2 > 9) return { m: 'Qui è troppo ripido', S, no }; L = () => L2; }
  for (const [k, [x, z]] of A) b.set(x, z, L(k) - 1, L(k)); sponde(G, b, A, L); return { ok: 1, S, no, A, lev: L2 };
}
// ---- linea morbida per i punti ----
export function linea(P, pa = .5) {
  const L = [], n = P.length; if (n < 2) return n ? [[...P[0], 0]] : L; const g = i => P[max(0, min(n - 1, i))]; for (let i = 0; i < n - 1; i++) { const a = g(i - 1), p = g(i), q = g(i + 1), c = g(i + 2), N = max(2, ceil(hypot(q[0] - p[0], q[1] - p[1]) / pa)); for (let k = 0; k < N; k++) { const t = k / N, t2 = t * t, t3 = t2 * t, f = j => .5 * (2 * p[j] + (q[j] - a[j]) * t + (2 * a[j] - 5 * p[j] + 4 * q[j] - c[j]) * t2 + (3 * p[j] - a[j] - 3 * q[j] + c[j]) * t3); L.push([f(0), f(1), i + t]); } } L.push([P[n - 1][0], P[n - 1][1], n - 1]); return L;
}
// quello che ha disegnato il dito diventa pochi punti, belli distanti
export function semplice(P) {
  const Q = [P[0]]; for (const p of P) { const u = Q[Q.length - 1]; if (hypot(p[0] - u[0], p[1] - u[1]) > 1.2) Q.push(p); } if (Q.length < 3) return [Q[0], P[P.length - 1]].map(p => [p[0], p[1]]); for (let g = 0; g < 4; g++) for (let i = 1; i < Q.length - 1; i++) Q[i] = [(Q[i - 1][0] + Q[i][0] * 2 + Q[i + 1][0]) / 4, (Q[i - 1][1] + Q[i][1] * 2 + Q[i + 1][1]) / 4];
  // un punto dove gira, pochi sul dritto
  let R; for (let e = 1.3; e < 30; e *= 1.35) { const T = new Set([0, Q.length - 1]), S = [[0, Q.length - 1]]; while (S.length) { const [i, j] = S.pop(), a = Q[i], b = Q[j], dx = b[0] - a[0], dz = b[1] - a[1], l = hypot(dx, dz) || 1; let m = e, k = -1; for (let n = i + 1; n < j; n++) { const d = abs((Q[n][0] - a[0]) * dz - (Q[n][1] - a[1]) * dx) / l; if (d > m) { m = d; k = n; } } if (k > 0) { T.add(k); S.push([i, k], [k, j]); } } R = [...T].sort((a, b) => a - b); if (R.length <= 7) break; }
  for (let i = 0; i < R.length - 1 && R.length < 10; i++) { let l = 0; for (let n = R[i]; n < R[i + 1]; n++) l += hypot(Q[n + 1][0] - Q[n][0], Q[n + 1][1] - Q[n][1]); if (l > 30 && R[i + 1] - R[i] > 3) { R.splice(i + 1, 0, (R[i] + R[i + 1]) >> 1); i--; } } return R.map(i => [Q[i][0], Q[i][1]]);
}
const mezzo = p => [round(p[0] * 2) / 2, round(p[1] * 2) / 2]; export const tondi = P => P.map(mezzo);
// l'acqua più vicina a un capo: lago, fiume o mare
function vicina(b, x, z, R, sca) { let m = R, r = null; for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) { const d = hypot(i, j); if (d >= m) continue; const X = floor(x) + i, Z = floor(z) + j, a = b.a(X, Z), h = b.h(X, Z); if (a === undefined && h >= 1 || sca && (X - sca[0]) * sca[2] + (Z - sca[1]) * sca[3] < -2) continue; m = d; r = [X + .5, Z + .5, a]; } return r; }
// ---- ruscello e fiume: scende sempre ----
export function corso(G, b, r, T) {
  let P = r.p.map(p => [p[0], p[1]]); const n0 = P.length; if (n0 < 2) return { m: '' }; const qu = p => { const x = floor(p[0]), z = floor(p[1]), a = b.a(x, z); return a ?? b.h(x, z); };
  const u = P[n0 - 1], A0 = vicina(b, ...P[0], 7, [P[0][0], P[0][1], P[0][0] - P[1][0], P[0][1] - P[1][1]]), A1 = vicina(b, ...u, 7, [u[0], u[1], u[0] - P[n0 - 2][0], u[1] - P[n0 - 2][1]]), mare = A => A && A[2] === undefined; let q0 = mare(A0) ? 0 : qu(P[0]), q1 = mare(A1) ? 0 : qu(u), a = A0, e = A1;
  if (q1 > q0) { P.reverse(); [a, e] = [A1, A0]; } if (a && mare(a)) a = null; if (a) P.unshift(est(P[0], a, 1)); if (e) P.push(est(P[P.length - 1], e, 1.5)); function est(p, q, k) { const d = hypot(q[0] - p[0], q[1] - p[1]) || 1; return [q[0] + (q[0] - p[0]) / d * k, q[1] + (q[1] - p[1]) / d * k]; }
  const L = linea(P), n = L.length, w = r.w, R = w / 2, s = r.s, gl = new Array(n), ce = new Array(n); let lungo = 0;
  for (let i = 0; i < n; i++) { const [x, z] = L[i], p = L[max(0, i - 2)], q = L[min(n - 1, i + 2)], d = hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / d, nz = (q[0] - p[0]) / d; let m = 99, c = -1; for (let o = -R - 1; o <= R + 1.01; o += 1) { const X = floor(x + nx * o), Z = floor(z + nz * o), a = b.a(X, Z), t = G.strA(X, Z); let h = a ?? b.h(X, Z); if (t && !t.tu && !t.ponte) h = min(h, t.h + floor(min(0, t.pd?.[1] ?? 0, t.pd?.[2] ?? 0))); if (abs(o) < .6) c = h; if (h >= 1) m = min(m, h); } gl[i] = m === 99 ? (i ? gl[i - 1] : 1) : m; ce[i] = c; if (i) lungo += hypot(x - L[i - 1][0], z - L[i - 1][1]); }
  // livello: mai in salita; i salti stanno ad almeno tre bottoncini l'uno dall'altro
  const lv = new Array(n); let c = gl[0], fino = -1, sale = 0; for (let i = 0; i < n; i++) { if (gl[i] < c) { if (i > fino) { let m = gl[i]; for (let j = i; j < min(n, i + 7); j++) m = min(m, gl[j]); c = m; fino = i + 7; } else c = gl[i]; } lv[i] = c; if (ce[i] - c > 7) sale = max(sale, ce[i] - c); }
  const C = new Map(), no = new Map(), pon = new Map(), pas = new Set(), per = new Map(), met = (x, z, l, d) => { const k = k2(x, z), q = C.get(k); if (!q || d < q[3] - .01 || d < q[3] + .6 && l < q[2]) C.set(k, [x, z, l, d]); };
  for (let i = 0; i < n; i++) { const [x, z] = L[i], go = caso(floor(i / 9) + s, 3) > .72 ? .5 : 0, ro = R + go; if (w < 3) { const X = round(x), Z = round(z); for (let p = -1; p < 1; p++) for (let q = -1; q < 1; q++) met(X + p, Z + q, lv[i], hypot(X + p + .5 - x, Z + q + .5 - z)); if (!go) continue; } for (let X = floor(x - ro); X <= x + ro; X++) for (let Z = floor(z - ro); Z <= z + ro; Z++) { const d = hypot(X + .5 - x, Z + .5 - z); if (d <= ro) met(X, Z, lv[i], d); } }
  const pozza = (p, ra, l, g) => { for (let X = floor(p[0] - ra * 1.3); X <= p[0] + ra * 1.3; X++) for (let Z = floor(p[1] - ra * 1.3); Z <= p[1] + ra * 1.3; Z++) { const dx = X + .5 - p[0], dz = Z + .5 - p[1], t = atan2(dz, dx); if (hypot(dx, dz) <= ra * (1 + .12 * cos(2 * t + on(s, g)) + .1 * cos(3 * t + on(s, g + 1)))) met(X, Z, l, .05); } };
  const or = !a && L[0], fi = !e && L[n - 1]; if (or) pozza(or, R + .9, lv[0], 5); if (fi) pozza(fi, R + 2.3, lv[n - 1], 8);
  const AC = new Map(); let blo = 0; for (const [k, [x, z, l]] of C) { if (b.a(x, z) !== undefined || b.h(x, z) < 1) continue; const q = puo(G, x, z, r, T); if (q === 1 || q === 2 || q === 3) { AC.set(k, [x, z, l]); if (q === 2) { const t = G.strA(x, z); pon.set(t.a + ',' + t.b, t); } if (q === 3) pas.add(k); } else if (q !== 'mare') { no.set(k, [x, z]); blo++; const m = nomeO(q); per.set(m, (per.get(m) || 0) + 1); } }
  for (const [x, z, l] of AC.values()) b.set(x, z, l - 1, l); sponde(G, b, AC, k => AC.get(k)[2]);
  const o = { S: AC, A: AC, no, L, lv, or: or ? L[0] : null, fi: fi ? L[n - 1] : null, pon, pas, lungo }; if (blo) return { ...o, m: 'Passa su ' + [...per].sort((p, q) => q[1] - p[1])[0][0] + ': piegalo un po’' }; if (sale) return { ...o, m: 'Qui dovrebbe salire: l’acqua scende' }; if (AC.size < 4) return { ...o, m: 'Qui c’è già l’acqua' }; return { ...o, ok: 1 };
}
export const fai = (G, b, r, T) => (r.k === 'r' || r.k === 'f' ? corso : lago)(G, b, r, T);
// ---- corpo d'acqua collegato, per quella fatta prima ----
export function corpo(x, z, salta, mx = 7000) { const k0 = k2(x, z), V = new Set([k0]), L = [[x, z, acquaA(x, z)]]; for (let i = 0; i < L.length && L.length < mx; i++) for (const [p, q] of DI) { const X = L[i][0] + p, Z = L[i][1] + q, k = k2(X, Z); if (V.has(k)) continue; const a = acquaA(X, Z); if (a === undefined || salta?.(k)) continue; V.add(k); L.push([X, Z, a]); } return L; }
// una sagoma da un elenco di caselle
export function sagoma(L, pi) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of L) { x0 = min(x0, x); x1 = max(x1, x); z0 = min(z0, z); z1 = max(z1, z); } const cx = round((x0 + x1) / 2), cz = round((z0 + z1) / 2), S = [...L].sort((p, q) => p[0] - q[0] || p[1] - q[1]), g = []; for (const [x, z] of S) { const n = g.length; if (n && g[n - 3] === x - cx && g[n - 2] + g[n - 1] === z - cz) g[n - 1]++; else g.push(x - cx, z - cz, 1); } return { k: 'm', x: cx, z: cz, g, pi: pi ? 1 : 0 }; }
export function largo(r, v) { let S = forma({ ...r, x: 0, z: 0 }); const N = new Map(S); if (v > 0) { for (const [x, z] of S.values()) for (const [p, q] of DI) N.set(k2(x + p, z + q), [x + p, z + q]); } else for (const [k, [x, z]] of S) for (const [p, q] of DI) if (!S.has(k2(x + p, z + q))) { N.delete(k); break; } const q = sagoma([...N.values()], r.pi); return { ...r, g: N.size ? q.g.map((v, i) => v + (i % 3 === 0 ? q.x : i % 3 === 1 ? q.z : 0)) : [], n: N.size }; }
// che nome dargli: un lago è tondo, un fiume è lungo
export function genere(L) { const S = new Set(L.map(c => k2(c[0], c[1]))); let b = 0; for (const [x, z] of L) for (const [p, q] of DI) if (!S.has(k2(x + p, z + q))) b++; const la = 2.3 * L.length / max(1, b); return b * b / L.length > 46 && L.length > 20 ? la < 3.1 ? 'Ruscello' : 'Fiume' : L.length < 170 ? 'Laghetto' : 'Lago'; }
void CASA;
