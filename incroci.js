// Strade su due piani: una casella può avere una seconda strada, sopra o sotto la prima.
// La prima sta in C.str con chiave "a,b", la seconda con chiave "a,b,1" e l = 1. Chi sta sopra lo dice solo il livello h.
// Chi si muove resta sul suo piano perché le caselle vicine si cercano sempre partendo da quella dove si è (vic, vicL).
import { B } from './motore.js'; import { DEF } from './dati.js'; import { CASA, H, acquaA, alt } from './mondo.js'; import { terreno, pendenza, quota } from './salite.js'; import { archi, curvo, dove, raggio, fuori, fuoriD, spreca, dentro, punto as lungoP } from './curve.js';
export const LUCE = 4;                                   // livelli liberi tra i due piani: ci passano autobus e treno
const DIR = [[0, -1, 1], [1, 0, 2], [0, 1, 4], [-1, 0, 8]], kk = (a, b, l) => l ? a + ',' + b + ',1' : a + ',' + b, giu = Math.floor, lim = (v, a, b) => Math.max(a, Math.min(b, v));
// l'ultima strada toccata dal dito: si sceglie il piano che si vede
export const DITO = { s: null };

// ---- metodi che si aggiungono alla città ----
export const piani = {
  kS(s) { return s.l ? s.a + ',' + s.b + ',1' : s.a + ',' + s.b; },
  pila(a, b) { const k = a + ',' + b, s = this.str.get(k), t = this.due ? this.str.get(k + ',1') : undefined; return s ? t ? [s, t] : [s] : t ? [t] : []; },
  coppia(s) { return this.due ? this.str.get(kk(s.a, s.b, !s.l)) : undefined; },
  sotto(s) { const q = this.coppia(s); return q && q.h < s.h ? q : undefined; },
  sopra(s) { const q = this.coppia(s); return q && q.h > s.h ? q : undefined; },
  // la casella accanto a cui si arriva davvero (stesso piano), oppure niente
  vicL(s, x, z) { const k = (s.a + x) + ',' + (s.b + z), q = this.str.get(k); if (q && this.lega(s, q)) return q; if (!this.due) return undefined; const t = this.str.get(k + ',1'); return t && this.lega(s, t) ? t : undefined; },
  vic(s, x, z) { const q = this.vicL(s, x, z); if (q) return q; const k = (s.a + x) + ',' + (s.b + z); return this.str.get(k) || (this.due ? this.str.get(k + ',1') : undefined); },
  maschera(s) { let m = 0; for (const [x, z, b] of DIR) if (this.vicL(s, x, z)) m |= b; return m; },
  conta2() { let n = 0; for (const s of this.str.values()) if (s.l) n++; this.due = n; },
  // due mezzi su piani diversi non si vedono
  altro(o, m) { return this.due ? Math.abs((o.yy ?? o.y) - (m.yy ?? m.y)) > 2.6 : false; },
  // y = altezza di chi chiede: dà il piano su cui si trova. Senza y dà quello più basso
  strA(x, z, y) { const c = archi(this).P.size ? curvo(this, x, z, y) : undefined; if (c) { const t = this.due && this.strB(x, z, y); return t && t !== c && y !== undefined && Math.abs(t.y - y) < Math.abs(c.y - y) ? t : c; } return this.strB(x, z, y); },
  strB(x, z, y) { const k = giu(x / CASA) + ',' + giu(z / CASA), s = this.str.get(k), t = this.due ? this.str.get(k + ',1') : undefined; if (!s || !t) { const q = s || t; return q && y !== undefined && q.ponte && q.h > 5 && y < q.y - 2.6 && this.aria(q, x, z) ? undefined : q; } const su = s.h > t.h ? s : t, gi = su === s ? t : s; return y !== undefined && y > (su.y + gi.y) / 2 + (quota(su, x, z) + quota(gi, x, z)) / 2 ? su : gi; },
  // sotto un ponte alto c'è terra ferma: a piedi si passa
  aria(s, x, z) { const h = H(giu(x), giu(z)); return h > 0 && s.h - h > 2 && acquaA(giu(x), giu(z)) === undefined; },
  // sul bordo di un ponte non si cade: chi è sul piano ci resta
  suolo(x, z, y) { const r = this.suolo0(x, z, y); if (y !== undefined && y - r > .9) for (const [a, b] of [[.9, 0], [-.9, 0], [0, .9], [0, -.9], [.3, 0], [-.3, 0], [0, .3], [0, -.3]]) { const s = this.strA(x + a, z + b, y); if (s && (s.ponte ? y - r > 2 : a * a + b * b < .1)) { const h = s.y + .22 + quota(s, x + a, z + b); if (Math.abs(h - y) < 1.3) return h; } } return r; },
  // a piedi sul ponte: dentro il parapetto
  parapetto(s, x, z) { if (s._pz) { const d = dove(s._pz, x, z, 9), l = 3 - (s.ponte ? .66 : .2); if (!d || Math.abs(d[1]) <= l) return [x, z]; const g = lungoP(s._pz, d[0], Math.sign(d[1]) * l); return [g[0], g[1]]; } const m = this.maschera(s), a = s.a * CASA, b = s.b * CASA, e = s.ponte ? .66 : .2; return [lim(x, m & 8 ? -9e9 : a + e, m & 2 ? 9e9 : a + 6 - e), lim(z, m & 1 ? -9e9 : b + e, m & 4 ? 9e9 : b + 6 - e)]; },
  // spostarsi di poco (scansarsi, avvicinarsi a un amico) senza uscire dal ponte
  tiene(p, x, z) { const s = this.strA(p.x, p.z, p.y); if (!s || !(s.ponte ? s.h > 5 : s.pd)) return true; const [a, b] = this.parapetto(s, x, z); return Math.abs(a - x) + Math.abs(b - z) < .25; },
  suolo0(x, z, y) { const s = this.strA(x, z, y); if (s?._pz && !dove(s._pz, x, z, 3.3)) { const w = acquaA(giu(x), giu(z)); return w !== undefined ? w * B - .42 : alt(x, z); } if (s?._pz) { const r = Math.abs(dove(s._pz, x, z, 3.3)[1]); return s.y + (r > 2 && s.t !== 'fer' ? .22 : .12) + quota(s, x, z); } if (s) { const a = ((x % CASA) + CASA) % CASA, b = ((z % CASA) + CASA) % CASA, or = (a < 1 || a > 5) && (b < 1 || b > 5); return s.y + (or ? .22 : .12) + quota(s, x, z); } const w = acquaA(giu(x), giu(z)); return w !== undefined ? w * B - .42 : alt(x, z); },
  cima(x, z, y) { const v = this.alto.get((giu(x) + 50000) * 100000 + giu(z) + 50000); return v !== undefined ? v : this.suolo(x, z, y); },
  // il nodo di marciapiede più comodo: prima quelli alla stessa altezza di chi chiede
  vicino(x, z, y) { let m = 1e9, r = -1; const a = giu(x / 24), b = giu(z / 24); if (y === undefined && !this.strA(x, z)) y = alt(x, z); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const k of this.gr.get((a + i) + ',' + (b + j)) || []) { const n = this.nodi[k]; let d = (n.x - x) ** 2 + (n.z - z) ** 2; if (d < m) { if (y === undefined) d += this.due && this.sotto(n.s) ? 6 : 0; else if (n.s.ponte && n.s.h > 4 || this.due && this.coppia(n.s)) { const e = Math.abs(n.y - y); if (e > 1.8) d += 500; } if (d < m) { m = d; r = k; } } } return r; },
  // che sostegni ha questa casella di ponte: 1 niente, 2 pilone in mezzo, 3 e 4 telaio con le gambe fuori dalla strada di sotto
  pilone(s, m) {
    if (!this.due) return (s.a + s.b) % 2 === 0 ? 2 : 1; const so = q => this.sotto(q), lati = q => DIR.map(([x, z]) => this.vicL(q, x, z)).filter(Boolean);
    if (so(s)) { const ew = (m & 10) && !(m & 5), D = ew ? [1, 0] : [0, 1]; let n = 1; for (const v of [1, -1]) for (let q = s, i = 0; i < 4; i++) { q = this.vicL(q, D[0] * v, D[1] * v); if (!q || !so(q)) break; n++; } return n > 3 && (s.a + s.b) % 2 === 0 ? ew ? 3 : 4 : 1; }
    const spalla = q => q.ponte && !so(q) && lati(q).some(so); return spalla(s) ? 2 : lati(s).some(spalla) ? 1 : (s.a + s.b) % 2 === 0 ? 2 : 1;
  },
};

// ---- il dito tocca la strada che si vede: punto del raggio dentro un piano alzato ----
export function toccaPiano(C, X, Y, Z) { for (const s of C.pila(giu(X / CASA), giu(Z / CASA))) { if (s.tu) continue; const y = s.y + quota(s, X, Z) + .2; if (Y <= y && Y > y - (s.ponte ? 1.5 : .5)) { DITO.s = s; return [X, Z]; } } return null; }

// ---- disegnare: memoria esatta di com'era ogni casella toccata ----
function ricorda(C, T, a, b) { T.or ||= new Map(); for (const l of [0, 1]) { const k = kk(a, b, l); if (!T.or.has(k)) { const s = C.str.get(k); T.or.set(k, s ? { s, c: { ...s } } : null); } } }
function rimetti(C, T, k) { const v = T.or.get(k); if (!v) return C.str.delete(k); for (const q in v.s) if (!(q in v.c)) delete v.s[q]; Object.assign(v.s, v.c); C.str.set(k, v.s); if (v.s.l) C.due = C.due || 1; }
export function disfa(C, T) { if (!T.or) return; for (const k of T.or.keys()) { rimetti(C, T, k); const [a, b] = k.split(',').map(Number); C.sporcaStr(a, b); } C.conta2(); }
export function cambiata(C, T) { for (const [k, v] of T.or || []) { const s = C.str.get(k); if (!s !== !v) return 1; if (s && (s.t !== v.c.t || s.h !== v.c.h || !s.ponte !== !v.c.ponte || !s.tu !== !v.c.tu)) return 1; } return 0; }
// quale strada c'è già in questa casella (per togliere: quella toccata, poi sempre quella dello stesso piano)
export function gia(C, T, a, b, t) {
  const L = C.pila(a, b), d = DITO.s; if (t !== null) return L[0]; if (!L.length) return undefined; let s; if (d && d.a === a && d.b === b && L.includes(d)) s = d; else if (T.hh !== undefined) { s = L.length > 1 && Math.abs(L[1].h - T.hh) < Math.abs(L[0].h - T.hh) ? L[1] : L[0]; } else s = L.length > 1 && L[1].h > L[0].h ? L[1] : L[0]; if (T.hh !== undefined && s.ponte && s.h - T.hh > 2) return undefined; return s;
}
// il dito torna indietro: l'ultima casella si toglie, con le sue monete e i suoi alberi
function indietro(C, T, i = T.v.length - 1) {
  const v = T.v.splice(i, 1)[0]; T.mod = 1; if (v.dup !== undefined) return; for (const l of [0, 1]) rimetti(C, T, kk(v.a, v.b, l)); C.conta2(); for (const [x, z] of [[0, 0], ...DIR]) C.sporcaStr(v.a + x, v.b + z); while (T.T?.length) C.applica(T.T.pop(), false);
  if (v.nu && T.co) { const d = Math.min(T.sp, T.co); T.sp -= d; C.soldi += d; } const x = v.a * CASA, z = v.b * CASA, L = (T.D || []).filter(o => o.t && o.x + 2 > x && o.x < x + CASA && o.z + 2 > z && o.z < z + CASA); if (L.length) { T.D = T.D.filter(o => !L.includes(o)); C.rimetti(L); }
}
// una scaletta che parte da una strada tocca quella strada due volte: la casella d'angolo è di troppo. Si toglie, e la strada entra dritta. Lo stesso in fondo
function snella(C, T, a, b) {
  const V = T.v, n = V.length, st = (p, q) => [q.a - p.a, q.b - p.b], stra = (p, d, q) => { const e = C.pila(p.a, p.b).find(s => (s.t === 'fer') === (T.t === 'fer') && !s.tu && !s.ro && C.vicL(s, ...d)), r = e && C.vicL(e, ...d); return r && !r.tu && !r.ro && !r.ponte && r.a === q.a && r.b === q.b ? r : null; }; if (T.fermo || T.fin || V.some(v => v.dup !== undefined)) return 0; const io = { a, b };
  const k = V.findIndex(v => v.nu); if (k > 0 && n === k + 2 && V[k + 1].nu) { const o = V[k - 1], d = st(o, V[k]), e = st(V[k], V[k + 1]), f = st(V[k + 1], io), r = { a: o.a + e[0], b: o.b + e[1] }; if (d[0] * e[0] + d[1] * e[1] || f[0] !== d[0] || f[1] !== d[1] || !stra(o, e, r)) return 0; indietro(C, T, k); ricorda(C, T, r.a, r.b); T.s0 = null; if (k > 2) { V.splice(k, 0, { ...r, nu: false }); return 0; } for (const v of V.splice(0, k)) { for (const l of [0, 1]) rimetti(C, T, kk(v.a, v.b, l)); C.sporcaStr(v.a, v.b); } C.conta2(); V.unshift({ ...r, nu: false }); return 0; }
  if (n > 3 && V[n - 1].nu && V[n - 2].nu && V[n - 3].nu && C.pila(a, b).length) { const d = st(V[n - 1], io), e = st(V[n - 2], V[n - 1]), f = st(V[n - 3], V[n - 2]), r = { a: a - e[0], b: b - e[1] }; if (d[0] * e[0] + d[1] * e[1] || f[0] !== d[0] || f[1] !== d[1] || !stra(io, [-e[0], -e[1]], r)) return 0; indietro(C, T); ricorda(C, T, r.a, r.b); T.v.push({ ...r, nu: false }); T.fin = [a, b]; T.mod = 1; return 1; } return 0;
}
// una casella del tratto. Dà 1 se è stata posata o tolta adesso
export function passo(C, T, a, b, t) {
  ricorda(C, T, a, b); if (t === null) { const s = gia(C, T, a, b, null); if (!s) return 0; if (s.ro && !s.l && gommaRo(C, T, a, b, ricorda)) return 1; T.hh = s.h; T.py = C.pila(a, b).length > 1 || s.ponte ? s.y + .2 : T.py !== undefined ? s.y + .2 : undefined; return C.mettiStr(a, b, null, 0, 1, s.l); }
  T.t = t; if (T.fin) { const [x, z] = T.fin, r = T.v[T.v.length - 1]; if (a === x && b === z || a === r.a && b === r.b) return 0; T.fin = null; if (Math.abs(a - x) + Math.abs(b - z) === 1 && C.pila(a, b).length) { ricorda(C, T, x, z); T.v.push({ a: x, b: z, nu: false }); } else { T.v.pop(); T.mod = 1; } } { const m = T.v.length, u = T.v[m - 2]; if (m > 1 && u.a === a && u.b === b && !T.fermo) { indietro(C, T); return 0; } } if (!T.v.length) { const d = DITO.s; T.s0 = d && d.a === a && d.b === b ? d : null; if (T.s0?.ponte && T.s0.h > 4) T.py = T.s0.y + .2; } const j = T.v.findIndex(v => v.a === a && v.b === b); if (j >= 0) { T.v.push({ a, b, nu: false, dup: j }); return 0; }
  if (snella(C, T, a, b)) return 0; if (C.pila(a, b).length) { T.v.push({ a, b, nu: false }); T.mod = 1; return 0; } const r = C.mettiStr(a, b, t, 0, 1); if (C.str.has(kk(a, b))) T.v.push({ a, b, nu: true }); return r;
}

// c'è posto perché questa curva sia larga? (niente case, niente strade nella casella interna)
function larga(C, p, v, q, qui, T) {
  const a = p.a + q.a - v.a, b = p.b + q.b - v.b; if (qui.has(a + ',' + b) || C.pila(a, b).length) return 0; for (let i = 0; i < CASA; i++) for (let j = 0; j < CASA; j++) { const X = a * CASA + i, Z = b * CASA + j; if (H(X, Z) < 1 && acquaA(X, Z) === undefined) return 0; const o = dentro(C, X, Z); if (o && !natura(o)) return 0; } return 1;
}
const natura = o => DEF[o.t]?.cat === 'natura' && DEF[o.t].tipo === 'folla';
// la casella interna delle curve nuove: via gli alberi e la terra più alta della strada, così la curva ci passa
function scava(C, V, S, T) {
  if (T.DC?.length) { const L = T.DC; T.D = T.D?.filter(o => !L.includes(o)); C.rimetti(L); } T.DC = []; for (let i = 1; i < V.length - 1; i++) { const s = S[i]; if (!s || !V[i].nu || s.tu) continue; const x = [V[i - 1], V[i + 1]].map(q => [q.a - s.a, q.b - s.b]); if (x[0][0] * x[1][0] + x[0][1] * x[1][1]) continue; const L = [], D = [], a = s.a + x[0][0] + x[1][0], b = s.b + x[0][1] + x[1][1]; if (C.pila(a, b).length || !raggioLibero(C, s)) continue; const sc = k => k > 0 && k < V.length - 1 && (V[k - 1].a - V[k].a) * (V[k + 1].a - V[k].a) + (V[k - 1].b - V[k].b) * (V[k + 1].b - V[k].b) === 0, c = { s, R: 6, u: latoD(x[0]), v: latoD(x[1]) }; for (const [X, Z] of sc(i - 1) || sc(i + 1) ? fuoriD(s, c.u, c.v) : fuori(c)) { const o = dentro(C, X, Z); if (o && natura(o) && !L.includes(o)) L.push(o); const q = H(X, Z), m = s.h; if (q > m && acquaA(X, Z) === undefined) D.push([X, Z, q, undefined, m, undefined]); } if (L.length) { const t = C.tolti; C.tolti = null; for (const o of L) C.leva(o); C.tolti = t; T.DC.push(...L); (T.D ||= []).push(...L); } if (D.length) { C.applica(D, true); T.T.push(D); } } spreca(C);
}
const latoD = ([x, z]) => x ? (x > 0 ? 1 : 3) : z > 0 ? 2 : 0, raggioLibero = (C, s) => (s.cu ?? 0) !== 1;

// ---- i livelli lungo il tratto disegnato ----
// T.v = caselle in ordine {a, b, nu nuova, dup già nel tratto}; T.T = terreno cambiato; T.or = caselle com'erano
export function traccia(C, T) {
  const MO = T.modo || 'auto', fer = T.t === 'fer', stesso = q => (q.t === 'fer') === fer; while (T.T?.length) C.applica(T.T.pop(), false); T.T = []; T.msg = ''; T.ponti = 0; T.no = '';
  const V = T.v, n = V.length; for (const v of V) if (!v.nu && v.dup === undefined) for (const l of [0, 1]) rimetti(C, T, kk(v.a, v.b, l)); C.conta2();
  const S = V.map(v => v.nu ? C.str.get(kk(v.a, v.b)) : null), E = V.map(v => v.nu || v.dup !== undefined ? [] : C.pila(v.a, v.b)); if (V.some((v, i) => v.nu ? !S[i] : v.dup === undefined && !E[i].length)) return;
  // i pezzi del tratto dove c'è già una strada
  const R = []; for (let i = 0; i < n; i++) if (E[i].length) { let j = i; while (j + 1 < n && E[j + 1].length) j++; R.push({ i, j, l: j - i + 1, cro: j - i < 3 && i > 0 && j < n - 1 && V[i - 1].nu && V[j + 1].nu }); i = j; }
  const th = V.map((v, i) => v.dup !== undefined ? T.hp?.[v.dup] ?? 3 : v.nu ? terreno(v.a, v.b) : E[i].find(q => !q.ponte && !q.tu)?.h ?? (R.find(r => r.i <= i && r.j >= i).cro ? terreno(v.a, v.b) : E[i][0].h)), W = 4, op = new Array(n).fill(-99);
  for (let s = 1 - W; s < n; s++) { let m = 99; for (let k = Math.max(0, s); k < Math.min(n, s + W); k++) m = Math.min(m, th[k] ?? 3); for (let k = Math.max(0, s); k < Math.min(n, s + W); k++) op[k] = Math.max(op[k], m); }
  // curve e incroci stanno in piano: due di fila hanno la stessa altezza, la salita la fanno le caselle dritte
  const qui = new Map(V.map((v, i) => [v.a + ',' + v.b, i])), tocca = i => DIR.some(([x, z]) => { const j = qui.get((V[i].a + x) + ',' + (V[i].b + z)); return j !== undefined && Math.abs(j - i) > 1; }), gomito = i => E[i].length || tocca(i) || i > 0 && i < n - 1 && (V[i].a - V[i - 1].a !== V[i + 1].a - V[i].a || V[i].b - V[i - 1].b !== V[i + 1].b - V[i].b), GO = V.map((_, i) => !!gomito(i));
  // una curva che può essere larga non sta in piano: si sale anche mentre si gira, un livello per casella
  const LA = new Set(); for (let i = 1; i < n - 1; i++) if (GO[i] && !E[i].length && !tocca(i) && V[i].nu && !GO[i - 1] && !GO[i + 1] && larga(C, V[i - 1], V[i], V[i + 1], qui, T)) LA.add(i);
  // una scaletta disegnata in diagonale: diventa una diagonale vera, e può salire
  const gira = i => { const p = V[i - 1], v = V[i], q = V[i + 1]; return (v.a - p.a) * (q.b - v.b) - (v.b - p.b) * (q.a - v.a); }, angolo = i => i > 0 && i < n - 1 && GO[i] && !E[i].length && !tocca(i) && V[i].nu && gira(i); for (let i = 1; i < n - 1; i++) { if (!angolo(i)) continue; let j = i; while (angolo(j + 1) && gira(j + 1) === -gira(j)) j++; const ca = GO[i - 1] ? 1 : 0, cb = GO[j + 1] ? 1 : 0; if (j - i >= (ca && cb ? 2 : 1) && T.t !== 'tra') { let ok = 1; for (let k = i; k <= j && ok; k++) ok = larga(C, V[k - 1], V[k], V[k + 1], qui, T); if (ok) for (let k = i + ca; k <= j - cb; k++) LA.add(k); } i = j; } for (const i of LA) GO[i] = false;
  // P = livelli per casella: uno di solito, due se la salita è ripida. Accanto a una curva sempre uno, tra due curve zero
  let P = 1, cu = null; const RP = [0, 0]; const passi = p => { P = p; cu = [0]; for (let i = 1; i < n; i++) cu[i] = cu[i - 1] + (GO[i] && GO[i - 1] ? 0 : GO[i] || GO[i - 1] || LA.has(i) || LA.has(i - 1) ? 1 : p); }, dove = i => i < 0 ? i * (RP[0] && !GO[0] ? 2 : 1) : i >= n ? cu[n - 1] + (i - n + 1) * (RP[1] && !GO[n - 1] ? 2 : 1) : cu[i], dist = (i, j) => Math.abs(dove(i) - dove(j)); passi(1);
  const nuovi = MO === 'auto' || MO === 'sopra' || MO === 'tunnel', al = T.off || 0;
  // vincoli: in quel punto l'altezza sta tra lo e hi; più lontano cambia di uno per casella
  const K = [], banda = i => { let lo = -99, hi = 99; for (const k of K) { const d = dist(i, k.i); lo = Math.max(lo, k.lo - d); hi = Math.min(hi, k.hi + d); } return [lo, hi]; }, puo = L => L.every(k => { const [lo, hi] = banda(k.i); return Math.max(lo, k.lo) <= Math.min(hi, k.hi); }), fis = (i, h, r) => K.push({ i, lo: h, hi: h, r });
  const M = new Array(n).fill(null), scegli = (i, h) => { M[i] = { k: 'usa', q: E[i].reduce((a, b) => Math.abs(b.h - h) < Math.abs(a.h - h) ? b : a) }; return M[i].q; };
  const dopo = [], lungo = r => { let p = null; for (let i = r.i; i <= r.j; i++) { const q = p && C.vicL(p, V[i].a - V[i - 1].a, V[i].b - V[i - 1].b) || (i === 0 && E[0].includes(T.s0) && T.s0) || scegli(i, p ? p.h : Math.min(...E[i].map(s => s.h))); p = q; if (!stesso(q) && r.l < 4 && n > r.l) { M[i] = { k: 'salta' }; continue; } M[i] = { k: 'usa', q }; fis(i, q.h, r); } const u = p; if (u && M[r.j].k === 'usa') dopo.push([r.j, u.h]); if (p && M[r.i].k === 'usa') dopo.push([r.i, E[r.i].includes(M[r.i].q) ? M[r.i].q.h : p.h]); };
  V.forEach((v, i) => { if (v.dup !== undefined) fis(i, th[i]); }); if (R[0]?.i === 0) lungo(R[0]);
  const vicino = (i, d) => { if (!V[i].nu) return; const in_ = new Set(V.map(v => v.a + ',' + v.b)); let b = null; for (const [x, z] of DIR) for (const q of C.pila(V[i].a + x, V[i].b + z)) { if (in_.has(q.a + ',' + q.b) || !stesso(q)) continue; if (Math.abs(q.h - (th[i] ?? 3)) >= LUCE && DIR.filter(([x, z]) => C.vicL(q, x, z) && !in_.has((q.a + x) + ',' + (q.b + z))).length > 1) continue; if (!b) b = q; } if (!b) return; const o = V[i - d], dr = !o || b.a - V[i].a === V[i].a - o.a && b.b - V[i].b === V[i].b - o.b; fis(dr ? i + d : i, b.h); if (dr && b.rp) RP[d > 0 ? 1 : 0] = b.rp; if (n === 1) { const c = C.pila(2 * V[i].a - b.a, 2 * V[i].b - b.b).filter(stesso).sort((x, y) => Math.abs(x.h - b.h) - Math.abs(y.h - b.h))[0]; if (c && Math.abs(c.h - b.h) <= 4) { fis(1, c.h); RP[1] = c.rp || 0; } } }; vicino(0, -1); if (n > 1 && MO !== 'sale' && MO !== 'scende' && MO !== 'dritta') vicino(n - 1, 1); const G = profilo();
  if (MO === 'terra' || MO === 'dritta' || MO === 'sale' || MO === 'scende') { const s0 = K.find(k => k.i === -1)?.lo ?? K.find(k => k.i === 0)?.lo ?? th[0] ?? 3; for (let i = 0; i < n; i++) G[i] = MO === 'dritta' ? s0 : MO === 'sale' ? s0 + i + 1 : MO === 'scende' ? s0 - i - 1 : th[i] ?? 3; }
  // l'altezza giusta casella per casella. I due capi poggiano sulla terra (o sulla strada che c'è già); in mezzo:
  // strada = mai sotto il terreno, comincia ad alzarsi prima se serve; ponte = un piano solo in alto; galleria = dritta da un capo all'altro
  function profilo() {
    const t0 = i => th[i] ?? 3, F = th.map((t, i) => t === null ? 3 : t - op[i] > 3 ? t : op[i]); if (!nuovi) return op.map((_, i) => { let m = -99; for (let j = 0; j < n; j++) m = Math.max(m, op[j] - Math.abs(i - j)); return m; });
    if (!V.some(v => v.nu)) { T.p = 1; return th.map(t => t ?? 3); } // si cambia solo il tipo: le altezze restano quelle
    const urto = () => K.some(a => K.some(b => a !== b && !(a.r && a.r === b.r) && a.lo - b.hi > dist(a.i, b.i)));
    if (n > 1) { if (V[0].nu && !K.some(k => k.i === -1 || k.i === 0)) K.push({ i: 0, lo: t0(0), hi: t0(0), ca: 1 }); if (V[n - 1].nu && !K.some(k => k.i === n || k.i === n - 1)) K.push({ i: n - 1, lo: t0(n - 1), hi: t0(n - 1), ca: 1 }); }
    const in_ = i => i > 0 && i < n - 1, E0 = [t0(0), t0(n - 1)], alto = i => { let h = 99; for (const k of K) h = Math.min(h, k.hi + dist(i, k.i)); return h; }, mx = F.reduce((m, f, i) => in_(i) ? Math.max(m, f) : m, -99), mn = th.reduce((m, t, i) => in_(i) ? Math.min(m, t ?? 0) : m, 99), GR = T.t === 'fer' || T.t === 'tra' ? [1] : [1, 2];
    const sotto = F.map((f, i) => in_(i) ? f + (MO === 'auto' ? al : 0) : f); for (const r of R) if (MO === 'sopra' && r.i > 0 && r.j < n - 1) for (let i = r.i; i <= r.j; i++) sotto[i] = Math.max(sotto[i], ...E[i].map(q => q.h + LUCE));
    const capi = Math.max(...E0), L = MO === 'sopra' ? Math.max(capi, ...sotto.filter((_, i) => in_(i)), -99) + (capi - mn >= 5 || n < 3 ? 0 : 5) + al : 0; let be = null;
    // se manca un livello solo, un capo può stare un gradino più su
    for (const mo of [0, 1]) { if (mo) { if (be.va < 99) break; be = null; for (const k of K) if (k.ca) k.hi++; } for (const p of GR) {
      passi(p); let G; if (MO === 'auto') G = sotto.map((_, i) => { let m = -99; for (let j = 0; j < n; j++) m = Math.max(m, sotto[j] - dist(i, j)); return m; }); else if (MO === 'sopra') G = th.map(() => L); else { const c = cu[n - 1] || 1; G = th.map((_, i) => Math.round(E0[0] + (E0[1] - E0[0]) * cu[i] / c) + (in_(i) ? al : 0)); }
      // quanto manca: di quanti livelli la strada resterebbe dentro il monte
      let fo = 0, pi = 0; for (let i = 0; i < n; i++) { const h = alto(i); fo = Math.max(fo, sotto[i] - h); if (h >= L) pi++; } const due = urto() || Math.abs(E0[1] - E0[0]) > dist(0, n - 1) + 1, va = due ? 99 : MO === 'auto' ? fo : MO === 'sopra' ? fo > 2 ? 50 + fo : !th.some((t, i) => t === null || Math.min(alto(i), L) - t >= 3) ? 49 : pi > Math.min(1, n - 3) ? 0 : 3 + Math.max(0, L - Math.max(...th.map((_, i) => alto(i)))) / 1000 : 0;
      // sopra una valle stretta non si scende e risale: si passa in piano, da un bordo all'altro
      if (MO === 'auto') for (let i = 1; i < n - 1; i++) { let j = i; while (j < n - 1 && (th[j] === null || G[j] - th[j] >= (j === i || j + 1 === n - 1 ? 1 : 3))) j++; if (j > i + 1) { const l = Math.min(G[i - 1], G[j]); for (let k = i; k < j; k++) G[k] = Math.max(G[k], l); i = j; } }
      if (!be || va < be.va) be = { p, G, va }; if (va <= 2) break;
    } }
    passi(be.p); T.p = be.p; T.mx = mx; if (n > 2) T.no = be.va >= 99 ? 'ripido' : MO === 'auto' && be.va > 4 && !al ? 'ripido' : MO === 'sopra' && be.va >= 49 ? 'corto' : ''; return be.G;
  }
  // tra due cavalcavia vicini si resta in quota: niente montagne russe
  const piano = () => { const L = K.filter(k => k.su).sort((a, b) => a.i - b.i); for (let k = 1; k < L.length; k++) { const a = L[k - 1], b = L[k]; if (b.i - a.i > 1 && b.i - a.i < 9) { const N = []; for (let i = a.i + 1; i < b.i; i++) N.push({ i, lo: Math.min(a.lo, b.lo), hi: 99 }); if (puo(N)) K.push(...N); } } };
  const pari2 = (i, h) => { for (const j of [i - 1, i + 1]) if (j >= 0 && j < n && !E[j].length && GO[j]) { const L = [{ i: j, lo: h, hi: h }]; if (puo(L)) K.push(...L); } };
  const risolvi = () => { const h = []; let pr = null; for (let i = 0; i < n; i++) { let [lo, hi] = banda(i); if (pr !== null) { const d = GO[i] && GO[i - 1] ? 0 : GO[i] || GO[i - 1] || LA.has(i) || LA.has(i - 1) ? 1 : P; lo = Math.max(lo, pr - (d || 1)); hi = Math.min(hi, pr + (d || 1)); if (!d && lo <= pr && hi >= pr) lo = hi = pr; } h[i] = Math.max(2, lo > hi ? pr ?? lo : lim(G[i], lo, hi)); pr = h[i]; } return h; };
  for (const [i, h] of dopo.splice(0)) pari2(i, h);
  for (const r of R) {
    if (r.i === 0) continue; const h = risolvi(), I = []; for (let i = r.i; i <= r.j; i++) I.push(i); const Q = I.flatMap(i => E[i]), una = I.every(i => E[i].length === 1), pari = Q.every(stesso), to = Math.max(...Q.map(q => q.h)), ba = Math.min(...Q.map(q => q.h));
    const su = (d = 1) => I.length && Array.from({ length: r.l + 2 * d }, (_, k) => ({ i: r.i - d + k, lo: to + LUCE, hi: 99, su: 1 })).filter(k => k.i >= 0 && k.i < n), gi = () => I.map(i => ({ i, lo: -99, hi: ba - LUCE })), fai = (L, k) => { K.push(...L); for (const i of I) M[i] = { k, q: E[i][0] }; };
    if (una && I.every(i => h[i] - to >= LUCE)) { const L = su(); fai(r.cro && puo(L) ? L : su(0), 'su'); continue; }
    if (una && I.every(i => ba - h[i] >= LUCE)) { fai(gi(), 'giu'); continue; }
    if (!r.cro && r.j < n - 1 || r.l > 3) { lungo(r); continue; }
    const eq = () => { const L = I.map(i => { const q = scegli(i, h[i]); return { i, lo: q.h, hi: q.h }; }); return L; };
    if (r.cro && una && (MO === 'sopra' || !pari && (MO === 'auto' || MO === 'dritta'))) { const L = su(); if (puo(L)) { fai(L, 'su'); T.ponti++; continue; } T.msg = 'Per passare sopra servono 5 caselle prima'; }
    if (una && r.cro && (MO === 'auto' || MO === 'terra') && I.every(i => E[i][0].ponte && E[i][0].h - h[i] >= 2)) { for (const i of I) M[i] = { k: 'salta' }; T.no ||= 'rotta'; continue; }
    if (!pari) { for (const i of I) M[i] = { k: 'salta' }; if (r.cro && !una) T.msg = 'Qui ci sono già due strade'; else T.msg ||= r.cro ? 'Per passare sopra scegli Ponte' : ''; continue; }
    const L = eq(); if (puo(L)) { K.push(...L); for (const k of L) pari2(k.i, k.lo); continue; } if (una && r.cro && puo(su(0))) { fai(su(0), 'su'); continue; } if (una && r.cro && puo(gi())) { fai(gi(), 'giu'); continue; } if (una) { const d = h[r.i] - E[r.i][0].h; if (Math.abs(d) >= LUCE) { for (const i of I) M[i] = { k: d > 0 ? 'su' : 'giu', q: E[i][0] }; continue; } } K.push(...L);
  }
  for (const [i, h] of dopo) pari2(i, h); piano(); const h = risolvi(); T.hp = h.slice(); T.th = th; for (let i = 0; i < n; i++) if (M[i] && (M[i].k === 'su' || M[i].k === 'giu') && E[i].some(q => Math.abs(h[i] - q.h) < LUCE)) M[i] = stesso(M[i].q) ? { k: 'usa', q: M[i].q } : { k: 'salta' }; // la linea del tram finisce prima dell'incrocio; se dall'altra parte ci sono già i binari, lo attraversa
  const capo = (q, i) => { const v = V[i ? i - 1 : 1]; return q.t !== 'fer' && DIR.filter(([x, z]) => C.vicL(q, x, z) && (q.a + x !== v.a || q.b + z !== v.b)).length > 1 && !DIR.some(([x, z]) => C.vicL(q, x, z)?.t === 'tra' && (q.a + x !== v.a || q.b + z !== v.b)); };
  let co = 0; const ci = () => { if (!T.co || C.libero || (co + 1) * T.co <= C.soldi + (T.cx || 0) + 1e-6) return 1; T.msg = 'Monete finite'; return 0; }; const TO = new Set(), nuove = new Set();
  for (let i = 0; i < n; i++) {
    const v = V[i], e = M[i]; if (v.dup !== undefined || e?.k === 'salta') continue; if (e?.k === 'usa') { if (e.q.t !== T.t && !e.q.ro && !(n > 3 && !E[i - 1]?.length && !E[i + 1]?.length && (e.q.t === 'tra' || T.t === 'tra' && (i === 0 || i === n - 1) && capo(e.q, i)))) { if (!ci()) { TO.add(C.str.get(C.kS(e.q))); continue; } C.mettiStr(v.a, v.b, T.t, 1, 1, e.q.l); co++; } S[i] = C.str.get(C.kS(e.q)); TO.add(S[i]); continue; }
    if (e && !ci()) { T.no = 'soldi'; continue; } if (e) { const l = C.str.has(kk(v.a, v.b)) ? 1 : 0; C.mettiStr(v.a, v.b, T.t, 1, 1, l); S[i] = C.str.get(kk(v.a, v.b, l)); if (l) C.due = C.due || 1; co++; } const s = S[i], t = e && e.k !== 'giu' ? th[i] : e ? terreno(v.a, v.b) : th[i]; s.h = h[i]; s.y = h[i] * B; s.rp = P > 1 || RP[0] && i === 0 || RP[1] && i === n - 1 ? T.rp ||= RP[0] || RP[1] || 1 + Math.floor(Math.random() * 99998) : undefined; s.tu = 0; s.ponte = false; s.dep = 0; TO.add(s); nuove.add(s);
    if (e?.k === 'su' && !e.q.tu) { s.ponte = true; s.dep = h[i] - e.q.h; continue; }
    if (t === null) { s.ponte = true; s.dep = 4; } else if (MO !== 'terra' && t - h[i] >= 5) s.tu = 1; else if (h[i] - t >= (MO === 'terra' ? 9 : 3)) { s.ponte = true; s.dep = h[i] - t + 1; } else for (let x = 0; x < CASA && !s.ponte; x++) for (let z = 0; z < CASA; z++) { const X = s.a * CASA + x, Z = s.b * CASA + z; if ((acquaA(X, Z) !== undefined || H(X, Z) < 1) && !C.rio?.(X, Z)) { s.ponte = true; s.dep = 4; break; } }
    if (e?.k === 'giu' && !s.tu && !e.q.tu) { e.q.ponte = true; e.q.dep = e.q.h - h[i]; TO.add(e.q); }
  }
  // un pezzo che non si attacca a quello prima: quella strada è a un'altra altezza
  if (!T.no) for (let i = 1; i < n; i++) if (V[i].dup === undefined && V[i - 1].dup === undefined && M[i]?.k !== 'salta' && M[i - 1]?.k !== 'salta' && S[i] && S[i - 1] && stesso(S[i]) && stesso(S[i - 1]) && !(S[i].ro && S[i - 1].ro) && !C.lega(S[i - 1], S[i])) { T.no = 'rotta'; T.giro = S[i].ro || S[i - 1].ro; break; }
  // le monete delle caselle dove c'era già qualcosa
  if (T.co) { const d = Math.min(C.soldi, co * T.co - (T.cx || 0)); C.soldi -= d; T.sp += d; T.cx = (T.cx || 0) + d; }
  spreca(C); scava(C, V, S, T);
  for (const s of [...TO]) for (const [x, z] of DIR) for (const q of C.pila(s.a + x, s.b + z)) TO.add(q);
  for (const s of TO) { s.pd = pendenza(C, s); C.sporcaStr(s.a, s.b); } for (const s of TO) { const g = C.sotto(s); if (s.tu || g && !g.tu) continue; const L = s.h + giu(Math.min(0, s.pd?.[1] ?? 0, s.pd?.[2] ?? 0) - 1e-6 + (s.pd ? 0 : 1e-6)), D = []; for (let x = 0; x < CASA; x++) for (let z = 0; z < CASA; z++) { const X = s.a * CASA + x, Z = s.b * CASA + z, q = H(X, Z); if (q < 1 || acquaA(X, Z) !== undefined) continue; if (s.ponte ? q > L : q !== L) D.push([X, Z, q, undefined, L, undefined]); } if (D.length) { C.applica(D, true); T.T.push(D); } }
  for (const v of V) C.sporcaStr(v.a, v.b);
}

// ---- alla fine del tratto: se la strada è rimasta in aria dopo il ponte e davanti è libero, scende da sola ----
export function scendi(C, T, pennello) {
  const V = T.v, n = V?.length; if (!n || n < 2 || !T.ponti || !T.hp || !V[n - 1].nu) return; const u = V[n - 1], dx = u.a - V[n - 2].a, dz = u.b - V[n - 2].b, h = T.hp[n - 1], t0 = terreno(u.a, u.b); if (Math.abs(dx) + Math.abs(dz) !== 1 || t0 === null || h <= t0) return;
  let N = 0; for (let k = 1; k < 9; k++) { const a = u.a + dx * k, b = u.b + dz * k, L = C.pila(a, b), t = terreno(a, b); if (L.length) { const q = L.find(q => (q.t === 'fer') === (T.t === 'fer') && h - k <= q.h && !q.ponte); if (q) N = k; break; } if (t === null || !C.puoStr(a, b, T.t, 0, 1).ok) break; if (h - k <= t) { N = k; break; } }
  if (N) for (let k = 1; k <= N; k++) { const d = DITO.s; DITO.s = null; pennello((u.a + dx * k) * CASA + 3, (u.b + dz * k) * CASA + 3); DITO.s = d; } else T.msg ||= 'Continua la strada per farla scendere';
}
import { gomma as gommaRo } from './rotonde.js';
