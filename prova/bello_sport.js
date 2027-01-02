// Le piste e i campi rifatti: bordi puliti, erba tagliata, segnaletica, attrezzi
import * as B from './bello_base.js';
import { SPETT, tondo, retro, faro2, bandiera, tenda, alberi, arco, biciclettona, paraboliche, lungo } from './grandi.js';
import { insegna, prato, lotto } from './edifici2.js';
import { CAMPI, gradoni, recinto, rete, gomme, omino, quad } from './edifici4.js';
const { W, R, BL, VE, GI, AR, LE, LC, GR, GC, NE, VT, VS, RO, VI, TQ, BU, LU, SP, CM, TE, AC, PI, cos, sin, hypot, abs, min, max, floor, round, sign, uno, mini, fine, lampione, panca, striscia, scarpata, posto, rastrelliera, cestino, fiorita, caso } = B;

// ---- salti: [x, z, rampa, altezza, mezzo piano] ----
const salti = (G, base, L) => { const n = G.length, S = [0]; for (let i = 0; i < n; i++) S.push(S[i] + hypot(G[(i + 1) % n][0] - G[i][0], G[(i + 1) % n][1] - G[i][1])); const T = S[n], Y = G.map(() => base); for (const [x, z, l, h, p = 0] of L) { const m = lungo(G, x, z); G.forEach((_, i) => { let d = abs(S[i] - S[m]); d = max(0, min(d, T - d) - p); if (d >= l) return; const t = d / l, c = cos(t * AC) ** 2; Y[i] = max(Y[i], base + h * (p ? c * .55 + (1 - t) * .45 : c)); }); } return Y.map(y => +y.toFixed(3)); };

// ---- BMX ----
const rulli = (z, a, n, p, h = .55) => Array.from({ length: n }, (_, i) => [a + i * p, z, abs(p) / 2, h]);
const MB = (() => {
  const G = tondo([[50.2, 4.2], [50.2, 10.2], [10, 10.2], [10, 16.2], [50.2, 16.2], [50.2, 22.2], [3.2, 22.2, 2.6], [3.2, 4.2, 2.6]], 3, .5), T = { W: 54, L: 30, mz: 1.95, G, bk: null };
  T.Y = salti(G, .34, [[4.2, 4.2, 7.4, 3.3, 3.6], [19, 4.2, 1.9, 1.15, .2], [23.4, 4.2, 1.9, 1.15, .2], [31, 4.2, 2.7, 1.55, 2.2], [39, 4.2, 1.7, .85, .1], [43, 4.2, 1.9, 1.2, .5],
    ...rulli(10.2, 44, 5, -2.6), [27, 10.2, 2.5, 1.45, 2], [20, 10.2, 1.8, 1.05, .1], [16.2, 10.2, 1.7, 1, .1], [18.6, 16.2, 1.8, 1, .2], [25.6, 16.2, 2.8, 1.75, 2.3], [34, 16.2, 1.8, 1.15, .1], ...rulli(16.2, 38.2, 3, 2.6, .5), [43.6, 22.2, 1.7, .95, .1], [39.8, 22.2, 1.7, .95, .1], [32.6, 22.2, 2.6, 1.5, 2.1], ...rulli(22.2, 26.2, 4, -2.4, .45)]);
  T.bk = paraboliche(G, 2.1, .6); for (let i = 0; i < G.length; i++) if (G[i][0] < 7.5) T.bk[i] = 0; return T;
})();
const TB = [[6, .2, 26, 16, 4, -1], [31, .2, 26, 16, 4, -1]];
export const sedute = (P, mx = 240) => { const L = P.flatMap(([x, y, z, l, n, s]) => { const P = []; for (let i = 0; i < n; i++) for (let k = 0; k < floor(l / .95); k++) P.push([+(x + .51 + k * .95).toFixed(2), +(y + .5 + i * .55).toFixed(2), +((s > 0 ? z + (n - 1 - i) * .8 : z + i * .8) + .4).toFixed(2), s > 0 ? 0 : PI]); return P; }); return L.length > mx ? L.filter((_, i) => caso(i, 7) < mx / L.length) : L; };
// riga dritta di traverso sulla pista
const riga = (F, T, x, z, w, su, c, l = T.mz) => { const i = lungo(T.G, x, z); striscia(F, T, i, i + w, -l, l, su, c, { r: .6 }, w); };
export function bmx(F) {
  const T = MB, n = T.G.length, ix = (x, z) => lungo(T.G, x, z), TC = 0xD3A66E, TS = 0xC09059, RS = 0xB4483A, E1 = 0x6BB350, E2 = 0x61A747, mz = T.mz;
  prato(F, 54, 30, 0x76C15C); uno(F, () => { for (let i = 0; i < 9; i++) if (i % 2) F.box(i * 6 + .1, .05, .1, 5.8, .115, 24.4, 0x6DB853, { r: .8 }); });
  // scarpate d'erba, bordo chiaro, terra battuta; le tre paraboliche sono di asfalto rosso
  const fi = ix(8.6, 22.2), in0 = ix(4.2, 4.2) - 1, N0 = 0, gr = (i0, i1) => { for (const s of [-1, 1]) scarpata(F, T, i0, i1, s, mz + .16, .5, g => (g / 10 | 0) % 2 ? E1 : E2, 10); };
  const pi = ix(7.9, 4.2), da = pi - 9, a = fi; // giro di gara: dalla collina fino a dopo il traguardo
  const giro = a > da ? [[da, a]] : [[da, n + a]]; const [[g0, g1]] = giro, su = []; for (let i = g0; i < g1; i++) su.push(abs(T.bk[(i % n + n) % n]) > .1 ? 1 : 0); const ro = su.map((_, i) => { for (let k = -6; k <= 6; k++) if (su[i + k]) return 1; return 0; });
  gr(g0, g1); for (const s of [-1, 1]) striscia(F, T, g0, g1, s > 0 ? mz - .02 : -mz - .18, s > 0 ? mz + .18 : -mz + .02, 0, CM, { r: .6 }, 10);
  for (let i = 0; i < ro.length;) { let j = i; while (j < ro.length && ro[j] === ro[i]) j++; if (ro[i]) { striscia(F, T, g0 + i, g0 + j, -mz, mz, .012, RS, { r: .7 }, 6); for (const k of [-mz + .1, mz - .22]) striscia(F, T, g0 + i, g0 + j, k, k + .12, .035, W, { r: .5 }, 12); for (const k of [-.65, .65]) striscia(F, T, g0 + i, g0 + j, k - .05, k + .05, .03, 0xC8604F, { r: .7 }, 12); } else { striscia(F, T, g0 + i, g0 + j, -mz, mz, .012, TC, { r: .95 }, 6); for (const k of [-1.25, -.42, .42, 1.25]) striscia(F, T, g0 + i, g0 + j, k - .13, k + .13, .026, TS, { r: .95 }, 14); } i = j; }
  // labbro bianco dei salti grandi: si vede dove si stacca e dove si atterra
  for (const [x, z, p] of [[31, 4.2, 2.2], [27, 10.2, 2], [25.6, 16.2, 2.3], [32.6, 22.2, 2.1]]) { const i = ix(x, z), k = round(p / .5); for (const e of [-k - 1, k]) striscia(F, T, i + e, i + e + 1, -mz, mz, .04, W, { r: .6 }, 1); striscia(F, T, i - k, i + k, -mz + .1, mz - .1, .034, 0xE2BF8C, { r: .9 }, 4); } for (const [x, z] of [[19, 4.2], [23.4, 4.2], [20, 10.2], [16.2, 10.2], [34, 16.2], [43.6, 22.2], [39.8, 22.2]]) { const i = ix(x, z); striscia(F, T, i, i + 1, -mz, mz, .04, W, { r: .6 }, 1); }
  // rientro: stradina di ghiaia che risale la collina
  const ri = g0 < a ? g0 + n : g0; gr(a, ri); striscia(F, T, a, ri, -mz - .17, mz + .17, 0, E1, { r: .9 }, 10); for (const s of [-1, 1]) striscia(F, T, a, ri, s > 0 ? .95 : -1.1, s > 0 ? 1.1 : -.95, .03, CM, { r: .6 }, 10); striscia(F, T, a, ri, -.95, .95, .02, 0xCFC7B6, { r: .95 }, 8);
  // collina di partenza: pedana, otto corsie numerate, cancelletto, tettoia dello starter
  const ys = 3.66; F.box(1.9, ys - .12, 2.02, 6, .14, 4.36, 0xB9C0C6, { r: .6 }); uno(F, () => { for (let i = 0; i <= 8; i++) F.box(4.1, ys + .02, 2.2 + i * .5 - .03, 3.3, .03, .06, W); }); mini(F, () => { for (let i = 0; i < 8; i++) F.testo(String(i + 1), 4.45, ys + .04, 2.36 + i * .5, .07, NE, { q: [-AC, 0, 0], qc: [4.55, ys + .04, 2.5 + i * .5] }); });
  F.box(7.28, ys, 2.1, .12, .1, 4.2, NE); for (let i = 0; i < 8; i++) F.box(7.3, ys + .06, 2.24 + i * .5, .12, .56, .42, i % 2 ? W : R, { q: [0, 0, -.35] }); uno(F, () => { for (const z of [1.95, 6.3]) F.box(7.1, ys, z, .3, .95, .16, GI); });
  for (const z of [1.75, 6.5]) recinto(F, 1.9, ys, z, 5.2, 0, W, 1); arco(F, { x: 7.9, z: 4.2, a: -AC }, 5.2, ys + 2.7, TQ); 
  // scala di legno fino alla pedana
  uno(F, () => { for (let i = 0; i < 9; i++) F.box(9.3 - i * .46, .1, 1.05, .5, .34 + i * .41, .62, i % 2 ? LC : 0xA06C3C); }); mini(F, () => { for (const [x, h] of [[9.5, 1.2], [7.5, 2.9], [5.7, 4.5]]) F.box(x, .1, .95, .1, h, .1, W); });
  // traguardo: portale, scacchi dipinti, semaforo dei tempi
  const i1 = ix(14.5, 22.2), P = posto(T, i1); for (let k = 0; k < 2; k++) for (let j = 0; j < 12; j++) striscia(F, T, i1 + k, i1 + k + 1, -mz + j * mz / 6, -mz + (j + 1) * mz / 6, .04, (j + k) % 2 ? NE : W, { r: .6 }, 1);
  uno(F, () => { for (const s of [-1, 1]) { F.box(14.2, .1, 22.2 + s * 2.75 - .22, .6, 4.3, .44, TQ); F.box(14.05, .1, 22.2 + s * 2.75 - .36, .9, .35, .72, GR); } }); F.box(14.1, 4.3, 19.2, .8, 1.1, 6, TQ); uno(F, () => { for (let j = 0; j < 14; j++) for (let k = 0; k < 2; k++) F.box(14.04, 4.42 + k * .42, 19.25 + j * .42, .92, .42, .42, (j + k) % 2 ? NE : W); }); 
  // torretta di gara con vetri e orologio dei tempi
  F.box(1, .1, 25.4, 3.6, 2.6, 3.4, W); F.box(.9, 2.7, 25.3, 3.8, .2, 3.6, TQ); F.box(1.2, 2.9, 25.6, 3.2, 1.9, 3, VT, { g: .8, r: .05 }); uno(F, () => { for (const x of [1.15, 2.72, 4.25]) for (const z of [25.55, 28.45]) F.box(x, 2.9, z, .2, 1.9, .2, W); }); F.box(.7, 4.8, 25.1, 4.2, .28, 4, TQ); F.box(2, .1, 28.65, 1.1, 2.15, .2, TQ); F.box(3.4, 1.1, 28.66, .9, .9, .2, VT, { g: .8 }); F.box(1.2, 5.1, 26.9, .14, 1.1, .14, GR); F.box(1, 5.7, 25.9, 3.4, 1.1, .3, NE); mini(F, () => F.testo('0:32', 1.45, 6.6, 26.14, .13, GI, { g: 2.2, q: [0, PI, 0], qc: [2.7, 6.3, 26.05] }));
  // tribune pulite con il retro a doghe verso la strada
  for (const t of TB) { gradoni(F, ...t, TQ, 0x4CC0B8); const [x, , , l] = t, m = round(l / 2); for (let i = 0; i < m; i++) F.box(x + i * 2 + .02, .2, 29.2, 1.96, 2.35, .16, W); F.box(x - .1, 2.5, 29.1, l + .2, .16, .36, TQ); uno(F, () => { for (let i = 0; i < m; i++) F.box(x + i * 2 + .3, .85, 29.3, 1.4, .9, .12, i % 2 ? TQ : 0x1E4D63); }); mini(F, () => { for (let i = 0; i < m; i++) for (let k = 0; k < 3; k++) F.box(x + i * 2 + .5 + k * .36, 1.12 + (k % 2) * .1, 29.4, .24, .34, .05, [W, GI, AR][k]); }); }
  for (const x of [8, 14, 20, 33, 39, 45]) bandiera(F, x, 29.6, [TQ, W, AR][floor(x) % 3], 4);
  // cartelloni sponsor uguali, allineati nelle due corsie d'erba
  for (const [x, z, m] of [[20, 7.2, 10], [18, 13.2, 11], [20, 19.2, 10]]) for (let i = 0; i < m; i++) { const c = [TQ, W, AR][i % 3]; uno(F, () => { F.box(x + i * 2 + .05, .12, z - .06, 1.9, .72, .12, c); F.box(x + i * 2 + .4, .32, z - .09, 1.2, .3, .18, c === W ? TQ : W); }); }
  // recinzione bassa tutto attorno, con il cancelletto per entrare
  recinto(F, .35, .12, .4, 53.3, 0, W, .9); recinto(F, .4, .12, .4, 24.6, 1, W, .9); recinto(F, 53.6, .12, .4, 29, 1, W, .9);
  // ingresso: vialetto, totem, bici gigante
  F.box(24.9, .05, 24.9, 4.2, .13, 5.05, SP, { r: .7 }); mini(F, () => { for (let i = 0; i < 3; i++) F.box(25, .17, 25.9 + i * 1.3, 4, .02, .08, 0xC9BB9C); }); for (const x of [23.3, 29]) fiorita(F, x, .1, 27.2, 1.5, 1.9, [R, W, AR], GC); uno(F, () => { for (const x of [24.4, 29.2]) F.box(x - .2, .1, 28.4, .4, 4.2, .4, NE); F.box(23.9, 4.2, 28.3, 5.8, .35, .6, NE); }); insegna(F, 'BMX', 26.9, 5.6, 29.05, .22, BU, TQ); biciclettona(F, 26.8, 6.75, 28.6, 1.15);
  // zona corridori: gazebo, rastrelliera, gomme ai punti giusti
  tenda(F, 48.6, 25.6, TQ, 2.6); tenda(F, 51, 25.6, AR, 2.2); rastrelliera(F, 48.8, .15, 29, 7); cestino(F, 22.7, .15, 29.1); cestino(F, 30.9, .15, 29.1); panca(F, 48.4, .12, 24.6); lampione(F, 24.5, .1, 25.3); lampione(F, 29.5, .1, 25.3); gomme(F, [[10.4, 24.7], [18.4, 24.7], [52.9, 2], [52.9, 13.2], [52.9, 23.4]], .14);
  for (const [x, z] of [[11.6, 7.4], [52.8, 9.6], [12, 1.1], [50.4, 23.9]]) faro2(F, x, z, 9, z < 9 ? 1 : -1); alberi(F, [[14.6, 7.4, .8], [45, 13.3, .75], [6.6, 13.2, .8], [6.4, 19.4, .7], [47.8, 1.2, .7], [1.2, 1.3, .7]]); F.porta = F.mondo(27, .2, 29.5);
}
export function datiSport() { const C = CAMPI.bmxg; Object.assign(C, { giro: MB.G, y: MB.Y.map(y => y + .012), bk: MB.bk, posti: sedute(TB) });
  CAMPI.basketg = { w: 18, d: 12, campo: [1.7, 1.1, 16.3, 8.7], suolo: .36, canestri: [[2.82, 3.24, 4.9], [15.18, 3.24, 4.9]], posti: sedute(BK), tab: [12.4, -2.14, 10.2, 0, 1.01] };
  const v = SPETT.TIPI; SPETT.TIPI = T => ({ ...v(T), basketg: T.basket }); SPETT.SCALA.basketg = .86; }

// ---- skatepark grande: vasca in cemento, zona street, quarter ----
const SK = (() => { const G = tondo([[10.9, 1.9], [10.9, 10.3], [2.1, 10.3], [2.1, 1.9]], 3.2, .55); return { G, Y: G.map(() => 0), W: 24, L: 18, mz: 1 }; })();
const anello = (F, T, k0, y0, k1, y1, c, o = { r: .5 }, passo = 9) => { const n = T.G.length, N = T.G.map((g, i) => { const p = T.G[(i + n - 1) % n], q = T.G[(i + 1) % n], l = hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; }), P = (i, k, y) => [T.G[i % n][0] + N[i % n][0] * k, y, T.G[i % n][1] + N[i % n][1] * k]; for (let g = 0; g < n; g += passo) { F.ini(typeof c === 'function' ? c(g / passo) : c, o); for (let i = g; i < min(n, g + passo); i++) { const A = P(i, k0, y0), D = P(i + 1, k0, y0), b = P(i, k1, y1), C = P(i + 1, k1, y1); let m = B.nor(A, b, C); if (abs(m[1]) < .05) { const s = sign(k1 - k0) || (T.fu || 1); m = [N[i % n][0] * s, .02, N[i % n][1] * s]; } quad(F, A, b, C, D, m); } } };
const skater = (F, x, y, z, a, k, an = {}) => { const C = [R, GI, TQ, AR, VI, VE, BL, RO]; uno(F, () => { const o = { q: [0, a, 0], qc: [x, y, z], ...an }; F.box(x - .17, y + .12, z - .55, .34, .07, 1.1, C[k % 8], o); for (const e of [-.38, .28]) F.box(x - .2, y, z + e, .4, .12, .12, NE, o); }); omino(F, x, y + .19, z, a + .9, C[(k + 3) % 8], an); };
export function skatepark(F) {
  lotto(F, 24, 18, 0xC9CED3); uno(F, () => { for (let i = 1; i < 4; i++) F.box(i * 6 - .03, .28, .3, .06, .012, 17.4, 0xB3B9BF); for (let i = 1; i < 3; i++) F.box(.3, .28, i * 6 - .03, 23.4, .012, .06, 0xB3B9BF); });
  // vasca: pianale, labbro giallo, parete curva azzurra, fondo liscio
  const T = SK, s = T.G.length && ((T.G[1][0] - T.G[0][0]) * (6.1 - T.G[0][1]) - (T.G[1][1] - T.G[0][1]) * (6.5 - T.G[0][0])) > 0 ? -1 : 1, r = 1.65, y0 = .32, yt = y0 + r, N = 6; T.fu = s;
  F.box(3.4, .28, 3.2, 6.2, .05, 5.8, 0x9CC3DA, { r: .35 }); F.box(2.6, .28, 4.1, 7.8, .049, 4, 0x9CC3DA, { r: .35 }); F.box(4.4, .28, 2.4, 4.2, .048, 7.4, 0x9CC3DA, { r: .35 }); anello(F, T, -s * (r + 1.2), y0, -s * r, y0, 0x9CC3DA, { r: .35 }, 12);
  for (let j = 0; j < N; j++) { const a = j / N * AC, b = (j + 1) / N * AC; anello(F, T, -s * (r - sin(a) * r), y0 + r - cos(a) * r, -s * (r - sin(b) * r), y0 + r - cos(b) * r, j % 2 ? 0x6FA9CC : 0x7FB5D4, { r: .35 }, 12); }
  anello(F, T, 0, yt, s * 1.15, yt, 0xDDE1E4, { r: .6 }, 8); anello(F, T, -s * .05, yt + .05, s * .12, yt + .05, GI, { r: .3 }, 4); anello(F, T, s * 1.15, .28, s * 1.151, yt, i => [0x3A4652, 0x46535F][i % 2], { r: .6 }, 5);
  uno(F, () => { for (let i = 0; i < 5; i++) F.box(11.95 + (4 - i) * .38, .28, 7.2, .4, .36 * (i + 1) - .02, 1.8, 0xC6CBD0); }); recinto(F, 3.9, yt, .95, 5.2, 0, GI, .9); 
  // zona street: cassone con piani inclinati e corrimano, scalini, panchetta, muretto
  F.box(15.6, .28, 5.6, 2.6, .8, 3, AR); for (const [x, a] of [[14.83, .46], [18.97, -.46]]) F.box(x - .9, .6, 5.6, 1.8, .14, 3, 0xF6A04A, { q: [0, 0, a] }); F.box(15.6, 1.07, 5.6, 2.6, .05, .16, GI); F.box(15.6, 1.07, 8.44, 2.6, .05, .16, GI); uno(F, () => { for (const x of [16, 17.7]) F.box(x, 1.08, 7, .1, .55, .1, NE); F.box(15.7, 1.6, 6.97, 2.4, .1, .16, R); });
  uno(F, () => { for (let i = 0; i < 4; i++) F.box(14, .28, 11.1 - i * .42, 3.2, .78 - i * .2, .44, 0xB9C0C6); }); uno(F, () => { for (const z of [9.9, 11.3]) F.box(15.55, .28, z, .1, z > 11 ? 1.55 : .95, .1, NE); F.box(15.52, 1.24, 9.7, .16, .1, 1.9, R, { q: [-.42, 0, 0] }); });
  F.box(18.4, .28, 10.2, 3.6, .42, .9, VI); F.box(18.4, .7, 10.2, 3.6, .05, .1, GC); F.box(18.4, .7, 11, 3.6, .05, .1, GC);
  // quarter in fondo, con pedana e ringhiera
  const qx = 13.2, ql = 10, q0 = .28, R2 = 2; F.box(qx, .28, .5, ql, 2, .95, 0x3A4652); for (let i = 0; i < 7; i++) { const t = (i + .5) / 7 * AC, L = R2 * AC / 7 + .05; F.box(qx, q0 + R2 - cos(t) * R2 - .08, 1.45 + R2 - sin(t) * R2 - L / 2, ql, .15, L, i % 2 ? 0x6FA9CC : 0x7FB5D4, { q: [t, 0, 0], r: .3 }); F.box(qx + .03, .28, 1.45 + R2 - sin(t) * R2 - .36, ql - .06, max(.05, R2 - cos(t) * R2 - .1), .3, 0x3A4652); } F.box(qx - .04, 2.24, .45, ql + .08, .12, 1.04, LC); F.cyl(qx + ql / 2, 2.32 - ql / 2, 1.46, .07, .07, ql, GI, 7, { q: [0, 0, AC] }); recinto(F, qx, 2.34, .55, ql, 0, GI, .9);
  // muro dei disegni con il nome, panchine, alberi, ingresso
  const C = [RO, TQ, GI, VI, AR, 0x4FB4E8, R, VE]; for (let i = 0; i < 8; i++) F.box(13.2 + i * 1.25, .28, 13, 1.23, 1.75, .24, C[i]); mini(F, () => { for (let i = 0; i < 8; i++) { const x = 13.8 + i * 1.25; i % 3 ? F.sfe(x, .75, 13.25, .28, C[(i + 3) % 8], {}, 1, 1, .2, 9, 5) : F.box(x - .3, .5, 13.2, .6, .4, .08, C[(i + 4) % 8], { q: [0, 0, .5] }); } }); insegna(F, 'SALTA', 18.2, 1.85, 13.34, .17, W);
  F.box(11, .28, 13.4, 2, .03, 4.6, SP, { r: .7 }); panca(F, 2.2, .28, 13.6); panca(F, 6.2, .28, 13.6); panca(F, 15, .28, 15.2); rastrelliera(F, 19, .28, 15.4, 5); cestino(F, 9.6, .28, 13.9); cestino(F, 13.8, .28, 15.5); F.box(.4, .28, 15.6, 9.8, .05, 2, 0x6DB853, { r: .8 }); F.box(13.9, .28, 16.5, 9.7, .05, 1.1, 0x6DB853, { r: .8 }); alberi(F, [[2, 16.6, 1], [5.2, 16.5, 1.1], [8.6, 16.6, .95], [22.6, 16.9, .9]], .3); fiorita(F, 14.2, .28, 16.6, 5.4, .8, [AR, W, TQ]); for (const [x, z] of [[.7, 11.9], [23.3, 11.9], [10.5, 17.2], [13.5, 17.2]]) lampione(F, x, .28, z);
  skater(F, 1.25, yt, 6.4, AC, 0); skater(F, 16.9, 1.1, 6.3, AC, 2); skater(F, 20, 2.36, 1, PI, 4); skater(F, 6.5, .36, 6.1, AC, 5, { an: [4, 6.5, -4, 6.1, .07] }); skater(F, 14.2, .29, 12.4, AC, 6); F.porta = F.mondo(12, .3, 17.5);
}
// ---- quello che mancava attorno agli altri campi ----
export const ATTORNO = {
  atleticag: F => { // prato attorno all'anello, vialetto fino all'ingresso, panchine degli atleti, pesi e carrello degli ostacoli
    F.box(.5, .2, 5, 47, .105, 23.2, 0x6DB853, { r: .8 }); F.box(22.8, .2, 27.6, 2.4, .13, 2.3, SP); uno(F, () => { for (const x of [1.5, 44.9]) F.box(x, .3, 12, 1.6, .05, 9, 0xD9DBD6); }); for (const [x, r] of [[1.9, 1], [45.3, 1]]) for (const z of [12.8, 16.6]) panca(F, x, .35, z, r); cestino(F, 2.3, .35, 20.3); cestino(F, 45.8, .35, 20.3); for (const [x, z] of [[2.2, 9], [46, 10], [2, 23.2], [46, 23]]) B.fine(F, () => F.sfe(x, .6, z, .5, VE, { r: .7 }, 1, .8, 1, 8, 5)); },
  calciog: F => { F.box(.6, .2, 4, 34.8, .11, 18.2, 0x6DB853, { r: .8 }); F.box(16.8, .2, 21.8, 2.4, .13, 2, SP); mini(F, () => { for (const [x, z] of [[13.2, 22.9], [22.6, 22.9]]) for (let i = 0; i < 3; i++) F.sfe(x + i * .32, .46, z, .16, W, {}, 1, 1, 1, 7, 5); }); for (const x of [6.2, 29.4]) { cestino(F, x, .3, 22.6, x < 9 ? R : GI); } B.fine(F, () => { for (const [x, z] of [[1.6, 6], [1.6, 20.4], [34.4, 6], [34.4, 20.4]]) F.sfe(x, .6, z, .5, VE, { r: .7 }, 1, .8, 1, 8, 5); }); },
  basket: F => { mini(F, () => { for (let i = 0; i < 4; i++) F.sfe(1.1 + i * .42, .38, 9.25, .19, AR, {}, 1, 1, 1, 8, 6); }); cestino(F, 11.4, .28, 9.4, BL); },
  tennis: F => { cestino(F, 9.9, .28, 9.7, VS); mini(F, () => { for (const [x, z] of [[4, 5], [13.2, 6.4], [9.4, 3]]) F.sfe(x, .44, z, .1, 0xD8F04A, {}, 1, 1, 1, 7, 5); }); },
  padel: F => { cestino(F, 3.9, .28, 10.9, BL); cestino(F, 8.3, .28, 10.9, BL); mini(F, () => { for (const [x, z] of [[4.4, 5], [7.6, 6.4]]) F.sfe(x, .42, z, .1, 0xD8F04A, {}, 1, 1, 1, 7, 5); }); },
  pattinaggiog: F => { mini(F, () => { for (let i = 0; i < 5; i++) { F.box(2.2 + i * .5, .3, 14.55, .22, .4, .36, [W, R, BL, W, NE][i]); F.box(2.28 + i * .5, .22, 14.5, .05, .1, .46, GC); } }); cestino(F, 10.4, .28, 17, BL); F.box(10.9, .285, 13.9, 2.2, .02, 4, 0x3E5B74, { r: .95 }); },
  motocrossg: F => { recinto(F, .4, .1, .5, 59.2, 0, W, .9); recinto(F, .45, .1, .5, 36, 1, W, .9); recinto(F, 59.55, .1, .5, 36, 1, W, .9); },
  maneggio: F => { cestino(F, 7.2, .2, 11, LE); }, 
};
// ---- basket: campo intero 18x12, canestro a misura di persona ----
const canestroB = (F, x, z, s) => { // palo imbottito fuori dal campo, braccio, tabellone, anello e rete
  F.box(x - .3, .2, z - .3, .6, .16, .6, NE); F.box(x - .09, .3, z - .09, .18, 3.05, .18, BL); F.box(x - .19, .36, z - .19, .38, 1.55, .38, BU); const X = x + s * 1.2, o = { q: [0, 0, s * .32], qc: [x, 2.5, z] };
  F.box(min(x, X), 3.2, z - .07, 1.2, .14, .14, BL); F.box(s > 0 ? x : x - 1.2, 2.46, z - .05, 1.2, .1, .1, BL, o); F.box(X - .04, 3, z - .84, .09, 1.06, 1.68, W, { r: .15 });
  uno(F, () => { const k = X + s * .04 - .025; F.box(k, 3.02, z - .84, .06, .06, 1.68, NE); F.box(k, 4, z - .84, .06, .06, 1.68, NE); for (const e of [-.84, .78]) F.box(k, 3.02, z + e, .06, 1.04, .06, NE); for (const e of [3.2, 3.62]) F.box(k, e, z - .28, .07, .05, .56, R); for (const e of [-.28, .23]) F.box(k, 3.2, z + e, .07, .46, .05, R); });
  const c = X + s * .42; uno(F, () => { F.box(s > 0 ? X : c + .24, 3.18, z - .05, .2, .06, .1, AR); for (let i = 0; i < 12; i++) { const a = i * PI / 6; F.box(c + cos(a) * .27 - .025, 3.2, z + sin(a) * .27 - .075, .05, .05, .15, AR, { q: [0, -a, 0] }); } });
  mini(F, () => { for (let i = 0; i < 12; i++) { const a = i * PI / 6; for (const e of [-.35, .35]) F.box(c + cos(a) * .22 - .011, 2.78, z + sin(a) * .22 - .011, .022, .44, .022, W, { q: [e * sin(a), 0, -e * cos(a) + cos(a) * .16] }); } });
};
const BK = [[1, .2, 9.75, 6.6, 2, -1]];
export const basket = F => {
  lotto(F, 18, 12, 0xC2C7CC); F.box(.7, .2, .7, 16.6, .1, 8.4, 0x2F7F8C, { r: .7 }); const z0 = 1.1, z1 = 8.7, x0 = 1.7, x1 = 16.3, zc = 4.9, q = .345;
  F.box(x0, .22, z0, x1 - x0, .11, z1 - z0, 0xD9703A, { r: .6 }); for (const x of [x0, x1 - 3]) F.box(x, .26, zc - 1.25, 3, .085, 2.5, BL, { r: .6 }); F.cyl(9, .26, zc, .95, .95, .085, BL, 24, { r: .6 });
  const l = (x, z, a, b) => F.box(x, .3, z, a, .06, b, W, { r: .6 }), arco2 = (c, r, a0, a1, n) => { for (let i = 0; i < n; i++) { const a = a0 + (i + .5) / n * (a1 - a0), d = r * abs(a1 - a0) / n + .03; F.box(c + cos(a) * r - .04, .3, zc + sin(a) * r - d / 2, .08, .06, d, W, { q: [0, -a, 0], r: .6 }); } };
  uno(F, () => { l(x0, z0, x1 - x0, .09); l(x0, z1 - .09, x1 - x0, .09); l(x0, z0, .09, z1 - z0); l(x1 - .09, z0, .09, z1 - z0); l(8.955, z0, .09, z1 - z0); arco2(9, .95, 0, PI * 2, 24); });
  for (const s of [1, -1]) uno(F, () => { const X = s > 0 ? x0 : x1, h = X + s * 1.12, a = (d, w) => s > 0 ? X + d : X - d - w; for (const e of [-1.25, 1.17]) l(a(0, 3), zc + e, 3, .08); l(a(2.92, .08), zc - 1.25, .08, 2.5); arco2(X + s * 2.96, .95, s > 0 ? -AC : AC, s > 0 ? AC : AC * 3, 12); for (const e of [-3.3, 3.22]) l(a(0, 1.12), zc + e, 1.12, .08); arco2(h, 3.26, s > 0 ? -AC : AC, s > 0 ? AC : AC * 3, 20); });
  canestroB(F, 1.2, zc, 1); canestroB(F, 16.8, zc, -1);
  // recinzione alta dietro i canestri, bassa davanti; tribuna, panchine delle squadre, rastrelliera dei palloni, tabellone
  rete(F, .45, .2, .45, 17.1, 0, 2.7, 0x2A4F8A); rete(F, .45, .2, .45, 8.9, 1, 2.7, 0x2A4F8A); rete(F, 17.55, .2, .45, 8.9, 1, 2.7, 0x2A4F8A);
  for (const t of BK) { gradoni(F, ...t, VI, 0x9A5FC8); } F.box(8.15, .2, 9.1, 1.7, .1, 2.9, SP);
  uno(F, () => { for (const x of [11, 13.6]) F.box(x, .2, 10.1, .2, 1.3, .2, NE); F.box(10.8, 1.4, 10, 3.2, 1.4, .4, NE); }); uno(F, () => { F.box(10.7, 2.8, 9.95, 3.4, .1, .5, VI); F.box(10.75, 1.36, 9.97, 3.3, .06, .44, VI); });
  for (const [x, c] of [[11.3, R], [12.9, GI]]) uno(F, () => { for (const e of [0, .5]) F.box(x + e - .06, 1.65, 10.34, .12, .9, .14, c, { g: 2.2 }); for (const k of [0, .39, .78]) F.box(x - .06, 1.65 + k, 10.34, .62, .12, .14, c, { g: 2.2 }); });
  for (const [x, c] of [[10.3, BL], [12.6, R]]) { uno(F, () => { F.box(x, .55, 9.25, 1.9, .09, .42, c); for (const e of [.12, 1.62]) F.box(x + e, .2, 9.3, .14, .36, .32, NE); }); }
  mini(F, () => { for (const x of [14.75, 16.25]) F.box(x, .2, 9.3, .07, .95, .4, NE); for (const y of [.5, .95]) { F.box(14.75, y, 9.3, 1.57, .05, .4, GC); for (let i = 0; i < 4; i++) F.sfe(15 + i * .36, y + .2, 9.5, .15, AR, {}, 1, 1, 1, 9, 7); } });
  for (const x of [1.05, 16.95]) faro2(F, x, 9.5, 6, -1); cestino(F, 7.8, .2, 9.4, VI); rastrelliera(F, 14.9, .2, 11, 4); F.porta = F.mondo(9, .25, 11.5);
};
