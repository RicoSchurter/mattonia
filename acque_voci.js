// Voci dell'acqua nel catalogo: Laghetto, Ruscello, Fiume e la pesca sportiva
import { pescasp } from './pesca_modello.js';
// ---- voci del catalogo ----
export function voci(CAT) { const i = CAT.findIndex(c => c.id === 't_lago'), j = CAT.findIndex(c => c.id === 't_fiume'); if (i < 0 || j < 0 || CAT.some(c => c.id === 't_ruscello')) return; const v = (id, n, acq) => ({ id, n, cat: 'terra', tipo: 'alpi', f: 'acqua', acq, c: 0, k: 1 }); CAT[j] = v('t_fiume', 'Fiume', 'f'); CAT[i] = v('t_lago', 'Laghetto', 'l'); CAT.splice(i + 1, 0, v('t_ruscello', 'Ruscello', 'r'));
  const q = CAT.findIndex(c => c.id === 'piscina'); CAT.splice(q < 0 ? CAT.length : q + 1, 0, { id: 'pescasp', n: 'Pesca sportiva', cat: 'svago', cat2: 'natura', tipo: 'ed', k: 1.25, c: 640, da: 40, W: 24, D: 18, w: 24, d: 18, pad: 'n', f: F => pescasp(F), px: 12, r: 46, p: 2, s: { svago: 16, natura: 8 }, div: 0x2F6F4E, luogo: 1 }); }
