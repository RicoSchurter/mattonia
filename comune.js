// Il Comune: chi lavora, chi cerca, chi studia, cosa entra e cosa esce. Poche cose, sempre chiare. Non si va mai sotto zero.
import { premioZone } from './zone.js';
import { DEF, CAT } from './dati.js';
const q1 = v => Math.max(0, Math.min(1, v));
// lavori per cui serve aver studiato
export const QUAL = /^(ospedaleg?|scuolag?|istituto|universitag?|tribunale|tribfed|parlamento|governo|ambasciata|banca|bancacen|borsa|assicura|grattacielo|tecnog?|laboratorio|robotg?|osservatorio|rampag?|spaziog?|dentista|vet|farmacia|municipio|giornale|radio|studiotvg?|congressig?|aeroporto|digag?|geotermg?|biblioteca|planetario|stelle)$/;
const pubb = d => d.tipo === 'ed' && (d.cat === 'servizi' || /^(stazioneg?|aeroporto|biblioteca|museog?)$/.test(d.id));
export function societa(C) {
  if (C._so && C._soV === C.ver && C._soI === C._imp) return C._so; const ab = C.ab(), P = C.gente?.() || [], n = P.length, k = n ? ab / n : 1, c = e => n ? P.reduce((a, p) => a + (p.eta === e), 0) * k : ab * { bimbo: .25, adulto: .6, anziano: .15 }[e];
  const bimbi = Math.round(c('bimbo')), anziani = Math.round(c('anziano')), cura = n ? Math.round(P.reduce((a, p) => a + (p.cura ? 1 : 0), 0) * k) : 0, rag = n ? Math.round(c('ragazzo')) : 0, adulti = Math.max(0, ab - bimbi - anziani - cura - rag); let posti = 0, occ = 0, pq = 0, oq = 0, bott = 0, istr = 0, serv = 0, cassa = 0, urc = 0, prof = 0; const apre = [];
  for (const o of C.vivi) { const d = DEF[o.t]; if (d.tipo === 'ed' && o.cos == null && pubb(d)) serv += Math.round(d.c / 90); if (o.cos == null && !o.volo) { if (o.t === 'cassadis') cassa++; else if (o.t === 'urc') urc++; else if (o.t === 'scuolaprof' || o.t === 'formazione') prof++; } if (d.s?.istruzione && (C.collegato(o) || d.luogo)) istr += d.s.istruzione; if (!d.p || o.volo || d.lib && (o.np || 0) < 12 || !C.collegato(o) && !d.monte) continue; const i = Math.min(d.p, o.imp || 0); posti += d.p; occ += i; if (d.p > 1) bott++; if (QUAL.test(d.id)) { pq += d.p; oq += i; } if (i < d.p) apre.push(o); }
  if (C.vig) { posti += C.vig.n; occ += C.vig.o; } const lav = Math.min(occ, adulti), disoc = Math.max(0, adulti - occ), lib = posti - occ, banchi = Math.round(istr * .35), iq = q1(banchi / Math.max(1, bimbi)), dipl = Math.round(adulti * (.25 + .45 * iq + Math.min(.2, prof * .1))), giov = n ? rag : Math.round(adulti * .12), app = Math.min(giov, prof ? bott : Math.ceil(bott / 3));
  C._soV = C.ver; C._soI = C._imp; return C._so = { cura, cassa, urc, prof, ab, bimbi, anziani, adulti, posti, occ, lav, disoc, lib, banchi, iq, dipl, giov, app, bott, pq, oq, serv, apre };
}
// entrate e uscite al minuto
export function conti(C) { const s = societa(C); let att = 0; for (const o of C.ogg) att += C.resa(o); att = Math.ceil(att * (1 + premioZone(C)) - 1e-6); const tasse = Math.round(Math.min(s.lav * 1.5 + s.app + s.anziani * .5, 14 + Math.sqrt(s.lav + s.app) * 2)), tot = 12 + att + tasse, contr = s.lav, a0 = s.cassa ? Math.max(0, s.disoc * 3 - contr) : 0, b0 = s.serv, k = Math.min(1, tot * .45 / Math.max(1, a0 + b0)), aiuti = Math.round(a0 * k), servizi = Math.round(b0 * k); return { contr, ind: s.cassa ? s.disoc * 3 : 0, base: 12, att, tasse, aiuti, servizi, entra: tot, esce: aiuti + servizi, netto: tot - aiuti - servizi }; }
// chi può cominciare a lavorare adesso: la stessa regola ovunque
export const cercaLavoro = p => !p.lav && !p.cura && !p.morto && p.eta === 'adulto';
// qualcuno trova lavoro da solo: una persona alla volta
export function impiega(C, V) {
  const s = societa(C); if (!s.apre.length || s.occ >= s.adulti) return null; const L = s.apre.filter(o => !QUAL.test(o.t) || s.oq < s.dipl), o = L[Math.floor(Math.random() * L.length)]; if (!o) return null; const P = V?.P || [], p = P.find(cercaLavoro); if (!p && P.length && P.length >= s.ab) return null; o.imp = (o.imp || 0) + 1; C._imp = (C._imp || 0) + 1; C.frV = C.um = null; if (p) { p.lav = o; (o.chi ||= []).push(p); V.veste(p); } return { o, p };
}
const meno = (C, L) => L.filter(Boolean).sort((a, b) => C.costo(a) * (1 + C.conta(a.id)) - C.costo(b) * (1 + C.conta(b.id)))[0];
// un consiglio solo, il più utile adesso
export function consiglio(C) {
  const s = societa(C), u = C.umore().cons, L = CAT.filter(d => d.tipo === 'ed' && !d.raro && !d.lib && C.sbloccato(d)); if (u?.scol) return u;
  if (s.disoc - s.lib >= 3 && s.disoc > s.adulti * .12) { const d = L.filter(d => d.p > 1 && d.r && !QUAL.test(d.id) && !d.mare).sort((a, b) => C.costo(a) / a.p * (1 + C.conta(a.id)) - C.costo(b) / b.p * (1 + C.conta(b.id)))[0]; if (d) return { d, t: `Mancano ${s.disoc - s.lib} posti di lavoro.` }; }
  if (s.disoc >= 2 && !s.cassa) { const d = L.find(d => d.id === 'cassadis'); if (d) return { d, t: 'Chi cerca lavoro non ha ancora una cassa disoccupazione.' }; }
  if (s.cura >= 3) { const d = L.find(d => d.id === 'asilo'); if (d) return { d, t: `${s.cura} genitori sono a casa con i figli piccoli. Con un asilo possono lavorare.` }; }
  if (s.giov - s.app >= 2 && !s.prof) { const d = L.find(d => d.id === 'scuolaprof'); if (d) return { d, t: 'I giovani vogliono imparare un mestiere.' }; }
  if (s.bimbi >= 4 && s.banchi < s.bimbi * .8) { const d = meno(C, L.filter(d => d.s?.istruzione >= 15)); if (d) return { d, t: `${s.bimbi - s.banchi} bambini non hanno un banco a scuola.` }; }
  if (s.pq - s.oq >= 2 && s.oq >= s.dipl) { const d = meno(C, L.filter(d => d.s?.istruzione)); if (d) return { d, t: 'Servono persone che hanno studiato.' }; }
  if (s.lib >= 4 && s.disoc < 2) { const d = meno(C, L.filter(d => d.ab)); if (d) return { d, t: `${s.lib} posti di lavoro liberi. Servono nuovi abitanti.` }; }
  return u || null;
}
const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
export function righe(C) {
  // genitori a casa: né al lavoro né disoccupati
  const s = societa(C), R = []; R.push(['Lavoro', s.adulti ? q1(1 - s.disoc / s.adulti) : 0, !s.adulti ? 'Ancora nessun adulto' : s.disoc ? `${pl(s.lav, 'lavora', 'lavorano')}, ${pl(s.disoc, 'cerca lavoro', 'cercano lavoro')}` : `${pl(s.lav, 'lavora', 'lavorano')}, nessuno cerca`]);
  if (s.disoc || s.cassa) { const c = conti(C); R.push(['Disoccupazione', !s.cassa ? 0 : c.ind ? q1(c.contr / c.ind) : 1, !s.cassa ? 'Manca la cassa disoccupazione' : !s.disoc ? 'La cassa è in equilibrio' : c.contr >= c.ind ? 'I contributi di chi lavora bastano' : 'Troppi senza lavoro: la cassa costa']); }
  R.push(['Personale', s.posti ? q1(s.occ / s.posti) : 0, !s.posti ? 'Ancora nessuna attività' : s.lib ? `${pl(s.lib, 'posto libero', 'posti liberi')} su ${s.posti}` : 'Tutti i posti sono coperti']);
  R.push(['Scuola', s.bimbi ? q1(s.banchi / s.bimbi) : 1, s.bimbi ? `${pl(s.bimbi, 'bambino', 'bambini')}, ${pl(s.banchi, 'banco', 'banchi')}` : 'Ancora nessun bambino']);
  if (C.vig) R.push(['Strisce davanti a scuola', -1, C.vig.o ? `${C.vig.chi.join(' e ')}: ${C.vig.o === 1 ? 'aiuta' : 'aiutano'} i bambini a passare` : 'Serve una persona che ferma le auto']);
  if (s.ab >= 12) R.push(['Apprendisti', s.giov ? q1(s.app / s.giov) : 1, s.giov ? `${s.app} su ${s.giov} ${s.giov === 1 ? 'giovane impara' : 'giovani imparano'} un mestiere` : 'Nessun giovane per ora']);
  if (s.cura) R.push(['A casa con i figli', -1, `${pl(s.cura, 'genitore', 'genitori')}: con un asilo ${s.cura === 1 ? 'può' : 'possono'} lavorare`]);
  if (s.pq) R.push(['Chi ha studiato', q1(s.dipl / Math.max(1, s.pq)), s.oq < s.pq ? `${pl(s.pq - s.oq, 'posto specializzato libero', 'posti specializzati liberi')}` : 'I lavori specializzati sono coperti']); return R;
}

// come stanno i gruppi: ognuno guarda le cose che contano per lui
const GR = [['Bambini', s => s.bimbi, { gioco: 1.3, istruzione: 1, natura: .6 }], ['Giovani', s => s.giov, { sport: 1.1, svago: 1, istruzione: .7 }], ['Famiglie', s => s.cura + s.adulti, { casa: 1, cibo: 1.2, sicurezza: .8, salute: .9, natura: .5 }], ['Chi lavora', s => s.lav, { lavoro: 1, trasporti: .9, energia: .9, svago: .6 }], ['Anziani', s => s.anziani, { salute: 1, panche: .9, natura: .9 }]];
const DICE = { gioco: 'Manca un posto per giocare', istruzione: 'Manca la scuola', natura: 'Serve più verde', sport: 'Vorrebbero fare sport', svago: 'La sera si annoiano', casa: 'Serve una casa', cibo: 'Mancano negozi dove mangiare', sicurezza: 'Vorrebbero più sicurezza', salute: 'Manca un medico', lavoro: 'In tanti cercano lavoro', trasporti: 'Ci si muove a fatica', energia: 'La corrente non basta', panche: 'Manca una panchina dove sedersi' };
export function gruppiUm(C) { const s = societa(C), B = new Map(C.umore().v.map(([k, v]) => [k, v])); return GR.map(([n, f, W]) => { const q = f(s); let a = 0, b = 0, pk = null, pv = .8; for (const k in W) if (B.has(k)) { const v = B.get(k); a += v * W[k]; b += W[k]; if (v < pv) { pv = v; pk = k; } } return { n, q, v: b ? a / b : 1, t: pk ? DICE[pk] : 'Stanno benissimo' }; }).filter(g => g.q > 0); }
