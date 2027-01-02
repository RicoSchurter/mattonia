// L'ambulanza: un ginocchio sbucciato, arrivano i soccorritori, un cerotto e via. Niente di grave, mai (Rico: gioco rilassante)
import { Attori, Forma } from './motore.js'; import { COSE as K } from './corpi.js';
const { hypot, sin, cos, atan2, random, floor, PI } = Math, W = 0xF7F5EF, NE = 0x252A31, AR = 0xEE6A1E, VT = 0x9CCDE6, BL = 0x1B62B8, GC = 0xB9C0C7;
// in scala con il furgone e l'autopompa che girano in strada
function ambulanza() {
  const F = new Forma(); F.slot = 1; const o = { s: 0 }, ru = (x, z, r = .38) => { const an = [15, x, r, z, 0]; F.cyl(x, r - .13, z, r, r, .26, NE, 14, { s: 0, an, q: [0, 0, 1.5708], r: .8 }); F.box(x - .15, r - .05, z - .22, .3, .1, .44, GC, { s: 0, an }); F.box(x - .15, r - .22, z - .05, .3, .44, .1, GC, { s: 0, an }); };
  F.box(-.78, .32, -2.05, 1.56, .42, 4.15, NE, o); F.box(-.84, .62, -2.05, 1.68, 1.75, 2.75, W, o); F.box(-.86, 1.02, -2.03, 1.72, .26, 2.7, AR, o); F.box(-.78, .62, .7, 1.56, .78, 1.4, W, o); F.box(-.8, 1.02, .7, 1.6, .2, 1.38, AR, o); F.box(-.72, 1.38, .72, 1.44, .66, 1.1, VT, { s: 0, r: .05 }); F.box(-.77, 2.02, .66, 1.54, .14, 1.16, W, o); for (const x of [-.77, .67]) for (const z of [.7, 1.74]) F.box(x, 1.38, z, .1, .66, .1, W, o);
  for (const x of [-.87, .79]) { F.box(x, 1.72, -1.2, .08, .46, .16, BL, o); F.box(x, 1.87, -1.35, .08, .16, .46, BL, o); F.box(x, 1.68, -.25, .08, .5, .62, VT, { s: 0, r: .05 }); }
  F.box(-.4, .74, -2.1, .8, 1.5, .06, GC, o); F.box(-.03, .74, -2.13, .06, 1.5, .04, NE, o); F.box(-.08, 1.62, -2.14, .16, .44, .04, BL, o); F.box(-.22, 1.76, -2.14, .44, .16, .04, BL, o); F.box(-.58, 2.37, .35, 1.16, .1, .3, GC, o);
  for (const x of [-.62, .34]) { F.box(x, .72, 2.06, .28, .18, .08, 0xFFF6DD, { s: 0, g: 3 }); F.box(x, .72, -2.12, .28, .18, .08, 0xE02418, { s: 0, g: 2.4 }); } F.box(-.34, .52, 2.07, .68, .14, .07, NE, o); for (const x of [-.74, .74]) for (const z of [-1.25, 1.3]) ru(x, z); return F.geo();
}
export const SOCCORSO = {
  *_ambulanza(e) {
    const V = this.V, C = this.C, os = C.vivi.find(o => /^ospedaleg?$/.test(o.t) && !o.volo && C.collegato(o)); if (!os) return; V.tipi.ambulanza ||= new Attori(this.sc, ambulanza(), 2);
    const L = V.P.filter(p => this.libero(p) && !p.dentro && p.eta !== 'anziano' && !V.corsia(p.x, p.z) && this.caselle(p.x, p.z, 9).some(s => this.nodo(s) < 3)); if (!L.length) return; let p = null, m = null; for (let i = 0; i < 6 && !m; i++) { p = L[floor(random() * L.length)]; m = this.mezzo('ambulanza', os, p.x, p.z, 10); } if (!m) return;
    e.ok = 1; e.serve = [os]; const a = this.costume(p); a.posa = 1; a.vr = 0; a.rotta = null; const y0 = a.y; a.y = y0 - .46 * (p.sc || 1); let sve = 0; e.g = { t: `${p.nome} si è ${p.don ? 'sbucciata' : 'sbucciato'} un ginocchio`, a }; this.avviso(e.g.t + '. Arriva l’ambulanza');
    e.ber = [{ a, h: 1.4, r: 54, f: () => { this.segno(a, 'cuore', 2); this.nota(79, .05); if (!sve++) { this.premio(10, a.x, a.y + 2.6, a.z); this.avviso(`«Grazie, sto già meglio!» +10 monete`); } } }]; yield;
    this.chiama(this.posti(a.x, a.z, 2.4, 6, 4), { g: [a.x, a.z], fare: 'fa compagnia', chiave: 'festa', r: 45 });
    for (let t = 0; !m.arr && t < 80 && this.vei.includes(m);) { t += yield; a.y = y0 - .46 * (p.sc || 1); }
    if (m.arr) {
      this.zitto(m); const f = this.fianco(m), med = (x, z, don) => this.attore({ x, z, col: [0xF0761F, 0x2A4F8A, don ? 0x6B3F1D : 0x2B2320, don ? 0xE0AC7E : 0xC68642], co: (don ? K.lunghi : K.corti) | K.borsa | K.sorriso, v: 2.4, vis: 1 }), s = sin(m.ry), c = cos(m.ry), q1 = med(f[0], f[1], 1), q2 = med(f[0] + s * 1.2, f[1] + c * 1.2, 0), A = atan2(f[0] - a.x, f[1] - a.z), lat = (k, d) => [a.x + sin(A + k) * d, a.z + cos(A + k) * d];
      e.g = { t: 'Ecco i soccorritori', a }; const P1 = lat(.45, 1.15), P2 = lat(-.55, 1.35); this.vaiA(q2, ...P2, hypot(q2.x - P2[0], q2.z - P2[1]) < 6); yield* this.cammina(q1, ...P1, hypot(q1.x - P1[0], q1.z - P1[1]) < 6, 14); q1.posa = 12; for (let t = 0; t < 4.6;) { const dt = yield; t += dt; for (const q of [q1, q2]) this.gira(q, a.x, a.z, dt); this.gira(a, q1.x, q1.z, dt); a.y = y0 - .46 * (p.sc || 1); if (!q2.rotta && !q2.posa) q2.posa = 2; if (t > 2.6 && !e.ce) { e.ce = 1; this.segno(a, 'cuore', 2.4); } }
      a.posa = 0; a.y = y0; a.co |= K.sorriso; e.ber = []; e.g = { t: 'Un cerotto, ed è tutto passato', a }; this.avviso('Un cerotto, ed è tutto passato. +15 monete'); this.premio(15, a.x, a.y + 3, a.z); this.snd.festa?.(); this.applauso(a.x, a.z, 10); q1.posa = q2.posa = 2; a.posa = 2; yield* this.aspetta(2.6); a.posa = q1.posa = q2.posa = 0; this.vaiA(q1, f[0], f[1], 1); this.vaiA(q2, f[0] + s, f[1] + c, 1); yield* this.aspetta(2.6); q1.vm = q2.vm = 0; yield* this.aspetta(.5);
    } else { a.posa = 0; a.y = y0; }
  },
};
