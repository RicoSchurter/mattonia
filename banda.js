// La banda del paese: capobanda con la mazza, trombe, rullanti, piatti, grancassa e tube. Sfila in mezzo alla via a passo di marcia.
// Parte da un bottone sulla strada o sulla piazza; la domenica mattina a volte arriva da sola. La musica è scritta qui, nota per nota.
import { Forma } from './motore.js'; import { DEF } from './dati.js'; import { gente, COSE as K } from './corpi.js'; import * as MA from './marcia.js';
const { min, max, abs, hypot, sin, cos, atan2, random, floor, round, PI, exp } = Math, cas = L => L[floor(random() * L.length)], rnd = (a, b) => a + random() * (b - a), ang = (a, b) => ((a - b) % (PI * 2) + PI * 3) % (PI * 2) - PI;
const R = 0xC7202A, W = 0xF3EFE6, NE = 0x252A31, OR = 0xE8B23A, GI = 0xF6BE1E, BL = 0x1B62B8, LC = 0xB07A45, GC = 0xC6CBD0, LE = 0x74492A, PELLE = [0xF1C9A5, 0xE0AC7E, 0xC68642, 0x8D5A3B], CAP = [0x3A2416, 0xD9A441, 0x1D1A1A, 0x6B3F1D], LATI = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const BATT = .52, VEL = 1.35, PASSO = .25, FILA = 1.55, LATO = .58, LUNGA = 2 + 4 * FILA;
// quale pezzo del disegno si vede: un numero per ogni strumento
const S = { mazza: 1, tromba: 2, rullo: 4, giu: 8, su: 1024, aperti: 4096, chiusi: 8192, tuba: 16384, cassa: 65536, fascia: 131072, piuma: 262144 }, B_ = { mazza: 0, tromba: 1, rullo: 2, giu: 3, su: 10, aperti: 12, chiusi: 13, tuba: 14, cassa: 16, fascia: 17, piuma: 18 };
// chi suona cosa: [colonna, strumento, posa]
const FILE = [['tromba', 'tromba'], ['rullo', 'rullo'], ['piatti', 'cassa'], ['tuba', 'tuba']];

// ---- divisa e strumenti, in un disegno solo: si appoggiano sul corpo di chi suona ----
function strumenti() {
  const F = new Forma(); F.slot = 1; const s = (b, o = {}) => b == null ? { s: 0, ...o } : { s: 0, an: [20 + B_[b], 0, 0, 0, 0], ...o }, O = { r: .18 }, Q = [PI / 2, 0, 0];
  // cappello alto con visiera, cordone e bottoni d'oro, spalline
  F.cyl(0, 2.08, -.02, .4, .43, .5, NE, 14, s()); F.cyl(0, 2.1, -.02, .415, .42, .09, OR, 14, s(null, O)); F.cyl(0, 2.55, -.02, .445, .445, .06, OR, 14, s(null, O)); F.box(-.27, 2.06, .28, .54, .05, .26, NE, s(null, { q: [.25, 0, 0] })); F.cyl(0, 2.3, .4, .1, .1, .05, OR, 8, s(null, { ...O, q: Q }));
  for (const y of [.95, 1.12, 1.29]) for (const x of [-.14, .14]) F.sfe(x, y, .24, .045, OR, s(null, O), 1, 1, .6, 6, 4); for (const y of [.97, 1.14, 1.31]) F.box(-.12, y - .02, .225, .24, .035, .03, OR, s(null, O)); for (const x of [-.56, .32]) F.box(x, 1.51, -.17, .24, .07, .34, OR, s(null, O)); F.box(-.41, .76, -.24, .82, .1, .48, W, s());
  F.cyl(0, 2.6, .1, .05, .09, .2, W, 7, s('piuma')); F.sfe(0, 2.9, .1, .13, W, s('piuma', { r: .8 }), 1, 1.7, 1, 8, 6);
  // capobanda: fascia azzurra e mazza
  F.box(-.44, 1.13, -.25, .88, .15, .5, BL, s('fascia', { q: [0, 0, .75] })); F.cyl(.5, .95, .5, .035, .035, 1.75, W, 7, s('mazza')); for (let i = 0; i < 3; i++) F.cyl(.5, 1.2 + i * .45, .5, .045, .045, .1, R, 7, s('mazza')); F.sfe(.5, 2.8, .5, .15, OR, s('mazza', O), 1, 1.15, 1, 9, 7); F.cyl(.5, .9, .5, .03, .06, .1, OR, 7, s('mazza', O));
  // tromba: canna, pistoni, campana
  F.cyl(.03, 1.2, .84, .03, .03, .95, OR, 7, s('tromba', { ...O, q: Q })); F.cyl(.03, 1.13, .8, .03, .03, .5, OR, 7, s('tromba', { ...O, q: Q })); F.box(-.005, 1.52, .55, .06, .17, .06, OR, s('tromba', O)); F.box(-.005, 1.52, 1.0, .06, .17, .06, OR, s('tromba', O)); for (let i = 0; i < 3; i++) { F.cyl(.03, 1.5, .68 + i * .11, .045, .045, .26, OR, 7, s('tromba', O)); F.cyl(.03, 1.76, .68 + i * .11, .03, .03, .05, W, 6, s('tromba')); } F.cyl(.03, 1.5, 1.42, .05, .2, .34, OR, 12, s('tromba', { ...O, q: Q })); F.cyl(.03, 1.655, 1.585, .17, .17, .02, LE, 12, s('tromba', { q: Q })); F.sfe(.03, 1.675, .36, .055, GC, s('tromba', O), 1, 1, 1, 6, 4);
  // rullante con i cordini, a tracolla, e le bacchette in due posizioni
  F.cyl(0, .68, .62, .37, .37, .4, R, 16, s('rullo')); for (const y of [.66, 1.04]) F.cyl(0, y, .62, .395, .395, .07, W, 16, s('rullo')); F.cyl(0, 1.105, .62, .35, .35, .02, 0xFFFDF4, 16, s('rullo')); for (let i = 0; i < 8; i++) { const a = i * PI / 4; F.box(cos(a) * .375 - .02, .73, .62 + sin(a) * .375 - .02, .04, .31, .04, OR, s('rullo', { q: [0, 0, i % 2 ? .22 : -.22] })); } F.box(-.4, 1.12, -.26, .8, .09, .52, W, s('rullo', { q: [0, 0, -.72] }));
  for (const [b, e] of [['giu', 0], ['su', 1]]) for (const k of [-1, 1]) { const al = (k > 0) === !!e; F.cyl(k * .2, al ? 1.3 : 1.14, .52, .022, .022, .52, LC, 5, s(b, { q: [PI / 2 - (al ? .5 : -.02), k * -.35, 0] })); F.sfe(k * .1, al ? 1.53 : 1.15, .78, .045, LC, s(b), 1, 1, 1, 5, 4); }
  // piatti: aperti e chiusi
  for (const [b, x] of [['aperti', .46], ['chiusi', .07]]) for (const k of [-1, 1]) { const q = [0, 0, PI / 2]; F.cyl(k * x, 1.36 - .02, .66, .37, .37, .035, OR, 18, s(b, { ...O, q })); F.cyl(k * (x + .05), 1.36 - .05, .66, k > 0 ? .13 : .06, k > 0 ? .06 : .13, .08, OR, 10, s(b, { ...O, q: [0, 0, -PI / 2] })); F.cyl(k * (x + .11), 1.36 - .03, .66, .06, .06, .06, R, 7, s(b, { q })); }
  // grancassa con la stella, mazzuoli sul tamburo
  { const q = [0, 0, PI / 2]; F.cyl(0, 1.06 - .24, .86, .6, .6, .48, R, 22, s('cassa', { q })); for (const k of [-1, 1]) { F.cyl(k * .23, 1.06 - .05, .86, .635, .635, .1, W, 22, s('cassa', { q })); F.cyl(k * .285, 1.06 - .01, .86, .57, .57, .02, 0xFFFDF4, 22, s('cassa', { q })); for (let i = 0; i < 5; i++) { const a = PI / 2 + i * 1.2566; F.box(k * .3 - .012, 1.06 + sin(a) * .17 - .17, .86 + cos(a) * .17 - .05, .024, .34, .1, GI, s('cassa', { q: [PI / 2 - a, 0, 0] })); } F.cyl(k * .46, .98, .62, .025, .025, .5, LC, 5, s('cassa', { q: [.9, 0, k * .25] })); F.sfe(k * .4, 1.12, .86, .1, W, s('cassa', { r: .9 }), 1, 1, 1, 7, 5); } F.box(-.4, 1.12, -.26, .8, .09, .52, W, s('cassa', { q: [0, 0, .72] })); }
  // tuba: gira attorno al corpo e la campana sta sopra la spalla
{ const n = 16, p = i => { const a = i * 2 * PI / n; return [cos(a) * .6, 1.0 - cos(a) * .3, .03 + sin(a) * .47]; }; for (let i = 0; i < n; i++) { const A = p(i), C = p(i + 1), dx = C[0] - A[0], dy = C[1] - A[1], dz = C[2] - A[2], h = hypot(dx, dz), l = hypot(h, dy) + .05; F.box((A[0] + C[0]) / 2 - l / 2, (A[1] + C[1]) / 2 - .075, (A[2] + C[2]) / 2 - .075, l, .15, .15, OR, s('tuba', { ...O, q: [0, atan2(-dz, dx), atan2(dy, h)] })); } } F.cyl(-.6, 1.26, -.08, .09, .12, 1.0, OR, 9, s('tuba', O)); F.cyl(-.5, 2.25, -.02, .12, .5, .62, OR, 16, s('tuba', { ...O, q: [.62, 0, -.1] })); F.cyl(-.52, 2.5, .2, .4, .44, .03, LE, 16, s('tuba', { q: [.62, 0, -.1], qc: [-.5, 2.56, -.02] })); for (let i = 0; i < 3; i++) F.cyl(.06 + i * .12, .98, .56, .05, .05, .3, OR, 7, s('tuba', O)); F.cyl(.12, 1.4, .46, .03, .03, .36, OR, 6, s('tuba', { ...O, q: [-.6, 0, .35] })); F.sfe(.03, 1.67, .36, .06, GC, s('tuba', O), 1, 1, 1, 6, 4);
  return F.geo();
}

// ---- la musica: una marcetta originale in do, con un trio in fa. Ogni riga è una battuta di quattro crome; 0 = pausa, -1 = la nota continua ----
const AR = [[67, 0, 72, 72], [76, -1, 72, 0], [74, 76, 77, 74], [79, -1, 76, 0], [77, 0, 74, 74], [76, -1, 72, 0], [74, 72, 71, 69], [67, -1, -1, 67], [72, 0, 76, 76], [79, -1, 76, 0], [81, 79, 77, 76], [74, -1, 0, 74], [76, 74, 72, 71], [69, -1, 74, 0], [67, 71, 74, 71], [72, 0, 72, 0]];
const TR = [[69, 69, 0, 72], [77, -1, 76, 74], [72, -1, 69, 0], [65, -1, -1, 0], [67, 67, 0, 70], [76, -1, 74, 72], [74, 72, 70, 69], [67, -1, -1, 0], [69, 69, 0, 72], [77, 0, 76, 77], [79, 77, 74, 70], [72, -1, 69, 0], [70, -1, 69, 67], [72, 0, 76, 0], [77, 0, 72, 0], [77, -1, 0, 67]];
// accordi: [basso, quinta, tre note]
const AC = { C: [48, 43, [60, 64, 67]], G: [43, 50, [59, 62, 65]], F: [41, 48, [60, 65, 69]], D: [50, 45, [62, 65, 69]], B: [46, 41, [62, 65, 70]], c: [48, 43, [58, 64, 67]] };
const AAR = 'CCGCGCDGCCFGCDGC', ATR = 'FFFFccccFFBFBcFF', BRANO = [...AR, ...AR, ...TR, ...AR], ACC = [...(AAR + AAR + ATR + AAR)].map(c => AC[c]);
function timbri(c) {
  const SR = 24000, N = (d, f) => { const n = floor(SR * d), B = c.createBuffer(1, n, SR), x = B.getChannelData(0); f(x, n); let m = 1e-6; for (const v of x) m = max(m, abs(v)); for (let i = 0; i < n; i++) x[i] = x[i] / m * (i > n - 480 ? (n - i) / 480 : 1); return B; };
  // ottone: le armoniche alte arrivano un attimo dopo, come in una tromba vera
  const ot = (f, d, H, br, at) => ({ f, B: N(d, (x, n) => { for (let h = 1; h <= H; h++) { const w = 2 * PI * f * h / SR, a = h ** -br * (h === 2 || h === 3 ? 1.25 : 1); for (let i = 0; i < n; i++) { const t = i / SR, e = min(1, t / (at + h * .004)) * (.72 + .28 * exp(-t * 9)) * exp(-t * (.7 + h * .16)); x[i] += a * e * sin(w * i + .22 * sin(2 * PI * 5.2 * t) * h * min(1, t * 3) * .5); } } }) });
  const ru = (d, tau, hp) => N(d, (x, n) => { let l = 0, q = 0; for (let i = 0; i < n; i++) { const r = random() * 2 - 1; l += (r - l) * hp; x[i] = (r - l) * exp(-i / SR / tau); q = x[i]; } void q; });
  return [() => ['tr', ot(523.25, .82, 7, 1.15, .012)], () => ['co', ot(261.63, .7, 7, 1.5, .018)], () => ['tu', ot(98, .75, 8, 1.35, .022)], () => ['sn', { B: N(.16, (x, n) => { for (let i = 0; i < n; i++) { const t = i / SR; x[i] = (random() * 2 - 1) * exp(-t / .045) + .6 * sin(2 * PI * 205 * t) * exp(-t / .03); } }) }], () => ['gc', { B: N(.5, (x, n) => { let f = 0; for (let i = 0; i < n; i++) { const t = i / SR; f += 2 * PI * (48 + 62 * exp(-t / .03)) / SR; x[i] = sin(f) * exp(-t / .13) + .15 * (random() * 2 - 1) * exp(-t / .008); } }) }], () => ['pi', { B: ru(.8, .2, .55) }]];
}
const hz = m => 440 * 2 ** ((m - 69) / 12);

export class Banda {
  constructor(k, q, gio) { Object.assign(this, { k, q, gio, EV: q.EV, V: k.V, G: k.G, f: null, t: 0 }); const me = this, E = this.EV; if (!E) return; const v = E._parata.bind(E); /* la parata di prima marciava sul marciapiede: adesso al suo posto passa la banda; se non c'è una via adatta resta quella */ E._parata = function (e) { const P = e.op.P || me.percorso(null); return P ? me.scena(e, P) : v(e); }; }
  get on() { return !!this.f; }

  // ---- da dove passa ----
  va(s) { return s && !s.tu && !s.ro && /^(asf|via|cic|ped|ter)$/.test(s.t) && !this.G.banchi?.has(s); }
  vicini(s) { const o = []; for (let d = 0; d < 4; d++) { const n = this.G.vicL(s, ...LATI[d]); if (this.va(n)) o.push([d, n]); } return o; }
  // una passeggiata di caselle senza tornare indietro: lunga, con poche svolte. s0 = dove hai toccato
  percorso(s0, giri = 46) {
    const G = this.G; let b = null; const T = s0 ? null : [...G.str.values()].filter(s => this.va(s)), C = this.k.C; if (!s0) { if (T.length < 5) return null; const vi = T.filter(s => hypot(s.a * 6 - C.x, s.b * 6 - C.z) < 70); this.T_ = vi.length > 8 ? vi : T; } else if (!this.va(s0)) return null;
    for (let i = 0; i < giri; i++) {
      const s = s0 || cas(this.T_), g = [s], us = new Set([s]); let d = -1, pu = 0; const avanti = (q, d0, n) => { const L = []; let d = d0, c = q; while (L.length < n) { const V = this.vicini(c).filter(([e, m]) => !us.has(m) && (d < 0 || e !== (d + 2) % 4)); if (!V.length) break; const dr = V.find(([e]) => e === d), [e, m] = dr && random() < .8 ? dr : cas(V); if (d >= 0 && e !== d) pu++; d = e; c = m; us.add(c); L.push(c); } return [L, d]; };
      const [A, e] = avanti(s, -1, 17); void e; const d1 = A.length ? LATI.findIndex(([x, z]) => A[0].a === s.a + x && A[0].b === s.b + z) : -1, [D] = A.length ? avanti(s, (d1 + 2) % 4, 2) : [[]]; g.push(...A); g.unshift(...D.reverse()); d = d1; void d; const v = g.length - pu * .8 + (D.length ? 1.5 : 0); if (g.length >= 4 && (!b || v > b.v)) b = { v, g };
    } return b && this.linea(b.g);
  }
  // dalle caselle a una linea fitta, nella corsia di destra (nelle vie pedonali in mezzo), con le curve vere della strada
  linea(g) {
    const { G, V } = this, D = g.map((s, i) => i < g.length - 1 ? LATI.findIndex(([x, z]) => g[i + 1].a === s.a + x && g[i + 1].b === s.b + z) : -1); D[D.length - 1] = D[D.length - 2]; const P = []; g.forEach((s, i) => { const di = i ? D[i - 1] : D[0], r = s.t === 'ped' ? 0 : 1; for (let k = 0; k < 12; k++) { const u = (k + .5) / 12, w = MA.posto(G, s, D[i], u, r); let x, z; if (w) [x, z] = w; else { const q = V.curva(di, D[i], u), c = r ? [0, 0] : di === D[i] ? [LATI[di][1], -LATI[di][0]] : [(LATI[di][1] + LATI[D[i]][1]) / 2, -(LATI[di][0] + LATI[D[i]][0]) / 2]; x = s.a * 6 + 3 + q[0] + c[0]; z = s.b * 6 + 3 + q[1] + c[1]; } P.push([x, z]); } });
    for (let k = 0; k < 3; k++) for (let i = 1; i < P.length - 1; i++) { P[i] = [(P[i - 1][0] + P[i][0] * 2 + P[i + 1][0]) / 4, (P[i - 1][1] + P[i][1] * 2 + P[i + 1][1]) / 4]; } const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const T = L[L.length - 1], O = []; let j = 0; for (let s = 0; s <= T; s += PASSO) { while (j < L.length - 2 && L[j + 1] < s) j++; const f = (s - L[j]) / (L[j + 1] - L[j] || 1); O.push([P[j][0] + (P[j + 1][0] - P[j][0]) * f, P[j][1] + (P[j + 1][1] - P[j][1]) * f]); } if (T < LUNGA + 10) return null; return { P: O, T, g, lungo: T };
  }
  // punto a s dall'inizio, spostato di lato: [x, z, direzione]
  pos(Q, s, lato = 0) { const P = Q.P, u = max(0, min(P.length - 1.001, s / PASSO)), i = floor(u), f = u - i, a = P[i], b = P[i + 1], i0 = max(0, i - 2), i1 = min(P.length - 1, i + 3), dx = P[i1][0] - P[i0][0], dz = P[i1][1] - P[i0][1], l = hypot(dx, dz) || 1; return [a[0] + (b[0] - a[0]) * f - dz / l * lato, a[1] + (b[1] - a[1]) * f + dx / l * lato, atan2(dx, dz)]; }

  // ---- bottoni ----
  bottone(s) { if (!this.va(s) || this.G.visita) return null; return this.k.bott('Fai sfilare la banda', () => this.parti(s), 'bl'); }
  bottoneP(o) { if (!/^(piazzona|municipio|fongra|parcog?)$/.test(o.t) || o.cos != null || !this.G.collegato(o)) return null; return this.k.bott('Fai sfilare la banda', () => { const f = this.V.fronteDi(o); let b = null, m = 16; for (const s of this.G.str.values()) { const d = hypot(s.a * 6 + 3 - f.x, s.b * 6 + 3 - f.z); if (d < m && this.va(s)) { m = d; b = s; } } this.parti(b); }, 'bl'); }
  parti(s) {
    const { k, EV } = this, P = s && this.percorso(s); k.chiudi(); if (!P) { k.snd.no?.(); k.avviso('Alla banda serve una via più lunga'); return false; } if (this.V.meteo.k > .4) { k.avviso('La banda aspetta che smetta di piovere'); return false; }
    if (EV.ev) EV.chiudi(); const ok = EV.inizia('parata', { P, mio: 1 }); if (ok) { /* la ripresa segue la banda da sola, come negli altri eventi: la × riporta alla vista di prima */ if (this.q.RE?.apri) this.q.RE.apri(); else { const [x, z] = this.pos(P, LUNGA + 6); k.vola(x, z, 48, undefined, 1.3); } } return ok;
  }
  // ---- la scena ----
  *scena(e, Q) {
    const { G, V, EV, k } = this, me = this; if (V.meteo.k > .4 || !e.op.mio && (V.ora < 9 || V.ora > 19.3)) return; e.ok = 1; e.max = 170; if (this.f) this.sblocca(this.f); const f = this.f = { Q, s: LUNGA, v: 0, bt: 0, L: [], gh: [], fine: 0, son: 0, fer: 0 };
    // tutti in fila, già schierati
    const capo = (i, r, c, st) => { const mz = !r, sc = [.96, .93, .98, .9, .95][i % 5], a = EV.attore({ x: 0, z: 0, y: 0, col: mz ? [W, 0x27406B, 0x8D949B, PELLE[1]] : [R, W, CAP[i % 4], PELLE[(i * 3) % 4]], co: cas([K.corti, K.lunghi | K.corti, K.corti]) | K.sorriso, sc, te: 1e-4, vm: 1, posa: 0 }); a.bd = { r, c, st, i }; f.L.push(a); return a; };
    const ca = capo(0, 0, 0, 'mazza'); FILE.forEach((c, r) => c.forEach((st, j) => capo(1 + r * 2 + j, r + 1, j ? 1 : -1, st))); this.disponi(f, 0, 1); for (const a of f.L) V.fx.fumo(a.x, a.y + .6, a.z, .28, 0xF6F6F2);
    // le auto già lì si tolgono; quelle che arrivano aspettano
    for (const m of V.M) if (!m.ev && !m.man) { const p = this.pos(Q, f.s - LUNGA / 2); if (hypot(m.x - p[0], m.z - p[1]) < LUNGA / 2 + 2) m.sva = 1; }
    e.g = { t: 'La banda sfila in paese', a: ca }; e.sog = () => [f.L[3] || ca]; e.ber = [{ a: ca, r: 60, f: () => { V.fx.festa(ca.x, ca.y + 2, ca.z, 26); const g = V.FA?.g || 1; if (G.st.bnd !== g) { G.st.bnd = g; EV.premio(10, ca.x, ca.y + 3, ca.z); EV.avviso('«Evviva la banda!» +10 monete'); } } }]; if (!e.op.mio) EV.avviso('Passa la banda!');
    // qualcuno esce apposta e si mette sul marciapiede
    const lu = Q.lungo, pz = []; for (const [u, l] of [[.3, 2], [.45, -5], [.45, 3.2], [.62, 2], [.62, -5], [.78, 3]]) { const [x, z] = this.pos(Q, max(LUNGA + 4, lu * u), l); for (const p of EV.posti(x, z, .1, 3.4, 2)) pz.push(p); } const [gx, gz] = this.pos(Q, lu * .5); EV.chiama(pz.slice(0, 11), { g: [gx, gz], fare: 'guarda la banda', chiave: 'parata', r: 75, f: p => { p.ryt = undefined; } }); yield;
    let re = 0, em = 0, fa = 0; for (let t = 0; t < 150;) {
      const dt = yield; t += dt; f.bt += dt / BATT; const resta = lu - .5 - f.s, parte = f.bt > 7.5; if (!this.vale(Q)) break; if (resta < .05) f.fine = (f.fine || 0) + dt; if (f.fine > 3.4) break;
      // davanti c'è qualcuno fermo? si segna il passo sul posto
      const ost = parte && resta > .3 && this.ostacolo(f); f.fer = ost ? f.fer + dt : 0; if (f.fer > 7) { const m = this.davanti(f); if (m && !m.ev) m.sva = 1; } const vt = !parte || ost ? 0 : min(VEL, resta * 1.2); f.v += (vt - f.v) * min(1, dt * 5); f.s = min(lu - .5, f.s + f.v * dt); this.disponi(f, dt); this.blocca(f);
      if (f.fine && !fa) { fa = 1; for (const a of f.L) a.posa = 2; V.fx.festa(ca.x, ca.y + 4, ca.z, 46); EV.applauso(ca.x, ca.z, 15); EV.e_ = 0; }
      if ((re -= dt) < 0) { re = .5; const p = f.L[3]; EV.reagisci(p.x, p.z, 8.5, [18, 2, 8, 18], 'parata', 'nota', 2.6); for (const c of EV.com) if (c.arr) { const d = hypot(c.p.x - p.x, c.p.z - p.z); c.posa = d < 13 ? c.p.eta === 'bimbo' ? 8 : 18 : 0; if (d < 22) c.p.ryt = atan2(p.x - c.p.x, p.z - c.p.z); } } if ((em -= dt) < 0) { em = 1.4; EV.segno(cas(f.L), 'nota', 1.5); }
    }
    for (const a of f.L) a.vm = 0; this.sblocca(f); f.zit = 1; yield* EV.aspetta(.7); if (me.f === f) me.f = null; void k;
  }
  // la via c'è ancora tutta?
  vale(Q) { if (Q.ver === this.G.ver) return true; Q.ver = this.G.ver; return Q.g.every(s => this.G.str.get(this.G.kS(s))?.t === s.t && !s.ro); }
  disponi(f, dt, subito) {
    const bt = f.bt, marcia = f.v > .12, st = floor(bt * 2) % 2; for (const a of f.L) {
      const b = a.bd, s = f.s - (b.r ? .55 + b.r * FILA : 0), [x, z, ry] = this.pos(f.Q, s, b.c * LATO); a.x = x; a.z = z; const y = this.G.suolo(x, z, a.y || undefined); a.y = subito ? y : a.y + (y - a.y) * min(1, dt * 12); a.ry = subito ? ry : a.ry + ang(ry, a.ry) * min(1, dt * 8); a.rotta = null; a.f = PI * bt + (b.r % 2 ? 0 : 0); a.mo = 1; a.am = marcia ? .62 : f.fine ? .05 : .3; a.vr = f.v; a.v = VEL; a.tra = 0; if (f.fine) continue;
      // ognuno il suo gesto, a tempo
      a.posa = b.st === 'mazza' ? 27 : b.st === 'tromba' || b.st === 'tuba' ? 15 : b.st === 'piatti' ? (bt % 2 < .35 ? 15 : 7) : 4; void st;
    }
  }
  // che pezzi si vedono addosso a ciascuno, adesso
  veste(a, f) { const st = a.bd.st, bt = f.bt, q = floor(bt * 4) % 2; return st === 'mazza' ? S.fascia | S.piuma | (a.posa === 27 || a.posa === 2 ? S.mazza : 0) : st === 'rullo' ? S.rullo | (q && !f.fine ? S.su : S.giu) : st === 'piatti' ? (bt % 2 < .35 || f.fine ? S.chiusi : S.aperti) : S[st]; }
  // ---- traffico: tre sagome invisibili tengono il posto della banda sulla strada ----
  ostacolo(f) { const m = this.davanti(f); return !!m; }
  davanti(f) { const [x, z, ry] = this.pos(f.Q, f.s + .5), s = sin(ry), c = cos(ry); for (const m of this.V.M) { if (m.bd || m.sva) continue; const dx = m.x - x, dz = m.z - z, d = dx * s + dz * c - m.L * (abs(cos(m.ry - ry)) > .5 ? .5 : .25), l = abs(dx * c - dz * s); if (d > -2 && d < 2.6 && l < (abs(cos(m.ry - ry)) > .5 ? 1.35 : 2.6) && !(cos(m.ry - ry) > .5 && m.v > VEL + .3)) return m; } return null; }
  blocca(f) {
    const { G, V } = this; if (!f.gh.length) for (let i = 0; i < 3; i++) f.gh.push({ t: 'banda', bd: 1, ev: 1, man: 1, L: 3.6, c: W, f: 0, n: 0, s: .5, lat: 0, fe: 0, ris: null, vm: VEL, v0: VEL });
    f.gh.forEach((m, i) => { const [x, z, ry] = this.pos(f.Q, f.s - .8 - i * (LUNGA - 2) / 2), s = G.strA(x, z); m.x = x; m.z = z; m.ry = ry; m.yy = G.suolo(x, z); m.y = -60; m.v = f.v; if (s) { m.a = s.a; m.b = s.b; m.l = s.l; } m.di = m.do = m.pro = ((round((PI - ry) / (PI / 2)) % 4) + 4) % 4; const j = V.M.indexOf(m), ok = s && G.auto(s); if (ok && j < 0) V.M.push(m); else if (!ok && j >= 0) V.M.splice(j, 1); });
    { const m = f.gh[0], [x, z] = this.pos(f.Q, f.s + 5), s = G.strA(x, z); m.ris = s && (s.a !== m.a || s.b !== m.b) ? G.kS(s) : null; }
  }
  sblocca(f) { f.gh = []; if (this.V.M.some(m => m.t === 'banda')) this.V.M = this.V.M.filter(m => m.t !== 'banda'); }

  // ---- ogni fotogramma ----
  passo(dt, ora, cam) {
    this.t += dt; const f = this.f, EV = this.EV; if (f && (EV.ev?.k !== 'parata' || !f.L.length || !EV.att.includes(f.L[0]))) { this.sblocca(f); this.f = null; }
    if (this.A) this.A.q.visible = !!this.f; if (!this.f) { if (this.A) this.A.q.count = 0; if (this.gio.giorno === 6 && ora > 10 && ora < 11.6 && EV.on) { const g = this.V.FA?.g || 1; if (this.gd !== g) { this.gd = g; this.vu = random() < .65 ? rnd(10.1, 11.3) : 99; } if (ora > this.vu) { this.vu = 99; if (!EV.ev && !EV.vei.length && this.V.P.length > 7 && !EV.occupato()) { const P = this.percorso(null, 20); if (P) EV.inizia('parata', { P }); } } } return; }
    const A = this.A ||= (() => { const A = gente(this.k.sc, 9, strumenti()); for (let i = 0; i < 9; i++) A.nuovo(0xffffff); return A; })(); let n = 0; for (const a of f.L) { const po = a.posa || 0, sa = po === 8 || po === 18 ? abs(sin(a.f * 2)) * (po === 8 ? .28 : .1) : 0; A.metti(n++, a.x, a.y + sa + (a.dy || 0) + a.am * abs(sin(a.f)) * .08, a.z, a.ry, max(.001, a.sc * a.vis), a.f, a.am, a.rx, a.rz, po, this.veste(a, f)); } A.q.count = n; A.q.visible = true; A.fine(); this.musica(f, cam);
  }
  // ---- suono: si prenota poco prima, sull'orologio dell'audio; lontano si sente piano, col silenzioso niente ----
  nota(n, t, m, v, la) { const b = this.T?.[n], s = this.k.snd; if (b && v > .004) s.voce(s.fx, b.B, t, m ? hz(m) / b.f : 1, v, la); }
  musica(f, cam) {
    const s = this.k.snd, c = s?.c; if (!c || !s.on || c.state !== 'running' || document.hidden) { f.son = 0; return; } if (!this.T || this.Tc !== c) { if (this.Tc !== c) { this.Tc = c; this.T = null; this.Tf = timbri(c); this.Tm = {}; } const [k, v] = this.Tf.shift()(); this.Tm[k] = v; if (!this.Tf.length) this.T = this.Tm; return; }
    const a = f.L[2] || f.L[0], d = hypot(cam.x - a.x, cam.z - a.z, (this.k.C.d > 60 ? this.k.C.d - 60 : 0) * .7), vo = .72 * max(0, 1 - d / 105) ** 1.6, ct = c.currentTime, di = ct - f.bt * BATT; if (!f.son || abs(di - f.t0) > .09) { f.t0 = di; f.son = 1; f.cr = max(f.cr || 0, Math.ceil(f.bt * 2)); } else f.t0 += (di - f.t0) * .02; if (vo > .25 && s.tm !== undefined) { s.tm = max(s.tm, ct + 1.6); s.coda = []; }
    while (f.t0 + f.cr * BATT / 2 < ct + .22) { const i = f.cr++, t = max(ct + .005, f.t0 + i * BATT / 2); if (!f.zit && !(f.fine > .25) && vo > .01) this.croma(f, i, t, vo, s.mu !== false); } if (f.fine && !f.chiu) { f.chiu = 1; const t = ct + .12; if (vo > .01) { for (const [m, la] of [[72, 0], [76, 2], [79, 1]]) this.nota('tr', t, m, .1 * vo, la); this.nota('tu', t, 48, .17 * vo, 1); this.nota('gc', t, 0, .3 * vo, 1); this.nota('pi', t, 0, .085 * vo, 2); } }
  }
  croma(f, i, t, v, mus) {
    const q = BATT / 4, sn = (d, a) => this.nota('sn', t + d, 0, a * v * .1, 2); if (i < 16) { /* il rullo di partenza */ if (i < 8 ? i % 2 === 0 : 1) { sn(0, 1); if (i > 7 && i % 4 !== 3) sn(q, .5); } if (i === 12 || i === 14) this.nota('gc', t, 0, .2 * v, 1); return; }
    const j = i - 16, b = floor(j / 4) % BRANO.length, u = j % 4, A = ACC[b], sez = floor(b / 16), forte = sez === 2 ? .8 : 1; sn(0, u % 2 ? .55 : .95); if (u === 1 || u === 3) sn(q, .45); if (u === 3 && b % 4 === 3) sn(q / 2, .3); if (u % 2 === 0) this.nota('gc', t, 0, (u ? .15 : .24) * v, 1); if (u === 2 || b % 16 === 0 && !u) this.nota('pi', t, 0, (b % 16 === 0 && !u ? .1 : .035) * v, 2); if (!mus) return;
    if (u % 2 === 0) this.nota('tu', t, u ? A[1] : A[0], .16 * v, 1); else for (const m of A[2].slice(b % 2, b % 2 + 2)) this.nota('co', t, m, .034 * v, 0); const m = BRANO[b][u]; if (m > 0) { let l = 1; for (let k = u + 1; k < 4 && BRANO[b][k] < 0; k++) l++; const B = this.T.tr, x = this.k.snd.voce(this.k.snd.fx, B.B, t, hz(m) / B.f, .088 * v * forte, 0), g = x?.g.gain; if (g) g.setTargetAtTime(0, t + l * BATT / 2 * .86, .035); const s2 = A[2].concat(A[2].map(n => n + 12)).filter(n => n <= m - 3).sort((a, b) => b - a)[0]; if (s2 && (sez || b > 7)) { const y = this.k.snd.voce(this.k.snd.fx, B.B, t, hz(s2) / B.f, .05 * v * forte, 2), h = y?.g.gain; if (h) h.setTargetAtTime(0, t + l * BATT / 2 * .86, .035); } }
  }
}
void DEF; void GC;
