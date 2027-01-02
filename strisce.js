// Strisce pedonali: il segno sulla strada, chi passa, le auto che si fermano, l'attrezzo per metterle e il consiglio davanti alla scuola.
// Si salvano nell'arredo della casella (settimo numero): le isole vecchie restano buone, copie e cambi di strada le tengono.
import * as T from 'three';
import { arredo } from './strade.js'; import { Forma, malla, GLIFI } from './motore.js'; import { quota } from './salite.js';
const { min, max, abs, hypot, sin, cos, floor, PI } = Math, W = 0xF7F5EF, NE = 0x252A31, BL = 0x1B62B8, GI = 0xF6BE1E, R = 0xC7202A, sk = (a, b) => a + ',' + b, LATI = [[0, -1], [1, 0], [0, 1], [-1, 0]];
// strade a due piani (ponti sopra altre strade): chiave e vicina della stessa quota
export const chiave = (C, s) => C.kS ? C.kS(s) : sk(s.a, s.b), vicina = (C, s, x, z) => C.vicL ? C.vicL(s, x, z) : C.str.get(sk(s.a + x, s.b + z));
// 0 niente, 1 strada che corre lungo x, 2 lungo z. Solo sui tratti dritti: agli incroci le strisce ci sono già
export const dritta = (s, m) => !s || s.tu || !/^(asf|via|cic)$/.test(s.t) ? 0 : m === 10 || m === 8 || m === 2 ? 1 : m === 5 || m === 1 || m === 4 ? 2 : 0;
export const zebra = (s, m) => s.ar?.[6] ? dritta(s, m) : 0;
// lampioni e alberi non stanno mai davanti alle strisce
export const sgombra = (s, m, L) => { const z = zebra(s, m); return z ? L.filter(p => abs((z === 1 ? p.x : p.z) - 3) > 2) : L; };
// scatole girate: il disegno è pensato per chi guida verso destra, poi si ruota
const gira = (F, r) => (x, y, z, w, h, d, c, o) => r === 1 ? F.box(z, y, 6 - x - w, d, h, w, c, o) : r === 2 ? F.box(6 - x - w, y, 6 - z - d, w, h, d, c, o) : r === 3 ? F.box(6 - z - d, y, x, d, h, w, c, o) : F.box(x, y, z, w, h, d, c, o);
const punto = (r, x, z) => r === 1 ? [z, 6 - x] : r === 2 ? [6 - x, 6 - z] : r === 3 ? [6 - z, x] : [x, z];
export function segna(F, z, sq, tipo) {
  const V = { d: 0, r: .55 };
  if (z) for (const r of z === 1 ? [0, 2] : [1, 3]) {
    const q = gira(F, r); if (r < 2) for (let i = 0; i < 4; i++) q(1.7, .1, 1.2 + i, 2.6, .056, .6, W, V);
    q(1.08, .1, 3.12, .22, .05, 1.76, W, V); q(.12, .1, 2.94, .72, .04, .12, W, V);
    // bordo ribassato e fascia gialla con i rilievi, per chi non vede bene
    q(1.7, .2, 5.12, 2.6, .05, .42, 0xE9B93C, { d: 0, r: .8 }); for (let i = 0; i < 9; i++) q(1.8 + i * .28, .24, 5.18, .12, .035, .3, 0xD09E24, { d: 0, r: .8 });
    // cartello blu con la sua luce: uno per lato, guarda chi arriva
    const [px, pz] = punto(r, 1.3, 5.42); F.cyl(px, .2, pz, .14, .12, .14, NE, 8, { d: 0 }); F.cyl(px, .3, pz, .055, .055, 3.3, 0x8D949B, 7, { d: 0 });
    q(1.2, 2.2, 5.02, .1, .8, .8, W, { d: 0 }); q(1.17, 2.25, 5.07, .1, .7, .7, BL, { d: 0, g: .5 }); for (let i = 0; i < 5; i++) q(1.14, 2.32 + i * .11, 5.42 - .28 + i * .056, .1, .11, .56 - i * .112, W, { d: 0, g: .8 }); q(1.12, 2.35, 5.36, .1, .2, .12, NE, { d: 0 });
    q(1.25, 3.5, 4.3, .1, .09, 1.15, 0x8D949B, { d: 0 }); q(1.14, 3.4, 4.2, .32, .11, .5, NE, { d: 0 }); q(1.18, 3.36, 4.24, .24, .06, .42, 0xFFF0C8, { d: 0, g: 2.6 }); const [lx, lz] = punto(r, 1.8, 4.3); F.luci.push(F.mondo(lx, .2, lz));
  }
  for (let r = 0; r < 4; r++) if (sq >> r & 1) scuolaPer(F, gira(F, r), punto, r, tipo);
}
// SCUOLA scritto per terra e il cartello dei 30, sulla casella prima delle strisce
function scuolaPer(F, q, pu, r, tipo) {
  const t = 'SCUOLA', la = tipo === 'cic' ? 2.5 : 3.6, k = la / 23; let z = 3 - la / 2; for (const l of t) { const g = GLIFI[l]; for (let i = 0; i < 15; i++) if (g[i] === '1') q(4.3 - (floor(i / 3) + 1) * .4, .1, z + i % 3 * k, .405, .05, k, W, { d: 0, r: .6 }); z += 4 * k; } q(.3, .1, 2.94, 1.3, .04, .12, W, { d: 0, r: .6 });
  const [px, pz] = pu(r, .7, 5.42); F.cyl(px, .2, pz, .05, .05, 2.5, 0x8D949B, 7, { d: 0 }); const Q = r % 2 ? [PI / 2, 0, 0] : [0, 0, PI / 2], di = (x, ra, h, c, g) => { const [a, b] = pu(r, x, 5.42); F.cyl(a, 2.45 - h / 2, b, ra, ra, h, c, 20, { d: 0, q: Q, g }); }; di(.64, .5, .07, R, .4); di(.61, .38, .07, W, .6);
  const C3 = ['111001011001111', '111101101101111']; for (let n = 0; n < 2; n++) for (let i = 0; i < 15; i++) if (C3[n][i] === '1') q(.55, 2.45 + .17 - floor(i / 3) * .075, 5.42 - .25 + n * .27 + i % 3 * .075, .05, .073, .073, NE, { d: 0 });
}
// due nodi in più sul marciapiede, a metà casella, uniti dalle strisce
export function nodi(C, s, m, i, N, lega) {
  const z = zebra(s, m); if (!z) return; const k = chiave(C, s), P = z === 1 ? [[3, .42, 0, 1], [3, 5.58, 3, 2]] : [[5.58, 3, 1, 2], [.42, 3, 0, 3]], n0 = N.length;
  for (const [x, w, a, b] of P) { const n = N.length, X = s.a * 6 + x, Z = s.b * 6 + w; N.push({ x: X, z: Z, y: s.y + .24 + quota(s, X, Z), v: [], s, zb: k }); lega(i + a, n); lega(n, i + b); } lega(n0, n0 + 1);
}
const SCUOLE = /^(scuola|asilo|istituto)$/;
const fronte = (C, o) => { const f = C.modello(o.t, o.r, o.c, o.v, o.ex).fronte, D = [[0, 1], [1, 0], [0, -1], [-1, 0]][o.r]; return { y: o.y, x: o.x + f[0], z: o.z + f[2], dx: D[0], dz: D[1] }; };
// dopo ogni cambiamento: la scritta SCUOLA sulle caselle prima delle strisce vicine a una scuola
export function scritte(C) {
  const S = C.ogg.filter(o => SCUOLE.test(o.t) && o.cos == null).map(o => fronte(C, o)), N = new Map(); if (S.length) for (const s of C.str.values()) { if (!s.ar?.[6]) continue; const z = zebra(s, C.maschera(s)); if (!z) continue; const x = s.a * 6 + 3, w = s.b * 6 + 3; if (!S.some(f => abs(s.y - f.y) < 2.4 && hypot(f.x - x, f.z - w) < 17)) continue; for (const r of z === 1 ? [0, 2] : [1, 3]) { const [dx, dz] = [[-1, 0], [0, 1], [1, 0], [0, -1]][r], q = vicina(C, s, dx, dz); if (!q || q.pd || s.pd) continue; const m = C.maschera(q); if (dritta(q, m) === z && !zebra(q, m)) if (!N.has(q)) N.set(q, 1 << r); } }
  for (const s of C.str.values()) { const v = N.get(s) || 0; if (v !== (s.sq || 0)) { s.sq = v; C.sporcaStr(s.a, s.b); } }
}
export function cambia(C, k, v) { const s = C.str.get(k); if (!s) return null; const pr = s.ar, a = [...arredo(s)]; while (a.length < 6) a.push(0); a[6] = v ? 1 : 0; s.ar = a; C.sporcaStr(s.a, s.b); return () => { const q = C.str.get(k); if (q) { q.ar = pr; C.sporcaStr(q.a, q.b); } }; }
// pulsante nella scheda della strada
export function bottone({ C, s, bott, fai, cambiato, snd, disegna }) { if (!dritta(s, C.maschera(s))) return null; const v = !s.ar?.[6], b = bott(v ? 'Metti le strisce qui' : 'Togli le strisce', () => { fai(cambia(C, chiave(C, s), v)); snd.clac(0, .7); cambiato(); disegna(); }, v ? 'bl' : 'gr'); b.id = 'zebb'; return b; }

// ---- chi passa e chi si ferma ----
export class Passaggi {
  constructor(V) { this.V = V; this.M = new Map(); }
  rifai() { const C = this.V.C, M = new Map(); for (const [k, s] of C.str) { if (!s.ar?.[6]) continue; const z = zebra(s, C.maschera(s)); if (!z) continue; const v = this.M.get(k) || { k, req: 0, occ: 0, n: 0 }; v.s = s; v.as = z; v.x = s.a * 6 + 3; v.z = s.b * 6 + 3; v.y = s.y; M.set(k, v); } this.M = M; }
  passo(dt) { for (const z of this.M.values()) { if (z.req > 0) z.req -= dt; if (z.occ > 0) z.occ -= dt; z.n = (z.n || 0) + dt; } this.V.SC?.vesti(); }
  passa(k) { const z = this.M.get(k); if (z) z.occ = .3; }
  // qualcuno è sul bordo e guarda la strada
  chiede(p, b) { const z = this.M.get(b.zb); if (!z) return true; z.req = .3; p.sem = 0; const k = p.asp || 0; if (z.gu) return !!z.aperto || k > 25 && this.libero(z); if (k < .35) return false; if (z.ferma) return false; return this.libero(z) || k > 18; }
  // nessuna auto sulle strisce e nessuna che non farebbe in tempo a fermarsi
  libero(z) { for (const m of this.V.M) { const dx = z.x - m.x, dz = z.z - m.z; if (abs(dx) > 16 || abs(dz) > 16 || m.y !== undefined && abs(m.y - z.y) > 2.4) continue; const s = sin(m.ry), c = cos(m.ry), la = abs(dx * c - dz * s); if (la > 3.2) continue; const av = dx * s + dz * c, dl = av - m.L / 2 - 1.85; if (dl < -.45) { if (av > -m.L / 2 - 1.7) return false; continue; } if (m.v > .25 && dl < m.v * m.v / 18 + m.v * .22) return false; } return true; }
  // quanto spazio ha un'auto prima della riga bianca, se qualcuno passa o sta per passare
  auto(m, lun) {
    if (!this.M.size) return 99; const C = this.V.C, L2 = m.L / 2; let z = m.di === m.do ? this.M.get(chiave(C, m)) : null, dl = z ? 1.15 - m.s * 6 - L2 : -9; if (dl < -.5) { const s = C.str.get(chiave(C, m)), q = s && vicina(C, s, ...LATI[m.do]); z = q && this.M.get(chiave(C, q)); if (!z) return 99; dl = (1 - m.s) * lun + 1.15 - L2; }
    if (!(z.occ > 0 || z.req > 0 || z.ferma) || dl < m.v * m.v / 24 - .35 || m.sir && !(z.occ > 0) || m.fe > 14 && !(z.occ > 0) && !z.ferma) return 99; return max(.8, dl + .84);
  }
}

// ---- attrezzo: le caselle buone si accendono, si tocca e le strisce sono lì, dritte in mezzo ----
const mB = () => new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .34, depthWrite: false });
import { occupato } from './turno.js';
export class Attrezzo {
  constructor(k) { this.k = k; this.q = null; }
  get buone() { const G = this.k.G; return [...G.str.values()].filter(s => dritta(s, G.maschera(s))); }
  apri() {
    this.via(); const { G, sc } = this.k, L = this.buone.slice(0, 1500), q = this.q = new T.InstancedMesh(new T.PlaneGeometry(5.5, 5.5).rotateX(-PI / 2), mB(), max(1, L.length)), M = new T.Matrix4(), c = new T.Color(); q.frustumCulled = false; q.count = L.length; L.forEach((s, i) => { M.makeTranslation(s.a * 6 + 3, s.y + quota(s, s.a * 6 + 3, s.b * 6 + 3) + .34 + (s.pd ? .5 : 0), s.b * 6 + 3); q.setMatrixAt(i, M); q.setColorAt(i, c.setHex(s.ar?.[6] ? 0xFFC021 : 0x36D968)); }); sc.add(q); this.dico(L.length ? 'Tocca la strada dove vuoi le strisce' : 'Prima disegna una strada dritta', !L.length);
  }
  dico(t, male) { const a = document.getElementById('aiuto'); a.textContent = t; a.classList.toggle('mal', !!male); }
  // la casella dritta più vicina al dito
  trova(x, z) { const G = this.k.G, a = floor(x / 6), b = floor(z / 6); let r = null, m = 7; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const s = G.str.get(sk(a + i, b + j) + ',1') || G.str.get(sk(a + i, b + j)); if (!s || !dritta(s, G.maschera(s))) continue; const d = i || j ? hypot(s.a * 6 + 3 - x, s.b * 6 + 3 - z) : 0; if (d < m) { m = d; r = s; } } return r; }
  mira(x, z) {
    if (!this.q) this.apri(); const { G, sc } = this.k, s = this.trova(x, z); if (s === this.su && this.og) return; this.togliOmbra(); this.su = s; if (!s) { const t = G.strA(x, z); return this.dico(t ? 'Solo sui tratti dritti: agli incroci ci sono già' : 'Tocca una strada', 1); }
    const F = new Forma(); segna(F, dritta(s, G.maschera(s)), 0, s.t); const o = this.og = malla(F.geo()); o.position.set(s.a * 6, s.y + quota(s, s.a * 6 + 3, s.b * 6 + 3) + .12, s.b * 6); o.material.transparent = true; o.material.opacity = .8; o.castShadow = false; sc.add(o); this.dico(s.ar?.[6] ? 'Toccale ancora per toglierle' : 'Qui va bene');
  }
  togliOmbra() { if (this.og) { this.k.sc.remove(this.og); this.og.geometry.dispose(); this.og = null; } this.su = null; }
  metti() { const s = this.su; this.togliOmbra(); if (!s) { this.k.snd.no(); return; } const v = !s.ar?.[6]; this.posa(chiave(this.k.G, s), v); this.apri(); this.dico(v ? 'Fatto. Toccane un’altra, oppure Fine' : 'Tolte'); }
  posa(k, v) { const { G, V, fai, cambiato, snd } = this.k, f = cambia(G, k, v); if (!f) return; fai(f); cambiato(); snd.clac(); snd.clac(.09, .7); navigator.vibrate?.(10); const [a, b] = k.split(',').map(Number); V.fx.polvere(a * 6 + 3, G.suolo(a * 6 + 3, b * 6 + 3) + .2, b * 6 + 3, 2.4); }
  via() { this.togliOmbra(); if (this.q) { this.k.sc.remove(this.q); this.q.geometry.dispose(); this.q.material.dispose(); this.q.dispose(); this.q = null; } }
  // ---- il consiglio: una volta sola per ogni scuola ----
  davanti(o) {
    const G = this.k.G, f = fronte(G, o); let s = null; for (let i = 0; i < 15 && !s; i++) s = G.strA(f.x + f.dx * (i + .01), f.z + f.dz * (i + .01)); if (!s || s.t === 'fer' || abs(s.y - f.y) > 2.4) return null; for (const q of G.str.values()) if (abs(q.y - f.y) < 2.4 && zebra(q, G.maschera(q)) && hypot(q.a * 6 + 3 - f.x, q.b * 6 + 3 - f.z) < 17) return null; const [lx, lz] = f.dx ? [0, 1] : [1, 0];
    let r = null, m = 99; for (let i = -2; i <= 2; i++) { const q = G.str.get(sk(s.a + lx * i, s.b + lz * i)); if (!q || dritta(q, G.maschera(q)) !== (f.dx ? 2 : 1)) continue; const d = abs((q.a * 6 + 3 - f.x) * lx + (q.b * 6 + 3 - f.z) * lz); if (d < m) { m = d; r = q; } } return r;
  }
  // lo propone la lampadina, se la tocchi
  scuola() { const G = this.k.G; for (const o of G.ogg) { if (!SCUOLE.test(o.t) || o.cos != null || o.volo) continue; const s = this.davanti(o); if (s) return { o, v: [s.a * 6 + 3, s.b * 6 + 3, 62], fai: () => { const q = this.davanti(o) || s; this.posa(chiave(G, q), 1); this.k.snd.festa(); } }; } return null; }
  guarda() {
    if (!this.c) return; const k = this.k, G = k.G; if (this.c) { const ok = G.ogg.includes(this.c.o) && k.calma() && !occupato(); this.c.e.hidden = !ok; { const t = performance.now(); if (!ok) this.c.t += t - (this.c.u ?? t); this.c.u = t; } if (ok && performance.now() - this.c.t > 24000) this.chiudiC(1); else if (!G.ogg.includes(this.c.o)) this.chiudiC(); return; }
    if (this.ver === G.ver && this.vt > performance.now() || !k.pronto() || !k.calma() || occupato() || performance.now() < (this.pa || 0)) return; this.vt = performance.now() + 2500; this.ver = G.ver; const D = G.st.zd ||= [];
    for (const o of G.ogg) { if (!SCUOLE.test(o.t) || o.cos != null || o.volo || D.includes(o.x + ',' + o.z)) continue; const s = this.davanti(o); if (s) return this.mostra(o, s); }
  }
  mostra(o, s) {
    const e = document.createElement('div'), el = (t, c, x) => { const q = document.createElement(t); q.className = c; q.textContent = x; return q; }; e.id = 'zcard'; e.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(168px + env(safe-area-inset-bottom));max-width:420px;margin:auto;background:#fff;color:var(--ink);border-radius:20px;padding:14px 16px 16px;box-shadow:0 4px 14px #0003;z-index:4;font-size:17px;line-height:1.3;text-align:center'; const p = el('div', '', 'Mettiamo le strisce davanti alla scuola?'); p.style.cssText = 'font-weight:600;margin-bottom:12px'; const f = el('div', 'fi', ''), n = el('button', 'bt bl', 'No'), b = el('button', 'bt', 'Sì, mettile'); f.append(n, b); e.append(p, f); document.body.append(e); this.c = { e, o, t: performance.now() };
    n.onclick = () => this.chiudiC(1); b.onclick = () => { const q = this.davanti(o) || s; this.chiudiC(1); this.posa(chiave(this.k.G, q), 1); this.k.snd.festa(); this.k.vola(q.a * 6 + 3, q.b * 6 + 3, min(this.k.C.d, 62)); };
  }
  chiudiC(fatto) { const c = this.c; if (!c) return; this.c = null; c.e.remove(); if (fatto) { this.pa = performance.now() + 240000; (this.k.G.st.zd ||= []).push(c.o.x + ',' + c.o.z); this.k.sporco(); } }
}
