// I piccoli oggetti di tutti i giorni e le parole delle cartoline. Un solo disegno con tante cose dentro: si accende quella che serve.
import { Forma, Attori, lin } from './motore.js';
const W = 0xF3EFE6, R = 0xC7202A, GI = 0xF6BE1E, NE = 0x252A31, LE = 0x74492A, LC = 0xB07A45, GC = 0xC6CBD0, w = 0xffffff;
const bit = b => ({ an: [20 + b, 0, 0, 0, 0] }), c1 = b => ({ s: 1, ...bit(b) }), c2 = b => ({ s: 2, ...bit(b) }), o = b => ({ s: 0, ...bit(b) });
// copie ridisegnate a ogni passo: costa solo quello che si vede
export class Copie {
  constructor(sc, geo, n, ombra = true) { this.A = new Attori(sc, geo, n); this.A.q.castShadow = ombra; this.A.q.visible = false; this.n = 0; this.m = n; this.c = new Array(n).fill(0); this.d = new Array(n).fill(0); }
  metti(a, b, x, y, z, ry = 0, s = 1, rx = 0, rz = 0, cose = 0, fase = 0, amp = 0) { const i = this.n; if (i >= this.m) return; this.n++; if (this.c[i] !== a || this.d[i] !== b) { this.c[i] = a; this.d[i] = b; this.A.colora(i, a ?? w, b ?? w); } this.A.metti(i, x, y, z, ry, s, fase, amp, rx, rz, 0, cose); }
  fine() { const q = this.A.q; q.count = this.n; q.visible = this.n > 0; if (this.n) this.A.fine(); this.n = 0; }
}
// bucato: appeso al filo, che passa per l'origine. 0 maglietta 1 pantaloni 2 lenzuolo 3 calzini 4 vestitino 5 asciugamano a righe
export const PANNO = { maglia: 1, pantaloni: 2, lenzuolo: 4, calzini: 8, vestito: 16, telo: 32 };
export function panni() {
  const F = new Forma(); F.slot = 1; const t = .07, z = -t / 2, moll = (x, b) => F.box(x - .035, -.1, -.06, .07, .2, .12, GI, o(b));
  F.box(-.3, -.9, z, .6, .84, t, w, c1(0)); F.box(-.52, -.44, z, .24, .36, t, w, c1(0)); F.box(.28, -.44, z, .24, .36, t, w, c1(0)); F.box(-.12, -.16, z - .01, .24, .1, t + .02, W, o(0)); moll(-.4, 0); moll(.4, 0);
  F.box(-.29, -.34, z, .58, .3, t, w, c1(1)); F.box(-.29, -1.1, z, .25, .78, t, w, c1(1)); F.box(.04, -1.1, z, .25, .78, t, w, c1(1)); F.box(-.3, -.13, z - .01, .6, .08, t + .02, NE, o(1)); moll(-.22, 1); moll(.22, 1);
  F.box(-.72, -1.26, z, 1.44, 1.24, t, w, c1(2)); F.box(-.72, -1.1, z - .012, 1.44, .1, t + .024, w, c2(2)); moll(-.62, 2); moll(0, 2); moll(.62, 2);
  for (const x of [-.24, .1]) { F.box(x, -.5, z, .15, .46, t, w, c1(3)); F.box(x, -.58, z, .26, .13, t, w, c1(3)); F.box(x - .005, -.16, z - .012, .16, .07, t + .024, w, c2(3)); moll(x + .07, 3); }
  F.box(-.24, -.56, z, .48, .52, t, w, c1(4)); F.cyl(0, -1.16, 0, .5, .25, .64, w, 9, c1(4)); F.box(-.25, -.58, z - .012, .5, .08, t + .024, w, c2(4)); moll(-.18, 4); moll(.18, 4);
  F.box(-.36, -1.04, z, .72, 1.02, t, w, c1(5)); for (let i = 0; i < 3; i++) F.box(-.36, -.94 + i * .3, z - .012, .72, .1, t + .024, w, c2(5)); moll(-.3, 5); moll(.3, 5);
  return F.geo();
}
// cose fisse o quasi: 0 filo con i due pali 1 filo fra due case 2 bandierina e lettera (cassetta già nel disegno della casa) 3 cassetta delle lettere 4 sacco 5 scatola 6 zerbino 7 palloncini 8 regalo
export const COSA = { pali: 1, filo: 2, lettera: 4, cassetta: 8, sacco: 16, scatola: 32, palloni: 64, regalo: 128, cassetta1: 256 };
export function cose() {
  const F = new Forma(); F.slot = 1;
  for (const x of [-2.9, 2.9]) { F.box(x - .08, 0, -.08, .16, 2.3, .16, LC, o(0)); F.box(x - .08, 2.06, -.34, .16, .12, .68, LE, o(0)); F.box(x - .16, 0, -.16, .32, .12, .32, GC, o(0)); } F.box(-2.9, 2.13, -.02, 5.8, .035, .04, W, o(0));
  F.box(-2.5, -.02, -.02, 5, .035, .04, W, o(1)); for (const x of [-2.5, 2.4]) F.box(x, -.12, -.1, .1, .22, .2, NE, o(1));
  // lettera che spunta e bandierina alzata: origine sopra la cassetta, a destra
  F.box(-.3, -.04, -.06, .34, .2, .05, 0xFFFDF4, { ...o(2), q: [0, 0, .12] }); F.box(-.16, .02, -.1, .09, .09, .03, R, { ...o(2), q: [0, 0, .12] }); F.box(.08, -.34, -.03, .05, .78, .05, NE, o(2)); F.box(.1, .22, -.025, .3, .2, .04, GI, o(2));
  F.box(-.07, 0, -.07, .14, 1, .14, LE, o(3)); F.box(-.28, .98, -.22, .56, .4, .44, w, c1(3)); F.cyl(0, 1.16, 0, .28, .28, .44, w, 12, { ...c1(3), q: [1.5708, 0, 0] }); F.box(-.2, 1.2, .2, .4, .07, .05, NE, o(3));
  F.sfe(0, .36, 0, .42, w, c1(4), 1, .88, .95, 9, 6); F.cyl(0, .68, 0, .2, .07, .2, w, 7, c1(4)); F.cyl(0, .84, 0, .08, .2, .13, w, 7, c1(4)); F.cyl(0, .8, 0, .1, .1, .06, GI, 7, o(4));
  F.box(-.38, 0, -.34, .76, .62, .68, 0xC9975C, { ...o(5), r: .7 }); F.box(-.39, .2, -.07, .78, .43, .14, 0xE6CFA0, { ...o(5), r: .6 }); F.box(-.25, .28, .33, .24, .18, .03, W, o(5));
  for (const [x, y, z, c, s] of [[-.3, 2.5, 0, w, c1(6)], [.3, 2.7, .1, w, c2(6)], [0, 3.15, -.1, GI, o(6)]]) { F.sfe(x, y, z, .36, c, s, 1, 1.14, 1, 9, 7); F.cyl(x, y - .48, z, .09, .03, .1, c, 6, s); F.cyl(x * .5, .5, z * .5, .012, .012, y - .95, W, 4, { ...o(6), q: [0, 0, -x * .24] }); } F.box(-.14, 0, -.14, .28, .5, .28, LE, o(6));
  F.box(-.3, 0, -.3, .6, .48, .6, w, c1(7)); F.box(-.33, .42, -.33, .66, .14, .66, w, c1(7)); F.box(-.07, .01, -.31, .14, .56, .62, w, c2(7)); F.box(-.31, .01, -.07, .62, .56, .14, w, c2(7)); for (const k of [-1, 1]) F.sfe(k * .13, .64, 0, .13, w, c2(7), 1.1, .7, .6, 7, 5);
  // cassetta a muro
  F.box(-.26, 1, -.2, .52, .52, .2, w, c1(8)); F.box(-.3, 1.48, -.24, .6, .09, .26, w, c1(8)); F.box(-.17, 1.34, .0, .34, .06, .03, NE, o(8)); F.sfe(0, 1.18, .0, .06, GI, o(8), 1, 1, 1, 6, 4);
  return F.geo();
}
// attrezzi e giochi, pochi per volta: 0 scopa 1 carrettino della posta 2 aquilone 3 castello di sabbia 4 secchio 5 lettera 6 rastrello 7 cesta 8 pennello
export const ATTREZZO = { scopa: 1, carretto: 2, aquilone: 4, castello: 8, secchio: 16, lettera: 32, rastrello: 64, cesta: 128, pennello: 256 };
export function attrezzi() {
  const F = new Forma(); F.slot = 1; F.cyl(0, .22, 0, .035, .035, 1.7, LC, 6, o(0)); F.box(-.3, 0, -.09, .6, .26, .18, 0xE3B45A, { ...o(0), r: .8 }); F.box(-.31, .24, -.1, .62, .07, .2, R, o(0));
  F.box(-.5, .42, -.55, 1, .72, 1.1, GI, o(1)); F.box(-.53, 1.1, -.58, 1.06, .1, 1.16, 0x1B62B8, o(1)); for (const x of [-.56, .5]) { F.cyl(x + .03, .3, .28, .3, .3, .09, NE, 12, { ...o(1), q: [0, 0, 1.5708] }); F.cyl(x + .03, .18, -.42, .18, .18, .09, NE, 10, { ...o(1), q: [0, 0, 1.5708] }); } F.box(-.44, 1.1, -.95, .07, .07, .5, NE, o(1)); F.box(.37, 1.1, -.95, .07, .07, .5, NE, o(1)); F.box(-.44, 1.1, -1, .88, .08, .08, NE, o(1)); F.box(-.2, .66, .55, .4, .26, .03, W, o(1)); F.box(-.05, .74, .565, .1, .1, .03, R, o(1)); for (const [x, q] of [[-.25, .1], [0, -.08], [.24, .12]]) F.box(x - .13, 1.16, -.2, .26, .2, .05, 0xFFFDF4, { ...o(1), q: [0, 0, q] });
  F.box(-.62, -.62, -.02, 1.24, 1.24, .05, w, { ...c1(2), q: [0, 0, .7854] }); F.box(-.62, -.05, .0, .62, .62, .05, w, { ...c2(2), q: [0, 0, .7854], qc: [0, 0, 0] }); F.box(-.03, -.88, -.05, .06, 1.76, .05, LC, o(2)); F.box(-.88, -.03, -.05, 1.76, .06, .05, LC, o(2)); for (let i = 0; i < 4; i++) F.box(-.16 + (i % 2) * .05, -1.25 - i * .38, -.02, .28, .14, .04, [R, GI, 0x1B62B8, 0x3E9A3A][i], { ...o(2), q: [0, 0, i % 2 ? .4 : -.4] });
  const S = 0xE6CB8E, so = { ...o(3), r: .9 }; F.box(-.5, 0, -.5, 1, .34, 1, S, so); for (const x of [-.48, .48]) for (const z of [-.48, .48]) { F.cyl(x, 0, z, .2, .17, .62, S, 9, so); F.cyl(x, .62, z, .2, .2, .08, S, 9, so); } F.cyl(0, .3, 0, .3, .24, .5, S, 10, so); F.cyl(0, .8, 0, .28, .03, .3, 0xDDBE7C, 10, so); F.box(-.02, 1.05, -.02, .03, .36, .03, LE, o(3)); F.box(0, 1.26, -.015, .22, .14, .03, R, o(3)); F.cyl(.9, 0, .35, .14, .19, .28, w, 9, c1(3));
  F.cyl(0, 0, 0, .2, .26, .4, w, 10, c1(4)); F.cyl(0, .37, 0, .22, .22, .03, 0x9AD7EC, 10, o(4)); F.box(-.2, 0, -.14, .4, .26, .03, 0xFFFDF4, o(5)); F.box(.06, .1, -.12, .09, .09, .03, R, o(5));
  F.cyl(0, .1, 0, .035, .035, 1.8, LC, 6, o(6)); F.box(-.36, .04, -.04, .72, .07, .08, 0x3E9A3A, o(6)); for (let i = 0; i < 6; i++) F.box(-.34 + i * .125, -.08, -.02, .05, .15, .05, 0x3E9A3A, o(6));
  F.cyl(0, 0, 0, .34, .44, .36, LC, 12, { ...o(7), r: .8 }); F.cyl(0, .32, 0, .46, .46, .07, LE, 12, o(7)); F.sfe(-.12, .38, .05, .2, W, o(7), 1, .7, 1, 7, 5); F.sfe(.15, .38, -.06, .19, 0x4FB4E8, o(7), 1, .7, 1, 7, 5); F.sfe(.06, .4, .17, .15, R, o(7), 1, .7, 1, 7, 5); F.cyl(0, 0, 0, .035, .045, .42, LC, 6, o(8)); F.box(-.1, .4, -.04, .2, .07, .08, GC, o(8)); F.box(-.1, .46, -.035, .2, .15, .07, 0xFFFDF4, o(8)); return F.geo();
}
// gatto acciambellato e gatto seduto, di mattoncini
export function gattoDorme() { const F = new Forma(); F.slot = 1; const s = { s: 1, r: .5 }; F.sfe(0, .2, 0, .44, w, s, 1, .55, .86, 12, 8); F.sfe(.06, .22, .33, .23, w, s, 1.05, .82, .9, 10, 7); for (const x of [-.1, .22]) F.cyl(x, .34, .33, .075, .01, .17, w, 4, s); for (let i = 0; i < 6; i++) { const a = .9 + i * .42; F.sfe(Math.cos(a) * -.46 + .02, .1, Math.sin(a) * .42 + .02, .1 - i * .006, w, { s: i > 4 ? 2 : 1, r: .5 }, 1, 1, 1, 6, 4); } F.box(.03, .2, .52, .06, .05, .04, 0xE58A8A, { s: 0 }); for (const x of [-.06, .13]) F.box(x, .26, .5, .07, .02, .05, NE, { s: 0 }); return F.geo(); }
export function gattoSiede() { const F = new Forma(); F.slot = 1; const s = { s: 1, r: .5 }; F.cyl(0, 0, -.06, .34, .2, .62, w, 10, s); F.sfe(0, .12, -.08, .35, w, s, 1, .5, 1, 10, 6); F.box(-.17, 0, .16, .14, .5, .15, w, s); F.box(.03, 0, .16, .14, .5, .15, w, s); F.box(-.18, 0, .18, .16, .09, .2, w, { s: 2 }); F.box(.02, 0, .18, .16, .09, .2, w, { s: 2 }); F.sfe(0, .82, .08, .27, w, s, 1.05, .92, .95, 10, 8); for (const x of [-.16, .16]) F.cyl(x, 1, .06, .085, .01, .2, w, 4, s); for (const x of [-.13, .07]) F.box(x, .82, .31, .07, .09, .03, NE, { s: 0 }); F.box(-.03, .75, .33, .06, .05, .03, 0xE58A8A, { s: 0 }); F.box(-.08, .64, .28, .16, .06, .05, w, { s: 2 }); for (let i = 0; i < 6; i++) F.sfe(.3 + Math.sin(i * .5) * .1, .08 + i * .03, -.1 + i * .075, .085, w, { s: i > 4 ? 2 : 1, r: .5 }, 1, 1, 1, 6, 4); return F.geo(); }
// ---- le parole delle cartoline: corte, sempre di una persona vera ----
const PAR = {
  case: ['Le chiavi girano, il tetto c’è. Grazie!', 'Stanotte dormo nel mio letto nuovo.', 'Dalla finestra si vede mezza isola.', 'Ho già scelto le tende. Gialle.'], casa: ['Casa mia. Lo dico piano, ma lo dico spesso.'],
  negozi: ['Adesso la spesa è a due passi.', 'Ci vado ogni mattina. Anche due volte.', 'Il primo cliente è stato il mio vicino.'], lavoro: ['Ho cominciato ieri. Mi piace già.', 'Mi sveglio content{o|a}: qui si lavora bene.'], svago: ['Ieri abbiamo riso fino a tardi.', 'Ci torno domani. E dopodomani.', 'La sera adesso ha un motivo in più.'],
  servizi: ['Siamo tutti più tranquilli. Grazie!', 'In paese non si parla d’altro.'], natura: ['C’è più ombra e più profumo.', 'Stamattina cantavano già gli uccellini.', 'Mi siedo lì e non penso a niente.'], arredo: ['Una cosa piccola, ma ci passo sempre.', 'La strada è più bella così.'], animali: ['Mi segue dappertutto. Siamo amici.', 'Ha già un nome e un posto preferito.'], sport: ['Ho i muscoli stanchi e il sorriso.', 'Domenica si gioca. Ti aspettiamo!'], viaggi: ['Parto per tornare. Qui è casa.', 'Che bello veder arrivare gente nuova.'], storia: ['I nonni raccontano, noi ascoltiamo.', 'Sembra lì da sempre.'], montagna: ['Lassù si sentono solo i campanacci.', 'L’aria del mattino sa di fieno.'], strade: ['Adesso ci troviamo tutti più in fretta.'], altro: ['Grazie, davvero. Si vede che ci pensi.']
};
const SUE = { scuola: ['Oggi ho imparato una parola nuova: grazie.'], parcogiochi: ['Lo scivolo è velocissimo. Vieni anche tu!'], g_scivolo: ['Lo scivolo è velocissimo. Vieni anche tu!'], giostra: ['Il cavallo bianco lo lascio a te.'], gelateria: ['Il pistacchio. Ti dico solo questo.'], forno: ['Alle sei la via profuma di pane.'], panca: ['Ci stiamo in due. Il resto è mare.'], cinema: ['Ho pianto al film. Era una commedia.'], fontana: ['Ho espresso un desiderio. Non lo dico.'], pompieri: ['Dormiamo tutti meglio. Anche il gatto.'], faro: ['Di notte la luce passa e mi saluta.'], uffposta: ['Questa l’ho spedita io, dalla posta nuova!'], piscina: ['Scrivo con le dita ancora bagnate.'], libri: ['Ne ho comprato uno. Poi altri tre.'], fattoria: ['Le uova di oggi erano ancora calde.'] };
export const posta = (d, o_, p) => [...(SUE[d.id] || []), ...(SUE[d.id] && p.eta === 'bimbo' ? [] : PAR[d.cat] || PAR.altro), ...(d.ab ? PAR.casa : [])];
