// Modelli più belli: qui si dice quale disegno nuovo prende il posto di quello vecchio, e cosa si aggiunge a quelli che restano.
// Stesso ingombro, stessa porta, stessi muri: le isole già salvate cambiano aspetto e basta.
import { bmx, skatepark, basket, ATTORNO, datiSport } from './bello_sport.js'; import { suLotto } from './bello_base.js';
import { CITTA } from './bello_citta.js';
import { ARREDO, MISURE, ANIMALI, scala } from './bello_arredo.js';
import { NUOVI } from './grandi.js';
import { porto, portotur, navale } from './bello_porti.js';
import { ALTRI } from './bello_altri.js';
const RIFATTI = { bmxg: bmx }, AGGIUNTE = { ...CITTA, ...ATTORNO, ...ALTRI };
// cose che cambiano anche misura: il vecchio resta per le isole già salvate, con "Fallo grande" (vedi grandi.js)
export const PIU_GRANDI = [
  ['basketg', 'basket', 18, 12, 9, basket, 180, { s: { svago: 13, salute: 5 } }],
  ['skateparkg', 'skatepark', 24, 18, 12, skatepark, 260, { s: { svago: 16, salute: 5 } }],
  ['portoturg', 'portotur', 36, 30, 9, portotur, 4200, { r: 260, s: { svago: 30, trasporti: 14 } }],
  ['navaleg', 'navale', 42, 30, 7.7, navale, 5200, { r: 320, s: { trasporti: 16 } }],
  ['portog', 'porto', 48, 18, 28.1, porto, 3600, { r: 270, s: { trasporti: 16, cibo: 8 } }],
];
export const piuGrandi = () => { for (const q of PIU_GRANDI) if (!NUOVI.some(n => n[0] === q[0])) NUOVI.push(q); };
export function abbellisci(CAT, DEF) {
  datiSport();
  for (const [id, f] of Object.entries({ ...RIFATTI, ...ARREDO })) if (DEF[id]) { const v = DEF[id].f; DEF[id].f = (F, o) => { F.at(...F._o); f(F, o, v); }; }
  for (const [id, f] of Object.entries(AGGIUNTE)) { const d = DEF[id]; if (!d) continue; const v = d.f; d.f = (F, o) => { v(F, o); const p = F.porta, m = F.muri; F.muri = 0; suLotto(F, d); f(F, o, d); F.at(...F._o); F.muri = m; F.porta = p; }; }
  for (const [id, k] of Object.entries(MISURE)) { const d = DEF[id]; if (!d) continue; const v = d.f; d.f = (F, o) => { const n = F.p.length / 3; v(F, o); F.at(...F._o); scala(F, n, k, F.mondo(d.W / 2, 0, d.D / 2)); }; }
  for (const [id, k] of Object.entries(ANIMALI)) if (DEF[id]) DEF[id].sc = k;
}
