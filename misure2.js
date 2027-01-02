// Misure giuste, secondo giro (02.01.2027). Stesso sistema di misure.js: nuovo nome, `era` dice chi sostituisce, stesso prezzo e stessa rendita
import { SB, LISTINO } from './sblocchi.js'; import * as A from './misure2_a.js'; import * as S from './misure2_b.js'; import * as C from './misure2_c.js'; import * as D from './misure2_d.js';
const di = (era, W, D, px, f, o = {}) => { const [c, r] = LISTINO[era] || []; return [era + 'g', era, W, D, px, f, c ?? SB[era]?.[1] ?? o.c, { ...(r ? { r } : {}), ...o }]; };
export const NUOVI5 = [
  di('ranch', 30, 24, 5.6, A.ranch), di('pescheria', 30, 18, 7.6, A.pescheria), di('eliporto', 30, 24, 6, A.eliporto, { piazzola: A.ELI }), di('hotel', 30, 18, 10, A.hotel), di('terme', 30, 18, 8, A.terme),
  ...S.VOCI.map(v => di(...v)), ...[...C.VOCI, ...D.VOCI].map(v => di(...v)),
];
