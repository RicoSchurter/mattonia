// Curve dolci (Rico, 02.01.2027: "in montagna non vedi le curve a 90 gradi, le vedi sciolte").
// La griglia resta: caselle, collegamenti e salvataggi sono gli stessi. Qui si decide solo che forma ha la strada dentro le caselle.
// Una curva da sola si allarga se c'è spazio; se nell'angolo c'è una casa, o un'altra strada, si stringe da sola. Gli incroci restano a 90 gradi.
// Chi gioca può fissarla: s.cu = 1 ad angolo, 2 morbida, 3 ampia, 4 grande. Senza s.cu decide il gioco.
import { B } from './motore.js'; import { DEF } from './dati.js'; import { CASA, H, acquaA } from './mondo.js';
const { PI, abs, min, max, hypot, cos, sin, atan2, floor, round } = Math;
export const LATI = [[0, -1], [1, 0], [0, 1], [-1, 0]], RAGGI = { 1: 3, 2: 6, 3: 9, 4: 15 }, NOMI = [[1, 'Ad angolo'], [2, 'Morbida'], [3, 'Ampia'], [4, 'Grande']];
const sk = (a, b) => a + ',' + b, lato = (x, z) => x ? (x > 0 ? 1 : 3) : z > 0 ? 2 : 0, cifre = m => (m & 1) + (m >> 1 & 1) + (m >> 2 & 1) + (m >> 3 & 1);
import { ferma, equa, nodo, posaNodo } from './curve_capi.js';
// i tipi che sanno curvare
export const CURVA = new Set(['asf', 'via', 'cic', 'ped', 'ter', 'fer', 'tra']);

// ---- quanto può essere larga questa curva ----
// dà { s, R, u, v, n } con u e v i due lati, oppure null. terra = 0: la terra non conta (chi disegna la scava)
export function raggio(C, s, { terra = 1, voglio, natura = 1 } = {}) {
  if (s.tu || !CURVA.has(s.t)) return null; const m = C.maschera(s); if (cifre(m) !== 2 || m === 5 || m === 10) return null; const L = [0, 1, 2, 3].filter(i => m >> i & 1), cu = voglio ?? s.cu ?? 0; if (cu === 1) return null;
  // quante caselle dritte ci sono da ogni parte, e quanto ne è libero
  const gambe = L.map(d => { const [x, z] = LATI[d]; let q = s, n = 0, L_ = 3; while (n < 2) { q = C.vicL(q, x, z); if (!q || q.t !== s.t || q.tu || q.ar?.[6]) break; const fe = ferma(C, s, q, d); if (fe) { if (fe === 2) L_ += 3; break; } const k = C.maschera(q), dr = x ? 10 : 5; if (k & ~dr) { /* in fondo c'è un'altra curva: la casella prima si divide a metà */ if (n && cifre(k) === 2 && (q.cu ?? 0) !== 1) L_ -= 3; break; } n++; L_ += 6; } return L_; });
  const mx = min(...gambe); for (const R of [15, 9, 6]) { if (R > mx || cu && R > RAGGI[cu] || !cu && R > (s.t === 'fer' ? 15 : sale(C, s, L) ? 9 : 6)) continue; const c = { s, R, u: L[0], v: L[1] }; if (libero(C, c, terra, natura)) return c; } return null;
}
const sale = (C, s, L) => L.some(d => { const q = C.vicL(s, ...LATI[d]); return q && q.h !== s.h; });
// gli oggetti, in una griglia da 24: si rifà solo quando cambiano le curve
function griglia(C) { const M = new Map(); for (const o of C.ogg) { if (o.via) continue; const [w, d] = C.dimsO(o); if (!w) continue; for (let a = floor(o.x / 24); a <= floor((o.x + w - .01) / 24); a++) for (let b = floor(o.z / 24); b <= floor((o.z + d - .01) / 24); b++) { const k = sk(a, b), L = M.get(k); L ? L.push(o) : M.set(k, [o]); } } return M; }
export function dentro(C, x, z) { for (const o of (C._cug ||= griglia(C)).get(sk(floor(x / 24), floor(z / 24))) || []) { const [w, d] = C.dimsO(o); if (x >= o.x && x < o.x + w && z >= o.z && z < o.z + d) return o; } return null; }
// bottoncini coperti dalla strada larga che stanno fuori dalle caselle di strada
export function fuori(c) {
  const { s, R, u, v } = c, ox = s.a * CASA + 3, oz = s.b * CASA + 3, [ux, uz] = LATI[u], [vx, vz] = LATI[v], cx = ox + (ux + vx) * R, cz = oz + (uz + vz) * R, L = []; for (let i = 0; i < R; i++) for (let j = 0; j < R; j++) { const x = floor(ox + ux * (3 + i + .5) + vx * (3 + j + .5)), z = floor(oz + uz * (3 + i + .5) + vz * (3 + j + .5)), d = hypot(x + .5 - cx, z + .5 - cz); if (d > R - 3.35) L.push([x, z]); } return L;
}
const pianta = o => DEF[o.t]?.cat === 'natura' && DEF[o.t].tipo === 'folla';
function libero(C, c, terra, natura) {
  const { s } = c, ce = new Set(); for (const [x, z] of fuori(c)) { const k = sk(floor(x / CASA), floor(z / CASA)); if (!ce.has(k)) { ce.add(k); if (C.str.has(k) || C.str.has(k + ',1')) return false; } { const o = dentro(C, x, z); if (o && (natura || !pianta(o))) return false; } if (terra && acquaA(x, z) === undefined && H(x, z) > s.h + altoQui(c, x, z) + .01) return false; if (!s.ponte && H(x, z) < 1 && acquaA(x, z) === undefined) return false; } return true;
}
const altoQui = () => 2; // la salita può portare la strada più su di quanto è qui in mezzo

// ---- tutte le curve larghe di adesso ----
// P: chiave casella → pezzo; D: "a,b" → pezzi che passano anche di qui
export function archi(C) {
  const v = C.ver + '.' + (C.acV || 0) + '.' + (C.cuV || 0); if (C._cu && C._cuv === v) return C._cu; C._cuv = v; C._cug = null; const P = new Map(), D = new Map(), cu = C._cu = { P, D, K: new Map() };
  const K = []; for (const s of C.str.values()) { const c = raggio(C, s, C.terra0 ? { terra: 0 } : {}); if (c) K.push(c); } K.sort((a, b) => b.R - a.R); const pieno = new Map(), me = (q, l) => C.kS(q) + '/' + l;
  for (const S of scalette(C)) (S.pz ? posaNodo : posaDiagonale)(C, S, P, pieno, me); equa(C, K, pieno, me);
  for (const c of K) {
    // le caselle toccate: per ogni parte, intere o solo la metà vicina
    const { s } = c, gambe = [c.u, c.v].map(d => { const G = []; let q = s; for (let r = c.R - 3; r > .01; r -= 6) { q = C.vicL(q, ...LATI[d]); G.push([q, r >= 6]); } return G; }), usi = [me(s, 9)]; gambe.forEach((G, i) => { const d = [c.u, c.v][i]; for (const [q, tutta] of G) { usi.push(me(q, (d + 2) % 4)); if (tutta) usi.push(me(q, d)); } }); if (usi.some(k => pieno.has(k))) { const altri = RAGGI[2] < c.R ? raggio(C, s, { voglio: c.R > 9 ? 3 : 2 }) : null; if (altri && altri.R < c.R) { altri.u = c.u; altri.v = c.v; K.push(altri); } continue; } for (const k of usi) pieno.set(k, c); cu.K.set(C.kS(s), c);
    const ox = s.a * CASA + 3, oz = s.b * CASA + 3, [ux, uz] = LATI[c.u], [vx, vz] = LATI[c.v]; c.cx = ox + (ux + vx) * c.R; c.cz = oz + (uz + vz) * c.R; c.a0 = atan2(-vz, -vx); let da = atan2(-uz, -ux) - c.a0; while (da > PI) da -= 2 * PI; while (da < -PI) da += 2 * PI; c.da = da; const A = (x, z) => atan2(z - c.cz, x - c.cx); void A;
    // l'arco si divide tra le caselle: quelle a metà prendono mezza parte
    const pesi = [...gambe[0].map(([, t]) => t ? 1 : .5).reverse(), 1, ...gambe[1].map(([, t]) => t ? 1 : .5)], tot = pesi.reduce((a, b) => a + b, 0), cel = [...gambe[0].map(([q]) => q).reverse(), s, ...gambe[1].map(([q]) => q)]; let t = 0; cel.forEach((q, i) => { const t1 = t + pesi[i] / tot, arco = { c: c, cx: c.cx, cz: c.cz, R: c.R, a: c.a0 + da * t, e: c.a0 + da * t1 }; t = t1; const k = C.kS(q); let p = P.get(k); if (!p) P.set(k, p = { s: q, lati: {} });
      if (q === s) { p.angolo = 1; p.A = c.u; p.B = c.v; p.seg = [arco]; } else { const d = i < gambe[0].length ? c.u : c.v, versoK = (d + 2) % 4, prima = i < gambe[0].length; /* dalla parte lontana alla parte verso l'angolo */ const g = prima ? arco : { ...arco, a: arco.e, e: arco.a }; if (pesi[i] === 1) { p.A = d; p.B = versoK; p.seg = [g]; } else p.lati[versoK] = [g]; } });
  }
  for (const p of P.values()) {
    const { s } = p, x = s.a * CASA + 3, z = s.b * CASA + 3; if (!p.seg) { const m = C.maschera(s), v = m & 5 ? [0, 2] : [3, 1]; [p.A, p.B] = v; const metà = (l, versoCentro) => { const [i, j] = LATI[l], G = p.lati[l] || [{ x0: x, z0: z, x1: x + i * 3, z1: z + j * 3 }]; return versoCentro ? G.map(rovescia).reverse() : G; }; p.seg = [...metà(p.A, 1), ...metà(p.B, 0)]; }
    p.L = 0; for (const g of p.seg) { g.l = g.R ? g.R * abs(g.e - g.a) : hypot(g.x1 - g.x0, g.z1 - g.z0); p.L += g.l; }
    // dove passa, fuori dalla sua casella
    for (let i = 0; i <= 8; i++) for (const r of [-2.98, 0, 2.98]) { const q = punto(p, i / 8, r), k = sk(floor(q[0] / CASA), floor(q[1] / CASA)); let L = D.get(k); if (!L) D.set(k, L = []); if (!L.includes(p)) L.push(p); } { const k = sk(s.a, s.b); let L = D.get(k); if (!L) D.set(k, L = []); if (!L.includes(p)) L.push(p); }
  } return cu;
}
const rovescia = g => g.R ? { ...g, a: g.e, e: g.a } : { x0: g.x1, z0: g.z1, x1: g.x0, z1: g.z0 };
// ---- le scalette: una strada disegnata in diagonale diventa diagonale davvero ----
// curve attaccate che girano una di qua e una di là. Dà [{ p, c: [caselle], q }]
function scalette(C) {
  const visti = new Set(), R = [], ang = s => { if (s.tu || (s.cu ?? 0) === 1 || !CURVA.has(s.t)) return null; const m = C.maschera(s); if (cifre(m) !== 2 || m === 5 || m === 10) return null; return [0, 1, 2, 3].filter(i => m >> i & 1); };
  for (const s0 of C.str.values()) {
    const a0 = ang(s0); if (!a0 || visti.has(s0)) continue; visti.add(s0); const c = [s0], di = [a0]; // si va avanti dai due lati finché la scaletta continua
    const capi = [0, 1].map(v => { let s = s0, d = a0[v], al = a0[1 - v]; for (; ;) { const q = C.vicL(s, ...LATI[d]); if (!q || q.t !== s0.t) return { q, d }; const a = ang(q), ven = (d + 2) % 4, u = a && a.find(i => i !== ven); if (!a || u !== (al + 2) % 4 || c.includes(q)) return { q, d }; visti.add(q); if (v) { c.push(q); } else c.unshift(q); al = ven; d = u; s = q; } }); void di; if (c.length < 2) { visti.delete(s0); continue; }
    const dr = ({ q, d }) => { if (!q || q.t !== s0.t || q.tu || q.ar?.[6] || q.l !== s0.l) return 0; const m = C.maschera(q); return !(m & ~(LATI[d][0] ? 10 : 5)); }; const la = c.map(ang), e = capi.map((k, i) => dr(k) && ferma(C, c[i ? c.length - 1 : 0], k.q, k.d) !== 1); if (!c.every((s, i) => largoD(C, s, la[i]))) continue; if (e[0] && e[1]) R.push({ c, capi, lati: la }); else { const n = nodo(C, c, capi, la, e); if (n) R.push(n); }
  } return R;
}
// lo spazio nell'angolo interno: la diagonale ci entra di poco
function largoD(C, s, [u, v]) { const ox = s.a * CASA + 3, oz = s.b * CASA + 3, [ux, uz] = LATI[u], [vx, vz] = LATI[v], ce = sk(s.a + ux + vx, s.b + uz + vz); if (C.str.has(ce) || C.str.has(ce + ',1')) return false; for (let i = 0; i < 2; i++) for (let j = 0; j < 2 - i; j++) { const x = floor(ox + ux * (3.5 + i) + vx * (3.5 + j)), z = floor(oz + uz * (3.5 + i) + vz * (3.5 + j)); if (dentro(C, x, z)) return false; if (acquaA(x, z) === undefined && (H(x, z) > s.h + 2 || H(x, z) < 1 && !s.ponte)) return false; } return true; }
// i pochi bottoncini che la diagonale copre nella casella interna
export const fuoriD = (s, u, v) => { const ox = s.a * CASA + 3, oz = s.b * CASA + 3, [ux, uz] = LATI[u], [vx, vz] = LATI[v], L = []; for (let i = 0; i < 2; i++) for (let j = 0; j < 2 - i; j++) L.push([floor(ox + ux * (3.5 + i) + vx * (3.5 + j)), floor(oz + uz * (3.5 + i) + vz * (3.5 + j))]); return L; };
const RD = 6, TD = RD * Math.tan(PI / 8);
function posaDiagonale(C, { c, capi, lati }, P, pieno, me) {
  const usi = [me(capi[0].q, (capi[0].d + 2) % 4), me(capi[1].q, (capi[1].d + 2) % 4)]; if (usi.some(k => pieno.has(k)) || usi[0] === usi[1]) return; for (const k of usi) pieno.set(k, 1); const n = c.length, mezzo = (s, l) => [s.a * CASA + 3 + LATI[l][0] * 3, s.b * CASA + 3 + LATI[l][1] * 3];
  // arco di 45 gradi attorno al bordo tra la casella dritta e la prima della diagonale: metà per parte
  const arco = (V, in_, out) => { const s = in_[0] * out[1] - in_[1] * out[0] > 0 ? 1 : -1, tx = V[0] - in_[0] * TD, tz = V[1] - in_[1] * TD, cx = tx - in_[1] * s * RD, cz = tz + in_[0] * s * RD, a = atan2(tz - cz, tx - cx), m = a + s * PI / 8; return [{ cx, cz, R: RD, a, e: m }, { cx, cz, R: RD, a: m, e: m + s * PI / 8 }, [tx, tz], [V[0] + out[0] * TD, V[1] + out[1] * TD]]; };
  c.forEach((s, i) => { pieno.set(me(s, 9), 1); const ent = i ? lati[i].find(l => C.vicL(s, ...LATI[l]) === c[i - 1]) : (capi[0].d), usc = lati[i].find(l => l !== ent), E = mezzo(s, ent), U = mezzo(s, usc), l = hypot(U[0] - E[0], U[1] - E[1]), dir = [(U[0] - E[0]) / l, (U[1] - E[1]) / l], p = { s, A: ent, B: usc, angolo: 1, dia: 1, lati: {}, seg: [] }; let a = E, b = U, t = null;
    if (!i) { const d = LATI[ent].map(v => -v), A = arco(E, d, dir), q = capi[0].q, k = C.kS(q); p.seg.push(A[1]); a = A[3]; let g = P.get(k); if (!g) P.set(k, g = { s: q, lati: {} }); const ce = [q.a * CASA + 3, q.b * CASA + 3]; g.lati[(capi[0].d + 2) % 4] = [{ x0: ce[0], z0: ce[1], x1: A[2][0], z1: A[2][1] }, A[0]]; }
    if (i === n - 1) { const d = LATI[usc], A = arco(U, dir, d), q = capi[1].q, k = C.kS(q); b = [U[0] - dir[0] * TD, U[1] - dir[1] * TD]; t = A[0]; let g = P.get(k); if (!g) P.set(k, g = { s: q, lati: {} }); const ce = [q.a * CASA + 3, q.b * CASA + 3]; g.lati[(capi[1].d + 2) % 4] = [{ x0: ce[0], z0: ce[1], x1: A[3][0], z1: A[3][1] }, rovescia(A[1])]; }
    p.seg.push({ x0: a[0], z0: a[1], x1: b[0], z1: b[1] }); if (t) p.seg.push(t); P.set(C.kS(s), p); });
}
export const pezzo = (C, s) => archi(C).P.get(C.kS(s));
// punto lungo il pezzo: t da 0 (lato A) a 1 (lato B); r = quanto a destra di chi va da A a B. Dà [x, z, dx, dz]
export function punto(p, t, r = 0) { let u = max(0, min(1, t)) * p.L, g = p.seg[0]; for (g of p.seg) { if (u <= g.l + 1e-9) break; u -= g.l; } u = min(u, g.l); const k = g.l ? u / g.l : 0; let x, z, dx, dz; if (g.R) { const a = g.a + (g.e - g.a) * k, v = g.e > g.a ? 1 : -1; x = g.cx + cos(a) * g.R; z = g.cz + sin(a) * g.R; dx = -sin(a) * v; dz = cos(a) * v; } else { dx = (g.x1 - g.x0) / g.l; dz = (g.z1 - g.z0) / g.l; x = g.x0 + dx * u; z = g.z0 + dz * u; } return [x - dz * r, z + dx * r, dx, dz]; }
// dove cade un punto del mondo: [t, r] sul pezzo, oppure null se la strada non passa di lì. me = mezza larghezza
export function dove(p, x, z, me = 3.02) { let u = 0; for (const g of p.seg) { if (g.R) { const d = hypot(x - g.cx, z - g.cz); if (abs(d - g.R) <= me) { let k = atan2(z - g.cz, x - g.cx) - g.a; const w = g.e - g.a; while (k > PI) k -= 2 * PI; while (k < -PI) k += 2 * PI; k /= w; if (k >= -.002 && k <= 1.002) return [(u + k * g.l) / p.L, (d - g.R) * (w > 0 ? 1 : -1) * -1]; } } else { const dx = (g.x1 - g.x0) / g.l, dz = (g.z1 - g.z0) / g.l, k = (x - g.x0) * dx + (z - g.z0) * dz, r = -(x - g.x0) * dz + (z - g.z0) * dx; if (k >= -.01 && k <= g.l + .01 && abs(r) <= me) return [(u + k) / p.L, r]; } u += g.l; } return null; }
// la strada larga che passa in questo punto
export function curvo(C, x, z, y) { const L = archi(C).D.get(sk(floor(x / CASA), floor(z / CASA))); if (!L) return undefined; let b, m = 1e9; for (const p of L) { if (!dove(p, x, z)) continue; const e = y === undefined ? p.s.h : abs(p.s.y - y); if (e < m) { m = e; b = p.s; } } return b; }
// per chi guida: posizione rispetto al centro della casella, entrando da di e uscendo verso do (direzioni di marcia, 0 nord 1 est 2 sud 3 ovest), a destra di r
export function corsa(C, s, di, doo, k, r) { const p = pezzo(C, s); if (!p) return null; const en = (di + 2) % 4, av = p.A === en && p.B === doo, in_ = p.B === en && p.A === doo; if (!av && !in_) return null; const q = av ? punto(p, k, r) : punto(p, 1 - k, -r); return [q[0] - s.a * CASA - 3, q[1] - s.b * CASA - 3]; }
export const lunga = (C, s) => pezzo(C, s)?.L;
export const spreca = C => { C.cuV = (C.cuV || 0) + 1; };
void round; void B;
// la firma della forma: serve a sapere se il disegno va rifatto
export const firmaC = p => !p ? '' : p.fi ||= 'C' + [p.A, p.B, ...p.seg.flatMap(g => g.R ? [g.R, (g.cx - p.s.a * CASA).toFixed(1), (g.cz - p.s.b * CASA).toFixed(1), g.a.toFixed(2), g.e.toFixed(2)] : ['d', (g.x0 - p.s.a * CASA).toFixed(1), (g.z0 - p.s.b * CASA).toFixed(1), (g.x1 - p.s.a * CASA).toFixed(1), (g.z1 - p.s.b * CASA).toFixed(1)])].join('_');
// la casella interna della curva: quella dove la strada larga va a finire
export const interna = (s, u, v) => [s.a + LATI[u][0] + LATI[v][0], s.b + LATI[u][1] + LATI[v][1]];
