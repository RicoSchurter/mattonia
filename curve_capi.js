// Curve dolci, seconda parte. Tre cose:
// 1. dove una curva si deve fermare: banchine delle stazioni, respingenti, capolinea del tram;
// 2. i binari: le curve vicine si dividono lo spazio in parti uguali e crescono insieme, così una linea ha curve tutte simili;
// 3. le scalette attaccate a un incrocio: la strada esce dritta dall'incrocio e con una S dolce diventa diagonale.
import { LATI, raggio, dentro, punto } from './curve.js'; import { CASA, H, acquaA } from './mondo.js';
const { PI, abs, min, max, hypot, cos, sin, atan2, asin, floor, SQRT1_2 } = Math, sk = (a, b) => a + ',' + b;
const due = m => (m & 1) + (m >> 1 & 1) + (m >> 2 & 1) + (m >> 3 & 1);

// ---- 1. dove fermarsi ----
// un tram ha qui il capolinea? (una sola casella accanto con i binari)
export const capolinea = (C, s) => s?.t === 'tra' && LATI.filter(([x, z]) => C.vicL(s, x, z)?.t === 'tra').length < 2;
const STAZ = /^stazioneg?$/, lungoBanchina = (C, q, d) => { const [x, z] = LATI[d], X = q.a * CASA + 3, Z = q.b * CASA + 3; for (const k of [-1, 1]) for (const e of [-2.5, 0, 2.5]) { const o = dentro(C, X + x * e - z * k * 3.5, Z + z * e + x * k * 3.5); if (o && STAZ.test(o.t)) return true; } return false; };
// la casella q, accanto alla curva s dal lato d: 0 si può usare, 1 no, 2 solo la metà vicina
export function ferma(C, s, q, d) {
  if (s.t === 'fer') return lungoBanchina(C, q, d) ? 1 : due(C.maschera(q)) < 2 ? 2 : 0;
  // vicino al capolinea il tram cambia binario: lì la via resta dritta
  if (s.t === 'tra') return capolinea(C, s) || capolinea(C, q) || capolinea(C, C.vicL(q, ...LATI[d])) ? 1 : 0; return 0;
}

// ---- 2. binari: curve in parti uguali ----
// K = curve trovate (con il raggio massimo). Quelle dei binari escono, e rientrano con il raggio che ci sta davvero
export function equa(C, K, pieno, me) {
  const F = K.filter(c => c.s.t === 'fer' && !pieno.has(me(c.s, 9))); for (let i = K.length - 1; i >= 0; i--) if (K[i].s.t === 'fer') K.splice(i, 1); if (!F.length) return;
  const usi = c => { const U = []; for (const d of [c.u, c.v]) { let q = c.s; for (let r = c.R - 3; r > .01; r -= 6) { q = C.vicL(q, ...LATI[d]); U.push(me(q, (d + 2) % 4)); if (r >= 6) U.push(me(q, d)); } } return U; }, mio = new Map(), A = new Map(), V = { 6: 2, 9: 3, 15: 4 };
  for (const G of [F.filter(c => c.s.cu), F.filter(c => !c.s.cu)]) for (const R of [6, 9, 15]) for (const c of G) {
    if (c.R < R) continue; const n = c.R === R ? { ...c } : raggio(C, c.s, { voglio: V[R], ...(C.terra0 ? { terra: 0 } : {}) }); if (n?.R !== R) continue; n.u = c.u; n.v = c.v; const U = usi(n); if (U.some(k => pieno.has(k) || mio.has(k) && mio.get(k) !== c.s)) continue; for (const k of U) mio.set(k, c.s); A.set(c, n);
  }
  K.push(...A.values());
}

// ---- 3. scalette con un capo a un incrocio ----
// dalla direzione dell'incrocio alla diagonale senza lasciare la riga: si gira di 76 gradi e si torna a 45
const TE = PI * .75 - asin((1 + SQRT1_2) / 2), KR = 1 / (2 * sin(TE) - SQRT1_2), RD = 6, TD = RD * Math.tan(PI / 8);
const arco = (P, h, s, R, an) => { const cx = P[0] - h[1] * s * R, cz = P[1] + h[0] * s * R, a = atan2(P[1] - cz, P[0] - cx), e = a + s * an; return [{ cx, cz, R, a, e }, [cx + cos(e) * R, cz + sin(e) * R], [-sin(e) * s, cos(e) * s]]; };
const gira = (a, b) => a[0] * b[1] - a[1] * b[0] > 0 ? 1 : -1, rov = g => g.R ? { ...g, a: g.e, e: g.a } : { x0: g.x1, z0: g.z1, x1: g.x0, z1: g.z0 };
const misura = G => { let L = 0; for (const g of G) { g.l = g.R ? g.R * abs(g.e - g.a) : hypot(g.x1 - g.x0, g.z1 - g.z0); L += g.l; } return { seg: G, L }; };
const parte = (G, u0, u1) => { const R = []; let u = 0; for (const g of G) { const a = max(0, u0 - u) / g.l, b = min(g.l, u1 - u) / g.l; u += g.l; if (b - a < 1e-6) continue; R.push(g.R ? { ...g, a: g.a + (g.e - g.a) * a, e: g.a + (g.e - g.a) * b } : { x0: g.x0 + (g.x1 - g.x0) * a, z0: g.z0 + (g.z1 - g.z0) * a, x1: g.x0 + (g.x1 - g.x0) * b, z1: g.z0 + (g.z1 - g.z0) * b }); } return R; };
// c = caselle in fila, capi = [{ q, d }] le due caselle fuori, lati = i due lati di ognuna, e = capo che continua dritto. Dà la forma già divisa tra le caselle, o null
export function nodo(C, c, capi, lati, e) {
  const n = c.length, N = e.filter(v => !v).length; if (n < N + 1) return null; if (c[0].t === 'tra' && (c.some(s => capolinea(C, s)) || capi.some(k => capolinea(C, k.q)))) return null;
  const me = (s, l) => [s.a * CASA + 3 + LATI[l][0] * 3, s.b * CASA + 3 + LATI[l][1] * 3], E = me(c[0], capi[0].d), U = me(c[n - 1], capi[1].d), D = [Math.sign(U[0] - E[0]), Math.sign(U[1] - E[1])], dg = D.map(v => v * SQRT1_2), d = min(6, N > 1 ? n * 1.5 : n * 3 - TD * SQRT1_2);
  // un capo, visto da fuori verso la diagonale: P sul bordo, h verso dentro, v la diagonale che si allontana. Dà [pezzi, dove comincia il dritto, mezzo arco nella casella di fuori]
  const capo = (P, h, v, dr) => { const s = gira(h, v); if (!dr) { const R = d * KR, [g, Q, k] = arco(P, h, s, R, TE), [g2] = arco(Q, k, -s, R, TE - PI / 4); return [[g, g2], [P[0] + v[0] * d / SQRT1_2, P[1] + v[1] * d / SQRT1_2]]; } const T = [P[0] - h[0] * TD, P[1] - h[1] * TD], [f, Q, k] = arco(T, h, s, RD, PI / 8), [g] = arco(Q, k, s, RD, PI / 8); return [[g], [P[0] + v[0] * TD, P[1] + v[1] * TD], [T, f]]; };
  const A = capo(E, LATI[capi[0].d].map(v => -v), dg, e[0]), Z = capo(U, LATI[capi[1].d].map(v => -v), dg.map(v => -v), e[1]), G = [...A[0], { x0: A[1][0], z0: A[1][1], x1: Z[1][0], z1: Z[1][1] }, ...Z[0].map(rov).reverse()].filter(g => g.R || hypot(g.x1 - g.x0, g.z1 - g.z0) > 1e-3), W = misura(G);
  // dove passa da una casella all'altra: la strada va sempre avanti in tutte e due le direzioni, basta cercare
  const ta = [0]; for (let i = 0; i < n - 1; i++) { const a = c[i], b = c[i + 1], ax = a.a === b.a ? 1 : 0, l = max(ax ? a.b : a.a, ax ? b.b : b.a) * CASA, v = ax ? b.b - a.b : b.a - a.a; let u0 = ta[i], u1 = W.L; for (let k = 0; k < 40; k++) { const u = (u0 + u1) / 2; (punto(W, u / W.L)[ax] - l) * v < 0 ? u0 = u : u1 = u; } ta.push(u0); } ta.push(W.L);
  if (!largo(C, W, c, capi)) return null; return { c, capi, lati, e, pz: c.map((_, i) => parte(G, ta[i], ta[i + 1])), fuori: [A[2], Z[2]] };
}
// c'è posto? niente case, niente altre strade, terra non troppo alta
function largo(C, W, c, capi) {
  const mie = new Set([...c, ...capi.map(k => k.q)].map(s => sk(s.a, s.b))), h0 = min(...c.map(s => s.h)), h1 = max(...c.map(s => s.h)), po = c.some(s => s.ponte), n = Math.ceil(W.L * 2); for (let i = 0; i <= n; i++) for (const r of [-2.9, -2, 2, 2.9]) { const [X, Z] = punto(W, i / n, r), x = floor(X), z = floor(Z), k = sk(floor(x / CASA), floor(z / CASA)); if (mie.has(k)) continue; if (C.str.has(k) || C.str.has(k + ',1') || dentro(C, x, z)) return false; if (acquaA(x, z) === undefined && (H(x, z) > h1 + 2 && !C.terra0 || H(x, z) < 1 && !po)) return false; } void h0; return true;
}
export function posaNodo(C, { c, capi, lati, e, pz, fuori }, P, pieno, me) {
  const U = capi.map(({ q, d }, i) => e[i] ? me(q, (d + 2) % 4) : null).filter(Boolean); if (U.some(k => pieno.has(k)) || U.length > 1 && U[0] === U[1]) return; for (const k of U) pieno.set(k, 1);
  capi.forEach(({ q, d }, i) => { if (!e[i]) return; const k = C.kS(q), [T, f] = fuori[i]; let g = P.get(k); if (!g) P.set(k, g = { s: q, lati: {} }); g.lati[(d + 2) % 4] = [{ x0: q.a * CASA + 3, z0: q.b * CASA + 3, x1: T[0], z1: T[1] }, f]; });
  c.forEach((s, i) => { pieno.set(me(s, 9), 1); const A = i ? lati[i].find(l => C.vicL(s, ...LATI[l]) === c[i - 1]) : capi[0].d; P.set(C.kS(s), { s, A, B: lati[i].find(l => l !== A), angolo: 1, dia: 1, nodo: 1, lati: {}, seg: pz[i] }); });
}
