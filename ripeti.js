// Ripeti: hai annullato per sbaglio? Un tocco e torna tutto com'era. Sparisce appena fai un'altra cosa.
// Si fotografa prima e dopo ogni Annulla (terra, strade, oggetti, scorte) e si salta dall'una all'altra. Gli oggetti restano gli stessi, con chi ci abita.
import { modif, acque, lotti, H } from './mondo.js';
const CO = ['x', 'z', 'r', 'c', 'v', 'ex', 'imp', 'tin', 'cos', 'ri', 'ar', 'nv', 'nm', 'pg', 'y'], copia = o => { const r = {}; for (const k of CO) if (o[k] !== undefined) r[k] = o[k]; return r; }, VARIE = new Set(['pd', '_pk', '_pz']), leggi = s => { try { return JSON.parse(s) || {}; } catch { return {}; } }, fissa = v => { const r = {}; for (const i in v) if (!VARIE.has(i)) r[i] = v[i]; return r; }, punto = k => [Math.floor(k / 100000) - 50000, k % 100000 - 50000];
export class Ripeti {
  constructor(k, q) { this.k = k; this.q = q; this.R = []; const b = this.b = k.el('button', 'pil', 'Ripeti'); b.id = 'ripeti'; b.hidden = true; b.onclick = () => this.fai(); const u = document.getElementById('undo2'); u ? u.after(b) : document.querySelector('.col.d').append(b); const s = k.el('style'); s.textContent = '#ripeti[hidden],html.visita #ripeti,html:has(#foglio.su) #ripeti{display:none}'; document.head.append(s); }
  foto() { const G = this.k.G, st = {}; for (const k in G.st) { const v = G.st[k]; st[k] = v && typeof v === 'object' ? JSON.stringify(v) : v; } return { m: new Map(modif), a: new Map(acque), l: lotti.size, s: new Map([...G.str].map(([k, v]) => [k, [v, fissa(v)]])), o: new Map(G.ogg.map(o => [o, copia(o)])), inv: { ...G.inv }, mo: G.soldi, st }; }
  // solo quello che l'Annulla ha cambiato: premi, regali e tempo passati dopo non si toccano
  differenze(A, B) {
    const D = { t: [], s: [], su: [], via: [], c: [], inv: [], st: [], mo: A.mo - B.mo }, di = (a, b) => { for (const i in a) if (a[i] !== b[i]) return 1; for (const i in b) if (!(i in a)) return 1; return 0; };
    for (const k of new Set([...A.m.keys(), ...B.m.keys(), ...A.a.keys(), ...B.a.keys()])) if (A.m.get(k) !== B.m.get(k) || A.a.get(k) !== B.a.get(k)) D.t.push([k, A.m.get(k), A.a.get(k), B.m.get(k), B.a.get(k)]);
    for (const k of new Set([...A.s.keys(), ...B.s.keys()])) { const a = A.s.get(k), b = B.s.get(k); if (!a || !b || a[0] !== b[0] || di(a[1], b[1])) D.s.push([k, a, b]); }
    for (const [o, c] of A.o) { const b = B.o.get(o); if (!b) D.su.push([o, c]); else for (const i of CO) if (i !== 'y' && c[i] !== b[i]) { D.c.push([o, c, b]); break; } } for (const [o, c] of B.o) if (!A.o.has(o)) D.via.push([o, c]);
    for (const k of new Set([...Object.keys(A.inv), ...Object.keys(B.inv)])) { const d = (+A.inv[k] || 0) - (+B.inv[k] || 0); if (d) D.inv.push([k, d]); } for (const k of new Set([...Object.keys(A.st), ...Object.keys(B.st)])) if (A.st[k] !== B.st[k]) D.st.push([k, A.st[k], B.st[k]]); return D;
  }
  // chiamata attorno a ogni Annulla
  prima() { return this.muto ? null : this.foto(); }
  dopo(A) { if (!A) return; const B = this.foto(); if (A.l !== B.l) return this.via(); this.R.push(this.differenze(A, B)); if (this.R.length > 60) this.R.shift(); this.mostra(); }
  via() { if (this.muto || !this.R.length) return; this.R = []; this.mostra(); }
  mostra() { this.b.hidden = !this.R.length; }
  // v = 1 rimette quello che era stato annullato, v = 0 lo annulla di nuovo
  salta(D, v) {
    const G = this.k.G, T = []; for (const [k, am, aa, bm, ba] of D.t) { const h2 = v ? am : bm, a2 = v ? aa : ba, h = modif.get(k), [x, z] = punto(k), q = H(x, z); let n = h2; if (n === undefined) { modif.delete(k); n = H(x, z); if (h !== undefined) modif.set(k, h); } T.push([x, z, q, acque.get(k), n, a2]); } if (T.length) { G.applica(T, true); for (const [k, am, , bm] of D.t) if ((v ? am : bm) === undefined) modif.delete(k); }
    for (const [k, a, b] of D.s) { const w = v ? a : b, q = G.str.get(k); if (!w) { if (q) { G.str.delete(k); G.sporcaStr(q.a, q.b); } continue; } const [o, c] = w; for (const i in o) if (!(i in c) && !VARIE.has(i)) delete o[i]; Object.assign(o, c); G.str.set(k, o); G.sporcaStr(o.a, o.b); } G.conta2();
    for (const [o] of v ? D.via : D.su) if (G.ogg.includes(o)) G.leva(o); const su = []; for (const [o, c] of v ? D.su : D.via) { if (G.ogg.includes(o)) continue; Object.assign(o, c); su.push(o); } if (su.length) G.rimetti(su); for (const [o, a, b] of D.c) { const c = v ? a : b; G.sporca(o); for (const i of CO) if (a[i] !== b[i]) { if (c[i] === undefined) delete o[i]; else o[i] = c[i]; } G.sporca(o); }
    for (const [k, d] of D.inv) { G.inv[k] = Math.max(0, (+G.inv[k] || 0) + (v ? d : -d)); if (!G.inv[k]) delete G.inv[k]; }
    for (const [k, a, b] of D.st) { const c = v ? a : b, e = v ? b : a; if (k === 'pb') { const s = this.k.BA.s, C = leggi(c), E = leggi(e); for (const i of new Set([...Object.keys(C), ...Object.keys(E)])) if (i !== 'zq') s[i] = Math.max(0, (+s[i] || 0) + (+C[i] || 0) - (+E[i] || 0)); else if (C.zq !== undefined) s.zq = C.zq; continue; } if (typeof c === 'number' && typeof e === 'number') { G.st[k] = (+G.st[k] || 0) + c - e; continue; } if (c === undefined) { delete G.st[k]; continue; } let n = c; try { if (typeof c === 'string' && /^[[{]/.test(c)) n = JSON.parse(c); } catch { } const o = G.st[k]; if (Array.isArray(n) && Array.isArray(o)) { o.length = 0; o.push(...n); } else if (n && typeof n === 'object' && o && typeof o === 'object') { for (const i in o) if (!(i in n)) delete o[i]; Object.assign(o, n); } else G.st[k] = n; }
  }
  // dopo l'Annulla una di queste cose è cambiata per conto suo: meglio non toccarla
  cambiate(D) { const G = this.k.G; return D.st.some(([k, a, b]) => k === 'pb' ? this.k.BA.debito + (+leggi(a).d || 0) - (+leggi(b).d || 0) < -1 : typeof b === 'string' && JSON.stringify(G.st[k]) !== b) || D.inv.some(([k, d]) => d < 0 && (+G.inv[k] || 0) + d < 0); }
  fai() {
    const D = this.R[this.R.length - 1], { k } = this, G = k.G, d = D?.mo; if (!D) return; if (this.cambiate(D)) { this.via(); k.snd.no(); return k.avviso('Nel frattempo è cambiato qualcosa: non si può più'); } if (G.soldi + d < 0 && !G.libero) { k.snd.no(); return k.avviso(k.manca(-d - G.soldi)); } this.R.pop(); this.muto = 1; try { this.salta(D, 1); G.soldi = Math.max(0, G.soldi + d); k.fai(() => { this.salta(D, 0); G.soldi -= d; }); k.cambiato(); } finally { this.muto = 0; } k.snd.clac(0, .7); this.mostra();
  }
}
