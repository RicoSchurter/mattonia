// Misure giuste: aiuti comuni delle cose rifatte più grandi (misure*.js). Le misure partono sempre dall'angolo del lotto in fondo a sinistra, z verso la strada
export { caso, Forma } from './motore.js';
export { insegna, porta2, vetrina, vetrinaL, serranda, tettoP, vaso, siepe, alb, prato, lotto } from './edifici2.js';
export { fin, lampione, panca, porta, uno } from './edifici.js';
export { camion, cont, zocc, traliccio, fulmine, tet, ruote } from './edifici8.js';
export { auto, posteggio } from './grandi2.js';
export { trattore, spaventa, dentro } from './grandi3.js';
import { uno, panca } from './edifici.js'; import { alb } from './edifici2.js'; import { recinto } from './edifici4.js';
export { recinto }; export { rete, omino, cerchio, bandierine, lampadine, cassa, cavallo, spicchi, frangia, gradoni } from './edifici4.js';
export const W = 0xF3EFE6, R = 0xC7202A, BL = 0x1B62B8, VE = 0x3E9A3A, GI = 0xF6BE1E, AR = 0xEE7B1E, LE = 0x74492A, LC = 0xB07A45, GR = 0x8D949B, GC = 0xC6CBD0, NE = 0x252A31, VT = 0x86C9E8, VS = 0x1F6F35, RO = 0xF08FC0, VI = 0x7A3FA8, TQ = 0x29A7A0, BU = 0xFFF3D0, LU = 0xFFE2A8, AZ = 0x8FC7D9, SA = 0xE7D39A, SP = 0xDCCFB4, TE = 0xC8553D, CR = 0xFBEBCB, MT = 0xB5573C, PA = 0xE3BC58, AQ = 0x37A9D8, AF = 0xA9AFB6, AS = 0x6B737C;
export const PI = Math.PI, AC = PI / 2, VV = [R, GI, TQ, AR, VI, VE, BL, RO], { cos, sin, atan2, atan, hypot, abs, min, max, floor, round, sign } = Math;
export const sw = (x, y, z, k = .012) => ({ an: [4, x, y, z, k] }), FISSO = { q: [0, 0, 0] };
// scatola piena: un volume grande che resta chiuso (niente stanza dentro)
export const pieno = (F, x, y, z, w, h, d, c, o) => F.box(x, y, z, w, h, d, c, { r: .5, q: [0, 0, 0], ...o });
export const tz = (F, x, y, z, r, l, c, s = 12, o = {}) => F.cyl(x, y - l / 2, z + l / 2, r, r, l, c, s, { ...o, q: [AC, 0, 0] });
export const tx = (F, x, y, z, r, l, c, s = 10, o = {}) => F.cyl(x + l / 2, y - l / 2, z, r, r, l, c, s, { ...o, q: [0, 0, AC] });
export const alberi = (F, L, y = .1) => L.forEach(([x, z, s = 1, k], i) => alb(F, x, y, z, k ?? [0x57B04A, 0x3E9A3A, 0x8CCB45, 0x6CBB3C][i % 4], s));
export const bandiera = (F, x, y, z, h, c, l = 1.3) => { F.cyl(x, y, z, .07, .06, h, W, 7); F.sfe(x, y + h, z, .12, GI, {}, 1, 1, 1, 6, 4); F.box(x + .05, y + h - .95, z - .03, l, .75, .06, c, { an: [8, x + .05, 0, 0, 0] }); };
export const ringhiera = (F, x, z, l, r, c, y = .28, h = .95) => recinto(F, x, y, z, l, r, c, h);
// rete di recinzione bassa con paletti, in un pezzo solo ogni sei bottoncini
export const cinta = (F, x, z, l, r = 0, c = GC, y = .28) => { const n = max(1, round(l / 6)), q = l / n; for (let i = 0; i < n; i++) uno(F, () => { const a = i * q, m = max(1, round(q / 2)); for (let k = 0; k <= m; k++) { const b = a + k * (q - .12) / m; r ? F.box(x - .06, y, z + b, .12, 1.5, .12, GR) : F.box(x + b, y, z - .06, .12, 1.5, .12, GR); } for (const h of [.35, .8, 1.25]) r ? F.box(x - .03, y + h, z + a, .06, .1, q, c) : F.box(x + a, y + h, z - .03, q, .1, .06, c); }); };
export const strisce = (F, x, z, n, w, d, p, r = 0, c = W, y = .285) => uno(F, () => { for (let i = 0; i < n; i++) r ? F.box(x, y, z + i * p, w, .03, d, c) : F.box(x + i * p, y, z, w, .03, d, c); });
export const aiuola = (F, x, z, w, d, y = .1, C = [R, GI, W, RO]) => { F.box(x, y, z, w, .22, d, LC, { r: .8 }); F.box(x + .12, y + .12, z + .12, w - .24, .14, d - .24, 0x5A3A22, { r: .95 }); const n = max(2, round(w / .62)), m = max(1, round(d / .62)); uno(F, () => { for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { const X = x + (i + .5) * w / n, Z = z + (k + .5) * d / m; F.sfe(X, y + .42, Z, .24, [VE, 0x57B04A][(i + k) % 2], {}, 1, .8, 1, 6, 4); F.sfe(X, y + .62, Z, .13, C[(i * 2 + k) % C.length], {}, 1, .8, 1, 5, 4); } }); };
// carrello elevatore
export const muletto = (F, x, y, z, a = 0, c = GI, carico) => uno(F, () => { const o = { q: [0, a, 0], qc: [x, y, z] }, b = (X, Y, Z, w, h, d, k) => F.box(x + X, y + Y, z + Z, w, h, d, k, o); b(-.5, .25, -.8, 1, .6, 1.3, c); b(-.45, .85, -.75, .9, .25, .4, NE); for (const e of [-.47, .37]) for (const k of [-.7, .3]) b(e, .85, k, .1, 1.15, .1, NE); b(-.52, 2, -.75, 1.04, .1, 1.15, c); for (const e of [-.3, .2]) b(e, .1, .55, .1, 2, .1, GR); for (const e of [-.35, .2]) b(e, .12, .62, .15, .08, .95, GR); for (const e of [-.55, .35]) for (const k of [-.75, .15]) b(e, 0, k, .2, .5, .5, NE); if (carico) b(-.45, .22, .7, .9, .8, .9, carico); });
export const cespo = (F, x, y, z, s = .5, c = VE) => F.sfe(x, y + s * .6, z, s, c, sw(x, y, z), 1.1, .85, 1.1, 8, 6);
export const STZ = {};
void panca;
