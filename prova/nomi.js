// Nomi: ogni edificio può avere un nome, scritto davvero in mattoncini sulla sua insegna.
// Si disegna due volte: la prima per sapere quanto spazio c'è attorno all'insegna, la seconda con il nome nuovo, sempre intero e centrato.
import { Forma } from './motore.js'; import { DEF } from './dati.js';
const LE = 0x5E3A20, LC = 0x8A5A30, CR = 0xFFF3D0, GI = 0xF6BE1E, NE = 0x252A31, MAX = 14;
// solo lettere che sappiamo costruire
const BUONE = /[^A-Z0-9ÀÈÉÌÒÙ&\-.'! ]/g;
export const inMattoni = s => s.toLocaleUpperCase('it').replace(/[’‘`´]/g, "'").replace(/[^ÀÈÉÌÒÙ]/g, c => c.normalize('NFD').replace(/[\u0300-\u036f]/g, '')).replace(BUONE, '').replace(/\s+/g, ' ').trim();
export const pulito = s => (s || '').replace(/[’‘`´]/g, '’').replace(/\s+/g, ' ').trim().slice(0, MAX).trim();
export const nomeDi = o => o.nm || DEF[o.t].n;
const unita = s => Forma.largo(s, 1);
// pareti che l'insegna vecchia ha già dipinte sotto la scritta: se il nome è più largo la tavola si allarga con lui
const TAVOLA = { FORNO: [0x74492A, .3], TORRE: [NE, .2], PORTO: [NE, .25], FUNIVIA: [NE, .2] };
// quanto può allargarsi, quando la misura automatica non basta
const LARGHI = {};
// dove le scritte sono tante, qual è quella con il nome
const PRINCIPALE = { galleria: 'GALLERIA', benzina: 'VAI', radio: 'RADIO', montagne: 'MONTAGNE' };

// ---- lo spazio libero ----
// triangoli del modello visti dall'insegna: x a destra, y in alto, z verso chi guarda
function visti(m, f) {
  const [ox, oy, oz, r] = f, P = m.p, I = m.i, L = []; for (let i = 0; i < I.length; i += 3) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9; for (let j = 0; j < 3; j++) { const k = I[i + j] * 3, X = P[k] - ox, Y = P[k + 1] - oy, Z = P[k + 2] - oz, x = r === 1 ? -Z : r === 2 ? -X : r === 3 ? Z : X, z = r === 1 ? X : r === 2 ? -Z : r === 3 ? -X : Z; if (x < x0) x0 = x; if (x > x1) x1 = x; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    L.push([x0, x1, y0, y1, z0, z1]);
  } return L;
}
function largoMax(m, s) {
  const T = visti(m, s.f), Lo = Forma.largo(s.t, s.k), a = s.cx - Lo / 2 - s.k, b = s.cx + Lo / 2 + s.k, yb = s.y - 6 * s.k, yt = s.y + s.k, ym = (yb + yt) / 2; let l = -99, r = 99, l2 = -99, r2 = 99; const mu = [], g = Lo * .2;
  for (const [x0, x1, y0, y1, z0, z1] of T) {
    if (x0 > a - .08 && x1 < b + .08 && y0 > yb - .08 && y1 < yt + .08 && z0 > s.z - .3) continue;
    if (z1 > s.z - .06 && z0 < s.z + 1 && y1 > yb + .03 && y0 < yt - .03) { if (x0 >= b - .12) r = Math.min(r, x0); else if (x1 > b + .05 && x0 > s.cx) r = Math.min(r, b); if (x1 <= a + .12) l = Math.max(l, x1); else if (x0 < a - .05 && x1 < s.cx) l = Math.max(l, a); }
    else if (z0 >= s.z + 1 && z0 < s.z + 4.5 && y1 > yb + .1 && y0 < yt - .1) { if (x0 > s.cx) r2 = Math.min(r2, Math.max(x0 - .15, b + g)); else if (x1 < s.cx) l2 = Math.max(l2, Math.min(x1 + .15, a - g)); }
    else if (z1 > s.z - 1 && z1 <= s.z - .05 && y0 < ym && y1 > ym) mu.push([x0, x1]);
  }
  const c = x => mu.some(q => q[0] <= x && q[1] >= x); if (c(s.cx)) { let x = b - .1; while (x < b + 12 && (c(x) || c(x + .12))) x += .12; r = Math.min(r, x); x = a + .1; while (x > a - 12 && (c(x) || c(x - .12))) x -= .12; l = Math.max(l, x); } else { r = Math.min(r, s.cx + Lo * .8); l = Math.max(l, s.cx - Lo * .8); }
  r = Math.min(r, r2); l = Math.max(l, l2); return Math.max(b - a, 2 * Math.min(s.cx - l, r - s.cx) - .2);
}
// il posto migliore per una targhetta: una parete liscia vicino alla porta, altrimenti un cartello nel giardino
const righeDi = nm => { const p = nm.split(' '), A = [[nm]]; let b = null; for (let j = 1; j < p.length; j++) { const R = [p.slice(0, j).join(' '), p.slice(j).join(' ')], u = Math.max(...R.map(unita)); if (!b || u < b.u) b = { R, u }; } if (b) A.push(b.R); return A; };
function parete(m, f, px, nm) {
  const T = visti(m, f), P = .1, NX = 200, NY = 46, Z = new Float32Array(NX * NY).fill(-99), ix = x => Math.floor((x + 1) / P); let ult = -99;
  for (const [x0, x1, y0, y1, , z1] of T) { const a = Math.max(0, ix(x0 + .02)), b = Math.min(NX - 1, ix(x1 - .02)), c = Math.max(0, Math.floor((y0 + .02) / P)), d = Math.min(NY - 1, Math.floor((y1 - .02) / P)); for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) if (z1 > Z[i * NY + j]) Z[i * NY + j] = z1; } void ult;
  let best = null, co = 3.4; for (const k of [.085, .075, .065, .055]) for (const R of righeDi(nm)) { const w = (Math.max(...R.map(unita)) + 2.6) * k, h = (R.length * 6.2 + 1.4) * k, n = Math.ceil(w / P), q = Math.ceil(h / P); for (let j = 11; j + q < NY - 2; j++) for (let i = 1; i + n < NX - 1; i++) { const cx = (i + n / 2) * P - 1, cy = (j + q / 2) * P, e = Math.abs(cx - px) * .7 + Math.abs(cy - 2.3) * 1.1 + (.085 - k) * 14 + (Math.abs(cx - px) < .06 ? -.3 : 0); if (e >= co || cy - h / 2 < 2.5 && Math.abs(cx - px) < w / 2 + 1) continue; const z = Z[i * NY + j]; if (z < -50) continue; let ok = 1; for (let a = i; a <= i + n && ok; a += 1) for (let b = j; b <= j + q; b++) if (Math.abs(Z[a * NY + b] - z) > .035) { ok = 0; break; } if (ok) { co = e; best = { x: cx, y: cy, z, k, R }; } } }
  return best;
}
const spazi = new Map();
export class Targa {
  constructor(C, t, c, v, ex, nm) { this.L = []; this.nm = nm ? inMattoni(nm) : ''; if (!this.nm) return; const d = DEF[t], k = [t, d.var ? v % d.var : 0, ex].join('|'); this.d = d; let s = spazi.get(k); if (!s) { const m = C.modello(t, 0, 0, v, ex), I = (m.ins || []).filter(q => q.t.length > 1); s = { m, I, W: I.map(q => LARGHI[t] || largoMax(m, q)), pri: I.find(q => q.t === PRINCIPALE[t]) || I[0] }; if (!I.length) s.par = new Map(); spazi.set(k, s); if (spazi.size > 40) spazi.delete(spazi.keys().next().value); } this.s = s; this.n = 0; }
  // prima volta: prende nota. Seconda: mette il nome al posto della scritta principale
  insegna(F, t, cx, y, z, k, c, sf) { if (this.nm) return t.length > 1 && this.cambia(F, t, cx, y, z, k, c, sf, { g: 2.1 }, 1); this.L.push({ t, cx, y, z, k, f: [F.ox, F.oy, F.oz, F.r] }); this.zitta = 1; return false; }
  scritta(F, t, x, y, z, k, c, o) { if (this.zitta) { this.zitta = 0; return false; } if (this.nm) return t.length > 1 && this.cambia(F, t, x + Forma.largo(t, k) / 2, y, z, k, c, null, o || {}, 0); this.L.push({ t, cx: x + Forma.largo(t, k) / 2, y, z, k, f: [F.ox, F.oy, F.oz, F.r] }); return false; }
  cambia(F, t, cx, y, z, k0, c, sf, o, ins) {
    const s = this.s, i = this.n++, pri = s.pri; if (!pri || t !== pri.t) { this.zitta = ins; return false; } const M = s.W[i] ?? s.W[0], Lo = Forma.largo(t, k0), ta = TAVOLA[t], nm = this.nm; let R = [nm], k = Math.min(k0, M / (unita(nm) + 2));
    if (k < k0 * .6 && nm.includes(' ')) { const p = nm.split(' '); let b = null; for (let j = 1; j < p.length; j++) { const A = [p.slice(0, j).join(' '), p.slice(j).join(' ')], u = Math.max(...A.map(unita)), q = Math.min(k0 * .56, M / (u + 2)); if (!b || q > b.q) b = { A, q }; } if (b.q > k * 1.12) { R = b.A; k = b.q; } }
    const L = Math.max(...R.map(q => Forma.largo(q, k))), yc = y - 2.5 * k0, P = Math.max(Lo + 2 * k0, L + 2 * k); if (sf != null) F.box(cx - P / 2, y - 6 * k0, z - .16, P, 7 * k0, .2, sf); else if (ta && L + 2 * k > Lo + 2 * ta[1]) F.box(cx - L / 2 - k, y - 5 * k0 - .14, z - .13, L + 2 * k, 5 * k0 + .28, .17, ta[0]);
    R.forEach((q, j) => { const Y = R.length > 1 ? yc + (j ? -.55 : 5.55) * k : yc + 2.5 * k, l = Forma.largo(q, k); this.zitta = 1; this.righe(F, q, cx - l / 2, Y, z, k, c, o); }); this.zitta = 0; return true;
  }
  righe(F, q, x, y, z, k, c, o) { const pa = F.k, n = F.m.length; F.testo(q, x, y, z, k, c, o); for (let i = n + 2; i < F.m.length; i += 4) F.m[i] = pa; F.k = pa + 1; }
  // niente insegna: una targhetta accanto alla porta, o un cartello davanti
  fine(F, bx, bz) {
    if (!this.nm || this.s.I.length) return; const { s, d, nm } = this, U = unita(nm), o = { g: 0, r: .5 }; F.at(...F._o); F.muri = 0;
    if (d.lib) { const k = Math.min(.1, 3.6 / (U + 2)), w = Math.max(1.6, (U + 2.4) * k), h = Math.max(.82, 7.6 * k), x = Math.min(9.4, 11.75 - w / 2), y = 1.86; F.box(x - w / 2, y - h / 2, 11.12, w, h, .17, GI); this.righe(F, nm, x - Forma.largo(nm, k) / 2, y + 2.5 * k, 11.22, k, NE, o); return; }
    let q = s.par.get(nm); if (q === undefined) { q = d.pad === 'n' && d.luogo ? null : parete(s.m, [(d.W - d.w) / 2, .06, bz, 0], d.px, nm); s.par.set(nm, q); }
    if (q) { const { k, R } = q, w = (Math.max(...R.map(unita)) + 2.6) * k, h = (R.length * 6.2 + 1.4) * k; F.box(q.x - w / 2, q.y - h / 2, q.z - .03, w, h, .11, LE, { r: .5 }); R.forEach((t, j) => this.righe(F, t, q.x - Forma.largo(t, k) / 2, q.y + (2.5 + (R.length > 1 ? j ? -3.1 : 3.1 : 0)) * k, q.z + .01, k, CR, o)); return; }
    const k = Math.min(.09, 3.9 / (U + 2.6)), w = (U + 2.6) * k, h = 7.6 * k, z = d.D - bz - .62, t = s.m, cx = d.px; let X = null, me = 99; for (let x = w / 2 + .3 - bx; x <= d.W - bx - w / 2 - .3; x += .25) { const a = Math.floor(x + bx - w / 2), b = Math.floor(x + bx + w / 2), j = Math.floor(z + bz); let y = 0; for (let i = a; i <= b; i++) y = Math.max(y, t.top[i * t.d + j] || 0); const e = Math.abs(Math.abs(x - cx) - w / 2 - 1.3) + (Math.abs(x - cx) < w / 2 + 1.1 ? 30 : 0) + (y > .5 ? 12 + y : 0); if (e < me) { me = e; X = x; } } if (X === null) X = cx;
    for (const e of [-1, 1]) F.box(X + e * (w / 2 - .22) - .09, .1, z - .09, .18, 1.5, .18, LC, { r: .6 }); F.box(X - w / 2, 1.05, z - .02, w, h, .17, LE, { r: .5 }); this.righe(F, nm, X - Forma.largo(nm, k) / 2, 1.05 + h / 2 + 2.5 * k, z + .09, k, CR, o);
  }
}
// ---- come ne parla la gente ----
const F_ = /^(casa|villa|baita|malga|fattoria|scuola|pizzeria|gelateria|libreria|farmacia|banca|piscina|palestra|stazione|torre|fontana|piazza|biblioteca|pasticceria|trattoria|osteria|boutique|bottega|cantina|officina|cappella|stalla|fabbrica|taverna|locanda|pensione|clinica|galleria|giostra|spiaggia|cascina|macelleria|ferramenta|gioielleria|discoteca|sala|segheria|funivia|centrale|terrazza|tana|zona)$/i, M_ = /^(bar|caffè|caffe|forno|negozio|market|supermercato|mercato|parco|ristorante|grotto|rifugio|cinema|teatro|museo|hotel|palazzo|porto|castello|chiosco|circolo|club|pub|giardino|laghetto|lago|campo|campeggio|centro|municipio|comune|faro|mulino|panificio|salone|bagno|lido|golf|bowling|circo|tempio|vigneto|ranch|maneggio|molo|cantiere|garage|burger|sushi|fienile|laboratorio|deposito|bistrot|tabacchi|cortile|bosco|condominio|minigolf|luna)$/i, S_ = /^(stadio|studio|zoo|sport|spaccio|skatepark|stabilimento)$/i, V_ = /^(albergo|asilo|acquario|ospedale|orto|ufficio|edicola|enoteca|arena|osteria|officina|aeroporto|ostello|agriturismo|hotel)$/i;
export function luogo(nm) { const a = nm.split(/[ ’']/)[0]; if (/^(il|lo|la|l|i|gli|le|da|dal|dalla|al|alla)$/i.test(a)) return /^da/i.test(a) ? nm[0].toLowerCase() + nm.slice(1) : /^al/i.test(a) ? nm[0].toLowerCase() + nm.slice(1) : 'a ' + nm; return V_.test(a) ? 'all’' + nm : F_.test(a) ? 'alla ' + nm : S_.test(a) ? 'allo ' + nm : M_.test(a) ? 'al ' + nm : 'da ' + nm; }

// ---- la scheda per scegliere il nome ----
const IDEE = d => { const p = { casa: 'Casa', case: 'Casa', montagna: 'Baita' }[d.cat], n = d.n.split(' ')[0]; return p || (n.length <= 9 ? n : ''); };
export function scheda({ G, V, C, el, foglio, bott, fai, cambiato, vola, avviso, snd, apri }, o) {
  const d = DEF[o.t], pr = o.nm, i = el('input', 'inp'), metti = n => { if ((o.nm || '') === (n || '')) return; o.nm = n || undefined; G.sporca(o); G.aggiorna(); }; i.type = 'text'; i.maxLength = MAX; i.value = o.nm || ''; i.placeholder = IDEE(d) ? IDEE(d) + ' Rico' : d.n; i.autocomplete = 'off'; i.autocapitalize = 'words'; i.spellcheck = false; i.setAttribute('aria-label', 'Nome'); i.enterKeyHint = 'done';
  // l'insegna si aggiorna mentre scrivi
  let t = 0; i.oninput = () => { clearTimeout(t); t = setTimeout(() => { if (i.isConnected && G.ogg.includes(o)) metti(pulito(i.value)); }, 320); }; const via = () => { clearTimeout(t); oss.disconnect(); }, fo = document.getElementById('foglio');
  const salva = n => { via(); metti(n); if ((n || '') !== (pr || '')) { registra(); snd.festa(); avviso(n || d.n); } apri({ ogg: o }); };
  // chiuso senza confermare: quello che ha scritto resta comunque
  const registra = () => { if ((o.nm || '') === (pr || '') || !G.ogg.includes(o)) return; fai(() => { o.nm = pr; G.sporca(o); }); cambiato(); };
  const oss = new MutationObserver(() => { if (i.isConnected && fo.classList.contains('su')) return; via(); if (G.ogg.includes(o)) metti(pulito(i.value)); registra(); });
  foglio('Nome', i, bott('Va bene', () => salva(pulito(i.value))), pr && bott('Togli il nome', () => salva(''), 'bl')); oss.observe(document.getElementById('corpo'), { childList: true }); oss.observe(fo, { attributes: true, attributeFilter: ['class'] }); i.onkeydown = e => { if (e.key === 'Enter') salva(pulito(i.value)); };
  // la vista si mette davanti all'insegna
  const [w, p] = G.dims(d, o.r), m = G.modello(o.t, o.r, o.c, o.v, o.ex); vola(o.x + w / 2, o.z + p / 2, Math.max(30, Math.min(64, Math.max(w, p) * 2.6)), o.y + Math.min(5, m.hm * .4), .8, .3, o.r * Math.PI / 2 + .12); void V; void C;
}
