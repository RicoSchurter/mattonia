// Città che cambia, vita che continua: dopo ogni modifica nessuno resta legato a case, porti, strade o acqua che non ci sono più.
import { DEF } from './dati.js';
import { CASA, H, cambia, acque, modif, acquaA, k2 } from './mondo.js';
const { abs, hypot, floor, max, min, random } = Math, rnd = (a, b) => a + random() * (b - a), firma = o => o.x + ',' + o.z + ',' + o.r + ',' + o.t + ',' + Math.round(o.y * 10), LATI = [[0, -1], [1, 0], [0, 1], [-1, 0]];

// ---- persone ----
// il pezzo di marciapiede più vicino, non troppo lontano
function nodo(C, x, z, y, r = 42) { const i = C.nodi?.length && C.gr ? C.vicino(x, z, y) : -1, n = C.nodi?.[i]; return n && hypot(n.x - x, n.z - z) < r ? n : null; }
function appoggia(V, p, x, z, y) { const n = nodo(V.C, x, z, y); if (!n) return 0; p.x = n.x + rnd(-.25, .25); p.z = n.z + rnd(-.25, .25); p.y = V.C.suolo(p.x, p.z, n.y); return 1; }
const inPiedi = (V, p) => !!V.C.strA(p.x, p.z, p.y) || V.libero(p.x, p.z, p.y);
// smette quello che stava facendo e fra un attimo sceglie altro
function ferma(V, p) { V.lascia(p); p.rotta = null; p.meta = null; p.trac = null; p.tipo = 'giro'; p.chiave = 'giro'; p.posa = 0; p.terra = 0; p.rx = 0; p.sba = 0; p.ryt = undefined; p.borsaDopo = 0; p.ok = 0; p.asp = 0; p.att = rnd(.1, .7); p.fare = 'fa due passi'; if (!p.dentro && !inPiedi(V, p) && !appoggia(V, p, p.x, p.z, p.y)) aCasa(V, p); V.veste(p); }
function aCasa(V, p) { if (V.FA?.aCasa) V.FA.aCasa(p); else { const f = V.fronteDi(p.casa); p.dentro = 1; p.tipo = 'casa'; p.meta = null; p.rotta = null; p.trac = null; p.fare = 'è a casa'; p.x = f.px; p.z = f.pz; p.y = f.y; p.att = rnd(2, 12); } }
// era dentro un edificio che non c'è più: esce sul marciapiede lì davanti
function fuori(V, p, o) { const f = V.fronteDi(o); p.dentro = 0; p.vis = 0; if (!appoggia(V, p, f.x, f.z, f.y)) { ferma(V, p); aCasa(V, p); return; } ferma(V, p); p.fare = p.don ? 'è appena uscita' : 'è appena uscito'; p.att = rnd(.3, 1.6); }
const casaM = (V, p) => { const c = V.fronteDi(p.casa); return { x: c.px, z: c.pz, y: c.y, fx: c.x, fz: c.z, via: [[c.sx, c.sz]], int: 1, nome: 'a casa' }; };
// la porta di prima, nel posto nuovo
const porta = (V, m) => V.L.find(l => l.o === m.o && l.int && !l.neg === !m.neg) || V.L.find(l => l.o === m.o && l.int);
const viva = (C, q) => { for (const [a, b] of [[0, 0], [.9, .9], [-.9, -.9], [.9, -.9], [-.9, .9]]) { const s = C.strA(q.x + a, q.z + b, q.y); if (s && s.t !== 'fer' && abs(s.y - q.y) < 2.4) return true; } return false; }; // i punti del percorso possono stare un soffio fuori dal bordo
// di nuovo in cammino verso la stessa cosa, con la strada di adesso
function riparte(V, p, m) { const f = p.fare, k = p.tipo, r = p.posa, h = p.chiave; if (!V.vai(p, k, m)) return 0; p.fare = f; p.chiave = h; p.posa = r; return 1; }

export function saldo(V) {
  const C = V.C, F = new Map(), pr = V.fir; for (const o of C.ogg) { const t = DEF[o.t].tipo; if (t === 'ed' || t === 'pic') F.set(o, firma(o)); } V.fir = F; V.mosse = new Set(); guardie(V); if (!pr) return;
  const via = new Set(), mos = V.mosse, nuo = []; for (const [o, k] of pr) { const q = F.get(o); if (q === undefined) via.add(o); else if (q !== k) { mos.add(o); nuo.push(o); } } for (const o of F.keys()) if (!pr.has(o)) nuo.push(o);
  const R = nuo.filter(o => DEF[o.t].tipo === 'ed').map(o => { const [w, d] = C.dims(DEF[o.t], o.r); return [o, o.x, o.z, o.x + w, o.z + d]; });
  for (const p of V.P) {
    if (p.ev) continue; const m = p.meta, o = m?.o || p.coda?.o;
    if (o && via.has(o) || o && !F.has(o) && !C.ogg.includes(o)) { if (p.dentro && p.tipo !== 'casa') fuori(V, p, o); else if (!p.dentro) { if (p.segue) p.sed2 = p.meta = null; else ferma(V, p); } }
    else if (o && mos.has(o) && !m?.ev) {
      const l = m?.int ? porta(V, m) : null; if (p.dentro && p.tipo !== 'casa') { if (l) { p.meta = l; p.x = l.x; p.z = l.z; p.y = l.y; p.trac = null; } else fuori(V, p, o); }
      else if (!p.dentro) { if (p.segue) { p.sed2 = null; p.meta = null; } else if (!(l && p.rotta && riparte(V, p, l))) ferma(V, p); }
    } else if (!p.dentro && p.rotta && p.tipo === 'casa' && mos.has(p.casa)) { if (!riparte(V, p, casaM(V, p))) ferma(V, p); }
    else if (!p.dentro && p.rotta && !p.segue) { // la strada davanti ai piedi non c'è più
      let rotta = 0; for (let i = p.i; i < p.rotta.length && !rotta; i++) { const q = p.rotta[i]; if (q.net && !viva(C, q)) rotta = 1; } if (!rotta && m && !m.o && !m.int && !m.ev && m.x !== undefined && !C.strA(m.x, m.z, m.y) && !V.libero(m.x, m.z, m.y)) rotta = 2; if (rotta && m?.ev) { if (!riparte(V, p, m)) ferma(V, p); } else if (rotta && !(rotta === 1 && m && riparte(V, p, m))) ferma(V, p);
    }
    // una casa nuova proprio dove stava lui: si sposta sul marciapiede
    if (!p.dentro && !p.gio && R.length) for (const [q, x0, z0, x1, z1] of R) if (p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1 && p.meta?.o !== q && !C.strA(p.x, p.z, p.y)) { const t = p.segue; if (appoggia(V, p, p.x, p.z, p.y)) { if (!t) ferma(V, p); } else aCasa(V, p); break; }
  }
  // auto rimaste su una casella sola: si fanno piccole e spariscono
  for (const m of V.M) { if (m.man || m.ev || m.k === 'tram') continue; const s = C.str.get(C.kS(m)), solo = !!s && !LATI.some(([x, z]) => C.auto(C.vicL(s, x, z))); if (m.mez) { if (solo) m.via = 1; } else if (solo) m.sva = 1; else if (m.sva) { m.sva = 0; m.sc = 1; } }
}
// prima di entrare o di pagare: il posto c'è ancora ed è ancora lì?
export function svanito(V, p) {
  const m = p.meta, o = m?.o; if (!o || p.tur) return false; if (V.C.ogg.includes(o)) { if (!m.int) return false; const f = V.fronteDi(o); if (hypot(f.px - m.x, f.pz - m.z) < 7 || !V.C.ogg.includes(o) || /^fattoriag?$/.test(o.t)) return false; }
  p.rotta = null; ferma(V, p); return true;
}

// a un passo dalla meta ma qualcuno sta proprio lì: dopo qualche secondo va bene anche accanto, chi si siede prende il suo posto
export function quasi(p, q, d, dt) { if (p.qq !== q) { p.qq = q; p.qt = 0; } if (d > 1.6) return .07; p.qt += dt; if (p.qt < 4) return .07; if (!p.meta?.sed && !p.meta?.gio) return 1.6; if (p.qt < 9) return .07; p.x = q.x; p.z = q.z; return 9; }

// ---- guardia: ogni due secondi, chi è rimasto fermo troppo a lungo riparte ----
function guardie(V) {
  if (V.gua) return; V.gua = { t: 2, n: 0, k: {} }; const ps = V.passo; V.passo = function (dt, ora, cam) { const r = ps.call(this, dt, ora, cam); if ((this.gua.t -= dt) < 0) { const d = 2 - this.gua.t; this.gua.t = 2; guarda(this, d); } return r; };
}
const segna = (V, k) => { V.gua.n++; V.gua.k[k] = (V.gua.k[k] || 0) + 1; };
function guarda(V, d) {
  const MZ = V.MZ, su = new Set(); if (MZ) { for (const m of MZ.M) for (const a of m.gente || []) su.add(a); for (const t of MZ.tram?.T || []) for (const a of t.gente) su.add(a); for (const s of MZ.S) if (s.p) su.add(s.p); }
  for (const p of V.P) {
    if (p.ev || p.sg) { p.gT = 0; continue; }
    if (p.tipo === 'bus' && p.dentro) { // mai in autobus per sempre
      const c = su.has(p); p.gB = c ? 0 : (p.gB || 0) + d; if (MZ && (p.gB > 6 || V.t - (p.busT ?? V.t) > 260)) { for (const m of MZ.M) if (m.gente?.includes(p)) m.gente.splice(m.gente.indexOf(p), 1); for (const t of MZ.tram?.T || []) if (t.gente.includes(p)) t.gente.splice(t.gente.indexOf(p), 1); p.gB = 0; if (!MZ.S.some(s => s.p === p)) { segna(V, 'bus'); MZ.scende(p, p.x, p.z, 1, p.y); } } continue;
    }
    if (p.dentro) { p.gT = 0; if (p.tipo === 'casa' || p.tipo === 'gita' || p.coda?.gita || p.segue) { p.gD = 0; continue; } const k = p.meta?.o || p.tipo; if (p.gO !== k) { p.gO = k; p.gD = 0; } if ((p.gD = (p.gD || 0) + d) > (p.tipo === 'lavoro' ? 700 : 300) && p.att < 60) { p.gD = 0; segna(V, 'dentro'); aCasa(V, p); } continue; }
    p.gD = 0; if (!p.rotta || p.ch > 0 || p.tene > 0 || p.saluta > 0 || p.segue || p.mio) { p.gT = 0; p.gx = p.x; p.gz = p.z; continue; }
    if (!(hypot(p.x - p.gx, p.z - p.gz) <= 2)) { p.gx = p.x; p.gz = p.z; p.gT = 0; continue; } if ((p.gT = (p.gT || 0) + d) < 34) continue;
    p.gT = 0; segna(V, 'cammino'); const m = p.meta; if (m?.ev) { p.gN = (p.gN || 0) + 1; if (p.gN < 2) continue; } p.gN = 0; if (V.t - (p.gU ?? -999) < 120) appoggia(V, p, p.x, p.z, p.y); p.gU = V.t; ferma(V, p);
  }
}

// ---- turisti: case, stazioni e mete spostate ----
export const mosso = (V, o) => !!V.mosse?.has(o);
export function saldoT(TU) {
  const V = TU.V, C = TU.C; for (const g of TU.G) {
    if (g.casa) { const a = g.L[0]?.gita, c = a && !a.morto && a.casa; if (c && (c !== g.casa.o || mosso(V, c))) { const h = V.fronteDi(c); g.casa.o = c; g.casa.F = [h.x, h.z]; g.casa.ent = [[h.sx, h.sz], [h.px, h.pz]]; } }
    const t = g.treno; if (t) { if (!C.ogg.includes(t.o)) g.treno = null; else if (mosso(V, t.o)) { const f = V.fronteDi(t.o); t.F = [f.x, f.z]; t.ent = [[f.sx, f.sz], [f.px, f.pz]]; } }
  }
}
// il traghetto: i porti di prima diventano quelli di adesso, anche quello dove è fermo
export function saldoF(TU, f) { f.dub = 1; if (f.fine) return; const P = f.P.map(p => TU.porti.find(q => q.o === p.o && q.k === p.k)); if (P.some(p => !p)) { f.fine = 1; return; } const i = f.P.indexOf(f.porto); f.P = P; if (i >= 0) f.porto = P[i]; }

// ---- treni: i vagoni stanno a distanza fissa, qualunque sia la velocità del telefono ----
const PASSO = 3.62, TESTA = 1.3, META = .85;
export function scia(t, x, z, y, p) { t.D = (t.D || 0) + p; const L = t.via, u = L[1]; if (u && L[0][3] - u[3] < .2) L[0] = [x, z, y, t.D]; else L.unshift([x, z, y, t.D]); while (L.length > 3 && t.D - L[L.length - 2][3] > 22) L.pop(); }
export function suScia(t, d) { const L = t.via, D = t.D - d; if (!L.length || L[L.length - 1][3] > D + .3) return null; for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1]; if (b[3] > D) continue; const k = a[3] - b[3] > 1e-6 ? max(0, min(1, (D - b[3]) / (a[3] - b[3]))) : 0; return [b[0] + (a[0] - b[0]) * k, b[1] + (a[1] - b[1]) * k, (k > .5 ? a : b)[2]]; } return L[L.length - 1]; }
export const vagone = (t, i) => { const c = TESTA + i * PASSO; return [suScia(t, c - META), suScia(t, c + META)]; };
// quando le linee cambiano, ogni treno resta sulla sua
export function inLinea(V, L) { const T = [...V.tr], R = L.map(g => { const i = T.findIndex(t => t && g.some(s => s.a === t.a && s.b === t.b && !s.l === !t.l)); return i < 0 ? null : T.splice(i, 1)[0]; }); for (let i = 0; i < R.length; i++) R[i] ||= T.shift() || undefined; V.tr = [...R, ...T]; }
export const butta = (sc, q) => { sc.remove(q); q.traverse(a => a.geometry?.dispose()); };

// ---- terreno ----
// un lago nel mare è mare, l'acqua sotto un monte non c'è più: si sistema anche nelle isole già salvate
export function asciuga() { for (const [k, a] of acque) { const x = floor(k / 100000) - 50000, z = k % 100000 - 50000, h = H(x, z); if (h < 0 || a < 1) { cambia(x, z, 0); acque.delete(k); } else if (h >= a) acque.delete(k); } for (const [k, h] of modif) if (h < 0) modif.set(k, 0); }
// scavando sopra una galleria: quando la volta è troppo bassa il monte si apre e la strada torna all'aria
export const scava = t => t === 'spiana' || t === 'abbassa';
export function aperta(C, t, x, z) { const s = C.strA(x, z); return scava(t) && !!s?.tu && !C.coppia(s) && !C.chiEd(x, z) ? s : null; }
export function apri(C, D, T) {
  D.apre = []; for (const s of T) {
    const X = s.a * CASA, Z = s.b * CASA, M = new Map(); for (const c of D) if (c[0] >= X && c[0] < X + CASA && c[1] >= Z && c[1] < Z + CASA) M.set(k2(c[0], c[1]), c); let bassa = 0; for (const c of M.values()) if (c[4] < s.h + 5) bassa = 1; if (!bassa) continue;
    const pd = s.pd, L = s.h + floor(min(0, pd?.[1] ?? 0, pd?.[2] ?? 0) - 1e-6 + (pd ? 0 : 1e-6)); for (let i = 0; i < CASA; i++) for (let j = 0; j < CASA; j++) { const x = X + i, z = Z + j, k = k2(x, z), h = H(x, z), a = acquaA(x, z), c = M.get(k); if (h < 1 || a !== undefined) continue; if (c) c[4] = L; else if (h !== L) D.push([x, z, h, a, L, a]); } D.apre.push(s);
  } return D;
}
export function portone(C, D, dopo) { for (const s0 of D.apre || []) { const s = C.str.get(C.kS(s0)) || s0; s.tu = dopo ? 0 : 1; C.sporcaStr(s.a, s.b); } }
