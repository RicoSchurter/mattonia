// Quartiere qui e Abbellisci: il disegno lo propone il gioco, decidi tu. Anteprima, prezzo, un tocco, un solo Annulla.
import * as T from 'three';
import { Forma, malla, unisci } from './motore.js';
import { CASA, LOT, H, suoloDi, acquaA, haLotto } from './mondo.js';
import { DEF } from './dati.js'; import { stringi, allarga } from './modelli.js';
const { max, min, abs, hypot, round, floor: giu } = Math, K2 = (x, z) => (x + 50000) * 100000 + z + 50000, DIR = [[0, 1], [1, 0], [0, -1], [-1, 0]];
const dadi = s => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
// giardini di 12 × 12 bottoncini, simmetrici, con il davanti verso il basso: [cosa, x, z, giri]
const GIARDINI = [
  A => [['fonpic', 4, 4, 0], ['pancapie', 4, 2, 0], ['pancapie', 2, 4, 1], ['pancapie', 9, 4, 3], [A, 0, 0, 0], [A, 10, 0, 0], [A, 0, 10, 0], [A, 10, 10, 0], ['aiu42', 3, 10, 0], ['aiufile', 7, 10, 0], ['lampbas', 2, 2, 0], ['lampbas', 9, 2, 0]],
  A => [['g_altalena', 3, 1, 0], ['g_sabbia', 1, 5, 0], ['g_molla', 7, 5, 0], ['g_molla', 9, 5, 0], ['panca', 7, 8, 0], [A, 0, 0, 0], [A, 10, 0, 0], ['siepe4', 0, 11, 0], ['siepe4', 8, 11, 0], ['fiorq', 4, 10, 0], ['fiorq', 6, 10, 0]],
  A => [['laghetto', 3, 3, 0], [A, 0, 0, 0], [A, 10, 0, 0], [A, 0, 10, 0], [A, 10, 10, 0], ['panca', 4, 1, 0], ['panca', 1, 4, 1], ['panca', 10, 4, 3], ['aiu42', 2, 10, 0], ['aiu42', 6, 10, 0]],
  A => [['aiutonda', 4, 4, 0], [A, 4, 0, 0], [A, 6, 0, 0], [A, 0, 4, 0], [A, 0, 6, 0], [A, 10, 4, 0], [A, 10, 6, 0], ['pancapie', 4, 9, 2], ['fiorc', 1, 1, 0], ['fiorc', 9, 1, 0], ['fiorc', 1, 9, 0], ['fiorc', 9, 9, 0]],
], PICCOLI = [A => [['aiutonda', 2, 2, 0], [A, 0, 0, 0], [A, 6, 0, 0], [A, 0, 6, 0], [A, 6, 6, 0], ['pancapie', 2, 0, 0], ['aiu42', 2, 6, 0]], A => [[A, 3, 3, 0], ['panca', 1, 1, 0], ['panca', 4, 1, 0], ['fiorq', 0, 3, 0], ['fiorq', 6, 3, 0], ['aiu42', 2, 6, 0], ['cespuglio', 0, 6, 0], ['cespuglio', 6, 6, 0]]];
const PAROLE = [[/^(albero|ciliegio|acero|pino|palma|cipresso)$/, 'alberi'], [/^panc/, 'panchine'], [/^(aiu|fior|bordo)/, 'fiori'], [/^(fonpic|laghetto)/, 'acqua'], [/^g_/, 'giochi'], [/^(siepe|cespuglio)/, 'siepi'], [/^lamp/, 'luci']];
const MISURE = [[4, 5], [6, 5], [5, 10], [9, 10]];

export class Quartiere {
  constructor(M) {
    const k = this.k = M.k, MO = this.MO = M.p.MO, PR = k.PR; this.M = M; this.seme = giu(Math.random() * 1e6) + 7; this.b = null; const tira = PR.tira, prova = MO.prova.bind(MO), tiraM = MO.tira.bind(MO), schede = MO.schede.bind(MO);
    PR.tira = (x, z, i) => this.b ? this.tocco(x, z, i) : tira(x, z, i); MO.prova = () => { prova(); const q = MO.q; if (this.on && q?.ui) { if (q.c?.ok) q.ui.a.textContent = this.dice(q.m); else if (this.pieno) q.ui.a.textContent = 'Qui attorno è pieno. Tocca un prato libero'; } };
    MO.tira = (x, z, i) => { const q = MO.q; if (this.on && i) { this.nuovo = !(x > q.x - 2 && x < q.x + q.m.w + 2 && z > q.z0 - 2 && z < q.z0 + q.m.d + 2); if (this.nuovo) return this.cerca(x, z); } if (this.on && this.nuovo) return; tiraM(x, z, i); };
    MO.schede = (r, g) => { schede(r, g); if (MO.gr === 2) this.carta(r, 'Quartiere qui', 'q', 0); };
  }
  via() { this.on = 0; if (this.b) { this.butta(); this.b = null; } }
  // ---- le due schede nel menu Costruisci ----
  carte(r, cat) { if (cat === 'case') this.carta(r, 'Quartiere qui', 'q', 1); else if (cat === 'natura' || cat === 'arredo') this.carta(r, 'Abbellisci un punto', 'b', 1); }
  carta(r, n, c, pos) { const { el } = this.k, b = el('button', 'sch'), i = new Image(), p = el('i', '', 'Già pronto'); i.alt = ''; b.append(i, el('b', '', n), p); b.onclick = () => c === 'q' ? this.apri() : this.abbellisci(); r.insertBefore(b, r.children[pos] || null); const f = this.fo ||= {}; if (f[c]) i.src = f[c]; else setTimeout(() => { if (!i.isConnected) return; try { i.src = f[c] = this.MO.foto(c === 'q' ? stringi(this.disegna(1, 5)) : this.prova12()); } catch (e) { console.warn('foto', e); } }, 260); }
  prova12() { return stringi({ n: '', w: 12, d: 12, st: [], og: GIARDINI[0]('ciliegio').map(q => this.og(q, 0, 0)) }); }
  og([t, x, z, r], X, Z, v = 0) { const d = DEF[t]; return [t, X + x, Z + z, r, d.dc ?? 0, v, d.tipo === 'folla' ? 1 : 0, 0]; }

  // ---- il disegno: vie dritte, case che si guardano, un negozio, un giardino ----
  disegna(mi, seme) {
    const G = this.k.G, R = dadi(seme * 97 + mi), [a, b] = MISURE[mi], og = [], pi = [], st = [], ha = i => DEF[i] && G.sbloccato(DEF[i]), alb = ['albero', 'ciliegio', 'acero'][giu(R() * 3)], ar = [2, 3, 2, 0, { albero: 0, ciliegio: 1, acero: 3 }[alb], 1], via = (x0, z0, x1, z1) => { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) if (!st.some(s => s[0] === x && s[1] === z)) st.push([x, z, 'asf', ar, 0, 0, 0, 0]); }, L = [];
    if (b === 5) { via(0, 2, a - 1, 2); for (let x = 0; x < a; x += 2) L.push([x, 0, 0], [x, 3, 2]); } else { const c = a === 5 ? 2 : 4; via(0, 2, a - 1, 2); via(0, 7, a - 1, 7); via(c, 2, c, 7); for (const x of a === 5 ? [0, 3] : [0, 2, 5, 7]) L.push([x, 0, 0], [x, 3, 2], [x, 5, 0], [x, 8, 2]); via(c, 0, c, 1); via(c, 8, c, 9); }
    // il verde sta al centro, il negozio all'angolo più vicino alla via
    const verdi = mi === 0 ? [3] : mi === 1 ? [3] : mi === 2 ? [5, 6] : [9, 10], neg = mi === 0 ? [] : mi === 1 ? [4] : mi === 2 ? [0] : [1, 14], NE = ['forno', 'bar', 'pizzeria', 'gelateria', 'fiori', 'libri'].filter(ha).sort((p, q) => G.conta(p) - G.conta(q) || DEF[p].c - DEF[q].c); let v = giu(R() * 6), g = giu(R() * 4);
    L.forEach(([x, z, r], i) => { const X = x * 6, Z = z * 6, gira = ([t, p, q, e]) => { const d = DEF[t], [w, h] = e % 2 ? [d.D, d.W] : [d.W, d.D]; return r ? [t, 12 - p - w, 12 - q - h, (e + 2) % 4] : [t, p, q, e]; }; if (verdi.includes(i)) { for (const q of GIARDINI[g++ % 4](alb)) pi.push(this.og(gira(q), X, Z, giu(R() * 3))); return; } const t = neg.includes(i) && NE.length ? NE[neg.indexOf(i) % NE.length] : i % 5 === 2 && ha('casa3') ? 'casa3' : 'casa'; og.push([t, X, Z, r, 0, v++ % 6, 0, DEF[t].p ? 1 : 0]); });
    return { n: 'Quartiere', w: a * 6, d: b * 6, og: [...og, ...pi], st };
  }
  dice(m) { let c = 0, n = 0; for (const o of m.og) { const d = DEF[o[0]]; if (d.cat === 'case') c++; else if (d.cat === 'negozi') n++; } return `${c} case${n ? n === 1 ? ', un negozio' : `, ${n} negozi` : ''}, giardino e vie`; }
  apri() { const { k } = this, PR = k.PR; PR.apriModo('modello', { id: '_modello', n: 'Quartiere', tipo: 'zona', cat: 'case', c: 0, k: 1 }); k.G.terra.griglia.value = 1; this.on = 1; this.mi = null; this.pieno = 0; this.cerca(k.C.x, k.C.z, 1); }
  // dalla misura più grande alla più piccola: la prima che ci sta e che si può pagare
  cerca(cx, cz, largo) {
    const { k, MO } = this, { G } = k; this.gri = null; if (G.strA && !(H(giu(cx), giu(cz)) > 0)) { const t = k.FA.terra(); if (t) [cx, cz] = t; } let m0 = this.mi ?? MISURE.length - 1, scelto = null, ult = null; MO.butta();
    for (let i = m0; i >= 0; i--) { const z = stringi(this.disegna(i, this.seme)), m = allarga(z), q = MO.q = { z, m, mio: false, r: 0, x: 0, z0: 0, pa: CASA }; this.posto(q, cx, cz); const c = MO.controlla(q.m, q.x, q.z0), vic = hypot(q.x + q.m.w / 2 - cx, q.z0 + q.m.d / 2 - cz) < (largo ? i ? 75 : 120 : 20 + max(q.m.w, q.m.d) / 2); ult = { q, i }; if (c.posto && vic && (c.ok && (this.mi !== null || G.libero || c.P.t < G.soldi * .7) || i === 0)) { scelto = ult; break; } }
    const s = scelto || ult; this.pieno = !scelto; MO.q = s.q; this.ora = s.i; if (!scelto) { s.q.x = round((cx - s.q.m.w / 2) / CASA) * CASA; s.q.z0 = round((cz - s.q.m.d / 2) / CASA) * CASA; } MO.fantasma(); this.pannello(); MO.prova(); k.snd.clac(0, .5); const q = s.q, C1 = max(60, max(q.m.w, q.m.d) * 2); this.M.vola(q.x + q.m.w / 2, q.z0 + q.m.d / 2, C1 * max(1, innerHeight / innerWidth * 1.05), .7, 1);
  }
  // quali caselle sono libere qui attorno: un conto solo per tutte le misure
  griglia(cx, cz) { const G = this.k.G, N = 41, a0 = round(cx / CASA) - 20, b0 = round(cz / CASA) - 20, S = new Int32Array((N + 1) * (N + 1)); for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { const X = (a0 + a) * CASA, Z = (b0 + b) * CASA; let no = G.strA(X + 3, Z + 3) ? 1 : 0; for (let i = 0; i < 6 && !no; i += 1) { const x = X + i, z = Z + (i * 3 + 1) % 6, o = G.chi.get(K2(x, z)); if (H(x, z) < 1 || acquaA(x, z) !== undefined || !haLotto(giu(x / LOT), giu(z / LOT)) || o && !(DEF[o.t].cat === 'natura' && DEF[o.t].tipo === 'folla')) no = 1; } S[(a + 1) * (N + 1) + b + 1] = no + S[a * (N + 1) + b + 1] + S[(a + 1) * (N + 1) + b] - S[a * (N + 1) + b]; } return { N, a0, b0, S }; }
  // il rettangolo libero più vicino, meglio se una sua via continua una strada che c'è già
  posto(q, cx, cz) {
    const { k, MO } = this, { C, G } = k, g = this.gri ||= this.griglia(cx, cz), W = g.N + 1, M = [q.m], L = [], vi = ((round(C.ry / (Math.PI / 2)) % 4) + 4) % 4; for (let i = 0; i < 3; i++) { const n = { ...q, m: M[i], r: 0, x: 0, z0: 0, g: null }; this.gira(n); M.push(n.m); } MO.q = q;
    M.forEach((m, r) => { const w = m.w / CASA, d = m.d / CASA; for (let a = 0; a + w <= g.N; a++) for (let b = 0; b + d <= g.N; b++) { if (g.S[(a + w) * W + b + d] - g.S[a * W + b + d] - g.S[(a + w) * W + b] + g.S[a * W + b]) continue; const A = g.a0 + a, E = g.b0 + b, di = hypot((A + w / 2) * CASA - cx, (E + d / 2) * CASA - cz) / CASA; L.push([-di * .5 + (r === vi ? .6 : r === (vi + 2) % 4 ? .3 : 0), A, E, r]); } }); L.sort((a, b) => b[0] - a[0]);
    const T_ = L.slice(0, 240).map(l => { let at = 0; for (const s of M[l[3]].st) for (const [i, j] of DIR) { const t = G.str.get((s[0] + l[1] + i) + ',' + (s[1] + l[2] + j)); if (t && t.t !== 'fer') at = 1; } return [l[0] + at * 5, ...l.slice(1)]; }).sort((a, b) => b[0] - a[0]); for (const [, A, E, r] of T_.slice(0, 30)) if (MO.controlla(M[r], A * CASA, E * CASA, 1).ok) { q.m = M[r]; q.r = r; q.x = A * CASA; q.z0 = E * CASA; return; } q.m = M[vi]; q.r = vi; q.x = round((cx - q.m.w / 2) / CASA) * CASA; q.z0 = round((cz - q.m.d / 2) / CASA) * CASA;
  }
  pannello() {
    const { k, MO } = this, PR = k.PR, q = MO.q, pa = PR.pan; pa.innerHTML = ''; const [h, , pr] = PR.testa('Quartiere', ''), a = k.el('p', 'pa'), r1 = k.el('div', 'pr'), ok = PR.bot('Mettilo qui', () => MO.metti(), 've'), r = k.el('div', 'pf'), mis = e => { const cx = q.x + q.m.w / 2, cz = q.z0 + q.m.d / 2; this.mi = max(0, min(MISURE.length - 1, this.ora + e)); this.cerca(cx, cz, 1); }, me = PR.bot('Più piccolo', () => mis(-1)), pi = PR.bot('Più grande', () => mis(1)); me.disabled = this.ora === 0; pi.disabled = this.ora === MISURE.length - 1; r1.append(me, pi);
    r.append(PR.bot('Gira', () => MO.giraLo()), PR.bot('Altra idea', () => { this.seme++; const z = stringi(this.disegna(this.ora, this.seme)), r0 = q.r; MO.butta(); const n = MO.q = { ...q, z, m: allarga(z), r: 0, g: null }; for (let i = 0; i < r0; i++) this.gira(n); n.x = q.x; n.z0 = q.z0; MO.fantasma(); this.pannello(); MO.prova(); k.snd.clac(0, .5); }), PR.bot('Fine', () => k.apriCostruisci('case'))); pa.append(h, a, r1, ok, r); q.ui = { a, pr, ok, an: {} };
  }
  // un quarto di giro senza ridisegnare: lo stesso di "Gira"
  gira(n) { const MO = this.MO, q = MO.q, f = MO.fantasma, p = MO.prova, s = this.k.snd.clac; MO.q = n; MO.fantasma = MO.prova = () => 0; this.k.snd.clac = () => 0; try { MO.giraLo(); } finally { delete MO.fantasma; MO.prova = p; this.k.snd.clac = s; if (MO.fantasma !== f) MO.fantasma = f; MO.q = MO.q || q; } }

  // ---- abbellire un punto: cose giuste per quel posto, allineate ----
  abbellisci() {
    const { k } = this, PR = k.PR, C = k.C; PR.apriModo('bello', { id: '_bello', n: 'Abbellisci', tipo: 'zona', cat: 'natura', c: 0, k: 1 }); k.G.terra.griglia.value = .35; const pa = PR.pan; pa.innerHTML = ''; const [h, , pr] = PR.testa('Abbellisci', ''), a = k.el('p', 'pa'), ok = PR.bot('Mettile', () => this.metti(), 've'), r = k.el('div', 'pf'), an = PR.bot('Togli ultimo', () => { k.annulla(); if (this.b) { this.b.P = []; this.mostra(); } }); r.append(PR.bot('Altra idea', () => { const b = this.b; b.s++; if (b.c) this.piano(...b.c); k.snd.clac(0, .5); }), an, PR.bot('Fine', () => k.chiudiCos())); pa.append(h, a, ok, r); this.b = { s: this.seme % 90, ui: { pr, a, ok, an }, P: [], c: null }; let c, n = -1; for (const p of this.punti()) { this.b.s = this.seme % 90; this.piano(...p); if (this.b.P.length > n) { n = this.b.P.length; c = p; } if (n > 4) break; } this.piano(...c); k.vola(c[0], c[1], min(C.d, 85) / max(1, .7 * innerHeight / innerWidth), undefined, .6);
  }
  // il punto libero più vicino a dove guardi
  punti() { const { k } = this, { C, G } = k, t = k.FA.terra() || [C.x, C.z], X = round(t[0]), Z = round(t[1]), L = []; for (let a = -30; a <= 30; a += 3) for (let b = -30; b <= 30; b += 3) { const h = H(X + a, Z + b); let n = 0; for (let i = -5; i < 6; i += 2) for (let j = -5; j < 6; j += 2) { const x = X + a + i, z = Z + b + j; if (h > 0 && H(x, z) === h && !G.chi.get(K2(x, z)) && !G.strA(x, z)) n++; } L.push([n - hypot(a, b) * .35, X + a, Z + b]); } return L.sort((p, q) => q[0] - p[0]).filter((_, i) => i % 3 === 0).slice(0, 7).map(q => [q[1], q[2]]); }
  tocco(x, z, i) { const b = this.b; if (!i && b.c && hypot(x - b.c[0], z - b.c[1]) < 3) return; if (i) b.s++; this.piano(round(x), round(z)); this.k.snd.clac(0, .35); }
  piano(cx, cz) {
    const { k, b } = this, { G } = k, FA = k.FA, R = dadi((abs(giu(cx)) * 31 + abs(giu(cz)) * 17 + 3) * 7 + b.s * 977), P = [], U = new Set(), po = k.PR.porte(), SP = { albero: 0, ciliegio: 0, acero: 0, pino: 0, cipresso: 0, palma: suoloDi(cx, cz) === 'sabbia' ? 9 : 0 }; for (const o of G.ogg) if (o.t in SP && abs(o.x - cx) < 20 && abs(o.z - cz) < 20) SP[o.t]++; const S = Object.entries(SP).sort((p, q) => q[1] - p[1]), alb = S[0][1] ? S[b.s % 3 === 2 && S[1][1] ? 1 : 0][0] : ['albero', 'ciliegio', 'acero'][b.s % 3];
    const ok = (t, x, z, r) => { const d = DEF[t], [w, p] = G.dims(d, r); if (!d || !FA.liberoP(d, x, z, r)) return 0; for (let i = x; i < x + w; i++) for (let j = z; j < z + p; j++) { const q = K2(i, j); if (U.has(q) || G.pLis?.has(q)) return 0; } for (const [i, j] of po) if (i > x - 2 && i < x + w + 2 && j > z - 2 && j < z + p + 2) return 0; return 1; }, add = (t, x, z, r = 0, v = giu(R() * 3)) => { if (!DEF[t] || !G.sbloccato(DEF[t]) || !ok(t, x, z, r)) return 0; const [w, p] = G.dims(DEF[t], r); for (let i = x; i < x + w; i++) for (let j = z; j < z + p; j++) U.add(K2(i, j)); P.push({ d: DEF[t], x, z, r, v }); return 1; };
    // un giardino intero se c'è posto, girato verso la strada più vicina
    let fr = 0, mm = 1e9; for (let r = 0; r < 4; r++) for (let i = 4; i < 20; i += 2) { const t = G.strA(cx + DIR[r][0] * i, cz + DIR[r][1] * i); if (t && t.t !== 'fer' && i < mm) { mm = i; fr = r; } } const prova = (A, n) => { for (const [e, f] of [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2], [2, 2], [-2, -2], [4, 0], [-4, 0], [0, 4], [0, -4]]) { const X = round(cx - n / 2) + e, Z = round(cz - n / 2) + f, L = A(alb).map(([t, x, z, r]) => { let [w, p] = G.dims(DEF[t], r); for (let q = 0; q < fr; q++) { [x, z] = [z, n - x - w]; [w, p] = [p, w]; r = (r + 1) % 4; } return [t, X + x, Z + z, r]; }); if (L.every(q => ok(...q))) { L.forEach(q => add(...q)); return 1; } } return 0; };
    if (!prova(GIARDINI[b.s % 4], 12) && !prova(PICCOLI[b.s % 2], 8)) {
      // lungo la strada: una cosa per casella, sempre al centro, con un ritmo che si ripete
      const V = []; for (let a = giu((cx - 10) / 6); a <= giu((cx + 10) / 6); a++) for (let c = giu((cz - 10) / 6); c <= giu((cz + 10) / 6); c++) { const s = G.str.get(a + ',' + c); if (s && s.t !== 'fer' && hypot(a * 6 + 3 - cx, c * 6 + 3 - cz) < 13) V.push(s); } const RI = [[alb, 'panca', 'aiu42'], ['aiu42', alb, 'fiorq'], ['panca', 'fiorc', alb]][b.s % 3];
      for (const s of V) DIR.forEach(([i, j], r) => { if (G.strA(s.a * 6 + 3 + i * 6, s.b * 6 + 3 + j * 6)) return; const t = RI[(((i ? s.b : s.a) % 3) + 3) % 3], d = DEF[t], rr = (r + 2) % 4, e = d.W === d.D ? 0 : rr, [w, p] = G.dims(d, e), x = i > 0 ? s.a * 6 + 6 : i < 0 ? s.a * 6 - w : s.a * 6 + 3 - giu(w / 2), z = j > 0 ? s.b * 6 + 6 : j < 0 ? s.b * 6 - p : s.b * 6 + 3 - giu(p / 2); add(t, x, z, e); });
      // dove resta posto: pochi alberi e fiori, su una griglia larga
      for (let a = -8; a <= 8; a += 4) for (let c = -8; c <= 8; c += 4) { const x = round((cx + a) / 4) * 4, z = round((cz + c) / 4) * 4; if (hypot(x - cx, z - cz) < 9 && P.length < 16) add((a + c + 16) / 4 % 2 ? 'aiufile' : alb, x, z); }
    }
    b.c = [cx, cz]; b.P = P; this.mostra();
  }
  butta() { const m = this.b?.m; if (m) { this.k.sc.remove(m); m.geometry.dispose(); m.material.dispose(); m.customDepthMaterial?.dispose(); this.b.m = null; } }
  mostra() {
    const { k, b } = this, { G } = k, PR = k.PR; this.butta(); PR.pulisci(); let q = PR.prezzo(b.P.map(p => p.d.id)); while (b.P.length && q.t > G.soldi) { b.P.pop(); q = PR.prezzo(b.P.map(p => p.d.id)); } b.q = q; const U = b.ui, n = b.P.length; U.pr.textContent = n ? q.t ? k.mon(q.t) : 'gratis' : ''; U.ok.classList.toggle('no', !n); U.ok.textContent = n ? `Mettile: ${n}` : 'Mettile'; U.an.hidden = !(k.FO?.qui > 0); const W = [...new Set(b.P.map(p => PAROLE.find(x => x[0].test(p.d.id))?.[1]).filter(Boolean))]; U.a.textContent = n ? (W.length > 1 ? W.slice(0, -1).join(', ') + ' e ' + W[W.length - 1] : W[0] || 'Dettagli').replace(/^./, c => c.toUpperCase()) : 'Tocca un punto libero'; if (!n) return;
    const F = new Forma(), L = []; for (const p of b.P) { const y = G.puo(p.d.id, p.x, p.z, p.r).y; p.y = y; if (p.d.tipo === 'folla') F.pezzo(G.Z[p.d.z], p.x + p.d.W / 2, y, p.z + p.d.D / 2, p.d.col[p.v % p.d.col.length], p.d.sc, p.v * 1.7); else L.push({ d: G.modello(p.d.id, p.r, p.d.dc ?? 0, p.v, 0), x: p.x, y: y + .01, z: p.z }); } if (F.p.length) L.push({ d: F.dati(), x: 0, y: 0, z: 0 }); const m = b.m = malla(unisci(L), { value: 1e6 }); m.material.transparent = true; m.material.opacity = .9; m.frustumCulled = false; k.sc.add(m); PR.piani(b.P.map(p => { const [w, d] = G.dims(p.d, p.r); return { x: p.x - .1, z: p.z - .1, w: w + .2, p: d + .2, y: p.y + .06, c: 0x4CE07A }; }));
  }
  metti() {
    const { k, b } = this, { G } = k, PR = k.PR; if (!b.P.length) { k.snd.no(); return k.avviso('Prima tocca un punto libero'); } const { t, usa, pz } = b.q; if (t > G.soldi) { k.snd.no(); return k.avviso(k.manca(t - G.soldi)); } G.soldi -= t; PR.inv(usa, -1); const N = b.P.map((p, i) => { const o = G.metti(p.d.id, p.x, p.z, p.r, p.d.dc ?? 0, { v: p.v, ex: p.d.tipo === 'folla' ? 1 : 0 }); o.nuovo = 1; o.pg = pz[i]; G.sporca(o); return o; }); k.fai(() => { PR.leva(new Set(N)); G.soldi += t; PR.inv(usa, 1); });
    k.cambiato(); N.forEach((o, i) => { k.snd.clac(i * .05, .8); k.V.fx.polvere(o.x + 1, o.y + .2, o.z + 1, 1.5); }); navigator.vibrate?.(14); b.P = []; this.mostra(); b.ui.a.textContent = 'Fatto. Tocca un altro punto';
  }
}
