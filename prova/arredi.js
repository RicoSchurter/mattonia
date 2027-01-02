// Arredi: ogni stanza diventa un elenco di mobili veri, che si spostano, si girano, si colorano e si salvano in poche cifre.
// Coordinate della stanza: 0,0 in fondo a sinistra, x a destra, z verso l'ingresso. q = verso: 0 guarda avanti, 1 a destra, 2 indietro, 3 a sinistra
import { Forma, chiaveCol, lin } from './motore.js';
import { attrezzi, STANZE, altro, TINTE } from './interni.js';
import { MOBILI } from './mobili.js';
const PI = Math.PI, AC = PI / 2, M = .36, cl = (v, a, b) => Math.max(a, Math.min(b, v));
export const giro = (q, x, z) => q === 1 ? [z, -x] : q === 2 ? [-x, -z] : q === 3 ? [-z, x] : [x, z];
class Rileva extends Forma { constructor() { super(); this.pz = []; } ini(c, o) { this.pz.push(this.p.length / 3); return super.ini(c, o); } }
// gira e sposta dei pezzi già disegnati, animazioni comprese
export function sposta(d, q, x, y, z, out, tin) {
  const N = d.p.length / 3, b = out.p.length / 3, T = tin && Object.keys(tin).length ? Object.fromEntries(Object.entries(tin).map(([k, h]) => [k, lin(h)])) : null;
  for (let i = 0; i < N; i++) {
    const j = i * 3, k = i * 4, [X, Z] = giro(q, d.p[j], d.p[j + 2]), [A, B] = giro(q, d.n[j], d.n[j + 2]); out.p.push(X + x, d.p[j + 1] + y, Z + z); out.n.push(A, d.n[j + 1], B); const t = T && T[chiaveCol(d.c[j], d.c[j + 1], d.c[j + 2])]; t ? out.c.push(t.r, t.g, t.b) : out.c.push(d.c[j], d.c[j + 1], d.c[j + 2]);
    let w = d.m[k + 3], a0 = d.a[k], a1 = d.a[k + 1], a2 = d.a[k + 2], a3 = d.a[k + 3]; if (w > .5 && (w < 5.5 || w > 7.5 && w < 8.5)) { const [P, Q] = giro(q, a0, a2); a0 = P + x; a1 += y; a2 = Q + z; if (w < 3.5 && Math.abs(w - 2) > .5) { const r = Math.round(w); if (r === 3 && q > 1 || r === 1 && (q === 1 || q === 2)) a3 = -a3; if (q % 2) w = 4 - r; } } else if (w >= 5.5 && w < 7) a2 = (a2 + q) % 4;
    out.m.push(d.m[k], d.m[k + 1], d.m[k + 2], w); out.a.push(a0, a1, a2, a3);
  }
  for (let i = 0; i < d.i.length; i++) out.i.push(d.i[i] + b); return out;
}
const vuoto = () => ({ p: [], n: [], c: [], m: [], a: [], i: [] });
const scatola = L => L.reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2]), Math.max(a[3], b[3]), Math.max(a[4], b[4]), Math.max(a[5], b[5])], [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]);
export const gira = (b, q, x = 0, y = 0, z = 0) => { const [a, c] = giro(q, b[0], b[2]), [e, f] = giro(q, b[3], b[5]); return [Math.min(a, e) + x, b[1] + y, Math.min(c, f) + z, Math.max(a, e) + x, b[4] + y, Math.max(c, f) + z]; };
// pezzi disegnati da v0,i0,z0 in poi diventano un mobile a sé
function taglia(F, v0, i0, z0) {
  const d = vuoto(), v1 = F.p.length / 3; d.p = F.p.splice(v0 * 3); d.n = F.n.splice(v0 * 3); d.c = F.c.splice(v0 * 3); d.m = F.m.splice(v0 * 4); d.a = F.a.splice(v0 * 4); d.i = F.i.splice(i0).map(i => i - v0); const S = F.pz.splice(z0), pr = []; S.push(v1);
  for (let k = 0; k + 1 < S.length; k++) { const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = S[k] - v0; i < S[k + 1] - v0; i++) for (let e = 0; e < 3; e++) { const t = d.p[i * 3 + e]; if (t < b[e]) b[e] = t; if (t > b[e + 3]) b[e + 3] = t; } if (b[0] < 1e8) pr.push(b); } return { d, pr, b: scatola(pr) };
}
const unisciIn = (A, B) => { const q = (B.q - A.q + 4) % 4, [x, z] = giro((4 - A.q) % 4, B.x - A.x, B.z - A.z), y = B.y - A.y; sposta(B.d, q, x, y, z, A.d); for (const b of B.pr) A.pr.push(gira(b, q, x, y, z)); A.b = scatola(A.pr); for (const s of B.P) A.P.push(giraPosto(s, q, x, y, z)); };
const giraPosto = (s, q, x, y, z) => { const [a, b] = giro(q, s.x, s.z); return { ...s, x: a + x, y: s.y + y, z: b + z, ry: s.ry + q * AC }; };
const firma = d => { let h = d.i.length * 31 + d.p.length; for (let i = 0; i < d.p.length; i += 7) h = (h * 33 + Math.round(d.p[i] * 50)) | 0; return (h >>> 0).toString(36).slice(-4); };
const SEDERE = { sedia: 1, sgab: 1 }, PIANI = { tavolo: 1, tondo: 1, scriv: 1, banco: 1 };
// che cosa è: t tappeto, q appeso al muro, m con la schiena al muro, s piccolo (sta anche sopra), w parete, c libero
const genere = (b, n) => n === 'parete' ? 'w' : b[4] < .1 ? 't' : n === 'quadro' || n === 'scritta' ? 'q' : n && 'letto castello divano armadio scaffale cucina frigo wc lavabo vasca comodino tv'.includes(n) ? 'm' : b[1] > .9 && b[5] - b[2] < .5 ? 'q' : n ? 'c' : b[2] > -.14 && b[2] < .14 && b[4] > .7 && b[3] - b[0] > .8 ? 'm' : 'c';
const memo = new Map();
// la stanza com'era, letta dalla sua ricetta
export function rilievo(id, S, p, v = 0) {
  const w = S.w - 2 * M, d = S.d - 2 * M, ch = [id, p, v, w.toFixed(2), d.toFixed(2)].join('|'); let R = memo.get(ch); if (R) { memo.delete(ch); memo.set(ch, R); return R; }
  const F = new Rileva(), P = [], IT = []; let pr = 0, cur = null, nome = null, gru = 0; F.apre = (x, z, q, y) => { if (pr++) return; cur = { x, z, q, y: y || 0, n: nome, g: nome ? gru : 0, v: F.p.length / 3, i: F.i.length, z0: F.pz.length, P0: P.length }; F.at(0, 0, 0, 0); };
  F.chiude = () => { if (--pr) return; const c = cur; cur = null; const t = taglia(F, c.v, c.i, c.z0), L = P.splice(c.P0); if (!t.pr.length) { for (const s of L) P.push(giraPosto(s, c.q, c.x, c.y, c.z)); return; } IT.push({ x: c.x, y: c.y, z: c.z, q: c.q, n: c.n, g: c.g, P: L, ...t }); };
  const A = attrezzi(F, P, v, w, TINTE[(v + p * 3) % 8], d); for (const k in A) if (typeof A[k] === 'function' && !['qui', 'posto', 'box', 'cyl', 'sfe', 'specchio'].includes(k)) { const f = A[k]; A[k] = (...a) => { const mio = nome == null; if (mio) { nome = k; gru++; } try { return f(...a); } finally { if (mio) nome = null; } }; }
  (STANZE[id] || altro)(A, p, w, d, v);
  // i pezzi sciolti: quelli vicini tra loro sono un mobile
  if (F.pz.length) { const t = taglia(F, 0, 0, 0), G = []; const S0 = []; let k = 0; for (const b of t.pr) { void k; S0.push({ b, L: [b] }); } for (let i = 0; i < S0.length; i++) { const a = S0[i]; const q = G.find(g => toccano(g.b, a.b, -.06)); if (q) { q.L.push(...a.L); q.b = scatola([q.b, a.b]); } else G.push(a); } R = { sciolti: G.length };
    // ogni triangolo va al gruppo che lo contiene
    const D = G.map(() => ({ ...vuoto(), map: new Map() })); for (let i = 0; i < t.d.i.length; i += 3) { const a = t.d.i[i] * 3, x = t.d.p[a], y = t.d.p[a + 1], z = t.d.p[a + 2], g = G.findIndex(g => x >= g.b[0] - .01 && x <= g.b[3] + .01 && y >= g.b[1] - .01 && y <= g.b[4] + .01 && z >= g.b[2] - .01 && z <= g.b[5] + .01), o = D[Math.max(0, g)]; for (let e = 0; e < 3; e++) { const s = t.d.i[i + e]; let n = o.map.get(s); if (n === undefined) { n = o.p.length / 3; o.map.set(s, n); o.p.push(...t.d.p.slice(s * 3, s * 3 + 3)); o.n.push(...t.d.n.slice(s * 3, s * 3 + 3)); o.c.push(...t.d.c.slice(s * 3, s * 3 + 3)); o.m.push(...t.d.m.slice(s * 4, s * 4 + 4)); o.a.push(...t.d.a.slice(s * 4, s * 4 + 4)); } o.i.push(n); } }
    G.forEach((g, i) => { const x = (g.b[0] + g.b[3]) / 2, z = g.b[2], pr = g.L.map(b => [b[0] - x, b[1], b[2] - z, b[3] - x, b[4], b[5] - z]); IT.push({ x, y: 0, z, q: 0, n: null, g: 0, sc: 1, P: [], d: sposta(D[i], 0, -x, 0, -z, vuoto()), pr, b: scatola(pr) }); }); }
  // quello che sta sopra un mobile, o nello stesso gesto, fa parte del mobile
  const L = []; for (const a of IT) { const g = a.g && L.find(q => q.g === a.g); if (g) { unisciIn(g, a); continue; } const B = gira(a.b, a.q, a.x, a.y, a.z), cx = (B[0] + B[3]) / 2, cz = (B[2] + B[5]) / 2; let su = null; if (B[1] > .2) for (const q of L) { const C = gira(q.b, q.q, q.x, q.y, q.z); if (cx > C[0] - .05 && cx < C[3] + .05 && cz > C[2] - .05 && cz < C[5] + .05 && q.pr.some(r => { const e = gira(r, q.q, q.x, q.y, q.z); return Math.abs(e[4] - B[1]) < .14 && e[0] < B[3] && e[3] > B[0] && e[2] < B[5] && e[5] > B[2]; })) su = q; } if (su) unisciIn(su, a); else L.push(a); }
  // dove sta in piedi la gente: se guarda un mobile da vicino, il posto è di quel mobile
  const LB = []; for (const s of P) { let m = null, dm = .95; for (const a of L) { const C = gira(a.b, a.q, a.x, a.y, a.z); if (a.n === 'parete' || C[4] < .1 && s.y > -.3) continue; const dentro = s.x > C[0] && s.x < C[3] && s.z > C[2] && s.z < C[5]; let e = 9; if (dentro && (s.y > .1 || s.posa === 1 || C[4] < .1)) e = -1; else if (C[4] > .4) for (const t of [.3, .6, .9, 1.15]) { const X = s.x + Math.sin(s.ry) * t, Z = s.z + Math.cos(s.ry) * t; if (X > C[0] && X < C[3] && Z > C[2] && Z < C[5]) { e = t; break; } } if (e < dm) { dm = e; m = a; } } if (m) { const [x, z] = giro((4 - m.q) % 4, s.x - m.x, s.z - m.z); m.P.push({ ...s, x, z, y: s.y - m.y, ry: s.ry - m.q * AC }); } else LB.push(s); }
  L.forEach((a, i) => { a.k = i + '.' + firma(a.d); a.t = genere(a.b, a.n); a.i0 = i; if (SEDERE[a.n]) a.se = 1; if (PIANI[a.n] || a.n == null && a.t === 'c' && a.b[4] < 1.2 && a.b[4] > .6) a.pi = 1; });
  R = { w, d, v, p, id, L, P: LB, sciolti: R?.sciolti || 0 }; memo.set(ch, R); if (memo.size > 24) memo.delete(memo.keys().next().value); return R;
}
export const toccano = (a, b, m = .06) => a[0] < b[3] - m && a[3] > b[0] + m && a[1] < b[4] - m * .7 && a[4] > b[1] + m * .7 && a[2] < b[5] - m && a[5] > b[2] + m;
// un mobile del catalogo, disegnato una volta sola
const cat = new Map(); export const CATALOGO = Object.fromEntries(MOBILI.map(m => [m.id, m]));
export function mobile(id) {
  let R = cat.get(id); if (R) return R; const m = CATALOGO[id]; if (!m) return null; const F = new Rileva(), P = []; const A = attrezzi(F, P, 1, 99, 0xC7202A, 99); A.pianta = (x, z, s = 1, c = 0x3E9A3A) => A.qui(x, z, 0, () => { A.cyl(0, 0, 0, .28 * s, .22 * s, .42 * s, 0xC8553D, 10); A.sfe(0, .85 * s, 0, .46 * s, c, {}, 1, 1.15, 1, 8, 6); });
  A.qui(0, 0, 0, () => m.f(A)); const t = taglia(F, 0, 0, 0); R = { ...t, P, k: id, n: m.id, t: m.t || 'c', se: m.se, pi: m.pi, nome: m.n }; cat.set(id, R); return R;
}
// ---- lo stato di una stanza: muri, pavimento e mobili. Un mobile è { k, x, z, y, q, tin }; k col punto = mobile di com'era, senza = dal catalogo ----
export const defi = (R, k) => { if (!k.includes('.')) return mobile(k); const [i, f] = k.split('.'), a = R.L[+i]; return a && a.k === k ? a : R.L.find(q => q.k.split('.')[1] === f) || a || null; };
export const comera = R => ({ m: null, f: null, L: R.L.map(a => ({ k: a.k, x: a.x, z: a.z, y: a.y, q: a.q })) });
export const cifra = st => ({ ...(st.m != null ? { m: st.m } : {}), ...(st.f ? { f: st.f } : {}), i: st.L.map(a => { const r = [a.k, Math.round(a.x * 100), Math.round(a.z * 100), a.q, Math.round(a.y * 100), a.tin && Object.keys(a.tin).length ? a.tin : 0]; while (r.length > 4 && !r[r.length - 1]) r.pop(); return r; }) });
export const decifra = (c, R) => { const L = []; for (const a of Array.isArray(c?.i) ? c.i : []) { if (!Array.isArray(a) || typeof a[0] !== 'string' || !a.slice(1, 4).every(Number.isFinite)) continue; const d = defi(R, a[0]); if (!d) continue; const e = { k: a[0], x: a[1] / 100, z: a[2] / 100, q: ((a[3] % 4) + 4) % 4, y: (+a[4] || 0) / 100 }; if (a[5] && typeof a[5] === 'object') e.tin = { ...a[5] }; const b = gira(d.b, e.q, e.x, e.y, e.z); if (d.i0 != null && Math.abs(e.x - d.x) + Math.abs(e.z - d.z) < .03 && e.q === d.q) { L.push(e); continue; } if (b[0] < -.12) e.x -= b[0]; else if (b[3] > R.w + .12) e.x -= b[3] - R.w; if (b[2] < -.12) e.z -= b[2]; else if (b[5] > R.d + .12) e.z -= b[5] - R.d; L.push(e); } return { m: Number.isFinite(c?.m) ? c.m : null, f: Array.isArray(c?.f) ? c.f : null, L }; };
export const salvata = (o, p) => o.ar?.t === o.t ? o.ar.p?.[p] : null;
// la variante di com'era quando l'ha arredata: cambiare stile fuori non sposta niente dentro
export const versione = (o, p) => { const c = salvata(o, p); return Number.isFinite(c?.v) ? c.v : o.v || 0; };
export const stanza = (o, s, p) => { const R = rilievo(o.t, s, p, versione(o, p)), c = salvata(o, p); return { R, st: c ? decifra(c, R) : comera(R), mia: !!c }; };
// ---- pavimenti ----
const scur = (h, k) => { const f = s => cl(Math.round(((h >> s) & 255) * k), 0, 255); return f(16) << 16 | f(8) << 8 | f(0); };
export const PAVI = [['legno', 'Legno', 0xC79A63], ['mattonelle', 'Piastrelle', 0xE8EDF2], ['moquette', 'Moquette', 0x9CC4DA], ['scacchi', 'Scacchi', 0x565E68]];
export function pavimento(F, R, f) {
  const [t, c] = f, { w, d } = R, y = .0, a = -.02, B = w + .02, D = d + .02, P = (x, z, l, p, k, r = .45) => { const X = Math.min(x + l, B), Z = Math.min(z + p, D); if (X - x > .03 && Z - z > .03) F.box(x, y - .02, z, X - x, .04, Z - z, k, { r, d: 0 }); };
  if (t === 'legno') { let i = 0; for (let z = a; z < D; z += .5, i++) for (let x = a - (i % 3) * 1.1, j = 0; x < B; x += 3.3, j++) { const x0 = Math.max(a, x); P(x0, z, Math.min(x + 3.28, B) - x0, .48, scur(c, [1, .93, .97, .9][(i * 3 + j * 5) % 4])); } F.box(a, -.022, a, B - a, .03, D - a, scur(c, .7), { r: .8, d: 0 }); }
  else if (t === 'moquette') { F.box(a, y - .02, a, B - a, .04, D - a, c, { r: .95, d: 0 }); const s = scur(c, .88); for (const [x, z, l, p] of [[.25, .25, w - .5, .1], [.25, d - .35, w - .5, .1], [.25, .35, .1, d - .7], [w - .35, .35, .1, d - .7]]) F.box(x, .0, z, l, .028, p, s, { r: .95, d: 0 }); }
  else { const n = Math.max(2, Math.round(w)), m = Math.max(2, Math.round(d)), l = (B - a) / n, p = (D - a) / m, g = t === 'scacchi'; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) P(a + i * l, a + j * p, l - (g ? 0 : .04), p - (g ? 0 : .04), g ? (i + j) % 2 ? 0xF3EFE6 : c : (i * 7 + j * 3) % 5 ? c : scur(c, .96), .16); if (!g) F.box(a, -.022, a, B - a, .03, D - a, scur(c, .74), { r: .7, d: 0 }); }
}
// ---- ingombro: griglia dei passaggi ----
const C4 = .25;
export class Griglia {
  constructor(R, L, porta) {
    const nx = this.nx = Math.max(1, Math.ceil(R.w / C4)), nz = this.nz = Math.max(1, Math.ceil(R.d / C4)), B = this.B = new Uint8Array(nx * nz), g = .17; this.w = R.w; this.d = R.d; for (const a of L) { const D = defi(R, a.k); if (!D || D.t === 't' || D.t === 'q') continue; for (const b0 of D.pr) { const b = gira(b0, a.q, a.x, a.y, a.z); if (b[1] > 1.35 || b[4] < .16) continue; const i0 = Math.max(0, Math.ceil((b[0] - g) / C4 - .5)), i1 = Math.min(nx - 1, Math.floor((b[3] + g) / C4 - .5)), j0 = Math.max(0, Math.ceil((b[2] - g) / C4 - .5)), j1 = Math.min(nz - 1, Math.floor((b[5] + g) / C4 - .5)); for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) B[i * nz + j] = 1; } } this.porta = porta;
  }
  cella(x, z) { return [cl(Math.floor(x / C4), 0, this.nx - 1), cl(Math.floor(z / C4), 0, this.nz - 1)]; }
  piena(x, z) { const [i, j] = this.cella(x, z); return !!this.B[i * this.nz + j]; }
  libera(x, z, R = 6) { const [a, b] = this.cella(x, z); let m = null, dm = 1e9; for (let i = Math.max(0, a - R); i <= Math.min(this.nx - 1, a + R); i++) for (let j = Math.max(0, b - R); j <= Math.min(this.nz - 1, b + R); j++) if (!this.B[i * this.nz + j]) { const e = (i - a) ** 2 + (j - b) ** 2; if (e < dm) { dm = e; m = i * this.nz + j; } } return m; }
  // da una cella a tutte quelle che si raggiungono a piedi
  onda(da) { const { nx, nz, B } = this, V = new Int32Array(nx * nz).fill(-1); if (da == null) return V; const Q = [da]; V[da] = da; for (let h = 0; h < Q.length; h++) { const c = Q[h], i = Math.floor(c / nz), j = c % nz; for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + x, b = j + z, n = a * nz + b; if (a < 0 || b < 0 || a >= nx || b >= nz || B[n] || V[n] >= 0) continue; V[n] = c; Q.push(n); } } V.n = Q.length; return V; }
  raggiunte() { const p = this.porta || [this.w / 2, this.d - .5], V = this.onda(this.libera(p[0], p[1], 4)); return V; }
  vista(a, b) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / .12); for (let i = 1; i < n; i++) if (this.piena(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; }
  // tappe per andare da un punto all'altro girando intorno ai mobili
  strada(x, z, X, Z) { if (Math.hypot(X - x, Z - z) < .3) return []; const a = this.libera(x, z), b = this.libera(X, Z); if (a == null || b == null) return []; const V = this.onda(b); if (V[a] < 0) return []; const T = [], p = c => [(Math.floor(c / this.nz) + .5) * C4, (c % this.nz + .5) * C4]; let c = a; for (let k = 0; k < 4000; k++) { T.push(p(c)); if (c === b) break; c = V[c]; } const O = [T[0]]; let i = 0; while (i < T.length - 1) { let j = Math.min(T.length - 1, i + 40); while (j > i + 1 && !this.vista(T[i], T[j])) j--; O.push(T[j]); i = j; } return O; }
}
// ---- si può mettere qui? ----
const MSG = { muro: 'Il muro è qui: spostalo un po’ dentro', porta: 'Davanti alla porta si deve passare', tocca: 'Qui c’è già qualcosa', via: 'Così non si passa più' };
const portaB = (R, px) => [px - .62, 0, R.d - .75, px + .62, 2.3, R.d + .4];
export function vale(R, L, a, px, no) {
  const D = defi(R, a.k), b = gira(D.b, a.q, a.x, a.y, a.z); if (b[0] < -.13 || b[2] < -.13 || b[3] > R.w + .13 || b[5] > R.d + .13) return 'muro'; if (D.t === 't') return null; const pr = D.pr.map(r => gira(r, a.q, a.x, a.y, a.z));
  if (px != null) { const P = portaB(R, px); if (pr.some(r => toccano(r, P, .03))) return 'porta'; }
  for (const c of L) { if (c === a || no?.includes(c)) continue; const E = defi(R, c.k); if (!E || E.t === 't') continue; const e = gira(E.b, c.q, c.x, c.y, c.z); if (!toccano(b, e)) continue; if (E.pr.some(r => { const t = gira(r, c.q, c.x, c.y, c.z); return toccano(b, t) && pr.some(u => toccano(u, t)); })) return 'tocca'; } return null;
}
export const perche = k => MSG[k] || '';
// resta sempre un passaggio libero dalla porta verso il resto della stanza
export const passa = (R, L, px) => { const g = new Griglia(R, L, px != null ? [px, R.d - .35] : null), V = g.raggiunte(); let lib = 0; for (const b of g.B) if (!b) lib++; return { lib, n: V.n || 0, chiuse: lib - (V.n || 0) }; };
// ---- dalla stanza ai triangoli e ai posti ----
const tondo2 = new Map();
export function pezzi(R, a, out, q, x, y, z) { const D = defi(R, a.k); if (D) sposta(D.d, q, x, y, z, out, a.tin); return D; void tondo2; }
export function postiDi(R, st, px) {
  const g = new Griglia(R, st.L, px != null ? [px, R.d - .35] : null), V = g.raggiunte(), P = [], ok = s => { const [i, j] = g.cella(s.x, s.z), c = i * g.nz + j; return s.x > .1 && s.z > .1 && s.x < R.w - .1 && s.z < R.d - .1 && !g.B[c] && V[c] >= 0; };
  for (const a of st.L) { const D = defi(R, a.k); if (!D) continue; for (const s of D.P) { const e = giraPosto(s, a.q, a.x, a.y, a.z), sta = !s.letto && s.posa !== 1 && s.y < .1; if (e.x < .05 || e.z < .05 || e.x > R.w - .05 || e.z > R.d - .05 || sta && !ok(e)) continue; P.push(e); } } for (const s of R.P) if (ok(s)) P.push({ ...s });
  // almeno qualcuno in piedi, sparso dove c'è spazio
  let n = P.filter(s => !s.letto).length; for (let k = 0; n < 5 && k < 40; k++) { const s = { x: .6 + (k * 2.399 % 1) * (R.w - 1.2), y: 0, z: .6 + (k * 1.618 % 1) * (R.d - 1.2), ry: k * 1.3 % 6.28 - PI, posa: [0, 4, 0, 3][k % 4] }; if ((ok(s) || k > 24 && n < 3 && !g.piena(s.x, s.z)) && !P.some(q => Math.hypot(q.x - s.x, q.z - s.z) < .9)) { P.push(s); n++; } } return P;
}
// ---- costruisce la stanza nelle misure dell'edificio, come faceva la vecchia ricetta ----
export const base = S => { const F = new Forma(), [a, b, c, r] = S.o; F.at(a, b, c, r); return { o: F.mondo(S.x + M, S.y + .1, S.z + M), r }; };
export const inStanza = (S, X, Z) => { const { o, r } = base(S); return giro((4 - r) % 4, X - o[0], Z - o[2]); };
export function costruisci(F, o, S, p, px) {
  const { R, st, mia } = stanza(o, S, p); if (!mia) return null; const { o: O, r } = base(S), P = []; let t = 0; if (st.f) { F.at(O[0], O[1], O[2], r); pavimento(F, R, st.f); F.at(0, 0, 0, 0); }
  for (const a of st.L) { const [x, z] = giro(r, a.x, a.z), D = defi(R, a.k); pezzi(R, a, F, (a.q + r) % 4, O[0] + x, O[1] + a.y + (D.t === 't' ? .004 * ++t : 0), O[2] + z); }
  for (const s of postiDi(R, st, px)) { const [x, z] = giro(r, s.x, s.z); P.push({ ...s, x: O[0] + x, y: O[1] + s.y, z: O[2] + z, ry: s.ry + r * AC }); } return P;
}
// ---- muri: si colora solo la faccia di dentro ----
export function tingi(geo, S, col) {
  const { o, r } = base(S), P = geo.attributes.position.array, N = geo.attributes.normal.array, C = geo.attributes.color, c = col == null ? null : lin(col); geo.userData.c0 ||= C.array.slice(); const c0 = geo.userData.c0, w = S.w - 2 * M, d = S.d - 2 * M, e = .035; C.array.set(c0);
  if (c) for (let i = 0; i < P.length; i += 3) { const y = P[i + 1] - o[1]; if (y < -.12 || y > S.h - .1 || Math.abs(N[i + 1]) > .5) continue; const [x, z] = giro((4 - r) % 4, P[i] - o[0], P[i + 2] - o[2]); if (x < -.4 || z < -.4 || x > w + .4 || z > d + .4) continue; const [a, b] = giro((4 - r) % 4, N[i], N[i + 2]); if (a > .5 && Math.abs(x + .02) < e || a < -.5 && Math.abs(x - w - .02) < e || b > .5 && Math.abs(z + .02) < e || b < -.5 && Math.abs(z - d - .02) < e) { C.array[i] = c.r; C.array[i + 1] = c.g; C.array[i + 2] = c.b; } } C.needsUpdate = true;
}
