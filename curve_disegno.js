// Il disegno delle curve dolci: la strada gira lungo l'arco, con gli stessi mattoncini di quella dritta. E quello che la tiene su:
// muro di sasso se il vuoto è poco, mezzo viadotto con i pilastri se è tanto, paracarri dalla parte del vuoto. Vale anche per le strade dritte in costa.
import { B, caso, Forma } from './motore.js'; import { CASA, PEZ, H, acquaA, k2 } from './mondo.js';
import { LATI, punto, dove, archi, firmaC } from './curve.js';
import { pendenza } from './salite.js'; import { lampione } from './edifici.js'; import { portale } from './edifici2.js'; import { chioma } from './realismo.js';
import { ferCurva, tramCurva, ferMappa } from './binari_disegno.js';
const { PI, abs, min, max, hypot, cos, sin, floor, ceil, round, sign } = Math;
const W = 0xF3EFE6, A = 0x4A4F57, Mc = 0xD3D6D9, Md = 0xC4C9CD, CO = 0xEDEAE2, CU = 0x3A3F47, RB = 0xC2453B, LE = 0x74492A, TE = 0xC8553D, RO = 0xF08FC0;
const SAS = [0xB5AEA2, 0xA29B8F, 0x8D867B, 0xBDB5A4, 0x979084, 0xAFA797], MAL = 0x77706A;
const V = { d: 0, r: .6, li: 1 }, V7 = { d: 0, r: .75, li: 1 }, D0 = { d: 0 };
const fino = (F, f) => { const t = F.te; F.te = 2; f(); F.te = t; };

// ---- una corsia: il pezzo di strada in coordinate della casella. u = passi lungo la mezzeria, r = quanto a destra di chi va da A a B ----
export class Corsia {
  constructor(p, x0, z0, pd) { this.p = p; this.x0 = x0; this.z0 = z0; this.L = p.L; this.q = pd ? [pd[1], pd[2]] : [0, 0]; this.T = [0]; for (const g of p.seg) this.T.push(this.T.at(-1) + g.l); }
  at(u, r = 0) { const q = punto(this.p, u / this.L, r); q[0] -= this.x0; q[1] -= this.z0; return q; }
  h(u) { const [a, b] = this.q; return (a + (b - a) * u / this.L) * B; }
  get pe() { return (this.q[1] - this.q[0]) * B / this.L; }
  // lunghezza vera a distanza r dal centro, pezzo per pezzo
  lun(r) { return this.p.seg.map(g => g.R ? abs(g.e - g.a) * (g.R - r * sign(g.e - g.a)) : g.l); }
  // da passi misurati a distanza r a passi sulla mezzeria
  u(s, r) { const l = this.lun(r), g = this.p.seg; for (let i = 0; i < l.length; i++) { if (s <= l[i] + 1e-9 || i === l.length - 1) return this.T[i] + min(1, s / l[i]) * g[i].l; s -= l[i]; } return this.L; }
  // dove tagliare tra u0 e u1 perché l'arco sia liscio
  taglia(u0, u1, r = 3) { const P = [u0]; for (let i = 0; i < this.p.seg.length; i++) { const g = this.p.seg[i], a = max(u0, this.T[i]), b = min(u1, this.T[i + 1]); if (b - a < 1e-6) continue; const n = g.R ? max(1, ceil((b - a) / g.R / (this.fi || .105) - 1e-6)) : 1; for (let k = 1; k <= n; k++) P.push(a + (b - a) * k / n); } void r; if (u1 - P.at(-1) > 1e-6) P.push(u1); else P[P.length - 1] = u1; return P; }
}
const dritto = (s, v, pd) => { const x = s.a * CASA, z = s.b * CASA, g = v ? { x0: x + 3, z0: z, x1: x + 3, z1: z + 6, l: 6 } : { x0: x, z0: z + 3, x1: x + 6, z1: z + 3, l: 6 }; return new Corsia({ s, A: v ? 0 : 3, B: v ? 2 : 1, seg: [g], L: 6 }, x, z, pd); };
export const corsiaDi = s => new Corsia(s._pz, s.a * CASA, s.b * CASA, s.pd);

// striscia che segue la strada: da u0 a u1, da r0 a r1, da yb a yt (sopra il piano, oppure funzione di u = altezza nella casella)
// o.e smusso · o.ca teste chiuse · o.no lati da saltare ('s' sinistra, 'd' destra, 't' sopra)
export function nastro(F, C, u0, u1, r0, r1, yb, yt, c, o = V, { e = 0, ca = 1, no = '', giu = 0, pi = 0 } = {}) {
  if (u1 - u0 < 1e-4) return; F.ini(c, o); const U = C.taglia(u0, u1), fb = typeof yb === 'function' ? yb : u => C.h(u) + yb, ft = typeof yt === 'function' ? yt : u => C.h(u) + yt, e2 = min(e, (r1 - r0) / 3), k = .7071;
  if (e && U.length > 1) { const eu = min(e, (u1 - u0) / 3); if (U[1] - U[0] > eu * 1.5) U.splice(1, 0, u0 + eu); else U[1] = max(U[1], u0 + eu * .5); const n = U.length; if (U[n - 1] - U[n - 2] > eu * 1.5) U.splice(n - 1, 0, u1 - eu); }
  const n = U.length, S = U.map((u, i) => { const te = e && !pi && (i === 0 || i === n - 1), g = C.at(u), y = ft(u); return { x: g[0], z: g[1], dx: g[2], dz: g[3], y0: fb(u), yl: y - e, t: te ? y - e : y, s: te ? (i ? .5 : -.5) : 0 }; });
  const V1 = (s, r, y, l, ny, f) => F.vert(s.x - s.dz * r, y, s.z + s.dx * r, -s.dz * l + s.dx * f, ny, s.dx * l + s.dz * f);
  // una faccia lunga: due file di punti con la stessa normale, condivisi tra un taglio e l'altro. l = verso destra, ny = in su
  const fac = (ra, ya, rb, yb, l, ny) => { const b = F.p.length / 3; for (const s of S) { const v = s.s && ny === 1; V1(s, ra, s[ya], l, v ? .866 : ny, v ? s.s : 0); V1(s, rb, s[yb], l, v ? .866 : ny, v ? s.s : 0); } for (let i = 0; i < n - 1; i++) { const a = b + i * 2; F.i.push(a, a + 1, a + 3, a, a + 3, a + 2); } };
  if (!no.includes('t')) fac(r0 + e2, 't', r1 - e2, 't', 0, 1); if (!no.includes('s')) { fac(r0, 'y0', r0, 'yl', -1, 0); if (e) fac(r0, 'yl', r0 + e2, 't', -k, k); } if (!no.includes('d')) { fac(r1, 'yl', r1, 'y0', 1, 0); if (e) fac(r1 - e2, 't', r1, 'yl', k, k); } if (giu) fac(r1, 'y0', r0, 'y0', 0, -1);
  if (ca) for (const [s, m] of [[S[0], -1], [S[n - 1], 1]]) { const b = F.p.length / 3; for (const [r, y] of [[r0, s.y0], [r0, s.yl], [r1, s.yl], [r1, s.y0]]) V1(s, r, y, 0, 0, m); m > 0 ? F.i.push(b, b + 1, b + 2, b, b + 2, b + 3) : F.i.push(b, b + 2, b + 1, b, b + 3, b + 2); }
}
// fila di blocchetti lunghi circa l, a colori alterni, con i giunti radiali
function fila(F, C, r0, r1, yb, yt, l, col, o, { e = .05, pari = 1, fuga = 0, f, no } = {}) { const rm = (r0 + r1) / 2, t = C.lun(rm).reduce((a, b) => a + b, 0), n = max(1, pari ? 2 * max(1, round(t / l / 2)) : round(t / l)); for (let i = 0; i < n; i++) { const a = C.u(i * t / n + fuga, rm), b = C.u((i + 1) * t / n - fuga, rm); nastro(F, C, a, b, r0, r1, yb, yt, col[i % col.length], o, { e, no }); f?.(i, a, b); } return n; }
// un oggetto posato sulla strada e girato con lei. In f: x = a sinistra, z = in avanti, y = 0 sul piano
export function posa(F, C, u, r, f, piatto = 1) {
  const g = C.at(u, r), y = C.h(u), pe = piatto ? C.pe : 0, a = F.p.length, l0 = F.luci.length, [tx, tz] = [g[2], g[3]], gx = (x, z) => x * tz + z * tx, gz = (x, z) => -x * tx + z * tz; F.at(0, 0, 0, 0); f(F);
  for (let i = a; i < F.p.length; i += 3) { const x = F.p[i], z = F.p[i + 2], nx = F.n[i], nz = F.n[i + 2]; F.p[i] = g[0] + gx(x, z); F.p[i + 1] += y + pe * z; F.p[i + 2] = g[1] + gz(x, z); F.n[i] = gx(nx, nz); F.n[i + 2] = gz(nx, nz); const j = i / 3 * 4; if (F.m[j + 3] > .5) { const px = F.a[j], pz = F.a[j + 2]; F.a[j] = g[0] + gx(px, pz); F.a[j + 1] += y + pe * pz; F.a[j + 2] = g[1] + gz(px, pz); } }
  for (let i = l0; i < F.luci.length; i++) { const [x, h, z] = F.luci[i]; F.luci[i] = [g[0] + gx(x, z), h + y, g[1] + gz(x, z)]; }
}

// ---- la strada ----
// stessa firma di strada(): (F, tipo, maschera, seme, ponte, arredo). bo = lati con la bocca di una galleria
export const curva = (s, bo = 0) => function (F, tipo, m, seme, ponte, arr = []) {
  const C = corsiaDi(s), L = C.L, v = tipo === 'tra' ? 0 : seme % 4; if (tipo === 'fer') { ferCurva(F, C, seme, ponte, m); return bocche(F, s, C, bo); }
  if (ponte) { nastro(F, C, 0, L, -3, 3, -1.1, -.15, 0xB9BEC4, D0, { ca: 0, giu: 1, no: 't' }); }
  if (tipo === 'ped') pedonale(F, C, seme); else if (tipo === 'ter') sterrata(F, C, seme); else {
    const bici = tipo === 'cic'; nastro(F, C, 0, L, -2.96, 2.96, -.14, .1, A, { d: 0, r: .75 }, { giu: ponte ? 0 : 1 });
    lingua(F, C, .086, A);
    for (const k of [-1, 1]) { const q = (a, b) => k > 0 ? [a, b] : [-b, -a]; fila(F, C, ...q(2.06, 3), 0, .22, 1, [Mc, Md], D0, { no: k > 0 ? 's' : 'd' }); nastro(F, C, 0, L, ...q(1.99, 2.13), 0, .245, CO, V, { ca: 0 }); if (!bici) nastro(F, C, 0, L, ...q(1.89, 1.99), .1, .122, CU, V, { ca: 0, no: k > 0 ? 'd' : 's' }); else { nastro(F, C, 0, L, ...q(1.4, 2), .1, .145, RB, { d: 0, r: .8 }, { ca: 0, no: k > 0 ? 'd' : 's' }); const n = max(1, round(L / 2)); for (let i = 0; i < n; i++) nastro(F, C, (i + .16) * L / n, (i + .84) * L / n, ...q(1.32, 1.4), .1, .157, W, V); } }
    const n = max(1, round(L / 3)), l = min(1.4, L / n * .48); for (let i = 0; i < n; i++) nastro(F, C, (i + .5) * L / n - l / 2, (i + .5) * L / n + l / 2, -.06, .06, .1, .14, W, { d: 0, r: .6 });
    fino(F, () => { if (bici && v % 2 === 0) for (const k of [-1, 1]) posa(F, C, L / 2, k * 1.7, biciDipinta); else if (v === 1) posa(F, C, L * .28, 1, F => { F.cyl(0, .1, 0, .34, .34, .03, 0x6B727A, 12, D0); F.cyl(0, .125, 0, .26, .26, .015, 0x555B63, 12, D0); }); else if (v === 3) nastro(F, C, L * .52, L * .76, -1.1, -.3, .1, .112, 0x41464D, { d: 0, r: .9, li: 1 }); else if (v === 2 && !bici) posa(F, C, L * .74, -1.84, F => { F.box(-.15, .1, -.35, .3, .03, .7, 0x24282E, V); for (let i = 0; i < 4; i++) F.box(-.12, .125, -.3 + i * .17, .24, .014, .08, 0x8D949B, V); }); });
  }
  if (tipo === 'tra') tramCurva(F, C);
  for (const q of arr) { if (q.u === undefined) continue; if (q.k === 'l') posa(F, C, q.u, q.r, F => { const k = F.k; lampione(F, 0, .2, 0); F.k = k; }, 0); else posa(F, C, q.u, q.r, F => albero(F, q), 0); }
  if (ponte) for (const k of [-1, 1]) parapettoP(F, C, k, ponte.c || W);
  bocche(F, s, C, bo);
};
const bocche = (F, s, C, bo) => { if (bo) for (const [l, u] of [[s._pz.A, 0], [s._pz.B, C.L]]) if (bo >> l & 1) { F.at(0, C.h(u), 0, 0); portale(F, 1 << l); F.at(0, 0, 0, 0); } };
function albero(F, q) { F.box(-.36, .1, -.36, .72, .16, .72, LE, D0); const an = { d: 0, an: [4, 0, .2, 0, .012] }; F.cyl(0, .2, 0, .12, .1, 1.5, LE, 6, D0); const s = .93 + .16 * caso(q.x * 3.7, q.z * 1.9); chioma(F, 0, 1.32 + s, 0, .96 * s, 1.05 * s, [0x57B04A, RO, 0xE39A2D][q.v], an); }
// linguetta alle due teste: chiude lo smusso della casella dritta accanto
const lingua = (F, C, y, c) => { for (const [u, k] of [[0, -1], [C.L, 1]]) posa(F, C, u, 0, F => F.box(-2.96, -.1, k > 0 ? -.01 : -.12, 5.92, y + .1, .13, c, { d: 0, r: .8, li: 1 })); };
const biciDipinta = F => { const p = (a, b, w, d, c = W, y = .155) => F.box(b - d / 2, y, a - w / 2, d, .02, w, c, V), ro = (a, r, c, y) => F.cyl(.08, y, a, r, r, .02, c, 9, V); for (const a of [-.3, .3]) { ro(a, .19, W, .15); ro(a, .12, RB, .16); } p(0, -.02, .5, .055); p(0, .08, .055, .22); p(.28, -.14, .2, .05); p(-.08, -.14, .16, .05); };
function pedonale(F, C, seme) { // lastre a ventaglio, canaletta in mezzo, bordo di cubetti
  const L = C.L, c = [0xDCCBB0, 0xE6D9C2, 0xD3C0A2, 0xE0D1B8]; nastro(F, C, 0, L, -2.97, 2.97, -.1, .14, 0xB39E82, { d: 0, r: .8 }, { giu: 1 }); lingua(F, C, .126, 0xB39E82);
  for (let i = 0; i < 6; i++) { const r0 = i - 3 + .03, r1 = i - 2 - .03, a = i === 0 ? .31 : 0, b = i === 5 ? .31 : 0, rm = (r0 + r1) / 2, t = C.lun(rm).reduce((p, q) => p + q, 0), n = max(1, round(t / 1.5)), l = t / n, sf = i % 2 ? .5 : 0; for (let k = 0; k < n + (sf ? 1 : 0); k++) { const p = max(0, (k - sf) * l) + .03, q = min(t, (k + 1 - sf) * l) - .03; nastro(F, C, C.u(p, rm), C.u(q, rm), r0 + a, r1 - b, .08, .18, c[(i * 3 + k * 5 + seme) % 4], V7); } }
  nastro(F, C, 0, L, -.1, .1, .1, .195, 0x8D8272, V7, { ca: 0 }); for (const k of [-1, 1]) nastro(F, C, 0, L, k > 0 ? 2.66 : -3, k > 0 ? 3 : -2.66, .06, .21, 0xA89880, V7, { ca: 0 });
}
function sterrata(F, C, seme) { // due solchi, erba in mezzo, sassi e ciuffi ai bordi
  const L = C.L, g = (a, b, c, y = .1, h = .025) => nastro(F, C, 0, L, a, b, y, y + h, c, { d: 0, r: .95, li: 1 }, { ca: 0 }); nastro(F, C, 0, L, -2.97, 2.97, -.14, .1, 0xA47A48, { d: 0, r: .95 }, { giu: 1 }); lingua(F, C, .086, 0xA47A48); g(-1.55, -.75, 0x8A6236); g(.75, 1.55, 0x8A6236); g(-.5, .5, 0x83A84A, .1, .035);
  for (let i = 0; i < 7; i++) posa(F, C, L * (.08 + caso(seme, i) * .84), caso(i, seme + 3) * 4.2 - 2.1, F => F.box(-.1, .1, -.1, .2 + caso(i, 2) * .25, .035, .16 + caso(i, 5) * .2, [0xB98C58, 0x94693A, 0xC29A68][i % 3], { d: 0, r: .95, li: 1 }));
  for (const k of [-1, 1]) { const a = k > 0 ? 2.3 : -3, rm = k * 2.65, t = C.lun(rm).reduce((p, q) => p + q, 0), n = max(2, round(t / 1.5)); nastro(F, C, 0, L, a, a + .7, .06, .13, 0x7FB050, { d: 0, r: .95, li: 1 }, { ca: 0 }); for (let i = 0; i < n; i++) { const u = C.u((i + .25 + caso(seme + i, k + 2) * .5) * t / n, rm); posa(F, C, u, rm, F => (i + (k > 0)) % 2 ? F.sfe(0, .15, 0, .22, 0x9B948A, { d: 0 }, 1.2, .7, 1, 6, 4) : F.box(-.15, .1, -.06, .3, .32, .12, 0x5DA845, { d: 0, an: [4, 0, 0, 0, .1] })); } }
  fino(F, () => { const n = max(1, round(L / 2)); for (let i = 0; i < n; i++) posa(F, C, (i + .4) * L / n, .03, F => F.box(-.07, .12, -.07, .14, .22, .14, 0x6E9E3E, { d: 0, an: [4, 0, 0, 0, .1] })); });
}
// parapetto del ponte: come quello dritto, ma segue la curva
function parapettoP(F, C, k, c) { const r = a => k > 0 ? a : [-a[1], -a[0]]; nastro(F, C, 0, C.L, ...r([2.8, 3.1]), .05, .95, c, D0, { e: .05, ca: 0 }); const t = C.lun(k * 2.95).reduce((a, b) => a + b, 0), n = max(1, round(t / 2)); for (let i = 0; i < n; i++) posa(F, C, C.u((i + .5) * t / n, k * 2.95), k * 2.95, F => F.box(-.21, .1, -.25, .42, 1.2, .5, TE, D0)); }

// ---- la terra sotto una strada larga non sbuca mai: si abbassa solo nel disegno ----
const sotto = (s, x, z, h) => { const p = s._pz, d = p && dove(p, x + .5, z + .5, 3.55); if (!d) return h; const pd = s.pd, k = .7 / p.L, o = pd ? min(pd[1] + (pd[2] - pd[1]) * max(0, d[0] - k), pd[1] + (pd[2] - pd[1]) * min(1, d[0] + k)) : 0; return min(h, max(1, floor(s.h + o + .001))); };
export function scavo(C, x, z, h, P = archi(C)) { if (!P.P.size) return h; const L = P.D.get(floor(x / CASA) + ',' + floor(z / CASA)); if (!L) return h; h = scarpa(C, x, z, h, L); for (const p of L) if (!p.s.tu && acquaA(x, z) === undefined) h = sotto(p.s, x, z, h); return h; }
// l'angolo che la curva lascia libero non resta un gradino quadrato: scende verso il prato di fuori, un livello per bottoncino
function scarpa(C, x, z, h, L) {
  const a = floor(x / CASA), b = floor(z / CASA), p = L.find(p => p.s.a === a && p.s.b === b), copre = (x, z) => L.some(p => dove(p, x + .5, z + .5, 3.4)); if (!p || p.s.ponte || p.s.tu || h > p.s.h || copre(x, z)) return h; let m = h, su = 99;
  for (const [i, j] of LATI) for (let k = 1; k <= CASA; k++) { const X = x + i * k, Z = z + j * k, A = floor(X / CASA), D = floor(Z / CASA); if (A === a && D === b) { if (copre(X, Z)) break; continue; } if (!C.pila(A, D).length) { const g = H(X, Z); m = min(m, max(1, g + k)); su = min(su, g); } break; } return su < 99 && su > m ? min(su, p.s.h) : m;
}
// le altezze di un pezzo di terra da disegnare, già scavate sotto le curve. f = altezze vere
export function altezzeS(C, X, Z, f) { const P = archi(C), D = P.D; if (!D.size) return f; let si = 0; for (let a = floor((X - 3) / CASA); a <= floor((X + PEZ + 2) / CASA) && !si; a++) for (let b = floor((Z - 3) / CASA); b <= floor((Z + PEZ + 2) / CASA); b++) if (D.has(a + ',' + b)) { si = 1; break; } if (!si) return f; const N = PEZ + 6, x0 = X - 3, z0 = Z - 3, A = new Float64Array(N * N); for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) A[i * N + j] = scavo(C, x0 + i, z0 + j, f(x0 + i, z0 + j), P); return (x, z) => { const i = x - x0, j = z - z0; return i >= 0 && j >= 0 && i < N && j < N ? A[i * N + j] : f(x, z); }; }
// la strada copre questo quadretto? Nell'angolo lasciato libero dalla curva torna il prato
export function coperto(C, x, z) { const cu = archi(C); if (cu.P.size) { for (const p of cu.D.get(floor(x / CASA) + ',' + floor(z / CASA)) || []) if (!p.s.tu && dove(p, x + .5, z + .5, 3.5)) return true; const L = C.pila(floor(x / CASA), floor(z / CASA)); return L.some(s => !cu.P.has(C.kS(s)) || s.tu); } return !!C.strA(x, z); }

// ---- cosa c'è sotto i bordi ----
// lati da guardare: [corsia, lato]. Curva: i due fianchi. Dritta o incrocio: solo i lati senza strada accanto
function fianchi(s, m) { if (s._pz) { const C = corsiaDi(s); return [[C, -1, 1], [C, 1, 1]]; } const L = [], pd = s.pd, ve = dritto(s, 1, pd?.[0] === 1 ? pd : null), or = dritto(s, 0, pd?.[0] === 0 ? pd : null); if (!(m & 1)) L.push([or, -1, 0]); if (!(m & 4)) L.push([or, 1, 0]); if (!(m & 8)) L.push([ve, 1, 0]); if (!(m & 2)) L.push([ve, -1, 0]); return L; }
const NS = 6, liv = (C, x, z, P) => scavo(C, floor(x), floor(z), H(floor(x), floor(z)), P);
// posto libero per un pilastro: niente case, niente strade sotto
function libero(C, s, x, z) { const i = floor(x), j = floor(z); if (C.chi.has(k2(i, j)) && C.chiEd(i, j)) return 0; for (const q of C.pila(floor(x / CASA), floor(z / CASA))) if (q !== s && q.h < s.h && !(q._pz && !dove(q._pz, x, z, 3.5))) return 0; for (const p of archi(C).D.get(floor(x / CASA) + ',' + floor(z / CASA)) || []) if (p.s !== s && p.s.h < s.h - 1 && dove(p, x, z, 3.6)) return 0; return 1; }
function pilastri(C, s, K, r, n, da = .9) { const R = [], L = K.L; for (let i = 0; i < n; i++) { const u0 = (i + .5) * L / n; for (const d of [0, -.6, .6, -1.2, 1.2]) { const u = u0 + d; if (u < .4 || u > L - .4) continue; const g = K.at(u, r), x = g[0] + K.x0, z = g[1] + K.z0; if (!libero(C, s, x, z)) continue; const y = acquaA(floor(x), floor(z)) !== undefined || H(floor(x), floor(z)) < 1 ? -4 : liv(C, x, z) - s.h; if (K.h(u) / B - y > da) R.push([u, y]); break; } } return R; }
export function studia(C, s, m, p) {
  if (s.tu) return null; if (s.ponte) { if (!s._pz || p < 2) return null; const K = corsiaDi(s), P = []; if (p > 2) { for (const k of [-1, 1]) P.push(...pilastri(C, s, K, k * 3, 1, 2).map(q => [...q, k * 3])); } else P.push(...pilastri(C, s, K, 0, 1, 1.4).map(q => [...q, 0])); return P.length ? { p, P, f: 'p' + p + P.map(q => q.map(v => v.toFixed(1)).join('_')).join('/') } : null; }
  if (!s._pz && !s.pd && s.h <= 3) return null; // in piano, dritta: niente da reggere
  const O = [], F = [], AR = archi(C); for (const [K, k, cu] of fianchi(s, m)) {
    const b = [], fu = []; let D = 0; for (let i = 0; i <= NS; i++) { const u = min(K.L - .02, max(.02, i * K.L / NS)), g = (r) => { const q = K.at(u, k * r); return [q[0] + K.x0, q[1] + K.z0]; }, [xi, zi] = g(2.6), [xo, zo] = g(3.35), [xe, ze] = g(3), dx = abs(xe - K.x0 - 3), dz = abs(ze - K.z0 - 3), bordo = !cu || max(dx, dz) > 2.985 && max(dx, dz) < 3.015; let y = !cu && !s.pd ? s.h : liv(C, xi, zi, AR); if (!bordo) y = min(y, liv(C, xo, zo, AR)); y = max(-3, y); const o = K.h(u) / B; b.push(y - s.h); D = max(D, o - (y - s.h)); const [x3, z3] = g(4.4), e = C.chiEd(floor(xo), floor(zo)) ? 99 : min(H(floor(xo), floor(zo)), H(floor(x3), floor(z3))); fu.push(s.h + o - e); }
    const alto = fu.filter(d => d > 1.9).length, rail = s.t !== 'fer' && (s.h > 3 || s.pd) && (alto >= 4 || alto >= 2 && max(...fu) > 3.5) ? 1 : 0, tipo = D < .3 ? 0 : D <= 3.6 ? 1 : 2; if (!tipo && !rail) continue; const P = tipo === 2 ? pilastri(C, s, K, k * 2.35, K.L > 6.5 ? 2 : 1) : []; O.push({ K, k, b, rail, tipo, P }); F.push([K.p.A, k, tipo, rail, tipo ? b.join('_') : '', P.map(q => q[0].toFixed(1) + '_' + q[1]).join('/')].join(',')); }
  return O.length ? { O, f: F.join(';') } : null;
}
// la malla dei sostegni di una casella, pronta e riusata quando è uguale
export function sostegno(C, s, m, p) { const d = studia(C, s, m, p); if (!d) return null; const le = s.t === 'fer' ? 2 : s.t === 'ter' || s.t === 'ped' ? 1 : 0, q = '§' + d.f + '|' + (s.pd ? s.pd.join('_') : '') + firmaC(s._pz) + '|' + le; let M = C.mod.get(q); if (M) return M.p.length ? M : null; const F = new Forma(); if (d.P) ponte(F, corsiaDi(s), d); else for (const o of d.O) { if (le === 2 && o.tipo) nastro(F, o.K, 0, o.K.L, ...lat(o.k, 1.3, 3), -.2, .045, 0x9C9385, { d: 0, r: .95, li: 1 }, { ca: 1 }); if (o.tipo === 1) muro(F, o); else if (o.tipo === 2) viadotto(F, o); if (o.rail) guardia(F, o, le); } M = F.p.length ? F.dati() : { p: [] }; C.mod.set(q, M); return M.p.length ? M : null; }
function ponte(F, K, d) { const G = 0x8D949B; if (d.p > 2) { posa(F, K, K.L / 2, 0, F => F.box(-3.2, -1.55, -.4, 6.4, .5, .8, 0x9FA5AB, D0)); for (const [u, y, r] of d.P) { const g = K.at(u, r), t = K.h(u) - 1.1; F.cyl(g[0], y * B - .4, g[1], .2, .2, t - y * B + .4, G, 10, D0); } return; } for (const [u, y] of d.P) { const g = K.at(u, 0), t = K.h(u) - 1, b = y * B - .6; F.cyl(g[0], b, g[1], 1.1, 1, t - b, G, 14, D0); if (t - b > 2.4) posa(F, K, u, 0, F => F.box(-2, -1.6, -2, 4, .6, 4, 0x9FA5AB, D0)); } }
const lat = (k, a, b) => k > 0 ? [a, b] : [-b, -a];
// muro a secco: corsi da mezzo mattone, sassi sfalsati, teste chiuse
function muro(F, { K, k, b }) {
  const L = K.L, n = b.length - 1, fo = u => { const i = min(n - 1, floor(u / L * n + 1e-6)); return min(b[i], b[i + 1]) * B; }, top = u => K.h(u) - .01, salta = k > 0 ? 's' : 'd';
  for (let i = 0; i < n; i++) { const u0 = i * L / n, u1 = (i + 1) * L / n, y = min(b[i], b[i + 1]) * B - .1; if (max(top(u0), top(u1)) - y < .25) continue; nastro(F, K, u0, u1, ...lat(k, 1.6, 2.94), () => y, u => max(y + .02, K.h(u) - .1), MAL, { d: 0, r: .95, li: 1 }, { ca: 1, no: 't' }); }
  const r = k * 3, t = K.lun(r).reduce((p, q) => p + q, 0), y0 = min(...b) * B, y1 = max(top(0), top(L)); for (let R = 0, y = y0; y < y1 - .06; R++, y += B / 2) { const m = max(2, round(t / .95)), l = t / m, sf = R % 2 ? .5 : 0; for (let i = 0; i < m + (sf ? 1 : 0); i++) { const q = caso(i * 3 + R, R * 7 + 2), a = max(0, (i - sf + (i > 0 || sf ? (q - .5) * .22 : 0)) * l), q2 = caso(i * 3 + 3 + R, R * 7 + 2), e = min(t, (i + 1 - sf + (i + 1 - sf < m ? (q2 - .5) * .22 : 0)) * l); if (e - a < .12) continue; const ua = K.u(a, r) + .012, ub = K.u(e, r) - .012, um = (ua + ub) / 2; if (fo(um) > y + .1) continue; const Y = u => min(y + B / 2 - .025, top(u)); if (Y(ua) < y + .07 && Y(ub) < y + .07) continue; nastro(F, K, ua, ub, ...lat(k, 2.8, 3.03 + .09 * caso(i + R, 5) + (y1 - y > 1.9 ? .03 : 0)), () => y, u => max(y + .05, Y(u)), SAS[floor(caso(i * 5 + R, 9 + R) * 5.99)], { d: 0, r: .9, li: 1 }, { e: .045, no: salta }); } }
}
// mezzo viadotto: soletta sotto il bordo, mensola e pilastro
function viadotto(F, { K, k, P, b }) { const L = K.L, G = 0x8D949B, n = b.length - 1, su = b.map((y, i) => K.h(i * L / n) / B - y > .5); let i0 = su.indexOf(true), i1 = su.lastIndexOf(true); const a0 = max(0, i0 - .6) * L / n, a1 = min(n, i1 + .6) * L / n; nastro(F, K, a0, a1, ...lat(k, 0, 2.97), -.8, -.13, 0xB9BEC4, D0, { ca: 1, giu: 1, no: 't' }); nastro(F, K, a0, a1, ...lat(k, 2.86, 3.05), -.34, -.02, 0xCDD1D4, D0, { ca: 0, giu: 1 }); for (const [u, y] of P) { const g = K.at(u, k * 2.35), t = K.h(u) - 1.3, b = y * B - .5; posa(F, K, u, 0, F => F.box(k > 0 ? -2.95 : .2, -1.3, -.36, 2.75, .52, .72, 0x9FA5AB, D0)); F.cyl(g[0], b, g[1], .5, .42, t - b, G, 12, D0); posa(F, K, u, k * 2.35, F => F.box(-.62, -1.5, -.5, 1.24, .22, 1, 0x9FA5AB, D0), 0); const gy = y * B - K.h(u); posa(F, K, u, k * 2.35, F => F.box(-.7, gy - .3, -.7, 1.4, .5, 1.4, 0xA9AFB5, D0), 0); } }
// paracarri: pilastrini di granito con due tubi; di legno sullo sterrato e nella zona pedonale
function guardia(F, { K, k }, le) { const r = k * 2.82, t = K.lun(r).reduce((p, q) => p + q, 0), n = max(1, round(t / 2)), y = .18; for (let i = 0; i < n; i++) posa(F, K, K.u((i + .5) * t / n, r), r, F => { if (le) { F.box(-.1, .05, -.1, .2, .95, .2, LE, D0); return; } F.box(-.15, .1, -.17, .3, .86, .34, 0xC9C3B6, { d: 0, r: .8 }); F.box(-.11, .95, -.13, .22, .07, .26, 0xDAD5C9, V); }); const [a, b] = lat(k, 2.79, 2.86); for (const h of [.34, .62]) nastro(F, K, 0, K.L, a, b, y + h - .04, y + h + .05, le ? 0xA9713F : 0x8B939B, { d: 0, r: le ? .8 : .35, li: 1 }, { ca: 0, giu: 1 }); }

// ---- cosa va rifatto quando cambiano la terra o le curve ----
// la terra accanto a una strada è cambiata: muri e pilastri si rifanno
export function terraMossa(C, L) { if (!C.str.size) return; const S = new Set(); for (const c of L) S.add(floor(c[0] / CASA) * 1e5 + floor(c[1] / CASA)); for (const q of S) { const a = round(q / 1e5), b = q - a * 1e5; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (C.pila(a + i, b + j).length) C.sp.add(floor((a + i) * CASA / PEZ) + ',' + floor((b + j) * CASA / PEZ)); } }
// il prato sotto e accanto alle curve: si rifà solo dove una curva è nata, sparita o cambiata
export function terraCurve(C) { const N = new Map(), V = C._pT || new Map(), T = C.terra; for (const p of archi(C).P.values()) { const k = firmaC(p) + p.s.h + (p.s.pd ? p.s.pd.join() : ''), x = [], z = []; for (const t of [0, .5, 1]) for (const r of [-3.5, 3.5]) { const g = punto(p, t, r); x.push(g[0]); z.push(g[1]); } N.set(p.s.a + ',' + p.s.b + ',' + k, [floor(min(...x)), floor(min(...z)), ceil(max(...x) - min(...x)) + 1, ceil(max(...z) - min(...z)) + 1, p.s]); } const tocca = q => { for (const k of T.tocca(q[0], q[1], q[2], q[3])) C.terraSp(k); }; for (const [k, q] of N) if (V.get(k)?.[4] !== q[4]) tocca(q); for (const [k, q] of V) if (!N.has(k)) tocca(q); C._pT = N; }

// ---- anteprima (zig-zag, borghi): le stesse curve prima che la strada ci sia ----
// dà una funzione (casella) → { M: disegno curvo già in quota, oppure pd: pendenza giusta accanto alle curve }
function finta(C, L, t) { const F = Object.create(C); F.str = new Map(C.str); F._cu = null; F._cuv = ''; F._cug = null; F.terra0 = 1; F.ver = 'a'; for (const s of L) F.str.set(s.a + ',' + s.b, { a: s.a, b: s.b, t, h: s.h, y: s.h * B, tu: s.tu, ponte: s.ponte, dep: s.dep }); return F; }
// il progetto di una strada non lascia erba sopra le curve: c = la terra del progetto
export function affina(C, L, c) { if (!C || !L.length) return; const F = finta(C, L, L[0].t || 'asf'), Q = new Set(); for (const s of L) { const q = F.str.get(s.a + ',' + s.b); q.pd = pendenza(F, q); if (q._pz && !q.tu) Q.add(q); } for (const q of Q) { const X = [], Z = []; for (const k of [0, .5, 1]) for (const r of [-3.6, 3.6]) { const g = punto(q._pz, k, r); X.push(g[0]); Z.push(g[1]); } for (let x = floor(min(...X)); x <= max(...X); x++) for (let z = floor(min(...Z)); z <= max(...Z); z++) { const i = c.i(x, z); if (i < 0 || c.t[i]) continue; const h = sotto(q, x, z, c.n[i]); if (h < c.n[i]) c.n[i] = h; } } }
export function anteprima(C, L, t) {
  const F = finta(C, L, t);
  return (s, bo) => { const q = F.str.get(s.a + ',' + s.b); if (!q || F.maschera(q) !== s.m) return {}; q.pd = pendenza(F, q); if (!q._pz) return { pd: q.pd, si: 1 }; const f = new Forma(), K = corsiaDi(q); curva(q, bo)(f, t, s.m, t === 'ter' ? 0 : 3, s.ponte ? {} : null, []); if (s.ponte) { if ((s.a + s.b) % 2 === 0) ponte(f, K, { p: 2, P: [[K.L / 2, -max(4, s.dep || 4)]] }); } else if (q.pd) nastro(f, K, 0, K.L, -2.9, 2.9, -2.7, -.1, MAL, { d: 0, r: .95, li: 1 }); return { M: f.dati() }; };
}

// ---- la mappa piccola ----
// g = tela, x0 z0 = angolo della mappa, s = punti per bottoncino
export function inMappa(g, q, x0, z0, s) {
  const p = q._pz, C = new Corsia(p, x0, z0, null), U = C.taglia(0, C.L), via = (r, l, c, tr) => { g.strokeStyle = c; g.lineWidth = Math.max(1, l * s); g.setLineDash(tr || []); g.beginPath(); U.forEach((u, i) => { const e = C.at(u, r); g[i ? 'lineTo' : 'moveTo'](e[0] * s, e[1] * s); }); g.stroke(); }; g.save(); g.lineCap = 'butt'; g.lineJoin = 'round';
  if (q.t === 'fer') ferMappa(g, via, s); else if (q.t === 'ped') { via(0, 6, '#d9ccb0'); via(0, 4.6, '#e6dcc6'); } else if (q.t === 'ter') { via(0, 6, '#b98b57'); via(0, 4, '#c69a66'); } else { via(0, 6, '#d3cfc4'); via(0, 4, '#565c66'); if (q.t === 'cic') { via(-1.6, .8, '#c7564a'); via(1.6, .8, '#c7564a'); } const n = Math.max(1, round(C.L / 3)), k = C.L / n; g.lineDashOffset = -k * .25 * s; via(0, .34, '#f4ead0', [k * .5 * s, k * .5 * s]); } g.restore();
}
