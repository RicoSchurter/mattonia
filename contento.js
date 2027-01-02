// Contento: quanto si sta bene qui. Conta quello che c'è su TUTTA l'isola, mai dove sta: le zone le decide lui (02.01.2027).
// Un numero solo (72 su 100 è già una bella città) e una cosa sola che manca di più. Chi vive qui è paziente: si sale in fretta, si scende piano.
import { DEF, CAT } from './dati.js'; import { societa } from './comune.js'; import { arredo } from './strade.js'; 
const { min, max, exp, floor } = Math, q1 = v => v < 0 ? 0 : v > 1 ? 1 : v, GIORNO = 1090;
const GIOCO = /^(parcogiochi|g_(scivolo|altalena|bilico|sabbia|molla)|ludoteca|giostra|labirinto|autoscontri)$/, CULT = { museo: 14, gallarte: 12, teatro: 14, opera: 18, biblioteca: 10, acquario: 8, planetario: 10, concerti: 14, castello: 10, rovine: 5, tempio: 6, torreciv: 5, universita: 14, stelle: 7, cinema: 4, libri: 3 };
// quanto è bella una cosa da vedere passando
const BEL = [[/^(aiu|bordo|fior|siepevaso|arcofio|g_rose|fiori)/, .7], [/^(fontana|fonpic|fonmed|fongra|laghetto|obelisco|piazzona|gazebo|pergola)/, 2.4], [/^(st_|sg_|so_|statua|arco$|torreciv|vetta)/, 3], [/^(lamp|lucine|festoni)/, .3], [/^(siep|muret|ferro|stec|panca|dondolo|pozzo|orolpalo|nanetto|bagnouc|viapie|rosone|scacchi|lastra)/, .35], [/^(fiore|cespuglio|tronco|sass)/, .22], [/^(parco|g_italia|g_giappo|g_labirinto|lavanda|girasoli|frutteto|vigneto)/, 3], [/^(albero|ciliegio|acero|pino|cipresso|palma|betulla|abete|larice|castagno)/, .3]];
const bel = {}; export const bello = t => bel[t] ??= (BEL.find(([r]) => r.test(DEF[t]?.era || t)) || [0, 0])[1];
// [peso, a persona, da quanti abitanti comincia a contare, quando conta in pieno]
const B = { cibo: [1.2, 1, 0, 1], natura: [1, .6, 0, 4], lavoro: [1.1, 1, 2, 6], gioco: [.9, 1, 6, 12], bellezza: [.9, 1, 6, 30], energia: [.7, 1, 10, 20], trasporti: [.8, .5, 12, 26], svago: [1, .9, 10, 24], istruzione: [.9, .7, 14, 26], panche: [.5, 1, 14, 24], sicurezza: [.7, .7, 20, 36], salute: [.8, .7, 25, 42], sport: [.7, .25, 22, 40], varieta: [.7, 1, 30, 70], cultura: [.8, .28, 90, 160] };
export const VOCI = Object.keys(B);
// a chi importa di più
const CHI = { bimbo: { gioco: 2, istruzione: 1.5, natura: 1.2, lavoro: 0, energia: .6, panche: 0, sport: .5, trasporti: .5, cultura: .5, varieta: .6 }, ragazzo: { sport: 2, svago: 1.6, trasporti: 1.4, istruzione: 1.1, lavoro: .5, gioco: .3, panche: .2, varieta: 1.3, salute: .7 }, adulto: { lavoro: 1.6, cibo: 1.2, trasporti: 1.1, gioco: .5, panche: .2, istruzione: .6, cultura: 1.1 }, anziano: { panche: 2.4, salute: 1.6, natura: 1.4, bellezza: 1.2, lavoro: 0, gioco: .1, sport: .1, istruzione: .1, svago: .8 } };
// "quanto basta" vale 63; il doppio 86; 100 non si regala
const sazio = x => 1 - exp(-.99 * min(4.2, x));
const DIRE = {
  cibo: ['La buona cucina', 'Più posti dove mangiare'], natura: ['Il verde', 'Un po’ più di verde'], lavoro: ['Il lavoro', 'Un lavoro per tutti'], gioco: ['I giochi', 'Un posto per giocare'], bellezza: ['L’isola bella', 'Fiori, fontane e luci'], energia: ['La corrente', 'Più corrente'], trasporti: ['Muoversi bene', 'Muoversi meglio'], svago: ['Le serate', 'Qualcosa da fare la sera'], istruzione: ['La scuola', 'Più posto a scuola'], panche: ['Le panchine', 'Qualche panchina'], sicurezza: ['Sentirsi al sicuro', 'Sentirsi più al sicuro'], salute: ['La salute', 'Più medici'], sport: ['Lo sport', 'Un posto per fare sport'], varieta: ['Avere di tutto', 'Qualcosa di nuovo'], cultura: ['L’arte e la musica', 'Un posto per l’arte e la musica'], casa: ['La casa', 'Una casa']
};
export const ama = k => DIRE[k]?.[0] || k, manca = k => DIRE[k]?.[1] || k;
export const passoCon = n => n < 15 ? 'villaggio' : n < 55 ? 'paese' : n < 140 ? 'cittadina' : 'città';

// che cosa c'è sull'isola: si rifà solo quando qualcosa è cambiato. La distanza non conta mai
function guarda(C) {
  const S = {}, O = {}, T = new Set(), CA = [], piu = (k, v) => { S[k] = (S[k] || 0) + v; }; let alb = 0, bel = 0, ver = 0, ned = 0;
  for (const o of C.ogg) {
    if (o.cos != null || o.volo) continue; const d = DEF[o.t]; if (d.tipo === 'animale' || d.tipo === 'cielo' || d.lib && (o.np || 0) < 12) continue; const e = d.era || d.id, v = bello(o.t), al = d.cat === 'natura' && d.tipo !== 'ed' ? /^(fiore|sass|zucca)/.test(o.t) ? .25 : 1 : 0;
    bel += v; ver += al + (d.s?.natura || 0) * .45; alb += al; if (v > 1) (O.bellezza ||= []).push(o); if (d.ab) { CA.push({ o, n: d.ab * (o.ex || 1) }); continue; }
    if (d.tipo === 'ed' && !C.collegato(o) && !d.monte && !d.luogo) continue; const met = (k, n) => { piu(k, n); (O[k] ||= []).push(o); };
    for (const k in d.s || {}) met(k, d.s[k]); if (GIOCO.test(o.t)) met('gioco', d.tipo === 'ed' ? 9 : 3); if (d.cat === 'sport') met('sport', d.s?.svago || 8); if (e === 'casaanz') met('panche', 12); if (/^(panc|dondolo|tavbosco|picnic|gazebo)/.test(o.t)) met('panche', 2); if (CULT[e]) met('cultura', CULT[e]); if (d.p) met('lavoro', d.p); if (d.tipo === 'ed') { ned++; T.add(e); (O.varieta ||= []).push(o); }
  }
  for (const s of C.str.values()) { if (s.t === 'fer' || s.tu) continue; const a = arredo(s); bel += (a[2] ? .34 : 0) + (a[0] ? .12 : 0) + (s.t === 'ped' ? .3 : s.t === 'via' ? .2 : 0); if (a[2]) { ver += .5; alb += .3; } }
  piu('natura', alb * .7); piu('trasporti', min(14, C.str.size * .25) + C.tipoStr('fer') * .5); return { S, O, CA, T: T.size, bel, ver, ned, V: C.ver };
}
const DOPO = /^(energia|trasporti|istruzione|sicurezza|salute|sport|cultura)$/, offre = C => { const A = C.aperti(); if (C._vN !== A.size) { C._vN = A.size; C._vS = new Set(CAT.filter(c => !c.raro && !c.lib && (!c.da || A.has(c.id))).flatMap(c => [...Object.keys(c.s || {}).filter(k => c.s[k] >= (/^(energia|trasporti)$/.test(k) ? 9 : 15)), c.cat === 'sport' ? 'sport' : '', CULT[c.era || c.id] > 5 ? 'cultura' : ''])); } return C._vS; };
// i numeri: quanto ce n'è, per quanta gente
function conto(C, D) {
  const ab0 = C.ab(), ab = max(1, ab0 > 80 ? 80 + (ab0 - 80) * .5 : ab0), so = societa(C), gr = .74 + .26 * q1((ab0 - 6) / 130), S = D.S, chi = { gioco: so.bimbi, panche: so.anziani, energia: max(1, (ab - 6) * .85 + D.ned * .4) }, den = k => max(1, (chi[k] ?? ab) * B[k][1] * gr), cap = k => min(3.6, (S[k] || 0) / den(k)), T = {}, N = {}, W = {}, lav = so.adulti ? q1(1 - so.disoc / so.adulti * 1.15) : .6;
  for (const k of VOCI) { const [p, , a, b] = B[k]; W[k] = p * q1((ab0 - a) / max(1, b - a)); if (DOPO.test(k) && !C.libero && !offre(C).has(k)) { if (W[k] > .2) (C._mV ||= new Set()).add(k); W[k] = 0; } else C._mV?.delete(k); if (k === 'gioco' && !so.bimbi || k === 'panche' && !so.anziani) W[k] = 0; T[k] = N[k] = 0; }
  const gente = new Map(); for (const p of C.gente?.() || []) { const L = gente.get(p.casa); L ? L.push(p.eta) : gente.set(p.casa, [p.eta]); }
  const n1 = max(4, ab0), u = { lavoro: lav * .98, bellezza: sazio(.2 * D.bel / n1 ** .68), varieta: sazio(.3 * D.T / n1 ** .46), energia: sazio(cap('energia') * 1.15), natura: sazio(.3 * cap('natura') + .8 * min(3.6, .28 * D.ver / n1 ** .62)) }; for (const k of VOCI) u[k] ??= sazio(cap(k) * 1.08);
  for (const h of D.CA) {
    const L = gente.get(h.o) || ['adulto', 'adulto', 'bimbo'], n = h.n / L.length; for (const e of L) { const I = CHI[e] || CHI.adulto; for (const k of VOCI) { const w = W[k] * (I[k] ?? 1) * n; if (!w) continue; T[k] += u[k] * w; N[k] += w; } }
  }
  const v = []; let a = 0, b = 0; for (const k of VOCI) if (N[k] > 0) { v.push([k, T[k] / N[k], W[k]]); a += T[k]; b += N[k]; } if (ab0 >= 1) v.unshift(['casa', 1, 0]); const B2 = v.filter(x => x[2] > .15).map(x => x[1]).sort((a, b) => a - b), m = b ? a / b : .6, bas = B2.length > 3 ? (B2[0] + B2[1]) / 2 : m, kk = min(1, ab0 / 14), p0 = q1((m * .84 + bas * .16) / .98), cu = u.bellezza * .45 + u.natura * .3 + u.varieta * .25, p1 = p0 > .78 ? .78 + (p0 - .78) * q1((cu - .4) / .42) : p0, alto = .84 + .16 * q1((ab0 - 20) / 180), pu = p1 > .7 ? .7 + (p1 - .7) * (alto - .7) / .3 : p1 < .6 ? .6 - (.6 - p1) * .6 : p1;
  C._den = den; return { v, tot: ab0 < 2 ? .6 : .6 * (1 - kk) + pu * kk, so };
}
const meno = (C, L) => L.filter(Boolean).sort((a, b) => C.costo(a) * (1 + C.conta(a.era || a.id)) - C.costo(b) * (1 + C.conta(b.era || b.id)))[0];
// che cosa costruire per una voce
function cosa(C, k, u) {
  const L = CAT.filter(c => c.tipo !== 'animale' && !c.raro && !c.lib && c.tipo !== 'mo' && C.sbloccato(c)), no = c => c.mare || c.monte, con = f => L.filter(c => !no(c) && f(c));
  if (k === 'natura') return u < .45 ? DEF.parco : DEF.albero; if (k === 'panche') return DEF.panca; if (k === 'bellezza') return meno(C, [DEF.aiutonda, DEF.fontana, DEF.fiorc, DEF.arcofio, DEF.gazebo]); if (k === 'lavoro') return meno(C, con(c => c.p > 1 && c.r)); if (k === 'gioco') return meno(C, con(c => GIOCO.test(c.id))); if (k === 'sport') return meno(C, con(c => c.cat === 'sport')); if (k === 'cultura') return meno(C, con(c => CULT[c.era || c.id] > 3)); if (k === 'varieta') return meno(C, con(c => c.tipo === 'ed' && c.p && !C.conta(c.era || c.id))) || meno(C, con(c => c.cat === 'negozi'));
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
    this.umV = this.ver; this._cT = ora; return this.um = { v: r.v, tot: q1(s.u), meta: r.tot, cons, k: pg?.[0] };
  };
  // il tempo: chi sta meglio se ne accorge in mezzo minuto, a peggiorare ci vogliono giorni
  P.respira = function (dt) { const u = this.umore(), s = this.st.sg; if (!s || !Number.isFinite(s.u)) return; const d = u.meta - s.u; if (d > 0) s.u += min(d, dt * (.0008 + d * .03)); else if (d < 0) s.u -= min(-d, dt * .06 / GIORNO); u.tot = q1(s.u); };
  // le cose dell'isola che fanno contenti per quella voce
  P.doveC = function (k) { this.umore(); const L = (this._cD?.O[k] || []).filter(o => this.ogg.includes(o) && !o.volo); return L.sort((a, b) => b.id - a.id); };
  // quante ne servono ancora di una cosa, per quanta gente c'è: dove metterle lo decide lui
  P.quante = function (k, d) { this.umore(); const s = k === 'sport' && d.cat === 'sport' ? d.s?.svago || 8 : k === 'cultura' ? CULT[d.era || d.id] : d.s?.[k]; if (!s || !this._den || /natura|bellezza|varieta|lavoro|panche|gioco/.test(k)) return 1; return max(1, min(20, Math.ceil((.95 * this._den(k) - (this._cD.S[k] || 0)) / s))); };
  // che cosa costruire per una voce qualsiasi
  P.perVoce = function (k) { const v = this.umore().v.find(x => x[0] === k); return contate(this, () => cosa(this, k, v ? v[1] : 1)) || null; };
  // il punto più bello dell'isola, lungo una strada
  P.viaBella = function () { let m = 0, r = null; const M = new Map(), c = (x, z) => x * 1e4 + z; for (const o of this.ogg) { const v = bello(o.t); if (v && o.cos == null) { const k = c(floor(o.x / 12), floor(o.z / 12)); M.set(k, (M.get(k) || 0) + v); } } for (const s of this.str.values()) { if (s.t === 'fer' || s.tu || s.l) continue; const a = floor((s.a * 6 + 3) / 12), b = floor((s.b * 6 + 3) / 12), ar = arredo(s); let v = ar[2] ? 1.5 : 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) v += min(7, M.get(c(a + i, b + j)) || 0) * (i || j ? .5 : 1); if (v > m) { m = v; r = s; } } return r && { s: r, v: m, x: r.a * 6 + 3, z: r.b * 6 + 3 }; };
}
