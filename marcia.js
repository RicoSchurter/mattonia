// Chi si muove segue la strada vera: nelle curve larghe (curve.js) auto, bici, autobus e persone stanno sull'arco, non sulla casella.
// Ogni funzione dà undefined (o null) quando la casella non è curva: chi chiama usa allora la regola di sempre.
// Direzioni 0 nord, 1 est, 2 sud, 3 ovest. s di un mezzo = frazione della sua corsia: così nelle curve la velocità è costante.
import { LATI, pezzo, punto, dove } from './curve.js'; import { quota } from './salite.js';
const { PI, abs, min, max, hypot, sin, cos, atan2 } = Math, BORDO = 2.58, CORSIA = 1.85;
// quanto è lungo un tratto per chi sta a destra di r andando da A a B
const tratto = (g, r) => g.R ? g.l * (g.R - (g.e > g.a ? 1 : -1) * r) / g.R : g.l;
const lungoR = (p, r) => { let l = 0; for (const g of p.seg) l += tratto(g, r); return l; };
const alT = (p, k, r) => { let u = max(0, min(1, k)) * lungoR(p, r), b = 0; for (const g of p.seg) { const l = tratto(g, r); if (u <= l) return (b + (l ? u / l : 0) * g.l) / p.L; u -= l; b += g.l; } return 1; };
// 1 da A a B, -1 da B ad A, 2 o -2 inversione (entra ed esce dalla stessa parte). Se la casella è appena cambiata vale l'uscita
const verso = (p, di, doo) => { const en = (di + 2) % 4; if (en === doo) return p.A === en ? 2 : p.B === en ? -2 : 0; return doo === p.B ? 1 : doo === p.A ? -1 : en === p.A ? 1 : en === p.B ? -1 : 0; };
const qui = (p, v, k, r) => { const q = v > 0 ? punto(p, alT(p, k, r), r) : punto(p, alT(p, 1 - k, -r), -r); if (v < 0) { q[2] = -q[2]; q[3] = -q[3]; } return q; };

// ---- mezzi ----
// posizione rispetto al centro della casella e direzione: [x, z, ry]
export function rotta(C, m, k, r = 1) {
  const p = pezzo(C, m), v = p && verso(p, m.di, m.do); if (!v) return null; let q, x, z; if (abs(v) === 1) { q = qui(p, v, k, r); x = q[2]; z = q[3]; }
  else { const u = k * 3, a = (max(1, min(2, u)) - 1) * PI, w = u < 1 ? 4 * u : u > 2 ? 4 * (3 - u) : 4 + r * sin(a), c = cos(a), s = sin(a); q = qui(p, v / 2, w / 6, r * c); x = q[2] * c + q[3] * s; z = q[3] * c - q[2] * s; }
  return [q[0] - m.a * 6 - 3, q[1] - m.b * 6 - 3, atan2(x, z)];
}
export function lungo(C, m, r = 1) { const p = pezzo(C, m), v = p && verso(p, m.di, m.do); m.pz = v ? 1 : 0; return v ? abs(v) === 2 ? p.L * 4 / 3 + PI : lungoR(p, v * r) : undefined; }
// nelle curve si rallenta un po': di più in quelle strette
const passoR = R => R < 7 ? .78 : R < 10 ? .9 : 1;
export function frena(C, m, ns, res) { const w0 = pezzo(C, m), p = w0 && verso(w0, m.di, m.do) ? w0 : null, n = ns && pezzo(C, ns); m.pz = p ? 1 : 0; m.pn = n ? 1 : 0; const q = res < 3 ? n : null; if (!p && !q) return 0; if ((m.di + 2) % 4 === m.do) return .62; let f = 1; for (const w of [p, q]) if (w) for (const g of w.seg) if (g.R) f = min(f, abs(g.e - g.a) < .45 && g.R < 7 ? .88 : passoR(g.R)); if (!p && m.di !== m.do) f = .62; if (!q && res < 3 && m.pro !== undefined && m.pro !== m.do) f = min(f, .75); return f; }
// spazio libero davanti lungo la strada, non in linea d'aria. undefined = decide la regola di sempre
export function coda(V, m, o) {
  if (!m.pz && !m.pn || o.man || o.di === undefined) return undefined; const [x, z] = LATI[m.do], a = o.a - m.a, b = o.b - m.b, L = (m.L + o.L) / 2 + .3, lato = abs((m.lat || 0) - (o.lat || 0)) > 1.15; if (a > 3 || a < -3 || b > 3 || b < -3) return 99;
  if (!a && !b) { if (o.di !== m.di) return o.di === (m.do + 2) % 4 ? 99 : undefined; if (o.do !== m.do) return undefined; return o.s > m.s && !lato ? (o.s - m.s) * V.lung(m) - L : 99; }
  const res = (1 - m.s) * V.lung(m); if (a === x && b === z) { if (o.di === m.do) return lato ? 99 : res + o.s * V.lung(o) - L; return o.do === (m.do + 2) % 4 ? 99 : undefined; }
  if (m.pro !== undefined) { const [i, j] = LATI[m.pro]; if (a === x + i && b === z + j && o.di === m.pro) return lato ? 99 : res + (m.pn ? pezzo(V.C, { a: m.a + x, b: m.b + z, l: m.l })?.L ?? 6 : m.pro === m.do ? 6 : 5) + o.s * V.lung(o) - L; } return 99;
}
// quanto un'altra auto sta a destra della nostra: in curva conta la corsia, non la linea d'aria (sirene che sorpassano)
export const lato = (m, o, lr) => !m.pz && !m.pn || o.man || abs(lr) > 4 ? lr : cos(o.ry - m.ry) > 0 ? (o.lat || 0) - (m.lat || 0) : -2 - (o.lat || 0) - (m.lat || 0);
// se la strada cambia forma sotto le ruote l'auto ci arriva piano, senza scatti
export function dolce(m, ver, dt) { if (m.vv !== undefined && m.vv !== ver) { const x = m.ux - m.x, z = m.uz - m.z, l = hypot(x, z); if (l > .5 && l < 8) { m.ox = x; m.oz = z; } } m.vv = ver; if (m.ox || m.oz) { const k = Math.exp(-4 * dt); m.ox *= k; m.oz *= k; if (abs(m.ox) + abs(m.oz) < .02) m.ox = m.oz = 0; m.x += m.ox; m.z += m.oz; } m.ux = m.x; m.uz = m.z; }
// un'auto in curva sta per passare di qui? (per chi attraversa a piedi)
const F = {};
export function arriva(V, m, x, z, d) {
  if (!m.pz && !m.pn || m.man) return undefined; { const i = x - m.x, j = z - m.z, c = sin(m.ry), e = cos(m.ry), av = i * c + j * e; if (av > -m.L / 2 - 1.2 && av < m.L / 2 + .5 && abs(i * e - j * c) < 3.3) return true; } if (m.v < .5) return false; const C = V.C, t = d + m.L / 2, l = V.lung(m), vicino = (q, k) => { const P = rotta(C, q, k) || V.curva(q.di, q.do, k); return hypot(q.a * 6 + 3 + P[0] - x, q.b * 6 + 3 + P[1] - z) < 2.3; };
  let u = 1; for (; u < t && m.s + u / l < 1; u += 1.2) if (vicino(m, m.s + u / l)) return true; const [i, j] = LATI[m.do]; u -= (1 - m.s) * l; F.a = m.a + i; F.b = m.b + j; F.l = C.vicL(C.str.get(C.kS(m)) || m, i, j)?.l; F.di = m.do; F.do = m.pro ?? m.do; const l2 = lungo(C, F) ?? 6; for (u = max(0, u); u < t - (1 - m.s) * l && u < l2; u += 1.2) if (vicino(F, u / l2)) return true; return false;
}
// da dove si entra per uscire verso d, e dove si esce entrando in direzione d
const altra = (p, e) => p.A === e ? p.B : p.B === e ? p.A : -1;
export const entra = (C, s, d) => { const p = pezzo(C, s), e = p ? altra(p, d) : -1; return e < 0 ? d : (e + 2) % 4; };
export const esce = (C, s, d) => { const p = pezzo(C, s), e = p ? altra(p, (d + 2) % 4) : -1; return e < 0 ? d : e; };
// punto del mondo a k della corsia che esce verso d: [x, z, ry]
export function posto(C, s, d, k, r = 1) { const p = pezzo(C, s), e = p ? altra(p, d) : -1; if (e < 0) return null; const q = qui(p, p.B === d ? 1 : -1, k, r); return [q[0], q[1], atan2(q[2], q[3])]; }
// a che punto della corsia (entrando in direzione di) si è più vicini a un punto del mondo
export function quanto(C, k, di, x, z) { const s = C.str.get(k), p = s && pezzo(C, s); if (!p) return undefined; const d = esce(C, s, di); let b = .5, m = 1e9; for (let i = 0; i <= 20; i++) { const q = posto(C, s, d, i / 20); if (!q) return undefined; const e = hypot(q[0] - x, q[1] - z); if (e < m) { m = e; b = i / 20; } } return max(.2, min(.84, b)); }
// chi guida a mano: l'auto sale in strada nella sua corsia e in curva ci resta
export function sale(C, s, io) { const p = pezzo(C, s); if (!p) return; let b = null, m = 9; for (const d of [p.A, p.B]) { const q = posto(C, s, d, .5), e = q && abs(Math.atan2(sin(q[2] - io.ry), cos(q[2] - io.ry))); if (q && e < m) { m = e; b = q; } } if (b) { io.x = b[0]; io.z = b[1]; io.ry = b[2]; io.y = C.suolo(b[0], b[1], s.y); } }
// levetta avanti: in curva l'auto segue la strada e rallenta quanto basta. Se si sterza o si guarda altrove comanda chi guida. Dà la velocità giusta, 0 = niente da fare
export function tiene(C, io, dt, di) {
  if (io.v < 1 || abs(di) > 1.3 || abs(di) > .3 && abs(io.jx) > .25) return 0; const s = C.strA(io.x, io.z, io.y), p = s?._pz; if (!p || !C.auto(s)) return 0; const d = dove(p, io.x, io.z); if (!d) return 0; let g = punto(p, d[0], d[1]); const v = g[2] * sin(io.ry) + g[3] * cos(io.ry) > 0 ? 1 : -1, x = g[2], z = g[3]; g = punto(p, d[0] + v * io.v / 9 / p.L, 0); const r = atan2(g[2] * v, g[3] * v) - io.ry, e = atan2(sin(r), cos(r)); if (abs(e) > .7) return 0;
  io.ry += e * min(1, dt * 9); const q = (v - d[1]) * min(1, dt * 3); io.x -= z * q; io.z += x * q; let R = 99; for (const g of p.seg) if (g.R) R = min(R, g.R); return R < 7 ? 7 : R < 10 ? 9 : 14;
}

// ---- persone ----
// strada vera sotto i piedi: nell'angolo lasciato libero da una curva larga c'è prato, non strada
export function vera(C, x, z, y) { const s = C.strA(x, z, y); if (!s?._pz || dove(s._pz, x, z, 3.02)) return s; const q = C.due ? C.coppia(s) : undefined; return q && !q._pz && (y === undefined || abs(q.y - y) < 2.6) ? q : undefined; }
export const inCorsia = (p, x, z) => { const d = dove(p, x, z, 3.02); return !!d && abs(d[1]) < CORSIA; };
// da qui al centro della strada
export function asse(s, x, z) { const d = s._pz && dove(s._pz, x, z, 9); if (!d) return [s.a * 6 + 3 - x, s.b * 6 + 3 - z]; const g = punto(s._pz, d[0], 0); return [g[0] - x, g[1] - z]; }
// dove mettere i nodi di mezzo: dove il rettilineo diventa arco, se non è troppo vicino a un capo
const mezzo = p => { let u = 0, b = .5, m = .26; for (const g of p.seg) { u += g.l; const d = abs(u / p.L - .5); if (d < m) { m = d; b = u / p.L; } } return b; };
// i nodi dei marciapiedi in curva: sei invece di quattro, due a ogni capo e due in mezzo. I numeri 0..3 restano gli angoli di sempre (nord-ovest in senso orario),
// così chi si attacca da fuori (strade dritte, rotonde) li trova al solito posto. la = -1 a sinistra, 1 a destra di chi va da A a B
const Q = [[0, 1], [1, 2], [3, 2], [0, 3]], NUM = {};
function numeri(p) { return NUM[p.A * 4 + p.B] ||= (() => { const A = Q[p.A], a = p.A < 2 ? [1, -1] : [-1, 1], b = p.B < 2 ? [-1, 1] : [1, -1], B = Q[p.B].map(i => A.includes(i) ? 4 : i), via = [0, 1, 2, 3, 4, 5].filter(i => !A.includes(i) && !B.includes(i)), n = []; A.forEach((i, k) => n[i] = [0, a[k]]); B.forEach((i, k) => n[i] = [2, b[k]]); via.forEach((i, k) => n[i] = [1, k ? 1 : -1]); return { A, B, n, dove: (c, la) => n.findIndex(q => q[0] === c && q[1] === la) }; })(); }
export function nodi(C, s, N) {
  const p = pezzo(C, s); if (!p) return 0; const t = .42 / p.L, K = [[t, p.A], [mezzo(p), -1], [1 - t, p.B]]; for (const [c, la] of numeri(p).n) { const [k, en] = K[c], [x, z, dx, dz] = punto(p, k, la * BORDO); N.push({ x, z, y: s.y + .24 + quota(s, x, z), v: [], s, la, en, ix: dz * la, iz: -dx * la }); } return 1;
}
// attraversare si può dove si poteva prima: ai due capi della casella
export function lega(C, s, m, i, unisci, ped, inc) {
  const p = pezzo(C, s); if (!p) return 0; const q = numeri(p); for (const [[a, b], d] of [[q.A, p.A], [q.B, p.B]]) { const v = C.vic(s, ...LATI[d]); unisci(i + a, i + b, m & 1 << d && !ped && v?.t !== 'ped' ? inc ? 1.1 : 3.5 : 1); } for (const la of [-1, 1]) for (const c of [0, 1]) unisci(i + q.dove(c, la), i + q.dove(c + 1, la)); return 1;
}
// i due nodi sul lato d, prima quello più a ovest (o più a nord)
export function bordo(C, s, i, d) { const p = pezzo(C, s), q = p && numeri(p), [a, b] = !p ? Q[d] : p.A === d ? q.A : p.B === d ? q.B : Q[d]; return [i + a, i + b]; }
export const attra = (C, a, b) => { const s = a.s, d = a.en; return a.la !== b.la && d >= 0 && d === b.en && C.auto(s) && C.maschera(s) & 1 << d && C.auto(C.vic(s, ...LATI[d])) ? 1 : 0; };
// chi cammina in alto resta sul marciapiede anche quando si scansa: dal bordo non si scende
export function resta(C, p, q) {
  for (const w of [q, p.pa]) { const s = w?.net && w.cu; if (!s) continue; let x, z; if (s._pz) { const d = dove(s._pz, p.x, p.z, 4.2); if (!d) continue; if (abs(d[1]) <= 2.85) return; [x, z] = punto(s._pz, d[0], d[1] > 0 ? 2.85 : -2.85); } else [x, z] = C.parapetto(s, p.x, p.z); if (hypot(x - p.x, z - p.z) < .7) { p.x = x; p.z = z; } return; }
}
// in salita i piedi seguono la strada punto per punto
export function piede(C, p, q, c) { const s = vera(C, p.x, p.z, p.y); return s && !s._pz && s.pd && !q.tra && s.t !== 'ter' ? s.y + (s.t === 'ped' ? .18 : .22) + quota(s, p.x, p.z) : c; }
