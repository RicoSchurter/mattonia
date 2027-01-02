// Le idee: una lampadina. La tocchi quando vuoi: una proposta alla volta, si fa con un tocco, se ne chiede un'altra o si chiude. Mai da sola (Rico, 02.01.2027: "che guidi il gioco ma che non sia invasivo")
import { DEF } from './dati.js'; import { nomeDi } from './nomi.js'; import { consiglio } from './comune.js'; import { serve } from './albero.js'; import { SI } from './isole_salvate.js';
const $ = i => document.getElementById(i), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const sv = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const LAMPA = sv('<path d="M9 17.500h6M10 20.500h4M12 3a6.300 6.300 0 0 0-3.800 11.300c.6.500.9 1.100.9 1.800h5.800c0-.7.3-1.300.9-1.800A6.300 6.300 0 0 0 12 3z"/>');
export const ICO = {
  Sposta: sv('<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>'),
  Gira: sv('<path d="M20 12a8 8 0 1 1-2.500-5.800M20 3v4.500h-4.500"/>'),
  Copia: sv('<rect x="8.500" y="8.500" width="12" height="12" rx="2.500"/><path d="M15.500 8.500V6A2.500 2.500 0 0 0 13 3.500H6A2.500 2.500 0 0 0 3.500 6v7A2.500 2.500 0 0 0 6 15.500h2.500"/>'),
  Colori: sv('<path d="M12 3.500s6.500 6.800 6.500 11a6.500 6.500 0 0 1-13 0c0-4.200 6.500-11 6.500-11z"/><path d="M8.700 15.300a3.400 3.400 0 0 0 2.600 2.700"/>'),
  Togli: sv('<path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l.9 13h9.200l.9-13M10.300 11v5M13.700 11v5"/>'),
};
const CSS = `
#lampa{position:fixed;right:12px;bottom:calc(98px + var(--sb));width:58px;height:58px;border-radius:50%;background:#fff;color:var(--ink);display:grid;place-items:center;box-shadow:0 4px 0 #0002,0 6px 16px #0b1d3a22;z-index:1}#lampa svg{width:30px;height:30px}#lampa:active{transform:translateY(2px)}
#lampa.on{background:var(--giallo);box-shadow:0 4px 0 #c4920c,0 6px 16px #0b1d3a22}#lampa[hidden],body:not([class=""]) #lampa,html:is(.slot,.scena,.ninna,.visita,.tur1,.idea) #lampa,html:has(#zcard:not([hidden])) #lampa,html:has(#foglio.su) #lampa,body:has(#evg:not([hidden])) #lampa{display:none}
#rich{right:82px!important}html.slot #idea,body:not([class=""]) #idea,#idea[hidden]{display:none}html.idea #rich{display:none!important}
#idea{position:fixed;left:12px;right:12px;bottom:calc(98px + var(--sb));max-width:430px;margin:auto;background:#fff;border-radius:22px;padding:12px;box-shadow:0 5px 0 #0002,0 10px 26px #0b1d3a22;animation:slo .22s;z-index:2}
#idea .t{display:grid;grid-template-columns:76px 1fr 40px;gap:12px;align-items:center;min-height:76px}#idea .t.no{grid-template-columns:1fr 40px;padding-left:6px}#idea img{width:76px;height:76px;object-fit:cover;border-radius:15px;background:#cfe9f5}#idea b{display:block;font-size:18px;font-weight:600;line-height:1.16}#idea p{margin:3px 0 0;font-size:16px;line-height:1.22;color:var(--gr)}
#idea .x{align-self:start;width:44px;height:44px;margin:-6px -6px 0 0;font-size:24px;background:none;color:var(--gr)}#idea .f{display:grid;grid-template-columns:1.5fr 1fr;gap:10px;margin-top:11px}#idea .f button{min-height:52px;border-radius:16px;font-size:17px;font-weight:600;background:#dbe8f6;box-shadow:0 4px 0 #a9c2dd;padding:0 8px;line-height:1.1}#idea .f .si{background:var(--giallo);box-shadow:0 4px 0 #c4920c}#idea .f button:active{transform:translateY(2px);box-shadow:none}
.rap{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:7px;margin:2px 0 14px}.rap+.bt{margin-top:0}.rap button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:64px;border-radius:16px;background:#e8f0f9;font-size:15px;font-weight:600;padding:6px 0;color:var(--ink)}.rap svg{width:26px;height:26px}.rap button:active{transform:translateY(2px)}.rap .to{background:#fbe3e3;color:#a3141c}
@media (orientation:landscape) and (max-height:520px){#idea{left:auto;margin:0;width:420px}#lampa{bottom:calc(84px + var(--sb))}}`;

export class Idee {
  constructor(k, q) {
    this.k = k; this.q = q; this.viste = new Map(); this.t = 3; const s = el('style'); s.textContent = CSS; document.head.append(s);
    const l = this.l = el('button'); l.id = 'lampa'; l.hidden = true; l.innerHTML = LAMPA; l.setAttribute('aria-label', 'Dammi un’idea'); l.onclick = () => { k.snd.clac(0, .5); this.apri(); };
    const c = this.c = el('section'); c.id = 'idea'; c.hidden = true; c.setAttribute('aria-live', 'polite'); document.body.append(l, c);
  }
  // le proposte possibili adesso, dalla più utile. Ognuna si calcola solo se tocca a lei
  *tutte() {
    const { k, q } = this, { G } = k, FA = k.FA, art = d => q.foto(d), lib = d => d && G.sbloccato(d), u = G.umore();
    for (const o of G.ogg) { const d = DEF[o.t]; if (d.tipo !== 'ed' || o.cos != null || o.volo || d.mare || d.monte || d.cat === 'speciali' || G.collegato(o)) continue; const L = FA.collega(o); if (L && FA.prezzoS(L) <= G.soldi) { yield { id: 'strada' + o.id, u: 1, t: nomeDi(o) + ': manca la strada', p: 'La faccio io, la più corta', i: art(d), v: [o.x + d.W / 2, o.z + d.D / 2, 80], si: 'Falla', fai: () => FA.faiStrada(L) }; break; } }
    // le monete non bastano per la prossima casa e ci vuole un po': prima qualcosa che fa crescere le entrate
    if (!G.libero && G.ab() >= 6) { const ca = Math.min(...q.CAT.filter(d => d.ab && d.tipo === 'ed' && !d.raro && !d.monte && G.sbloccato(d)).map(d => G.costo(d))), r = Math.max(1, G.rendita()), M = (ca - G.soldi) / r > 1.2 && k.BA?.migliore(); if (M && !M.vuoti && lib(M.d)) { const si = G.costo(M.d) <= G.soldi; yield { id: 'entrate' + M.d.id, u: 1, t: 'Entrate più alte: ' + M.d.n, p: si ? `Guadagna fino a ${k.fmt(M.d.r)} monete al minuto` : 'Mancano monete: te le presta la Banca', i: art(M.d), si: si ? 'Costruisci' : 'Vai alla Banca', fai: () => si ? this.prendi(M.d) : k.BA.apri() }; } }
    { const c = consiglio(G); if (c?.scol) yield { id: 'scol', u: 1, t: 'Qui manca la strada', p: c.t, v: [c.scol.x + 6, c.scol.z + 6, 70], si: 'Disegnala', fai: () => k.apriCostruisci('strade') }; else if (lib(c?.d)) { const n = q.quante(c.d); yield { id: 'c' + c.d.id, u: u.tot < .8 ? 1 : 0, t: (n > 1 ? n + ' × ' : '') + c.d.n, p: c.t, i: art(c.d), si: G.costo(c.d) <= G.soldi ? 'Sì, costruisci' : 'Guardalo', fai: () => this.prendi(c.d) }; } }
    if (q.SO() && !q.SO().sogno() && G.ab() >= 6) yield { id: 'sogno', u: 1, t: 'Realizzare un sogno', p: 'Un progetto grande, con calma', i: art(DEF.palco || DEF.fontana), si: 'Scegli', fai: () => q.SO().apri() };
    { const z = q.ZB()?.scuola(); if (z) yield { id: 'z' + z.o.id, u: 1, t: 'Davanti alla scuola mancano le strisce', p: 'Così i bambini passano sicuri', i: art(DEF[z.o.t]), v: z.v, si: 'Mettile', fai: z.fai }; }
    { const A = FA.storti(); if (A) yield { id: 'al' + A.ch, t: `Questi ${A.L.length} alberi sono un po’ storti`, p: 'Li metto in fila', i: art(DEF[A.L[0].t]), v: [A.L[0].x, A.L[0].z, 70], si: 'Allinea', fai: () => FA.allinea(A) }; }
    if (G.ab() >= 6) { const V = FA.spoglia(); if (V) { const s = V[V.length >> 1]; yield { id: 'v' + V[0].a + ',' + V[0].b, t: 'Questa via è spoglia', p: 'Alberi ai lati della strada', i: art(DEF.albero), v: [s.a * 6 + 3, s.b * 6 + 3, 90], si: 'Mettili', fai: () => FA.viale(V) }; } }
    { const L = []; for (const d of q.CAT) { if (!d.da || d.raro || d.era || G.sbloccato(d)) continue; const S = serve(G, d), m = S.filter(x => !x.ok); if (m.length !== 1 || m[0].q === 'ab' && m[0].n - m[0].v > 12) continue; const c = DEF[m[0].k]; if (lib(c)) L.push([m[0].n - m[0].v, d, m[0], c]); } L.sort((a, b) => a[0] - b[0]); for (const [, d, m, c] of L.slice(0, 4)) yield { id: 'n' + d.id, t: 'Manca poco: ' + d.n, p: 'Serve ' + (m.q === 'ab' ? m.n + ' abitanti' : m.breve) + (m.n > 1 ? `. Adesso ${m.v}` : ''), i: art(d), si: 'Sì, costruisci', fai: () => this.prendi(c) }; }
    for (const o of G.ogg) { const n = DEF[DEF[o.t].poi]; if (!n || o.cos != null || o.volo) continue; yield { id: 'g' + o.t, t: nomeDi(o) + ' può essere più grande', p: 'Non costa niente', i: art(n), v: [o.x + 8, o.z + 8, 95], si: 'Fallo grande', fai: () => q.GR().fai(o, n) }; break; }
    if (G.ogg.length > 8) yield { id: 'bello', t: 'Abbellire un punto', p: 'Fiori, panchine e luci dove vuoi tu', i: art(DEF.fiorc || DEF.fontana), si: 'Scegli dove', fai: () => k.MA.Q.abbellisci() };
    { const v = q.VI()?.L?.[0]; if (v?.m?.nome && !SI.visita) yield { id: 'vis' + v.m.nome, t: 'Una gita in barca', p: 'Vai a trovare ' + v.m.nome, si: 'Vediamo', fai: () => q.VI().scheda(v.m) }; }
    if (k.V.P.length) yield { id: 'passi', t: 'Due passi in città', p: 'Cammina tra la gente', i: art(DEF.panca), si: 'Andiamo', fai: () => q.cammina() };
    if (k.V.P.length > 3) yield { id: 'segui', t: 'Guarda la giornata di qualcuno', p: 'Lo seguo da vicino', si: 'Seguilo', fai: () => { const L = k.V.P.filter(p => !p.dentro), p = L[Math.floor(Math.random() * L.length)] || k.V.P[0]; k.segui(p); } };
    yield { id: 'libero', t: 'Oggi fai quello che vuoi', p: 'L’isola sta bene così', si: 'Costruisci', fai: () => k.apriCostruisci() };
  }
  prossima() { let m = null, n = 1e9; for (const x of this.tutte()) { const v = this.viste.get(x.id) || 0; if (!v) return x; if (v < n) { n = v; m = x; } } return m; }
  prendi(d) { const { k } = this; if (k.C.d > 130) k.C.d = 110; k.apriCostruisci(d.cat); if (k.G.costo(d) <= k.G.soldi || k.G.libero) k.scegli(d); else this.q.vaiA?.(d); }
  apri() {
    const { k, c } = this; let x; try { x = this.prossima(); } catch (e) { console.warn('idee', e); } if (!x) return; this.num = (this.num || 0) + 1; this.viste.set(x.id, this.num); this.l.classList.remove('on'); this.x = x; c.innerHTML = '';
    const t = el('div', x.i ? 't' : 't no'), d = el('div'), ch = el('button', 'x', '×'), f = el('div', 'f'), si = el('button', 'si', x.si), al = el('button', '', 'Altra idea'); if (x.i) { const i = new Image(); i.src = x.i; i.alt = ''; t.append(i); } d.append(el('b', '', x.t), el('p', '', x.p)); ch.setAttribute('aria-label', 'Chiudi'); ch.onclick = () => this.chiudi(); si.onclick = () => { this.chiudi(); k.snd.clac(0, .6); x.fai(); }; al.onclick = () => { k.snd.clac(0, .4); this.apri(); }; t.append(d, ch); f.append(si, al); c.append(t, f); c.hidden = false; document.documentElement.classList.add('idea'); k.snd.clac(0, .4); if (x.v) k.vola(x.v[0], x.v[1], Math.min(k.C.d, x.v[2]), undefined, .9);
  }
  chiudi() { this.c.hidden = true; this.x = null; document.documentElement.classList.remove('idea'); }
  get muto() { return !!this.k.FA.s?.muto; }
  // la lampadina si accende piano quando c'è qualcosa di utile e nuovo. Non si apre mai da sola
  passo(dt) {
    if ((this.t -= dt) > 0) return; this.t = 1.5; const { k } = this, s = k.FA.s, via = this.muto || !(s?.be >= 9) || !!SI.visita; if (this.l.hidden !== via) this.l.hidden = via; if (this.x && (via || document.body.className)) this.chiudi(); if (via || this.x || (this.n = (this.n || 0) + 1) % 8 || !k.calma()) return;
    let on = 0; try { for (const x of this.tutte()) { if (!x.u) break; if (!this.viste.has(x.id)) { on = 1; break; } } } catch (e) { console.warn('idee', e); } this.l.classList.toggle('on', !!on);
  }
}
