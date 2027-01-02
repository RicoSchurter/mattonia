// Gioie: le piccole cose belle che succedono da sole. Mercatino del sabato, banda, vele che escono la mattina, ombra nelle ore calde.
// Niente di tutto questo occupa caselle o entra nei salvataggi: se si toglie questo file l'isola resta uguale.
import { Vele } from './vele.js'; import { Ombra } from './ombra.js'; import { Mercatino } from './mercatino.js'; import { Banda } from './banda.js';
// i giorni del gioco non hanno nome: il primo è un mercoledì, così il primo sabato arriva presto. 0 lunedì ... 5 sabato, 6 domenica
export const settimana = g => (((g | 0) + 1) % 7 + 7) % 7;
export class Gioie {
  constructor(k, q) {
    Object.assign(this, { k, q, t: 0 }); k.GIO = this; const p = (n, C) => { try { return new C(k, q, this); } catch (e) { console.warn('gioie', n, e); return null; } };
    this.L = [this.om = p('ombra', Ombra), this.ve = p('vele', Vele), this.me = p('mercatino', Mercatino), this.ba = p('banda', Banda)].filter(Boolean); k.G.gio = this; this.sincronizza();
  }
  get giorno() { return settimana(this.k.V.FA?.g ?? 1); }
  // quanti giorni mancano a un giorno della settimana (0 = oggi)
  fra(d) { return (d - this.giorno + 7) % 7; }
  tutti(f) { for (const x of this.L) try { f(x); } catch (e) { if (!x.rotto) console.warn('gioie', e); x.rotto = (x.rotto || 0) + 1; } }
  sincronizza() { this.tutti(x => x.sincronizza?.()); }
  passo(dt, ora, cam, dist) { if (!(dt > 0)) return; this.t += dt; this.cam = cam; this.dist = dist; this.tutti(x => x.passo?.(dt, ora, cam, dist)); }
  // chi decide dove andare guarda anche qui (vita.js): posti in più, e quanto piace un posto
  scelte(p, add, sc, sec) { this.om?.scelte(p, add, sc, sec); this.me?.scelte(p, add, sc, sec); }
  peso(l, p) { return this.om ? this.om.peso(l, p) : 1; }
  // tasti in più: nella scheda di una strada o di una piazza
  strada(s) { return this.ba?.bottone(s) || null; }
  bottoni(o) { return [this.ba?.bottoneP(o)].filter(Boolean); }
  tocca(x, y, sch) { try { return !!this.me?.tocca(x, y, sch); } catch { return false; } }
}
