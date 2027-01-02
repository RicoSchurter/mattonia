// Ripeti: hai annullato per sbaglio? Un tocco e torna tutto com'era. Sparisce appena fai un'altra cosa.
// Si fotografa prima e dopo ogni Annulla (terra, strade, oggetti, scorte) e si salta dall'una all'altra. Gli oggetti restano gli stessi, con chi ci abita.
import { modif, acque, lotti, H } from './mondo.js';
const CO = ['x', 'z', 'r', 'c', 'v', 'ex', 'imp', 'tin', 'cos', 'ri', 'ar', 'nv', 'nm', 'pg', 'y'], copia = o => { const r = {}; for (const k of CO) if (o[k] !== undefined) r[k] = o[k]; return r; }, VARIE = new Set(['pd', '_pk', '_pz']), fissa = v => { const r = {}; for (const i in v) if (!VARIE.has(i)) r[i] = v[i]; return r; }, punto = k => [Math.floor(k / 100000) - 50000, k % 100000 - 50000];
export class Ripeti {
  constructor(k, q) { this.k = k; this.q = q; this.R = []; const b = this.b = k.el('button', 'pil', 'Ripeti'); b.id = 'ripeti'; b.hidden = true; b.onclick = () => this.fai(); const u = document.getElementById('undo2'); u ? u.after(b) : document.querySelector('.col.d').append(b); const s = k.el('style'); s.textContent = '#ripeti[hidden],html.visita #ripeti,html:has(#foglio.su) #ripeti{display:none}'; document.head.append(s); }
  foto() { const G = this.k.G, st = {}; for (const k in G.st) { const v = G.st[k]; st[k] = v && typeof v === 'object' ? null : v; } return { m: new Map(modif), a: new Map(acque), l: lotti.size, s: new Map([...G.str].map(([k, v]) => [k, [v, fissa(v)]])), o: new Map(G.ogg.map(o => [o, copia(o)])), inv: { ...G.inv }, mo: G.soldi, st }; }
  // chiamata attorno a ogni Annulla
  prima() { return this.muto ? null : this.foto(); }
  dopo(A) { if (!A) return; const B = this.foto(); if (A.l !== B.l) return this.via(); this.R.push([A, B]); if (this.R.length > 10) this.R.shift(); this.mostra(); }
  via() { if (this.muto || !this.R.length) return; this.R = []; this.mostra(); }
  mostra() { this.b.hidden = !this.R.length; }
  salta(S) {
    const G = this.k.G, D = []; for (const k of new Set([...S.m.keys(), ...modif.keys(), ...S.a.keys(), ...acque.keys()])) { const h = modif.get(k), h2 = S.m.get(k), a = acque.get(k), a2 = S.a.get(k); if (h === h2 && a === a2) continue; const [x, z] = punto(k), q = H(x, z); let n = h2; if (n === undefined) { if (h === undefined) n = q; else { modif.delete(k); n = H(x, z); modif.set(k, h); } } D.push([x, z, q, a, n, a2]); } if (D.length) { G.applica(D, true); for (const [x, z] of D) { const k = (x + 50000) * 100000 + z + 50000; if (!S.m.has(k)) modif.delete(k); } }
    for (const k of new Set([...S.s.keys(), ...G.str.keys()])) { const v = S.s.get(k), q = G.str.get(k); if (!v) { G.str.delete(k); G.sporcaStr(q.a, q.b); continue; } const [o, c] = v; let d = q !== o; for (const i in c) if (o[i] !== c[i]) { d = 1; break; } if (!d) { for (const i in o) if (!(i in c) && !VARIE.has(i)) { d = 1; break; } } if (!d) continue; for (const i in o) if (!(i in c) && !VARIE.has(i)) delete o[i]; Object.assign(o, c); G.str.set(k, o); G.sporcaStr(o.a, o.b); } G.conta2();
    const ora = new Set(G.ogg); for (const o of ora) if (!S.o.has(o)) G.leva(o); const su = []; for (const [o, c] of S.o) { if (!ora.has(o)) { Object.assign(o, c); su.push(o); continue; } let d = 0; for (const i of CO) if (i !== 'y' && o[i] !== c[i]) { d = 1; break; } if (d) { G.sporca(o); for (const i of CO) if (!(i in c)) delete o[i]; Object.assign(o, c); G.sporca(o); } } if (su.length) G.rimetti(su);
    for (const k of new Set([...Object.keys(S.inv), ...Object.keys(G.inv)])) if (S.inv[k] === undefined) delete G.inv[k]; else G.inv[k] = S.inv[k]; for (const k in S.st) if (S.st[k] !== null && typeof G.st[k] !== 'object') G.st[k] = S.st[k];
  }
  fai() {
    const P = this.R[this.R.length - 1], { k } = this, G = k.G; if (!P) return; const [A, B] = P, d = A.mo - B.mo; if (G.soldi + d < 0 && !G.libero) { k.snd.no(); return k.avviso(k.manca(-d - G.soldi)); } this.R.pop(); this.muto = 1; try { this.salta(A); G.soldi = Math.max(0, G.soldi + d); k.fai(() => { this.salta(B); G.soldi -= d; }); k.cambiato(); } finally { this.muto = 0; } k.snd.clac(0, .7); this.mostra();
  }
}
