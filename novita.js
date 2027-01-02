// Le cose chiuse: si tocca e si vede da dove nascono. Quando c'è tutto, si aprono con un tocco: decide lui.
import { DEF } from './dati.js'; import { serve, maturo, origine, figli } from './albero.js';
export const CSSN = '.nvf{display:block;width:min(240px,62%);margin:0 auto 12px;border-radius:18px;background:#cdeaf5}.nvr{display:flex;align-items:center;gap:12px;background:#eef4fa;border-radius:16px;min-height:56px;padding:8px 14px;margin:0 0 8px;font-size:18px;font-weight:600}.nvr i{flex:none;width:28px;height:28px;border-radius:50%;border:3px solid #b9c6d3;background:#fff}.nvr.si i{border-color:#3f9b43;background:#3f9b43 url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\'%3E%3Cpath d=\'M5 13l5 5 9-11\' fill=\'none\' stroke=\'white\' stroke-width=\'4\' stroke-linecap=\'round\' stroke-linejoin=\'round\'/%3E%3C/svg%3E") center/20px no-repeat}.nvr span{flex:1}.nvr em{font-style:normal;font-weight:400;font-size:16px;color:var(--gr);white-space:nowrap}.sch.no i.pr{background:#3f9b43;color:#fff}';
// la scritta corta sulla tessera
export function cartellino(G, d) { const L = serve(G, d), m = L.find(x => !x.ok); return m ? m.q === 'ab' ? m.breve : 'Prima: ' + m.breve : 'Aprilo'; }
export const annuncio = (G, d) => { const o = origine(G, d); return `Nuovo: ${d.n}` + (o ? `. Grazie a: ${o.n}` : ''); };
export class Novita {
  constructor(k) { this.k = k; this.t = 2; }
  get G() { return this.k.G; }
  // quella che lui aspetta si apre appena c'è tutto
  passo(dt) { const s = this.G.st; if (!s.vo || (this.t -= dt) > 0) return null; this.t = 1.5; const d = DEF[s.vo]; if (!d || this.G.sbloccato(d)) { delete s.vo; return null; } if (!maturo(this.G, d)) return null; delete s.vo; return this.G.apriNovita(d.id); }
  apri(d) { const G = this.G, k = this.k; if (G.sbloccato(d)) return k.scegli(d); if (!G.apriNovita(d.id)) return; if (G.st.vo === d.id) delete G.st.vo; k.snd.festa?.(); k.sporco(); k.chiudi(); k.apriCostruisci(d.cat); k.scegli(d); }
  scheda(d, via) {
    const k = this.k, G = this.G, el = k.el, L = serve(G, d); if (L.every(x => x.ok)) return this.apri(d);
    const im = new Image(); im.alt = ''; im.className = 'nvf'; k.foto(d, im); const R = L.map(x => { const r = el('div', 'nvr' + (x.ok ? ' si' : '')); r.append(el('i'), el('span', '', x.t), x.ok ? el('em', '', 'fatto') : el('em', '', x.n > 1 || x.q === 'ab' ? `${x.v} su ${x.n}` : 'manca')); return r; });
    const m = L.find(x => !x.ok && x.q !== 'ab') || L.find(x => !x.ok), c = DEF[DEF[m.k]?.poi || m.k], ap = c && G.sbloccato(c), F = figli(d.era || d.id).filter(x => !G.sbloccato(x)).slice(0, 3).map(x => x.n); if (!via) { G.st.vo = d.id; k.sporco(); }
    k.foglio(d.n, im, el('p', 'sgf', 'Arriva quando hai:'), ...R, c && k.bott(m.q === 'ab' ? 'Costruisci una casa' : (ap ? 'Vai a: ' : 'Da dove nasce: ') + c.n, () => { if (!ap) return this.scheda(c, 1); k.chiudi(); k.apriCostruisci(c.cat); k.scegli(c); }), F.length ? el('p', 'nt', 'Poi porta: ' + F.join(', ') + '.') : null); k.centro();
  }
}
