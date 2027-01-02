// Aiuti comuni dei modelli rifatti: colori, piccoli oggetti d'uso, nastri di pista con bordo ed erba
import { caso, Forma } from './motore.js';
import { uno, lampione, panca, fin } from './edifici.js';
import { quad } from './edifici4.js';
export const W = 0xF3EFE6, R = 0xC7202A, BL = 0x1B62B8, VE = 0x3E9A3A, GI = 0xF6BE1E, AR = 0xEE7B1E, LE = 0x74492A, LC = 0xB07A45, GR = 0x8D949B, GC = 0xC6CBD0, NE = 0x252A31, VT = 0x86C9E8, VS = 0x1F6F35, RO = 0xF08FC0, VI = 0x7A3FA8, TQ = 0x29A7A0, BU = 0xFFF3D0, LU = 0xFFE2A8, AZ = 0x4FB4E8, SA = 0xE7D39A, SP = 0xDCCFB4, TE = 0xC8553D, CM = 0xE4E0D6, AF = 0x4A4F57, CR = 0xFBEBCB;
export const PI = Math.PI, AC = PI / 2, { cos, sin, atan2, hypot, abs, min, max, floor, round, sign } = Math;
// i pezzetti disegnati qui dentro spariscono da lontano, anche se non sono minuscoli
export const fine = (F, f) => { const t = F.te; F.te = 2; f(); F.te = t; };
// un gruppo solo, che da lontano sparisce
export const mini = (F, f) => uno(F, () => fine(F, f));
// origine nell'angolo del lotto, a livello del terreno (i modelli vecchi partono dall'angolo dell'edificio)
export const suLotto = (F, d) => { const bx = (d.W - d.w) / 2, bz = Math.max(0, d.pad === 'n' ? (d.D - d.d) / 2 : (d.D - d.d) / 2 - (d.D - d.d > 2.5 ? .6 : 0)), [x, y, z, r] = F._o; F.at(x, y, z, r); F.at(...F.mondo(-bx, -.06, -bz), r); };
export const nor = (A, B, C) => { const u = [0, 1, 2].map(i => B[i] - A[i]), v = [0, 1, 2].map(i => C[i] - A[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = hypot(...n) || 1, s = n[1] < 0 ? -1 : 1; return n.map(x => x / l * s); };

// ---- piste: T = { G punti, Y altezze, bk paraboliche, mz mezza larghezza, W L misure del lotto } ----
const nT = T => T.N ||= T.G.map((g, i) => { const n = T.G.length, p = T.G[(i + n - 1) % n], q = T.G[(i + 1) % n], l = hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; });
export const quota = (T, i, k) => T.Y[i] + (T.bk ? k * T.bk[i] + abs(T.bk[i]) * T.mz : 0);
const pt = (T, i, k, su) => { const n = T.G.length; i = (i % n + n) % n; const N = nT(T); return [T.G[i][0] + N[i][0] * k, quota(T, i, k) + su, T.G[i][1] + N[i][1] * k]; };
// striscia sopra la pista, dal punto i0 al punto i1 (anche oltre il giro), da a a b di lato. passo = quanti punti fanno un pezzo
export const striscia = (F, T, i0, i1, a, b, su, c, o = { r: .9 }, passo = 8) => { for (let g = i0; g < i1; g += passo) { F.ini(typeof c === 'function' ? c(g) : c, o); for (let i = g; i < min(i1, g + passo); i++) { const A = pt(T, i, a, su), B = pt(T, i, b, su), C = pt(T, i + 1, b, su), D = pt(T, i + 1, a, su); quad(F, A, B, C, D, nor(A, B, C)); } } };
// scarpata: dal bordo della pista giù fino al prato
export const scarpata = (F, T, i0, i1, s, k, sc, c, passo = 8, y0 = .1) => { const giu = i => { const [x, y, z] = pt(T, i, s * k, 0), n = T.G.length, N = nT(T)[(i % n + n) % n], q = s * sc * max(0, y - y0); return [max(.12, min(T.W - .12, x + N[0] * q)), y0, max(.12, min(T.L - .12, z + N[1] * q))]; }; for (let g = i0; g < i1; g += passo) { F.ini(typeof c === 'function' ? c(g) : c, { r: .9 }); for (let i = g; i < min(i1, g + passo); i++) { const A = pt(T, i, s * k, 0), D = pt(T, i + 1, s * k, 0), B = giu(i), C = giu(i + 1); let n = nor(A, B, C); if (n[1] < .05) n = [nT(T)[((i % T.G.length) + T.G.length) % T.G.length][0] * s, .2, nT(T)[((i % T.G.length) + T.G.length) % T.G.length][1] * s]; quad(F, A, B, C, D, n); } } };
// un oggetto appoggiato di traverso alla pista nel punto i
export const posto = (T, i) => { const n = T.G.length; i = (i % n + n) % n; const p = T.G[(i + n - 1) % n], q = T.G[(i + 1) % n]; return { x: T.G[i][0], z: T.G[i][1], y: T.Y[i], a: atan2(q[0] - p[0], q[1] - p[1]) }; };

// ---- piccoli oggetti ----
export const tz = (F, x, y, z, r, l, c, s = 12, o = {}) => F.cyl(x, y - l / 2, z, r, r, l, c, s, { q: [AC, 0, 0], ...o });
// automobile parcheggiata: muso verso +z quando a = 0
export const auto = (F, x, y, z, a, c, tipo) => { const o = { q: [0, a, 0], qc: [x, y, z] }, b = (X, Y, Z, w, h, d, k, e) => F.box(x + X, y + Y, z + Z, w, h, d, k, { ...o, ...e }); uno(F, () => { for (const e of [-.84, .6]) for (const k of [-1.28, .7]) b(e, 0, k, .24, .56, .56, NE); b(-.72, .16, -1.6, 1.44, .2, 3.2, NE); b(-.78, .3, -1.62, 1.56, .5, 3.24, c); b(-.68, .8, -.98, 1.36, .5, 1.75, VT, { r: .05 }); b(-.7, 1.28, -.94, 1.4, .12, 1.62, c); }); mini(F, () => { for (const e of [-.66, .36]) { b(e, .44, 1.58, .3, .2, .1, BU, { g: 1.5 }); b(e, .44, -1.68, .3, .18, .1, 0xA3141C); } b(-.25, .36, 1.6, .5, .14, .06, W); if (tipo === 'polizia') { b(-.8, .48, -.9, 1.6, .2, 1.8, BL); b(-.5, 1.4, -.35, .48, .2, .34, BL, { g: 2.2 }); b(.02, 1.4, -.35, .48, .2, .34, R, { g: 2.2 }); } if (tipo === 'taxi') b(-.3, 1.4, -.3, .6, .22, .3, GI, { g: 1.4 }); }); };
// bici vera, ferma: ruote sottili e telaio
export const bici = (F, x, y, z, a, c) => mini(F, () => { const o = { q: [0, a, 0], qc: [x, y, z] }; for (const e of [-.6, .6]) F.cyl(x + e * sin(a), y + .36, z + e * cos(a), .4, .4, .08, NE, 11, { q: [0, a, AC] }); F.box(x - .04, y + .66, z - .46, .08, .08, .92, c, o); F.box(x - .04, y + .38, z - .1, .08, .6, .08, c, o); F.box(x - .11, y + .98, z - .26, .22, .08, .4, NE, o); F.box(x - .36, y + 1.1, z + .42, .72, .07, .07, NE, o); F.box(x - .035, y + .4, z + .44, .07, .74, .07, c, o); });
// rastrelliera con le bici
export const rastrelliera = (F, x, y, z, n, C = [R, BL, GI, TQ, AR, VE], r = 0) => { uno(F, () => { r ? F.box(x - .5, y, z - .3, .12, .1, n * .62 + .3, GC) : F.box(x - .3, y, z - .5, n * .62 + .3, .1, .12, GC); for (let i = 0; i <= n; i++) r ? F.box(x - .5, y, z - .3 + i * .62, .06, .62, .06, GC) : F.box(x - .3 + i * .62, y, z - .5, .06, .62, .06, GC); }); for (let i = 0; i < n; i++) if (caso(i, x + z) > .18) r ? bici(F, x, y, z + i * .62 + .03, AC, C[i % C.length]) : bici(F, x + i * .62 + .03, y, z, 0, C[i % C.length]); };
export const cestino = (F, x, y, z, c = VS) => { F.cyl(x, y, z, .2, .26, .7, c, 9); mini(F, () => { F.cyl(x, y + .68, z, .29, .29, .08, NE, 9); F.cyl(x, y + .76, z, .17, .17, .02, 0x15181D, 8); }); };
export const sedia = (F, x, y, z, a, c) => mini(F, () => { const o = { q: [0, a, 0], qc: [x, y, z] }; for (const e of [-.22, .15]) for (const k of [-.22, .15]) F.box(x + e, y, z + k, .07, .45, .07, NE, o); F.box(x - .26, y + .44, z - .26, .52, .08, .52, c, o); F.box(x - .26, y + .6, z - .26, .52, .42, .07, c, o); });
// tavolino da bar apparecchiato
export const tavolino = (F, x, y, z, c = W, s = LC, due = 1, a = 0) => { F.cyl(x, y, z, .3, .3, .06, NE, 10); F.cyl(x, y + .05, z, .05, .05, .7, NE, 6); F.cyl(x, y + .74, z, .5, .5, .07, c, 14); mini(F, () => { F.cyl(x - .18, y + .81, z + .1, .1, .12, .16, W, 7); F.cyl(x + .2, y + .81, z - .12, .08, .08, .2, [R, AR, GI][round(x + z) % 3], 7); }); if (due) { sedia(F, x - .82 * cos(a), y, z + .82 * sin(a), AC + a, s); sedia(F, x + .82 * cos(a), y, z - .82 * sin(a), -AC + a, s); } };
// faccia piatta rivolta verso `v` (l'ordine dei punti si aggiusta da solo)
const piatto = (F, P, v) => { const [a, b, c] = P, u = b.map((q, i) => q - a[i]), w = c.map((q, i) => q - a[i]); let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = hypot(...n) || 1; n = n.map(q => q / l); if (n[0] * v[0] + n[1] * v[1] + n[2] * v[2] < 0) { P = [...P].reverse(); n = n.map(q => -q); } const k = F.p.length / 3; for (const a of P) F.vert(...a, ...n); for (let i = 1; i < P.length - 1; i++) F.i.push(k, k + i, k + i + 1); };
export const ombrellone = (F, x, y, z, a, b = W, r = 1.35, h = 2.35) => { F.cyl(x, y, z, .26, .22, .12, GR, 10); F.cyl(x, y + .1, z, .045, .045, h + .25, W, 6); const A = [x, y + h + .42, z], p = (i, e, q = r) => [x + cos(i * PI / 4) * q, y + h - .05 - e, z + sin(i * PI / 4) * q];
  uno(F, () => { for (const [s, c] of [[0, b], [1, a]]) { F.ini(c, { r: .6 }); for (let i = s; i < 8; i += 2) { const m = (i + .5) * PI / 4, v = [cos(m), .5, sin(m)], g = v.map(q => -q), t = [x, A[1] - .06, z]; piatto(F, [A, p(i, 0), p(i + 1, 0)], v); piatto(F, [t, p(i, .03, r * .97), p(i + 1, .03, r * .97)], [0, -1, 0]); piatto(F, [p(i, 0), p(i + 1, 0), p(i + 1, .15), p(i, .15)], v); piatto(F, [p(i, 0, r * .97), p(i + 1, 0, r * .97), p(i + 1, .15, r * .97), p(i, .15, r * .97)], [g[0], 0, g[2]]); } } }); mini(F, () => F.sfe(x, y + h + .45, z, .09, GI, {}, 1, 1, 1, 6, 4)); };
// cavalletto con la lavagna
export const lavagna = (F, x, y, z, c = LE, a = 0) => mini(F, () => { const o = { q: [-.16, a, 0], qc: [x, y, z] }; F.box(x - .38, y, z - .04, .76, 1.2, .08, c, o); F.box(x - .31, y + .2, z + .01, .62, .9, .06, 0x26352E, o); for (const [e, w, k] of [[.86, .4, GI], [.66, .46, W], [.48, .36, W], [.3, .42, RO]]) F.box(x - w / 2, y + e, z + .05, w, .07, .04, k, o); });
export const cassetta = (F, x, y, z, cf, n = 5, a = 0) => mini(F, () => { F.box(x - .42, y, z - .3, .84, .34, .6, LC); for (let i = 0; i < n; i++) F.sfe(x - .28 + (i % 3) * .28, y + .38, z - .14 + floor(i / 3) * .28, .16, cf, {}, 1, 1, 1, 7, 4); });
// fioriera bassa con fiori a file
export const fiorita = (F, x, y, z, w, d, C = [R, W, GI], b = GC) => { F.box(x, y, z, w, .42, d, b); F.box(x + .1, y + .36, z + .1, w - .2, .1, d - .2, 0x5A3A22, { r: .9 }); mini(F, () => { const n = max(1, round((w - .2) / .5)), m = max(1, round((d - .2) / .5)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const X = x + .1 + (i + .5) * (w - .2) / n, Z = z + .1 + (j + .5) * (d - .2) / m; F.box(X - .12, y + .44, Z - .12, .24, .18, .24, VE); F.cyl(X, y + .6, Z, .16, .12, .12, C[(i + j) % C.length], 6); } }); };
export const tombino = (F, x, y, z) => mini(F, () => { F.cyl(x, y, z, .36, .36, .03, 0x6A7078, 12); F.cyl(x, y + .02, z, .28, .28, .02, 0x565C64, 12); });
// strisce di parcheggio: n posti larghi l
export const posti = (F, x, y, z, n, l, d, c = W) => uno(F, () => { for (let i = 0; i <= n; i++) F.box(x + i * l - .05, y, z, .1, .03, d, c, { r: .6 }); });
export const pluviale = (F, x, y, z, h, c = GC) => mini(F, () => { F.box(x - .07, y, z - .07, .14, h, .14, c); for (const k of [.2, .8]) F.box(x - .1, y + h * k, z - .1, .2, .08, .2, c); });
export const applique = (F, x, y, z, c = NE) => uno(F, () => { F.box(x - .1, y, z - .04, .2, .34, .16, c); F.box(x - .13, y - .16, z + .06, .26, .28, .24, LU, { g: 1.9 }); });
// condizionatore da tetto con ventola che gira
export const clima = (F, x, y, z, w = 1.3, d = 1) => { F.box(x, y, z, w, .62, d, 0xDDE1E4); F.cyl(x + w * .5, y + .62, z + d * .5, .36, .36, .05, GR, 12); mini(F, () => { const o = { an: [2, x + w * .5, 0, z + d * .5, 3] }; F.box(x + w * .5 - .31, y + .66, z + d * .5 - .05, .62, .04, .1, NE, o); F.box(x + w * .5 - .05, y + .66, z + d * .5 - .31, .1, .04, .62, NE, o); for (let i = 0; i < 3; i++) F.box(x + .1, y + .14 + i * .15, z + d - .02, w - .2, .05, .05, GR); }); };
export const lucernario = (F, x, y, z, w, d) => { F.box(x, y, z, w, .24, d, W); F.box(x + .1, y + .18, z + .1, w - .2, .14, d - .2, VT, { g: .7, r: .05 }); };
export const largo = (t, k) => Forma.largo(t, k);
export { uno, lampione, panca, fin, caso };
