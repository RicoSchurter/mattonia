// La giornata di scuola: si parte da casa a gruppetti, il sicurino ferma le auto, campanella, ricreazione, uscita e compiti.
// Ogni persona guidata da qui ha p.mio (il suo passo) e p.segue = FAM, così nessun altro la chiama.
import * as T from 'three';
import { Attori, Forma, GLIFI } from './motore.js'; import { DEF } from './dati.js'; import { gente, COSE as K } from './corpi.js'; import { Scuolabus, LONTANO } from './scuolabus.js'; import { chiave } from './strisce.js';
const { min, max, abs, hypot, sin, cos, atan2, random, floor, PI } = Math, cas = a => a[floor(random() * a.length)], rnd = (a, b) => a + random() * (b - a), ang = (a, b) => ((a - b) % (PI * 2) + PI * 3) % (PI * 2) - PI, lim = (v, a, b) => v < a ? a : v > b ? b : v;
DEF.vigile = { id: 'vigile', n: 'Sicurino del traffico', cat: '', tipo: 'virt', p: 1, c: 0, W: 1, D: 1, s: {}, div: 0xF07A1E };
export const FAM = { morto: 0, dentro: 0, tene: 0, rotta: null, gruppo: 1 };
const SCUOLE = /^(scuolag?|asilo|istituto)$/, ORA = { via: 7.1, camp: 8.25, tardi: 8.8, ric0: 10, ric1: 10.72, fine: 12.5, comp: 14.4 };
// cortile di ogni scuola nelle misure del disegno: r = dove si gioca [x, z, largo, lungo], f = file davanti alla porta [x...], z0 prima fila, v = punto di passaggio
const CORTILI = { scuola: { r: [.9, 8.9, 8, 2.2], f: [6.6, 7.4, 5.4, 4.6, 8.3], z0: 9, v: [7, 9.4] }, scuolag: { r: [13.7, 12.2, 8.6, 4], f: [7.2, 8, 6.4, 8.8, 5.6], z0: 11, v: [9.6, 12.6] }, asilo: { r: [4.6, 8, 3, 3.3], f: [5.6, 6.4, 4.8, 7.2], z0: 8.3, v: [6, 8.2] }, istituto: { r: [6.9, 12.6, 15, 3.8], f: [7.1, 7.9, 8.7, 6.3, 9.5], z0: 10.6, v: [8, 12.2] } };
const LEZ = ['impara a leggere', 'fa i conti', 'disegna una mappa', 'canta in classe', 'studia le stelle', 'fa ginnastica', 'fa un esperimento'];
// gilet, berretto e paletta: si appoggiano sul corpo e si muovono con lui
function divisa() {
  const F = new Forma(); F.slot = 1; const OR = 0xFF6A13, G = 0xF4F25A, w = 0xF7F5EF, R = 0xD0202A, s = b => b == null ? { s: 0 } : { s: 0, an: [20 + b, 0, 0, 0, 0] }, br = { s: 0, an: [14, .52, 1.46, 0, 0] };
  F.box(-.43, .78, -.265, .86, .8, .53, OR, s()); for (const y of [.9, 1.16]) F.box(-.445, y, -.28, .89, .1, .56, G, { s: 0, g: .35 }); for (const x of [-.3, .18]) F.box(x, 1.26, -.285, .12, .33, .57, G, { s: 0, g: .35 }); F.box(-.02, .8, .262, .04, .76, .02, 0xB84A08, s());
  F.cyl(0, 2.13, -.01, .41, .39, .24, OR, 14, s(8)); F.sfe(0, 2.36, -.01, .39, OR, s(8), 1, .5, 1, 12, 6); F.box(-.3, 2.13, .3, .6, .06, .32, OR, s(8)); F.cyl(0, 2.18, -.01, .425, .42, .07, G, 14, s(8));
  // paletta tonda: a riposo pende dalla mano, col braccio in alto sta sopra la testa
  F.cyl(.52, .6, .05, .035, .035, .36, w, 7, br); const q = [PI / 2, 0, 0], d = (r, h, c) => F.cyl(.52, .36 - h / 2, .05, r, r, h, c, 22, { ...br, q }); d(.34, .07, R); d(.3, .085, w); d(.27, .1, R);
  const t = 'STOP', k = .029, L = (t.length * 4 - 1) * k; for (const v of [1, -1]) { let X = -L / 2; for (const l of t) { const g = GLIFI[l]; for (let i = 0; i < 15; i++) if (g[i] === '1') { const x = X + i % 3 * k, y = 2.5 * k - floor(i / 3) * k; F.box(.52 + (v > 0 ? x : -x - k), .36 - y, .05 - v * .055 - .01, k, k, .02, w, br); } X += 4 * k; } }
  return F.geo();
}
const pallina = () => { const F = new Forma(); F.slot = 1; F.sfe(0, 0, 0, .24, 0xffffff, { s: 1 }, 1, 1, 1, 12, 8); F.cyl(0, -.05, 0, .245, .245, .1, 0xC7202A, 14, { s: 0 }); return F.geo(); };

export class Scuole {
  constructor(x) { Object.assign(this, x); this.S = []; this.G = []; this.gu = []; this.piano = null; this.t = 0; this.pr = .5; this.dv = gente(this.sc, 8, divisa()); for (let i = 0; i < 8; i++) this.dv.nuovo(0xffffff); this.dv.q.count = 0; this.pa = new Attori(this.sc, pallina(), 6); for (let i = 0; i < 6; i++) this.pa.nuovo(0xffffff); this.pa.q.count = 0; this.V.SC = this; this.bus = new Scuolabus(this); this.sincronizza(); }
  suono(x, z, r = 75) { const s = this.snd; return s?.c && s.ok?.() && hypot(x - this.cx, z - this.cz) < r ? s.c.currentTime : 0; }
  fischio(z) { const t = this.suono(z.x, z.z, 70), s = this.snd, c = s?.c; if (!t) return; const o = c.createOscillator(), l = c.createOscillator(), lg = c.createGain(), g = c.createGain(); o.type = 'sine'; o.frequency.value = 2150; l.frequency.value = 34; lg.gain.value = 120; l.connect(lg); lg.connect(o.frequency); g.gain.value = 0; for (const [a, d] of [[.02, .13], [.24, .3]]) { g.gain.setValueAtTime(0, t + a); g.gain.linearRampToValueAtTime(.035, t + a + .03); g.gain.setValueAtTime(.035, t + a + d - .05); g.gain.linearRampToValueAtTime(0, t + a + d); } o.connect(g); g.connect(s.fx.g); o.start(t); l.start(t); o.stop(t + .7); l.stop(t + .7); o.onended = () => { o.disconnect(); l.disconnect(); lg.disconnect(); g.disconnect(); }; }
  campanella(S) { const t = this.suono(S.f.x, S.f.z, 90), s = this.snd; S.ding = 3; if (t) for (let i = 0; i < 6; i++) s.suona(s.fx, 'k', i % 2 ? 83 : 86, t + .02 + i * .16, .07 - i * .006, 1); }

  // ---- quando la città cambia ----
  sincronizza() {
    const { V, C } = this, P = V.P, vec = new Map(this.S.map(s => [s.o, s])); this.S = C.vivi.filter(o => SCUOLE.test(o.t) && !o.volo && C.collegato(o)).map(o => { const s = vec.get(o) || { o, dentro: 0, ric: 0 }; s.f = V.fronteDi(o); s.q = V.telaio(o); s.c = CORTILI[o.t]; s.pic = o.t === 'asilo'; return s; });
    const ok = new Set(this.S), vivo = new Set(P); for (const g of this.G.slice()) { g.M = g.M.filter(p => vivo.has(p)); g.K = g.K.filter(p => vivo.has(p)); if (g.ad && !vivo.has(g.ad)) g.ad = null; if (g.coda && !vivo.has(g.coda)) g.coda = null; if (!ok.has(g.S) || !vivo.has(g.L) && g.att) this.sciogli(g); } for (const p of P) if (p.sg && !ok.has(p.sg)) this.libera(p);
    this.sicurini();
  }
  // ogni scuola con le strisce vicine ha il suo sicurino
  sicurini() {
    const { V, C } = this, M = new Map(); for (const S of this.S) { let b = null, m = 17; for (const z of V.ZE.M.values()) { const d = hypot(z.x - S.f.x, z.z - S.f.z); if (d < m && !M.has(z) && this.arriva2(z, S.f)) { m = d; b = z; } } if (b) M.set(b, S); }
    for (const g of this.gu.slice()) if (M.get(g.z) !== g.S || !V.P.includes(g.p)) this.congeda(g); for (const z of V.ZE.M.values()) if (!this.gu.some(g => g.z === z)) { z.gu = 0; z.aperto = z.ferma = 0; }
    for (const [z, S] of M) { const g = this.gu.find(g => g.z === z); if (g) { this.posti(g); continue; } let L = V.P.filter(p => p.eta === 'adulto' && !p.lav && !p.cura && !p.sg && !p.ev); if (!L.length) L = V.P.filter(p => p.eta === 'anziano' && !p.lav && !p.sg && !p.ev); if (!L.length) continue; const p = L.sort((a, b) => hypot(a.hx - z.x, a.hz - z.z) - hypot(b.hx - z.x, b.hz - z.z))[0], n = { z, S, p, st: '', t: 0 }; p.lav = { t: 'vigile', virt: 1, id: 'vig' + z.k, x: z.x, z: z.z, n: q => q.don ? 'Addetta alle strisce' : 'Sicurino del traffico' }; this.gu.push(n); this.posti(n); if (!(C.st.sic > 1) && this.pronto?.()) { C.st.sic = (C.st.sic || 0) + 1; this.avviso(`${p.nome} aiuta i bambini alle strisce`, 3600); } }
    const o = this.gu.length, k = M.size + '|' + o; C.vig = M.size ? { n: M.size, o, chi: this.gu.map(g => g.p.nome) } : null; if (k !== this.kv) { this.kv = k; C._imp = (C._imp || 0) + 1; C.um = null; }
  }
  arriva2(z, f) { if (abs(z.y - f.y) > 2.4) return false; const r = this.V.C.percorso(z.x, z.z, f.x, f.z, z.y, f.y); if (!r) return false; let l = 0; for (let i = 1; i < r.length; i++) l += hypot(r[i].x - r[i - 1].x, r[i].z - r[i - 1].z); return l < 40; }
  // posto sul marciapiede dalla parte della scuola, e posto in mezzo alla strada
  posti(g) { const z = g.z, f = g.S.f, l = z.as === 1 ? (f.z < z.z ? -1 : 1) : (f.x < z.x ? -1 : 1), a = z.as === 1 ? l : -l, P = (u, v) => z.as === 1 ? [z.x + u, z.z + v] : [z.x + v, z.z + u]; g.A = P(a * 2.15, l * 2.45); g.B = P(a * 1.5, 0); const c = P(0, 0); g.ra = atan2(c[0] - g.A[0], c[1] - g.A[1]); g.rb = atan2(c[0] - g.B[0], c[1] - g.B[1]); }
  congeda(g) { const i = this.gu.indexOf(g); if (i >= 0) this.gu.splice(i, 1); g.z.gu = 0; g.z.aperto = g.z.ferma = 0; const p = g.p; if (p.lav?.virt) p.lav = null; this.libera(p); }
  libera(p) { p.mio = null; if (p.segue === FAM || p.segue?.scu === p) p.segue = null; if (p.v1) { p.v = p.v1; p.v1 = 0; } const d = p.sg; p.sg = p.sf = null; p.ok = 0; p.vig = 0; if (p.co & K.zaino) p.coT = 0; if (d && p.dentro && p.tipo === 'scuola') { p.tipo = 'casa'; p.meta = null; p.att = 2; } else if (!p.dentro) { p.rotta = null; p.posa = 0; p.att = rnd(.2, .8); p.meta = null; } }
  prendi(p, S, mio) { const V = this.V; if (p.ch > 0) p.ch = 0; p.tene = 0; p.sor = 0; for (const b of V.P) if (b.segue === p) { b.segue = null; b.att = .8; b.meta = null; } p.segue = FAM; p.sg = S; p.mio = mio; }

  // ---- il giorno ----
  passo(dt, h, cam) {
    this.t += dt; this.cx = cam.x; this.cz = cam.z; if (!this.S.length) { this.pa.q.count = 0; return; }
    if ((this.pr -= dt) < 0) { this.pr = .5; this.orario(h); }
    for (const g of this.G) this.segna(g); if (this.bus.B.length) this.bus.passo(dt, h); this.palle(dt);
  }
  orario(h) {
    const V = this.V; if (h < 6.5 || h > 15) { if (this.piano) this.chiudi(); } else if (!this.piano && h < ORA.fine - .3) this.pianifica(h);
    for (const g of this.G.slice()) { if (g.st === 0 && h >= g.ora) this.parte(g); if (g.st && (g.t = (g.t || 0) + .5) > 170) this.sciogli(g, 1); }
    for (const S of this.S) this.scuola(S, h);
    for (const g of this.gu) this.turno(g, h); if (this.gu.length < this.S.length && (this.rc = (this.rc || 0) + 1) > 12) { this.rc = 0; this.sicurini(); } void V;
  }
  chiudi() { this.piano = null; this.bus.ferma(); for (const g of this.G.slice()) this.sciogli(g); for (const p of this.V.P) { p.comp = 0; p.gr = p.prest = null; if (p.sg && !p.vig) this.libera(p); } for (const S of this.S) S.fase = ''; }
  eta(p) { return p.anni ||= Math.round(4 + random() * 10); }
  casa(p) { const c = this.V.fronteDi(p.casa); return { x: c.px, z: c.pz, y: c.y, fx: c.x, fz: c.z, via: [[c.sx, c.sz]], int: 1, nome: 'a casa' }; }
  meta(S) { const f = S.f; return { k: 'scuola', o: S.o, x: f.px, z: f.pz, y: S.o.y + .2, fx: f.x, fz: f.z, int: 1, via: [[f.sx, f.sz]], nome: S.pic ? 'all’asilo' : 'a scuola' }; }
  lungo(a, b) { const r = this.V.C.percorso(a.x, a.z, b.x, b.z); if (!r) return 1e9; let l = 0; for (let i = 1; i < r.length; i++) l += hypot(r[i].x - r[i - 1].x, r[i].z - r[i - 1].z); return l; }
  // chi va dove, con chi e a che ora si parte
  pianifica(h) {
    const V = this.V, K2 = V.P.filter(p => p.eta === 'bimbo' && !p.ev); this.piano = { K: K2 }; const as = this.S.filter(s => s.pic), gr = this.S.filter(s => !s.pic), per = new Map();
    for (const p of K2) { const a = this.eta(p), L = a < 6 ? as : gr.length ? gr : []; p.scu = null; if (!L.length) continue; const f = V.fronteDi(p.casa); let b = null, m = 1e8; for (const S of L) { const d = this.lungo(f, S.f); if (d < m) { m = d; b = S; } } if (!b) continue; p.scu = b; p.scl = m; (per.get(b) || per.set(b, []).get(b)).push(p); }
    for (const [S, L] of per) { S.K = L; if (h > ORA.tardi) { for (const p of L) this.subito(p, S); continue; } const lon = L.filter(p => p.scl > LONTANO && this.bus.puo(S, p)); if (lon.length) this.bus.mattina(S, lon, h); this.gruppi(S, lon.length ? L.filter(p => !lon.includes(p)) : L, h); S.bus = lon; }
  }
  subito(p, S) { if (p.sg) return; if (p.dentro && p.vis < .1 && p.tipo !== 'bus') { this.prendi(p, S, null); this.entra(p); } else if (!p.segue && !p.coda && !p.gio) { const m = this.meta(S), qui = () => S.fase === 'prima' || S.fase === 'file' ? this.cortile(p, S) : this.entra(p); m.int = 0; m.ev = qui; if (this.V.vai(p, 'scuola', m)) { const r = p.rotta; this.prendi(p, S, (q, dt) => q.rotta ? this.V.cammina(q, dt, 0) : qui()); p.rotta = r; this.zaino(p); p.sf = 'arriva'; } } }
  grande(p, S) { return p && !p.morto && p.eta !== 'bimbo' && !p.sg && !p.ev && !p.lav?.virt && p.dentro && p.tipo === 'casa' && (!p.segue || p.segue.dentro) && !(p.lav && QUI(p, S)); }
  gruppi(S, L, h) {
    const V = this.V, usati = new Set(), resto = []; L.sort((a, b) => b.scl - a.scl); const gen = p => [p.gen, p.gen?.coppia].find(a => a && !usati.has(a) && this.grande(a, S));
    const nu = (tipo, k, ad, coda) => { const n = k.length, D = max(...k.map(p => p.scl)), g = { S, tipo, K: k, M: [], L: null, ad, coda, st: 0, ora: max(h, ORA.via, ORA.camp - .2 - (D / 1.35 + n * 3.2) / 59.3) + random() * .03 }; for (const p of k) p.gr = g; for (const a of [ad, coda]) if (a) { usati.add(a); a.prest = g; } this.G.push(g); return g; };
    for (const p of L) { if (p.segue && p.segue !== FAM) { p.segue = null; } const a = gen(p); if (a && (p.scl < 1e7) && this.G.filter(g => g.S === S && g.tipo === 'mano').length < L.length * .3 && random() < (this.eta(p) < 9 ? .34 : .08)) nu('mano', [p], a); else resto.push(p); }
    while (resto.length) { const a = resto.shift(), k = [a], ma = S.pic ? 5 : 6; for (let i = 0; i < resto.length && k.length < ma; i++) { const b = resto[i]; if (hypot(b.hx - a.hx, b.hz - a.hz) < 46 || resto.length < 2) { k.push(b); resto.splice(i--, 1); } } const pic = S.pic || k.some(p => this.eta(p) < 8), n = k.length; let ad = null, coda = null; if (pic) { const A = V.P.filter(p => !usati.has(p) && this.grande(p, S)).sort((u, v) => hypot(u.hx - a.hx, u.hz - a.hz) + (k.some(c => c.gen === u || c.gen === u.coppia) ? -30 : 0) - hypot(v.hx - a.hx, v.hz - a.hz) - (k.some(c => c.gen === v || c.gen === v.coppia) ? -30 : 0)).filter(u => hypot(u.hx - a.hx, u.hz - a.hz) < 90); ad = A[0] || null; coda = n > 2 ? A[1] || null : null; } if (!ad) k.sort((u, v) => this.eta(v) - this.eta(u)); nu(ad ? 'pedibus' : 'amici', k, ad, coda); }
  }

  // ---- camminare in gruppo ----
  parte(g) {
    const V = this.V; g.st = 1; g.t = 0; g.att = 1; g.tr = []; g.len = 0; g.M = []; { const ok = p => !p.sg && !p.ev && p.dentro && p.tipo === 'casa', via = g.K.filter(p => !p.morto && !ok(p)); g.K = g.K.filter(p => !p.morto && ok(p)); for (const p of via) { p.gr = null; this.subito(p, g.S); } } if (!g.K.length) return this.sciogli(g); if (g.ad && !this.grande(g.ad, g.S)) g.ad = null; if (g.coda && !this.grande(g.coda, g.S)) g.coda = null; if (!g.ad) { if (g.tipo !== 'amici' || g.coda) g.tipo = 'amici'; g.coda = null; } const L = g.L = g.ad || g.K[0]; g.T = g.K.slice().sort((a, b) => b.scl - a.scl); if (!g.ad) g.T = [L, ...g.T.filter(p => p !== L)];
    this.prendi(L, g.S, (p, dt) => this.guida(g, p, dt)); L.v1 = L.v; L.v = g.tipo === 'amici' ? 1.5 : 1.38; L.sf = 'guida'; if (!g.ad) { this.zaino(L); g.T.shift(); } if (g.coda) { this.prendi(g.coda, g.S, (p, dt) => this.dietro(g, p, dt)); g.coda.a0 = 0; g.coda.sf = 'coda'; }
    g.fare = g.tipo === 'mano' ? 'porta ' + g.K[0].nome + (g.S.pic ? ' all’asilo' : ' a scuola') : g.ad ? 'guida il pedibus' : 'va a scuola con gli amici'; if (g.tipo === 'mano') { const b = g.T.shift(); this.prendi(b, g.S, (p, dt) => this.mano(g, p, dt)); this.zaino(b); b.sf = 'mano'; b.segue = L; if (b.dentro) b.x = L.x; } this.tappa(g); void V;
  }
  zaino(p) { p.co = K.zaino; p.coT = this.V.t + 900; }
  // prossima casa, oppure il cancello
  tappa(g) {
    const V = this.V, L = g.L; for (; g.T.length;) { const b = g.T[0], f = V.fronteDi(b.casa); if (b.morto || b.sg && b.gr !== g || g.giu && b === L) { g.T.shift(); continue; } if (V.vai(L, 'accompagna', { x: f.x, z: f.z, fx: f.x, fz: f.z, via: [], nome: 'a prendere ' + b.nome, ev: () => { g.fer = .2; g.ca = b; } })) { this.fine(L, g); g.pros = b; return; } g.T.shift(); if (!g.giu) b.gr = null; }
    const f = g.S.f; g.pros = null; if (g.giu) return this.sciogli(g, 1); if (!V.vai(L, 'accompagna', { x: f.x, z: f.z, fx: f.x, fz: f.z, via: [], nome: g.S.pic ? 'all’asilo' : 'a scuola', ev: () => this.arriva(g) })) return this.sciogli(g, 1); this.fine(L, g);
  }
  fine(L, g) { L.segue = FAM; L.fare = g.fare; if (L.eta === 'bimbo') L.co |= K.zaino; }
  // la scia di chi guida: gli altri ci camminano sopra, in fila
  segna(g) { const L = g.L; if (!g.st || !L || L.dentro) return; const T2 = g.tr, u = T2[T2.length - 1], d = u ? hypot(L.x - u.x, L.z - u.z) : 9; if (!u) T2.push({ x: L.x, z: L.z, s: 0 }); else if (d > .22) { g.len += min(d, 2); T2.push({ x: L.x, z: L.z, s: g.len }); if (T2.length > 120) T2.splice(0, 30); } }
  sullaScia(g, s) { const T2 = g.tr; if (!T2?.length) return null; let i = T2.length - 1; while (i > 0 && T2[i].s > s) i--; const a = T2[i], b = T2[i + 1] || a, l = b.s - a.s || 1, f = lim((s - a.s) / l, 0, 1); return { x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f, dx: (b.x - a.x) / l, dz: (b.z - a.z) / l }; }
  guida(g, p, dt) {
    const V = this.V; if (g.ca) { const b = g.ca; V.fermo === 0; this.sta(p, dt, b.x, b.z); g.fer -= dt; const c = b.sf === 'soglia' && b.pr; if (g.giu) { if (g.fer < 0) { g.ca = null; this.aCasa(b, g); g.T.shift(); this.tappa(g); } } else if (c || (g.w = (g.w || 0) + dt) > 6) { g.ca = null; g.w = 0; g.T.shift(); if (b.sf === 'soglia') this.unisci(g, b); while (g.T[0]?.casa === b.casa && g.T[0].sf === 'soglia' && g.T[0].pr) this.unisci(g, g.T.shift()); this.tappa(g); } return; }
    if (p.rotta) { p.att = 3; if (p.asp > 0) p.bt = 0; V.cammina(p, dt, V.meteo.k > .4 && !V.meteo.neve); const b = g.pros; if (b && !g.giu && !b.sf && !b.sg) { const f = V.fronteDi(b.casa); if (hypot(p.x - f.x, p.z - f.z) < 17) { let n = 0; for (const q of g.T) if (q.casa === b.casa && !q.sf && !q.sg) { q.po = n++; this.soglia(g, q); } } } } else if (!g.ca && g.st === 1) { p.mo = 0; p.f += dt; if ((g.w2 = (g.w2 || 0) + dt) > 3) { g.w2 = 0; this.tappa(g); } }
  }
  // esce di casa e aspetta sul vialetto
  soglia(g, b) { const f = this.V.fronteDi(b.casa), po = b.po || 0, of = [0, .6, -.6][po % 3]; b.po = 0; this.esce(b, f); this.prendi(b, g.S, (p, dt) => { if (!p.us) { if (this.va(p, f.sx, f.sz, 1.7, dt, .3)) p.us = 1; } else if (this.va(p, f.x - sin(f.a) * (.95 + floor(po / 3) * .7) + cos(f.a) * of, f.z - cos(f.a) * (.95 + floor(po / 3) * .7) - sin(f.a) * of, 1.7, dt)) { if (!p.pr) p.cia = 1.3; p.pr = 1; this.sta(p, dt, g.L.x, g.L.z); } }); b.pr = b.us = 0; b.sf = 'soglia'; b.fare = 'aspetta gli amici per la scuola'; this.zaino(b); }
  esce(p, f) { if (!p.dentro) return; p.dentro = 0; p.x = f.px; p.z = f.pz; p.y = f.y; p.ry = f.a; p.rotta = null; p.trac = null; p.posa = 0; p.vr = 0; p.vis = 0; }
  unisci(g, b) { b.a0 = max(0, g.len - .4); g.M.push(b); b.sf = 'fila'; b.mio = (p, dt) => this.dietro(g, p, dt); b.fare = g.ad ? 'va a scuola con il pedibus' : 'va a scuola con gli amici'; if (g.S.pic) b.fare = 'va all’asilo con il pedibus'; }
  dietro(g, p, dt) {
    const V = this.V, am = g.tipo === 'amici', i = p === g.coda ? g.M.length : g.M.indexOf(p), D = am ? 1.05 * (floor(i / 2) + 1) : 1 + i * .92 + (p === g.coda ? .25 : 0), s = g.len - D; if (p.dentro) { if (s > .3) this.esce(p, V.fronteDi(p.casa)); else return; } if (s < p.a0) return this.sta(p, dt, g.L.x, g.L.z);
    const q = this.sullaScia(g, s); if (!q) return; const la = am && i < 9 && g.M.length > 1 ? (i % 2 ? .36 : -.3) : 0, X = q.x - q.dz * la, Z = q.z + q.dx * la, d = hypot(X - p.x, Z - p.z); if (d > 5) p.a1 = (p.a1 || 0) + dt; else p.a1 = 0; if (p.a1 > 20) { p.x = X; p.z = Z; p.a1 = 0; p.vis = 0; }
    const v = d < .05 ? 0 : min(d / dt, lim((g.L.mo ? g.L.vr * .9 : 0) + (d - .1) * 2, 0, 2.9)); this.muovi(p, X, Z, v, d, dt); if (v < .1 && (q.dx || q.dz)) p.ry += ang(atan2(q.dx, q.dz), p.ry) * min(1, dt * 4); this.strada(p);
  }
  mano(g, p, dt) { const L = g.L; p.segue = L; p.fine = 99; p.lato = -1; this.V.segui(p, dt); if (!p.dentro) this.strada(p); p.fare = 'va ' + (g.giu ? 'a casa' : g.S.pic ? 'all’asilo' : 'a scuola') + ' con ' + L.nome; }
  // chi è in mezzo alla strada: le auto lo vedono
  strada(p) { const V = this.V; if (!V.corsia(p.x, p.z, p.y)) { p.ok = 0; return; } p.ok = 1; V.tra.push(p); const s = V.C.strA(p.x, p.z, p.y); if (s) V.ZE.passa(chiave(V.C, s)); }
  muovi(p, X, Z, v, d, dt) { if (v > 0 && d > .001) { const s = min(d, v * dt); p.x += (X - p.x) / d * s; p.z += (Z - p.z) / d * s; p.f += s * (v > 2.3 ? 2.8 : 3.3) / p.sc; if (d > .12) p.ry += ang(atan2(X - p.x, Z - p.z), p.ry) * min(1, dt * 8); } p.vr = v; p.mo = v > .2 ? 1 : 0; p.posa = v > 2.3 ? 5 : 0; p.f += dt * .4; this.suolo(p, dt); }
  suolo(p, dt) { const C = this.V.C, o = C.chi.get((floor(p.x) + 50000) * 100000 + floor(p.z) + 50000), c = C.suolo(p.x, p.z, p.y), y = o && DEF[o.t].tipo === 'ed' ? max(c, o.y + .2) : c; p.y += (y - p.y) * min(1, dt * 9); }
  va(p, X, Z, v, dt, t = .1) { const d = hypot(X - p.x, Z - p.z); if (d < t) return true; this.muovi(p, X, Z, min(v, d / dt), d, dt); return false; }
  sta(p, dt, gx, gz, posa = 0) { p.mo = 0; p.vr = 0; p.posa = posa; p.f += dt; if (gx !== undefined && hypot(gx - p.x, gz - p.z) > .2) p.ry += ang(atan2(gx - p.x, gz - p.z), p.ry) * min(1, dt * 5); this.suolo(p, dt); }
  // davanti al cancello: i bambini entrano nel cortile, i grandi salutano
  arriva(g) {
    const S = g.S, B = [...g.M, ...(g.ad ? [] : [g.L]), ...g.K.filter(p => p.sf === 'mano')]; g.st = 2; for (const p of B) { if (p.segue && p.segue !== FAM) p.segue = FAM; if (p.v1) { p.v = p.v1; p.v1 = 0; } p.mano = 0; this.cortile(p, S); } for (const a of [g.ad, g.coda]) if (a && a.sg) { a.cia = 2; this.saluta(a, S); } this.togliG(g); S.arr = (S.arr || 0) + B.length;
  }
  saluta(a, S) { let t = 2.2; a.mio = (p, dt) => { this.sta(p, dt, S.f.px, S.f.pz); if ((t -= dt) < 0) { this.libera(p); p.att = .3; } }; a.fare = 'saluta i bambini'; if (random() < .6) this.V.em(a, 'cuore', 2.2); }
  togliG(g) { const i = this.G.indexOf(g); if (i >= 0) this.G.splice(i, 1); for (const p of g.K) if (p.gr === g) p.gr = null; g.st = 2; }
  sciogli(g, ok) { this.togliG(g); for (const p of [g.L, g.coda, ...g.M, ...g.K]) { if (!p || !p.sg || p.sf === 'dentro' || p.sf === 'corte' || p.sf === 'casa') continue; const gr = p.scu, fuori = !p.dentro; this.libera(p); if (p.eta === 'bimbo' && fuori && !p.morto) { if (g.giu) this.aCasa(p); else if (gr && ok) this.subito(p, gr); } } }

  // ---- cortile, lezione, ricreazione ----
  corte(S, u, v) { const r = S.c.r; return S.q.b(r[0] + r[2] * u, r[1] + r[3] * v); }
  posto(S, i) { const F = S.c.f, n = F.length; return S.q.b(F[i % n], S.c.z0 + floor(i / n) * .8); }
  cortile(p, S) { p.sg = S; p.sf = 'corte'; p.segue = FAM; p.rotta = null; p.meta = null; p.dove = null; p.fare = 'aspetta la campanella'; p.ti = rnd(0, 1); p.mio = (q, dt) => this.nelCortile(S, q, dt); p.fila = -1; p.passa = 0; }
  nelCortile(S, p, dt) {
    if (S.fase === 'suona' || S.fase === 'rientra' || S.fase === 'file') { if (p.fila < 0) { p.fila = S.nf = (S.nf || 0) + 1; p.fila--; p.dove = null; p.passa = S.c.r[1] > 11 && hypot(p.x - S.f.x, p.z - S.f.z) > 3 ? 1 : 0; } if (S.fase === 'file' || S.en === undefined || p.fila >= S.en) { if (p.passa) { const [a, b] = S.q.b(...S.c.v); if (this.va(p, a, b, 1.9, dt, .5)) p.passa = 0; return; } const [x, z] = this.posto(S, p.fila - floor(max(0, (S.en || 0)) / S.c.f.length) * S.c.f.length); if (this.va(p, x, z, 1.9, dt)) this.sta(p, dt, S.f.px, S.f.pz); p.fare = 'è in fila per entrare'; return; } const f = S.f; if (!p.ent) { if (this.va(p, f.sx, f.sz, 1.5, dt, .25)) p.ent = 1; } else if (this.va(p, f.px, f.pz, 1.4, dt, .2)) { p.ent = 0; this.entra(p); } return; }
    // gioco libero: corse, salti, chiacchiere, palla
    if (S.palla?.chi === p || S.palla?.a === p) { const b = S.palla.chi === p ? S.palla.a : S.palla.chi; this.sta(p, dt, b?.x, b?.z, 0); p.fare = 'gioca a palla'; return; }
    if (!p.dove) { const [x, z] = this.corte(S, random(), random()); p.dove = [x, z]; p.cor2 = random() < .55 ? 2.9 : 1.5; } if (p.ti > 0) { p.ti -= dt; this.sta(p, dt, p.gx, p.gz, p.pg || 0); if (p.ti <= 0) p.dove = null; return; }
    if (this.va(p, ...p.dove, p.cor2, dt, .25)) { const A = S.in.filter(q => q !== p && q.sf === 'corte'), q = A.length ? cas(A) : null; p.pg = cas([8, 8, 0, 18, 3]); p.gx = q?.x ?? S.f.px; p.gz = q?.z ?? S.f.pz; p.ti = p.pg ? rnd(1, 2.4) : rnd(2, 4); p.fare = S.fase === 'ric' ? cas(['gioca in cortile', 'salta a campana', 'gioca a prendersi', 'mangia la merenda']) : 'gioca prima della campanella'; if (random() < .22) this.V.em(p, cas(['stella', 'nota', 'cuore']), 1.6); }
  }
  entra(p) { const S = p.sg, f = S.f; p.dentro = 1; p.sf = 'dentro'; p.tipo = 'scuola'; p.meta = this.meta(S); p.rotta = null; p.trac = null; p.mio = null; p.segue = null; p.x = f.px; p.z = f.pz; p.posa = 0; p.mo = 0; p.att = 99; p.co = 0; p.coT = 0; p.fila = -1; p.fare = S.pic ? 'è all’asilo' : 'è a scuola'; }
  scuola(S, h) {
    const K2 = this.piano ? (S.K || []).filter(p => !p.morto && p.scu === S) : []; S.in = K2.filter(p => p.sg === S && (p.sf === 'corte' || p.sf === 'dentro')); for (const p of K2) if (p.sg === S && p.sf === 'arriva' && (p.dentro || h > ORA.fine)) this.libera(p); for (const p of S.in) if (p.sf === 'dentro') { p.att = 99; if (!p.dentro || p.tipo !== 'scuola') { this.libera(p); } else if (random() < .04) p.fare = S.pic ? cas(['gioca all’asilo', 'fa il riposino all’asilo', 'dipinge all’asilo']) : cas(LEZ); }
    const co = S.in.filter(p => p.sf === 'corte'), fa = f => { S.fase = f; S.nf = 0; S.en = undefined; for (const p of co) { p.fila = -1; p.ent = 0; } };
    if (!K2.length) { S.fase = ''; return; } const via = this.G.some(g => g.S === S && !g.giu) || this.bus.B.some(b => b.S === S && !b.giu && b.st !== 9);
    if (!S.fase) { if (h < ORA.ric0 - .1) S.fase = h > ORA.tardi ? 'lezione' : 'prima'; else if (h < ORA.fine) S.fase = 'lezione2'; else return; }
    if (S.fase === 'prima') { if (h > ORA.camp - .12 && (!via || h > ORA.tardi)) fa('file'); else if (h > ORA.tardi) fa('file'); }
    else if (S.fase === 'file') { if (h > ORA.camp) { S.fase = 'suona'; this.campanella(S); S.en = 0; } }
    else if (S.fase === 'suona' || S.fase === 'rientra') { S.en = (S.en || 0) + 1; if (!co.length) S.fase = S.fase === 'suona' ? 'lezione' : 'lezione2'; }
    else if (S.fase === 'lezione') { if (co.length) { S.fase = 'suona'; S.en = 0; S.nf = 0; } else if (h > ORA.ric0 && h < ORA.ric1 && this.V.meteo.k < .35) { this.campanella(S); S.fase = 'ric'; } else if (h >= ORA.ric1) S.fase = 'lezione2'; else this.ritardi(S, K2, h); }
    else if (S.fase === 'ric') { const d = S.in.filter(p => p.sf === 'dentro'); for (const p of d.slice(0, 2)) this.fuori(p, S); if (h > ORA.ric1 || this.V.meteo.k > .5) { for (const p of d) p.att = 99; if (co.length) { fa('rientra'); this.campanella(S); S.en = -4; } else S.fase = 'lezione2'; } else if (!S.palla && co.length > 3 && !d.length) this.lancia(S, co); }
    else if (S.fase === 'lezione2') { if (co.length) { S.fase = 'rientra'; S.en = 0; } if (h > ORA.fine - .22 && !S.ch) { S.ch = 1; this.ritorni(S); } if (h > ORA.fine) { S.fase = 'esce'; S.ch = 0; S.ua = h; this.campanella(S); } else if (h < ORA.fine - .4) this.ritardi(S, K2, h); }
    else if (S.fase === 'esce') { const d = S.in.filter(p => p.sf === 'dentro'); for (const p of d.slice(0, 2)) { this.fuori(p, S); p.fare = 'è appena uscit' + (p.don ? 'a' : 'o') + ' da scuola'; this.zaino(p); } for (const g of this.G.slice()) if (g.S === S && g.giu && g.st === 0) this.torna(g, h - S.ua, d.length); if (h > 13.6 || !S.in.length && !this.G.some(g => g.S === S) && !this.bus.B.some(b => b.S === S && b.st !== 9)) { for (const p of S.in) { this.libera(p); this.aCasa(p); } S.fase = 'finita'; } }
    else if (S.fase === 'finita' && h < 14.9) for (const p of S.in) { this.libera(p); this.aCasa(p); }
  }
  ritardi(S, K2, h) { for (const p of K2) if (!p.sg && !p.gr && h > ORA.tardi - .1) { this.subito(p, S); break; } }
  fuori(p, S) { const f = S.f; p.dentro = 0; p.x = f.px; p.z = f.pz; p.y = S.o.y + .2; p.ry = f.a; p.vis = 0; p.vr = 0; this.cortile(p, S); p.sg = S; p.ti = 0; const c = S.q.b(...S.c.v), m = p.mio; let k = 0; p.mio = (q, dt) => { if (k === 0) { if (this.va(q, f.sx, f.sz, 1.9, dt, .3)) k = 1; } else if (this.va(q, c[0] + sin(q.v * 99) * .5, c[1], 2.4, dt, .4)) { q.mio = m; } }; p.fare = 'esce in cortile'; }
  // ---- palla: due bambini se la passano, poi tocca ad altri ----
  lancia(S, co) { const L = co.filter(p => !(p.ti > 0) || 1).slice(), a = cas(L), b = cas(L.filter(p => p !== a)); if (!a || !b) return; S.palla = { chi: a, a: b, k: 0, att: .5, n: 0, x: a.x, z: a.z, y: a.y }; }
  palle(dt) {
    let n = 0; for (const S of this.S) { const b = S.palla; if (!b) continue; const ok = p => p && !p.morto && p.sg === S && p.sf === 'corte'; if (S.fase !== 'ric' || !ok(b.chi) || !ok(b.a)) { S.palla = null; continue; } const A = b.chi, B = b.a, ma = p => [p.x + sin(p.ry) * .55, p.y + .25, p.z + cos(p.ry) * .55];
      if (b.att > 0) { b.att -= dt; const [x, y, z] = ma(A); b.x += (x - b.x) * min(1, dt * 9); b.z += (z - b.z) * min(1, dt * 9); b.y += (y - b.y) * min(1, dt * 9); if (b.att <= 0) { b.k = 0; b.da = [b.x, b.y, b.z]; b.d = max(.6, hypot(B.x - b.x, B.z - b.z) / 7); } } else { b.k += dt / b.d; const [x, y, z] = ma(B), k = min(1, b.k); b.x = b.da[0] + (x - b.da[0]) * k; b.z = b.da[2] + (z - b.da[2]) * k; b.y = b.da[1] + (y - b.da[1]) * k + sin(k * PI) * b.d * 1.5; b.r = (b.r || 0) + dt * 9; if (k >= 1) { b.n++; b.chi = B; b.att = rnd(.35, .9); const L = S.in.filter(p => p !== B && p.sf === 'corte'); b.a = b.n % 3 || !L.length ? A : cas(L); } }
      if (n < 6) this.pa.metti(n++, b.x, b.y, b.z, 0, 1, 0, 0, b.r || 0); } this.pa.q.count = n; if (n) this.pa.fine();
  }
  // ---- uscita: qualcuno aspetta al cancello, poi si torna a casa insieme ----
  ritorni(S) {
    const V = this.V, B2 = (S.bus || []).filter(p => S.in.includes(p)), K2 = S.in.filter(p => !B2.includes(p)), fatti = new Set(), libero = a => a && !a.morto && a.eta !== 'bimbo' && !a.sg && !a.ev && !a.segue && !a.coda && !a.gio && !(a.ch > 0) && !a.meta?.ev && !a.lav?.virt && !(a.tipo === 'lavoro' && a.dentro) && !a.cane?.gui && a.tipo !== 'bus';
    const nu = (tipo, K3, ad) => { const g = { S, tipo, K: K3, M: [], ad, coda: null, L: null, st: 0, ora: 99, giu: 1 }; for (const p of K3) { p.gr = g; fatti.add(p); } this.G.push(g); if (ad) { const i = this.G.length % 8, f = S.f, s = (i % 2 ? 1 : -1) * (1.5 + floor(i / 2) * 1.1), x = f.x + cos(f.a) * s, z = f.z - sin(f.a) * s; if (V.vai(ad, 'aspetta', { x, z, fx: x, fz: z, via: [], nome: 'a prendere i bambini', ev: () => { ad.qui = 1; } })) { const r = ad.rotta; this.prendi(ad, S, (p, dt) => p.rotta ? V.cammina(p, dt, 0) : (this.sta(p, dt, f.px, f.pz), p.fare = 'aspetta l’uscita da scuola')); ad.rotta = r; ad.qui = 0; ad.sf = 'aspetta'; ad.fare = 'va a prendere ' + (K3.length > 1 ? 'i bambini' : K3[0].nome); } else g.ad = null; } return g; };
    if (B2.length) this.bus.sera(S, B2); const us = new Set(), ge = p => [p.gen, p.gen?.coppia].find(a => libero(a) && !us.has(a)); for (const p of K2) if (this.eta(p) < 10 && random() < .5) { const a = ge(p); if (a) { us.add(a); nu('mano', [p], a); } } let R = K2.filter(p => !fatti.has(p)).sort((a, b) => b.scl - a.scl); while (R.length) { const a = R.shift(), k = [a]; for (let i = 0; i < R.length && k.length < 6; i++) if (hypot(R[i].hx - a.hx, R[i].hz - a.hz) < 46) k.push(...R.splice(i--, 1)); let ad = null; if (k.some(p => this.eta(p) < 7)) { ad = k.map(ge).find(Boolean) || V.P.find(p => libero(p) && !us.has(p) && hypot(p.x - a.hx, p.z - a.hz) < 60); if (ad) us.add(ad); } nu(ad ? 'pedibus' : 'amici', k, ad); }
  }
  torna(g, da, dentro) {
    g.K = g.K.filter(p => !p.morto && p.sg === g.S && (p.sf === 'corte' || p.sf === 'dentro')); if (!g.K.length) { if (g.ad?.sf === 'aspetta') this.libera(g.ad); return this.togliG(g); } if (g.K.some(p => p.sf === 'dentro' || p.dentro)) return; if (g.ad && (g.ad.sf !== 'aspetta' || !g.ad.qui) && da < .5) return; if (g.ad && !g.ad.qui) { if (g.ad.sf === 'aspetta') this.libera(g.ad); g.ad = null; } if (this.G.some(q => q !== g && q.S === g.S && q.giu && q.st === 1 && q.t < 3)) return; void dentro;
    const S = g.S, f = S.f; g.st = 1; g.att = 1; g.t = 0; g.tr = []; g.len = 0; const Q = g.K.slice().sort((a, b) => a.scl - b.scl), L = g.L = g.ad || Q[Q.length - 1]; g.T = Q.slice(); g.M = []; g.fare = g.tipo === 'mano' && g.ad ? 'porta a casa ' + g.K[0].nome : g.ad ? 'riporta a casa i bambini' : 'torna a casa con gli amici';
    for (const p of Q) { if (p === L) continue; if (g.ad && g.tipo === 'mano') { p.sf = 'mano'; p.segue = L; p.mio = (q, dt) => this.mano(g, q, dt); continue; } p.sf = 'fila'; p.a0 = -99; g.M.push(p); p.mio = (q, dt) => this.dietro(g, q, dt); p.fare = 'torna a casa'; } L.v1 = L.v; L.v = 1.45; L.sf = 'guida'; L.mio = (q, dt) => this.guida(g, q, dt); if (!g.ad) { this.zaino(L); L.trac = [{ x: f.x, z: f.z }]; } if (g.ad) this.V.em(L, 'cuore', 2); this.tappa(g);
    if (!g.ad && g.L.rotta === null) this.sciogli(g, 1);
  }
  // a casa: si mangia, si fanno i compiti, poi si gioca
  aCasa(p, g) { const V = this.V; if (g) { const i = g.M.indexOf(p); if (i >= 0) g.M.splice(i, 1); } if (p.sg) this.libera(p); p.gr = null; p.comp = ORA.comp + rnd(-.35, .2); if (g) p.cia = 1.2; if (!V.vai(p, 'casa', this.casa(p))) { p.att = 1; return; } p.fare = 'torna a casa'; }
  // chiamata dalla testa di ognuno: vero = ci penso io
  decide(p) {
    const h = this.V.ora; if (p.eta !== 'bimbo') { const g = p.prest; if (!g) return false; if (g.st || !this.G.includes(g) || h > ORA.tardi) { p.prest = null; return false; } if (p.dentro && p.tipo === 'casa') { p.att = 1.5; p.fare = 'si prepara per la scuola'; return true; } return h > g.ora - .5 && this.V.vai(p, 'casa', this.casa(p)); } if (!this.S.length || !(this.piano ? p.scu : h > 6.2 && h < 7)) return false;
    if (h > 6.2 && h < ORA.tardi + .1 || p.gr) { if (p.dentro && p.tipo === 'casa') { p.att = 1.5; p.fare = h < 7 ? 'fa colazione' : 'prepara lo zaino'; return true; } if (p.gr?.K && !p.gr.giu || h < 7) return this.V.vai(p, 'casa', this.casa(p)); }
    if (p.comp && h > 12 && h < p.comp) { if (p.dentro && p.tipo === 'casa') { p.att = 2; p.fare = h < 13.3 ? 'pranza a casa' : 'fa i compiti'; return true; } return this.V.vai(p, 'casa', this.casa(p)); } if (h > p.comp) p.comp = 0; return false;
  }

  // ---- il sicurino ----
  turno(g, h) {
    const p = g.p, V = this.V, z = g.z, S = g.S, serve = h > 7.05 && h < ORA.tardi + .1 && S.fase !== 'lezione' && S.fase !== 'suona' || h > ORA.fine - .25 && h < 13.8 && S.fase !== 'finita' && S.fase !== '' || this.G.some(q => q.S === S && q.st === 1);
    if (!this.piano || !S.K?.length) { if (p.vig && g.st === 'sta') this.smonta(g); return; }
    if (serve && !p.vig) { if (p.ev || p.ch > 0 || p.gio || p.coda || p.tipo === 'bus' || p.cane?.gui) { p.gio && (p.att = 0); return; } if (p.segue && p.segue !== FAM) p.segue = null; const [x, w] = g.A, m = { x, z: w, fx: x, fz: w, via: [], nome: 'alle strisce', ev: () => { g.st = 'sta'; g.t = 0; z.gu = 1; p.fare = 'aiuta i bambini ad attraversare'; } }; if (!V.vai(p, 'lavoro', m)) return; const r = p.rotta; this.prendi(p, null, (q, dt) => this.guardia(g, q, dt)); p.sg = null; p.rotta = r; p.vig = 1; g.st = 'va'; p.fare = p.don ? 'va al lavoro: addetta alle strisce' : 'va al lavoro: sicurino'; g.p1 = p.cool; }
    else if (!serve && p.vig && g.st === 'sta' && !z.ferma) this.smonta(g);
  }
  smonta(g) { const p = g.p; g.z.gu = 0; g.z.aperto = g.z.ferma = 0; p.vig = 0; g.st = ''; this.libera(p); p.cia = 1.5; }
  guardia(g, p, dt) {
    const V = this.V, z = g.z; g.t += dt; p.cool = 9; if (g.st === 'va') { if (p.rotta) V.cammina(p, dt, 0); else if (hypot(p.x - g.A[0], p.z - g.A[1]) > .4) this.va(p, ...g.A, 1.6, dt); return; }
    const su = () => { p.posa = 27; };
    if (g.st === 'sta') { if (this.va(p, ...g.A, 1.5, dt)) this.sta(p, dt, z.x + (z.x - g.A[0]) * (z.as === 1 ? 2 : 0), z.z + (z.as === 1 ? 0 : 1) * (z.z - g.A[1]) * 2); p.ry += ang(g.ra, p.ry) * min(1, dt * 2); if (z.req > 0 && g.t > 1.3) { g.w = (g.w || 0) + dt; if (g.w > .5) { g.st = 'alza'; g.t = 0; g.w = 0; g.tot = this.t; z.ferma = 1; this.fischio(z); } } else g.w = 0; }
    else if (g.st === 'alza') { this.sta(p, dt, z.x, z.z); su(); const l = V.ZE.libero(z); g.w = l ? (g.w || 0) + dt : 0; if (g.t > .9 && g.w > .35 || g.t > 14) { g.st = 'entra'; g.t = 0; g.w = 0; } }
    else if (g.st === 'entra') { V.tra.push(p); p.ok = 1; z.occ = .3; const a = this.va(p, ...g.B, 1.9, dt); su(); if (a || g.t > 3) { g.st = 'apre'; g.t = 0; z.aperto = 1; } }
    else if (g.st === 'apre') { V.tra.push(p); p.ok = 1; p.vr = .2; this.sta(p, dt); p.ry += ang(g.rb, p.ry) * min(1, dt * 5); su(); g.w = this.passano(z, p) || z.req > 0 ? 0 : (g.w || 0) + dt; z.occ = .3; if (g.w > 1.1 && g.t > 2 || g.t > 26) { z.aperto = 0; g.st = 'torna'; g.t = 0; } }
    else if (g.st === 'torna') { V.tra.push(p); p.ok = 1; z.occ = .3; const a = this.va(p, ...g.A, 1.8, dt); su(); if (z.req > 0 && this.t - g.tot < 28) { g.st = 'entra'; g.t = 0; return; } if (a && !this.passano(z, p)) { z.ferma = 0; p.ok = 0; g.st = 'sta'; g.t = 0; p.cia = 1.5; if (random() < .5) V.em(p, cas(['cuore', 'nota']), 1.6); } else if (g.t > 12) { z.ferma = 0; g.st = 'sta'; g.t = 0; } }
  }
  // c'è ancora qualcuno sulle strisce, o la fila non è finita?
  passano(z, io) { for (const q of this.V.tra) if (q !== io && (q.ok || q.sg) && abs(q.x - z.x) < 3 && abs(q.z - z.z) < 3) return true; for (const g of this.G) if (g.st === 1 && g.L && !g.L.dentro) { const L = g.coda || g.M[g.M.length - 1]; if (!L || L.dentro || L.sf === 'soglia') continue; const f = z.as === 1 ? 'z' : 'x', o = z.as === 1 ? 'x' : 'z'; if (abs(g.L[o] - z[o]) < 9 && abs(L[o] - z[o]) < 9 && (g.L[f] - z[f]) * (L[f] - z[f]) < 0 && hypot(L.x - z.x, L.z - z.z) < 12) return true; } return false; }
  // gilet, berretto e paletta sopra il corpo, stesse pose
  vesti() { let n = 0; const A = this.V.A, D = this.dv; for (const g of this.gu) { const p = g.p; if (!p.vig || p.dentro || n >= 8 || p.ev) continue; for (let i = 0; i < 16; i++) D.q.instanceMatrix.array[n * 16 + i] = A.q.instanceMatrix.array[p.n * 16 + i]; for (let i = 0; i < 4; i++) D.iA.array[n * 4 + i] = A.iA.array[p.n * 4 + i]; D.iA.array[n * 4 + 3] = (D.iA.array[n * 4 + 3] | 0) | 256; n++; } D.q.count = n; if (n) D.fine(); }
}
// un genitore che lavora presto non può accompagnare
const QUI = (p) => p.lav && 7.5 + p.tu < 7.9;
