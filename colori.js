// Colori: muri, tetto e dettagli di ogni cosa, in qualsiasi momento. L'ultima scelta vale anche per la prossima.
import { chiaveCol } from './motore.js';
export const TAV = [0xF3EFE6, 0xF2E3C0, 0xE9C9A0, 0xF0B89A, 0xE79A93, 0xF08FC0, 0xC7202A, 0xB5533C, 0xEE7B1E, 0xF6BE1E, 0xC9D77E, 0x8CCB45, 0x3E9A3A, 0xA3BFA0, 0x29A7A0, 0x9CD3D6, 0x9CC4DA, 0x4FB4E8, 0x1B62B8, 0x2C3F66, 0xC5B3E0, 0x7A3FA8, 0x74492A, 0xB98A58, 0xC6CBD0, 0x8D949B, 0x565E68, 0x252A31];
export const esa = h => '#' + h.toString(16).padStart(6, '0');
const chiari = new WeakMap();
// quali colori ha davvero questa cosa, e dove stanno: tetto, muri, dettagli
export function parti(m, id) {
  const k = id + '|' + m.k + '|' + chiaveCol(m.c[0], m.c[1], m.c[2]) + m.c.length; const gia = chiari.get(m); if (gia && gia.k === k) return gia.L; const P = m.p, C = m.c, I = m.i, M = m.m, D = new Map(); let H = 0; for (let i = 1; i < P.length; i += 3) H = Math.max(H, P[i]);
  for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3; if (M[I[i] * 4] > 0) continue; const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, A = Math.hypot(nx, ny, nz) / 2; if (A < 1e-5) continue; const y = (P[a + 1] + P[b + 1] + P[c + 1]) / 3, q = chiaveCol(C[a], C[a + 1], C[a + 2]); let d = D.get(q); if (!d) D.set(q, d = { q, r: C[a], g: C[a + 1], b: C[a + 2], t: 0, v: 0, s: 0, tot: 0 }); const u = Math.abs(ny) / (A * 2); d.tot += A; if (y < .4 && u > .5) d.s += A; else if (u > .25 && ny > 0) { const X = Math.floor((P[a] + P[b] + P[c]) / 3), Z = Math.floor((P[a + 2] + P[b + 2] + P[c + 2]) / 3), al = m.top?.[X * m.d + Z]; if (y > H * .42 && (al === undefined || y > al - 1.2)) d.t += A; else d.i = (d.i || 0) + A; } else if (u <= .25) d.v += A; }
  const L = [...D.values()].filter(d => (d.s += d.i || 0, d.tot - d.s > .4)), to = L.reduce((a, d) => a + d.tot - d.s, 0), te = [...L].sort((a, b) => b.t - a.t)[0], mu = [...L].filter(d => d !== te || !(te.t > to * .04)).sort((a, b) => b.v - a.v)[0], R = []; if (H > 3.4 && te?.t > to * .04) R.push({ ...te, n: 'Tetto' }); if (H > 3.4 && mu) R.push({ ...mu, n: 'Muri' }); let k2 = 0; for (const d of [...L].sort((a, b) => b.tot - b.s - a.tot + a.s)) if (!R.some(x => x.q === d.q) && R.length < 7 && d.tot - d.s > to * .012) R.push({ ...d, n: H > 3.4 ? 'Dettaglio ' + ++k2 : 'Colore ' + ++k2 });
  chiari.set(m, { k, L: R }); if (chiari.size > 60) chiari.delete(chiari.keys().next().value); return R;
}
// ricorda la scelta per la prossima volta
export const ricorda = (G, o) => { const S = G.st.sce ||= {}; S[o.t] = { v: o.v, c: o.c || 0, ...(o.tin && Object.keys(o.tin).length ? { tin: { ...o.tin } } : {}) }; };
export const scelta = (G, id) => G.st.sce?.[id];
let quale = 0;
// pannello: in alto le parti con il loro colore, sotto la tavolozza
export function tavolozza({ G, o, D, el, cambia }) {
  const box = el('div', 'tvz'), su = el('div', 'tvs'), giu = el('div', 'tvp'), fo = D.tipo === 'folla', sR = v => Math.round(255 * (v <= .0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055)), hx = d => '#' + [d.r, d.g, d.b].map(v => sR(v).toString(16).padStart(2, '0')).join('');
  const disegna = () => { const L = fo ? [{ q: 'f', n: 'Colore' }] : parti(G.modello(o.t, o.r, o.c, o.v, o.ex), o.t); quale = Math.max(0, Math.min(quale, L.length - 1)); su.innerHTML = giu.innerHTML = ''; if (!L.length) return; L.forEach((d, i) => { const b = el('button', i === quale ? 'on' : ''), t = o.tin?.[d.q], c = el('i'); c.style.background = t != null ? esa(t) : fo ? esa(D.col[o.v % D.col.length]) : hx(d); b.append(c, d.n); b.onclick = () => { quale = i; disegna(); }; su.append(b); }); const d = L[quale], t = o.tin?.[d.q]; for (const h of TAV) { const b = el('button', 'pal' + (t === h ? ' on' : '')); b.style.background = esa(h); b.setAttribute('aria-label', 'Colore'); b.onclick = () => { const p = o.tin ? { ...o.tin } : undefined; o.tin = { ...(o.tin || {}), [d.q]: h }; cambia(p); disegna(); }; giu.append(b); } };
  disegna(); box.append(su, giu); box.rifai = disegna; return box;
}
