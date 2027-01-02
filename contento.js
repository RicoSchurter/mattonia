// Contento: quanto si sta bene qui. Conta chi ci abita, dove abita e quanto è grande il paese.
// Un numero solo (72 su 100 è già una bella città) e una cosa sola che manca di più. Chi vive qui è paziente: si sale in fretta, si scende piano.
import { DEF, CAT } from './dati.js'; import { societa } from './comune.js'; import { arredo } from './strade.js'; import { H, acquaA } from './mondo.js';
const { min, max, exp, hypot, floor, abs } = Math, q1 = v => v < 0 ? 0 : v > 1 ? 1 : v, GIORNO = 1090;
const GIOCO = /^(parcogiochi|g_(scivolo|altalena|bilico|sabbia|molla)|ludoteca|giostra|labirinto|autoscontri)$/, CULT = { museo: 14, gallarte: 12, teatro: 14, opera: 18, biblioteca: 10, acquario: 8, planetario: 10, concerti: 14, castello: 10, rovine: 5, tempio: 6, torreciv: 5, universita: 14, stelle: 7, cinema: 4, libri: 3 };
// chi fa rumore: [quanto, fin dove]
const RUM = { fabbrica: [.5, 34], segheria: [.5, 34], benzina: [.22, 22], discoteca: [.45, 30], aeroporto: [.8, 90], eliporto: [.45, 44], motocross: [.7, 70], kart: [.6, 64], stadio: [.35, 50], montagne: [.3, 46], autoscontri: [.25, 24], container: [.35, 34], magazzino: [.28, 28], miniera: [.4, 34], officina: [.25, 22], navale: [.35, 36], gru: [.35, 28], rampa: [.6, 80], geoterm: [.3, 32], concerti: [.25, 30], robot: [.25, 26], lavaggio: [.15, 18] };
// quanto è bella una cosa da vedere passando
const BEL = [[/^(aiu|bordo|fior|siepevaso|arcofio|g_rose|fiori)/, .7], [/^(fontana|fonpic|fonmed|fongra|laghetto|obelisco|piazzona|gazebo|pergola)/, 2.4], [/^(st_|sg_|so_|statua|arco$|torreciv|vetta)/, 3], [/^(lamp|lucine|festoni)/, .3], [/^(siep|muret|ferro|stec|panca|dondolo|pozzo|orolpalo|nanetto|bagnouc|viapie|rosone|scacchi|lastra)/, .35], [/^(fiore|cespuglio|tronco|sass)/, .22], [/^(parco|g_italia|g_giappo|g_labirinto|lavanda|girasoli|frutteto|vigneto)/, 3], [/^(albero|ciliegio|acero|pino|cipresso|palma|betulla|abete|larice|castagno)/, .3]];
const bel = {}; export const bello = t => bel[t] ??= (BEL.find(([r]) => r.test(DEF[t]?.era || t)) || [0, 0])[1];
// [peso, fin dove ci si va volentieri, a persona, da quanti abitanti comincia a contare, quando conta in pieno]
const B = { cibo: [1.2, 62, 1, 0, 1], natura: [1, 0, .6, 0, 4], lavoro: [1.1, 84, 1, 2, 6], gioco: [.9, 56, 1, 6, 12], bellezza: [.9, 0, 1, 6, 30], quiete: [.8, 0, 1, 8, 24], energia: [.7, 0, 1, 10, 20], trasporti: [.8, 44, .5, 12, 26], svago: [1, 84, .9, 10, 24], istruzione: [.9, 92, .7, 14, 26], panche: [.5, 26, 1, 14, 24], sicurezza: [.7, 120, .7, 20, 36], salute: [.8, 120, .7, 25, 42], sport: [.7, 84, .25, 22, 40], varieta: [.7, 0, 1, 30, 70], cultura: [.8, 170, .28, 90, 160] };
export const VOCI = Object.keys(B);
// a chi importa di più
const CHI = { bimbo: { gioco: 2, istruzione: 1.5, natura: 1.2, lavoro: 0, energia: .6, panche: 0, sport: .5, trasporti: .5, cultura: .5, varieta: .6 }, ragazzo: { sport: 2, svago: 1.6, trasporti: 1.4, istruzione: 1.1, lavoro: .5, gioco: .3, panche: .2, varieta: 1.3, salute: .7 }, adulto: { lavoro: 1.6, cibo: 1.2, trasporti: 1.1, gioco: .5, panche: .2, istruzione: .6, cultura: 1.1 }, anziano: { panche: 2.4, salute: 1.6, natura: 1.4, quiete: 1.5, bellezza: 1.2, lavoro: 0, gioco: .1, sport: .1, istruzione: .1, svago: .8 } };
// "quanto basta" vale 63; il doppio 86; 100 non si regala
const sazio = x => 1 - exp(-.99 * min(4.2, x)), vic = (d, R) => R ? q1(1.5 - d / R) : 1;
const DIRE = {
  cibo: ['La spesa vicina', 'Qualcosa da mangiare più vicino a casa'], natura: ['Il verde', 'Un po’ di verde sotto casa'], lavoro: ['Il lavoro vicino', 'Un lavoro per tutti'], gioco: ['I giochi', 'Un posto per giocare'], bellezza: ['Le vie belle', 'Vie più belle: fiori, fontane, luci'], quiete: ['La tranquillità', 'Un po’ di silenzio'], energia: ['La corrente', 'Più corrente'], trasporti: ['Muoversi bene', 'Una fermata vicino a casa'], svago: ['Le serate', 'Qualcosa da fare la sera'], istruzione: ['La scuola', 'Una scuola più vicina'], panche: ['Le panchine', 'Una panchina vicino a casa'], sicurezza: ['Sentirsi al sicuro', 'Sentirsi più al sicuro'], salute: ['Il medico vicino', 'Un medico più vicino'], sport: ['Lo sport', 'Un posto per fare sport'], varieta: ['Avere di tutto', 'Qualcosa di nuovo nel quartiere'], cultura: ['L’arte e la musica', 'Un posto per l’arte e la musica'], casa: ['La casa', 'Una casa']
};
export const ama = k => DIRE[k]?.[0] || k, manca = k => DIRE[k]?.[1] || k;
export const passoCon = n => n < 15 ? 'villaggio' : n < 55 ? 'paese' : n < 140 ? 'cittadina' : 'città';

// la città vista da ogni casa: si rifà solo quando qualcosa è cambiato
function guarda(C) {
  const G = new Map(), cel = (x, z) => floor(x / 12) * 1e4 + floor(z / 12), S = {}, P = {}, R = [], CA = [], piu = (k, v) => { S[k] = (S[k] || 0) + v; }; let alb = 0;
  for (const o of C.ogg) {
    if (o.cos != null || o.volo) continue; const d = DEF[o.t]; if (d.tipo === 'animale' || d.tipo === 'cielo' || d.lib && (o.np || 0) < 12) continue; const [w, p] = C.dims(d, o.r), x = o.x + w / 2, z = o.z + p / 2, e = d.era || d.id, v = bello(o.t), al = d.cat === 'natura' && d.tipo !== 'ed' ? /^(fiore|sass|zucca)/.test(o.t) ? .25 : 1 : 0, ve = al + (d.s?.natura || 0) * .45;
    if (v || ve) { const k = cel(x, z); let c = G.get(k); if (!c) G.set(k, c = [0, 0, x, z, 0]); c[0] += v; c[1] += ve; } alb += al; if (d.ab) { CA.push({ o, x, z, n: d.ab * (o.ex || 1) }); continue; }
    const r = RUM[e]; if (r) R.push([x, z, r[0], r[1]]); if (d.tipo === 'ed' && !C.collegato(o) && !d.monte && !d.luogo) continue; const met = (k, n) => { piu(k, n); (P[k] ||= []).push([x, z, max(w, p) / 2]); };
    for (const k in d.s || {}) if (k !== 'natura') met(k, d.s[k]); else piu(k, d.s[k]); if (GIOCO.test(o.t)) met('gioco', d.tipo === 'ed' ? 9 : 3); if (d.cat === 'sport') met('sport', d.s?.svago || 8); if (e === 'casaanz') met('panche', 12); if (/^(panc|dondolo|tavbosco|picnic|gazebo)/.test(o.t)) met('panche', 2); if (CULT[e]) met('cultura', CULT[e]); if (d.p) met('lavoro', d.p);
    if (d.tipo === 'ed') { const t = (G.t ||= []); t.push([x, z, e]); }
  }
  for (const s of C.str.values()) { if (s.t === 'fer' || s.tu) continue; const a = arredo(s), v = (a[2] ? .34 : 0) + (a[0] ? .12 : 0) + (s.t === 'ped' ? .3 : s.t === 'via' ? .2 : 0); if (!v) continue; const x = s.a * 6 + 3, z = s.b * 6 + 3, k = cel(x, z); let c = G.get(k); if (!c) G.set(k, c = [0, 0, x, z, 0]); c[0] += v; if (a[2]) { c[1] += .5; alb += .3; } }
  const fer = C.tipoStr('fer'); piu('natura', alb * .7); piu('trasporti', min(14, C.str.size * .25) + fer * .5);
  for (const h of CA) {
    const v = h.v = {}; for (const k in P) { let m = 0; const Q = P[k], L = B[k]?.[1]; if (!L) continue; for (const q of Q) { const d = hypot(q[0] - h.x, q[1] - h.z) - q[2]; const a = vic(max(0, d), L); if (a > m) { m = a; if (m === 1) break; } } v[k] = m; }
    let b = 0, n = 0; const a0 = floor(h.x / 12), b0 = floor(h.z / 12); for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const c = G.get((a0 + i) * 1e4 + b0 + j); if (!c) continue; const f = abs(i) < 2 && abs(j) < 2 ? 1 : .45; b += c[0] * f; n += c[1] * f; }
    for (let i = 0; i < 8; i++) { const x = floor(h.x + [22, 15, 0, -15, -22, -15, 0, 15][i]), z = floor(h.z + [0, 15, 22, 15, 0, -15, -22, -15][i]); if (acquaA(x, z) !== undefined || H(x, z) < 1) { b += 2; n += 1; break; } } // l'acqua davanti a casa è un regalo
    v.bellezza = b / 13; v.natura = n / 9; let r = 0; for (const q of R) r += q[2] * q1(1.25 - hypot(q[0] - h.x, q[1] - h.z) / q[3]); v.quiete = q1(1 - r * (1 - .35 * min(1, n / 10))); const T = new Set(); for (const q of G.t || []) if (hypot(q[0] - h.x, q[1] - h.z) < 52) T.add(q[2]); v.varieta = T.size / 8;
  }
  return { S, CA, V: C.ver };
}
const DOPO = /^(energia|trasporti|istruzione|sicurezza|salute|sport|cultura)$/, offre = C => { const A = C.aperti(); if (C._vN !== A.size) { C._vN = A.size; C._vS = new Set(CAT.filter(c => !c.raro && !c.lib && (!c.da || A.has(c.id))).flatMap(c => [...Object.keys(c.s || {}).filter(k => c.s[k] >= (/^(energia|trasporti)$/.test(k) ? 9 : 15)), c.cat === 'sport' ? 'sport' : '', CULT[c.era || c.id] > 5 ? 'cultura' : ''])); } return C._vS; };
// i numeri: prima quanto ce n'è per tutti, poi quanto è vicino a ogni casa
function conto(C, D) {
  const ab0 = C.ab(), ab = max(1, ab0 > 80 ? 80 + (ab0 - 80) * .5 : ab0), so = societa(C), gr = .74 + .26 * q1((ab0 - 6) / 130), S = D.S, chi = { gioco: so.bimbi, panche: so.anziani, energia: max(1, ab - 6) }, cap = k => min(3.6, (S[k] || 0) / max(1, (chi[k] ?? ab) * B[k][2] * gr)), T = {}, N = {}, W = {}, lav = so.adulti ? q1(1 - so.disoc / so.adulti * 1.15) : .6;
  for (const k of VOCI) { const [p, , , a, b] = B[k]; W[k] = p * q1((ab0 - a) / max(1, b - a)); if (DOPO.test(k) && !C.libero && !offre(C).has(k)) { if (W[k] > .2) (C._mV ||= new Set()).add(k); W[k] = 0; } else C._mV?.delete(k); if (k === 'gioco' && !so.bimbi || k === 'panche' && !so.anziani) W[k] = 0; T[k] = N[k] = 0; }
  const gente = new Map(); for (const p of C.gente?.() || []) { const L = gente.get(p.casa); L ? L.push(p.eta) : gente.set(p.casa, [p.eta]); }
  for (const h of D.CA) {
    const v = h.v, u = h.u = {}; u.cibo = sazio(cap('cibo') * (.35 + .8 * (v.cibo || 0))); u.natura = sazio(.3 * cap('natura') + .8 * min(3.6, v.natura)); u.lavoro = lav * (.72 + .28 * (v.lavoro || 0)); u.bellezza = sazio(v.bellezza); u.quiete = v.quiete * .95; u.energia = sazio(cap('energia') * 1.15); u.varieta = sazio(v.varieta);
    for (const k of ['gioco', 'trasporti', 'svago', 'istruzione', 'panche', 'sicurezza', 'salute', 'sport', 'cultura']) u[k] = sazio(cap(k) * (.35 + .8 * (v[k] || 0)));
    const L = gente.get(h.o) || ['adulto', 'adulto', 'bimbo'], n = h.n / L.length; let a = 0, b = 0; for (const e of L) { const I = CHI[e] || CHI.adulto; for (const k of VOCI) { const w = W[k] * (I[k] ?? 1) * n; if (!w) continue; T[k] += u[k] * w; N[k] += w; a += u[k] * w; b += w; } } h.tot = b ? a / b : .6;
  }
  const v = []; let a = 0, b = 0; for (const k of VOCI) if (N[k] > 0) { v.push([k, T[k] / N[k], W[k]]); a += T[k]; b += N[k]; } if (ab0 >= 1) v.unshift(['casa', 1, 0]); const B2 = v.filter(x => x[2] > .15).map(x => x[1]).sort((a, b) => a - b), m = b ? a / b : .6, bas = B2.length > 3 ? (B2[0] + B2[1]) / 2 : m, kk = min(1, ab0 / 14), p0 = q1((m * .84 + bas * .16) / .98), cu = D.CA.length ? D.CA.reduce((a, h) => a + h.u.bellezza * .45 + h.u.natura * .3 + h.u.varieta * .25, 0) / D.CA.length : 0, p1 = p0 > .78 ? .78 + (p0 - .78) * q1((cu - .4) / .42) : p0, alto = .84 + .16 * q1((ab0 - 20) / 180), pu = p1 > .7 ? .7 + (p1 - .7) * (alto - .7) / .3 : p1 < .6 ? .6 - (.6 - p1) * .6 : p1;
  return { v, tot: ab0 < 2 ? .6 : .6 * (1 - kk) + pu * kk, so };
}
const meno = (C, L) => L.filter(Boolean).sort((a, b) => C.costo(a) * (1 + C.conta(a.era || a.id)) - C.costo(b) * (1 + C.conta(b.era || b.id)))[0];
// che cosa costruire per una voce
function cosa(C, k, u) {
  const L = CAT.filter(c => c.tipo !== 'animale' && !c.raro && !c.lib && c.tipo !== 'mo' && C.sbloccato(c)), no = c => c.mare || c.monte, con = f => L.filter(c => !no(c) && f(c));
  if (k === 'natura') return u < .45 ? DEF.parco : DEF.albero; if (k === 'panche') return DEF.panca; if (k === 'quiete') return DEF.albero; if (k === 'bellezza') return meno(C, [DEF.aiutonda, DEF.fontana, DEF.fiorc, DEF.arcofio, DEF.gazebo]); if (k === 'lavoro') return meno(C, con(c => c.p > 1 && c.r)); if (k === 'gioco') return meno(C, con(c => GIOCO.test(c.id))); if (k === 'sport') return meno(C, con(c => c.cat === 'sport')); if (k === 'cultura') return meno(C, con(c => CULT[c.era || c.id] > 3)); if (k === 'varieta') return meno(C, con(c => c.tipo === 'ed' && c.p && !C.conta(c.era || c.id))) || meno(C, con(c => c.cat === 'negozi'));
  const F = con(c => c.s?.[k]), G = F.filter(c => c.s[k] >= (/salute|istruzione|sicurezza/.test(k) ? 20 : k === 'svago' ? 8 : 5)); return meno(C, G.length ? G : F);
}
// dentro fa() le cose si contano una volta sola
export function contate(C, fa) { if (Object.hasOwn(C, 'conta')) return fa(); const n = {}; for (const o of C.ogg) { n[o.t] = (n[o.t] || 0) + 1; const e = DEF[o.t].era; if (e && e !== o.t) n[e] = (n[e] || 0) + 1; } C.conta = t => n[t] || 0; try { return fa(); } finally { delete C.conta; } }
export function contento(Citta) {
  const P = Citta.prototype; if (P.umore0) return; P.umore0 = P.umore;
  P.umore = function () {
    const ora = performance.now(), D = this._cD; if (this.um && this.umV === this.ver && ora - this._cT < 3000) return this.um; if (this.um && ora - this._cT < 1100 && this.verF !== this.ver) return this.um; if (!D || D.V !== this.ver || D.n !== this.ogg.length) { this._cD = guarda(this); this._cD.n = this.ogg.length; }
    const r = conto(this, this._cD), s = this.st.sg ||= {}, ab = this.ab(); if (!Number.isFinite(s.u)) { if (ab >= 8) { const v = this.umT; s.u = this.umore0().tot; this.umT = v; } else s.u = r.tot; } if (ab < 2) s.u = r.tot;
    const sc = this.vivi.find(o => DEF[o.t].tipo === 'ed' && DEF[o.t].p && !DEF[o.t].monte && !this.collegato(o)); let cons = null, pg = null, pd = null; for (const [k, v] of r.v.filter(x => x[2] > .1 && x[1] < .8).sort((a, b) => b[2] * (.9 - b[1]) - a[2] * (.9 - a[1]))) { pd = contate(this, () => cosa(this, k, v)); if (pd) { pg = [k, v]; break; } }
    if (sc) cons = { scol: sc, t: 'Serve una strada davanti a una cosa che hai fatto.' }; else if (pg) cons = { d: pd, k: pg[0], t: manca(pg[0]) + '. Prova con: ' + pd.n + '.' };
    this.umV = this.ver; this._cT = ora; return this.um = { v: r.v, tot: q1(s.u), meta: r.tot, cons, k: pg?.[0], H: this._cD.CA };
  };
  // il tempo: chi sta meglio se ne accorge in mezzo minuto, a peggiorare ci vogliono giorni
  P.respira = function (dt) { const u = this.umore(), s = this.st.sg; if (!s || !Number.isFinite(s.u)) return; const d = u.meta - s.u; if (d > 0) s.u += min(d, dt * (.0008 + d * .03)); else if (d < 0) s.u -= min(-d, dt * .06 / GIORNO); u.tot = q1(s.u); };
  // dove manca, dove c'è: le case, dalla meno contenta alla più contenta di quella cosa
  P.doveManca = function (k) { return (this.umore().H || []).filter(h => h.u && this.ogg.includes(h.o)).sort((a, b) => a.u[k] - b.u[k]); };
  // il punto più bello dell'isola, lungo una strada
  P.viaBella = function () { let m = 0, r = null; const M = new Map(), c = (x, z) => x * 1e4 + z; for (const o of this.ogg) { const v = bello(o.t); if (v && o.cos == null) { const k = c(floor(o.x / 12), floor(o.z / 12)); M.set(k, (M.get(k) || 0) + v); } } for (const s of this.str.values()) { if (s.t === 'fer' || s.tu || s.l) continue; const a = floor((s.a * 6 + 3) / 12), b = floor((s.b * 6 + 3) / 12), ar = arredo(s); let v = ar[2] ? 1.5 : 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) v += min(7, M.get(c(a + i, b + j)) || 0) * (i || j ? .5 : 1); if (v > m) { m = v; r = s; } } return r && { s: r, v: m, x: r.a * 6 + 3, z: r.b * 6 + 3 }; };
}
