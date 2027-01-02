// Strade rifinite: cordoli chiari, cunette, tombini, caditoie, toppe; ciclabile con linea e biciclette dipinte; zona pedonale e sterrata nuove
import { caso } from './motore.js';
const W = 0xF3EFE6, { cos, sin, PI } = Math, AC = PI / 2;
const CUR = { 3: [1, 0], 6: [1, 1], 12: [0, 1], 9: [0, 0] }; // curve: da che parte sta il centro (x, z)
const fino = (F, f) => { const t = F.te; F.te = 2; f(); F.te = t; };
const biciDipinta = (F, x, z, ve) => fino(F, () => { const V = { d: 0, r: .6 }, p = (a, b, w, d, c = W, y = .155) => ve ? F.box(x + b - d / 2, y, z + a - w / 2, d, .02, w, c, V) : F.box(x + a - w / 2, y, z + b - d / 2, w, .02, d, c, V), ro = (a, r, c, y) => F.cyl(ve ? x + .08 : x + a, y, ve ? z + a : z + .08, r, r, .02, c, 9, V); for (const a of [-.3, .3]) { ro(a, .19, W, .15); ro(a, .12, 0xC2453B, .16); } p(0, -.02, .5, .055); p(.0, .08, .055, .22); p(.28, -.14, .2, .05); p(-.08, -.14, .16, .05); });
export function rifinisci(F, tipo, m, seme, zb, sq) {
  const V = { d: 0, r: .6, li: 1 }, C = 0xEDEAE2, Q = 0x3A3F47, N = m & 1, E = m & 2, S = m & 4, O = m & 8, n = !!N + !!E + !!S + !!O, v = seme % 4, h = .245, co = (x, z, w, d) => F.box(x, 0, z, w, h, d, C, V), cu = (x, z, w, d) => F.box(x, .1, z, w, .022, d, Q, V), c = CUR[m], smusso = c && tipo !== 'cic';
  const bike = tipo === 'cic', lato = (k, a, b) => { // k: 0 nord 1 est 2 sud 3 ovest, da a a b
    if (k === 0) { co(a, .87, b - a, .14); if (!bike) cu(a, 1.01, b - a, .1); } else if (k === 2) { co(a, 4.99, b - a, .14); if (!bike) cu(a, 4.89, b - a, .1); } else if (k === 3) { co(.87, a, .14, b - a); if (!bike) cu(1.01, a, .1, b - a); } else { co(4.99, a, .14, b - a); if (!bike) cu(4.89, a, .1, b - a); } };
  const A = (k, x) => { // dove comincia e finisce ogni lato, anche con l'angolo smussato
    const P = [[O, E], [N, S], [O, E], [N, S]][k]; let a = P[0] ? 0 : .87, b = P[1] ? 6 : 5.13; if (smusso) { if (!P[0]) a = 2; if (!P[1]) b = 4; } return [a, b]; };
  for (const [k, ap] of [[0, N], [1, E], [2, S], [3, O]]) if (!ap) lato(k, ...A(k)); if (smusso) { const X = c[0] ? 1 : 4, Z = c[1] ? 1 : 4; co(X - .13 * (c[0] ? 1 : 0), c[1] ? 1.87 : 3.99, 1.13, .14); co(c[0] ? 1.87 : 3.99, Z - .13 * (c[1] ? 1 : 0), .14, 1.13); }
  for (const [a, b, x, z] of [[N, O, 0, 0], [N, E, 1, 0], [S, O, 0, 1], [S, E, 1, 1]]) if (a && b) { co(x ? 5 : 0, z ? 4.99 : .87, 1, .14); co(x ? 4.99 : .87, z ? 5 : 0, .14, 1); }
  const dritta = m === 5 || m === 10, ve = m === 5;
  if (bike && !c) { const l = (x, z, w, d) => F.box(x, .145, z, w, .012, d, W, V); for (const p of [1.6, 4.32]) for (let i = 0; i < 3; i++) { if (N && S || n < 2 && (N || S) || !n) l(p, .3 + i * 2, .08, 1.35); if (E && O || n < 2 && (E || O)) l(.3 + i * 2, p, 1.35, .08); } if (dritta && !zb && v % 2 === 0) { ve ? (biciDipinta(F, 1.26, 3, 1), biciDipinta(F, 4.66, 3, 1)) : (biciDipinta(F, 3, 1.26, 0), biciDipinta(F, 3, 4.66, 0)); } }
  if (dritta && !zb && !sq && tipo !== 'tra') fino(F, () => { const g = (a, b, w, d, y, hh, col, r = .7) => ve ? F.box(b, y, a, d, hh, w, col, { d: 0, r, li: 1 }) : F.box(a, y, b, w, hh, d, col, { d: 0, r, li: 1 }); // usura gentile: una cosa per casella, mai tutte
    if (v === 1) { const [x, z] = ve ? [3.9, 1.6] : [1.6, 3.9]; F.cyl(x, .1, z, .34, .34, .03, 0x6B727A, 12, { d: 0 }); F.cyl(x, .125, z, .26, .26, .015, 0x555B63, 12, { d: 0 }); g(1.42, 3.84, .36, .07, .135, .012, 0x6B727A); } else if (v === 3) { g(3.4, 2.0, 1.5, .8, .1, .012, 0x41464D, .9); } else if (v === 2 && !bike) { const b = 1.02; g(4.2, b, .7, .3, .1, .03, 0x24282E); for (let i = 0; i < 4; i++) g(4.25 + i * .17, b + .03, .08, .24, .125, .014, 0x8D949B); } });
}
// zona pedonale e sterrata: disegni interi. Torna 1 se ci ha pensato lui
export function terra(F, tipo, m, seme) {
  const N = m & 1, E = m & 2, S = m & 4, O = m & 8, V = { d: 0, r: .75, li: 1 };
  if (tipo === 'ped') { // lastre di granito a correre, fascia chiara, canaletta al centro, bordo di cubetti dove finisce
    F.box(0, -.1, 0, 6, .24, 6, 0xB39E82, { d: 0, r: .8 }); const c = [0xDCCBB0, 0xE6D9C2, 0xD3C0A2, 0xE0D1B8], r = (N || S) && !(E || O); for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) { const s = i % 2 ? .75 : 0; for (let a = k * 1.5 - s; a < k * 1.5 - s + .01; a++) { const x0 = Math.max(0, a) + .03, x1 = Math.min(6, a + 1.5) - .03, q = c[(i * 3 + k * 5 + seme) % 4]; r ? F.box(i + .03, .08, x0, .94, .1, x1 - x0, q, V) : F.box(x0, .08, i + .03, x1 - x0, .1, .94, q, V); } if (k === 3 && s) { const q = c[(i + seme) % 4]; r ? F.box(i + .03, .08, 5.28, .94, .1, .69, q, V) : F.box(5.28, .08, i + .03, .69, .1, .94, q, V); } }
    const g = (x, z, w, d) => { F.box(x, .1, z, w, .095, d, 0x8D8272, V); }; if ((N && S && !E && !O)) { g(2.9, 0, .2, 6); } else if (E && O && !N && !S) g(0, 2.9, 6, .2); else if (m === 15) { F.cyl(3, .1, 3, 1.5, 1.5, .1, 0xC9A06A, 20, { d: 0, r: .7 }); F.cyl(3, .1, 3, 1.15, 1.15, .112, 0xEFE6D4, 20, { d: 0, r: .7 }); F.cyl(3, .1, 3, .42, .42, .124, 0xC9A06A, 12, { d: 0, r: .7 }); }
    for (const [b, x, z, w, d] of [[N, 0, 0, 6, .34], [S, 0, 5.66, 6, .34], [O, 0, 0, .34, 6], [E, 5.66, 0, .34, 6]]) if (!b) F.box(x, .06, z, w, .15, d, 0xA89880, V); return 1;
  }
  if (tipo !== 'ter') return 0; // sterrata: due solchi, erba in mezzo, sassolini e ciuffi ai bordi
  F.box(0, -.14, 0, 6, .24, 6, 0xA47A48, { d: 0, r: .95 }); const n = !!N + !!E + !!S + !!O, g = (x, z, w, d, c, y = .1, h = .025) => F.box(x, y, z, w, h, d, c, { d: 0, r: .95, li: 1 }), ve = N || S || !n, or = E || O;
  const braccio = (v, a, b) => { for (const p of [1.45, 3.75]) v ? g(p, a, .8, b - a, 0x8A6236) : g(a, p, b - a, .8, 0x8A6236); if (n < 3) v ? g(2.5, a, 1, b - a, 0x83A84A, .1, .035) : g(a, 2.5, b - a, 1, 0x83A84A, .1, .035); };
  if (ve) braccio(1, N || n < 2 ? 0 : 2, S || n < 2 ? 6 : 4); if (or && !(n < 2 && ve)) braccio(0, O || n < 2 ? 0 : 2, E || n < 2 ? 6 : 4);
  for (let i = 0; i < 7; i++) { const x = .9 + caso(seme, i) * 4.2, z = .9 + caso(i, seme + 3) * 4.2; g(x, z, .2 + caso(i, 2) * .25, .16 + caso(i, 5) * .2, [0xB98C58, 0x94693A, 0xC29A68][i % 3], .1, .035); }
  for (const [b, x, z, w, d] of [[N, 0, 0, 6, .7], [S, 0, 5.3, 6, .7], [O, 0, 0, .7, 6], [E, 5.3, 0, .7, 6]]) if (!b) { g(x, z, w, d, 0x7FB050, .06, .07); for (let i = 0; i < 4; i++) { const q = .4 + i * 1.5 + caso(seme + i, x + z) * .7, X = w > d ? q : x + .35, Z = w > d ? z + .35 : q; i % 2 ? F.sfe(X, .15, Z, .22, 0x9B948A, { d: 0 }, 1.2, .7, 1, 6, 4) : F.box(X, .1, Z, .3, .32, .12, 0x5DA845, { d: 0, an: [4, X, 0, Z, .1] }); } }
  fino(F, () => { if (n < 3) for (let i = 0; i < 3; i++) { const q = .8 + i * 2; F.box(ve ? 2.9 : q, .12, ve ? q : 2.9, .14, .22, .14, 0x6E9E3E, { d: 0, an: [4, 3, 0, q, .1] }); } }); return 1;
}
