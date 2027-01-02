// La partita in corso: quando salvare, quando mandare agli altri dispositivi, cosa fare se un'altra finestra o un altro dispositivo è andato avanti.
// H (il gioco): dati() ora(), ricarica({id,avviso}), avviso(testo), velo(si), altrove(), pieno()
export function partita(D, Z, H, W = globalThis) {
  const P = { via: false };
  // qualcun altro ha scritto questa isola: se qui c'è lavoro non salvato diventa un'isola a parte, altrimenti si prende la nuova
  const altrove = (g, t, tornato) => P.corso ||= spostati(g, t, tornato).finally(() => { P.corso = null; });
  async function spostati(g, t, tornato) {
    if (D.S.ferma) return 'altra'; const id = D.S.id; if (D.toccata(g)) { const base = (D.S.nome || 'Isola').replace(/ \(\d+\)$/, ''), N = new Set((await D.metas()).map(m => m.nome)); let k = 2; while (N.has(`${base} (${k})`)) k++; const n = `${base} (${k})`, nu = await D.crea(n, g, { da: { id, disp: D.io.nome } }); if (!nu) { H.pieno(); return 'no'; } await D.usa(nu); D.S.imp = null; H.avviso(`Aperta in due posti: qui continui come «${n}»`); return 'ok'; }
    D.S.ferma = true; if (tornato) H.ricarica({ id, avviso: t }); else H.altrove(); return 'altra';
  }
  async function salva() { const g = H.dati(), id = D.S.id, r = await D.salva(g, { foto: H.foto?.(), ab: H.ab?.(), nome: H.nome?.() }); if (r === 'altra') { if (P.corso) { await P.corso; return D.S.ferma ? 'altra' : salva(); } if (!D.S.ferma && D.S.id !== id) return salva(); return altrove(g); } if (r === 'no') H.pieno(); return r; }
  async function arrivate(E) { const S = D.S, p = E.prese.find(x => x.id === S.id); if (p && !S.ferma) await altrove(H.dati(), p.tolta ? 'Quell’isola è nel Cestino' : `Isola aggiornata dal ${p.disp}`, true); if (E.doppie.length) H.avviso(`Avevi giocato su due dispositivi: ho tenuto tutte e due le isole${S.nome && S.id ? `. Qui sei su «${S.nome}»` : ''}`); return E; }
  return Object.assign(P, { salva,
    async esce() { if (D.S.ferma) return; const r = await salva(); if (r === 'ok' && Z.collegato() && D.S.id) await Z.giro({ solo: D.S.id, viva: true }); },
    async torna() { const S = D.S; if (S.ferma || !S.id) return; const m = await D.meta(S.id); if (m && !m.sola && S.u && m.u !== S.u) return altrove(H.dati(), 'Isola aggiornata', true); if (!Z.collegato()) return; H.velo(true); const g = Z.giro().then(arrivate).catch(e => console.warn('sincro', e)); await Promise.race([g, new Promise(r => W.setTimeout(r, 2500))]); H.velo(false); return g; },
    async ogniTanto() { const S = D.S; if (S.ferma || !S.id || !Z.collegato()) return; const m = await D.meta(S.id); if (m && (m.imp !== m.bImp || (m.cont || 0) - (m.cB || 0) > 40 || Z.N.stato !== 'ok')) return arrivate(await Z.giro()); },
    async arrivate(E) { return arrivate(E); } });
}
