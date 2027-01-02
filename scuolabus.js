// Lo scuolabus: chi abita lontano sale sotto casa, arriva al cancello e torna con lo stesso giro.
import { Attori, Forma, GLIFI } from './motore.js'; import { chiave, vicina } from './strisce.js';
const { min, max, abs, hypot, sin, cos, floor, PI } = Math, LATI = [[0, -1], [1, 0], [0, 1], [-1, 0]], sk = (a, b) => a + ',' + b, GI = 0xFFC21A, W = 0xF7F5EF, NE = 0x252A31, VT = 0x86C9E8, GC = 0xC6CBD0, R = 0xD0202A;
export const LONTANO = 85;
function pulmino() {
  const F = new Forma(); F.slot = 1; const o = { s: 0 }, ve = { s: 0, r: .05, g: .25 }, ru = (x, z, r = .4) => { const an = [15, x, r, z, 0]; F.cyl(x, r - .14, z, r, r, .28, NE, 16, { s: 0, an, q: [0, 0, PI / 2], r: .8 }); F.cyl(x, r - .15, z, .2, .2, .3, W, 10, { s: 0, an, q: [0, 0, PI / 2] }); F.box(x - .155, r - .05, z - .17, .31, .1, .34, GC, { s: 0, an }); };
  F.box(-.88, .32, -2.55, 1.76, .3, 5, NE, o); F.box(-.95, .5, -2.5, 1.9, .95, 4.1, GI, o); F.box(-.93, .5, 1.55, 1.86, .62, .95, GI, o); F.box(-.8, 1.1, 1.5, 1.6, .12, .8, GI, o); F.box(-.97, .98, -2.52, 1.94, .1, 4.12, NE, o);
  F.box(-.9, 1.45, -2.45, 1.8, .78, 4, VT, ve); for (let i = 0; i < 6; i++) for (const x of [-.95, .85]) F.box(x, 1.45, -2.5 + i * .79, .1, .78, .13, GI, o); F.box(-.98, 2.2, -2.55, 1.96, .2, 4.2, W, o); F.box(-.8, 2.38, -2.3, 1.6, .1, 3.7, GI, o); F.box(-.95, 1.45, -2.5, 1.9, .8, .12, GI, o); F.box(-.55, 1.55, -2.53, 1.1, .5, .1, VT, ve);
  // faccia simpatica: due fari tondi e la griglia
  for (const x of [-.6, .6]) { F.cyl(x, .8, 2.5, .23, .23, .08, NE, 14, { s: 0, q: [PI / 2, 0, 0] }); F.cyl(x, .79, 2.54, .18, .18, .1, 0xFFF6DD, 14, { s: 0, q: [PI / 2, 0, 0], g: 2.6 }); F.box(x - .14, .72, -2.58, .28, .2, .08, 0xE02418, { s: 0, g: 2 }); } for (let i = 0; i < 3; i++) F.box(-.28, .62 + i * .13, 2.48, .56, .07, .07, NE, o); F.box(-.9, .34, 2.42, 1.8, .18, .2, NE, o);
  for (const x of [-.55, .45]) F.box(x, 2.4, 1.2, .14, .16, .2, 0xFF8A1E, { s: 0, g: 1.8 }); F.box(-.42, 2.42, 1.42, .84, .26, .12, NE, o); for (let i = 0; i < 3; i++) F.box(-.3 + i * .22, 2.49, 1.52, .14, .12, .05, W, { s: 0, g: 1 });
  // SCUOLA sulle fiancate, si legge giusto da tutti e due i lati, e la porta a destra
  const k = .088, L = (6 * 4 - 1) * k; for (const s of [1, -1]) { let Z = L / 2; for (const l of 'SCUOLA') { const g = GLIFI[l]; for (let i = 0; i < 15; i++) if (g[i] === '1') { const z = Z - i % 3 * k - k; F.box(s > 0 ? .935 : -.965, .9 - floor(i / 3) * k * .78 - k, (s > 0 ? z : -z - k) - .55, .03, k * .76, k * .96, NE, o); } Z -= 4 * k; } }
  F.box(-.97, .5, .75, .06, 1.72, .66, W, o); F.box(-.985, 1.2, .82, .06, .95, .52, VT, ve); F.box(-.99, .62, 1.06, .05, 1.5, .05, NE, o);
  for (const x of [-.82, .82]) for (const z of [-1.6, 1.7]) ru(x, z); return F.geo();
}
export class Scuolabus {
  constructor(sc) { this.sc = sc; this.B = []; }
  get V() { return this.sc.V; }
  // giro del mattino: dalle case al cancello
  mattina(S, K, h) { const B = { S, K: K.slice(), L: null, giu: 0, ora: max(h, 7.02), st: 0, t: 0, su: [] }; for (const p of K) p.gr = B; B.T = K.slice().sort((a, b) => b.scl - a.scl).map(p => ({ p, f: this.V.fronteDi(p.casa) })); B.T.push({ f: S.f, fine: 1 }); this.B.push(B); }
  sera(S, K) { const B = { S, K: K.slice(), L: null, giu: 1, ora: 0, st: 0, t: 0, su: [], attesa: K.slice() }; for (const p of K) p.gr = B; B.T = [{ f: S.f, sale: 1 }, ...K.slice().sort((a, b) => a.scl - b.scl).map(p => ({ p, f: this.V.fronteDi(p.casa) }))]; this.B.push(B); }
  puo(S, p) { const C = this.V.C; const f = this.V.fronteDi(p.casa), a = this.casella(f), b = this.casella(S.f); return !!a && !!b && C.auto(a) && C.auto(b); }
  // la casella di strada davanti a una porta
  casella(f) { const C = this.V.C; let r = null, m = 19; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const s = C.str.get(sk(floor(f.x / 6) + i, floor(f.z / 6) + j)); if (!C.auto(s) || s.tu) continue; const k = C.maschera(s); if (k !== 10 && k !== 5 && !s._pz) continue; const d = hypot(s.a * 6 + 3 - f.x, s.b * 6 + 3 - f.z) + (s.ar?.[6] ? 9 : 0); if (d < m) { m = d; r = s; } } return r; }
  // strada più corta rispettando i sensi; prima con la porta dalla parte giusta
  via(s0, di, T2, f, lim = 6000) {
    const V = this.V, C = V.C; let bu = null; for (const lato of [1, 0]) { const Q = [[s0, di, -1]], vis = new Set([chiave(C, s0) + di]); for (let i = 0; i < Q.length && i < lim; i++) { const [q, d] = Q[i], s = vicina(C, q, ...LATI[d]); if (!C.auto(s)) continue; const [dx, dz] = LATI[d]; if (s === T2 && (!lato || (f.x - s.a * 6 - 3) * -dz + (f.z - s.b * 6 - 3) * dx > 0)) { const P = [chiave(C, s)]; for (let j = i; j > 0; j = Q[j][2]) P.unshift(chiave(C, Q[j][0])); if (!bu || P.length + 22 < bu.P.length) bu = { P, d }; i = 1e9; break; } for (const u of V.uscite(s, d)) { const k = chiave(C, s) + '|' + u; if (!vis.has(k)) { vis.add(k); Q.push([s, u, i]); } } } } return bu;
  }
  nasce(B) {
    const V = this.V, C = V.C, t = B.T[0], c = this.casella(t.f); if (!c) return false; const cx = this.sc.cx ?? 0, cz = this.sc.cz ?? 0, L = [...C.str.values()].filter(s => C.auto(s) && !s.tu && !s.ponte && /^(5|10)$/.test(C.maschera(s)) && hypot(s.a - c.a, s.b - c.b) > 2 && !V.M.some(m => hypot(m.x - s.a * 6 - 3, m.z - s.b * 6 - 3) < 9)).sort((a, b) => hypot(a.a - c.a, a.b - c.b) - hypot(b.a - c.a, b.b - c.b)).slice(0, 40), O = []; for (const s of L) for (const d of V.uscite(s, -1)) { const g = this.via(s, d, c, t.f, 260); if (g) O.push([g.P.length + (hypot(s.a * 6 + 3 - cx, s.b * 6 + 3 - cz) < 42 ? 14 : 0), s, d]); } O.sort((a, b) => a[0] - b[0]);
    for (const [, s, d] of O.slice(0, 6)) { const g = this.via(s, d, c, t.f); if (!g || g.P.length > 120) continue; const A = V.tipi.scuolabus ||= new Attori(V.sc, pulmino(), 3), us = new Set(V.M.filter(m => m.t === 'scuolabus').map(m => m.n)), n = [0, 1, 2].find(i => !us.has(i)); if (n === undefined) return false; while (A.q.count < 3) A.metti(A.nuovo(W), 0, -60, 0, 0, .01); const m = { t: 'scuolabus', ev: 1, n, a: s.a, b: s.b, l: s.l || 0, di: d, do: d, s: .3, v: 0, vm: 4.4, L: 5.2, c: GI, f: 0, x: s.a * 6 + 3, z: s.b * 6 + 3, ry: Math.atan2(LATI[d][0], LATI[d][1]), fe: 0, lat: 0 }; V.M.push(m); B.L = m; B.st = 1; this.verso(B, g); return true; } return false;
  }
  verso(B, g) { const m = B.L, t = B.T[0]; if (!g) { const c = this.casella(t.f); const C = this.V.C, s = C.str.get(chiave(C, m)); g = c && s && (s === c && m.s < .1 ? { P: [chiave(C, c)], d: m.do } : this.via(s, m.do, c, t.f)); } if (!g) return false; const c = g.P[g.P.length - 1], [a, b] = c.split(',').map(Number), [dx, dz] = LATI[g.d]; m.giro = [chiave(this.V.C, m), ...g.P]; m.pro = undefined; m.ferma = 0; m.acc = 0; B.q = c; B.dir = g.d; B.s = MA.quanto(this.V.C, c, g.d, t.f.x, t.f.z) ?? min(.84, max(.3, ((t.f.x - a * 6 - 3) * dx + (t.f.z - b * 6 - 3) * dz + 3 - 1) / 6)); B.fer = 0; return true; }
  porta(m) { const s = sin(m.ry), c = cos(m.ry); return [m.x - c * 1.62 + s * 1.05, m.z + s * 1.62 + c * 1.05]; }
  // chi è a bordo non si vede: sta seduto dentro
  sale(B, p) { if (B.su.includes(p)) return; const S = this.sc; p.mio = null; p.segue = null; p.rotta = null; p.meta = null; p.trac = null; p.dentro = 1; p.sf = 'bus'; p.sg = B.S; p.tipo = 'scuola'; p.att = 99; p.posa = 0; p.fare = 'è sullo scuolabus'; B.su.push(p); void S; }
  scende(B, p) { const [x, z] = this.porta(B.L), i = B.su.indexOf(p); if (i >= 0) B.su.splice(i, 1); p.dentro = 0; p.x = x; p.z = z; p.y = this.V.C.suolo(x, z); p.ry = B.L.ry - PI / 2; p.vis = 0; p.vr = 0; p.tipo = 'giro'; p.meta = null; p.trac = null; }
  va(B, p) { const V = this.V, [x, z] = this.porta(B.L), m = { x, z, fx: x, fz: z, via: [], nome: 'allo scuolabus', ev: () => this.sale(B, p) }; if (!V.vai(p, 'bus', m)) return false; const r = p.rotta; this.sc.prendi(p, B.S, (q, dt) => { if (q.rotta) V.cammina(q, dt, 0); else this.sale(B, q); }); p.rotta = r; p.sf = 'albus'; this.sc.zaino(p); p.fare = 'sale sullo scuolabus'; return true; }
  passo(dt, h) {
    const V = this.V; for (const B of this.B.slice()) {
      B.K = B.K.filter(p => !p.morto); B.su = B.su.filter(p => !p.morto); for (const p of B.su) { p.att = 99; p.x = B.L.x; p.z = B.L.z; } if (!B.st) { if (h >= B.ora && (B.pr = (B.pr || 0) - dt) < 0) { B.pr = 2; if (!B.K.length || !this.nasce(B) && (B.n = (B.n || 0) + 1) > 4) this.finisce(B); } continue; }
      const m = B.L; B.t += dt; if (!V.M.includes(m) || !this.sc.S.includes(B.S) || B.t > 260) { this.finisce(B); continue; } if (B.st === 9) { const lo = hypot(m.x - this.sc.cx, m.z - this.sc.cz) > 62; if (lo || B.t > 240) { this.via_(m); this.B.splice(this.B.indexOf(B), 1); } continue; }
      const k = chiave(V.C, m), G = m.giro; if (G) while (G.length > 1 && G[0] !== k && G.includes(k)) G.shift(); const t = B.T[0]; if (!t) { m.giro = null; m.ferma = 0; m.acc = 0; m.vm = 4.4; B.st = 9; B.t = 0; continue; }
      if (t.p && (t.p.morto || !B.giu && t.p.sg && t.p.gr !== B)) { B.T.shift(); if (B.T[0] && !this.verso(B)) this.finisce(B); continue; }
      if (!B.giu && t.p && !t.p.sf && !t.p.sg && hypot(m.x - t.f.x, m.z - t.f.z) < 34) for (let i = 0; i < B.T.length && B.T[i].p?.casa === t.p.casa; i++) { const p = B.T[i].p; if (!p.sf && !p.sg && p.dentro && p.tipo === 'casa') { p.po = i; this.sc.soglia(B, p); } }
      if (!m.ferma) { const qui = k === B.q && m.di === B.dir && (!G || G.length < 2); m.vm = qui ? 2.3 : 4.4; if (qui && m.s >= B.s) { m.ferma = 1; m.acc = .35; B.fer = 0; } else if (G && !G.includes(k) && (B.pe = (B.pe || 0) + dt) > 1) { B.pe = 0; if (!this.verso(B)) this.finisce(B); } continue; }
      B.fer += dt; if (B.fer < .8) continue; let avanti = false;
      if (t.sale) { for (const p of B.K) if (p.sf === 'corte' && p.sg === B.S && !p.dentro && B.S.fase === 'esce' && (B.ult || 0) < V.t) { B.ult = V.t + .55; this.va(B, p); break; } avanti = B.su.length >= B.K.length || h > 13.3 && B.su.length > 0 && !B.K.some(p => p.sf === 'albus') || h > 13.6 && !B.K.some(p => p.sf === 'albus') || h > 14.3; if (!avanti) B.t = min(B.t, 60); }
      else if (t.fine) { if (B.su.length && (B.ult || 0) < V.t) { B.ult = V.t + .7; const p = B.su[0]; this.scende(B, p); p.sg = null; p.sf = null; p.gr = null; this.sc.zaino(p); this.sc.subito(p, B.S); } avanti = !B.su.length && B.fer > 1.6; }
      else if (B.giu) { const p = t.p; if (B.su.includes(p)) { this.scende(B, p); p.sg = B.S; this.sc.aCasa(p); p.cia = 1.4; } avanti = B.fer > 1.5; }
      else { const p = t.p; if (p.sf === 'soglia' && (p.pr || B.fer > 7)) this.va(B, p) || this.sc.libera(p); avanti = B.su.includes(p) || B.fer > 16 || !p.sf && B.fer > 3; if (avanti && !B.su.includes(p)) { p.gr = null; if (p.sg) this.sc.libera(p); } }
      if (avanti) { B.T.shift(); B.t = 0; const u = B.T[0]; if (u?.p && t.p && u.p.casa === t.p.casa) { B.fer = B.giu ? .1 : .5; continue; } if (B.T.length && !this.verso(B)) this.finisce(B); }
    }
  }
  via_(m) { const M = this.V.M, i = M.indexOf(m); if (i >= 0) M.splice(i, 1); const A = this.V.tipi.scuolabus; A?.metti(m.n, 0, -60, 0, 0, .01); A?.fine(); }
  // se qualcosa cambia a metà strada nessuno resta sul pulmino
  finisce(B) { const i = this.B.indexOf(B); if (i >= 0) this.B.splice(i, 1); for (const p of B.K) { if (p.gr === B) p.gr = null; if (p.morto || !p.sf || p.sf === 'dentro' || p.sf === 'corte') continue; const su = B.su.includes(p); if (su) { if (!B.giu && this.sc.S.includes(B.S)) this.sc.entra(p); else { const f = this.V.fronteDi(p.casa); this.sc.libera(p); p.dentro = 1; p.tipo = 'casa'; p.meta = null; p.att = 3; p.x = f.px; p.z = f.pz; } } else this.sc.libera(p); } if (B.L && this.V.M.includes(B.L)) { const m = B.L; m.giro = null; m.ferma = 0; m.acc = 0; m.vm = 4.4; B.K = []; B.su = []; B.T = []; B.st = 9; B.t = 0; this.B.push(B); } }
  ferma() { for (const B of this.B.slice()) if (B.st !== 9) this.finisce(B); }
}

import * as MA from './marcia.js';
import { scuolabus as scuolabusRo } from './rotonde.js'; scuolabusRo(Scuolabus);
