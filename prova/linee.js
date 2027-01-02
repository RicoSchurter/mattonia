// Linee del bus: il colore della fermata è la linea. Il bus lo porta addosso e passa dalle sue fermate, in ordine.
import { chiaveCol, lin } from './motore.js'; import { DEF } from './dati.js';
const GI = 0xF6BE1E, BL = 0x1B62B8, ky = h => { const l = lin(h); return chiaveCol(l.r, l.g, l.b); }; let KG, KB;
export const COLORI = [GI, 0xC7202A, 0x1B62B8, 0x3E9A3A, 0xEE7B1E, 0x7A3FA8, 0xF08FC0];
export const lineaDi = o => o.tin?.[KG ||= ky(GI)] ?? GI;
// le fermate di una linea, una dopo l'altra, sempre la più vicina
function giro(L) { const R = [], S = [...L]; let a = S.shift(); while (a) { R.push(a); let m = 1e9, k = -1; S.forEach((o, i) => { const d = Math.hypot(o.x - a.x, o.z - a.z); if (d < m) { m = d; k = i; } }); a = k < 0 ? null : S.splice(k, 1)[0]; } return R; }
export const fermate = (G, c) => giro(G.ogg.filter(o => o.t === 'fermata' && o.cos == null && lineaDi(o) === c));
const tutte = G => { const M = new Map(); for (const o of G.ogg) if (o.t === 'fermata' && o.cos == null) { const c = lineaDi(o); M.set(c, (M.get(c) || 0) + 1); } return M; };
export const nomeLinea = (G, c) => G.st.bn?.[c] || 'Linea ' + (Math.max(0, [...tutte(G).keys()].indexOf(c)) + 1);
// quante linee hanno bisogno del loro bus
export const quante = C => { let n = 0; for (const v of tutte(C).values()) if (v > 1) n++; return Math.min(4, n); };
// la prossima fermata di questo bus. T = fermate raggiungibili
export function prossima(C, M, m, T) {
  const P = new Map(); for (const q of T) { const c = lineaDi(q.o); (P.get(c) || P.set(c, []).get(c)).push(q); } const B = [...P.keys()].filter(c => P.get(c).length > 1), K = B.length ? B : [...P.keys()];
  const n = c => M.filter(b => b.k === 'bus' && b !== m && !b.via && b.ln === c).length; if (!K.includes(m.ln) || n(m.ln) && K.some(c => c !== m.ln && !n(c))) { m.ln = K.sort((a, b) => n(a) - n(b))[0]; m.c = [m.ln, m.ln, m.ln, m.ln]; m.ulf = null; }
  const L = P.get(m.ln), O = giro(L.map(q => q.o).sort((a, b) => a.id - b.id)), i = O.indexOf(m.ulf), o = i < 0 ? O[Math.floor(Math.random() * O.length)] : O[(i + 1) % O.length]; m.ulf = o; m.meta = L.find(q => q.o === o) || L[0];
}
export function scheda({ G, el, foglio, bott, fai, cambiato, vola, chiudi, avviso, snd, scegli }, o) {
  const c = lineaDi(o), L = fermate(G, c), co = el('div', 'sg'), i = el('input', 'inp'), B = (G.st.bn ||= {}), io = () => scheda(arguments[0], o); i.type = 'text'; i.maxLength = 14; i.value = B[c] || ''; i.placeholder = nomeLinea(G, c); i.autocomplete = 'off'; i.setAttribute('aria-label', 'Nome della linea'); i.enterKeyHint = 'done';
  const scrivi = () => { const n = i.value.trim().slice(0, 14); if (n) B[c] = n; else delete B[c]; }; i.onchange = () => { scrivi(); cambiato(1); io(); };
  for (const h of COLORI) { const b = el('button', 'pal' + (h === c ? ' on' : '')); b.style.background = '#' + h.toString(16).padStart(6, '0'); b.setAttribute('aria-label', 'Colore della linea'); b.onclick = () => { if (h === c) return; const p = o.tin; KB ||= ky(BL); o.tin = { ...(p || {}), [KG ||= ky(GI)]: h, [KB]: h === GI ? BL : h }; G.sporca(o); fai(() => { o.tin = p; G.sporca(o); }); snd.clac(0, .5); cambiato(); io(); }; co.append(b); }
  const li = el('div', 'lin'); li.style.setProperty('--t', '#' + c.toString(16).padStart(6, '0')); L.forEach((f, k) => { const b = el('button', f === o ? 'on' : '', f.nm || 'Fermata ' + (k + 1)); b.onclick = () => vola(f.x + 3, f.z + 3, 44); li.append(b); });
  if (!document.getElementById('st-lin')) { const s = el('style'); s.id = 'st-lin'; s.textContent = '.lin{margin:10px 0 4px}.lin button{position:relative;display:block;width:100%;min-height:48px;text-align:left;background:none;padding:0 0 0 46px;font-size:17px}.lin button.on{font-weight:600}.lin button::before{content:"";position:absolute;left:17px;top:0;bottom:0;width:6px;background:var(--t)}.lin button:first-child::before{top:50%}.lin button:last-child::before{bottom:50%}.lin button::after{content:"";position:absolute;left:9px;top:50%;width:22px;height:22px;margin-top:-11px;border-radius:50%;background:#fff;box-shadow:inset 0 0 0 5px var(--t)}'; document.head.append(s); }
  foglio(nomeLinea(G, c), co, i, li, L.length < 2 && el('p', 'pen', 'Con due fermate parte il bus.'), bott('Nuova fermata', () => { chiudi(); scegli(DEF.fermata, { ...o, nm: undefined, ex: 0 }); }, 'bl'), bott('Va bene', () => { scrivi(); chiudi(); })); void avviso;
}
