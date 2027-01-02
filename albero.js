// L'albero delle novità: ogni cosa nasce da una che c'è già. Il forno porta la pasticceria, la stalla il caseificio, la fabbrica il magazzino.
// Regola: "a|b" basta una delle due, "a+b" servono tutte e due, "a*3" ne servono tre. #gruppo conta un gruppo, @cosa conta strade, monti, alberi.
import { DEF, CAT } from './dati.js';
const { max, min, round } = Math;
const R = {
  // case
  casa3: 'casa*2', chalet: 'casa*2', rustico: '@monti', schiera: 'casa3', baita2: 'baita|rustico', palazzina: 'schiera', torre: 'casa3*2', villa: 'casa3*2+parco', condominio: 'palazzina*2',
  // mangiare e negozi
  patatine: 'market|bar', burger: 'bar|patatine', gelateria: 'bar|patatine', pizzeria: 'forno', pasticceria: 'forno', fiori: 'girasoli|parco', mercato: 'orto|fattoria+market', libri: 'scuola', ristorante: 'pizzeria', ferramenta: '#case*10', parrucchiere: '#negozi*6', moda: '#negozi*8', sushi: 'ristorante|pescheria', cuccioli: '#animali*5', giochi: 'giostra|ludoteca', zap: 'radio', galleria: '#negozi*12', gioielli: 'moda', mio_negozio: 'market', pescheria: 'porto',
  // campagna
  pollaio: 'fattoria', orto: 'market|forno', girasoli: 'fattoria|orto', mulino: 'grano', lavanda: 'girasoli', stalla: 'pollaio', g_orto: 'orto', frutteto: 'orto', apiario: 'girasoli|lavanda|frutteto', serra: 'orto|fiori', mulinoacqua: 'mulino', caseificio: 'stalla', granaio: 'mulino', ranch: 'stalla', limonata: 'frutteto', vigneto: 'frutteto|vignaterr', maneggio: 'ranch',
  // corrente e industria
  cabinael: '#att*3', pala: '#att*4', torreacqua: '#case*8', solare: 'pala', geoterm: 'solare', solargrande: 'solare*2', diga: 'mulinoacqua', segheria: 'ferramenta+@alberi*15', riciclo: '#att*12', fabbrica: 'segheria|ferramenta+cabinael|pala', magazzino: 'fabbrica', gru: 'condominio', cioccolato: 'pasticceria+fabbrica', fabgioc: 'giochi+fabbrica', miniera: 'fabbrica+@monti', container: 'porto+magazzino', robot: 'laboratorio+fabbrica', navale: 'porto+fabbrica', laboratorio: 'biblioteca+ospedale', spazio: 'laboratorio|osservatorio', rampa: 'spazio', tecno: 'zap|laboratorio',
  // uffici e palazzi
  uffposta: '#case*12', giornale: 'biblioteca', municipio: 'uffposta|polizia', assicura: 'banca', banca: 'municipio', ufficio: 'banca', borsa: 'banca', bancacen: 'banca', grattacielo: 'ufficio', congressi: 'hotel+ufficio|biblioteca', tribunale: 'municipio+polizia', ambasciata: 'municipio+hotel|portotur', governo: 'tribunale', tribfed: 'tribunale', parlamento: 'governo',
  // servizi
  asilo: 'parcogiochi|#case*4', ludoteca: 'parcogiochi|asilo', scuola: 'asilo|#case*5', istituto: 'scuola', scuolaprof: 'scuola', formazione: 'scuolaprof', biblioteca: 'libri', universita: 'biblioteca+istituto|scuola', pompieri: '#case*5', polizia: 'pompieri', carcere: 'polizia+municipio', farmacia: 'market+#case*5', ospedale: 'farmacia', dentista: 'farmacia', vet: 'cuccioli', casaanz: 'farmacia|#case*8', cassadis: '#att*3', urc: 'cassadis', bagnino: 'bagnosole',
  // muoversi
  bici: '@strade*25', fermata: '@strade*40', s_fer: 'fermata', stazione: '@binari*12', s_tra: 'stazione|fermata*3', parcheggio: '#negozi*4', benzina: 'parcheggio', lavaggio: 'benzina', officina: 'benzina', concessionaria: 'officina', ricarica: 'parcheggio+solare', autosilo: 'parcheggio*2', eliporto: 'ospedale', aeroporto: 'eliporto|hotel+stazione', porto: '#att*6', molo: 'porto|#case*8', faro: 'porto|molo', portotur: 'porto', piattaf: 'porto+acquario',
  // divertirsi
  labirinto: 'parco', cinema: 'bar', giostra: 'parcogiochi+gelateria|patatine', palloncini: 'giostra', ruota: 'giostra', autoscontri: 'giostra', calcinculo: 'autoscontri|ruota', salagiochi: 'cinema', circo: 'giostra', stregata: 'circo|rovine', montagne: 'ruota+autoscontri', bowling: 'salagiochi', radio: 'cinema', discoteca: 'radio', studiotv: 'radio', mio_svago: 'parco', hotel: 'stazione|portotur', bagnosole: 'molo', terme: 'hotel', campeggio: 'parco+baita|labirinto', zoo: 'vet',
  // arte e storia
  fonmed: 'fontana', obelisco: 'fonmed', fongra: 'obelisco', piazzona: 'mercato+obelisco', rovine: 'obelisco|cappella', torreciv: 'municipio|obelisco', arco: 'torreciv', tempio: 'rovine', castello: 'torreciv|rovine', museo: 'biblioteca|rovine', gallarte: 'museo', teatro: 'cinema+museo|biblioteca', opera: 'teatro', concerti: 'teatro', acquario: 'museo|pescheria', planetario: 'museo', stelle: 'museo', g_rose: 'fiori', g_italia: 'g_rose', g_giappo: 'g_italia', g_labirinto: 'labirinto+g_italia',
  // sport
  basket: 'parcogiochi', bmx: 'bici', skatepark: 'basket', minigolf: 'parco', piscina: 'basket|skatepark', tennis: 'basket', padel: 'tennis', calcio: 'scuola+basket', palestra: 'piscina|calcio', pattinaggio: 'piscina', stadio: 'calcio', golf: 'minigolf', motocross: 'bmx', atletica: 'calcio+palestra', kart: 'autoscontri|motocross',
  // montagna
  grotta: '@monti', grottona: 'grotta', mo_seg: '@monti', mo_fun: 'mo_seg', funivia: 'mo_seg|baita*2|rustico*2', recintocapre: '@monti+fattoria|pollaio|baita|rustico', fienile: 'recintocapre|stalla', ortoterr: '@monti+orto', arrampicata: '@monti+parcogiochi', grotto: '@monti+bar', cappella: 'baita|rustico', malga: 'recintocapre', stallamont: 'recintocapre', vignaterr: 'ortoterr', rifugio: 'funivia|mo_seg|grotto', formaggi: 'malga|caseificio', avventura: 'arrampicata', curanimali: 'recintocapre+stallamont|malga', slittino: 'funivia|mo_seg', osservatorio: '@monti+biblioteca',
};
const GRU = { case: ['case', d => !!d.ab], negozi: ['negozi', d => d.cat === 'negozi'], att: ['attività', d => d.p > 0], animali: ['animali', d => d.cat === 'animali'] }, ALB = /^(albero|ciliegio|acero|pino|cipresso|palma|betulla|abete|larice|castagno)$/;
const COS = { strade: [n => n + ' caselle di strada', G => { let n = 0; for (const s of G.str.values()) if (s.t !== 'fer') n++; return n; }, 's_asf'], binari: [n => n + ' caselle di binari', G => G.tipoStr('fer'), 's_fer'], monti: [() => 'Una montagna', G => G.st.monti || 0, 't_monte'], alberi: [n => n + ' alberi', G => { let n = 0; for (const o of G.ogg) if (ALB.test(o.t)) n++; return n; }, 'albero'] };
const vero = k => DEF[DEF[k]?.poi || k], id0 = d => d.era || d.id, CARTA = new Map();
// la regola di una cosa, già letta: gruppi di alternative e quanti abitanti
export function regola(d) {
  const k = id0(d); let r = CARTA.get(k); if (r) return r; const da = d.da || 0, ab = da < 16 ? 0 : da < 40 ? round(da * .5 / 5) * 5 : round(da * .48 / 5) * 5;
  r = { ab, G: R[k] ? R[k].split('+').map(g => g.split('|').map(a => { const [q, n] = a.split('*'); return { q, n: +n || 1 }; })) : [] }; if (!R[k] && da) r.ab = da; CARTA.set(k, r); return r;
}
const conta = (G, q) => q.startsWith('mo_') ? (G.st.mti?.i || []).filter(i => i.t === q.slice(3)).length : q[0] === '#' ? G.ogg.filter(o => o.cos == null && GRU[q.slice(1)][1](DEF[o.t])).length : q[0] === '@' ? COS[q.slice(1)][1](G) : (a => G.ogg.reduce((n, o) => n + (o.cos == null && (a.includes(o.t) || a.includes(DEF[o.t].era)) ? 1 : 0), 0))(q === 'casa' ? [q, 'mia_casa'] : [q, 'mio_' + q]);
const nome = (q, n) => q[0] === '#' ? n + ' ' + GRU[q.slice(1)][0] : q[0] === '@' ? COS[q.slice(1)][0](n) : (n > 1 ? n + ' × ' : '') + (vero(q)?.n || q), porta = q => q[0] === '#' ? { case: 'casa', negozi: 'forno', att: 'market', animali: 'cane' }[q.slice(1)] : q[0] === '@' ? COS[q.slice(1)][2] : vero(q)?.id;
const abit = G => max(G.st.maxAb || 0, G.ab());
// le condizioni di una cosa, una riga ciascuna: { t: cosa serve, v: quante ne ho, n: quante, ok, k: da dove cominciare }
export function serve(G, d) {
  const r = regola(d), L = r.G.map(g => { const A = g.map(a => ({ ...a, v: conta(G, a.q) })), s = A.find(a => a.v >= a.n), b = s || [...A].sort((x, y) => (G.sbloccato(vero(porta(y.q)) || {}) ? 1 : 0) - (G.sbloccato(vero(porta(x.q)) || {}) ? 1 : 0) || y.v / y.n - x.v / x.n)[0]; return { t: s ? nome(s.q, s.n) : A.slice(0, 5).map(a => nome(a.q, a.n)).join(' o '), breve: nome(b.q, b.n), v: min(b.v, b.n), n: b.n, ok: !!s, k: porta(b.q), q: b.q }; });
  if (r.ab) { const v = abit(G); L.push({ t: r.ab + ' abitanti', breve: 'Con ' + r.ab + ' abitanti', v: min(v, r.ab), n: r.ab, ok: v >= r.ab, k: 'casa', q: 'ab' }); } return L;
}
export const maturo = (G, d) => { const r = regola(d); return abit(G) >= r.ab && r.G.every(g => g.some(a => conta(G, a.q) >= a.n)); };
// da quale cosa nasce, per dirlo: la più nuova tra quelle che ci sono
export function origine(G, d) { let m = null, i = -1; for (const g of regola(d).G) for (const a of g) { if (a.q[0] === '@' || a.q[0] === '#') continue; for (const o of G.ogg) if ((o.t === a.q || DEF[o.t].era === a.q || o.t === 'mio_' + a.q) && o.id > i && conta(G, a.q) >= a.n) { i = o.id; m = a.q; } } if (m) return { n: vero(m).n, k: m, i }; const s = serve(G, d).find(x => x.q !== 'ab' && x.ok); return s ? { n: s.t, k: s.k, i: 0 } : null; }
// che cosa potrà nascere da questa
let FIG; export function figli(k) { if (!FIG) { FIG = new Map(); for (const c of CAT) if (c.da && !c.raro) for (const a of regola(c).G.flat()) { const L = FIG.get(a.q) || FIG.set(a.q, []).get(a.q); if (!L.includes(c)) L.push(c); } } return FIG.get(k) || []; }
// le cose chiuse che si possono già aprire
export const pronte = G => { const A = G.aperti(); return CAT.filter(d => d.da && !d.raro && !A.has(d.id) && maturo(G, d)); };
export const REGOLE = R;
