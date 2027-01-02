// Conti giusti: quanto è stato pagato ogni cosa, annulla che rimette tutto com'era, parole delle monete, pannelli che restano al loro posto.
// Si aggiunge alla Città dalla sua ultima riga, senza toccare il resto: le isole vecchie si leggono come prima.
import { DEF } from './dati.js'; import { societa } from './comune.js';
const tondo = Math.round, num = v => typeof v === 'number' && Number.isFinite(v) && v >= 0;

// ---- parole ----
// quanto manca: mai "0 monete", e una sola è al singolare
export const manca = q => { const n = Math.max(1, Math.ceil(q - 1e-6)); return n === 1 ? 'Manca 1 moneta' : `Mancano ${n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u2019')} monete`; };
export const uno = t => typeof t === 'string' ? t.replace(/(^|[^\d\u2019.,])1 monete\b/g, '$11 moneta').replace(/\bServono 1 moneta/, 'Serve 1 moneta') : t;

export function giusto(Citta) {
  const P = Citta.prototype; if (P.listino) return; const salva0 = P.salva, carica0 = P.carica, posa0 = P.mettiStr, sporca0 = P.sporcaStr, niente = () => 0;
  // ---- prezzi ----
  // il prezzo di oggi, anche quando il Modo libero è acceso
  P.listino = function (d) { if (d.raro) return 0; const n = d.tipo === 'lotto' ? this.st.terre || 0 : d.k > 1 ? this.conta(d.id) : 0; return tondo(d.c * Math.min(3, Math.pow(d.k || 1, n)) / (d.c > 30 ? 5 : 1)) * (d.c > 30 ? 5 : 1); };
  P.costo = function (d) { return this.libero || this.inv[d.id] > 0 || d.raro ? 0 : this.listino(d); };
  // i piani in più di una torre copiata
  P.cPiani = function (d, ex) { if (this.libero || d.raro || !d.piani) return 0; let t = 0; for (let i = 1; i < Math.min(ex || 1, d.piani); i++) t += this.cPiano({ ex: i }); return t; };
  // quanto torna indietro: quello che è stato pagato. Cose vecchie senza il dato: il prezzo di listino (o è già fuori dalla lista, o tolgo 1)
  P.resaOgg = function (o) { if (num(o.pg)) return o.pg; const d = DEF[o.t]; if (!(d.k > 1) || !this.ogg.includes(o)) return this.listino(d); const c = this.conta; this.conta = k => c.call(this, k) - (k === o.t ? 1 : 0); try { return this.listino(d); } finally { delete this.conta; } };
  P.resaStr = function (s) { return num(s.pg) ? s.pg : DEF['s_' + s.t]?.c || 0; };
  // nomi: fuori i modelli che nessuna cosa sull'isola usa più
  P.soloUsati = function (qui) { const S = new Set([qui]); for (let C = this; C?.ogg; C = Object.getPrototypeOf(C)) for (const o of C.ogg) if (o.nm) { const d = DEF[o.t]; S.add([o.t, o.r, d.colora ? o.c || 0 : 0, d.var ? (o.v || 0) % d.var : 0, o.ex || 0, o.nm].join('|')); } for (const k of this.mod.keys()) if (k[0] !== '#' && !S.has(k) && k.split('|').length > 5) this.mod.delete(k); };
  // ---- togliere e rimettere allo stesso posto della lista ----
  P.leva = function (o) { const i = this.ogg.indexOf(o); if (i >= 0) { this.ogg.splice(i, 1); o._pi = i; this.tolti?.push(o); } this.sporca(o); };
  P.rimetti = function (L) { for (let k = L.length - 1; k >= 0; k--) { const o = L[k]; if (this.ogg.includes(o)) continue; this.ogg.splice(Math.min(o._pi ?? this.ogg.length, this.ogg.length), 0, o); this.sporca(o); } };
  // la strada che adesso sta in quella casella (stesso piano)
  P.viva = function (s) { return this.str.get(this.kS(s)) || s; };
  P.mettiStr = function (a, b, t, forza, tratto, l) { const k = l ? a + ',' + b + ',1' : a + ',' + b, v = this.str.get(k), r = posa0.call(this, a, b, t, forza, tratto, l); if (r && t !== null && this.libero) { const s = this.str.get(k); if (s && s !== v) s.pg = v ? this.resaStr(v) : 0; } return r; };
  // il prato si ridisegna solo dove una strada è comparsa o sparita: per lampioni, tipo e curve basta la strada (l'altezza la segna già applica)
  P.sporcaStr = function (a, b) { if (!Object.hasOwn(this, '_tS')) this._tS = new Map(); const k = a + ',' + b, ha = this.str.has(k) || this.str.has(k + ',1'), su = Object.hasOwn(this, 'terraSp'); if (this._tS.get(k) !== ha || su) { this._tS.set(k, ha); return sporca0.call(this, a, b); } this.terraSp = niente; try { sporca0.call(this, a, b); } finally { delete this.terraSp; } };
  // ---- contare una volta sola per ogni cambiamento ----
  P.ab = function () { if (this._abV === this.ver && this._abO === this.ogg && this._abN === this.ogg.length && this.ver !== undefined) return this._ab; let n = 0; for (const o of this.vivi) n += (DEF[o.t].ab || 0) * (o.ex || 1); this._abV = this.ver; this._abO = this.ogg; this._abN = this.ogg.length; return this._ab = n; };
  // chi lavora davvero, non i posti
  P.imp = function () { return societa(this).lav; };
  // ---- salvataggio: solo i prezzi diversi dal listino, a parte. pz = [numero nella lista, prezzo, …], ps = [chiave, prezzo, …] ----
  P.salva = function () {
    const g = salva0.call(this), pz = [], ps = []; this.ogg.forEach((o, i) => { if (num(o.pg) && (DEF[o.t].k > 1 || DEF[o.t].raro || o.pg !== this.listino(DEF[o.t]))) pz.push(i, tondo(o.pg)); }); for (const [k, s] of this.str) if (num(s.pg) && s.pg !== DEF['s_' + s.t]?.c) ps.push(k, s.pg); if (pz.length) g.pz = pz; if (ps.length) g.ps = ps; return g;
  };
  P.carica = function (g) {
    const n0 = this.ogg.length, r = carica0.call(this, g); try { if (Array.isArray(g.pz)) { const N = []; let n = n0; for (const o of g.og) N.push(DEF[o[0]] ? n++ : -1); for (let i = 0; i + 1 < g.pz.length; i += 2) { const o = this.ogg[N[g.pz[i]]]; if (o && num(g.pz[i + 1])) o.pg = g.pz[i + 1]; } } if (Array.isArray(g.ps)) for (let i = 0; i + 1 < g.ps.length; i += 2) { const s = this.str.get(g.ps[i]); if (s && num(g.ps[i + 1])) s.pg = g.ps[i + 1]; } } catch (e) { console.warn('prezzi', e); } return r;
  };
}

// ---- Chiudi e Zona stanno sempre sopra il menu Costruisci, anche quando si gira il telefono ----
export function seguePan() { const p = document.getElementById('pan'), f = () => { const h = p.offsetHeight; if (h) for (const k of ['finec', 'zonab']) { const e = document.getElementById(k); if (e) e.style.bottom = h + 12 + 'px'; } }; if (!p || seguePan.o) return; if (typeof ResizeObserver === 'function') { seguePan.o = new ResizeObserver(f); seguePan.o.observe(p); } else { seguePan.o = 1; addEventListener('resize', f); } }
