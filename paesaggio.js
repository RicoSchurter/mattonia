// Paesaggio sonoro: quello che si sente dipende da dove guardi e da che ora è. Tutto calcolato qui, nessun file audio.
// I versi (campana, gatto, clacson...) nascono la prima volta che servono; i fondi (bar, bimbi, ruscello...) si preparano un pezzetto per volta.
import { DEF } from './dati.js';
import { H, acquaA } from './mondo.js';
import { U } from './motore.js';
const SR = 24000, { sin, cos, PI, random, min, max, floor, hypot, exp } = Math, rnd = (a, b) => a + random() * (b - a), cas = L => L[floor(random() * L.length)], cl = (v, a, b) => v < a ? a : v > b ? b : v;
const nuovo = s => new Float32Array(floor(SR * s));
function modo(d, f, a, tau, da = 0) { const w = 2 * PI * f / SR, r = exp(-1 / (tau * SR)), c = 2 * r * cos(w), q = r * r, i0 = floor(da * SR), n = min(d.length, i0 + Math.ceil(tau * SR * 7)); let y2 = 0, y1 = a * r * sin(w); for (let i = i0 + 1; i < n; i++) { d[i] += y1; const y = c * y1 - q * y2; y2 = y1; y1 = y; } }
// rumore filtrato: inviluppo e(0..1), taglio basso lp e alto hp
function soffio(d, da, dur, a, lp, hp, e) { let l = 0, m = 0, g = 0; const i0 = floor(da * SR), n = min(d.length - i0, floor(dur * SR)); for (let i = 0; i < n; i++) { const r = random() * 2 - 1; l += (r - l) * lp; m += (l - m) * lp; g += (m - g) * hp; d[i0 + i] += (m - g) * a * e(i / n); } }
const camp = (u, a = .1, b = .3) => min(1, u / a) * min(1, (1 - u) / b), cala = k => u => min(1, u * 40) * exp(-u * k) * min(1, (1 - u) * 8);
// una voce: corde (denti di sega morbidi) dentro due o tre risonanze. f(u) altezza, e(u) volume, F(u) risonanze, ru = soffio
function voce(d, da, dur, a, f, e, F, ru = .02, lar = .09) {
  const i0 = floor(da * SR), n = min(d.length - i0, floor(dur * SR)); let fa = 0, lp = 0, R = F(0).map(() => [0, 0]), K = [];
  for (let i = 0; i < n; i++) { const u = i / n; if (i % 48 === 0) K = F(u).map(([q, g]) => { const r = exp(-PI * q * lar / SR); return [2 * r * cos(2 * PI * q / SR), r * r, g * (1 - r)]; }); fa += f(u) / SR; fa -= floor(fa); lp += ((1 - 2 * fa) - lp) * .5; const x = lp + (random() - .5) * ru * 8; let o = 0; for (let j = 0; j < K.length; j++) { const s = R[j], y = x * K[j][2] + K[j][0] * s[0] - K[j][1] * s[1]; s[1] = s[0]; s[0] = y; o += y; } d[i0 + i] += o * a * e(u); }
}
const fisse = (...L) => () => L;
// ---- i versi: ognuno riempie un po' di memoria una volta sola ----
const VERSI = {
  campana: () => { const d = nuovo(4.2), f = 311; for (const [k, a, t] of [[.5, .5, 1.5], [1, .8, 1.15], [1.19, .55, .9], [1.5, .3, .6], [2, .6, .75], [2.52, .2, .35], [2.67, .18, .3], [3.01, .22, .28], [4.1, .14, .16], [5.4, .07, .09]]) { modo(d, f * k, a, t); modo(d, f * k * 1.0017, a * .5, t * .9); } soffio(d, 0, .03, .5, .5, .05, cala(5)); return d; },
  campanella: () => { const d = nuovo(1.3); for (const s of [0, .17]) for (const [f, a, t] of [[2093, .8, .28], [2110, .3, .3], [4220, .3, .12], [5900, .16, .06]]) modo(d, f * (s ? 1.19 : 1), a, t, s); return d; },
  campanaccio: () => { const d = nuovo(.9); for (const s of [0, .24]) for (const [f, a, t] of [[548, .8, .13], [819, .6, .11], [1290, .35, .07], [2150, .2, .035], [3100, .1, .02]]) modo(d, f * (s ? .99 : 1), a * (s ? .6 : 1), t, s); return d; },
  cane: () => { const d = nuovo(.62); for (const [s, k] of [[0, 1], [.26, .93]]) { voce(d, s, .15, 1, u => (330 - 150 * u) * k, u => camp(u, .08, .6), u => [[620 - 160 * u, 1], [1250 - 250 * u, .7], [2500, .2]], .07, .16); soffio(d, s, .05, .25, .4, .08, cala(4)); } return d; },
  gatto: () => { const d = nuovo(.75); voce(d, 0, .62, 1, u => 560 + 260 * sin(PI * min(1, u * 1.15)) - 90 * u, u => camp(u, .16, .5), u => [[520 + 620 * sin(PI * u), 1], [1900 - 700 * u, .6], [3100, .16]], .015, .12); return d; },
  fusa: () => { const d = nuovo(1.8); for (let s = 0; s < 1.7; s += .041) { const k = .5 + .5 * sin(s * 3.6); soffio(d, s, .03, .7 * k, .1, .008, cala(3)); } return d; },
  anatra: () => { const d = nuovo(.62); for (const [s, k] of [[0, 1], [.2, .95], [.37, .9]]) voce(d, s, .14, k, u => 290 - 70 * u, u => camp(u, .07, .45), fisse([880, .8], [1480, 1], [2700, .4]), .05, .1); return d; },
  gallina: () => { const d = nuovo(.8); for (const [s, l, f] of [[0, .07, 520], [.15, .07, 540], [.3, .07, 530], [.45, .22, 640]]) voce(d, s, l, .9, u => f * (1 + .35 * sin(PI * u)), u => camp(u, .1, .4), fisse([1150, 1], [2400, .5]), .03, .13); return d; },
  maiale: () => { const d = nuovo(.55); for (const s of [0, .24]) { voce(d, s, .19, .9, u => 130 - 30 * u + 14 * sin(u * 60), u => camp(u, .2, .4), fisse([480, 1], [1050, .5]), .12, .18); soffio(d, s, .17, .3, .3, .04, u => camp(u)); } return d; },
  capra: () => { const d = nuovo(.85); voce(d, 0, .75, 1, u => 400 + 18 * sin(u * 52) - 40 * u, u => camp(u, .1, .3) * (.62 + .38 * sin(u * 52)), fisse([700, 1], [1750, .6], [2700, .25]), .03, .11); return d; },
  cavallo: () => { const d = nuovo(.9); for (const [s, f] of [[0, 1], [.16, .88], [.36, 1.02], [.52, .9]]) { modo(d, 760 * f, .8, .02, s); modo(d, 1240 * f, .5, .014, s); modo(d, 410 * f, .5, .024, s); } return d; },
  rana: () => { const d = nuovo(.5); for (const s of [0, .23]) voce(d, s, .17, 1, u => 96 + 20 * u, u => camp(u, .1, .3) * (.5 + .5 * sin(u * 64)), fisse([760, 1], [1900, .4]), .03, .1); return d; },
  gufo: () => { const d = nuovo(1.3); for (const [s, l, f] of [[0, .16, 392], [.3, .7, 370]]) { const n = floor(l * SR), i0 = floor(s * SR); let p = 0; for (let i = 0; i < n; i++) { const u = i / n; p += f * (1 + .05 * sin(PI * u)) / SR; d[i0 + i] += (sin(2 * PI * p) + .12 * sin(4 * PI * p)) * camp(u, .2, .5); } } return d; },
  pigolio: () => { const d = nuovo(.5); for (const [s, f] of [[0, 2900], [.12, 3300], [.25, 3000]]) { const n = floor(.07 * SR), i0 = floor(s * SR); let p = 0; for (let i = 0; i < n; i++) { const u = i / n; p += f * (1.15 - .3 * u) / SR; d[i0 + i] += sin(2 * PI * p) * sin(PI * u) ** 2; } } return d; },
  plin: () => { const d = nuovo(.3), n = floor(.11 * SR); let p = 0; for (let i = 0; i < n; i++) { const u = i / n; p += (420 + 900 * u * u) / SR; d[i] += sin(2 * PI * p) * camp(u, .05, .7); } return d; },
  clacson: () => { const d = nuovo(.5); for (const [s, l] of [[0, .1], [.17, .2]]) { const n = floor(l * SR), i0 = floor(s * SR); let y = 0; for (let i = 0; i < n; i++) { const t = i / SR, x = Math.sign(sin(2 * PI * 392 * t)) + Math.sign(sin(2 * PI * 494 * t)); y += (x - y) * .16; d[i0 + i] += y * camp(i / n, .08, .2); } } return d; },
  acqua: () => { const d = nuovo(.95); soffio(d, 0, .8, 1, .42, .05, cala(5)); for (let k = 0; k < 9; k++) { const s = .05 + k * .075 + rnd(0, .03), n = floor(.045 * SR), i0 = floor(s * SR), f = rnd(600, 1500); let p = 0; for (let i = 0; i < n && i0 + i < d.length; i++) { const u = i / n; p += f * (1 + .7 * u) / SR; d[i0 + i] += sin(2 * PI * p) * sin(PI * u) * .22 * (1 - k / 11); } } return d; },
  foglie: () => { const d = nuovo(.75); for (const [s, l, a] of [[0, .2, .8], [.11, .26, 1], [.3, .2, .6], [.43, .28, .4]]) soffio(d, s, l, a, .75, .3, u => camp(u, .3, .6)); return d; },
  ali: () => { const d = nuovo(.8); for (let k = 0; k < 9; k++) soffio(d, k * .075, .06, .9 * (1 - k / 11), .3, .03, u => sin(PI * u)); return d; },
  sbuffo: () => { const d = nuovo(.55); soffio(d, 0, .5, 1, .11, .01, u => camp(u, .12, .8)); return d; },
  luce: () => { const d = nuovo(.12); modo(d, 1500, .6, .006); modo(d, 2600, .4, .004); modo(d, 1900, .5, .006, .035); modo(d, 620, .3, .012, .035); return d; },
  cigolio: () => { const d = nuovo(.95); for (const [s, a, b] of [[0, 760, 960], [.45, 900, 700]]) { const n = floor(.32 * SR), i0 = floor(s * SR); let p = 0; for (let i = 0; i < n; i++) { const u = i / n; p += (a + (b - a) * u + 8 * sin(u * 90)) / SR; d[i0 + i] += (sin(2 * PI * p) + .35 * sin(4 * PI * p) + .18 * sin(6 * PI * p)) * camp(u, .3, .5) * .6; } } return d; },
  vento: () => { const d = nuovo(1.5); soffio(d, 0, 1.45, 1, .09, .008, u => sin(PI * u) ** 2); return d; },
  carta: () => { const d = nuovo(.3); soffio(d, 0, .12, .8, .6, .2, cala(5)); modo(d, 340, .35, .02, .13); modo(d, 900, .25, .008, .13); return d; },
  scopa: () => { const d = nuovo(.42); soffio(d, 0, .36, .8, .5, .12, u => sin(PI * u) ** 1.5); return d; },
  ghiaia: () => { const d = nuovo(.2); soffio(d, 0, .07, .9, .4, .04, cala(4)); modo(d, 190, .6, .022); modo(d, 310, .3, .014, .012); return d; },
  pianta: () => { const d = nuovo(.45); modo(d, 240, .5, .028); modo(d, 410, .25, .016); for (const s of [.03, .13, .24]) soffio(d, s, .15, .55 * (1 - s), .7, .28, u => camp(u, .25, .6)); return d; },
};
// ---- i fondi continui: [secondi, pezzi da calcolare uno alla volta] ----
const VO = [[700, 1100], [500, 1700], [400, 2100], [600, 950], [350, 800]];
function brusio(d, alt0, alt1, k, den) { let s = rnd(0, .4); const b = rnd(alt0, alt1), tot = d.length / SR; while (s < tot - .3) { const sil = 2 + floor(random() * 6); for (let i = 0; i < sil && s < tot - .3; i++) { const l = rnd(.09, .19), [a, c] = cas(VO), f = b * rnd(.88, 1.16); voce(d, s, l, rnd(.5, 1), u => f * (1 + .06 * sin(PI * u)), u => sin(PI * u), fisse([a * k, 1], [c * k, .45]), .03, .13); s += l * rnd(.9, 1.15); } s += rnd(.3, 1.4) / den; } }
const FONDI = {
  bar: [6.5, 8, (d, i) => { brusio(d, i % 2 ? 105 : 190, i % 2 ? 135 : 240, 1, 1); if (i < 4) { const s = rnd(.4, 5.6); modo(d, rnd(2300, 3400), .25, .05, s); modo(d, rnd(3800, 5200), .12, .03, s + .01); } }],
  bimbi: [7, 6, d => brusio(d, 300, 430, 1.25, .55)],
  acqua: [5.3, 4, (d, i) => { if (!i) soffio(d, 0, d.length / SR, .5, .3, .04, () => 1); for (let k = 0; k < 70; k++) { const n = floor(rnd(.02, .06) * SR), i0 = floor(random() * (d.length - n)), f = rnd(420, 1300), a = rnd(.05, .2); let p = 0; for (let j = 0; j < n; j++) { const u = j / n; p += f * (1 + .6 * u) / SR; d[i0 + j] += sin(2 * PI * p) * sin(PI * u) * a; } } }],
  fronde: [8.3, 1, d => soffio(d, 0, d.length / SR, 1, .5, .14, u => .55 + .3 * sin(u * 2 * PI * 2) + .15 * sin(u * 2 * PI * 5 + 1))],
  motori: [4.7, 1, d => { let b = 0, c = 0; for (let i = 0; i < d.length; i++) { const t = i / SR; b += ((random() * 2 - 1) - b) * .02; c += (b - c) * .03; d[i] = c * 7 + .1 * sin(2 * PI * 58 * t) * (1 + .3 * sin(2 * PI * t * 3 / 4.7)); } }],
};
const MAX = { bar: .5, bimbi: .3, acqua: .34, fronde: .2, motori: .3 };
const ACQ = /^(fon|parcog?$|piscina|fontanella|laghetto|termeg?|mulinoacqua|diga|g_italia|g_giappo|acquariog?|pozzo)/, BAR = /^(bar|pizzeria|ristorante|gelateria|burger|sushi|pasticceria|grotto|mercatog?|galleriag?|mio_bar|hotelg?|rifugio|piazzona|chiosco)$/, GIO = /^(scuolag?|asilo|parcogiochi|ludoteca|giostra|g_scivolo|g_altalena|g_bilico|g_molla|labirinto|avventura)$/, MUC = /^(malga|stallamont|recintocapre|stallag?|fattoriag?|ranchg?|alpe)$/;

export class Paesaggio {
  constructor(k) { this.k = k; this.b = {}; this.f = {}; this.t = 0; this.tt = 0; this.fare = null; this.L = { acqua: [], bar: [], gio: [], muc: [], alb: [] }; this.tc = 6; this.sincronizza(); }
  sincronizza() { const L = this.L, C = this.k.G; for (const q in L) L[q].length = 0; for (const o of C.ogg) { if (o.volo || o.cos != null) continue; const d = DEF[o.t], p = [o.x + (d.W || 1) / 2, o.z + (d.D || 1) / 2, o]; if (ACQ.test(o.t)) L.acqua.push(p); else if (BAR.test(o.t)) L.bar.push(p); else if (GIO.test(o.t)) L.gio.push(p); if (MUC.test(o.t) || o.t === 'capra') L.muc.push(p); if (d.cat === 'natura' && d.tipo === 'folla' && o.t !== 'fiore' && L.alb.length < 900) L.alb.push(p); } }
  get pronto() { const s = this.k.snd; return !!(s.c && s.on && s.c.state === 'running' && !document.hidden); }
  buf(n) { const c = this.k.snd.c; if (this.c !== c) { this.c = c; this.b = {}; this.f = {}; this.fare = null; } return this.b[n] || (VERSI[n] ? this.b[n] = this.fai(VERSI[n]()) : null); }
  fai(d, giro) { let m = 1e-6; for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > m) m = v; } const n = d.length, B = this.k.snd.c.createBuffer(1, n, SR), o = B.getChannelData(0); for (let i = 0; i < n; i++) o[i] = d[i] / m; if (!giro) for (let i = 0; i < 240; i++) o[n - 1 - i] *= i / 240; return B; }
  // un verso, qui e adesso: v volume, r altezza, t ritardo, x z da dove viene
  verso(n, { v = .2, r = 1, t = 0, x, z } = {}) {
    const s = this.k.snd; if (!s.c || !s.ok?.()) return; const B = this.buf(n); if (!B) return; let lato = 1; if (x !== undefined) { const c = this.k.C, d = hypot(x - c.x, z - c.z); v *= cl(1.25 - d / 60, 0, 1) * cl(1.3 - c.d / 190, .25, 1); const a = (x - c.x) * cos(c.ry) - (z - c.z) * sin(c.ry); lato = a < -9 ? 0 : a > 9 ? 2 : 1; } if (v < .004) return; const q = s.c.currentTime + t, u = this.ul ||= {}; if (Math.abs(q - (u[n] ?? -9)) < .05) return; u[n] = q; s.voce(s.fx, B, s.c.currentTime + .005 + t, r, v, lato);
  }
  // ---- fondi: mai due volte lo stesso lavoro, mai più di qualche millesimo per fotogramma ----
  prepara(n) { const c = this.k.snd.c; if (this.c !== c) { this.c = c; this.b = {}; this.f = {}; } if (this.f[n] || this.fare) return; const [s, p, f] = FONDI[n]; this.fare = { n, d: nuovo(s + .5), i: 0, p, f, c }; }
  lavora() {
    const q = this.fare; if (!q) return; if (q.c !== this.k.snd.c) { this.fare = null; return; } if (q.i < q.p) { q.f(q.d, q.i++); return; } this.fare = null;
    const c = q.c, m = floor(.5 * SR), n = q.d.length - m, d = new Float32Array(n); for (let i = 0; i < n; i++) { const u = i / m; d[i] = i < m ? q.d[i] * Math.sqrt(u) + q.d[n + i] * Math.sqrt(1 - u) : q.d[i]; } const s = c.createBufferSource(), g = c.createGain(); s.buffer = this.fai(d, 1); s.loop = true; g.gain.value = 0; s.connect(g); g.connect(this.k.snd.amb.g); s.start(c.currentTime, random() * 3); this.f[q.n] = { g: g.gain, v: 0 };
  }
  vol(n, v) { v *= MAX[n]; const f = this.f[n]; if (!f) { if (v > .01) this.prepara(n); return; } if (Math.abs(v - f.v) < .012 && !(v === 0 && f.v > 0)) return; f.v = v; f.g.setTargetAtTime(v, this.k.snd.c.currentTime, 1.1); }
  passo(dt, ora, dist) {
    if (!this.pronto || this.k.snd.fare?.length) return; if (this.fare && (this.gi = (this.gi || 0) + 1) % 4 === 0) this.lavora(); if ((this.tt -= dt) > 0) return; this.tt = .7;
    const k = this.k, C = k.C, V = k.V, x = C.x, z = C.z, vic = cl(1.25 - dist / 105, 0, 1), notte = U.n.value, q = (L, R) => { let m = 0; for (const p of L) { const d = hypot(p[0] - x, p[1] - z); if (d < R) m = max(m, 1 - d / R); } return m * vic; }; if (vic <= 0) { k.snd.riva = k.snd.rit = 1; for (const n in this.f) this.vol(n, 0); return; }
    let bi = 0, ge = 0, au = 0; for (const p of V.fu) { const d = Math.abs(p.x - x) + Math.abs(p.z - z); if (d < 34) { ge++; if (p.eta === 'bimbo') bi++; } } for (const m of V.M) if (m.v > .5 && Math.abs(m.x - x) + Math.abs(m.z - z) < 30) au++;
    this.vol('bar', q(this.L.bar, 24) * cl(.25 + ge * .12, 0, 1) * (ora > 8 && ora < 23.8 ? 1 : 0)); const sc = ora > 8 && ora < 13 ? .55 : 0; this.vol('bimbi', q(this.L.gio, 22) * cl(bi * .3 + sc, 0, 1) * (ora > 7.6 && ora < 20.5 ? 1 : 0));
    let ac = q(this.L.acqua, 17); if (k.G.terra.cascate?.length) for (const c of k.G.terra.cascate) { const d = hypot(c[0] - x, c[2] - z); if (d < 22) ac = max(ac, (1 - d / 22) * vic); } if (acquaA(floor(x), floor(z)) !== undefined) ac = max(ac, .35 * vic); this.vol('acqua', ac); this.vol('motori', cl(au / 4, 0, 1) * vic);
    let al = 0; for (const p of this.L.alb) if (Math.abs(p[0] - x) + Math.abs(p[1] - z) < 22) al++; const bo = cl(al / 12, 0, 1) * vic; this.vol('fronde', bo); k.snd.rit = 1.25 - bo * .85; k.snd.riva = H(floor(x), floor(z)) < 1 || H(floor(x + 12), floor(z)) < 1 || H(floor(x - 12), floor(z)) < 1 || H(floor(x), floor(z + 12)) < 1 || H(floor(x), floor(z - 12)) < 1 ? 1 : .5;
    if ((this.tc -= .7) < 0) { this.tc = rnd(4, 10); const M = this.L.muc.filter(p => hypot(p[0] - x, p[1] - z) < 32); if (M.length && notte < .6) { const p = cas(M), r = rnd(.82, 1.25); this.verso('campanaccio', { v: .07, r, x: p[0] + rnd(-4, 4), z: p[1] }); if (random() < .6) this.verso('campanaccio', { v: .05, r: r * 1.01, t: rnd(.5, .9), x: p[0], z: p[1] }); } else if (notte > .8 && bo > .25 && random() < .4) this.verso('gufo', { v: .07, r: rnd(.92, 1.06), x: x + rnd(-20, 20), z }); }
  }
}
