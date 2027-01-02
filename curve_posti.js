// Lampioni e alberi lungo una curva dolce: stessi passi della strada dritta, portati sull'arco
import { LATI, punto } from './curve.js'; import { CASA } from './mondo.js';
// la casella come se fosse dritta, nel verso in cui comincia
export const asse = s => s._pz.dia || LATI[s._pz.A][0] ? 10 : 5;
// sulle diagonali ogni casella è lunga 4,24 invece di 6: la griglia dei passi si misura lungo la diagonale
const LD = Math.SQRT2 * 3;
export const finto = s => { const p = s._pz; if (!p.dia) return s; const [ax, az] = LATI[p.A], [bx, bz] = LATI[p.B]; return { t: s.t, ar: s.ar, a: (s.a * (bx - ax) + s.b * (bz - az)) * LD / 6, b: 0 }; };
// u = passi lungo la mezzeria, r = quanto a destra; x e z restano misurati dall'angolo della casella, come sempre
export function inCurva(s, L) { const p = s._pz, [ax, az] = LATI[p.A], [bx, bz] = LATI[p.B], dentro = p.dia ? 0 : Math.sign(az * bx - ax * bz), dx = -ax, dz = -az, R = []; for (const q of L) { if (p.dia) { const k = (q.x - 3) / LD + .5, r = q.z - 3; if (k < 0 || k >= 1) continue; const g = punto(p, k, r); R.push({ ...q, u: k * p.L, r, x: g[0] - s.a * CASA, z: g[1] - s.b * CASA }); continue; } const x = q.x - 3, z = q.z - 3, k = (x * dx + z * dz + 3) / 6, r0 = -x * dz + z * dx, r = dentro ? -dentro * Math.abs(r0) : r0; if (p.angolo && (k < .12 || k > .88 || R.some(o => Math.abs(o.u - k * p.L) < .8))) continue; // nell'angolo solo dalla parte esterna: dentro sarebbero ammucchiati
  const g = punto(p, k, r); R.push({ ...q, u: k * p.L, r, x: g[0] - s.a * CASA, z: g[1] - s.b * CASA }); } return R; }
