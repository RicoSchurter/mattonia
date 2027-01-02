// La regia: quando premi "Guarda" la camera segue la scena da sola, con inquadrature che cambiano. Trascini e comandi tu; dopo un po' riprende.
// Qui vivono anche il cartellino "Guarda" con la sua X e il fumetto di chi parla.
const PI = Math.PI, { min, max, abs, hypot, sin, cos, random, floor, exp } = Math, cl = (v, a, b) => v < a ? a : v > b ? b : v, ang = (a, b) => ((a - b) % (PI * 2) + PI * 3) % (PI * 2) - PI, rnd = (a, b) => a + random() * (b - a), $ = i => document.getElementById(i);
const CSS = `#evg{padding:6px!important;gap:4px!important}#evgo{display:flex;align-items:center;gap:12px;text-align:left;background:none;min-height:48px;padding:0 0 0 12px;line-height:1.2;font-size:16px}#evgo b{flex:none;background:var(--ink);color:#fff;border-radius:12px;padding:11px 15px;font-weight:600}.evx{flex:none;width:44px;height:44px;border-radius:13px;background:#eef2f6;font-size:25px;line-height:1;padding:0;display:grid;place-items:center;color:var(--ink);font-weight:500;cursor:pointer}.evx:active,#evgo:active b{transform:translateY(2px)}body.giu:not(.reg) #evg:not([hidden]){display:flex!important;bottom:auto;top:calc(74px + var(--st))}
html:has(#zcard:not([hidden])) body:not(.giu) :is(#evg,#rzg){bottom:calc(232px + var(--sb))}
body:is(.reg,.pg) #sgc{bottom:auto;top:calc(130px + var(--st))}
#rzg .evx{margin-left:-4px}#cart .evx{position:absolute;right:-10px;top:-14px;background:#fff;border-radius:50%;box-shadow:0 2px 8px #0004;z-index:2}
#reg{position:fixed;left:12px;right:12px;bottom:calc(14px + var(--sb));max-width:440px;margin:auto;background:#fff;border-radius:22px;padding:9px 9px 11px;display:none;box-shadow:0 5px 0 #0002;z-index:4}body.reg #reg{display:block}#reg div{display:flex;align-items:center;gap:8px}#reg span{flex:1;padding-left:9px;font-size:18px;font-weight:600;line-height:1.2}#reg .bt{margin-top:8px}body.reg :is(#barra,#rich,#slot,#fel,#fum,#menub,#evg,#altra,#torna,#joy,#salta,#pgb,#quart,#isn,#zcard,.cassa,#orab){display:none!important}
#dic{position:fixed;left:0;top:0;background:#fff;border-radius:16px;padding:9px 14px;font-size:17px;font-weight:500;line-height:1.2;pointer-events:none;max-width:min(250px,72vw);width:max-content;text-align:center;box-shadow:0 3px 12px #0003;z-index:3;opacity:0;transition:opacity .15s;will-change:transform}#dic.su{opacity:1}#dic::after{content:"";position:absolute;left:calc(50% + var(--f,0px));bottom:-6px;width:13px;height:13px;background:#fff;transform:translateX(-50%) rotate(45deg);border-radius:2px}body:has(#foglio.su) #dic,body:is(.cos,.pos,.int,.arr) #dic{opacity:0}
@media (orientation:landscape) and (max-height:520px){#reg{left:auto;right:12px;bottom:10px;width:min(360px,46vw);margin:0}body #evg{max-width:min(400px,46vw)}body.giu:not(.reg) #evg:not([hidden]){top:calc(10px + var(--st));left:50%;transform:translateX(-50%)}}`;
const NOMI = { polizia: 'In pattuglia', motop: 'Sulla moto', pompa: 'Con i pompieri' };
// i modi di guardare: distanza, altezza, durata
const MODI = { insieme: { d: 19, rx: .5, s: 7 }, dietro: { d: 20, rx: .38, s: 6 }, davanti: { d: 19, rx: .34, s: 5.5 }, fianco: { d: 21, rx: .4, s: 6 }, alto: { d: 46, rx: .88, s: 5 }, altro: { d: 24, rx: .42, s: 6.5 }, fermo: { d: 27, rx: .46, s: 9 }, largo: { d: 42, rx: .58, s: 8 } };

import { DEF } from './dati.js'; import { posti } from './strade.js';
// gli alberelli lungo la strada, casella per casella (si ricordano finché la città non cambia)
const AS = new WeakMap(), alberelli = (G, s) => { let q = AS.get(s); if (!q || q.v !== G.ver) AS.set(s, q = { v: G.ver, L: s.t === 'fer' || s.tu ? [] : posti(s, G.maschera(s)).filter(p => p.k === 'a').map(p => [s.a * 6 + p.x, s.b * 6 + p.z]) }); return q.L; };
// una casa o la chioma di un albero davanti agli occhi?
const ALB = /^(albero|ciliegio|acero|pino|betulla|palma|cipresso|quercia|salice|ulivo|melo|limone|abete)/;
export function copre(G, x, y, z) { if (G.cima(x, z) > y - .3) return true; const s = G.strA(x, z); if (s && y > s.y + 1.2 && y < s.y + 4.9) for (const [p, q] of alberelli(G, s)) if (hypot(x - p, z - q) < 1.15) return true; for (const [a, b] of [[0, 0], [1.9, 0], [-1.9, 0], [0, 1.9], [0, -1.9]]) { const o = G.chi.get((floor(x + a) + 50000) * 100000 + floor(z + b) + 50000); if (o && !o.volo && ALB.test(o.t) && y > o.y + 1.4 && y < o.y + 8.2) { const d = DEF[o.t]; if (hypot(x - o.x - d.W / 2, z - o.z - d.D / 2) < 2.5) return true; } } return false; }
export class Regia {
  constructor(k, q) {
    Object.assign(this, { k, q, EV: q.EV, on: 0, zitta: null, t: 0 }); const st = k.el('style'); st.textContent = CSS; document.head.append(st); const b = this.b = k.el('div'), r = k.el('div'), x = k.el('button', 'evx', '×'); b.id = 'reg'; x.id = 'regx'; this.tx = k.el('span'); x.setAttribute('aria-label', 'Chiudi'); x.onclick = () => this.chiudi(); r.append(this.tx, x); this.bo = k.bott('Sali in pattuglia', () => this.sali(), 'bl'); b.append(r, this.bo); const d = this.d = k.el('div'); d.id = 'dic'; document.body.append(b, d);
    const ex = $('evx'); if (ex) ex.onclick = () => { this.zitta = this.EV.ev; $('evg').hidden = true; }; this.X('rzg', e => { e.hidden = true; });
    // chi guarda può salire sul mezzo che interviene
    const mz = k.MZ, g0 = (Object.getOwnPropertyDescriptor(mz, 'elenco') || Object.getOwnPropertyDescriptor(Object.getPrototypeOf(mz), 'elenco')).get, me = this; Object.defineProperty(mz, 'elenco', { configurable: true, get() { const L = g0.call(mz), V = me.EV?.vei || []; for (const m of V) if (!m.man && !m.torna || m === me.su) { m.ide ||= 'ev' + (me.ide = (me.ide || 0) + 1); L.push({ id: m.ide, nome: NOMI[m.t] || 'Soccorsi', x: m.x, y: m.y < -20 ? m.y + 60 : m.y, z: m.z, ry: m.ry, d: m.t === 'pompa' ? 10 : 8, h: 4.7 }); } return L; } });
  }
  // una X grande su ogni cartellino che non l'aveva
  X(id, f) { const e = typeof id === 'string' ? $(id) : id; if (!e || e.querySelector('.evx')) return; const x = this.k.el('span', 'evx', '×'); x.setAttribute('role', 'button'); x.setAttribute('aria-label', 'Chiudi'); for (const n of ['pointerdown', 'pointerup']) x.addEventListener(n, v => v.stopPropagation()); x.onclick = v => { v.stopPropagation(); v.preventDefault(); f(e); }; e.append(x); }
  // il cartellino "Guarda": si vede poco, si chiude e non torna più per quell'evento
  cartello(libero) { const e = this.EV.ev, v = this.q.vista; if (!e || !libero || this.on || e.muto || e === this.zitta || v !== 'isola' && v !== 'cammina') return null; const g = this.EV.guida; if (!g) return null; if (e.ri && !e.ri2) { e.ri2 = 1; e.tg = e.t; } e.tg ??= e.t; return e.t - e.tg < 24 ? g : null; }

  apri() {
    const e = this.EV.ev, { k, q } = this; if (!e || this.on) return; const v = q.vista; k.chiudi(); this.prima = { v, d: k.C.d, rx: k.C.rx }; if (v !== 'isola') q.cambiaVista('isola'); q.fermaVolo(); this.on = 1; this.e = e; this.nAl = 0; this.coda = 3.2; this.sh = null; this.mano = 0; this.h = 0; this.taglio = 1; const C = k.C; C.vx = C.vz = 0; C.sg = C.sr = 0; this.ry = C.ry; this.rx = C.rx; this.dd = C.d; this.v0 = { x: C.x, z: C.z, y: C.y, t: 0 }; this.ult = null; this.ul = null; document.body.classList.add('reg'); k.snd.clac?.(0, .5); this.testi();
  }
  esce() { this.on = 0; this.su = null; if (this.e === this.EV.ev) this.zitta = this.e; document.body.classList.remove('reg'); }
  chiudi() { if (!this.on) return; const { k, q } = this, p = this.prima, C = k.C; this.esce(); if (q.vista === 'mezzo') q.cambiaVista('isola'); C.sg = C.sr = 0; if (p.v === 'cammina') { k.PG.resta = 1; return q.cambiaVista('cammina'); } k.vola(C.x, C.z, max(46, min(90, p.d)), undefined, 1.3, cl(p.rx, .45, .8)); }
  sali() { const { k, q } = this; if (q.vista === 'mezzo') return this.scena(); const m = this.mezzo(); if (!m) return; this.su = m; void k.MZ.elenco; k.sali(m.ide); document.body.classList.add('reg'); this.testi(); }
  scena() { this.q.cambiaVista('isola'); this.su = null; this.sh = null; this.taglio = 1; this.ult = null; document.body.classList.add('reg'); this.testi(); }
  mezzo() { return (this.EV.vei || []).find(m => !m.man && !m.torna && !(m.t === 'pompa' && m.ferma)) || null; }
  testi() { const e = this.EV.ev, g = e === this.e && e?.g, t0 = g ? g.t : 'Tutto a posto'; if (this.tx.textContent !== t0) this.tx.textContent = t0; const su = this.q.vista === 'mezzo', m = this.mezzo(), t = su ? 'Torna alla scena' : m ? (m.t === 'pompa' ? 'Sali con i pompieri' : m.t === 'motop' ? 'Sali sulla moto' : 'Sali in pattuglia') : ''; if (this.bo.hidden !== !t) this.bo.hidden = !t; if (t && this.bo.textContent !== t) this.bo.textContent = t; }

  // chi si guarda adesso
  sog() {
    const e = this.EV.ev; if (!e || e !== this.e) return this.ul; let S; if (e.sog) S = e.sog().filter(Boolean); else { const g = e.g?.a || e.g, m = this.EV.vei.find(m => m.sir && !m.ferma && !m.man); if (!g) return this.ul; const y = this.k.G.suolo(g.x, g.z), p = { x: g.x, z: g.z, y: e.q && e.q.length > 2 ? max(y, e.q[1] - 3) : g.y ?? y, ry: e.g.ry ?? g.ry ?? 0, sta: 1 }; S = m ? [p, m] : [p]; } if (S.length) this.ul = S; return this.ul;
  }
  // il punto si vede, o c'è una casa in mezzo?
  vede(x, y, z, ry, rx, d) { const G = this.k.G, s = sin(ry) * cos(rx), c = cos(ry) * cos(rx), u = sin(rx); for (let i = 1; i <= 11; i++) { const l = 2 + (d - 2) * i / 11 * .96; if (copre(G, x + s * l, y + u * l, z + c * l)) return false; } return true; }
  pulito(x, y, z, ry, rx, d) { for (let r = rx; r < 1.25; r += .12) if (this.vede(x, y, z, ry, r, d)) return r; return 1.25; }
  punto(S, sh) { const a = S[0], b = S[1], y = q => (q.y < -20 ? q.y + 60 : q.y) + (q.sta ? 2 : 1.3); let p = a, u = null; if (sh.q === 'altro' && b) p = b; else if (b && sh.q === 'insieme' && hypot(a.x - b.x, a.z - b.z) < 30) u = b; return u ? { p, x: (a.x + u.x) / 2, z: (a.z + u.z) / 2, y: (y(a) + y(u)) / 2, l: hypot(a.x - u.x, a.z - u.z) } : { p, x: p.x, z: p.z, y: y(p), l: 0 }; }
  nuova(S) {
    const a = S[0], b = S[1], pat = b?.L && !a.sta && this.EV.ev?.fase === 'fuga' && (!this.nAl || this.nAl > 2); this.nAl = pat ? 1 : (this.nAl || 0) + (b?.L ? 1 : 0); const L = pat ? ['altro'] : a.sta ? (b ? [this.sh?.q === 'altro' ? 'fermo' : 'altro'] : ['fermo', 'largo']) : this.EV.ev?.fase === 'presa' ? ['fermo', 'davanti'] : ['insieme', 'dietro', 'davanti', 'fianco', 'insieme', 'alto'].concat(b && b.L ? ['altro', 'altro'] : []), pr = this.sh?.q, z = this.k.cam().aspect < .8 ? 1.22 : 1; let m = null, v = 1e9;
    for (let i = 0; i < 14; i++) { const q = L[floor(random() * L.length)], M = MODI[q], p = this.punto(S, { q }), h = p.p.ry ?? 0, d = (M.d + p.l * 1.05) * z, lato = random() < .5 ? 1 : -1, rel = ['dietro', 'davanti', 'fianco', 'altro'].includes(q), of = q === 'dietro' ? PI + rnd(.1, .4) * lato : q === 'davanti' ? rnd(.25, .6) * lato : q === 'fianco' ? 1.5 * lato : q === 'altro' ? PI + rnd(.25, .8) * lato : 0, ry = rel ? h + of : a.sta ? a.ry + rnd(-.7, .7) : this.ry + rnd(-.9, .9), rx = this.pulito(p.x, p.y, p.z, ry, M.rx, d), fx = p.x + sin(ry) * 5, fz = p.z + cos(ry) * 5, w = (rx - M.rx) * 9 + (this.k.G.cima(fx, fz) > p.y + 1.5 ? 2.2 : 0) + (this.vede(fx, p.y - .6, fz, ry, rx, d - 4) ? 0 : 1.6) + (q === pr ? 4 : 0) + abs(ang(ry, this.ry)) * .6 + random() * 2; if (w < v) { v = w; m = { q, d, rx: M.rx, of, ry, rel, t: 0, s: M.s * rnd(.85, 1.25), dr: rnd(.03, .07) * lato }; } }
    const p = this.punto(S, m), C = this.k.C, ry = m.rel ? (p.p.ry ?? 0) + m.of : m.ry, cut = this.sh && (hypot(p.x - C.x, p.z - C.z) > 30 || abs(ang(ry, this.ry)) > 1.5); this.sh = m; this.h = p.p.ry ?? 0; this.rt = this.pulito(p.x, p.y, p.z, ry, m.rx, m.d); this.tv = .3; if (cut) { this.ry = ry; this.rx = this.rt; this.dd = m.d; this.v0 = null; this.px = p.x; this.pz = p.z; this.py = p.y; }
    // tornando da un mezzo si ricomincia già sul posto
    else if (this.taglio && this.px !== undefined && !this.v0) { this.px = p.x; this.pz = p.z; this.py = p.y; } this.taglio = 0;
  }
  passo(dt) {
    this.t += dt; this.fumetto(); if (!this.on) return; const { k, q } = this, C = k.C, e = this.EV.ev, B = document.body.classList; if (k.sel || B.contains('cos') || B.contains('pos')) return this.esce(); B.add('reg'); if ((this.tt = (this.tt || 0) - dt) < 0) { this.tt = .3; this.testi(); }
    if (e !== this.e && (this.coda -= dt) < 0) return this.chiudi(); if (q.vista === 'mezzo') { if (!this.su || !this.EV.vei.includes(this.su) || e !== this.e || (this.fer = this.su.ferma ? (this.fer || 0) + dt : 0) > 2.5) this.scena(); return; } if (q.vista !== 'isola') return this.esce();
    if (!(dt > 0)) return; const S = this.sog(); if (!S?.length) return this.chiudi(); q.fermaVolo();
    // il dito comanda: gira, alza, avvicina. Dopo qualche secondo la regia riprende
    if (C.sg || C.sr) { this.ry += C.sg; this.rx = cl(this.rx + C.sr * .9, .16, 1.35); C.sg = C.sr = 0; this.mano = 7; } else if (this.ult && (abs(C.d - this.ult[0]) > .01 || abs(C.ry - this.ult[1]) > .0005 || abs(C.rx - this.ult[2]) > .0005)) { this.dd = C.d; this.ry = C.ry; this.rx = C.rx; this.mano = 7; } if (this.mano > 0) this.mano -= dt;
    let sh = this.sh; if (!sh || this.mano <= 0 && ((sh.t += dt) > sh.s || sh.male > 1.2 || !this.nAl && S[1]?.L && !S[0].sta && sh.t > 1.5)) { this.nuova(S); sh = this.sh; } const p = this.punto(S, sh), man = this.mano > 0;
    this.h += ang(p.p.ry ?? 0, this.h) * min(1, dt * 1.1); if (!man) { if (!sh.rel) sh.ry += sh.dr * dt; const ry = sh.rel ? this.h + sh.of : sh.ry; this.ry += ang(ry, this.ry) * (1 - exp(-dt * 1.3)); if ((this.tv -= dt) < 0) { this.tv = .28; this.rt = this.pulito(p.x, p.y, p.z, this.ry, sh.rx, sh.d); sh.male = this.rt > 1.05 ? (sh.male || 0) + .28 : 0; } this.rx += cl(this.rt - this.rx, -dt * .35, dt * 1.5); this.dd += (sh.d + max(0, p.l - 8) * .2 - this.dd) * (1 - exp(-dt * 1.4)); }
    const v = this.v0; if (v) { v.t = min(1, v.t + dt / 1.3); const u = v.t * v.t * (3 - 2 * v.t); this.px = v.x + (p.x - v.x) * u; this.pz = v.z + (p.z - v.z) * u; this.py = v.y + (p.y - v.y) * u; if (v.t >= 1) this.v0 = null; } else { const f = 1 - exp(-dt * 5.5); this.px += (p.x - this.px) * f; this.pz += (p.z - this.pz) * f; this.py += (p.y - this.py) * (1 - exp(-dt * 3)); }
    C.x = this.px; C.z = this.pz; C.y = this.py; C.d = this.dd; C.ry = this.ry; C.rx = this.rx; C.vx = C.vz = 0; this.ult = [C.d, C.ry, C.rx];
  }
  // toccare durante la regia: solo le cose della scena
  tocca(x, y) { if (!this.on) return false; this.EV.tocca(x, y, this.k.sch); return true; }

  // ---- il fumetto ----
  dice(a, t, s = 2.6, su = 3.1) { this.fm = { a, t, f: this.t + s, su, pg: 1 }; }
  fumetto() {
    const d = this.d, q = this.EV.ev?.dic; if (q && q !== this.fq) { this.fq = q; if (!this.fm?.pg) this.fm = { a: q.a, t: q.t, f: this.t + (q.f - q.d), su: 3.1 }; } const m = this.fm; if (!m) return; if (this.t > m.f || m.a.morto) { this.fm = null; d.classList.remove('su'); return; }
    const a = m.a, s = this.k.sch(a.x, (a.y < -20 ? a.y + 60 : a.y) + m.su * (a.sc || 1), a.z), cp = this.k.cam().position, l = hypot(cp.x - a.x, cp.y - a.y, cp.z - a.z), W = innerWidth; if (!(s[2] < 1 && s[0] > -20 && s[0] < W + 20 && s[1] > 40 && s[1] < innerHeight - 60 && l < (this.on ? 80 : 70))) { d.classList.remove('su'); return; } if (d.textContent !== m.t) { d.textContent = m.t; this.lw = d.offsetWidth; } const h = (this.lw || d.offsetWidth) / 2, x = cl(s[0], h + 8, W - h - 8); d.style.setProperty('--f', Math.round(cl(s[0] - x, -h + 16, h - 16)) + 'px'); d.style.transform = `translate(${Math.round(x)}px,${Math.round(s[1])}px) translate(-50%,-100%)`; d.classList.add('su');
  }
}
