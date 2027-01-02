// Andare a trovare un'altra isola e tornare. Chi è in visita guarda e basta: l'isola aperta non ha un posto dove salvarsi (D.S.id vuoto, D.S.ferma acceso),
// quindi non si scrive né qui né online. La tua isola si salva prima di partire e si riapre al ritorno dal suo posto.
export function visite(SI, { D, Z, vai, esci, salvabile, scheda, k, chiudi }) {
  const H = document.documentElement, B = () => window.viaggio; let corsa = 0;
  const notte = () => { const o = k()?.G.st.ora ?? 12; return o > 20 || o < 6 ? 1 : 0; };
  SI.scheda = scheda;
  // l'isola di chi gioca: quella aperta, o l'ultima
  SI.mia = () => SI.visita ? SI.visita.casa : k()?.inGioco?.() ? D.S.id : D.ls.dai('mattonia-mia') || null; // prima di entrare non si sa: vale l'ultima giocata su questo dispositivo
  SI.vicine = async () => { const io = D.S.id; return (await D.elenco()).filter(m => m.id !== io && m.id !== SI.visita?.id && !m.sola); };
  SI.parti = async m => {
    if (corsa || !m?.id) return false; corsa = 1; const v = SI.visita, G = k()?.G, C = k()?.C; try {
      if (v && m.id === v.casa) return SI.casa(1); chiudi(); const a = B()?.parti({ nome: m.nome, notte: notte() }), b = (async () => { if (!v && !await esci()) return false; if (!v && Z.collegato()) await Promise.race([Z.giro(), new Promise(r => setTimeout(r, 1800))]).catch(() => 0); return true; })();
      if (!await b) { B()?.annulla(); corsa = 0; return false; } await a; vai({ visita: m.id, casa: SI.mia(), nomeCasa: v ? v.nomeCasa : (await D.meta(SI.mia()))?.nome || '', suoni: v ? v.suoni : G && k().inGioco?.() ? [G.st.zi ? 1 : 0, G.st.mz ? 1 : 0] : null, vista: v ? v.vista : C && k().inGioco?.() ? [C.x, C.z, C.d, C.ry, C.rx].map(x => Math.round(x * 100) / 100) : null }); return true;
    } catch (e) { console.warn('visita', e); B()?.annulla(); corsa = 0; return false; }
  };
  SI.casa = async dentro => { if (corsa && !dentro) return; corsa = 1; const v = SI.visita; if (!v) return; chiudi(); await B()?.parti({ nome: v.nomeCasa || 'Mattonia', torna: 1, notte: notte() }); vai(v.casa ? { id: v.casa, subito: 1, vista: v.vista } : {}); };
  // all'avvio: si legge l'isola da visitare; se non si può, null e si apre la propria
  SI.inVisita = async a => { try { await D.sistema(); const m = await D.meta(a.visita), s = m && !m.via ? await D.testo(m.id) : null, g = s && salvabile(s); if (!g) return null; await D.usa(null); D.S.ferma = true; D.S.nome = m.nome; SI.visita = { id: m.id, nome: m.nome, casa: a.casa || null, nomeCasa: a.nomeCasa || '', suoni: a.suoni, vista: a.vista }; H.classList.add('visita'); if (B()) B().casa = () => SI.naufrago(); return g; } catch (e) { console.warn('visita', e); return null; } };
  SI.naufrago = e => { if (e) console.warn('visita: questa isola non si apre', e); const v = SI.visita || {}; D.S.ferma = true; vai(v.casa ? { id: v.casa, subito: 1, vista: v.vista, avviso: 'Quell’isola adesso non si apre' } : {}); return new Promise(() => 0); };
  SI.bottVisita = (m, bott) => m.id === SI.mia() || SI.visita || m.sola ? null : bott('Vai a trovarla', () => SI.parti(m), 'bl');
}
