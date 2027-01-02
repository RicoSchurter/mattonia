// La Banca: il Comune (chi gioca) chiede monete e le restituisce da sole, un po' alla volta. Niente interessi, niente scadenze, mai sotto zero (Rico, 02.01.2027)
import { CAT } from './dati.js'; import { societa } from './comune.js';
const { min, max, round, ceil } = Math, PARTE = .25;
const CSS = `.bca{background:#eef4fa;border-radius:20px;padding:15px 15px 16px;margin:14px 0}.bca h3{display:flex;align-items:center;gap:10px;margin:0 0 4px;font-size:20px;font-weight:600}.bca h3 svg{width:28px;height:28px;flex:none}.bca p{margin:0 0 12px;font-size:16px;line-height:1.3;color:#33445a}.bca .tg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:9px}.bca .tg button,.bca .tu{min-height:60px;border-radius:17px;background:var(--giallo);box-shadow:0 4px 0 #c4920c;font-size:19px;font-weight:600;padding:0 6px;font-variant-numeric:tabular-nums}.bca .tu{width:100%;margin-top:11px;background:#fff;box-shadow:0 4px 0 #c6d3e1;font-size:17px;min-height:54px}.bca button:active{transform:translateY(3px);box-shadow:none}.bca button:disabled{opacity:.45}.bca u{display:block;height:12px;border-radius:6px;margin:2px 0 11px;background:linear-gradient(90deg,#3f9b43 var(--v),#d5dfe9 var(--v))}
#bcb{position:fixed;left:50%;bottom:calc(var(--h,98px) + 26px + var(--sb));transform:translateX(-50%);z-index:6;min-height:54px;padding:0 20px;border-radius:17px;background:var(--giallo);box-shadow:0 4px 0 #c4920c,0 8px 20px #0b1d3a33;font-size:17px;font-weight:600;white-space:nowrap}#bcb[hidden],html.visita #bcb{display:none}#bcb:active{transform:translate(-50%,3px)}
@media (orientation:landscape) and (max-height:520px){#bcb{bottom:auto;top:calc(62px + var(--st))}}`;
const ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.500 9.500 12 4.500l8.500 5H3.500zM6 9.500V17M10 9.500V17M14 9.500V17M18 9.500V17M4 17.500h16M3 20.500h18"/></svg>';
export class Banca {
  constructor(k, q) { this.k = k; this.q = q; const s = k.el('style'); s.textContent = CSS; document.head.append(s); const b = this.b = k.el('button'); b.id = 'bcb'; b.hidden = true; document.body.append(b); }
  get s() { const st = this.k.G.st; let s = st.pb; if (!s || typeof s !== 'object' || Array.isArray(s)) s = st.pb = {}; for (const i of ['d', 't', 'n']) if (!(s[i] >= 0)) s[i] = 0; return s; }
  get debito() { return this.k.G.st.pb?.d > 0 ? this.k.G.st.pb.d : 0; }
  propria() { return this.k.G.ogg.some(o => /^banca/.test(o.t) && o.cos == null); }
  // quanto può chiedere in tutto: cresce con le entrate, il doppio se la Banca è sull'isola
  limite() { const r = this.k.G.rendita(); return max(2500, round(r * 15 / 2500) * 2500) * (this.propria() ? 2 : 1); }
  tagli() { const L = this.limite(), t = [L / 5, L * 2 / 5, L].map(v => max(500, round(v / 500) * 500)), resta = L - this.debito; return [...new Set(t)].filter(v => v <= resta + 1); }
  quota() { return this.debito ? this.k.G.rendita() * PARTE : 0; }
  // ogni momento: un quarto delle entrate torna alla Banca
  passo(dt) { const d = this.debito; if (!d) return; const { G } = this.k; if (G.libero) return; const s = this.s, q = min(d, G.rendita() * PARTE / 60 * dt); G.soldi = max(0, G.soldi - q); s.d = d - q; if (s.d < .5) this.fine(); }
  fine() { const s = this.s, { k } = this; s.d = s.t = 0; k.sporco(); k.snd.festa?.(); k.avviso('Hai restituito tutto. La Banca ringrazia!', 4200); }
  chiedi(v) { const s = this.s, { k } = this; if (!(v > 0) || v > this.limite() - s.d + 1) return false; k.G.soldi += v; s.d += v; s.t = max(s.t, 0) + v; s.n++; s.r = (+s.r || 0) + v; this.b.hidden = true; k.sporco(); k.snd.moneta?.(); k.snd.festa?.(); k.avviso(`La Banca ti dà ${k.fmt(v)} monete`, 3400); this.q.stato(); return true; }
  tutto() { const s = this.s, { k } = this; if (k.G.soldi < s.d) return; const d = s.d, t = s.t; k.G.soldi -= d; s.z = (+s.z || 0) + 1; s.zq = d; this.fine(); k.fai(() => { const q = this.s; q.z = max(0, (+q.z || 0) - 1); k.G.soldi += d; q.d += d; q.t = max(q.t, t); }); this.q.stato(); }
  // nella pagina del Comune
  riquadro(dopo) {
    const { k } = this, el = k.el, d = this.debito, f = el('div', 'bca'), h = el('h3'), T = this.tagli(); h.innerHTML = ICO; h.append('La Banca'); f.append(h);
    if (d) { const u = el('u'), m = ceil(d / max(1, this.quota())); u.style.setProperty('--v', round(max(0, 1 - d / max(d, this.s.t)) * 100) + '%'); f.append(el('p', '', `Da restituire: ${k.fmt(ceil(d))} monete. Torna da sola un quarto delle entrate: ancora ${m === 1 ? 'un minuto' : m + ' minuti'} circa.`), u); } else f.append(el('p', '', 'Ti servono monete subito? La Banca le presta al tuo Comune. Le restituisci da solo, un po’ alla volta. Niente interessi.'));
    if (T.length) { const g = el('div', 'tg'); for (const v of T) { const b = el('button', '', '+' + k.fmt(v)); b.setAttribute('aria-label', `Chiedi ${k.fmt(v)} monete`); b.onclick = () => { if (this.chiedi(v)) dopo(); }; g.append(b); } f.append(g); } if (d) { const b = el('button', 'tu', 'Restituisci tutto adesso'); b.disabled = k.G.soldi < d; b.onclick = () => { this.tutto(); dopo(); }; f.append(b); } return f;
  }
  apri() { const { k } = this; k.foglio('La Banca', this.riquadro(() => this.apri()), this.propria() ? null : k.el('p', 'nt', 'Se costruisci la Banca sull’isola, puoi chiedere il doppio.')); }
  // che cosa fa crescere le entrate adesso
  migliore() {
    const { k } = this, { G } = k, s = societa(G), L = CAT.filter(d => d.tipo === 'ed' && d.r && d.p && !d.raro && !d.lib && !d.mare && !d.monte && G.sbloccato(d)); if (!L.length) return null; const vuoti = s.adulti <= s.occ && G.ab() > 0, d = vuoti ? CAT.filter(c => c.ab && c.tipo === 'ed' && !c.raro && !c.monte && G.sbloccato(c)).sort((a, b) => G.costo(a) / a.ab - G.costo(b) / b.ab)[0] : L.sort((a, b) => b.r / (G.costo(b) + 40) / (1 + G.conta(b.id) * .6) - a.r / (G.costo(a) + 40) / (1 + G.conta(a.id) * .6))[0]; return d ? { d, vuoti } : null;
  }
  cresci() {
    const { k } = this, M = this.migliore(); if (!M) return null; const { d, vuoti } = M, f = k.el('div', 'bca'), h = k.el('h3'); h.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 17l5.500-6 4 4L20 7.500M14.500 7.500H20V13"/></svg>'; h.append('Entrate più alte'); f.append(h, k.el('p', '', vuoti ? 'Servono persone che lavorano. Con più case ne arrivano.' : `Guadagna fino a ${k.fmt(d.r)} monete al minuto.`)); const b = k.el('button', 'tu', 'Costruisci: ' + d.n); b.style.marginTop = 0; b.onclick = () => { k.chiudi(); k.apriCostruisci(d.cat); k.scegli(d); }; f.append(b); return f;
  }
  // hai in mano una cosa che costa più di quello che hai: il bottone c'è già
  guarda(d, c) { const m = d && d.c > 0 && document.body.className === 'pos' ? c - this.k.G.soldi : 0; if (m > 0) { this.ma = 1; this.serve(`Mancano ${ceil(m)} monete`); } else if (this.ma) { this.ma = 0; clearTimeout(this.tb); this.b.hidden = true; } }
  // mancano monete proprio mentre costruisci: un bottone, e si va avanti
  serve(t) {
    const m = /^Manca(?:no)? ([\d’'.]+) monet/.exec(t); if (!m || this.k.G.libero || (this.k.FA?.s?.be ?? 9) < 9) return; const v = +m[1].replace(/\D/g, ''), T = this.tagli().filter(x => x >= v), x = T[0]; clearTimeout(this.tb); if (!x) { this.b.hidden = true; return; } this.b.textContent = `Chiedi ${this.k.fmt(x)} alla Banca`; this.b.onclick = () => this.chiedi(x); { let h = 84; for (const i of ['posa', 'prec', 'pan']) h = max(h, document.getElementById(i)?.offsetHeight || 0); this.b.style.setProperty('--h', min(h, innerHeight * .62) + 'px'); } this.b.hidden = false; this.tb = setTimeout(() => { this.b.hidden = true; }, 7000);
  }
}
