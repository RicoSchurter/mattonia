// I binari disegnati: massicciata, traversine girate con la linea, due rotaie continue. Dritti, curve, diagonali, incroci con gli scambi, ponti, respingenti.
// E i binari del tram dentro l'asfalto, lungo le curve. Stesso disegno per tutte le forme: dove una casella finisce l'altra comincia uguale.
import { caso } from './motore.js'; import { CASA } from './mondo.js'; import { LATI, pezzo } from './curve.js'; import { Corsia, nastro, posa } from './curve_disegno.js';
const { PI, abs, max, round, atan2 } = Math;
const SA = 0x8C8378, SC = 0x7A7268, LG = [0x6B4327, 0x74492A, 0x62401F], FE = 0xB9C1C9, FB = 0x6E6258, CE = 0xB9BEC4, CC = 0xCDD1D4, GR = 0x8D949B, RO = 0xC7202A, BI = 0xF3EFE6, NE = 0x33373D, FT = 0xAEB6BE;
const D0 = { d: 0 }, DS = { d: 0, r: .95 }, DF = { d: 0, r: .22, li: 1 }, DB = { d: 0, r: .6, li: 1 };
export const SCA = 1.65, ROT = .55, ALTO = .34; // mezza massicciata, mezzo scartamento, cima della rotaia

// ---- scambi: un treno che gira a un incrocio lo fa largo, da metà della casella prima a metà di quella dopo ----
const conta = m => (m & 1) + (m >> 1 & 1) + (m >> 2 & 1) + (m >> 3 & 1), piatta = (C, q) => { if (!q || q.t !== 'fer' || q.tu || q.ponte || q.pd || pezzo(C, q)) return 0; const m = C.maschera(q); return m === 5 || m === 10 || conta(m) === 1; };
// k = coppia di lati vicini (k, k + 1): la svolta larga ci sta?
export const scambio = (C, s, k) => { if (s.ponte || s.tu) return 0; const a = C.vicL(s, ...LATI[k]), b = C.vicL(s, ...LATI[(k + 1) % 4]); return piatta(C, a) && piatta(C, b) && a.h === s.h && b.h === s.h ? 1 : 0; };
// la firma di una casella di binari: incrocio = 4 bit, uno per svolta larga; casella accanto = 2 bit per capo, il ramo che parte di qui, e 1 bit per capo se dritto non si va
export function tipoFer(C, s, m) {
  let t = 0; if (conta(m) > 2) { for (let k = 0; k < 4; k++) if (m >> k & 1 && m >> (k + 1) % 4 & 1 && scambio(C, s, k)) t |= 1 << k; return t; } if (!piatta(C, s)) return 0;
  for (let d = 0; d < 4; d++) { const q = m >> d & 1 && C.vicL(s, ...LATI[d]); if (!q) continue; const n = C.maschera(q), e = (d + 2) % 4; if (conta(n) < 3) continue; for (const [v, k] of [[0, e], [1, (e + 3) % 4]]) if (n >> k & 1 && n >> (k + 1) % 4 & 1 && scambio(C, q, k)) t |= 1 << (d * 2 + v); /* da qui si può solo girare: il binario dritto finisce dove cominciano le svolte */ if (!(n >> d & 1) && [[(e + 1) % 4, e], [(e + 3) % 4, (e + 3) % 4]].every(([l, k]) => !(n >> l & 1) || scambio(C, q, k))) t |= 256 << d; } return t << 4;
}
// arco di raggio R tra i lati k e k + 1 di una casella con il centro in cx, cz; da a a b = che parte
const arco = (cx, cz, k, R, a = 0, b = 1) => { const u = LATI[k], v = LATI[(k + 1) % 4], a0 = atan2(-v[1], -v[0]); let da = atan2(-u[1], -u[0]) - a0; while (da > PI) da -= 2 * PI; while (da < -PI) da += 2 * PI; return { cx: cx + (u[0] + v[0]) * R, cz: cz + (u[1] + v[1]) * R, R, a: a0 + da * a, e: a0 + da * b, l: R * abs(da) * (b - a) }; };
export const svolta = (s, k, largo) => arco(s.a * CASA + 3, s.b * CASA + 3, k, largo ? 6 : 3);
const di = (...seg) => new Corsia({ seg, L: seg.reduce((a, g) => a + g.l, 0) }, 0, 0, null), retta = (x0, z0, x1, z1) => di({ x0, z0, x1, z1, l: Math.hypot(x1 - x0, z1 - z0) });

// ---- i pezzi ----
const massicciata = (F, K, ca = 0) => { K.fi = .075; nastro(F, K, 0, K.L, -SCA, SCA, -.14, .1, SA, DS, { e: .16, ca, pi: 1 }); };
function rotaie(F, K, u0 = 0, u1 = K.L) { K.fi = .075; for (const r of [-ROT, ROT]) { nastro(F, K, u0, u1, r - .12, r + .12, .18, .225, FB, DB, { ca: 0 }); nastro(F, K, u0, u1, r - .06, r + .06, .2, ALTO, FE, DF, { ca: 0 }); } }
// una traversina ogni bottoncino circa, sempre di traverso alla linea; tra l'una e l'altra qualche sasso
function traversine(F, K, seme = 0, u0 = 0, u1 = K.L, l = 1.05, sassi = 1, piu) {
  const n = max(1, round((u1 - u0) / 1)), p = (u1 - u0) / n; for (let i = 0; i < n; i++) { const u = u0 + (i + .5) * p, [s, d] = piu?.(u) || [0, 0]; posa(F, K, u, 0, F => F.box(-l - d, .06, -.19, l * 2 + s + d, .14, .38, LG[(i * 2 + seme) % 3], { d: 0, r: .85 })); }
  if (!sassi) return; const t = F.te; F.te = 2; for (let i = 0; i < n; i++) { const q = caso(seme + i, i * 3 + 1), k = q > .5 ? 1 : -1; posa(F, K, u0 + (i + .02) * p + .02, k * (.15 + q * 1.1), F => F.box(-.09, .09, -.07, .18 + q * .1, .07, .16, q > .3 ? SC : 0xA39A8E, { d: 0, r: .95, li: 1 })); } F.te = t;
}
function respingente(F, K) { posa(F, K, K.L - .42, 0, F => { for (const s of [-1, 1]) { F.box(s * ROT - .1, .2, -.1, .2, .85, .2, NE, D0); F.box(s * ROT - .08, .2, -.62, .16, .5, .5, NE, { d: 0, q: [.7, 0, 0] }); F.cyl(s * ROT, .78, -.24, .17, .17, .1, NE, 10, { d: 0, q: [1.5708, 0, 0] }); } for (let i = 0; i < 5; i++) F.box(-1.05 + i * .42, .62, -.2, .42, .36, .2, i % 2 ? BI : RO, D0); }); }
// ponte: soletta stretta, cordoli, ringhiera leggera
function ponte(F, K, ri = 1) { nastro(F, K, 0, K.L, -2.2, 2.2, -1.05, -.1, CE, D0, { ca: 0, giu: 1 }); for (const k of [-1, 1]) { const q = (a, b) => k > 0 ? [a, b] : [-b, -a]; nastro(F, K, 0, K.L, ...q(1.9, 2.26), -.3, .14, CC, D0, { ca: 0, giu: 1 }); if (!ri) continue; const r = k * 2.08, t = K.lun(r).reduce((a, b) => a + b, 0), n = max(1, round(t / 2)); for (let i = 0; i < n; i++) posa(F, K, K.u((i + .5) * t / n, r), r, F => F.box(-.07, .1, -.07, .14, .92, .14, GR, D0)); for (const h of [.55, .96]) nastro(F, K, 0, K.L, ...q(2.03, 2.13), h, h + .08, GR, { d: 0, r: .35, li: 1 }, { ca: 0, giu: 1 }); } }

// ---- la casella ----
// curva o diagonale: la corsia è quella della strada larga
export function ferCurva(F, K, seme, su, m = 0) {
  if (su) ponte(F, K); const fine = conta(m) === 1, p = K.p; if (fine && m >> p.A & 1 ^ 1) { const [a, b] = K.q; K = new Corsia({ seg: p.seg.map(g => g.R ? { ...g, a: g.e, e: g.a } : { ...g, x0: g.x1, z0: g.z1, x1: g.x0, z1: g.z0 }).reverse(), L: p.L }, K.x0, K.z0, [2, b, a]); } // la linea finisce qui: il respingente sta in fondo
  massicciata(F, K, fine ? 1 : 0); traversine(F, K, seme); rotaie(F, K, 0, fine ? K.L - .3 : K.L); if (fine) respingente(F, K);
}
// dritta, ad angolo, incrocio, fine. se = tipoFer. sostegni = i pilastri del ponte, come per le strade
export function fer(F, m, su, se, sostegni) {
  const n = conta(m), L = [0, 1, 2, 3].filter(i => m >> i & 1), P = i => [3 + LATI[i][0] * 3, 3 + LATI[i][1] * 3]; if (su) { sostegni(F, su); if (su.p) F.cyl(3, -1 - (su.h || 6), 3, 1, .9, su.h || 6, GR, 12, D0); }
  if (n < 3) {
    const ang = n === 2 && m !== 5 && m !== 10; let K, e = 0; if (ang) { const k = m === 9 ? 3 : L[0]; K = di(arco(3, 3, k, 3)); } else { e = n ? L[0] : 0; K = retta(...P(e), ...P((e + 2) % 4)); } if (su) ponte(F, K); massicciata(F, K, n < 2 ? 1 : 0);
    // i rami che cominciano qui e finiscono nell'incrocio accanto: le traversine si allungano fino a tenerli
    const R = ang ? [] : [0, 1, 2, 3].map(d => [se >> 4 + d * 2 & 1, se >> 5 + d * 2 & 1, se >> 12 + d & 1]), largo = u => { const q = [0, 0]; for (const [d, x, g] of ang ? [] : [[e, 3 - u, 1], [(e + 2) % 4, u - 3, 0]]) if (x > 0) for (const v of [0, 1]) if (R[d][v]) { const o = 6 - Math.sqrt(36 - x * x); q[v ^ g] = max(q[v ^ g], o); } return q; };
    traversine(F, K, m, 0, K.L, 1.05, 1, ang ? null : largo); rotaie(F, K, !ang && R[e][2] ? 3 : 0, n === 1 ? K.L - .3 : !ang && R[(e + 2) % 4][2] ? 3 : K.L); if (n === 1) respingente(F, K);
    for (let d = 0; d < 4; d++) for (const v of [0, 1]) if (se >> 4 + d * 2 + v & 1) { const c = [3 + LATI[d][0] * 6, 3 + LATI[d][1] * 6], q = (d + 2) % 4, k = v ? (q + 3) % 4 : q, A = di(arco(...c, k, 6, v ? 2 / 3 : 0, v ? 1 : 1 / 3)); massicciata(F, A); rotaie(F, A); } return;
  }
  // incrocio: la piastra di sasso, le linee dritte e le svolte
  if (su) for (const i of L) ponte(F, retta(3, 3, ...P(i)), 0); const R = []; for (const i of [0, 1]) if (m >> i & 1 && m >> (i + 2) & 1) R.push(retta(...P(i), ...P(i + 2))); for (let k = 0; k < 4; k++) if (m >> k & 1 && m >> (k + 1) % 4 & 1) R.push(di(se >> k & 1 ? arco(3, 3, k, 6, 1 / 3, 2 / 3) : arco(3, 3, k, 3)));
  for (const K of R) massicciata(F, K); R.forEach((K, i) => { traversine(F, K, i, 0, K.L, 1.05, 0); }); for (const K of R) rotaie(F, K);
}

// ---- tram nell'asfalto: una coppia di rotaie per corsia, lungo la curva ----
export function tramCurva(F, K) { for (const r of [-1.42, -.58, .58, 1.42]) { nastro(F, K, 0, K.L, r - .09, r + .09, .095, .125, NE, { d: 0, r: .9, li: 1 }, { ca: 0 }); nastro(F, K, 0, K.L, r - .04, r + .04, .1, .15, FT, { d: 0, r: .25, li: 1 }, { ca: 0 }); } }

// ---- sulla mappa piccola ----
export function ferMappa(g, via, s) { via(0, 3.4, '#9a8f80'); via(0, 2.6, '#6a5340', [.5 * s, 1 * s]); via(-.8, .34, '#3d434b'); via(.8, .34, '#3d434b'); }
