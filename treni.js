// I treni sui binari veri. Ogni treno ha il suo percorso: le caselle in fila, con i punti presi dalla stessa linea che si vede disegnata.
// Ogni vagone poggia su due carrelli, e ogni carrello sta sul percorso: così il convoglio si piega nelle curve e segue le salite.
// In fondo ai binari il treno frena, aspetta un momento e riparte all'indietro. Non passa mai attraverso se stesso.
import { B } from './motore.js'; import { CASA } from './mondo.js'; import { LATI, pezzo, punto } from './curve.js'; import { quota } from './salite.js';
import { treno } from './corpi.js'; import { inLinea, butta } from './saldo.js'; import { passoTreno } from './misure_vita.js'; import { scambio, svolta, ALTO } from './binari_disegno.js';
const { min, max, hypot, sqrt, atan2, floor, ceil, random, sin, cos } = Math;
// misure in bottoncini: mezza locomotiva, da un vagone all'altro, mezza distanza tra i carrelli, quanto sta alto il vagone sulla rotaia
export const META = 1.78, PASSO = 3.95, CARR = .87, SU = ALTO + .087; const VM = 6.2, ACC = 2.2, SOSTA = 2.4, AVANTI = 14, OPP = d => (d + 2) % 4;
const lati = (C, s) => [0, 1, 2, 3].filter(i => C.vicL(s, ...LATI[i])?.t === 'fer'), cella = (C, e) => { const s = C.str.get(C.kS(e)); return s?.t === 'fer' ? s : null; };
const scegli = (L, dr) => L.includes(dr) ? L.length > 1 && random() < .35 ? L[floor(random() * L.length)] : dr : L[floor(random() * L.length)];

// ---- il percorso ----
// t.S = [{ a, b, l, di, do, P, L, D }]: si entra andando verso di e si esce verso do; P = punti, L = lunghezza, D = dove comincia. t.fA / t.fZ = i binari finiscono in testa / in coda
const coppiaL = (d, e) => (d + 1) % 4 === e ? d : e; // la coppia di lati vicini, come la conta scambio()
const larga = (C, e) => { if (!e || e.di === e.do) return 0; const s = cella(C, e); return s && !pezzo(C, s) && lati(C, s).length > 2 && scambio(C, s, coppiaL(OPP(e.di), e.do)); };
// i punti veri della casella i
function punti(C, t, i) {
  const S = t.S, e = S[i], s = cella(C, e); if (!s) return false; const p = pezzo(C, s), cx = s.a * CASA + 3, cz = s.b * CASA + 3, Q = [], fz = i === 0 && t.fZ, fa = i === S.length - 1 && t.fA; let L, f;
  if (p) { const av = p.A === OPP(e.di) || p.B === e.do; L = p.L; const pd = s.pd; f = k => { const u = av ? k : 1 - k, q = punto(p, u); return [q[0], s.y + SU + (pd ? (pd[1] + (pd[2] - pd[1]) * u) * B : 0), q[1]]; }; }
  else if (e.di === e.do) { const [x, z] = LATI[e.di], a = !fz && larga(C, S[i - 1]) ? 0 : -3, b = !fa && larga(C, S[i + 1]) ? 0 : 3; L = b - a; f = k => { const r = a + L * k, X = cx + x * r, Z = cz + z * r; return [X, s.y + SU + quota(s, X, Z), Z]; }; }
  else { const k0 = coppiaL(OPP(e.di), e.do), g = svolta(s, k0, larga(C, e)), av = k0 === OPP(e.di); L = g.l; f = k => { const a = g.a + (g.e - g.a) * (av ? k : 1 - k); return [g.cx + cos(a) * g.R, s.y + SU, g.cz + sin(a) * g.R]; }; }
  // il treno si ferma prima del respingente
  let k0 = 0, k1 = 1; if (L > 1.6) { if (fz) k0 = 1 / L; if (fa) k1 = 1 - 1 / L; } const N = max(1, ceil(L * (k1 - k0) / .24)); let l = 0; for (let j = 0; j <= N; j++) { const q = f(k0 + (k1 - k0) * j / N); if (j) { const o = Q[j - 1]; l += hypot(q[0] - o[0], q[1] - o[1], q[2] - o[2]); } Q.push(q); } e.P = Q; e.L = l; return true;
}
const nuova = (s, di, doo) => ({ a: s.a, b: s.b, l: s.l, di, do: doo, P: null, L: 0, D: 0, nu: 1 });
// una casella in più davanti (v = 1) o dietro (v = -1). Dà 0 se la linea non c'è più
function aggiungi(C, t, v) {
  const S = t.S, u = v > 0 ? S[S.length - 1] : S[0], s = cella(C, u); if (!s) return 0; const e = v > 0 ? u.do : OPP(u.di), q = C.vicL(s, ...LATI[e]); if (q?.t !== 'fer') { if (v > 0) { t.fA = 1; u.do = u.di; } else { t.fZ = 1; u.di = u.do; } u.P = null; u.nu = 1; return 1; }
  const o = lati(C, q).filter(i => i !== OPP(e)), w = o.length ? scegli(o, e) : e; if (v > 0) { S.push(nuova(q, e, w)); t.fA = o.length ? 0 : 1; } else { S.unshift(nuova(q, OPP(w), OPP(e))); t.fZ = o.length ? 0 : 1; } return 1;
}
// i punti delle caselle nuove. La forma di una casella si sa solo quando si conosce anche la seguente
function calcola(C, t) {
  const S = t.S, n = S.length; for (let i = t.fZ ? 0 : 1; i < (t.fA ? n : n - 1); i++) if (!S[i].P) { if (!punti(C, t, i)) return 0; S[i].nu = 1; } let k = S.findIndex(e => e.P && !e.nu); if (k < 0) { k = S.findIndex(e => e.P); if (k < 0) return 1; S[k].D = 0; S[k].nu = 0; }
  for (let i = k + 1; i < n && S[i].P; i++) if (S[i].nu) { S[i].D = S[i - 1].D + S[i - 1].L; S[i].nu = 0; } for (let i = k - 1; i >= 0 && S[i].P; i--) if (S[i].nu) { S[i].D = S[i + 1].D - S[i].L; S[i].nu = 0; } return 1;
}
const allunga = (C, t, v) => aggiungi(C, t, v) && calcola(C, t);
const estremi = t => { const S = t.S; let a = 0, b = S.length - 1; while (a < b && !S[a].P) a++; while (b > a && !S[b].P) b--; return [S[a].D, S[b].D + S[b].L, a, b]; };
// dove si è a una certa distanza: [x, y, z]
const O = [0, 0, 0]; function dove(t, D, r = O) { const S = t.S; let e = null; for (let i = S.length - 1; i >= 0; i--) { if (!S[i].P) continue; e = S[i]; if (D >= e.D) break; } const P = e.P, n = P.length - 1, u = e.L > 1e-9 ? max(0, min(1, (D - e.D) / e.L)) * n : 0, i = min(n - 1, floor(u)), k = u - i, a = P[max(0, i)], b = P[min(n, i + 1)]; for (let j = 0; j < 3; j++) r[j] = a[j] + (b[j] - a[j]) * k; r.e = e; return r; }
const lungo = n => META * 2 + PASSO * (n - 1);
// il treno appoggiato sui binari a partire da una casella
function piazza(C, t, s, n) {
  const L = lati(C, s); if (!L.length) return 0; const d = L[floor(random() * L.length)], o = L.filter(i => i !== d); t.S = [nuova(s, o.length ? OPP(o.includes(OPP(d)) ? OPP(d) : o[floor(random() * o.length)]) : d, d)]; t.fZ = o.length ? 0 : 1; t.fA = 0; t.se = 1; t.vc = 0; t.at = 0; const e0 = t.S[0]; if (!aggiungi(C, t, 1) || !t.fZ && !aggiungi(C, t, -1) || !calcola(C, t) || !e0.P) return 0;
  const i0 = e0; const m = i0.D + i0.L / 2, lu = lungo(n); for (let g = 0; g < 40 && !t.fZ && estremi(t)[0] > m - lu; g++) if (!allunga(C, t, -1)) return 0; t.D = max(m, estremi(t)[0] + lu); for (let g = 0; g < 40 && !t.fA && estremi(t)[1] < t.D + 1; g++) if (!allunga(C, t, 1)) return 0; const [a, b] = estremi(t); t.D = min(t.D, b); t.n = max(1, min(n, floor((t.D - a - META * 2) / PASSO + 1.001))); for (let g = 0; g < 40 && !t.fZ && estremi(t)[0] > t.D - lungo(t.n); g++) if (!allunga(C, t, -1)) return 0; return 1;
}
// le caselle del percorso ci sono ancora, attaccate una all'altra?
const intero = (C, t) => t.S.every((e, i) => { const s = cella(C, e); if (!s) return false; if (!i) return true; const a = cella(C, t.S[i - 1]), q = C.vicL(a, ...LATI[t.S[i - 1].do]); return q && C.kS(q) === C.kS(e); });
// la città è cambiata: stesse caselle, punti nuovi; il treno resta alla stessa altezza del suo percorso
function rifai(C, t) {
  const r = dove(t, t.D - META), e = r.e, k = e.L ? (t.D - META - e.D) / e.L : .5, S = t.S, n = S.length, f0 = cella(C, S[0]), f1 = cella(C, S[n - 1]); if (!f0 || !f1) return 0;
  const A = lati(C, f1), Z = lati(C, f0); t.fA = A.some(i => i !== OPP(S[n - 1].di)) ? 0 : 1; t.fZ = Z.some(i => i !== S[0].do) ? 0 : 1; if (!t.fA && !A.includes(S[n - 1].do)) { const o = A.filter(i => i !== OPP(S[n - 1].di)); S[n - 1].do = scegli(o, S[n - 1].di); } if (t.fA) S[n - 1].do = S[n - 1].di; if (!t.fZ && !Z.includes(OPP(S[0].di))) { const o = Z.filter(i => i !== S[0].do); S[0].di = OPP(scegli(o, OPP(S[0].do))); } if (t.fZ) S[0].di = S[0].do;
  for (const q of S) { q.P = null; q.nu = 1; } if (!t.fA && !aggiungi(C, t, 1) || !t.fZ && !aggiungi(C, t, -1) || !calcola(C, t)) return 0; if (!e.P) return 0; t.D = e.D + e.L * k + META; return 1;
}
// davanti e dietro c'è abbastanza linea? Quella passata da un pezzo si dimentica
function tieni(C, t) { const a = t.D - lungo(t.n), da = t.se < 0 ? AVANTI : 1, dv = t.se > 0 ? AVANTI : 1; for (let g = 0; g < 60 && !t.fA && estremi(t)[1] < t.D + dv; g++) if (!allunga(C, t, 1)) return 0; for (let g = 0; g < 60 && !t.fZ && estremi(t)[0] > a - da; g++) if (!allunga(C, t, -1)) return 0; const S = t.S; while (S.length > 4 && S[2].P && S[1].P && S[2].D < a - AVANTI - 8) { S.shift(); t.fZ = 0; S[0].P = null; S[0].nu = 1; } while (S.length > 4 && S[S.length - 2].P && S[S.length - 3].P && S[S.length - 2].D > t.D + AVANTI + 8) { S.pop(); t.fA = 0; S[S.length - 1].P = null; S[S.length - 1].nu = 1; } return 1; }

// si riparte nell'altro verso: agli scambi non ancora occupati si sceglie di nuovo, così anche su una linea corta si va dappertutto
function ripensa(C, t) {
  const S = t.S, mezza = (e, r) => e.di === e.do && !pezzo(C, cella(C, e) || e) && r > 2.9; if (t.se < 0) { const a = t.D - lungo(t.n), o = S.findIndex(e => e.P && a < e.D + e.L); if (o < 0) return 1; const j = o - (mezza(S[o], S[o].D + S[o].L - a) ? 2 : 1), s = j >= 0 && S[j + 2]?.P && cella(C, S[j]); if (!s) return 1; S.splice(0, j); const L = lati(C, s).filter(i => i !== S[0].do); t.fZ = L.length ? 0 : 1; S[0].di = L.length ? OPP(scegli(L, OPP(S[0].do))) : S[0].do; for (const e of [S[0], S[1]]) { e.P = null; e.nu = 1; } return (t.fZ || aggiungi(C, t, -1)) && calcola(C, t); }
  let o = S.length - 1; while (o >= 0 && !(S[o].P && t.D >= S[o].D)) o--; if (o < 0) return 1; const j = o + (mezza(S[o], t.D - S[o].D) ? 2 : 1), s = j < S.length && S[j - 2]?.P && cella(C, S[j]); if (!s) return 1; S.splice(j + 1); const L = lati(C, s).filter(i => i !== OPP(S[j].di)); t.fA = L.length ? 0 : 1; S[j].do = L.length ? scegli(L, S[j].di) : S[j].di; for (const e of [S[j], S[j - 1]]) { e.P = null; e.nu = 1; } return (t.fA || aggiungi(C, t, 1)) && calcola(C, t);
}

// ---- quando la città cambia: un treno per ogni linea ----
export function rotaie(V) {
  const C = V.C, vis = new Set(), L = []; for (const [k, s] of C.str) { if (s.t !== 'fer' || vis.has(k)) continue; const g = [], q = [s]; vis.add(k); while (q.length) { const c = q.pop(); g.push(c); for (const [x, z] of LATI) { const v = C.vicL(c, x, z), n = v ? C.kS(v) : ''; if (v?.t === 'fer' && !vis.has(n)) { vis.add(n); q.push(v); } } } if (g.length >= 4) L.push(g); }
  inLinea(V, L); while (V.tr.length > L.length) { const t = V.tr.pop(); t.q.forEach(q => butta(V.sc, q)); }
  L.forEach((g, i) => {
    const n = min(5, max(2, floor(g.length / 2.6))); let t = V.tr[i]; if (!t) { t = V.tr[i] = { q: treno(V.sc), n }; t.q.forEach(q => { q.scale.setScalar(.62); q.visible = false; q.rotation.order = 'YXZ'; }); }
    let ok = t.S && g.some(s => t.S.some(e => s.a === e.a && s.b === e.b && !s.l === !e.l)) && intero(C, t) && rifai(C, t); if (ok) { if (!tieni(C, t)) ok = 0; else { const [a, b] = estremi(t); t.D = min(b, max(t.D, a + lungo(t.n))); if (b - a < lungo(t.n) - .01) ok = 0; else if (t.n !== n && b - a >= lungo(n)) { let m = t.D - lungo(n); if (m < a) t.D = a + lungo(n); t.n = n; if (!tieni(C, t)) ok = 0; } } }
    if (!ok) { const s = t.a !== undefined && g.find(s => s.a === t.a && s.b === t.b && !s.l === !t.l) || (t.x !== undefined ? g.reduce((a, s) => { const d = hypot(s.a * 6 + 3 - t.x, s.b * 6 + 3 - t.z); return d < a[1] ? [s, d] : a; }, [g[0], 1e9])[0] : g[0]); if (!piazza(C, t, s, n)) { t.S = null; t.q.forEach(q => q.visible = false); return; } t.fu = t.fs = null; t.fo = 0; tieni(C, t); }
    mostra(V, t);
  });
}

// ---- ogni fotogramma ----
const Q1 = [0, 0, 0], Q2 = [0, 0, 0];
function mostra(V, t) {
  for (let i = 0; i < 5; i++) { const q = t.q[i]; q.visible = i < t.n; if (!q.visible) continue; const c = t.D - META - i * PASSO, A = dove(t, c + CARR, Q1), Z = dove(t, c - CARR, Q2), x = A[0] - Z[0], y = A[1] - Z[1], z = A[2] - Z[2]; q.position.set((A[0] + Z[0]) / 2, (A[1] + Z[1]) / 2, (A[2] + Z[2]) / 2); q.rotation.x = -atan2(y, hypot(x, z)); q.rotation.y = atan2(x, z); }
  const e = dove(t, t.D - META).e; t.a = e.a; t.b = e.b; t.l = e.l; const p = t.q[0].position; t.x = p.x; t.y = p.y; t.z = p.z; t.ry = t.q[0].rotation.y; const w = t.se > 0 ? t.D - META : t.D - META - (t.n - 1) * PASSO, c = dove(t, w); t.px = c[0]; t.pz = c[2]; t.di = t.se > 0 ? c.e.di : OPP(c.e.do); t.do = t.se > 0 ? c.e.do : OPP(c.e.di);
}
export function passa(V, dt) {
  if (!(dt > 0)) return; const C = V.C; for (const t of V.tr) {
    if (!t.S) continue; if (!tieni(C, t)) { continue; } const [a, b] = estremi(t), res = t.se > 0 ? (t.fA ? b - t.D : 99) : t.fZ ? t.D - lungo(t.n) - a : 99; let v = passoTreno(V, t, dt); t.vc = t.fo > 0 ? 0 : t.vc ?? VM;
    if (t.at > 0) { t.at -= dt; v = 0; t.vc = 0; if (t.at <= 0) { t.se = -t.se; ripensa(C, t); } } else if (!(t.fo > 0)) { v = min(v, t.vc + ACC * dt, sqrt(2 * ACC * max(0, res)) + .04); if (res < .03) { v = 0; t.at = SOSTA; } } t.vc = v; if (v > 0) t.D += t.se * min(v * dt, max(0, res)); mostra(V, t);
    if ((t.f = (t.f || 0) - dt) < 0) { t.f = v > .5 ? .22 : .7; if (!V.senzaFumo) V.fx.fumo(t.x + sin(t.ry), t.y + 2.05, t.z + cos(t.ry), v > .5 ? .3 : .2, 0xffffff); }
  }
}
