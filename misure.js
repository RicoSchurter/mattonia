// Misure giuste (Rico, 02.01.2027: "tutte le cose in scala in base alla loro dimensione"). Stesso sistema di grandi.js: nuovo nome, `era` dice chi sostituisce
import { SB, LISTINO } from './sblocchi.js';
import * as L from './misure_lavoro.js'; import * as S from './misure_svago.js'; import * as V from './misure_verde.js'; import * as A from './misure_altri.js'; import { STZ } from './misure_base.js';
export const STANZE4 = STZ;
// stesso prezzo e stessa rendita di prima: diventano grandi, non più care
const di = (era, W, D, px, f, o = {}) => { const [c, r] = LISTINO[era] || []; return [era + 'g', era, W, D, px, f, c ?? SB[era]?.[1] ?? o.c, { ...(r ? { r } : {}), ...o }]; };
export const NUOVI4 = [
  di('fabbrica', 36, 24, 16.6, L.fabbrica), di('magazzino', 30, 24, 20.3, L.magazzino), di('container', 36, 24, 4.8, L.container), di('rampa', 36, 30, 5.5, L.rampa), di('diga', 42, 24, 5.9, L.diga), di('solargrande', 36, 24, 5.9, L.solare),
  di('stazione', 36, 18, 18, S.stazione), di('castello', 36, 30, 18, S.castello), di('circo', 24, 24, 12, S.circo), di('cinema', 18, 18, 8.8, S.cinema), di('teatro', 18, 18, 9, S.teatro),
  di('parco', 24, 18, 12, V.parco, { c: 130, s: { natura: 24, svago: 10 } }), di('maneggio', 30, 18, 17.3, V.maneggio), di('vigneto', 30, 24, 15, V.vigneto, { s: { natura: 12, cibo: 8 } }), di('frutteto', 30, 24, 15, V.frutteto, { s: { cibo: 14, natura: 12 } }),
  di('robot', 30, 24, 14.4, A.robot), di('fabgioc', 30, 24, 9, A.giocattoli), di('cioccolato', 30, 24, 9, A.cioccolato), di('segheria', 30, 18, 4.4, A.segheria), di('miniera', 30, 24, 3.6, A.miniera), di('fattoria', 30, 24, 8.5, A.fattoria, { c: 150 }), di('serra', 24, 18, 9.2, A.serra), di('ruota', 24, 18, 12, A.ruota), di('campeggio', 30, 24, 9, A.campeggio),
];
