// Ombra: nelle ore più calde chi passeggia senza meta cerca un posto fresco. Panchine e tavoli sotto un albero, ombrelloni, oppure l'erba all'ombra.
import { DEF } from './dati.js'; import { posti } from './strade.js'; import { U } from './motore.js';
const { hypot, floor, random, min } = Math, ALB = /^(albero|ciliegio|acero|pino|pinoneve|cipresso|palma|betulla|abete|larice|castagno)$/, TETTO = /^(ombrellone|sdraio|gazebo|pergola|pancaton|dondolo|chiosco|fermata)$/, GRI = 12, rnd = (a, b) => a + random() * (b - a), cas = L => L[floor(random() * L.length)];
// dove cade l'ombra di una chioma tra mezzogiorno e le tre (stessa direzione di luce.js)
const OX = .6, OZ = -2.4, DA = 11.8, A = 15.2;
const FR = ['Qui sotto si sta freschi.', 'Che bell’ombra.', 'Aspetto che passi il caldo.', 'Il posto migliore dell’isola.'];
export class Ombra {
  constructor(k) { this.k = k; k.V.OMB = this; }
  get caldo() { const V = this.k.V, h = V.ora; return h > DA && h < A && !(V.meteo.k > .1) && U.g.value < .4; }
  griglia() { const { G } = this.k, M = this.M = new Map(), add = (x, z) => { const k = floor(x / GRI) + ',' + floor(z / GRI), L = M.get(k); L ? L.push([x, z]) : M.set(k, [[x, z]]); }; this.alb = []; for (const o of G.ogg) if (ALB.test(o.t) && !o.volo && o.cos == null) { const d = DEF[o.t], x = o.x + d.W / 2, z = o.z + d.D / 2; add(x, z); this.alb.push([x, z]); } for (const s of G.str.values()) if (s.t !== 'fer' && !s.tu && !s.ro && s.n !== undefined) try { for (const p of posti(s, G.maschera(s))) if (p.k === 'a') add(s.a * 6 + p.x, s.b * 6 + p.z); } catch { } }
  // c'è ombra in questo punto?
  sotto(x, z, r = 1.9) { if (!this.M) this.griglia(); const X = x - OX, Z = z - OZ, a = floor(X / GRI), b = floor(Z / GRI); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const [u, v] of this.M.get((a + i) + ',' + (b + j)) || []) if (hypot(u - X, v - Z) < r) return true; return false; }
  // oppure c'è qualcosa di alto tra qui e il sole (una casa, un albero dentro un parco)
  riparo(x, z) { const { G } = this.k, y = G.suolo(x, z) + 1; for (let t = 1; t < 7.5; t += .7) if (G.cima(x - .28 * t, z + .96 * t) > y + 1.15 * t) return true; return false; }
  // quanto piace un posto in queste ore: 1 = come sempre
  peso(l, p) {
    if (!this.caldo || l.int || l.coda) return 1; if (!/^(parco|tavolo|prato|mare|ombra|papere|gioco)$/.test(l.k)) return 1; l.omb ??= (l.o && TETTO.test(l.o.t)) || this.sotto(l.x, l.z) || this.riparo(l.x, l.z) ? 1 : 0; return l.omb ? hypot(l.x - p.x, l.z - p.z) < 70 ? 2.6 : 1.4 : .6;
  }
  scelte(p, add, sc, sec) { if (!this.caldo || p.cane?.gui) return; add((p.eta === 'anziano' ? 1.25 : p.eta === 'bimbo' ? .5 : .95) * sec, 'ombra', sc('ombra', l => hypot(l.x - p.x, l.z - p.z) < 60)); }
  sincronizza() { this.sp = 1; this.L = []; }
  // qualche posto sull'erba, all'ombra di un albero che si raggiunge a piedi
  prepara() {
    const { G, V } = this.k; this.sp = 0; this.griglia(); const S = this.alb.slice(), L = this.L = []; for (let i = 0; i < 160 && S.length && L.length < 14; i++) {
      const j = floor(random() * S.length), [tx, tz] = S[j]; S[j] = S[S.length - 1]; S.pop(); const x = tx + OX + rnd(-.25, .25), z = tz + OZ, v = G.vicino(x, z), n = G.nodi[v]; if (!n || hypot(n.x - x, n.z - z) > 24 || G.strA(x, z) || G.chi.has((floor(x) + 50000) * 100000 + floor(z) + 50000) || !V.libero(x, z) || L.some(l => hypot(l.x - x, l.z - z) < 2) || !V.libera(n.x, n.z, x, z, 1)) continue;
      const m = { k: 'ombra', x, z, fx: n.x, fz: n.z, via: [], omb: 1, nome: 'all’ombra di un albero' }; m.ev = p => { p.att = rnd(18, 36); p.posa = 1; p.terra = 1; p.ryt = rnd(-.7, .7); p.fare = (p.don ? 'seduta ' : 'seduto ') + 'all’ombra di un albero'; p.frase = cas(FR); p.um = min(1, p.um + .07); p.svago *= .5; }; L.push(m);
    }
  }
  passo() { if (!this.caldo) return; const V = this.k.V; if (this.sp) this.prepara(); if (this.L0 !== V.L) { this.L0 = V.L; for (const l of this.L) V.L.push(l); } }
}
