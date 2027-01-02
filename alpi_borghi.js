// Il villaggio in alto e l'alpeggio: disegni pronti in caselle da 6, che si girano verso valle e si siedono dove il monte costa meno fatica
import { CASA } from './mondo.js'; import { DEF } from './dati.js'; import { pianura } from './alpi_forme.js';
const { max, min, abs, round, floor } = Math;
// og: [tipo, casella x, casella z, verso, variante] · pi: [tipo, bottoncino x, z, verso, variante] · via: [x, z, tipo] · giu: terrazze più basse (righe in fondo)
const villaggio = (W, D, giu, f) => { const B = { W, D, giu, og: [], pi: [], via: [], capi: [] }; const S = { ed: (t, x, z, r = 0, v = 0) => { B.og.push([t, x, z, r, v]); return S; }, p: (t, x, z, r = 0, v = 0) => { B.pi.push([t, x, z, r, v]); return S; }, via: (t, x0, z0, x1, z1) => { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) B.via.push([x, z, t]); return S; }, capi: (...c) => { B.capi.push(...c); return S; } }; f(S); return B; };
// il nucleo grande: case da due parti, piazzetta che guarda la valle, orti sotto il muretto
const A = villaggio(9, 7, [5], S => { S.via('ped', 0, 2, 8, 2).via('ped', 3, 3, 3, 3).via('ped', 5, 3, 5, 3)
  .ed('rustico', 0, 0, 0, 0).ed('baita', 2, 0, 0, 1).ed('cappella', 4, 0).ed('rustico', 6, 0, 0, 2)
  .ed('rustico', 1, 3, 2, 1).ed('grotto', 6, 3, 2).ed('fontanalegno', 4, 3).ed('falo', 3, 4).ed('ortoterr', 1, 5).ed('baita', 3, 5, 0, 2).ed('ortoterr', 6, 5)
  .p('pancatro', 25, 27, 2).p('pancatro', 31, 27, 2).p('albero', 33, 25, 0, 1).p('stam4', 24, 29).p('stam4', 28, 29).p('stam4', 32, 29).p('legnaia', 49, 2, 0).p('ceppo', 50, 6).p('abete', 50, 9).p('abete', 1, 20, 0, 2).p('abete', 3, 26, 0, 1).p('albero', 50, 24, 0, 2).p('abete', 51, 28).p('arnie', 31, 33).p('abete', 32, 38, 0, 3).p('abete', 2, 33, 0, 2).p('albero', 50, 35, 0, 0).capi([0, 2, 3], [8, 2, 1]); });
// il nucleo lungo e stretto, per i fianchi ripidi
const L_ = villaggio(11, 6, [4], S => { S.via('ped', 0, 2, 10, 2).via('ped', 4, 3, 4, 3).via('ped', 6, 3, 6, 3)
  .ed('rustico', 0, 0, 0, 0).ed('baita', 2, 0, 0, 1).ed('cappella', 4, 0).ed('rustico', 6, 0, 0, 2).ed('rustico', 8, 0, 0, 1).ed('fontanalegno', 5, 3).ed('falo', 7, 3)
  .ed('ortoterr', 0, 4).ed('grotto', 2, 4).ed('ortoterr', 5, 4).ed('baita', 8, 4, 0, 2)
  .p('pancatro', 49, 21, 2).p('stam4', 48, 23).p('stam4', 52, 23).p('legnaia', 61, 2).p('ceppo', 61, 6).p('abete', 62, 9).p('abete', 3, 20, 0, 1).p('abete', 9, 19, 0, 2).p('albero', 16, 20, 0, 1).p('abete', 54, 19).p('albero', 57, 19, 0, 2).p('arnie', 44, 27).p('abete', 44, 32, 0, 1).p('abete', 62, 30, 0, 2).capi([0, 2, 3], [10, 2, 1]); });
const M = villaggio(8, 6, [], S => { S.via('ter', 0, 2, 7, 2).ed('malga', 0, 0).ed('stallamont', 3, 0).ed('fontanalegno', 7, 1).ed('baita', 6, 4, 2, 1)
  .p('legnaia', 37, 1).p('ceppo', 38, 5).p('fieno', 37, 8).p('abete', 43, 1, 0, 1).p('cartsent', 44, 19).p('pancatro', 39, 19, 0);
  for (let x = 1; x < 32; x += 4) S.p('stam4', x, 35); for (let z = 19; z < 35; z += 4) S.p('stam4', 0, z, 1); S.p('stama', 0, 35).p('abete', 2, 32, 0, 2).p('abete', 31, 31, 0, 1).p('albero', 33, 20, 0, 2).p('fieno', 6, 21).p('fieno', 10, 20).capi([0, 2, 3], [7, 2, 1]); });
export const BORGHI = { villaggio: [A, L_], alpeggio: [M] };
// da disegno a isola: k = quarti di giro, mi = specchio non serve (i giri bastano)
const gira = (x, z, w, d, k, W, D) => k === 0 ? [x, z, w, d] : k === 1 ? [z, W - x - w, d, w] : k === 2 ? [W - x - w, D - z - d, w, d] : [D - z - d, x, d, w];
// quanto costa sedersi qui. Dà null se qualcosa è occupato o finisce in acqua
function prova(te, b, a0, b0, k) {
  const W = k % 2 ? b.D : b.W, D = k % 2 ? b.W : b.D, R = b.Dr ||= (() => { const r = []; for (let i = 0; i < b.W; i++) for (let j = 0; j < b.D; j++) r.push([i, j, b.giu.length && j >= b.giu[0] ? 1 : 0]); return r; })(), alti = [], bassi = []; for (const [i, j, g] of R) { const [x, z] = gira(i, j, 1, 1, k, b.W, b.D), q = te.cas(a0 + x, b0 + z); if (q[3]) return null; for (const [p, r] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const e = te.cas(a0 + x + p, b0 + z + r); if (e[3] === 2 && e[5]) return null; } (g ? bassi : alti).push(q[0]); } const s = alti.slice().sort((p, q) => p - q), L = s[s.length >> 1]; let e = 0, mi = 0; for (const h of alti) { e += abs(h - L); mi = max(mi, abs(h - L)); } let L2 = L; if (bassi.length) { const t = bassi.slice().sort((p, q) => p - q)[bassi.length >> 1]; L2 = L - max(0, min(5, round(L - t))); if (L - L2 === 1) L2 = L; for (const h of bassi) e += abs(h - L2); } return { e: e / R.length + mi * .12, L, L2, a0, b0, k, b, W, D };
}
export function siedi(te, x, z, tipo) { const ca = floor(x / CASA), cb = floor(z / CASA), h0 = te.cas(ca, cb)[0]; let m = null; for (const [n, b] of BORGHI[tipo].entries()) for (let k = 0; k < 4; k++) { const W = k % 2 ? b.D : b.W, D = k % 2 ? b.W : b.D, a = ca - (W >> 1), c = cb - (D >> 1); for (let R = 0; R < 6; R++) for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j += abs(i) === R ? 1 : 2 * R || 1) { const v = prova(te, b, a + i, c + j, k); if (!v) continue; v.v = v.e + R * .7 + n * .5 + abs(v.L - h0) * .55; if (!m || v.v < m.v) m = v; } } return m; }
export function costruisci(te, s, C) {
  const { b, k, a0, b0, L, L2 } = s, T = [], og = [], via = [], occ = []; for (const [i, j, g] of b.Dr) { const [x, z] = gira(i, j, 1, 1, k, b.W, b.D); T.push([a0 + x, b0 + z, g ? L2 : L]); }
  const c = pianura(te, T, L, 2, 1.0); const met = (t, x, z, r, v, u) => { const d = DEF[t]; if (!d) return; const w0 = (r % 2 ? d.D : d.W), d0 = (r % 2 ? d.W : d.D), [X, Z, w, p] = gira(x * u, z * u, w0, d0, k, b.W * CASA, b.D * CASA), R = (r + k) % 4, px = a0 * CASA + X, pz = b0 * CASA + Z, i = c.i(px, pz), h = i < 0 ? L : c.n[i]; og.push({ t, x: px, z: pz, r: d.tipo === 'folla' ? 0 : R, v, h, w, d: p }); if (d.tipo !== 'folla') occ.push([px, pz, w, p, 1, h]); };
  for (const [t, x, z, r, v] of b.og) met(t, x, z, r, v, CASA); for (const [t, x, z, r, v] of b.pi) met(DEF[t] ? t : 'pino', x, z, r, v, 1);
  for (const [x, z, t] of b.via) { const [X, Z] = gira(x, z, 1, 1, k, b.W, b.D); via.push({ a: a0 + X, b: b0 + Z, h: L, t }); occ.push([(a0 + X) * CASA, (b0 + Z) * CASA, CASA, CASA, 4, L]); }
  // alberi che c'erano e danno fastidio
  const togli = new Set(), v = new Set(); for (const o of og) if (DEF[o.t].tipo !== 'folla' || 1) for (let x = o.x; x < o.x + o.w; x++) for (let z = o.z; z < o.z + o.d; z++) v.add(x + ',' + z); for (const q of via) for (let x = 0; x < CASA; x++) for (let z = 0; z < CASA; z++) v.add((q.a * CASA + x) + ',' + (q.b * CASA + z)); for (const o of C.ogg) if (DEF[o.t].tipo === 'folla' && DEF[o.t].cat === 'natura') { let s = 0; for (const [p, q] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (v.has((o.x + p) + ',' + (o.z + q))) s = 1; if (s) togli.add(o); }
  // da dove può partire la strada: [casella, direzione] in ordine
  const capi = b.capi.map(([x, z, d]) => { const [X, Z] = gira(x, z, 1, 1, k, b.W, b.D); return { a: a0 + X, b: b0 + Z, d: [[0, 1, 2, 3], [3, 0, 1, 2], [2, 3, 0, 1], [1, 2, 3, 0]][k][d] }; }); 
  return { c, og, via, occ, togli, capi, L, cx: (a0 + s.W / 2) * CASA, cz: (b0 + s.D / 2) * CASA, W: s.W * CASA, D: s.D * CASA };
}
