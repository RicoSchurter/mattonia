// I colori della montagna: prati dove è piano, roccia dove è ripido, cime di roccia grigia con venature. La neve c'è solo dove la sceglie chi gioca.
import { caso } from './motore.js';
import { rum } from './mondo.js';
const { floor, min, max, abs, round, hypot } = Math;
const mix = (a, b, k) => { let o = 0; for (const s of [16, 8, 0]) { const p = a >> s & 255, q = b >> s & 255; o |= round(p + (q - p) * k) << s; } return o; };
const ramp = (a, b, c) => Array.from({ length: 13 }, (_, i) => i < 6 ? mix(a, b, i / 6) : mix(b, c, (i - 6) / 6));
const BASSO = ramp(0x3F9440, 0x57A946, 0x7DBB4E), ALTO = ramp(0x5C9A45, 0x7BAF4E, 0xA3C061), SECCO = [0x8FA35A, 0x9FAE66, 0x86995A];
const ROC = [0x969086, 0x8B857C, 0xA39D92, 0x9B958B], CHI = [0xB4AEA3, 0xA8A297, 0xBDB7AC], SCU = 0x736D66, VEN = 0xCFC9BC, NEVE = [0xF4F8FC, 0xEAF0F6, 0xFBFDFF];
// dove chi gioca ha scelto la cima: [x, z, raggio, livello della punta, 'erba' | 'neve' | 'roccia']
export const cime = { L: [] };
export function cima(x, z) { const L = cime.L; for (let i = L.length - 1; i >= 0; i--) { const c = L[i]; if (hypot(x - c[0], z - c[1]) < c[2]) return c; } return null; }
// p = salto più grande con le caselle accanto
export function tinta(x, z, h, p) {
  const q = caso(floor(x / 2), floor(z / 4) + floor(x / 2) % 2 * .5), n = rum(x * .09 + 3, z * .09 + 8), m = rum(x * .28, z * .28), c = h > 6 ? cima(x, z) : null, t = c ? c[4] : 'roccia';
  if (t === 'neve' && h > c[3] * .66 + n * 5 && (p < 5 || m > .35)) return NEVE[floor(q * 3)];
  const k = (h - 4) / 20, al = t === 'erba' ? 99 : 12 + n * 9; let roc = p >= 4 || p === 3 && m > .22 || p === 2 && m + h * .014 > .6 || h > al && (p > 0 || h > al + 9) && m + (h - al) * .06 > .36;
  if (t === 'erba' && p < 4) roc = p === 3 && m > .5;
  if (roc) { const v = abs(rum(x * .05 + 40 + h * .11, z * .13 + 9) - .5); if (v < .022) return VEN; if (v > .2 && v < .225) return SCU; return h > 20 ? CHI[floor(q * 3)] : ROC[floor(q * 4)]; }
  const i = max(0, min(12, round((n * .62 + m * .38 - .5) * 19 + 6 + (q - .5) * 2.4))); if (h > al - 3 && m > .66 && t !== 'erba') return SECCO[i % 3]; return mix(BASSO[i], ALTO[i], max(0, min(1, k * 1.5)));
}
