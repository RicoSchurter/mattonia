// Barche a vela: dormono in porto con le vele raccolte, escono la mattina, fanno il giro dell'isola e rientrano al tramonto.
// Senza un porto sul mare fanno come sempre: girano al largo.
import { H, acquaA } from './mondo.js'; import { DEF } from './dati.js'; import { Via, Forma } from './motore.js';
const { sin, cos, atan2, hypot, min, max, abs, floor, PI, sign, exp } = Math, ang = (a, b) => ((a - b) % (PI * 2) + PI * 3) % (PI * 2) - PI, mare = (x, z) => H(floor(x), floor(z)) < 1 && acquaA(floor(x), floor(z)) === undefined;
const largo = (x, z, r) => mare(x, z) && mare(x + r, z) && mare(x - r, z) && mare(x, z + r) && mare(x, z - r), liscia = (a, b, v) => { const k = max(0, min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
// tratto di mare libero da a a b
const libero = (a, b, r = 3.2) => { const n = Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / 2); for (let i = 1; i <= n; i++) if (!largo(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, i < 4 ? 1.6 : r)) return false; return true; };
const W = 0xF3EFE6, COL = [[0xC7202A, 0xF6BE1E], [0x29A7A0, 0xC7202A], [W, 0x1B62B8]];
// la stessa barca con le vele raccolte sul boma e una lanterna in cima all'albero
function ferma([c, v]) {
  const F = new Forma(); F.box(-1.1, -.5, -2.2, 2.2, 1, 4, c); F.box(-.8, -.45, 1.7, 1.6, .95, 1, c); F.box(-.4, -.4, 2.6, .8, .9, .7, c); F.box(-.95, .5, -2.05, 1.9, .1, 4.4, 0xB07A45); F.box(-1.12, .42, -2.22, 2.24, .16, 4.04, W); F.cyl(0, .6, .3, .1, .07, 6.4, 0x74492A, 8); F.box(-.5, .6, -1.9, 1, .5, .6, W);
  F.box(-.06, 1.3, -2.15, .12, .12, 2.5, 0x74492A); for (let i = 0; i < 5; i++) F.box(-.17, 1.4, -2.1 + i * .47, .34, .3, .44, i % 2 ? W : v); for (let i = 0; i < 4; i++) F.box(-.19, 1.38, -1.68 + i * .47, .38, .34, .06, 0x74492A); F.sfe(0, 7.1, .3, .15, 0xFFF0C0, { g: 3 }, 1, 1, 1, 7, 5); return F.geo();
}
export class Vele {
  constructor(k) { this.k = k; this.B = (k.V.B || []).slice(0, 3).map((b, i) => { const e = { b, i, q: b.q, geo: b.q.geometry, s: 0, v: 0, via: null }; b.mia = (dt, t) => this.muovi(e, dt, t); return e; }); this.ver = -1; }
  sincronizza() {
    const { G, V } = this.k, P = G.vivi.filter(o => /^portotur/.test(DEF[o.t].era || o.t) && !o.volo), A = P.length ? P : G.vivi.filter(o => (DEF[o.t].era || o.t) === 'porto' && !o.volo), c = G.mare.centro; if (!c) return;
    const o = A[0], ch = o ? [o.t, o.x, o.z, o.r, ...c].join() : ''; if (ch === this.ch && (!o || this.B.every(e => !e.via || e.prova.every(p => largo(p[0], p[1], 1.5))))) return; const primo = this.ch === undefined; this.ch = ch;
    const M = o ? this.ormeggi(o, V.telaio(o)) : []; for (const e of this.B) { const m = M[e.i], f = e.via && e.via.lung ? e.s / e.via.lung : 0; e.via = null; if (m) this.traccia(e, m, c); if (e.via) { e.s = primo ? undefined : f * e.via.lung; e.sal = primo ? 0 : 1; } else if (!primo) e.sal = 1; }
  }
  // posti in acqua accanto al porto, uno di fianco all'altro, lontano da dove attraccano le navi
  ormeggi(o, q) {
    const d = DEF[o.t], po = (d.era || o.t) === 'porto', L = []; for (let z = po ? 2 : -5; z > -40; z -= 3) for (let x = -8; x <= d.W + 8; x += 2) { if (z > 0 ? x > -4 : po && z > -15) continue; if (!po && z > -4.5) continue; const [X, Z] = q.l(x, z); if (!largo(X, Z, 2.6) || this.k.G.chi.has((floor(X) + 50000) * 100000 + floor(Z) + 50000)) continue; L.push([X, Z, q.a + PI, abs(z) * 1.3 + abs(x - d.W * .5) * .3]); }
    L.sort((a, b) => a[3] - b[3]); const R = []; for (const p of L) { if (R.every(r => hypot(r[0] - p[0], r[1] - p[1]) > 5.2)) R.push(p); if (R.length > 2) break; } return R;
  }
  traccia(e, m, c) {
    const [cx, cz, L] = c, r = L / 2 + 38 + e.i * 13, a0 = atan2(m[1] - cz, m[0] - cx), dir = sign(e.b.v), P = (a, d = 0) => [cx + cos(a) * (r + d), cz + sin(a) * (r + d)], M = [m[0], m[1]], fu = [sin(m[2]), cos(m[2])]; let b = null;
    for (const k of [0, 8, 16, 26, 40]) { const q = [M[0] + fu[0] * k, M[1] + fu[1] * k]; if (k && !libero(M, q)) break; for (let j = -10; j <= 10; j++) { const a = a0 + j * .09, p = P(a); if (!libero(q, p)) continue; const l = k + hypot(p[0] - q[0], p[1] - q[1]) + abs(j); if (!b || l < b.l) b = { l, a, q: k ? q : null }; } if (b) break; } if (!b) return;
    // giro intero se l'isola è piccola; se è grande si va avanti e indietro lungo la costa
    const T = 690, giro = 2 * PI * r, tot = 1.65 * T - 2 * b.l, n = Math.round(tot / giro), A = n >= 1 || giro < 1500 ? 0 : tot / 2 / r, O = [M]; if (b.q) O.push(b.q); const u = .14; if (A) { const m2 = Math.ceil(A / .12); for (let i = 1; i <= m2; i++) O.push(P(b.a + dir * A * i / m2)); for (let i = m2; i > 0; i--) O.push(P(b.a + dir * A * i / m2, 11)); } else { const N = max(1, n), m2 = Math.ceil(2 * PI * N / .12); for (let i = 1; i < m2; i++) O.push(P(b.a + dir * (u + (2 * PI * N - 2 * u) * i / m2))); } if (b.q) O.push([b.q[0] + fu[1] * 3, b.q[1] - fu[0] * 3]); O.push(M);
    e.via = new Via(O.map(p => [p[0], 0, p[1]]), false, 2); e.M = m; e.prova = []; for (let s = 6; s < e.via.lung - 6; s += 5) { const p = e.via.pos(s); e.prova.push([p.x, p.z]); } if (!e.prova.every(p => mare(p[0], p[1]))) e.via = null;
  }
  // dove dovrebbe essere a quest'ora: in porto fino alle 7 e mezza, di nuovo in porto per le 19 e mezza
  meta(e, h) { const a = 7.3 + e.i * .35, b = 19.2 + e.i * .2; return h <= a ? 0 : h >= b ? 1 : (h - a) / (b - a); }
  muovi(e, dt, t) {
    const v = e.via, q = e.q; if (!v) { if (q.geometry !== e.geo) q.geometry = e.geo; if (e.sal) this.stacca(e); return false; } if (!(dt > 0)) return true; const h = this.k.V.ora, L = v.lung, k = this.meta(e, h); if (e.s === undefined) e.s = k < 1 ? k * L : 0;
    if (e.s >= L - .05) { e.s = 0; e.v = 0; } let m = k * L; const fer = e.s === 0 && (k <= 0 || k > .7); if (e.s > 0 && (m < e.s - 6 || h < 5)) m = L;
    const vt = fer ? 0 : max(.35, min(3.2 + max(0, m - e.s) * .015, .25 + (m - e.s) * .5)) * (.25 + .75 * liscia(0, 9, e.s)) * (.2 + .8 * liscia(0, 9, L - e.s)); e.v += (vt - e.v) * min(1, dt * .8); if (fer) e.v = 0; e.s = min(L, e.s + e.v * dt);
    const o = v.pos(e.s, e.o ||= {}), a = v.pos(min(L, e.s + 2.5), e.o2 ||= {}), giu = fer || L - e.s < 4; let ry = fer ? atan2(v.pos(3).x - v.pos(0).x, v.pos(3).z - v.pos(0).z) : hypot(a.x - o.x, a.z - o.z) > .3 ? atan2(a.x - o.x, a.z - o.z) : e.ry ?? 0; e.ry = e.ry === undefined ? ry : e.ry + ang(ry, e.ry) * min(1, dt * (fer ? .35 : 1.1)); if (giu && !e.gf) e.gf = ferma(COL[e.i]); const g = giu ? e.gf : e.geo; if (q.geometry !== g) q.geometry = g;
    let x = o.x, z = o.z; if (e.sal) { if (e.sal === 1) { e.dx = q.position.x - x; e.dz = q.position.z - z; e.sal = 2; } const w = exp(-dt * .5); e.dx *= w; e.dz *= w; if (abs(e.dx) + abs(e.dz) < .05) e.sal = 0; x += e.dx; z += e.dz; }
    const c = e.b.a, f = fer ? .45 : 1; q.position.set(x, .35 + sin(t * 1.3 + c) * .12 * f, z); q.rotation.set(sin(t * 1.1 + c) * .03 * f, e.ry, (sin(t * .9 + c) * .06 + (giu ? 0 : .07 * sin(e.ry - .99))) * f); return true;
  }
  stacca(e) { e.sal = 0; }
}
