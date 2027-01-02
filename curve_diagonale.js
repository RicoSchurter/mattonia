// Tocchi una strada in diagonale: la scegli dritta di traverso oppure a gradini. Vale per tutta la scaletta
import { LATI, CURVA, pezzo, spreca } from './curve.js';
const due = m => [0, 1, 2, 3].filter(i => m >> i & 1), ang = (C, s) => { if (!s || s.tu || !CURVA.has(s.t)) return null; const m = C.maschera(s), L = due(m); return L.length === 2 && m !== 5 && m !== 10 ? L : null; };
// tutte le caselle della scaletta: angoli attaccati che girano una di qua e una di là
export function scala(C, s0) {
  const a0 = ang(C, s0); if (!a0) return []; const R = [s0]; for (const v of [0, 1]) { let s = s0, d = a0[v], al = a0[1 - v]; for (; ;) { const q = C.vicL(s, ...LATI[d]), a = q && q.t === s0.t && ang(C, q), u = a && a.find(i => i !== (d + 2) % 4); if (!a || u !== (al + 2) % 4 || R.includes(q)) break; R.push(q); al = (d + 2) % 4; d = u; s = q; } } return R;
}
const metti = (C, L, v) => { for (const s of L) { s.cu = v; C.sporcaStr(s.a, s.b); } spreca(C); };
const DI = '<svg viewBox="0 0 44 44" fill="none" aria-hidden="true"><path d="M5 8H9L35 36H39" stroke="currentColor" stroke-width="11" stroke-opacity=".28" stroke-linejoin="round"/><path d="M5 8H9L35 36H39" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4"/></svg>', GR = '<svg viewBox="0 0 44 44" fill="none" aria-hidden="true"><path d="M4 8H15V22H29V36H40" stroke="currentColor" stroke-width="10" stroke-opacity=".28" stroke-linejoin="round"/><path d="M4 8H15V22H29V36H40" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4"/></svg>';
// i due bottoni, oppure null se qui non c'è una scaletta che può diventare diagonale
export function diagonale({ C, c, p, el, fai, cambiato, snd, disegna }) {
  const L = scala(C, c); if (L.length < 2) return null; const ora = p?.dia ? 1 : 0, pr = L.map(s => s.cu); if (!ora) { for (const s of L) s.cu = undefined; spreca(C); const ok = pezzo(C, c)?.dia; L.forEach((s, i) => { s.cu = pr[i]; }); spreca(C); if (!ok) return null; }
  const g = el('div'); g.style.gridTemplateColumns = '1fr 1fr'; for (const [v, n, i] of [[1, 'Diagonale', DI], [0, 'A gradini', GR]]) { const b = el('button', v === ora ? 'on' : ''); b.innerHTML = i; b.append(n); b.setAttribute('aria-pressed', v === ora); b.onclick = () => { if (v === ora) return; const K = L.map(s => C.kS(s)); metti(C, L, v ? undefined : 1); fai(() => { K.forEach((k, i) => { const s = C.str.get(k); if (s) { s.cu = pr[i]; C.sporcaStr(s.a, s.b); } }); spreca(C); }); snd.clac(0, .7); cambiato(); disegna(); }; g.append(b); } return g;
}
