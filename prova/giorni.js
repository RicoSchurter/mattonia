// Un giorno passa quando viene mezzanotte. Con la luce fissa passa dopo il tempo di un giorno intero: cambiare luce avanti e indietro non conta.
export const GIORNO = 1090; // secondi: 800 di giorno, 290 di notte (le stesse velocità di gioco.js)
export const da = h => h < 6.5 ? h / 10.5 * 290 : h < 20 ? 179.5 + (h - 6.5) / 13.5 * 800 : 979.5 + (h - 20) / 10.5 * 290;
export class Giorni {
  constructor() { this.h = undefined; this.t = 0; }
  // 1 se è cominciato un giorno nuovo
  passa(dt, ora, modo, st) { const r = this.conta(dt, ora, modo, st); if (st) st.gt = Math.floor(this.t); return r; }
  conta(dt, ora, modo, st) { const h = this.h; this.h = ora; if (h === undefined) { this.t = Number.isFinite(st?.gt) && st.gt >= 0 ? Math.min(st.gt, GIORNO) : da(ora); return 0; } this.t += dt > 0 ? dt : 0; if (modo === 'giorno' || modo === 'notte' ? this.t < GIORNO : !(h > 22 && ora < 2)) return 0; this.t = 0; return 1; }
}
