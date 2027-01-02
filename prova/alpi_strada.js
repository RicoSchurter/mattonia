// La strada che sale da sola: dal punto in alto cerca la via più vicina, con tornanti, muretti e, solo se serve, un ponte o una galleria corta
import { B, Forma, malla, unisci } from './motore.js';
import { CASA } from './mondo.js';
import { pianura } from './alpi_forme.js'; import { inclina } from './salite.js'; import { strada as disegna, portale } from './edifici2.js';
const { floor, min, max, abs } = Math, DIR = [[0, -1, 1], [1, 0, 2], [0, 1, 4], [-1, 0, 8]], HM = 48;
let g_ = null, pa = null, cap = 0;
const buca = s => !s || s.t === 'fer' || s.tu || s.l;
// ci si può attaccare senza lasciare uno scalino?
function attacco(C, s) { if (buca(s) || s.ponte && s.h > 4 || C.coppia(s)) return 0; let n = 0; for (const [x, z] of DIR) { const q = C.vicL(s, x, z); if (!q) continue; n++; if (q.h !== s.h) { const m = C.maschera(q); if (m & 10 && m & 5) return 0; } } return n < 4; }
// da (a, b) in alto fino a una strada. Lavora a pezzetti: dà il controllo ogni tanto
export function* cerca(C, te, a0, b0, o = {}) {
  const h0 = o.h ?? te.cas(a0, b0)[0], esce = o.dir, no = o.no || new Set(); const da0 = o.da; let dm = 1e9, near = null; if (da0) { near = { a: da0[0], b: da0[1] }; dm = 0; } else for (const s of C.str.values()) { if (!attacco(C, s)) continue; const d = abs(s.a - a0) + abs(s.b - b0) + abs(s.h - h0) * .3; if (d < dm) { dm = d; near = s; } }
  // nessuna strada vicina: si scende fino al piano
  const piede = !near || dm > 62 ? 1 : 0; if (piede) near = null; const mg = 15, A0 = min(a0, near?.a ?? a0) - mg - (near ? 0 : 8), A1 = max(a0, near?.a ?? a0) + mg + (near ? 0 : 8), B0 = min(b0, near?.b ?? b0) - mg - (near ? 0 : 8), B1 = max(b0, near?.b ?? b0) + mg + (near ? 0 : 8), W = A1 - A0 + 1, D = B1 - B0 + 1, NS = W * D * 8 * HM; if (NS > 9e6) return { m: 'Troppo lontano da una strada' };
  if (cap < NS) { g_ = new Float32Array(NS); pa = new Int32Array(NS); cap = NS; } const g = g_, pr = pa; g.fill(1e9, 0, NS); yield;
  // quanto manca alla strada più vicina, a passi
  const ma = new Float32Array(W * D).fill(1e9), at = new Int16Array(W * D).fill(-1), casa = new Array(W * D); for (let i = 0; i < W; i++) for (let j = 0; j < D; j++) { const s = C.str.get((A0 + i) + ',' + (B0 + j)); if (s && !piede && (!da0 || s.a === da0[0] && s.b === da0[1]) && (da0 ? !buca(s) : attacco(C, s)) && !no.has(s.a + ',' + s.b)) { ma[i * D + j] = 0; at[i * D + j] = s.h; } } const libera = da0 && !C.pila(da0[0], da0[1]).length, hl = libera ? te.cas(da0[0], da0[1])[0] : 4; if (libera) ma[(da0[0] - A0) * D + da0[1] - B0] = 0; if (piede) for (let i = 0; i < W; i++) for (let j = 0; j < D; j++) { const q = casa[i * D + j] = te.cas(A0 + i, B0 + j); if (q[3] === 0 && q[2] <= 4) ma[i * D + j] = 0; }
  yield; for (let i = 0; i < W; i++) for (let j = 0; j < D; j++) { const k = i * D + j; if (i) ma[k] = min(ma[k], ma[k - D] + 1); if (j) ma[k] = min(ma[k], ma[k - 1] + 1); } for (let i = W - 1; i >= 0; i--) for (let j = D - 1; j >= 0; j--) { const k = i * D + j; if (i < W - 1) ma[k] = min(ma[k], ma[k + D] + 1); if (j < D - 1) ma[k] = min(ma[k], ma[k + 1] + 1); }
  // mucchio ordinato
  const Hf = [], Hi = []; const su = (f, n) => { let i = Hf.length; Hf.push(f); Hi.push(n); while (i) { const p = (i - 1) >> 1; if (Hf[p] <= f) break; Hf[i] = Hf[p]; Hi[i] = Hi[p]; i = p; } Hf[i] = f; Hi[i] = n; }, giu = () => { const r = Hi[0], f = Hf.pop(), n = Hi.pop(), l = Hf.length; if (l) { let i = 0; for (; ;) { let c = i * 2 + 1; if (c >= l) break; if (c + 1 < l && Hf[c + 1] < Hf[c]) c++; if (Hf[c] >= f) break; Hf[i] = Hf[c]; Hi[i] = Hi[c]; i = c; } Hf[i] = f; Hi[i] = n; } return r; };
  const st = (i, j, d, c, h) => (((i * D + j) * 4 + d) * 2 + c) * HM + h, spese = (i, j, h) => { const k = i * D + j, q = casa[k] ||= te.cas(A0 + i, B0 + j); if (q[3] === 1) return -1; const t = q[0], r = q[2] - q[1]; if (q[3] === 2) return h >= 3 ? 3.4 + max(0, h - 5) * .2 : -1; const c = t - h; if (c >= 0) return c === 0 ? 0 : c === 1 ? .2 : c === 2 ? .6 : c === 3 ? 1.5 : c === 4 ? 3 : q[1] - h >= 5 ? 3.6 : -1; const f = -c; return (f === 1 ? .2 : f === 2 ? .7 : f < 16 ? 2.6 + f * .22 : -1) + max(0, r - 5) * .08; };
  const I0 = a0 - A0, J0 = b0 - B0, kA = new Set(); void kA; for (let d = 0; d < 4; d++) { if (esce !== undefined && !esce.includes(d)) continue; const s = st(I0, J0, d, 1, h0); g[s] = 0; pr[s] = -1; su(ma[I0 * D + J0], s); }
  let n = 0, fin = -1, ult = null; const lim = o.max || 260000, di = s => { const h = s % HM; let r = (s - h) / HM; const c = r & 1; r >>= 1; const d = r & 3; r >>= 2; return [floor(r / D), r % D, d, c, h]; };
  // un antenato accanto (non quello da cui si viene) farebbe un incrocio per sbaglio
  const tocca = (s, x, y) => { let q = pr[s], k = 0; while (q >= 0 && k++ < 400) { const r = floor(q / HM / 8), i = floor(r / D), j = r % D; if (abs(i - x) + abs(j - y) < 2) return 1; q = pr[q]; } return 0; };
  while (Hf.length && n++ < lim) {
    if (n % 2500 === 0) yield; const s = giu(), [i, j, d, c, h] = di(s), gs = g[s]; const k0 = i * D + j; if ((piede || libera) && ma[k0] === 0 && (libera ? abs(h - hl) < 2 : h <= 4) && pr[s] >= 0) { fin = s; break; }
    const p1 = pr[s], P = p1 >= 0 ? di(p1) : null; for (let e = 0; e < 4; e++) { if ((e + 2) % 4 === d && p1 >= 0 || p1 < 0 && e !== d) continue; const cu = p1 >= 0 && e !== d ? 1 : 0; if (cu && c) continue; // due curve attaccate no
      if (cu && P) { const p2 = pr[p1]; if (p2 >= 0 && P[3] === 0) { const Q = di(p2); void Q; } } const x = i + DIR[e][0], y = j + DIR[e][1]; if (x < 1 || y < 1 || x > W - 2 || y > D - 2) continue; const k = x * D + y, ar = at[k];
      if (ar >= 0) { if (abs(ar - h) > 1 || cu && ar !== h || pr[s] < 0 && ar !== h) continue; fin = s; ult = [x, y, ar]; break; }
      // non correre accanto a un'altra strada
      let vic = 0; for (const [u, v] of DIR) { const q = C.str.get((A0 + x + u) + ',' + (B0 + y + v)); if (q && abs(q.h - h) < 3 && q.t !== 'fer' && !(x + u === i && y + v === j)) vic = at[(x + u) * D + y + v] >= 0 ? max(vic, 1) : 2; } if (vic === 2) continue;
      if (tocca(s, x, y)) continue; for (let dh = -1; dh <= 1; dh++) { const H = h + dh; if (H < 2 || H >= HM || p1 < 0 && dh) continue; // la casella di arrivo in alto è piana
        const sp = spese(x, y, H); if (sp < 0) continue; const ns = st(x, y, e, cu, H), v = gs + 1 + sp + (cu ? 1.1 + abs(dh) * .5 : 0) + (dh > 0 ? 1.6 : 0) + vic * .3; if (v < g[ns] - 1e-4) { g[ns] = v; pr[ns] = s; su(v + ma[k] + max(0, (piede ? H - 4 : 0)) * .2, ns); } } }
    if (fin >= 0 && ult) break; }
  if (fin < 0) return { m: 'Non trovo un passaggio: prova un punto più in là' };
  const L = []; for (let s = fin; s >= 0; s = pr[s]) { const q = di(s); L.push({ a: A0 + q[0], b: B0 + q[1], h: q[4] }); } const da = ult && { a: A0 + ult[0], b: B0 + ult[1], h: ult[2] }; if (da) { const s = C.str.get(da.a + "," + da.b); let m = s ? C.maschera(s) : 0; for (const [x, z, b] of DIR) if (L[0].a - da.a === x && L[0].b - da.b === z) m |= b; da.dr = dritta(m); } rifinisci(L, da, te, o.fisso ? L.length - 1 : -1); return { ok: 1, L, da, n };
}
// la forma della casella nel tratto: bit delle direzioni
const masch = (L, i, da) => { let m = 0; for (const q of [i ? L[i - 1] : da, L[i + 1]]) if (q) for (const [x, z, b] of DIR) if (q.a - L[i].a === x && q.b - L[i].b === z) m |= b; return m; }, dritta = m => !(m & 10) || !(m & 5);
// dislivelli più dolci: se due caselle vicine si possono scambiare la fatica, meglio; poi ponti, gallerie e inclinazioni
function rifinisci(L, da, te) {
  for (const [i, s] of L.entries()) { const q = te.cas(s.a, s.b); s.m = masch(L, i, da); s.dr = dritta(s.m); s.ponte = false; s.tu = 0; s.dep = 0; if (q[3] === 2) { s.ponte = true; s.dep = max(4, s.h - 1); } else if (q[1] - s.h >= 5 && i && i < L.length - 1) s.tu = 1; else if (s.h - q[0] >= 3) { s.ponte = true; s.dep = s.h - q[1] + 1; } }
  for (const [i, s] of L.entries()) { s.pd = null; if (!s.dr) continue; const v = !(s.m & 10) && s.m ? 1 : 0, e = k => { const [x, z, b] = DIR[k]; if (!(s.m & b)) return 0; const q = i && L[i - 1].a === s.a + x && L[i - 1].b === s.b + z ? L[i - 1] : L[i + 1]?.a === s.a + x && L[i + 1]?.b === s.b + z ? L[i + 1] : da; const d = q.h - s.h; return d && (q === da ? q.dr : q.dr) ? d / 2 : d; }, p = e(v ? 0 : 3), q = e(v ? 2 : 1); if (p || q) s.pd = [v, p, q]; }
}
const fondo = s => s.h + floor(min(0, s.pd?.[1] ?? 0, s.pd?.[2] ?? 0) - 1e-6 + (s.pd ? 0 : 1e-6));
// la terra attorno alla strada: trincee con muretto e poi prato che scende
export function campo(te, L) { const T = [], fe = []; for (const s of L) if (s.tu) fe.push([s.a, s.b]); else if (!s.ponte) T.push([s.a, s.b, fondo(s)]); if (!T.length) { const s = L[0]; T.push([s.a, s.b, te.cas(s.a, s.b)[0]]); } for (const s of L) if (!T.some(t => t[0] === s.a && t[1] === s.b) && !fe.some(t => t[0] === s.a && t[1] === s.b)) fe.push([s.a, s.b]); const c = pianura(te, T, 0, 2, .95, fe); for (const s of L) if (s.ponte) { const M = fondo(s); for (let x = 0; x < CASA; x++) for (let z = 0; z < CASA; z++) { const i = c.i(s.a * CASA + x, s.b * CASA + z); if (i >= 0 && c.n[i] > M && c.t[i] === 0) c.n[i] = M; } } c.forza = new Set(L.map(s => floor(s.a / 4) + ',' + floor(s.b / 4))); return c; }
// il disegno della strada prima che ci sia
export function modello(C, L, t, da) { const P = []; L.forEach((s, i) => { if (s.tu) return; const F = new Forma(); disegna(F, t, s.m, t === 'ter' ? 0 : 3, s.ponte ? { p: (s.a + s.b) % 2 === 0, q: 0, lu: 0, h: max(6, (s.dep || 4) * B + 1.5) } : null, [], 1, 0, 0); if (s.pd && !s.ponte) F.box(.02, -2.7, .02, 5.96, 2.6, 5.96, 0x8F887C, { d: 0, r: .9 }); let bo = 0; for (const q of [L[i - 1], L[i + 1]]) if (q?.tu) for (const [x, z, b] of DIR) if (q.a - s.a === x && q.b - s.b === z) bo |= b; if (bo) portale(F, bo); let M = F.dati(); if (s.pd) M = inclina(M, s.pd); P.push({ d: M, x: s.a * CASA, y: s.h * B + .03, z: s.b * CASA }); }); void C; void da; return P.length ? malla(unisci(P), { value: 1e6 }) : null; }
