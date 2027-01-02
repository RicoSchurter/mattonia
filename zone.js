// Le zone: lui mette insieme le cose come vuole, il gioco se ne accorge e le premia. Mai un obbligo, mai una penalità: le stelle guadagnate restano.
import { DEF } from './dati.js'; import { dono3 } from './zone_doni.js'; import { Vive } from './zone_vive.js';
const { max, min, hypot, round, floor } = Math, R = s => new RegExp('^(' + s + ')$');
// [chiave, nome, colore, cosa ne fa parte, dove si apre il catalogo, tipi diversi che esistono]
export const ZONE = [
  ['ca', 'Zona delle casette', '#ee7b1e', R('casa|casa3|chalet|schiera|mia_casa|torre'), 'case'],
  ['po', 'Zona popolare', '#b5652b', R('palazzina|condominio|schiera'), 'case'],
  ['lu', 'Zona di lusso', '#c79a1b', R('villa|gioielli|moda|hotel|terme|golf|tennis|padel|ristorante|portotur|ambasciata|g_italia|g_rose|opera'), 'case'],
  ['ce', 'Centro città', '#c7202a', R('market|forno|bar|pizzeria|gelateria|fiori|libri|moda|giochi|zap|galleria|burger|sushi|pasticceria|parrucchiere|mercato|cuccioli|ferramenta|ristorante|farmacia|banca|ufficio|uffposta|municipio|assicura|borsa|bancacen|grattacielo|tecno|giornale|hotel|congressi|dentista|piazzona|mio_market|mio_bar|mio_negozio'), 'negozi'],
  ['in', 'Zona industriale', '#5f6b78', R('fabbrica|segheria|magazzino|container|miniera|robot|fabgioc|cioccolato|limonata|gru|laboratorio|riciclo|navale|cabinael|pala|solare|solargrande|geoterm|diga|torreacqua|officina|benzina|lavaggio'), 'lavoro'],
  ['cp', 'Campagna', '#8a9a1f', R('fattoria|pollaio|stalla|frutteto|grano|girasoli|lavanda|orto|g_orto|apiario|granaio|caseificio|ranch|mulino|mulinoacqua|serra|vigneto|maneggio'), 'lavoro'],
  ['pa', 'Zona dei parchi', '#3f9b43', R('parco|parcogiochi|fontana|fonmed|fongra|obelisco|g_italia|g_giappo|g_rose|g_labirinto|labirinto|mio_svago|minigolf|laghetto|gazebo'), 'natura'],
  ['di', 'Luna park', '#d6408f', R('giostra|ruota|palloncini|autoscontri|calcinculo|montagne|circo|stregata|salagiochi|labirinto|g_labirinto|bowling|patatine|chiosco'), 'svago'],
  ['sp', 'Zona dello sport', '#1b62b8', R('basket|bmx|skatepark|minigolf|padel|tennis|palestra|calcio|pattinaggio|maneggio|golf|motocross|atletica|kart|piscina|stadio|arrampicata'), 'sport'],
  ['cu', 'Zona della cultura', '#7a3fa8', R('museo|gallarte|teatro|opera|biblioteca|libri|acquario|planetario|concerti|stelle|cinema|scuola|istituto|universita|scuolaprof|castello|rovine|tempio|torreciv|arco|osservatorio'), 'svago'],
  ['ma', 'Zona del mare', '#1f9bb0', R('porto|portotur|molo|bagnosole|faro|pescheria|navale|piattaf|bagnino|ombrellone|pontile'), 'viaggi'],
  ['mo', 'Villaggio di montagna', '#8a6038', R('baita|baita2|rustico|grotto|malga|stallamont|recintocapre|fienile|fontanalegno|cappella|rifugio|formaggi|curanimali|ortoterr|vignaterr|avventura|arrampicata|slittino|grotta|grottona|funivia'), 'montagna'],
].map(([k, n, c, r, cat]) => ({ k, n, c, r, cat }));
const DI = Object.fromEntries(ZONE.map(z => [z.k, z])), PASSI = [[4, 2], [9, 4], [16, 6]], LARGO = { ma: 34, mo: 30, cp: 22, pa: 24 };
// quanto manca alla prossima stella
export const passo = (z, st) => { const [n, t] = PASSI[st] || []; return n && { n, t: min(t, z.k === 'po' ? st + 1 : z.k === 'ca' ? st + 2 : t) }; };
const stelle = (z, n, t) => { let s = 0; while (s < 3) { const p = passo(z, s); if (n < p.n || t < p.t) break; s++; } return s; };
const TIP = new Map(), tipi = t => { let L = TIP.get(t); if (!L) { const e = DEF[t].era || t; TIP.set(t, L = ZONE.filter(z => z.r.test(e)).map(z => z.k)); } return L; };
// i gruppi di cose dello stesso genere, messe una accanto all'altra
export function trova(G) {
  const B = {}; for (const o of G.ogg) { if (o.cos != null || o.volo) continue; const L = tipi(o.t); if (!L.length) continue; const d = DEF[o.t], [w, p] = G.dims(d, o.r), q = { x: o.x, z: o.z, X: o.x + w, Z: o.z + p, t: d.era || o.t, o }; for (const k of L) (B[k] ||= []).push(q); }
  const F = []; for (const k in B) {
    const L = B[k], D = LARGO[k] || 18, v = new Uint8Array(L.length); for (let i = 0; i < L.length; i++) {
      if (v[i]) continue; v[i] = 1; const C = [i]; for (let j = 0; j < C.length; j++) { const a = L[C[j]]; for (let q = 0; q < L.length; q++) { if (v[q]) continue; const b = L[q]; if (max(b.x - a.X, a.x - b.X) < D && max(b.z - a.Z, a.z - b.Z) < D) { v[q] = 1; C.push(q); } } }
      const M = C.map(j => L[j]), T = new Set(M.map(m => m.t)).size; let x = 0, z = 0; for (const m of M) { x += (m.x + m.X) / 2; z += (m.z + m.Z) / 2; } x /= M.length; z /= M.length; let R = 12; for (const m of M) R = max(R, hypot((m.x + m.X) / 2 - x, (m.z + m.Z) / 2 - z)); F.push({ k, n: M.length, t: T, x, z, R, s: stelle(DI[k], M.length, T), M });
    }
  } return F.sort((a, b) => b.s - a.s || b.n - a.n);
}
// quanto rendono in più tutte le attività: una stella, un centesimo
export const premioZone = G => { let n = 0; for (const k in G.st.zo || {}) n += min(3, G.st.zo[k] | 0); return n * .01; };
export const quanteStelle = G => round(premioZone(G) * 100);
export class Zone {
  constructor(x) { Object.assign(this, x); this.L = []; this.t = 3; this.coda = []; this.vi = new Vive(this); this.er = 0; }
  get st() { const s = this.G.st.zo; return s && typeof s === 'object' && !Array.isArray(s) ? s : this.G.st.zo = {}; }
  // ogni tanto, e solo se è cambiato qualcosa, si guarda l'isola
  passo(dt) { if (this.er < 4) try { this.vi.passo(dt, this.G.st.ora ?? 9); } catch (e) { if (!this.er++) console.warn('zone vive', e); } this.guarda(dt); }
  tocca(x, y, sch, m) { return this.er < 4 && this.vi.tocca(x, y, sch, m); }
  // i regali delle stelle: si ricorda in G.st.zr quanti ne ha già dati ogni zona, così arrivano una volta sola anche alle isole di prima
  doni() { const G = this.G, Z = G.st.zo || {}, D = G.st.zr && typeof G.st.zr === 'object' ? G.st.zr : G.st.zr = {}; let n = 0; for (const { k } of ZONE) { const a = min(3, Z[k] | 0); for (let s = (D[k] | 0) + 1; s <= a; s++) { const [id, q] = dono3(k, s); G.inv[id] = (G.inv[id] || 0) + q; D[k] = s; n++; } } return n; }
  daMettere() { const I = this.G.inv; let n = 0; for (const { k } of ZONE) for (let s = 1; s < 4; s++) n += I[dono3(k, s)[0]] || 0; return n; }
  guarda(dt) { if ((this.t -= dt) > 0) return; this.t = 2.5; const G = this.G; if (this.V !== G.ver || this.N !== G.ogg.length) { this.V = G.ver; this.N = G.ogg.length; this.L = trova(G); this.nu = (this.nu || 0) + 1; } if (!this.k.calma() || G.libero || !this.L.some(z => z.s)) return; const pri = !G.st.zo, S = this.st;
    // un'isola già grande: le zone che ci sono si contano tutte insieme, con un avviso solo
    if (pri && this.L.reduce((a, z) => a + z.s, 0) > 2) { for (const z of this.L) S[z.k] = max(S[z.k] | 0, z.s); G.um = null; G._rT = 0; this.doni(); this.k.sporco(); return this.k.avviso(`Le tue zone hanno già ${quanteStelle(G)} stelle. I regali sono in Costruisci, Speciali`, 5200); }
    if (!this.k.posso()) return; if (!pri && !['slot', 'evg'].some(i => document.getElementById(i)?.hidden === false)) { const n = this.doni(); if (n) { this.k.sporco(); return this.k.avviso(n === 1 ? 'Un regalo per la tua zona. È in Costruisci, Speciali' : 'Regali per le tue zone. Sono in Costruisci, Speciali', 5200); } } for (const z of this.L) { const a = S[z.k] | 0; if (z.s > a) { S[z.k] = a + 1; G.um = null; G._rT = 0; this.festa(z, a + 1); return; } } }
  festa(z, s) { const k = this.k, G = this.G, d = DI[z.k], p = max(30, min(500, round(G.rendita() * s * 1.5 / 10) * 10)); G.soldi += p; if (!G.st.zm || typeof G.st.zm !== 'object') G.st.zm = {}; G.st.zm[z.k + s] = p; this.doni(); k.sporco(); k.snd.festa?.(); k.V.fx.festa(z.x, G.cima(floor(z.x), floor(z.z)) + 6, z.z, 70); k.avviso(`${d.n}: ${s === 1 ? 'prima stella' : s + ' stelle'}! +${k.fmt(p)} monete e ${['', 'un portale', '4 lampioni', 'un monumento'][s]}`, 5200); }
  // dove conviene continuare una cosa di questo genere: accanto alla sua zona, se c'è
  casa(d) { const L = tipi(d.id); let m = null; for (const z of this.L) if (L.includes(z.k) && z.n > 1 && (!m || z.n > m.n)) m = z; return m && { x: m.x, z: m.z }; }
  // le etichette viste da lontano: una per zona, mai due una sull'altra, mai sopra un nome scelto da lui
  etichette(dati) { const U = dati.map(q => [q.x, q.z]), E = []; for (const z of this.L) { if (!z.s) continue; if (U.some(([x, y]) => hypot(x - z.x, y - z.z) < max(42, z.R * .8))) continue; U.push([z.x, z.z]); E.push({ x: round(z.x), z: round(z.z), n: DI[z.k].n, col: DI[z.k].c, zona: z, s: z.s }); if (E.length > 11) break; } return E; }
  riga(z) {
    const k = this.k, el = k.el, b = el('button', 'zor'), S = min(3, this.G.st.zo?.[z.k] | 0), m = this.L.find(q => q.k === z.k), a = el('i'), im = new Image(), t = el('div'), s = el('u'); a.style.background = z.c; for (let j = 0; j < 3; j++) s.append(el('b', j < S ? 'on' : '', '★')); s.setAttribute('aria-label', S + ' stelle su 3');
    const p = S < 3 && passo(z, S), no = m ? m.n : 0, tt = m ? m.t : 0, d = DEF[dono3(z.k, min(3, S + 1))[0]]; let f = '', v = 1; if (!p) f = 'Completa. Bellissima.'; else { v = no ? min(1, no / p.n, tt / p.t) : 0; if (no >= p.n && tt < p.t) f = p.t - tt === 1 ? 'Manca un tipo diverso' : `Mancano ${p.t - tt} tipi diversi`; else if (no >= p.n) f = this.G.libero ? 'Arriva quando spegni il Modo libero' : 'La stella sta arrivando'; else if (!no) f = `${p.n} cose, una accanto all’altra`; else f = `${no} su ${p.n} cose` + (tt < p.t ? `, ${p.t} tipi diversi` : ''); }
    im.alt = ''; k.foto(d, im); const g = el('s'); g.style.setProperty('--v', round(v * 100) + '%'); g.style.setProperty('--c', z.c); t.append(el('strong', '', z.n), s, el('span', '', f), g); b.append(a, im, t); if (!no && !S) b.classList.add('zn');
    b.onclick = () => { k.chiudi(); this.isola(); if (m) { k.vola(m.x, m.z, max(70, min(150, m.R * 2.6))); if (p) setTimeout(() => this.k.avviso(f, 3200), 900); } else k.apriCostruisci(z.cat); }; return b;
  }
  scheda(tab) {
    const k = this.k, el = k.el, n = this.G.ogg.length; if (this.V !== this.G.ver || this.N !== n) { this.V = this.G.ver; this.N = n; this.L = trova(this.G); } const q = quanteStelle(this.G), L = [...ZONE].sort((a, b) => { const f = z => { const m = this.L.find(q => q.k === z.k); return (this.G.st.zo?.[z.k] | 0) * 100 + (m?.n || 0); }; return f(b) - f(a); }), U = this.QU();
    k.foglio(`Le zone: ${q} ${q === 1 ? 'stella' : 'stelle'}`, tab, el('p', 'sgf', q ? `La tua isola guadagna il ${q}% in più.` : 'Se tieni insieme le cose dello stesso genere arriva il regalo che vedi. Solo se ti va.'), this.daMettere() ? k.bott(this.daMettere() === 1 ? 'Metti il regalo' : 'Metti i regali: ' + this.daMettere(), () => { k.chiudi(); this.isola(); k.apriCostruisci('speciali'); }) : null, ...L.map(z => this.riga(z)), el('p', 'nt', 'E 1% di entrate in più, per sempre.'), k.bott('I nomi che scelgo io', () => U.lista(), 'bl')); k.centro();
  }
}
export const CSSZ = '.zog{font-size:15px;color:var(--gr);margin:12px 0 8px}.zor{display:grid;grid-template-columns:10px 84px 1fr;align-items:center;gap:12px;width:100%;min-height:84px;text-align:left;background:#eef4fa;border-radius:16px;padding:9px 14px 9px 10px;margin:0 0 8px}.zor:active{transform:translateY(2px)}.zor>i{width:10px;height:100%;border-radius:5px}.zor>img{width:84px;height:63px;object-fit:cover;border-radius:12px;background:#cdeaf5;display:block}.zor.zn>img{opacity:.5}.zor div{min-width:0;position:relative}.zor strong{display:block;font-weight:600;font-size:18px;line-height:1.15}.zor span{display:block;font-size:15px;color:var(--gr);line-height:1.25}.zor u{display:block;text-decoration:none;white-space:nowrap;line-height:1}.zor u b{font-size:19px;color:#c3ced9;font-weight:400;letter-spacing:2px}.zor u b.on{color:#e9a400}.zor s{display:block;height:8px;border-radius:4px;margin-top:6px;background:linear-gradient(90deg,var(--c) var(--v),#d5dfe8 var(--v))}#quart button small{display:block;font-size:13px;color:#d99600;letter-spacing:2px;line-height:1;font-weight:400}#quart button.zo{font-size:15px;min-height:44px;border-left-width:7px;padding:3px 12px 3px 9px;line-height:1.15}';
