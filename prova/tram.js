// Tram: gira sulle vie con i binari, divide la corsia con le auto, si ferma, fa salire e scendere persone vere.
// In fondo alla linea cambia binario, aspetta, e riparte nell'altro senso.
import { Forma } from './motore.js'; import { quota } from './salite.js';
const PI = Math.PI, { min, max, abs, hypot, sin, cos, atan2, random, floor } = Math, LATI = [[0, -1], [1, 0], [0, 1], [-1, 0]], CASA = 6, mod = (a, n) => ((a % n) + n) % n, cas = a => a[floor(random() * a.length)], ang = (a, b) => { let d = (a - b) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return d; };
const X1 = 0xffffff, W = 0xF3EFE6, NE = 0x252A31, VT = 0x9FD8EE, GC = 0xB4BBC2, FE = 0xAEB6BE, S = 2.2, LUN = S * 3;            // S = lunghezza di una carrozza
export const è = s => s?.t === 'tra';
// la corsia dentro la casella, come la fanno le auto
const corsia = (di, du, k, r = 1) => { const [ax, az] = LATI[di], [bx, bz] = LATI[du], A = [-ax * 3 - az * r, -az * 3 + ax * r], E = [bx * 3 - bz * r, bz * 3 + bx * r]; if (di === du) return [A[0] + (E[0] - A[0]) * k, A[1] + (E[1] - A[1]) * k]; const P = [-az * r - bz * r, ax * r + bx * r], n = 1 - k; return [A[0] * n * n + P[0] * 2 * n * k + E[0] * k * k, A[1] * n * n + P[1] * 2 * n * k + E[1] * k * k]; };
const liscio = k => { k = max(0, min(1, k)); return k * k * (3 - 2 * k); };
// scambio prima del capolinea: dalla corsia di destra a quella di sinistra in meno di 4 bottoncini
const SC = 3.7, lato = d => 1 - 2 * liscio(d / SC);

// ---- che binari ha questa casella: 4 bit di vicini con i binari, 16 fermata, 32.. scambio verso una direzione ----
export function tipoTram(C, s, m) {
  let t = 0; for (let d = 0; d < 4; d++) if (m & 1 << d && è(C.vicL(s, ...LATI[d]))) t |= 1 << d; let f = 0, x = 0; const dr = t === 5 || t === 10;
  if (dr) for (const d of t === 5 ? [0, 2] : [1, 3]) { const q = C.vicL(s, ...LATI[d]); if (fine(C, q)) x = d + 1; }
  if (fermataT(C, s, m, t, x)) f = 16; return t | f | x << 5 | 1024;
}
const vicini = (C, s) => LATI.filter(([x, z]) => è(C.vicL(s, x, z))).length, fine = (C, s) => vicini(C, s) === 1;
const fermataT = (C, s, m, t, x) => (t === 5 || t === 10) && m === t && !x && !s.pd && mod(s.a + s.b, 5) === 0 && LATI.every(([x, z]) => { const q = C.vicL(s, x, z), k = q && C.maschera(q); return !q || k === 5 || k === 10; });
// ---- disegno dei binari dentro l'asfalto ----
export function binariTram(F, m, se) {
  if (!(se & 1024)) se = m; const t = se & 15, D = { d: 0, r: .25 }, B0 = { d: 0, r: .9 }, n = [0, 1, 2, 3].filter(d => t & 1 << d), pz = (x, z, a, l) => { for (const s of [-.42, .42]) { const X = 3 + x + cos(a) * s, Z = 3 + z - sin(a) * s; F.box(X - .09, .095, Z - l / 2, .18, .03, l, 0x33373D, { ...B0, q: [0, a, 0] }); F.box(X - .04, .1, Z - l / 2, .08, .05, l, FE, { ...D, q: [0, a, 0] }); } }, linea = (f, N) => { let p = f(0); for (let i = 1; i <= N; i++) { const q = f(i / N), dx = q[0] - p[0], dz = q[1] - p[1], l = hypot(dx, dz); pz((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, atan2(dx, dz), l + .05); p = q; } };
  const X = (se >> 5 & 7) - 1; if (!n.length) { linea(k => corsia(m & 10 && !(m & 5) ? 1 : 0, m & 10 && !(m & 5) ? 1 : 0, k), 1); linea(k => corsia(m & 10 && !(m & 5) ? 3 : 2, m & 10 && !(m & 5) ? 3 : 2, k), 1); }
  else if (n.length === 1) { const d = n[0], e = (d + 2) % 4; linea(k => corsia(e, e, k * .93), 1); linea(k => corsia(d, d, 1 - k * .93), 1); }
  else for (const a of n) for (const b of n) if (a !== b) { const e = (a + 2) % 4; linea(k => corsia(e, b, k), e === b ? 1 : 7); }
  if (X >= 0) { const [ax, az] = LATI[X]; linea(k => { const d = k * SC, r = lato(d); return [ax * (d - 3) - az * r, az * (d - 3) + ax * r]; }, 8); }
  if (se & 16) for (const d of t === 5 ? [0, 2] : [1, 3]) { const [ax, az] = LATI[d], P = (r, k) => [3 + ax * (k * 6 - 3) - az * r, 3 + az * (k * 6 - 3) + ax * r], [x, z] = P(2.1, .74), q = [0, ax ? PI / 2 : 0, 0]; for (let i = 0; i < 6; i++) { const [u, v] = P(2.06, .14 + i * .14); F.box(u - .05, .2, v - .28, .1, .04, .56, 0xF6BE1E, { ...B0, q }); } F.cyl(x, .2, z, .06, .06, 2.3, NE, 7, B0); F.cyl(x, .2, z, .16, .14, .14, NE, 9, B0); F.box(x - .05, 2.1, z - .05, .1, .1, .1, NE, B0); const c = { d: 0, q: [PI / 2, 0, ax ? PI / 2 : 0] }; F.sfe(x, 2.72, z, .36, 0x0E8C86, { d: 0 }, ax ? .28 : 1, 1, ax ? 1 : .28, 14, 9); void c; for (const s of [-1, 1]) { const o = .1 * s; ax ? (F.box(x + o - .02, 2.84, z - .17, .04, .08, .34, W, B0), F.box(x + o - .02, 2.52, z - .04, .04, .36, .08, W, B0)) : (F.box(x - .17, 2.84, z + o - .02, .34, .08, .04, W, B0), F.box(x - .04, 2.52, z + o - .02, .08, .36, .04, W, B0)); } }
}

// ---- carrozza: 0 testa, 1 centro, 2 porte destre chiuse, 3 porte sinistre chiuse, 4 fari bianchi, 5 fari rossi ----
const p = (n, s = 0, o) => ({ s, an: [20 + n, 0, 0, 0, 0], ...o }), bit = (...a) => a.reduce((t, n) => t + 2 ** n, 0);
function carrozza() {
  const F = new Forma(); F.slot = 1; const h = S / 2;
  for (const n of [0, 1]) {
    const b = (s, o) => p(n, s, o), z1 = n ? h - .12 : h + .5; F.box(-.84, .16, -h + .1, 1.68, .34, z1 + h - .1, NE, b()); F.box(-.95, .42, -h + .1, 1.9, .84, z1 + h - .1, W, b()); F.box(-.97, .62, -h + .09, 1.94, .3, z1 + h - .08, X1, b(1)); F.box(-.88, 1.24, -h + .12, 1.76, .96, z1 + h - .14, VT, b(0, { r: .05, g: .8 }));
    for (const x of [-.94, .84]) for (const z of [-h + .1, n ? h - .24 : h + .34]) F.box(x, 1.22, z, .1, 1, .14, W, b()); F.box(-.95, 2.16, -h + .1, 1.9, .2, z1 + h - .1, W, b()); F.box(-.72, 2.36, -h + .3, 1.44, .14, z1 + h - .6, X1, b(1));
    for (const x of [-.62, .62]) F.box(x - .12, .02, -.42, .24, .34, .84, 0x3A4048, b());
    for (const x of [-.975, .875]) F.box(x, .44, -.62, .1, 1.74, 1.24, 0xFFE9B8, b(0, { g: .9 })); // dentro è chiaro: si vede quando le porte sono aperte
    F.cyl(0, .3, -h, .74, .74, 1.96, 0x2C3138, 16, b()); if (n) F.cyl(0, .3, h, .74, .74, 1.96, 0x2C3138, 16, b());
    if (!n) { F.box(-.86, .42, h + .46, 1.72, .84, .28, W, b()); F.box(-.88, .62, h + .47, 1.76, .3, .3, X1, b(1)); F.box(-.78, 1.24, h + .42, 1.56, .9, .2, VT, b(0, { r: .05, g: .8, q: [-.14, 0, 0] })); F.box(-.8, 2.06, h + .3, 1.6, .28, .3, X1, b(1)); F.box(-.5, 1.94, h + .52, 1, .24, .06, NE, b()); F.box(-.17, 2.08, h + .57, .34, .06, .03, 0xFFC860, b(0, { g: 3 })); F.box(-.03, 1.97, h + .57, .06, .12, .03, 0xFFC860, b(0, { g: 3 })); F.box(-.6, .2, h + .5, 1.2, .2, .26, NE, b()); for (const s of [-1, 1]) F.bott(s * .4, 2.5, .1, X1, b(1)); }
    else { F.box(-.5, 2.5, -.6, 1, .18, 1.2, GC, b()); for (const s of [-1, 1]) F.box(s * .3 - .03, 2.66, -.5, .06, .06, 1, NE, b()); F.box(-.6, 2.72, -.06, 1.2, .07, .12, NE, b()); for (const s of [-1, 1]) F.bott(s * .6, 2.36, .7, X1, b(1)); }
  }
  for (const [n, x] of [[2, -1], [3, 1]]) { const b = (s, o) => p(n, s, o); for (const z of [-.6, .02]) { F.box(x * .96 - .045, .42, z, .09, 1.76, .58, W, b()); F.box(x * .965 - .05, .62, z, .1, .3, .58, X1, b(1)); F.box(x * .97 - .05, 1.06, z + .09, .1, .98, .4, VT, b(0, { r: .05, g: .8 })); } }
  for (const s of [-1, 1]) { F.box(s * .6 - .17, .98, h + .72, .34, .16, .08, 0xFFF6DD, p(4, 0, { g: 3.4 })); F.box(s * .6 - .17, .98, h + .72, .34, .16, .08, 0xE02418, p(5, 0, { g: 2.8 })); } return F.geo();
}
const COLT = [0x1FA39B, 0xE8604C, 0xF2B632, 0x4B7BD1];

export class Tram {
  constructor(MZ, sc, Serie) { this.MZ = MZ; this.sc = sc; this.Serie = Serie; this.T = []; this.q = null; this.id = 1; }
  // quando la città cambia: una linea = tutte le vie con i binari collegate
  sincronizza() {
    const C = this.MZ.C, V = this.MZ.V, vis = new Set(), L = []; for (const s of C.str.values()) { const k = C.kS(s); if (!è(s) || vis.has(k)) continue; const g = [], q = [s]; vis.add(k); while (q.length) { const c = q.pop(); g.push(c); for (const d of LATI) { const v = C.vicL(c, ...d), n = v && C.kS(v); if (è(v) && !vis.has(n)) { vis.add(n); q.push(v); } } } if (g.length >= 6) L.push({ g, k: g.map(s => C.kS(s) + s.h).sort().join('|') }); }
    this.linee = L; this.ferm = new Map(); for (const q of this.MZ.tg.bus) { const s = this.MZ.G.L[q.i]; if (è(s)) this.ferm.set(C.kS(s), q.o); }
    for (const t of [...this.T]) { const l = L.find(l => l.k === t.linea) || (t.fase === 'va' || t.fase === 'fermata') && L.find(l => t.c.every(c => l.g.some(s => C.kS(s) === C.kS(c)))); if (!l || [t.m, ...t.c].some(c => !è(C.str.get(C.kS(c))))) this.leva(t); else { t.linea = l.k; t.m.ris = null; t.m.prK = null; if (!V.M.includes(t.m)) V.M.push(t.m, ...t.c); } }
  }
  leva(t) { const MZ = this.MZ, M = MZ.V.M; for (const s of MZ.S) if (s.m === t.m) { s.fatto?.(s, 1); s.morto = 1; } MZ.S = MZ.S.filter(s => !s.morto); for (const a of t.gente) MZ.scende(a, t.m.x, t.m.z, 1, t.m.yy); for (const c of [t.m, ...t.c, ...(t.fan || [])]) { const i = M.indexOf(c); if (i >= 0) M.splice(i, 1); } this.T.splice(this.T.indexOf(t), 1); }
  nasce(l) {
    const C = this.MZ.C, V = this.MZ.V, D = l.g.filter(s => { const t = tipoTram(C, s, C.maschera(s)); return ((t & 15) === 5 || (t & 15) === 10) && !(t >> 5 & 7) && !s.tu; }); for (let g = 0; g < 12 && D.length; g++) {
      const s = cas(D), v = C.maschera(s) & 1 && è(C.vicL(s, 0, -1)), d = v ? cas([0, 2]) : cas([1, 3]), q = C.vicL(s, -LATI[d][0], -LATI[d][1]), r = q && C.vicL(q, -LATI[d][0], -LATI[d][1]); if (!è(q) || !è(r) || !è(C.vicL(s, ...LATI[d]))) continue; const x = s.a * 6 + 3, z = s.b * 6 + 3; if (V.M.some(o => hypot(o.x - x, o.z - z) < 13)) continue;
      const P = corsia(d, d, .5), id = this.id++, m = { mez: 1, t: 'mez', k: 'tram', id: 'tram' + id, a: s.a, b: s.b, l: s.l, di: d, do: d, s: .5, v: 0, vm: 0, L: S + .9, f: 0, fe: 0, x: x + P[0], z: z + P[1], y: s.y, yy: s.y, ry: atan2(...LATI[d]), lat: 0 }; m.n = m; const t = { m, id, c: [], linea: l.k, h: [], g: 0, fase: 'va', t: 0, gente: [], po: [0, 0], col: COLT[(id - 1) % 4], ult: '', giro: 0 }; t.ca = [t.col, t.col, t.col, t.col];
      for (let i = 0; i < 2; i++) { const c = { ...m, k: 'vag', man: 1, L: S + i * .7 }; c.n = c; t.c.push(c); } for (let i = 60; i >= 0; i--) { const e = i * .15, k = .5 - e / 6, w = k >= 0 ? s : k >= -1 ? q : r, kk = mod(k, 1); t.h.unshift({ x: m.x - LATI[d][0] * e, z: m.z - LATI[d][1] * e, y: C.suolo(m.x - LATI[d][0] * e, m.z - LATI[d][1] * e, w.y), D: -e, a: w.a, b: w.b, l: w.l, s: kk, di: d, do: d }); } t.D = 0; this.posa(t);
      for (const a of V.P) { if (t.gente.length > 4) break; if (a.dentro && a.tipo === 'casa' && !a.segue && this.MZ.ora > a.sv && this.MZ.ora < a.no && random() < .25 && !V.P.some(b => b.segue === a)) this.entra(t, a); } V.M.push(m, ...t.c); this.T.push(t); return t;
    } return null;
  }
  entra(t, a) { const m = t.m; this.MZ.sale(a, m); a.fare = 'è sul tram'; a.frase = cas(['Il tram è comodo e non fa rumore.', 'Guardo la città dal finestrino.', 'Due fermate e ci sono.', 'Mi piace quando suona la campanella.']); t.gente.push(a); }
  // dove sta il tram a una certa distanza dal muso
  a(t, d) { const h = t.h, D = t.D - d; let i = 0; while (i < h.length - 1 && h[i].D > D) i++; const A = h[max(0, i - 1)], B = h[i], l = A.D - B.D, k = l > 1e-6 ? (D - B.D) / l : 0; return { x: B.x + (A.x - B.x) * k, z: B.z + (A.z - B.z) * k, y: B.y + (A.y - B.y) * k, r: B }; }
  segna(t, x, z, y) { const m = t.m, u = t.h[0], l = u ? hypot(x - u.x, z - u.z) : 1; if (l < .1 && u) return; t.D += l; t.h.unshift({ x, z, y, D: t.D, a: m.a, b: m.b, l: m.l, s: m.s, di: m.di, do: m.do, pa: m.pa, ppi: m.ppi }); while (t.h.length > 20 && t.h[t.h.length - 2].D < t.D - LUN - 6) t.h.pop(); }
  // le carrozze seguono il muso; agli occhi delle auto sono veicoli veri
  posa(t) { const m = t.m, e = hypot(m.x - t.h[0].x, m.z - t.h[0].z), q = [{ x: m.x, z: m.z, y: t.y0 ?? t.h[0].y }]; for (let i = 1; i < 4; i++) q.push(this.a(t, i * S - e)); t.q = q; t.p = []; for (let i = 0; i < 3; i++) { const A = q[i], B = q[i + 1], l = hypot(A.x - B.x, A.z - B.z) || 1; t.p.push({ x: (A.x + B.x) / 2, z: (A.z + B.z) / 2, y: (A.y + B.y) / 2 - .1, yy: (A.y + B.y) / 2, ry: atan2(A.x - B.x, A.z - B.z), rx: -atan2(A.y - B.y, l), g: 1 }); } for (let i = 0; i < 2; i++) { const c = t.c[i], w = t.p[i + 1], r = (q[i + 2].r || t.h[0]); Object.assign(c, { x: w.x, z: w.z, y: w.y, yy: w.yy, ry: t.gira && t.gira(w) ? w.ry + PI : w.ry, v: m.v, a: r.a, b: r.b, l: r.l, s: r.s, di: r.di, do: r.do, pa: r.pa, ppi: r.ppi, ris: null, fe: m.fe }); } }
  campana(t) { const MZ = this.MZ, c = MZ.sento(t.m.x, t.m.z, 75), s = MZ.snd; if (c) { s.suona(s.fx, 'k', 88, c + .02, .07, 1); s.suona(s.fx, 'k', 88, c + .2, .06, 1); } }
  // porte aperte: scende chi è arrivato, sale chi aspetta qui vicino
  scambia(t, rov) {
    const MZ = this.MZ, V = MZ.V, m = t.m, D = t.p.map(w => rov ? { ...w, ry: w.ry + PI, rx: -w.rx, yy: w.yy } : { ...w }), o = this.ferm.get(MZ.C.kS(m)), chi = o?.id ?? 't' + MZ.C.kS(m); t.gente = t.gente.filter(a => V.P.includes(a) && a.dentro && a.tipo === 'bus'); let k = 0;
    for (const a of t.gente.filter(a => a.salito !== chi || V.t - a.busT > 90).slice(0, 1 + floor(random() * 3))) { t.gente.splice(t.gente.indexOf(a), 1); const w = D[k % 3], [ex, ez] = MZ.punto(w, -.5, 0), [ux, uz] = MZ.punto(w, -1.5, 0), [fx, fz] = MZ.punto(w, -1.62 - random() * .3, (random() - .5) * 2.4), s = MZ.sosia(a, m, [[ex, ez, w.y + .46], [ux, uz, w.yy + .1], [fx, fz, w.yy + .1]], 0, s => { if (s.p) { MZ.scende(s.p, s.x, s.z, 0, s.y); s.p.fare = s.p.fare.replace('autobus', 'tram'); } }); s.att = .8 + k++ * .6; s.nas = 1; }
    const vic = V.P.filter(a => { if (!MZ.libera(a, w0) || t.gente.includes(a)) return 0; if (o && a.meta?.o === o && !a.rotta) return 1; return D.some(w => { const [l, v] = MZ.laterale(w, a.x, a.z); return l < -.95 && l > -2.5 && abs(v) < 2.6; }) && random() < (rov ? .8 : .6); }, 0).sort((a, b) => (o && b.meta?.o === o) - (o && a.meta?.o === o)).slice(0, max(0, min(3, 8 - t.gente.length))); let j = 0;
    for (const a of vic) { const w = D.reduce((b, w) => hypot(w.x - a.x, w.z - a.z) < hypot(b.x - a.x, b.z - a.z) ? w : b), [q, r] = MZ.punto(w, -1.5, .1), [e, g] = MZ.punto(w, -.4, .1), pt = [[a.x, a.z, a.y]]; if (!a.rotta && a.meta?.via?.length) for (const v of a.meta.via) pt.push([v[0], v[1]]); pt.push([q, r, w.yy + .1], [e, g, w.y + .46]); const pos = a.posa; MZ.sale(a, m); a.fare = 'è sul tram'; a.salito = chi; const s = MZ.sosia(a, m, pt, 0, (s, rotto) => { if (!s.p) return; if (rotto || !this.T.includes(t) || t.gente.length > 8) MZ.scende(s.p, s.x, s.z, 1, s.y); else { s.p.fare = 'è sul tram'; t.gente.push(s.p); } }); s.att = .4 + j++ * .5; if (pos) s.y = a.y + .6; }
    var w0 = D[1];
  }
  // il binario accanto è libero fino al capolinea?
  libero(t, s, d) { const V = this.MZ.V, C = this.MZ.C, [ax, az] = LATI[d], x0 = s.a * 6 + 3 - ax * 3, z0 = s.b * 6 + 3 - az * 3, ry = atan2(ax, az); for (const o of V.M) { if (o === t.m || t.c.includes(o) || t.fan?.includes(o) || C.altro(o, t.m)) continue; const k = (o.x - x0) * ax + (o.z - z0) * az, l = (o.z - z0) * ax - (o.x - x0) * az; if (k > -2 && k < 12.3 + o.L / 2 && abs(l) < 2.4 && (l < .2 || cos(o.ry - ry) < .6)) return 0; } return 1; }
  passo(dt) {
    const MZ = this.MZ, C = MZ.C, V = MZ.V; if (!this.linee?.length && !this.T.length) { if (this.q?.A.q.count) { this.q.via(); this.q.fine(); } return; }
    if ((this.vo = (this.vo || 0) - dt) < 0) { this.vo = .8; for (const l of this.linee) { const n = this.T.filter(t => t.linea === l.k).length; if (n < min(3, 1 + floor(l.g.length / 28)) && this.T.length < 4) { if (this.nasce(l)) break; } } }
    const q = this.q ||= new this.Serie(this.sc, carrozza(), 12); q.via();
    for (const t of this.T) {
      const m = t.m; t.g = min(1, t.g + dt * 2); t.t += dt; const s = C.str.get(C.kS(m)); if (!s) { t.male = 1; continue; }
      if (t.fase === 'va' || t.fase === 'fermata') this.guida(t, s, dt); else this.manovra(t, dt);
      if (t.fan) { const si = t.fase !== 'va'; for (const f of t.fan) { const i = V.M.indexOf(f); if (si) { if (i < 0) V.M.push(f); } else if (i >= 0) V.M.splice(i, 1); } if (!si) t.fan = null; }
      for (const a of t.gente) { a.att = 999; a.x = t.p[1].x; a.z = t.p[1].z; a.y = m.yy; a.ry = m.ry; }
      for (let i = 0; i < 2; i++) { const v = t.fase === 'fermata' && !i && t.t > .2 && t.t < t.dur - .5 || t.fase === 'capolinea' && i && t.t > .3 && t.t < 7.2 ? 1 : 0; t.po[i] = v; }
      const bo = m.v > .1 ? sin(MZ.t * 9 + t.id) * .008 : 0; t.p.forEach((w, i) => { const cu = i === 2, dx = cu ? t.po[1] : t.po[0], sx = cu ? t.po[0] : t.po[1]; q.metti(t.ca, w.x, w.y + bo, w.z, cu ? w.ry + PI : w.ry, .01 + .99 * t.g, 0, 0, cu ? -w.rx : w.rx, 0, 0, bit(i === 1 ? 1 : 0) + (dx ? 0 : 4) + (sx ? 0 : 8) + (i === 0 ? 16 : i === 2 ? 32 : 0)); });
    } for (const t of [...this.T]) if (t.male) this.leva(t); q.fine();
  }
  // sulla strada: le auto e i pedoni li guarda già il traffico; qui si sceglie dove girare e dove fermarsi
  guida(t, s, dt) {
    const m = t.m, V = this.MZ.V, C = this.MZ.C, n = C.vicL(s, ...LATI[m.do]); t.y0 = C.suolo0(m.x, m.z, s.y + quota(s, m.x, m.z)) ; this.segna(t, m.x, m.z, t.y0); this.posa(t); let v = 3.6; t.male = m.fe > 70 ? 1 : t.male;
    if (t.fase === 'fermata') { m.vm = 0; m.sos = 1; if (t.t > t.dur && !this.MZ.S.some(q => q.m === m) || t.t > 20) { t.fase = 'va'; t.t = 0; m.sos = 0; this.campana(t); } return; }
    if (è(n)) { const nk = C.kS(n); if (m.prK !== nk) { m.prK = nk; const e = [0, 1, 2, 3].filter(d => d !== (m.do + 2) % 4 && è(C.vicL(n, ...LATI[d]))), lu = e.filter(d => !fine(C, C.vicL(n, ...LATI[d]))); if (lu.length && lu.length < e.length) e.splice(0, 9, ...lu); m.prT = e.includes(m.do) && random() < .6 ? m.do : e.length ? cas(e) : V0(C, n, m.do); } if (m.prT !== undefined) m.pro = m.prT; }
    const dr = m.di === m.do; // la prossima casella è il capolinea: si cambia binario qui
    if (è(n) && fine(C, n) && dr) { const d = m.do; if (m.s > .01) { t.fase = 'attesa'; t.t = 0; t.d = d; t.s1 = s; t.s0 = n; m.man = 1; t.u = m.s * 6; const [ax, az] = LATI[d], ry = atan2(ax, az), F = (k, r, g, q, di) => { const o = { ...m, k: 'vag', L: .2, man: 1, v: 0, s: .05, a: q.a, b: q.b, l: q.l, di, do: di, x: s.a * 6 + 3 + ax * (k - 3) - az * r, z: s.b * 6 + 3 + az * (k - 3) + ax * r, ry: ry + g, ris: null, pa: null }; o.n = o; return o; }; t.fan = [F(-.6, 1, 0, s, d)]; const us = V.uscite(n, -1).filter(e => e !== (d + 2) % 4); t.U = us.length === 1 && us[0] === d ? 11.1 : 9.75;
      for (const e of us) { const g = (e + 2) % 4, [ex, ez] = LATI[g], o = F(0, 1, 0, n, g); o.x = n.a * 6 + 3 - ex * 3.1 - ez; o.z = n.b * 6 + 3 - ez * 3.1 + ex; o.ry = atan2(ex, ez); t.fan.push(o); } m.v = min(m.v, 2); return; } v = 1.6; }
    else if (!è(n)) { // linea corta o curva in fondo: ci si ferma e si torna indietro
      const d = (.72 - m.s) * 6; v = d < .1 ? 0 : min(v, .3 + d * 1.2); if (m.v < .1 && d < .3) { t.fase = 'capolinea'; t.t = 0; t.d = m.do; t.cur = 1; m.man = 1; m.v = 0; this.scambia(t, 1); return; } }
    const k = C.kS(s), T = tipoTram(C, s, C.maschera(s)); if (dr && t.ult !== k && ((T & 16) || this.ferm.has(k) && !(T >> 5 & 7))) { const d = (.62 - m.s) * 6; if (d > -1) { v = d < .07 ? 0 : min(v, .25 + d * 1.4); if (m.v < .07 && d < .3) { t.fase = 'fermata'; t.t = 0; t.dur = 3.8; t.ult = k; this.scambia(t, 0); } } }
    if (t.ult !== k && t.ult && !(T & 16) && !this.ferm.has(k)) t.ult = ''; m.vm = v;
  }
  // al capolinea si guida a mano: scambio, sosta, ripartenza
  manovra(t, dt) {
    const m = t.m, C = this.MZ.C, d = t.d, [ax, az] = LATI[d], S1 = t.s1, S0 = t.s0; m.fe = 0; m.sos = 1;
    if (t.fase === 'attesa') { m.v = max(0, m.v - dt * 5); this.avanti(t, m.v * dt); if (t.t > .3 && this.libero(t, S1, d) || t.t > 45) { t.fase = 'scambio'; t.t = 0; this.campana(t); } return; }
    if (t.fase === 'scambio') { const r = t.U - t.u; m.v += max(-6 * dt, min(1.6 * dt, min(2.4, .12 + r * .9) - m.v)); this.avanti(t, m.v * dt); if (r < .03) { t.fase = 'capolinea'; t.t = 0; t.cur = 0; m.v = 0; this.scambia(t, 1); } return; }
    // sosta finita: il fondo diventa il muso
    this.posa(t); if (t.t < 7.8 || this.MZ.S.some(q => q.m === m) && t.t < 22) return; const q = t.q[3], r = q.r, D0 = t.D, e0 = D0 - LUN, h = t.h.filter(h => h.D > e0).map(h => ({ ...h, D: D0 + e0 - h.D, di: (h.do + 2) % 4, do: (h.di + 2) % 4, s: 1 - h.s, pa: undefined })).reverse(); h.unshift({ ...h[0], x: q.x, z: q.z, y: q.y, D: D0 }); t.h = h; t.D = D0; t.gira = null;
    m.a = r.a; m.b = r.b; m.l = r.l; m.di = (r.do + 2) % 4; m.do = (r.di + 2) % 4; m.pa = null; m.ris = null; m.pro = undefined; m.prK = null; const s = C.str.get(C.kS(m)); if (!s) { t.male = 1; return; } if (m.di === m.do) { const [x, z] = LATI[m.do]; m.s = max(0, min(.98, ((q.x - s.a * 6 - 3) * x + (q.z - s.b * 6 - 3) * z + 3) / 6)); } else m.s = 1 - r.s;
    const P = corsia(m.di, m.do, m.s); m.lat = 0; { const X = s.a * 6 + 3 + P[0], Z = s.b * 6 + 3 + P[1], a = m.di === m.do ? atan2(...LATI[m.do]) : atan2(q.x - t.q[2].x, q.z - t.q[2].z); m.lat = (q.z - Z) * sin(a) - (q.x - X) * cos(a); m.ry = a; }
    m.x = q.x; m.z = q.z; m.man = 0; m.v = 0; m.sos = 0; t.fase = 'va'; t.t = 0; t.ult = C.kS(s); t.y0 = q.y; t.giro++; this.campana(t); this.posa(t); void S0; void ax; void az;
  }
  avanti(t, l) { const m = t.m, C = this.MZ.C, d = t.d, [ax, az] = LATI[d]; t.u += l; const s = t.u < 6 ? t.s1 : t.s0, r = lato(t.u), x = t.s1.a * 6 + 3 + ax * (t.u - 3) - az * r, z = t.s1.b * 6 + 3 + az * (t.u - 3) + ax * r; m.a = s.a; m.b = s.b; m.l = s.l; m.di = m.do = d; m.s = (t.u % 6) / 6; m.x = x; m.z = z; m.f += l; t.y0 = C.suolo0(x, z, s.y); m.yy = t.y0; m.y = t.y0; t.gira = t.fase === 'scambio' ? w => (w.z - t.s1.b * 6 - 3) * ax - (w.x - t.s1.a * 6 - 3) * az < 0 : null; this.segna(t, x, z, t.y0); this.posa(t); m.ry = t.p[0].ry + (t.gira?.(m) ? PI : 0); }
  elenco(V) { for (const t of this.T) if (t.g > .8 && t.p) { const w = t.p[0]; V(t.m.id, 'Sul tram', w.x, w.y, w.z, w.ry, 12, 5.6); } }
}
const V0 = (C, n, d) => C.auto(C.vicL(n, ...LATI[d])) ? d : undefined;

