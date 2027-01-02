// Chi vive attorno alle cose rifatte in grande: posti a sedere e di lavoro, e i treni che si fermano in stazione
import { DEF } from './dati.js'; import { PANCHE, PANCHE_R } from './misure_verde.js'; import { MARCIA } from './misure_svago.js';
const { PI, sin, cos, abs, min, max, hypot, sqrt } = Math, eStaz = o => o.t === 'stazioneg' || o.t === 'stazione';
// posti: po(k, b, x, z, {...}) è quello di vita.luoghi(), b porta dal lotto al mondo
export function postiGrandi(o, b, po, lega) {
  if (o.t === 'parcog') {
    const e = [12, 16.6], g = [12, 12.7], n = 'su una panchina al parco', gira = z => z < 9 ? [e, g, [8.9, 10.2], [8.7, 7.8], [10.4, 5.4]] : [e];
    for (const [x, y, z] of PANCHE) { const v = z > 12 ? [e, g, [8.6, 10], [7.2, 12.3]] : x < 12 ? [e, g, [8.9, 10.2]] : [e, g, [15.1, 10.2]]; lega(...[.55, 1.65].map(a => po('parco', b, x + a, z + .34, { sed: y + .52, ry: 0, panca: 1, via: [...v, [x + a, z + 1.15]], nome: n }))); }
    for (const [x, y, z] of PANCHE_R) lega(...[.55, 1.65].map(a => po('parco', b, x + .34, z + a, { sed: y + .52, ry: PI / 2, panca: 1, via: [...gira(z), [x + 1.2, z + a]], nome: n })));
    for (const a of [-.55, .55]) po('parco', b, 12 + sin(a) * 3.15, 9 + cos(a) * 3.15, { via: [e], g: [12, 9], nome: 'vicino alla fontana, al parco' });
    for (const x of [14.6, 15.7]) po('parco', b, x, 11, { via: [e, g], g: [18.6, 13.9], nome: 'a guardare le papere, al parco' });
    for (let i = 0; i < 4; i++) po('gioco', b, 12 + (i - 1.5) * .9, 12.6, { via: [e], gio: 'prendi', nome: 'a giocare al parco' });
  } else if (o.t === 'stazioneg') {
    const v = [[18, 17.7], [30.45, 17.7], [30.45, 6.3], [30.45, 5.3], [30.45, 4.05]], su = l => { l.alt = 1; l.y = o.y + .36; l.via.slice(0, 3).forEach(q => q[2] = o.y + .17); return l; }; for (const x of MARCIA) lega(...[.55, 1.65].map(a => su(po('parco', b, x + a, 4.86, { sed: .94, ry: PI, panca: 1, via: [...v, [x + a, 4.05]], nome: 'ad aspettare il treno' }))));
    for (const x of [10.6, 23.2]) lega(...[.55, 1.65].map(a => po('parco', b, x + a, 16.84, { sed: .8, ry: 0, panca: 1, via: [[x + a, 17.75]], nome: 'su una panchina davanti alla stazione' })));
  } else if (o.t === 'ruotag') { for (const x of [1.6, 4.3, 17.6, 20.3]) lega(...[.55, 1.65].map(a => po('parco', b, x + a, 16.94, { sed: .8, ry: 0, panca: 1, via: [[x + a, 17.75]], nome: 'su una panchina alla ruota' }))); }
  else if (o.t === 'fattoriag') for (let i = 0; i < 4; i++) po('campo', b, 8.55, 13.1 + i * 1.3, { da: [8.5, 24.5], via: [[8.5, 19]], ry: PI / 2, gio: 'annaffia', nome: 'nell’orto della fattoria' });
  else if (o.t === 'vignetog') for (const x of [6.2, 8.7, 21.3, 26.3]) po('campo', b, x, 12.75, { da: [13.2, 24.5], via: [[13.2, 23], [13.2, 12.1]], ry: 0, gio: 'annaffia', nome: 'nel vigneto' });
  else if (o.t === 'fruttetog') for (const x of [5.4, 12.3, 17.7, 21.1]) po('campo', b, x, 13.4, { da: [13.35, 24.5], via: [[13.35, 23], [13.35, 12.1]], ry: 0, gio: 'annaffia', nome: 'nel frutteto' });
}
// ---- treni ---- binari che corrono lungo un lato della stazione: [o, asse, riga, centro, metà]
function banchine(C) {
  if (C._bnV === C.ver) return C._bn; C._bnV = C.ver; const L = C._bn = []; for (const o of C.vivi) { if (!eStaz(o) || o.volo) continue; const [w, d] = C.dims(DEF[o.t], o.r); for (const [ax, riga, a0, l] of [[0, o.z - 3, o.x, w], [0, o.z + d + 3, o.x, w], [1, o.x - 3, o.z, d], [1, o.x + w + 3, o.z, d]]) { let n = 0; for (let i = 3; i < l; i += 6) { const s = ax ? C.strA(riga, a0 + i) : C.strA(a0 + i, riga); if (s?.t === 'fer' && abs(s.y - o.y) < 1.5) n++; } if (n >= max(2, l / 6 - 1)) L.push({ o, ax, riga, c: a0 + l / 2, m: l / 2 }); } } return L;
}
// quanto va veloce il treno adesso: rallenta, si ferma con il convoglio in mezzo alla banchina, riparte piano
export function passoTreno(V, t, dt) {
  const B = banchine(V.C), VM = 6.2; if (!B.length || t.x === undefined) { t.fs = null; return VM; } if (t.fo > 0) { t.fo -= dt; t.ve = 0; return 0; }
  const D = [[0, -1], [1, 0], [0, 1], [-1, 0]][t.do], ax = D[0] ? 0 : 1, v = D[0] + D[1], p = ax ? t.pz : t.px, q = ax ? t.px : t.pz; let vt = VM, ok = 0;
  for (const b of B) { if (b.ax !== ax || abs(b.riga - q) > 1.2 || t.di !== t.do) continue; const f = b.c + v * min(b.m - 2.5, (t.n - 1) * 1.975), d = (f - p) * v, id = b.o.id + '|' + b.riga; if (d < -1.2 || d > 16) { if (t.fu === id && abs(d) < b.m * 2 + 6) ok = 1; continue; } if (t.fu === id) { ok = 1; continue; } if (d < .1) { t.fu = id; t.fs = b.o; t.fo = 6.5; t.ve = 0; return 0; } vt = min(vt, sqrt(5 * d) + .12); ok = 1; }
  if (!ok) t.fu = null; t.fs = null; t.ve = min(vt, (t.ve ?? VM) + 2.2 * dt); return t.ve;
}
// un treno è qui? se i binari toccano la stazione si aspetta che sia fermo
export const treno = (V, o) => { const B = banchine(V.C).some(b => b.o === o); if (B) return V.tr.some(t => t.fs === o && t.fo > 0); const [w, d] = V.C.dims(DEF[o.t], o.r); return V.tr.some(q => hypot(q.x - o.x - w / 2, q.z - o.z - d / 2) < 22); };
void cos;
