import { sgombra, bottone } from './strisce.js'; import { inCurva, asse, finto } from './curve_posti.js'; import { scelta } from './curve_scelta.js';
// Arredo delle strade: lampioni e alberi su una griglia unica per tutta l'isola.
// Le distanze sono esatte e uguali ovunque; le decide chi gioca. a = [lampioni ogni n caselle, lato, alberi ogni n, lato, specie, semafori]
// lato: 0 due lati, 1 primo lato, 2 secondo lato, 3 alternati · n: 0 nessuno, .5 1 2 3 4 caselle (una casella = 6 bottoncini)
export const PASSI = [0, 4, 3, 2, 1, .5], LATO = ['Due lati', 'Un lato', 'L’altro', 'Alternati'], SPECIE = [['Verdi', 0x57B04A], ['Rosa', 0xF08FC0], ['Misti', 0x8CCB45], ['Arancio', 0xE39A2D]];
export const BASE = { asf: [2, 3, 0, 0, 0, 1], via: [2, 0, 2, 0, 2, 1], cic: [2, 3, 0, 0, 0, 1], tra: [2, 3, 0, 0, 0, 1], ped: [2, 0, 2, 0, 1, 0], ter: [0, 0, 0, 0, 0, 0], fer: [0, 0, 0, 0, 0, 0] };
// cambiando tipo, l'arredo di serie cambia con lei (il viale ha i suoi alberi); quello scelto a mano resta
export const arNuovo = (v, t) => { if (!v.ar) return undefined; const a = [...v.ar], b = BASE[v.t] || BASE.ter, n = BASE[t] || BASE.ter; if (a.slice(0, 5).every((x, i) => x === b[i])) for (let i = 0; i < 5; i++) a[i] = n[i]; else if (t === 'via' && !a[2]) for (const i of [2, 3, 4]) a[i] = n[i]; return a; };
export const arredo = s => s.ar || BASE[s.t] || BASE.ter;
const mcd = (a, b) => { while (b > .01) [a, b] = [b, a % b]; return a; }, mod = (a, n) => ((a % n) + n) % n, zero = v => v < .01 || v > .99;
// gli alberi stanno a metà tra i lampioni: mai uno sull'altro
function sfalsa(l, m) { if (!l) return 0; const g = mcd(Math.max(l, m), Math.min(l, m)); for (const o of [m / 2, l / 2, .5, .25]) { const r = mod(o, g) / g; if (!zero(r)) return o; } return .25; }
// punti lungo un asse che cadono in questa casella (i = indice sulla griglia dell'isola)
function punti(i, n, off) { const L = []; if (!n) return L; for (let k = Math.ceil((i - .5 - off) / n - 1e-6); ; k++) { const p = k * n + off; if (p >= i + .5 - 1e-6) break; L.push([3 + (p - i) * 6, k]); } return L; }
export function posti(s, m, di) { if (s._pz && !di) return inCurva(s, posti(finto(s), asse(s), 1));
  const a = arredo(s), L = [], N = m & 1, E = m & 2, S = m & 4, O = m & 8, or = E || O || !(N || S), ve = N || S, B = .84, metti = (n, lato, off, k, sp) => {
    const asse = (i, j, p, q, oriz) => { for (const [t, c] of punti(i, n, off)) { if (t < .9 && !(oriz ? O : N) || t > 5.1 && !(oriz ? E : S)) continue; const due = [p, q]; for (let u = 0; u < 2; u++) { if (!due[u] || (lato === 1 && u) || (lato === 2 && !u) || (lato === 3 && mod(c, 2) !== u)) continue; const v = u ? 6 - B : B; L.push({ k, x: oriz ? t : v, z: oriz ? v : t, v: sp === 2 ? mod(c, 2) : sp === 3 ? 2 : sp || 0 }); } } void j; };
    if (or) asse(s.a, s.b, !N, !S, 1); if (ve) asse(s.b, s.a, !O, !E, 0); };
  if (a[0]) metti(a[0], a[1], 0, 'l'); if (a[2]) metti(a[2], a[3], sfalsa(a[0], a[2]), 'a', a[4]); return sgombra(s, m, L).filter((p, i) => !L.some((q, j) => j < i && Math.hypot(p.x - q.x, p.z - q.z) < .8));
}
export const firma = L => L.map(p => p.k + Math.round(p.x * 10) + '_' + Math.round(p.z * 10) + (p.k === 'a' ? p.v : '')).join(',');
// tutta la via: dritta, fino a dove finisce
export function via(C, s) { const m = C.maschera(s), [x, z] = (m & 10) || !(m & 5) ? [1, 0] : [0, 1], L = [s]; for (const v of [1, -1]) { let p = s; for (; ;) { const q = C.vicL(p, x * v, z * v); p = q; if (!q || q.ro || L.includes(q) || (q.t === 'fer') !== (s.t === 'fer')) break; L.push(q); } } return L; }
// pannello quando tocchi una strada: si vede subito il risultato
export function pannello({ C, s, el, foglio, bott, fai, cambiato, avviso, snd, DEF, chiudi, costo }) {
  if (s.ro) return schedaRo({ C, s, el, foglio, bott, fai, cambiato, avviso, snd, chiudi }); let dove = 0, tab = 'l'; const prendi = () => dove === 1 ? [s] : dove === 2 ? [...C.str.values()].filter(q => !q.ro && q.t !== 'fer' && q.t !== 'ter') : via(C, s), disegna = () => {
    const a = arredo(s), riga = (n, L, su, f, tipo) => { const d = el('div', 'sc' + (tipo || '')); if (n) d.append(el('span', '', n)); const g = el('div', 'sg'); L.forEach(([v, t, col]) => { const b = el('button', 'cp' + (v === su ? ' on' : '') + (col !== undefined ? ' sp' : ''), t); if (col !== undefined) { const i = el('i'); i.style.background = '#' + col.toString(16).padStart(6, '0'); b.prepend(i); } b.onclick = () => f(v); g.append(b); }); d.append(g); return d; };
    const cambia = (i, v) => { const L = prendi().filter(q => q.t !== 'fer'), pr = L.map(q => [q, q.ar]); for (const q of L) { const n = [...arredo(q)]; n[i] = v; q.ar = n; C.sporcaStr(q.a, q.b); } fai(() => { for (let [q, x] of pr) { q = C.viva(q); q.ar = x; C.sporcaStr(q.a, q.b); } }); snd.clac(0, .6); cambiato(); disegna(); }, P = i => [[0, 'No'], [4, 'Pochi'], [3, 'Alcuni'], [2, 'Normali'], [1, 'Tanti'], [.5, 'Fitti']].filter(([n]) => n !== 3 || a[i] === 3);
    const tipi = ['s_asf', 's_via', 's_cic', 's_ped', 's_ter', ...(C.sbloccato(DEF.s_tra) || s.t === 'tra' ? ['s_tra'] : [])].map(k => [DEF[k].t, DEF[k].n]), inc = [1, 2, 4, 8].filter(b => C.maschera(s) & b).length === 4, fer = s.t === 'fer';
    const T = k => !fer && tab === k; foglio(fer ? 'Binari' : 'Strada', invitaRo({ C, s, bott, fai, cambiato, avviso, snd, chiudi }), scelta({ C, s, el, fai, cambiato, avviso, snd, disegna }), !fer && (() => { const d = el('div', 'tab'); for (const [k, n] of [['l', 'Lampioni'], ['a', 'Alberi'], ['t', 'Tipo']]) { const b = el('button', k === tab ? 'on' : '', n); b.onclick = () => { tab = k; snd.clac(0, .4); disegna(); }; d.append(b); } return d; })(), riga('', [[0, 'Tutta la via'], [1, 'Solo qui'], ...(fer ? [] : [[2, 'Tutta l’isola']])], dove, v => { dove = v; disegna(); }),
      T('t') && riga('', tipi, s.t, t => { const L = prendi(), pr = L.map(q => [q, q.t, q.ar, q.pg]), d = Object.values(DEF).find(x => x.t === t && x.tipo === 'strada'), q = L.filter(x => x.t !== t).length * costo(d); if (q > C.soldi) { snd.no(); return avviso('Servono ' + q + ' monete'); } C.soldi -= q; for (const x of L) { x.ar = arNuovo(x, t); if (x.t !== t) x.pg = C.libero ? C.resaStr(x) : undefined; x.t = t; C.sporcaStr(x.a, x.b); } fai(() => { C.soldi += q; for (let [x, v, w, g] of pr) { x = C.viva(x); x.pg = g; x.t = v; x.ar = w; C.sporcaStr(x.a, x.b); } }); snd.clac(0, .7); cambiato(); disegna(); }),
      T('l') && riga('', P(0), a[0], v => cambia(0, v)), T('l') && a[0] > 0 && riga('', LATO.map((t, i) => [i, t]), a[1], v => cambia(1, v)),
      T('a') && riga('', P(2), a[2], v => cambia(2, v)), T('a') && a[2] > 0 && riga('', LATO.map((t, i) => [i, t]), a[3], v => cambia(3, v)), T('a') && a[2] > 0 && riga('', SPECIE.map(([t, c], i) => [i, t, c]), a[4], v => cambia(4, v)),
      inc && T('t') && riga('Semafori', [[1, 'Sì'], [0, 'No']], a[5] ?? 1, v => cambia(5, v)),
      C.gio?.strada(s), bottone({ C, s, bott, fai, cambiato, snd, disegna }), (fer || tab === 't') && bott(dove === 1 ? 'Togli questa casella' : 'Togli la via', () => { const L = dove === 2 ? via(C, s) : prendi(), pr = L.map(q => [q.a, q.b, q.t, q]); let r = 0; for (const q of L) { r += C.resaStr(q); C.mettiStr(q.a, q.b, null, 0, 0, q.l); } C.soldi += r; fai(() => { C.soldi -= r; for (const [x, z, t, q] of pr) { C.str.set(C.kS(q), q); C.sporcaStr(x, z); } }); snd.clac(); chiudi(); cambiato(); avviso('Tolta'); }, 'gr')); };
  disegna();
}
// l'incrocio ha il semaforo acceso? La stessa regola per il disegno, le auto e chi cammina
export const semaforo = (C, s) => s.t !== 'ped' && s.t !== 'ter' && s.t !== 'fer' && !!(arredo(s)[5] ?? 1) && C.maschera(s) === 15;
import { scheda as schedaRo, invita as invitaRo } from './rotonde.js';
