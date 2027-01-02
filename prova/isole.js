// Le terre dell'isola: nome, abitanti, suolo, una nuova terra vicina. Da qui partono anche mappa, filmato, razzo e fondo del mare.
import * as T from 'three';
import { B, caso } from './motore.js';
import { LOT, CASA, H, lotti, modif, cambia, haLotto, aggiungiLotto, togliLotto, SUOLI, rum, k2 } from './mondo.js';
import { DEF } from './dati.js';
import { Mappa, ritaglio } from './mappa.js';
import { Filmato } from './filmato.js';
import { Linee } from './traghetti.js';
import { Razzo } from './razzo.js';
import { Fondale } from './fondale.js';
const IDEE = ['Terra Madre', 'Terra del Sole', 'Piccola Riva', 'Terra Verde', 'Il Nido', 'Punta del Faro', 'Costa Serena', 'Terra delle Vele', 'Scoglio Felice', 'Riva Quieta', 'La Conchiglia', 'Baia dei Gabbiani'];
const TIPI = Object.entries(SUOLI).filter(([k]) => k !== 'neve'), TINTA = { prato: '#62B94C', sabbia: '#F2DC9E', rossa: '#E0A25A', fiori: '#92D164', roccia: '#8D9298' };
const GRANDE = { piccola: ['Piccola', 3], media: ['Media', 5], grande: ['Grande', 8] };
const FORME = { piccola: [[0, 0], [1, 0], [0, 1]], media: [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1]], grande: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [1, 2], [2, 2]] };
const CSS = `#isn{position:fixed;inset:0;pointer-events:none;overflow:hidden}#isn b{position:absolute;left:0;top:0;white-space:nowrap;color:#fff;font-weight:600;font-size:25px;letter-spacing:.05em;text-shadow:0 2px 0 #0e3f63,0 0 14px #0e3f6399}
.isr{display:grid;grid-template-columns:78px 1fr auto;gap:13px;align-items:center;padding:10px 0;border-top:1px solid #e6ebf0}.isr:first-of-type{border-top:0}.isr canvas{width:78px;height:78px;border-radius:16px;display:block;background:#1d86b5}.isr .nm{background:none;text-align:left;padding:0;min-height:60px}.isr .nm b{display:block;font-weight:600;font-size:19px;line-height:1.15}.isr .nm span{color:var(--gr);font-size:15px}.isr .nm i{display:block;font-style:normal;color:#0e5c8c;font-size:15px;margin-top:1px}.isr .va{min-width:72px;min-height:52px;border-radius:15px;background:#dbe8f6;font-weight:600;font-size:17px;box-shadow:0 4px 0 #a9c2dd}.isr .va:active{transform:translateY(3px);box-shadow:none}
#isf{position:fixed;left:12px;right:12px;bottom:calc(14px + var(--sb));max-width:470px;margin:auto;background:#fff;border-radius:22px;padding:13px;display:none;box-shadow:0 5px 0 #0002}body.isf #isf{display:block}body.isf :is(#barra,#rich,#fel,#fum,#quart,#isn,#menub,#evg,#altra){display:none!important}#isf .lb{display:block;color:var(--gr);font-size:15px;margin:2px 4px 6px}#isf .sg{margin-bottom:9px}#isf .sg .cp{font-size:15px;padding:0 13px}#isf .cp i{display:inline-block;width:16px;height:16px;border-radius:50%;margin-right:7px;vertical-align:-2px;box-shadow:inset 0 0 0 1px #0002}#isf .bt{margin-top:2px;min-height:58px;font-size:19px;background:#3f9b43;color:#fff;box-shadow:0 4px 0 #286b2c}#isf .pf{margin-top:12px}
@media (orientation:landscape) and (max-height:520px){#isf{left:auto;right:12px;bottom:10px;width:min(360px,46vw);margin:0;max-height:calc(100% - 20px);overflow:auto}}`;

export class Isole {
  constructor(k) {
    this.k = k; const s = k.el('style'); s.textContent = CSS; document.head.append(s); this.box = k.el('div'); this.box.id = 'isn'; document.body.append(this.box); this.pan = k.el('section'); this.pan.id = 'isf'; document.body.append(this.pan); this.nl = []; this.vL = -1;
    this.mappa = new Mappa(k, this); this.film = new Filmato(k, this); this.linee = new Linee(k, this); this.razzo = new Razzo(k, this); this.fondale = new Fondale(k, this); this.pezzi = [this.linee, this.razzo, this.fondale];
  }
  get dati() { const s = this.k.G.st; if (!Array.isArray(s.is)) s.is = []; return s.is; }
  // ---- quali lotti stanno insieme ----
  get elenco() {
    let f = lotti.size; for (const k of lotti.keys()) f = (f * 31 + k.length * 7 + k.charCodeAt(0) + k.charCodeAt(k.length - 1) * 3) | 0; if (this._f === f && this._l) return this._l; const vis = new Set(), L = [];
    for (const k0 of lotti.keys()) { if (vis.has(k0)) continue; const q = [k0], I = { k: [], x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 }; vis.add(k0); while (q.length) { const k = q.pop(), [a, b] = k.split(',').map(Number); I.k.push(k); I.x0 = Math.min(I.x0, a * LOT); I.x1 = Math.max(I.x1, (a + 1) * LOT); I.z0 = Math.min(I.z0, b * LOT); I.z1 = Math.max(I.z1, (b + 1) * LOT); for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (a + x) + ',' + (b + z); if (lotti.has(n) && !vis.has(n)) { vis.add(n); q.push(n); } } } I.s = new Set(I.k); let x = 0, z = 0; for (const k of I.k) { const [a, b] = k.split(',').map(Number); x += a + .5; z += b + .5; } I.x = x / I.k.length * LOT; I.z = z / I.k.length * LOT; I.r = Math.max(I.x1 - I.x0, I.z1 - I.z0) / 2; L.push(I); }
    this._f = f; return this._l = L;
  }
  di(x, z) { const k = Math.floor(x / LOT) + ',' + Math.floor(z / LOT); return this.elenco.find(i => i.s.has(k)); }
  scheda(I) { return this.dati.find(d => I.s.has(d.k)); }
  nome(I) { return this.scheda(I)?.n || 'Terra ' + (this.elenco.indexOf(I) + 1); }
  abitanti(I) { let n = 0; for (const o of this.k.G.vivi) { const d = DEF[o.t]; if (d.ab && I.s.has(Math.floor((o.x + 2) / LOT) + ',' + Math.floor((o.z + 2) / LOT))) n += d.ab * (o.ex || 1); } return n; }
  vola(I) { const k = this.k; k.cambiaVista('isola'); k.chiudi(); k.vola(I.x, I.z, Math.min(400, I.r * 2 * 1.15 + 50), 4, 1.5, .7); }
  menu(r) { return [r('Mappa', () => 'apri', () => this.mappa.apri()), r('Le mie terre', () => String(this.elenco.length), () => this.lista()), r('Il filmato', () => 'guarda', () => this.film.apri())]; }
  // ---- elenco ----
  lista() {
    const { el, foglio, bott } = this.k, R = this.elenco.map(I => { const d = el('div', 'isr'), c = el('canvas'), nm = el('button', 'nm'), va = el('button', 'va', 'Vai'), n = this.abitanti(I); ritaglio(this.k.G, c, I); nm.append(el('b', '', this.nome(I)), el('span', '', n === 1 ? '1 abitante' : n ? n + ' abitanti' : 'ancora da abitare'), el('i', '', 'Nome e suolo')); nm.onclick = () => this.apri(I); va.onclick = () => this.vola(I); va.setAttribute('aria-label', 'Vai a ' + this.nome(I)); d.append(c, nm, va); return d; });
    foglio('Le mie terre', ...R, bott('Nuova terra vicina', () => this.nuova()));
  }
  apri(I) {
    const { el, foglio, bott, G } = this.k, q = this.scheda(I), i = el('input', 'inp'); i.type = 'text'; i.maxLength = 20; i.value = q?.n || ''; i.placeholder = 'Scrivi il nome'; i.autocomplete = 'off'; i.setAttribute('aria-label', 'Nome della terra'); const us = this.dati.map(d => d.n), id = el('div', 'sg'); for (const t of IDEE.filter(t => !us.includes(t)).slice(0, 5)) { const b = el('button', 'cp', t); b.onclick = () => { i.value = t; }; id.append(b); }
    const conta = {}; for (const k of I.k) conta[lotti.get(k)] = (conta[lotti.get(k)] || 0) + 1; const su0 = Object.keys(conta).sort((a, b) => conta[b] - conta[a])[0]; let su = su0; const gs = el('div', 'sg'); for (const [k, n] of TIPI) { const b = el('button', 'cp sp' + (k === su ? ' on' : '')); const p = el('i'); p.style.background = TINTA[k]; b.append(p, n); b.onclick = () => { su = k; [...gs.children].forEach(x => x.classList.toggle('on', x === b)); }; gs.append(b); }
    const sc = el('div', 'sc'); sc.append(el('span', '', 'Suolo'), gs); foglio(this.nome(I), i, id, sc, bott('Va bene', () => { const n = i.value.trim(); this.chiama(I, n); if (su !== su0) this.suolo(I, su); this.k.sporco(); this.lista(); }), bott('Torna alle terre', () => this.lista(), 'bl')); this.k.centro();
  }
  chiama(I, n) { const q = this.scheda(I), G = this.k.G; if (!n) { if (q) G.st.is = this.dati.filter(d => d !== q); } else if (q) q.n = n; else this.dati.push({ k: I.k[0], n }); this.vL = -1; }
  suolo(I, su) { const { G, fai, cambiato, snd } = this.k, P = I.k.map(k => [k, lotti.get(k)]), ri = () => { for (const [k] of P) { const [a, b] = k.split(',').map(Number); for (const t of G.terra.lotto(a, b)) G.terraSp(t); } }; for (const [k] of P) { const [a, b] = k.split(',').map(Number); aggiungiLotto(a, b, su); } ri(); fai(() => { for (const [k, s] of P) { const [a, b] = k.split(',').map(Number); if (haLotto(a, b)) aggiungiLotto(a, b, s); } ri(); }); cambiato(); snd.festa(); }
  // ---- nuova isola: si sceglie dove, si vede, si crea ----
  nuova() {
    const k = this.k, E = this.elenco, c = this.di(k.C.x, k.C.z) || E.slice().sort((a, b) => b.k.length - a.k.length)[0]; if (!c) return; k.chiudi(); k.chiudiCos(); k.cambiaVista('isola'); this.nu = { da: c, g: 'media', su: lotti.get(c.k[0]) === 'neve' ? 'prato' : lotti.get(c.k[0]), sp: 0, seme: Math.floor(Math.random() * 999) }; let best = null; for (let i = 0; i < 4; i++) { const p = this.dove(i); if (p && (!best || p.l < best.l - 1)) { best = p; best.i = i; } } this.nu.lato = best?.i ?? 1; document.body.className = 'isf'; this.posto(); this.pannello();
  }
  get costoNuova() { const G = this.k.G, n = GRANDE[this.nu.g][1]; return G.libero ? 0 : Math.round(G.costo(DEF.t_terra) * n * .7 / 10) * 10; }
  // le quattro direzioni dello schermo, arrotondate a quelle dell'isola
  verso(i) { const r = Math.round(this.k.C.ry / (Math.PI / 2)), q = ((i + r * 3) % 4 + 4) % 4; return [[0, -1], [1, 0], [0, 1], [-1, 0]][q]; }
  libera(L) { for (const [a, b] of L) for (let x = -1; x < 2; x++) for (let z = -1; z < 2; z++) if (haLotto(a + x, b + z)) return false; return true; }
  forma() { const r = this.nu.seme % 4; let F = FORME[this.nu.g].map(p => p.slice()); for (let i = 0; i < r; i++) F = F.map(([a, b]) => [-b, a]); const a0 = Math.min(...F.map(p => p[0])), b0 = Math.min(...F.map(p => p[1])); F = F.map(([a, b]) => [a - a0, b - b0]); F.w = Math.max(...F.map(p => p[0])) + 1; F.h = Math.max(...F.map(p => p[1])) + 1; return F; }
  dove(i) { const c = this.nu.da, F = this.forma(), [dx, dz] = this.verso(i), cx = Math.round(c.x / LOT - F.w / 2), cz = Math.round(c.z / LOT - F.h / 2); for (let l = 1; l < 30; l++) { const L = F.map(([a, b]) => [a + cx + dx * l, b + cz + dz * l]); if (this.libera(L)) { L.l = l; return L; } } return null; }
  qui(x, z) { const F = this.forma(), a0 = Math.round(x / LOT - F.w / 2), b0 = Math.round(z / LOT - F.h / 2); let m = null, md = 1e9; for (let a = -3; a < 4; a++) for (let b = -3; b < 4; b++) { const d = a * a + b * b; if (d >= md) continue; const L = F.map(([p, q]) => [p + a0 + a, q + b0 + b]); if (this.libera(L)) { md = d; m = L; } } return m; }
  // la costa: un contorno morbido dentro i lotti, con una spiaggia larga verso casa
  costa(L) {
    let O; for (const am of [1, .6, .25]) { O = this.costa1(L, am); const M = new Map(O.filter(q => q[2]).map(q => [k2(q[0], q[1]), q])), vis = new Set(); let gr = null; for (const k0 of M.keys()) { if (vis.has(k0)) continue; const P = [k0], V = []; vis.add(k0); while (P.length) { const k = P.pop(); V.push(k); for (const d of [1, -1, 100000, -100000]) if (M.has(k + d) && !vis.has(k + d)) { vis.add(k + d); P.push(k + d); } } if (!gr || V.length > gr.length) gr = V; } if (gr && gr.length > M.size * .96 || am === .25) { const S = new Set(gr); for (const q of O) if (q[2] && !S.has(k2(q[0], q[1]))) q[2] = 0; break; } } return O;
  }
  costa1(L, am) {
    const S = new Set(L.map(p => p.join())), se = this.nu.seme, c = this.nu.da, O = [], V = new Map(); let cx = 0, cz = 0; for (const [a, b] of L) { cx += (a + .5) * LOT / L.length; cz += (b + .5) * LOT / L.length; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const k = (a + i) + ',' + (b + j); if (!S.has(k)) V.set(k, [(a + i) * LOT, (b + j) * LOT]); } } const an = Math.atan2(c.z - cz, c.x - cx), W = [...V.values()];
    for (const [a, b] of L) for (let i = 0; i < LOT; i++) for (let j = 0; j < LOT; j++) { const x = a * LOT + i + .5, z = b * LOT + j + .5; let m = 99, e = 0; for (const [u, v] of W) { const d = Math.hypot(Math.max(u - x, 0, x - u - LOT), Math.max(v - z, 0, z - v - LOT)); if (d < m) m = d; e += Math.exp(-d * .16); } const d = Math.min(40, -Math.log(e + 1e-9) / .16), ba = Math.max(0, Math.cos(Math.atan2(z - cz, x - cx) - an)) ** 5, n = (rum(x * .05 + se * 3.7, z * .05) - .5) * 17 * am + (rum(x * .16, z * .16 + se) - .5) * 5, v = Math.min(d - 10.5 + n - ba * 3, m - 2.5), l = 2.4 + ba * 7; O.push([x - .5, z - .5, v <= 0 ? 0 : v < l ? 1 : v < l + 1.6 + ba * 2 ? 2 : 3]); }
    return O;
  }
  posto(vola = 1) {
    const k = this.k, n = this.nu, L = n.tocco ? this.qui(...n.tocco) : this.dove(n.lato); this.via3(); n.L = L; if (!L) return; n.T = this.costa(L); const V = [], I = []; let m = 0; const col = []; const cs = new T.Color('#F0D693'), cg = new T.Color(TINTA[n.su]); for (const [x, z, h] of n.T) { if (!h) continue; const y = h * B * .5 + .7, q = h < 2 ? cs : cg; V.push(x, y, z, x, y, z + 1, x + 1, y, z + 1, x + 1, y, z); for (let i = 0; i < 4; i++) col.push(q.r, q.g, q.b); I.push(m, m + 1, m + 2, m, m + 2, m + 3); m += 4; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(I); this.om = new T.Mesh(g, this.mat ||= new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .8, fog: false })); k.sc.add(this.om); let cx = 0, cz = 0; for (const [a, b] of L) { cx += (a + .5) * LOT / L.length; cz += (b + .5) * LOT / L.length; } n.c = [cx, cz];
    if (vola) { const d = n.da, x0 = Math.min(cx - 75, d.x - d.r * .5), x1 = Math.max(cx + 75, d.x + d.r * .5), z0 = Math.min(cz - 75, d.z - d.r * .5), z1 = Math.max(cz + 75, d.z + d.r * .5); const pv = innerWidth / innerHeight < .8, D = pv ? 330 : Math.min(330, Math.max(x1 - x0, z1 - z0) * .6 + 130), ba = !pv && innerHeight < 520, la = ba ? D * .2 : 0, q = D * (pv ? .17 : ba ? .02 : .13) * Math.max(1, .7 * innerHeight / innerWidth), X = cx * .8 + (x0 + x1) * .1, Z = cz * .8 + (z0 + z1) * .1; k.vola(X + Math.sin(k.C.ry) * q + Math.cos(k.C.ry) * la, Z + Math.cos(k.C.ry) * q - Math.sin(k.C.ry) * la, D, 4, .9, .95); }
  }
  via3() { if (this.om) { this.k.sc.remove(this.om); this.om.geometry.dispose(); this.om = null; } }
  pannello() {
    const { el, bott, fmt } = this.k, n = this.nu, p = this.pan; p.innerHTML = ''; const t = el('div', 'pt'), q = this.costoNuova, ok = !!n.L; t.append(el('b', '', 'Nuova terra vicina'), el('span', '', q ? fmt(q) + ' monete' : 'gratis')); const r = (et, L, su, f, pal) => { const g = el('div', 'sg'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', et); for (const [v, x] of L) { const b = el('button', 'cp' + (v === su ? ' on' : '')); if (pal) { const i = el('i'); i.style.background = TINTA[v]; b.append(i); } b.append(x); b.onclick = () => { f(v); this.k.snd.clac(0, .5); this.pannello(); }; g.append(b); } return g; };
    const a = el('p', '', ok ? 'Scegli il lato, oppure tocca il mare.' : 'Qui non c’è posto. Prova un altro lato.'); a.style.cssText = 'margin:3px 4px 10px;font-size:15px;color:' + (ok ? 'var(--gr)' : '#b3161f'); const c = bott(ok ? 'Crea la terra' : 'Scegli un altro lato', () => this.crea()); if (!ok) c.style.opacity = .5;
    p.append(t, a, r('Lato', [[3, 'Sinistra'], [0, 'In alto'], [2, 'In basso'], [1, 'Destra']], n.tocco ? -1 : n.lato, v => { n.lato = v; n.tocco = null; this.posto(); }), r('Grandezza', Object.entries(GRANDE).map(([k, v]) => [k, v[0]]), n.g, v => { n.g = v; this.posto(0); }), r('Suolo', TIPI, n.su, v => { n.su = v; this.posto(0); }, 1), c, (() => { const f = el('div', 'pf'), b = el('button', '', 'Altra forma'), x = el('button', '', 'Lascia stare'); b.onclick = () => { n.seme += 1; this.posto(0); this.k.snd.clac(0, .5); this.pannello(); }; x.onclick = () => this.esci(); f.append(b, x); return f; })());
  }
  esci() { this.via3(); this.nu = null; document.body.className = ''; }
  tocca(x, y) { if (this.film.on) return true; if (!this.nu) return false; const q = this.k.terraA(x, y); if (q) { this.nu.tocco = q; this.posto(0); this.k.snd.clac(0, .5); this.pannello(); } return true; }
  crea() {
    const k = this.k, { G, snd, avviso, fai, V } = k, n = this.nu; if (!n?.L) return snd.no(); const q = this.costoNuova; if (q > G.soldi) { snd.no(); return avviso(k.manca(q - G.soldi)); } if (lotti.size + n.L.length > 260) return avviso('Hai già tantissime terre'); const L = n.L, D = [], sp = () => { for (const [a, b] of L) for (const t of G.terra.lotto(a, b)) G.terraSp(t); for (const [a, b] of L) for (const t of G.terra.tocca(a * LOT, b * LOT, LOT, LOT)) G.terraSp(t); G.mareSp = 1; };
    G.soldi -= q; G.st.terre = (G.st.terre || 0) + 1; for (const [a, b] of L) aggiungiLotto(a, b, n.su); for (const [x, z, h] of n.T) if (H(x, z) !== h) { const kk = k2(x, z); D.push([kk, modif.get(kk), h]); modif.set(kk, h); } sp();
    fai(() => { for (const [kk, v] of D) v === undefined ? modif.delete(kk) : modif.set(kk, v); for (const [a, b] of L) togliLotto(a, b); G.soldi += q; G.st.terre--; sp(); });
    const c = n.c; this.esci(); k.cambiato(); snd.festa(); for (let i = 0; i < 12; i++) snd.clac(i * .06); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, r = 34 + caso(i, 3) * 20; V.fx.spruzzo(c[0] + Math.cos(a) * r, 1, c[1] + Math.sin(a) * r, 7, 1.7); } k.vola(c[0], c[1], 190, 4, 1.4, .62); const I = this.di(L[0][0] * LOT + 2, L[0][1] * LOT + 2); setTimeout(() => { if (I && this.elenco.some(x => x.k.includes(I.k[0])) && !this.scheda(I) && k.calma()) this.apri(this.di(L[0][0] * LOT + 2, L[0][1] * LOT + 2) || I); else avviso('La nuova terra è tua'); }, 2600);
  }
  bottoni(o) { return this.pezzi.flatMap(p => p.bottoni?.(o) || []); }
  // ---- ogni fotogramma: nomi sul mare, e gli altri pezzi ----
  passo(dt, ora) { this.film.segna(dt, ora); for (const p of this.pezzi) p.passo?.(dt, ora); }
  ferma(dt) { return this.film.on ? this.film.ferma(dt) : false; }
  dopo() { this.film.dopo(); const k = this.k, C = k.C, cl = document.body.className, o = k.vista !== 'isola' || this.nu || cl || C.d < 210 ? 0 : Math.min(1, (C.d - 210) / 60) * .92; if (o <= 0) { if (this.vis) { this.box.style.display = 'none'; this.vis = 0; } return; } const E = this.elenco; if (this.vL !== E) { this.vL = E; this.box.innerHTML = ''; this.nl = []; for (const I of E) { const n = this.scheda(I)?.n; if (!n) continue; const b = k.el('b', '', n); this.box.append(b); this.nl.push([I, b]); } } if (!this.nl.length) return; if (!this.vis) { this.box.style.display = ''; this.vis = 1; } this.box.style.opacity = o;
    const s = Math.sin(C.ry), c = Math.cos(C.ry); for (const [I, b] of this.nl) { const R = Math.min((I.x1 - I.x0) / 2 / Math.max(.01, Math.abs(s)), (I.z1 - I.z0) / 2 / Math.max(.01, Math.abs(c))) + 9, X = (I.x0 + I.x1) / 2, Z = (I.z0 + I.z1) / 2; let p, f = 0; for (let u = 1; u > -1 && !f; u -= .25) { p = k.sch(X + s * R * u, .6, Z + c * R * u); f = p[2] < 1 && p[0] > 40 && p[0] < innerWidth - 40 && p[1] > 150 && p[1] < innerHeight - 200; } b.style.visibility = f ? '' : 'hidden'; if (f) b.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) translate(-50%,-50%)`; } }
}
