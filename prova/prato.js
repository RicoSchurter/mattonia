// Prato: toni morbidi a macchie larghe, ciuffi e fiorellini solo dove non c'è niente. Tutto cotto nella terra: nessun disegno in più.
import { lin, caso } from './motore.js';
const li = t => t * t * (3 - 2 * t), ru = (x, z) => { const a = Math.floor(x), b = Math.floor(z), f = li(x - a), g = li(z - b), h = (i, j) => caso(a + i + 31, b + j + 57); return (h(0, 0) * (1 - f) + h(1, 0) * f) * (1 - g) + (h(0, 1) * (1 - f) + h(1, 1) * f) * g; };
const mix = (a, b, k) => { let o = 0; for (const s of [16, 8, 0]) { const p = a >> s & 255, q = b >> s & 255; o |= Math.round(p + (q - p) * k) << s; } return o; };
const RAMPA = (fr, me, ca) => Array.from({ length: 13 }, (_, i) => i < 6 ? mix(fr, me, i / 6) : mix(me, ca, (i - 6) / 6));
const VERDI = { prato: RAMPA(0x3F9E3C, 0x5DB548, 0x8CC653), fiori: RAMPA(0x6DBB50, 0x8FCF62, 0xB2D86C) };
const VIVI = new Set([0x62B94C, 0x5BB146, 0x69C153, 0x92D164, 0x8ACB5C, 0x9AD86D]);
export function macchia(c, x, z, h, b) {
  const V = VERDI[b]; if (!V || !VIVI.has(c)) return c;
  const m = ru(x * .028, z * .028) * .62 + ru(x * .075 + 9, z * .075) * .38, q = caso(Math.floor(x / 2), Math.floor(z / 4) + Math.floor(x / 2) % 2 * .5); // macchia larga, e un filo di differenza da una piastra all'altra
  return V[Math.max(0, Math.min(12, Math.round((m - .5) * 19 + 6 + (q - .5) * 2.4)))];
}
const FIO = [[0xFFFFFF, 0xFFC928], [0xFFD84A, 0xF08A1E], [0xF7A8CC, 0xFFE27A], [0xFFFFFF, 0xFFC928]], CIU = [0x3E9A3A, 0x57AE45, 0x7CC456];
// la normale lunga 2 dice allo shader: questo è un fiore, nascondilo quando c'è la griglia
export function fiorisci(P, suolo, H, p, n, c, ix) {
  for (const [x, y, z] of P) {
    const X = Math.floor(x), Z = Math.floor(z), b = suolo(X, Z); if (b !== 'prato' && b !== 'fiori') continue; const h = H(X, Z); if (h < 3 || h > 8) continue;
    const q = caso(X * 1.7 + 3, Z * 2.3), m = ru(X * .06 + 40, Z * .06 + 7), fi = m > .66 && q < .2 + (b === 'fiori' ? .1 : 0); if (!fi && q < .985) continue;
    const a0 = caso(X, Z + 5) * 6.28, k = .85 + caso(Z, X) * .35, V = (dx, dy, dz, nx, ny, nz, col, o = 1) => { const l = 2 / Math.hypot(nx, ny, nz); p.push(x + dx * k, y + .2 + dy * k, z + dz * k); n.push(nx * l, ny * l, nz * l); c.push(col.r * o, col.g * o, col.b * o); }, T = () => { const i = p.length / 3 - 3; ix.push(i, i + 1, i + 2); };
    if (fi) {
      const [pe, cu] = FIO[Math.floor(ru(X * .05 + 3, Z * .05 + 80) * 3.99)].map(lin), v = lin(CIU[0]);
      for (let i = 0; i < 5; i++) { const a = a0 + i * 1.2566, C = Math.cos(a), S = Math.sin(a), e = .34, D = Math.cos(a + .5), R = Math.sin(a + .5), E = Math.cos(a - .5), Q = Math.sin(a - .5); V(0, .2, 0, 0, 1, 0, pe, .8); V(D * .2, .25, R * .2, 0, 1, 0, pe); V(E * .2, .25, Q * .2, 0, 1, 0, pe); T(); V(D * .2, .25, R * .2, 0, 1, 0, pe); V(C * e, .27, S * e, C * .4, 1, S * .4, pe); V(E * .2, .25, Q * .2, 0, 1, 0, pe); T();
        V(0, .34, 0, 0, 1, 0, cu); V(Math.cos(a + 1.2566) * .1, .27, Math.sin(a + 1.2566) * .1, C, 1, S, cu); V(C * .1, .27, S * .1, C, 1, S, cu); T(); if (i % 2) { V(0, 0, 0, 0, 1, 0, v); V(Math.cos(a + 1) * .42, .1, Math.sin(a + 1) * .42, 0, 1, 0, v); V(Math.cos(a + .5) * .42, .1, Math.sin(a + .5) * .42, 0, 1, 0, v); T(); } }
    } else for (let i = 0; i < 6; i++) { const a = a0 + i * 1.047, C = Math.cos(a), S = Math.sin(a), co = lin(CIU[i % 3]), r = .1, l = .3, hh = .42 + .2 * caso(X + i, Z); for (const s of [1, -1]) { V(C * r - S * .07 * s, 0, S * r + C * .07 * s, C, .8, S, co, .7); V(C * l, hh, S * l, C, 1, S, co, 1.1); V(C * r + S * .07 * s, 0, S * r - C * .07 * s, C, .8, S, co, .7); T(); } }
  }
}
