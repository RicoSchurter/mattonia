// Le cose grandi: la vista che si allontana da sola, "Fallo grande" per quelle vecchie, le paraboliche e i pattinatori
import { DEF } from './dati.js';
import { COSE as K } from './corpi.js'; import { Via, Forma } from './motore.js';
import { adatta, cambia } from './trasloco.js';
const VAG = [[0xF6BE1E], [0xC7202A], [0xC7202A], [0xC7202A], [0xC7202A]];
// un vagone: due posti, il primo ha il muso
export function vagone() { const F = new Forma(); F.slot = 1; const w = 0xffffff, c = { s: 1 }, o = { s: 0 }, n = { s: 0, an: [20, 0, 0, 0, 0] }, N = 0x252A31; F.box(-.78, .08, -.95, 1.56, .16, 1.9, N, o); for (const x of [-.8, .68]) F.box(x, .2, -.95, .12, .62, 1.75, w, c); F.box(-.78, .2, .72, 1.56, .6, .16, w, c); F.box(-.72, .2, -.92, 1.44, 1.15, .18, N, o); F.box(-.7, .2, -.75, 1.4, .24, .7, N, o); F.box(-.06, .24, -.75, .12, .5, .8, N, o); F.box(-.68, .84, .3, 1.36, .1, .1, 0xC6CBD0, o); for (const x of [-.62, .46]) for (const z of [-.7, .5]) F.box(x, -.1, z, .16, .24, .3, 0x8D949B, o); F.box(-.66, .2, .88, 1.32, .5, .55, w, { ...n, s: 1 }); F.box(-.5, .2, 1.4, 1, .34, .3, w, { ...n, s: 1 }); for (const x of [-.45, .23]) F.box(x, .44, 1.4, .22, .18, .1, 0xFFF6DD, { ...n, g: 2.4 }); return F.geo(); }
const { min, max, abs, sin, cos, atan2, hypot, random, floor, tan, PI } = Math, rnd = (a, b) => a + random() * (b - a), cas = a => a[floor(random() * a.length)];
export class Grandi {
  constructor(k) { this.k = k; }
  // da quanto lontano si vede tutto: w e p sono i lati nel mondo, la parte bassa dello schermo è del pannello
  basta(w, p) { const C = this.k.C, a = innerWidth / innerHeight, c = abs(cos(C.ry)), s = abs(sin(C.ry)), L = w * c + p * s, P = (w * s + p * c) * sin(C.rx) + 5, t = 2 * tan(PI / 12); return min(400, max(L * 1.1 / (t * a), P * 1.1 / (t * .56))); }
  lontano(d, r, base) { if (!(max(d.W, d.D) > 20)) return base; const [w, p] = this.k.G.dims(d, r); return max(base, this.basta(w, p) / max(1, .7 * innerHeight / innerWidth)); }
  inquadra(d, gh) { if (!gh || d.tipo !== 'ed' || !(max(d.W, d.D) > 20)) return; const [w, p] = this.k.G.dims(d, gh.r), D = this.basta(w, p), C = this.k.C; if (C.d >= D * .97 && hypot(C.x - gh.x - w / 2, C.z - gh.z - p / 2) < 8) return; this.k.vola(gh.x + w / 2, gh.z + p / 2, max(D, C.d) / max(1, .7 * innerHeight / innerWidth), undefined, .7); }
  bottone(o) { const k = this.k, n = DEF[DEF[o.t].poi]; return n && o.cos == null ? [k.bott('Fallo grande', () => this.fai(o, n))] : []; }
  // prima sul posto, con la porta sulla stessa via; se non ci sta, in mano da spostare. Non si paga niente
  fai(o, n) {
    const k = this.k, G = k.G, [w, p] = G.dims(DEF[o.t], o.r), [W, P] = G.dims(n, o.r), oriz = o.r % 2 === 0, L = []; k.chiudi();
    for (let i = -(oriz ? W : P); i <= (oriz ? W : P); i += 6) { const x = oriz ? o.x + i : o.r === 1 ? o.x + w - W : o.x, z = oriz ? (o.r === 0 ? o.z + p - P : o.z) : o.z + i; if (x > o.x || z > o.z || x + W < o.x + w || z + P < o.z + p) continue; L.push([abs((oriz ? x + W / 2 - o.x - w / 2 : z + P / 2 - o.z - p / 2)), x, z]); } L.sort((a, b) => a[0] - b[0]);
    for (const [, x, z] of L) { const q = G.puo(n.id, x, z, o.r, o); if (q.ok && !q.togli?.size && (q.D?.length || 0) < W * P * .1) return this.scambia(o, n, x, z, o.r, q); } k.scegli(n, o, o); k.avviso('Qui non ci sta: mettilo dove c’è posto', 3600);
  }
  // chiamato da "Mettilo qui" quando in mano c'è la versione grande di una cosa vecchia
  posa(gh, n) { const o = gh.mod; gh.mod = null; o.via = false; const { x, z, r, ok } = gh; this.k.chiudiCos(); this.scambia(o, n, x, z, r, ok); }
  scambia(o, n, x, z, r, q) {
    const k = this.k, G = k.G, i = G.ogg.indexOf(o), T = [...(q.togli || [])], D = q.D || []; T.forEach(t => G.leva(t)); G.leva(o); if (D.length) G.applica(D, true); const g = G.metti(n.id, x, z, r, o.c, { v: o.v, imp: o.imp }); for (const c of ['nm', 'nv', 'ar']) if (o[c] !== undefined) g[c] = o[c]; if (o.tin) g.tin = { ...o.tin }; try { adatta(k.CA(), g); } catch (e) { console.warn('trasloco', e); } cambia(k, o, g); g.pg = o.pg ?? (G.libero ? 0 : DEF[o.t].c); const passa = (a, b) => { for (const p of k.V.P) { if (p.lav === a) p.lav = b; if (p.lx === a) p.lx = b; } }; passa(o, g);
    k.fai(() => { passa(g, o); G.leva(g); if (D.length) G.applica(D, false); cambia(k, g, o); G.ogg.splice(min(i, G.ogg.length), 0, o); G.sporca(o); if (G.rimetti) G.rimetti(T); else for (const t of T) { G.ogg.push(t); G.sporca(t); } }); k.cambiato(); k.snd.festa(); const [w, p] = G.dims(n, r); k.V.fx.polvere(x + w / 2, g.y + .3, z + p / 2, 16); k.V.fx.festa(x + w / 2, g.y + 5, z + p / 2, 60); k.vola(x + w / 2, z + p / 2, this.lontano(n, r, 60)); k.avviso('Ecco: adesso è grande');
  }
}
// ---- spettacoli ----
export const ESTRA = {
  // in parabolica la pista è inclinata: chi sta all'esterno sta più in alto e si piega
  banca(s, p, q) {
    if (!s.bt) { const g = s.e.giro, b = s.e.bk, n = Math.ceil(s.L), t = s.bt = new Float32Array(n + 1), o = {}; let j = s.via.vicino ? 0 : 0; const M = g.map(a => s.q.b(a[0], a[1])); for (let i = 0; i <= n; i++) { s.via.pos(i, o); let m = 1e9, k = 0; for (let h = 0; h < M.length; h++) { const d = (M[h][0] - o.x) ** 2 + (M[h][1] - o.z) ** 2; if (d < m) { m = d; k = h; } } t[i] = b[k]; } void j; }
    const u = (((s.s0 + p.s) % s.L) + s.L) % s.L, i = floor(u), f = u - i, b = s.bt[i] + ((s.bt[i + 1] ?? s.bt[0]) - s.bt[i]) * f; q.y += -p.l * s.segno * b + abs(b) * (s.e.largo || 4) / 2; q.b = b;
  },
  // pattinatori: girano tutti nello stesso verso, qualcuno a coppie, al centro chi fa la trottola
  p_ghiaccio(s, dt) {
    if (!s.on) { s.G = null; return; } const a = s.a, b = s.b; if (!s.G) { const C = [0xC7202A, 0x1B62B8, 0xF6BE1E, 0x3E9A3A, 0xEE7B1E, 0x7A3FA8, 0xF08FC0, 0x29A7A0], P = [0xF1C9A5, 0xE0AC7E, 0xC68642, 0x8D5A3B, 0x6B4226], H = [0x3A2416, 0x6B3F1D, 0xD9A441, 0x1D1A1A, 0xA8481F]; s.G = []; for (let i = 0; i < 15; i++) s.G.push({ c: [cas(C), cas([0x27406B, 0x3A3F47, 0x7A5A3A, 0x1F5E5A]), cas(H), cas(P)], fix: K.sorriso | (i % 3 ? cas([K.corti, K.ricci]) : K.lunghi) | (i % 4 === 1 ? K.berretto : 0), i, s: i < 12 ? (i % 6) / 6 + (i > 5 ? .07 : 0) + rnd(0, .03) : 0, k: i < 6 ? .84 : .62, v: i < 6 ? 2.9 : 2.3, sc: s.sc * (i % 5 === 2 ? .68 : 1), ph: rnd(0, 6), u: 0, v0: 0, ry: 0, f: 0, am: 0 }); s.gt = 0; }
    s.gt += dt; for (const p of s.G) { if (p.i < 12) { const S = a - b, r = b * p.k, L = 4 * S + 2 * PI * r; p.s = (p.s + p.v * (1 + .12 * sin(s.gt * .4 + p.ph)) * dt / L) % 1; let q = p.s * L, du, dv, u, v; if (q < 2 * S) { u = -S + q; v = r; du = 1; dv = 0; } else if ((q -= 2 * S) < PI * r) { const w = q / r; u = S + sin(w) * r; v = cos(w) * r; du = cos(w); dv = -sin(w); } else if ((q -= PI * r) < 2 * S) { u = S - q; v = -r; du = -1; dv = 0; } else { q -= 2 * S; const w = q / r; u = -S - sin(w) * r; v = -cos(w) * r; du = -cos(w); dv = sin(w); } const o = sin(s.gt * 1.9 + p.ph) * .22; p.u = u - dv * o; p.v0 = v + du * o; p.ry = this.A(s, du, dv) + cos(s.gt * 1.9 + p.ph) * .28; p.rz = sin(s.gt * 1.9 + p.ph) * .1; p.f += dt * 1.9; p.am = .42; } else if (p.i === 12) { p.u = sin(s.gt * .21) * 1.2; p.v0 = cos(s.gt * .27) * .7; const k = (s.gt % 11) / 11; p.gi = k > .45 && k < .9; p.ry += dt * (p.gi ? 11 : 1.3); p.am = .1; p.rz = 0; } else { const d = p.i === 13 ? 1 : -1, w = s.gt * .5 * d; p.u = d * a * .48 + sin(w) * b * .3; p.v0 = cos(w) * b * .3; p.ry = this.A(s, cos(w) * d, -sin(w) * d); p.f += dt * 1.6; p.am = .35; p.rz = -.1 * d; } }
  },
  // nuotatori nelle corsie: avanti e indietro, con la virata
  p_vasca(s, dt) {
    if (!s.on) { s.G = null; return; } const a = s.a, b = s.b; if (!s.G) { const C = [0xC7202A, 0x1B62B8, 0xF6BE1E, 0x3E9A3A, 0xEE7B1E, 0x7A3FA8], P = [0xF1C9A5, 0xE0AC7E, 0xC68642, 0x8D5A3B, 0x6B4226]; s.G = []; for (let i = 0; i < 6; i++) { const h = cas(P), l = i % 6; s.G.push({ c: [h, C[l], C[(l + 2) % 6], h], fix: K.sorriso | K.berretto, l, d: i % 2 ? 1 : -1, u: rnd(-.8, .8) * a, v0: -b + (l + .5) * b / 3 + (i > 5 ? .3 : 0), v: rnd(1.5, 2.3), f: rnd(0, 6), g: 0 }); } }
    for (const p of s.G) { if (p.g > 0) { p.g -= dt; if (p.g <= 0) { p.d *= -1; p.v = rnd(1.5, 2.3); } } else { p.u += p.d * p.v * dt; if (p.u * p.d > a - 1.5) { p.u = p.d * (a - 1.5); p.g = random() < .25 ? rnd(2, 5) : .35; } } p.f += dt * (p.g > .4 ? 1.5 : p.v * 2.6); }
  },
  d_vasca(s) { if (!s.G) return; for (const p of s.G) { const fermo = p.g > .4, x = this.X(s, p.u, p.v0), z = this.Zz(s, p.u, p.v0), ry = this.A(s, fermo ? -p.d : p.d, 0), c = s.sc; fermo ? this.m('gi').metti(p.c, x, s.y - 1.45 * c, z, ry, c, this.t * 2, .1, 0, 0, 2, p.fix) : this.m('gi').metti(p.c, x - sin(ry) * 1.25 * c, s.y - .2 * c + sin(p.f) * .04, z - cos(ry) * 1.25 * c, ry, c, p.f, .9, 1.42, sin(p.f) * .12, 8, p.fix); } },
  // il trenino delle montagne russe: fermata, salita a catena, poi la velocità la fa la discesa
  p_treno(s, dt) {
    if (!s.via) { const e = s.e; s.via = new Via(e.giro.map((p, i) => { const [x, z] = s.q.b(p[0], p[1]); return [x, s.o.y + .06 + e.y[i], z]; }), true, 1); const [x, z] = s.q.b(...e.stazione); s.L = s.via.lung; s.s0 = s.via.vicino(x, z); s.p = 0; s.v = 0; s.sosta = 5; s.alta = 0; for (let i = 0; i < s.L; i++) { const y = s.via.pos(i, {}).y; if (y > s.alta) { s.alta = y; s.cima = ((i - s.s0) % s.L + s.L) % s.L; } } this.chiSale(s); }
    if (!s.on) { s.v += (0 - s.v) * min(1, dt); return; } if (s.sosta > 0) { s.v = 0; s.sosta -= dt; return; } const o = s.via.pos(s.s0 + s.p, s.o1 ||= {}), resta = s.L - s.p, V = s.p < s.cima + 1 ? (o.y > s.o.y + 3 ? 3.4 : 5) : Math.sqrt(max(9, 2 * 9 * (s.alta - o.y) * .82 + 12)), vt = resta < 14 ? max(.5, min(V, resta * .9)) : V;
    s.v += max(-16 * dt, min((s.p < s.cima ? 4 : 13) * dt, vt - s.v)); s.p += s.v * dt; if (s.p >= s.L - .1) { s.p = 0; s.v = 0; s.sosta = 7; this.chiSale(s); }
  },
  chiSale(s) { const C = [0xC7202A, 0x1B62B8, 0xF6BE1E, 0x3E9A3A, 0xEE7B1E, 0x7A3FA8, 0xF08FC0, 0x29A7A0], P = [0xF1C9A5, 0xE0AC7E, 0xC68642, 0x8D5A3B, 0x6B4226], H = [0x3A2416, 0x6B3F1D, 0xD9A441, 0x1D1A1A, 0xA8481F]; s.gt2 = Array.from({ length: 10 }, (_, i) => ({ c: [cas(C), cas([0x27406B, 0x3A3F47, 0x7A5A3A]), cas(H), cas(P)], fix: cas([K.corti, K.ricci, K.lunghi]), no: i > 1 && random() < .18 })); },
  d_treno(s) {
    if (!s.via) return; const M = this.m('vagone'), q = this.o8_ ||= {}, giu = s.sosta <= 0 && s.p > s.cima && s.v > 9; for (let i = 0; i < 5; i++) { s.via.pos(s.s0 + s.p - i * 2.15, q); const c = cos(q.ry), d = sin(q.ry), cr = cos(q.rx), sr = sin(q.rx); M.metti(VAG[i], q.x, q.y + .1, q.z, q.ry, 1, 0, 0, q.rx, 0, 0, i ? 0 : 1); for (const k of [0, 1]) { const p = s.gt2[i * 2 + k]; if (p.no) continue; const a = k ? .38 : -.38, hy = .1 - .32, az = hy * sr - .12 * cr, ay = hy * cr + .12 * sr; this.m('gi').metti(p.c, q.x + c * a + d * az, q.y + .1 + ay, q.z - d * a + c * az, q.ry, .8, this.t * 4 + i + k, .2, q.rx, 0, giu ? 22 : 20, p.fix | (giu ? K.stupore : K.sorriso)); } }
  },
  d_ghiaccio(s) { if (!s.G) return; for (const p of s.G) { const su = s.app, po = p.i === 12 ? (p.gi ? 8 : 18) : (sin(s.gt * .3 + p.ph * 3) > .75 ? 18 : 0); this.m('gi').metti(p.c, this.X(s, p.u, p.v0), s.y, this.Zz(s, p.u, p.v0), p.ry, p.sc * (su < 1 ? 1 : 1), po === 18 ? s.gt * 2 : p.f, p.am, .12, p.rz || 0, po, p.fix); } },
};
