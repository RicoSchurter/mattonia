// Le strade, rifatte (Rico, 02.01.2027): passano dove passa il dito, e quello che vedi mentre trascini è quello che resta.
// Strada: appoggiata alla terra, si alza prima da sola se la salita è ripida. Ponte: un piano solo, in alto. Galleria: dritta dentro il monte. Zig-zag: sale a tornanti.
// Dopo ogni tratto: Alza, Abbassa, o cambia modo. Niente si sposta da solo quando alzi il dito.
import * as T from 'three'; import { CASA, H } from './mondo.js'; import { B } from './motore.js'; import { DITO } from './incroci.js'; import * as ST from './alpi_strada.js';
const $ = i => document.getElementById(i), { abs, max, round, floor } = Math, sk = (a, b) => a + ',' + b;
const ic = p => `<svg viewBox="0 0 32 24" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IC = {
  auto: ic('<path d="M2 20c6 0 7-3 10-8s5-7 10-7h8"/><path d="M4 23.500h24" stroke-opacity=".35"/>'),
  sopra: ic('<path d="M2 9h28M7 9v11M25 9v11M7 20c2-7 16-7 18 0" /><path d="M2 20h28" stroke-opacity=".35"/>'),
  tunnel: ic('<path d="M2 20 12 4l5 7 3-4 10 13z" stroke-opacity=".4"/><path d="M11 20v-3.500a5 5 0 0 1 10 0V20M2 20h28"/>'),
  zig: ic('<path d="M4 21h20c3 0 3-5.500 0-5.500H9c-3 0-3-5.500 0-5.500h13c3 0 3-5.500 0-5.500h-8"/>'),
  su: ic('<path d="M16 19V5M9.500 11.500 16 5l6.500 6.500"/>'), giu: ic('<path d="M16 5v14M9.500 12.500 16 19l6.500-6.500"/>'),
};
export const DICE = { auto: 'Segue il dito. Se è ripido, si alza prima da sola', sopra: 'Un ponte da un capo all’altro', tunnel: 'Entra nel monte ed esce dove alzi il dito', zig: 'Parti in basso, alza il dito in cima' };
const CSS = `html.primi #modi :is(.vi4,.vfo button),html.primi #vib2{display:none!important}#posa.vsi .vfo,#posa.vst #sta:not(:has(#aiuto.mal)){display:none}
#modi .vi4{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:7px;margin-bottom:8px}#modi .vi4 button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:62px;border-radius:16px;background:#e8edf2;color:var(--gr);font-size:15px;font-weight:600;padding:5px 1px;line-height:1.1}#modi .vi4 svg{width:34px;height:25px}#modi .vi4 .on{background:var(--ink);color:#fff}
#modi .vfo{display:flex;align-items:center;gap:8px;margin:0 2px 6px}#modi .vfo span{flex:1;font-size:15px;line-height:1.25;color:var(--gr)}#modi .vfo button{flex:none;min-height:44px;padding:0 13px;border-radius:13px;background:#e8edf2;font-size:15px;font-weight:600;color:var(--gr)}#modi .vfo .on{background:var(--ink);color:#fff}
#vib2{margin:0 0 9px}#vib2[hidden]{display:none}#vib2>b{display:block;font-size:18px;font-weight:600;line-height:1.2;margin:2px 4px 3px}#vib2>p{margin:0 4px 9px;font-size:16px;line-height:1.25;color:#33445a}#vib2>div{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:9px}#vib2 button{display:flex;align-items:center;justify-content:center;gap:7px;min-height:54px;border-radius:16px;background:#dbe8f6;box-shadow:0 4px 0 #a9c2dd;font-size:17px;font-weight:600;padding:0 8px}#vib2 button svg{width:24px;height:19px;flex:none;margin-left:-4px}#vib2 button{min-width:0;white-space:nowrap}#vib2 button.pi{background:#e8edf2;color:var(--gr);box-shadow:none;font-size:15px}#vib2 button.si{background:#3f9b43;color:#fff;box-shadow:0 4px 0 #286b2c}#vib2 button.gi{background:var(--giallo);box-shadow:0 4px 0 #c4920c}#vib2 button:active{transform:translateY(3px);box-shadow:none}
#viet{position:fixed;left:0;top:0;pointer-events:none;background:#fff;border-radius:14px;padding:8px 13px;box-shadow:0 3px 12px #0b1d3a40;font-size:17px;font-weight:600;line-height:1.15;z-index:3;white-space:nowrap}#viet[hidden]{display:none}#viet.mal{background:#c7202a;color:#fff}#viet small{display:block;font-size:14px;font-weight:500;opacity:.8}
@media (orientation:landscape) and (max-height:520px){#modi .vi4 button{min-height:50px;font-size:14px}#modi .vi4 svg{width:28px;height:19px}#vib2 button{min-height:46px}}`;

export class Vie {
  constructor(k, q) {
    this.k = k; this.q = q; this.off = 0; this.u = null; const s = k.el('style'); s.textContent = CSS; document.head.append(s); const b = this.b = k.el('div'); b.id = 'vib2'; b.hidden = true; $('modi').after(b); const e = this.e = k.el('div'); e.id = 'viet'; e.hidden = true; document.body.append(e);
  }
  get strada() { const d = this.k.sel; return d?.tipo === 'strada' && d.t !== null && !d.zeb ? d : null; }
  // ---- il pannello: quattro modi, e la forma solo se la cerchi ----
  modi(m) {
    const d = this.k.sel, b = (v, n) => `<button data-k="str" data-v="${v}" class="${m.str === v ? 'on' : ''}" aria-pressed="${m.str === v}">${IC[v]}${n}</button>`; m.forma ||= 'libera'; if (!DICE[m.str]) m.str = 'auto'; if (m.str === 'zig' && d?.t === 'fer') m.str = 'auto'; if (m.str === 'zig') m.forma = 'libera'; if (this.mo === 'zig' && m.str !== 'zig' || this.dm !== d) { this.via(); this.z0 = this.z1 = null; this.e.hidden = true; } if (this.dm !== d) { this.dm = d; this.stato(); } else if (this.mo !== m.str) { if (this.att && m.str !== 'auto') setTimeout(() => this.riprova(m.str), 0); else this.stato(); } this.mo = m.str;
    const an = m.forma === 'anello'; if (m.forma === 'dritta') m.forma = 'libera'; setTimeout(() => this.righe(), 0);
    return `<div class="vi4" role="group" aria-label="Come passa la strada">${b('auto', 'Strada')}${b('sopra', 'Ponte')}${b('tunnel', 'Galleria')}${d?.t === 'fer' ? '' : b('zig', 'Zig-zag')}</div><div class="vfo"><span>${an ? 'Trascina il dito: la strada gira intorno' : DICE[m.str]}</span>${m.str === 'zig' ? '' : `<button data-k="forma" data-v="${an ? 'libera' : 'anello'}" class="${an ? 'on' : ''}" aria-pressed="${an}">Anello</button>`}</div>`;
  }
  // ---- la riga sotto: cosa puoi fare adesso con l'ultimo tratto ----
  stato(tipo, t, p, B_) { const b = this.b, { k } = this; if (!tipo) { this.att = null; this.u = null; this.off = 0; b.hidden = true; b.innerHTML = ''; this.ant = null; this.righe(); return; } b.innerHTML = ''; if (t) b.append(k.el('b', '', t)); if (p) b.append(k.el('p', '', p)); const r = k.el('div'); for (const [n, i, f, c] of B_) { const x = k.el('button', c || ''); if (i) x.innerHTML = i; x.append(n); x.onclick = () => { k.snd.clac(0, .5); f(); }; r.append(x); } b.append(r); b.hidden = false; this.righe(); }
  // il pannello resta basso: o la spiegazione, o i bottoni dell'ultimo tratto
  righe() { const c = $('posa').classList; c.toggle('vsi', !this.b.hidden); c.toggle('vst', !!this.strada); }
  // ---- mentre si trascina: che cosa sta succedendo ----
  mentre(t) {
    const d = this.strada, V = t?.v; if (!d || !V?.length || !t.hp || V.length < 2) { this.e.hidden = true; return; } const { k } = this, G = k.G, n = V.length, h = t.hp, sa = round((h[n - 1] - h[0]) * B), po = V.filter(v => G.pila(v.a, v.b).some(s => s.ponte && v.nu)).length, ga = V.filter(v => G.pila(v.a, v.b).some(s => s.tu && v.nu)).length, no = t.u && (V[n - 1].a !== t.u[0] || V[n - 1].b !== t.u[1]) && !G.libero && G.soldi < G.costo(d) ? 'Monete finite' : t.no === 'soldi' ? 'Monete finite' : t.no === 'rotta' ? 'Qui non si attacca' : t.no === 'ripido' ? 'Troppo ripido' : t.no === 'corto' ? 'Tira ancora un po’' : '';
    const a = no || (sa > 1 ? `Sale di ${sa} metri` : sa < -1 ? `Scende di ${-sa} metri` : n + ' caselle'), c = no ? '' : [po && 'ponte', ga && 'galleria', G.libero ? '' : k.fmt(max(0, t.sp)) + ' monete'].filter(Boolean).join(' · '); const K = a + c; if (this.ek !== K) { this.ek = K; this.e.textContent = a; if (c) this.e.append(k.el('small', '', c)); this.e.classList.toggle('mal', !!no); } this.e.hidden = false; this.posto(); this.sotto(ga ? V : null, h);
  }
  // dove passa dentro il monte: puntini che si vedono attraverso la terra
  sotto(V, h) { this.toglifilo(); if (!V) return; const { G } = this.k, P = []; V.forEach((v, i) => { if (G.pila(v.a, v.b).some(s => s.tu)) P.push([v.a * CASA + 3, h[i] * B + 1.6, v.b * CASA + 3]); }); this.punti(P, 1.15); }
  posto() { const f = this.k.FA?.dito; if (!f || this.e.hidden) return; const w = this.e.offsetWidth, h = this.e.offsetHeight; let y = f[1] - h - 64; if (y < 74) y = f[1] + 54; this.e.style.transform = `translate(${round(Math.min(innerWidth - w - 10, max(10, f[0] - w / 2)))}px,${round(y)}px)`; }
  // ---- il dito si alza ----
  // true = il tratto non si fa così com'è: si chiede come si vuole salire
  fine(t) {
    this.e.hidden = true; this.toglifilo(); const d = this.strada, V = t.v; if (!d || !V?.length) return false; this.q.orfani(t, d); if (t.no === 'soldi') { const m = V.length * this.k.G.costo(d) - this.k.G.soldi - t.sp; this.disfa(t); this.k.snd.no(); this.k.avviso(this.k.manca(max(1, m))); return true; } if (t.no !== 'ripido' && t.no !== 'corto' && t.no !== 'rotta' || V.length < (t.no === 'rotta' ? 2 : 3)) return false; const P = V.map(v => [v.a, v.b]); this.disfa(t); const corto = t.no === 'corto'; this.att = { P, d, mo: t.modo };
    const B_ = []; if (t.no === 'rotta') { if (t.giro) { this.stato('ripido', 'Nella rotonda si entra dai lati', 'Arriva al centro di uno dei quattro lati.', []); this.k.snd.no(); return true; } if (t.modo !== 'sopra') B_.push(['Ponte', IC.sopra, () => this.riprova('sopra'), 'gi']); if (t.modo !== 'tunnel') B_.push(['Galleria', IC.tunnel, () => this.riprova('tunnel')]); this.stato('ripido', 'La strada lì è a un’altra altezza', 'Parti da più lontano, oppure passa sopra con un ponte.', B_); this.k.snd.no(); return true; }
    if (corto) { B_.push(['Strada', IC.auto, () => this.riprova('auto'), 'gi']); if (t.mx > max(t.th[0] ?? 3, t.th[V.length - 1] ?? 3) + 4) B_.push(['Galleria', IC.tunnel, () => this.riprova('tunnel')]); } else { if (d.t !== 'fer') B_.push(['Zig-zag', IC.zig, () => this.riprova('zig'), 'gi']); if (t.modo !== 'tunnel') B_.push(['Galleria', IC.tunnel, () => this.riprova('tunnel')]); }
    this.stato('ripido', corto ? 'Il ponte è troppo corto' : 'Qui è troppo ripido', corto ? 'Comincia più indietro e finisci più avanti, così ha spazio per salire e scendere.' : t.modo === 'tunnel' ? 'La cima è troppo in alto. Parti da più lontano, oppure sali a zig-zag.' : 'Parti da più lontano, oppure scegli come salire.', B_); this.k.snd.no(); return true;
  }
  // ---- ponte e galleria: dritti da dove parti a dove sei adesso, al massimo una curva. Si rifanno a ogni passo del dito ----
  rettoSi(d) { return !this.k.FO.passa && !this.rip && d?.tipo === 'strada' && d.t && !d.zeb && this.q.forma() !== 'anello' && /^(sopra|tunnel)$/.test(this.q.modi().str); }
  retto(x, z, inizio) {
    const a = floor(x / CASA), b = floor(z / CASA), { q, k } = this; if (inizio || !this.r0) { this.r0 = [a, b]; this.rs = DITO.s; this.r1 = null; } if (this.r1 && this.r1[0] === a && this.r1[1] === b) return; this.r1 = [a, b]; const [p, o] = this.r0, da = a - p, db = b - o, A = abs(da), D = abs(db), P = [[p, o]];
    if (Math.min(A, D) <= 2 && Math.min(A, D) * 3 <= max(A, D)) P.push(A >= D ? [a, o] : [p, b]); else P.push(A >= D ? [a, o] : [p, b], [a, b]); const t = q.tratto(); if (!inizio && t?.v) this.leva(t); k.FO.passa = 1; this.zitto = 1; try { P.forEach(([u, v], i) => { DITO.s = i ? null : this.rs; q.pennello(u * CASA + 3, v * CASA + 3, !i); }); } finally { k.FO.passa = 0; this.zitto = 0; DITO.s = null; } if (!inizio) k.snd.clac(0, .3); this.mentre(q.tratto());
  }
  leva(t) { const G = this.k.G, lv = (G.liv || []).reverse(); G.liv = null; while (t.T?.length) G.applica(t.T.pop(), false); this.q.disfa(G, t); G.soldi += t.sp; G.rimetti(t.D); lv.forEach(D => G.applica(D, false)); }
  disfa(t) { this.leva(t); this.k.cambiato(); }
  // il tratto è fatto: si può alzare, abbassare o cambiare modo
  fatta(t) { const d = this.strada, V = t?.v; if (!d || !V || V.length < 3 || this.q.forma() === 'anello') { if (!this.rip) this.stato(); return; } const U = this.q.undo; this.u = { P: V.map(v => [v.a, v.b]), d, mo: t.modo, off: this.off, hp: (t.hp || []).join(), f: U[U.length - 1] }; this.stato('tratto', '', '', [['Alza', IC.su, () => this.sposta(2)], ['Abbassa', IC.giu, () => this.sposta(-2)], ['Anello', '', () => { this.q.modi().forma = 'anello'; this.stato(); this.q.mostra(); }, 'pi']]); }
  sposta(v) { const u = this.u; if (!u) return; const o = u.off + v; if (abs(o) > 30) return; const h = u.hp, ok = this.rifa(u, u.mo, o); if (ok && this.u?.hp === h) { this.u.off = this.off = u.off; this.rifa(this.u, u.mo, u.off); } if (!ok || this.u?.hp === h) { this.k.snd.no(); this.k.avviso(v > 0 ? 'Più in alto non arriva: il tratto è corto' : 'Più in basso non si può'); } }
  // rifà lo stesso tratto in un altro modo. Un solo Annulla
  rifa(u, mo, off) {
    const { k, q } = this, U = q.undo; if (!u || U[U.length - 1] !== u.f) { this.stato(); return false; } this.rifaiOra = 1; try { k.annulla(); } finally { this.rifaiOra = 0; } const ok = this.traccia(u.P, mo, off); if (!ok) { this.traccia(u.P, u.mo, u.off); return false; } return true;
  }
  traccia(P, mo, off) {
    const { q, k } = this, m = q.modi(), v = m.str, n0 = q.undo.length, FO = k.FO; this.rip = 1; this.off = off || 0; m.str = mo; FO.passa = 1; let ok = 0; try { P.forEach(([a, b], i) => { DITO.s = null; q.pennello(a * CASA + 3, b * CASA + 3, !i); }); const t = q.tratto(); this.pr = t; if (t?.no) { this.disfa(t); q.molla(); } else { q.finePennello(); ok = q.undo.length > n0 ? 1 : 0; } } finally { FO.passa = 0; m.str = mo === 'zig' ? v : mo; this.rip = 0; } this.e.hidden = true; if (this.mo !== m.str) { this.mo = m.str; q.mostra(); } return ok;
  }
  riprova(mo) { const a = this.att; if (!a) return; if (mo === 'zig') { const m = this.q.modi(); this.att = null; m.str = this.mo = 'zig'; this.q.mostra(); this.b.hidden = true; this.zig(a.P[0], a.P[a.P.length - 1], 1); return; } this.att = null; this.b.hidden = true; if (!this.traccia(a.P, mo, 0)) { this.att = a; this.k.snd.no(); this.stato('ripido', mo === 'tunnel' ? 'Anche in galleria è troppo ripido' : 'Qui non ci riesco', 'La cima è troppo in alto per questa distanza.', a.d.t === 'fer' ? [] : [['Zig-zag', IC.zig, () => this.riprova('zig'), 'gi']]); this.att = a; } }
  // ---- zig-zag: si vede il progetto intero mentre trascini, poi si conferma ----
  on(d) { return !this.k.FO.passa && d?.tipo === 'strada' && d.t && !d.zeb && this.q.modi().str === 'zig'; }
  tira(x, z, inizio) { const a = floor(x / CASA), b = floor(z / CASA); if (inizio || !this.z0) { this.stato(); this.z0 = [a, b]; this.via(); } if (this.z1 && this.z1[0] === a && this.z1[1] === b && !inizio) return; this.z1 = [a, b]; if (abs(a - this.z0[0]) + abs(b - this.z0[1]) > 2) this.zig(this.z0, this.z1, 0); else { const z = this.z0; this.via(); this.z0 = z; this.e.hidden = true; } this.filo(); }
  alza() { this.e.hidden = true; if (this.ant) return this.chiedi(); if (this.j) { this.j.fin = 1; this.stato('zig', 'Cerco la strada più bella…', '', []); return; } this.z0 = this.z1 = null; this.toglifilo(); if (!this.b.hidden) return; this.k.avviso(this.noz || 'Parti in basso e alza il dito in cima'); this.noz = ''; }
  zig(p, q, fin) {
    this.ant = null; // la destinazione è cambiata: il progetto di prima non vale più
    const { k } = this, G = k.G, A = k.ALP, d = k.sel, h = c => { const s = G.str.get(sk(...c)); return s ? s.h : A.te.cas(...c)[0]; }; A.te.pulisci(); const su = h(p) > h(q) ? p : q; let gi = su === p ? q : p; /* partito accanto a una strada: si attacca a quella */ if (!G.pila(...gi).length) for (const [i, j] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const s = G.str.get(sk(gi[0] + i, gi[1] + j)); if (s && s.t !== 'fer' && !s.tu && !s.ponte && abs(s.h - h(gi)) < 2) { gi = [s.a, s.b]; break; } } if (G.pila(...su).length) { this.j = null; return this.esito({ m: 'In cima c’è già una strada' }, fin); } this.z0 ||= p; this.z1 = q; this.j = { fin, t: performance.now(), g: (function* () { const r = yield* ST.cerca(G, A.te, su[0], su[1], { da: gi, max: 150000 }); if (!r.ok) return r; yield; const c = ST.campo(A.te, r.L); yield; const m = ST.modello(G, r.L, d.t); A.segni(c, r.L); return { ok: 1, L: r.L, c, m }; })() };
  }
  passo() {
    if (this.u && !this.rip) { const U = this.q.undo; if (U[U.length - 1] !== this.u.f) this.stato(); }
    if (this.k.sel && !this.e.hidden) this.posto(); const j = this.j; if (!j) return; if (!this.strada) { this.j = null; return; } if (!j.fin && performance.now() - j.t < 110) { this.tp = performance.now(); return; } const t0 = performance.now(), fr = Math.min(300, t0 - (this.tp || t0)), bu = max(j.fin ? 14 : 8, fr * (j.fin ? .5 : .35)); this.tp = t0; while (performance.now() - t0 < bu) { let r; try { r = j.g.next(); } catch (e) { console.warn('zig-zag', e); r = { done: 1, value: { m: 'Qui non riesco' } }; } if (r.done) { this.j = null; this.esito(r.value, j.fin); return; } }
  }
  esito(r, fin) {
    const { k } = this, A = k.ALP; if (!r?.ok) { this.via(); if (fin) { this.toglifilo(); this.z0 = this.z1 = null; k.snd.no(); this.stato('zig', r?.m || 'Non trovo un passaggio', 'Prova un punto un po’ più in là.', [['Va bene', '', () => this.stato()]]); } else { this.noz = r?.m || 'Di qui non passa'; this.e.textContent = this.noz; this.ek = ''; this.e.classList.add('mal'); this.e.hidden = false; this.posto(); } return; }
    const to = new Set(); for (const s of r.L) if (!s.tu) for (const o of A.alb(s.a, s.b)) to.add(o); this.ant = { ...r, to, costo: r.L.length * k.G.costo(k.sel) }; A.vista.mostra([r.c], { muri: 1, extra: r.m, togli: to }); this.toglifilo(); const sa = round(abs(r.L[r.L.length - 1].h - r.L[0].h) * B); this.e.textContent = `Sale di ${sa} metri`; this.e.append(k.el('small', '', `${r.L.length} caselle · ${k.fmt(this.ant.costo)} monete`)); this.ek = ''; this.e.classList.remove('mal'); if (!fin) { this.e.hidden = false; this.posto(); k.snd.clac(0, .25); } if (fin) this.chiedi();
  }
  chiedi() { const a = this.ant, { k } = this, sa = round(abs(a.L[a.L.length - 1].h - a.L[0].h) * B); this.e.hidden = true; this.z0 = this.z1 = null; const po = k.G.soldi < a.costo; this.stato('zig', `Sale di ${sa} metri`, po ? k.manca(a.costo - k.G.soldi) : `${a.L.length} caselle, ${k.fmt(a.costo)} monete.`, [['Falla', '', () => this.conferma(), 'si'], ['No', '', () => { this.via(); this.stato(); }]]); this.ant = a; }
  conferma() {
    const a = this.ant, { k } = this, A = k.ALP, d = k.sel; if (!a) return; if (a.costo > k.G.soldi && !k.G.libero) { k.snd.no(); return k.avviso(k.manca(a.costo - k.G.soldi)); } this.ant = null;
    Object.assign(A, { f: 'strada', g: A.g || { R: 0, A: 0 }, d: A.d || d, job: null, msg: '', sp: 0, campi: [a.c], pr: { ok: 1, campi: [a.c], str: a.L.map(s => ({ ...s, t: d.t })), extra: a.m, costo: a.costo, togliV: a.to } });
    // si resta qui, con la stessa strada in mano e la stessa vista
    const cc = k.chiudiCos; k.chiudiCos = () => {}; try { A.metti(); } finally { k.chiudiCos = cc; } A.via(); this.stato(); this.q.etAnn(); }
  via() { const A = this.k.ALP; this.j = null; if (this.ant) { this.ant = null; } if (!A.vista.coda && !A.d) A.vista.via(); this.toglifilo(); }
  chiudi() { this.via(); this.stato(); this.z0 = this.z1 = null; this.e.hidden = true; }
  // un filo dal punto di partenza al dito, finché il progetto non c'è
  filo() { this.toglifilo(); const [a, b] = this.z0, [c, d] = this.z1, n = max(2, round(Math.hypot(c - a, d - b) * 2)), P = []; for (let i = 0; i <= n; i++) { const x = (a + (c - a) * i / n) * CASA + 3, z = (b + (d - b) * i / n) * CASA + 3; P.push([x, max(0, H(floor(x), floor(z))) * B + 1.4, z]); } this.punti(P, .7); }
  punti(P, r) { if (!P.length) return; const g = new T.SphereGeometry(r, 10, 7), m = this.fm ||= new T.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true, opacity: .95, toneMapped: false }), q = this.fi = new T.InstancedMesh(g, m, P.length), M = new T.Matrix4(); P.forEach((p, i) => q.setMatrixAt(i, M.makeTranslation(...p))); q.renderOrder = 20; q.frustumCulled = false; this.k.sc.add(q); }
  toglifilo() { const q = this.fi; if (q) { this.k.sc.remove(q); q.geometry.dispose(); q.dispose(); this.fi = null; } }
}
