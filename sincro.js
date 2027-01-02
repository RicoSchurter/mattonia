// Le isole di tutti, online: uno spazio solo, senza chiavi e senza password (02.01.2027). Ogni versione di prima resta lì, e nessuno può cancellare.
// Non si guarda mai l'orologio per decidere chi viene dopo: ogni versione porta l'elenco di quelle da cui deriva.
// Se si è giocato su due dispositivi senza internet, si tengono tutte e due le isole.
import { leggi, impronta, firma } from './deposito.js';
// la chiave qui sotto è quella pubblica, fatta per stare nelle pagine: apre solo le cinque funzioni delle isole (nube/schema.sql)
const CASA = { u: 'https://sjghngdjfmshijohrprd.supabase.co', k: 'sb_publishable_snjrSLGBIYOQsTcbN6AB3A_QCCmHctQ' }, CH = 'mattonia-nube-prova', CATENA = 80;
// ---- base64 e compressione (con una riserva scritta a mano dove il browser non ce l'ha) ----
const a64 = b => { let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); }, da64 = s => { const t = atob(String(s).replace(/\s/g, '')), b = new Uint8Array(t.length); for (let i = 0; i < b.length; i++) b[i] = t.charCodeAt(i); return b; };
const flusso = async (b, f) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(f)).arrayBuffer());
export async function stringi(s) { const b = new TextEncoder().encode(s); if (typeof CompressionStream !== 'undefined') try { return { z: 'gzip', dati: a64(await flusso(b, new CompressionStream('gzip'))) }; } catch { } return { z: '', dati: a64(b) }; }
export async function allarga(z, d) { let b = da64(d); if (z === 'gzip') { if (typeof DecompressionStream !== 'undefined') b = await flusso(b, new DecompressionStream('gzip')); else b = sgonfia(b); } else if (z) throw Error('formato'); return new TextDecoder().decode(b); }
export function sgonfia(b) {
  let i = 10, o = new Uint8Array(b.length * 8 + 1024), n = 0, bb = 0, bn = 0; const f = b[3]; if (f & 4) i += 2 + b[i] + b[i + 1] * 256; for (const k of [8, 16]) if (f & k) { while (b[i++]); } if (f & 2) i += 2;
  const q = k => { while (bn < k) { if (i >= b.length) throw Error('gzip'); bb |= b[i++] << bn; bn += 8; } const v = bb & (1 << k) - 1; bb >>>= k; bn -= k; return v; }, metti = v => { if (n === o.length) { const p = new Uint8Array(n * 2); p.set(o); o = p; } o[n++] = v; };
  const albero = L => { const c = new Uint16Array(16), s = new Uint16Array(L.length), p = new Uint16Array(16); for (const l of L) c[l]++; c[0] = 0; for (let k = 1; k < 16; k++) p[k] = p[k - 1] + c[k - 1]; L.forEach((l, k) => { if (l) s[p[l]++] = k; }); return { c, s }; }, uno = t => { let c = 0, p = 0, k = 0; for (let l = 1; l < 16; l++) { c |= q(1); const m = t.c[l]; if (c - m < p) return t.s[k + c - p]; k += m; p = p + m << 1; c <<= 1; } throw Error('gzip'); };
  const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0], DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DE = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
  for (let fine = 0; !fine;) { fine = q(1); const t = q(2); if (t === 0) { bb = bn = 0; const l = b[i] + b[i + 1] * 256; i += 4; for (let k = 0; k < l; k++) metti(b[i++]); continue; } let A, Z; if (t === 1) { A = albero(Array.from({ length: 288 }, (_, k) => k < 144 ? 8 : k < 256 ? 9 : k < 280 ? 7 : 8)); Z = albero(Array(30).fill(5)); } else if (t === 2) { const hl = q(5) + 257, hd = q(5) + 1, hc = q(4) + 4, c = Array(19).fill(0); for (let k = 0; k < hc; k++) c[[16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15][k]] = q(3); const C = albero(c), L = []; while (L.length < hl + hd) { const s = uno(C); if (s < 16) L.push(s); else { const v = s === 16 ? L.at(-1) : 0; let r = s === 16 ? 3 + q(2) : s === 17 ? 3 + q(3) : 11 + q(7); while (r--) L.push(v); } } A = albero(L.slice(0, hl)); Z = albero(L.slice(hl, hl + hd)); } else throw Error('gzip');
    for (;;) { const s = uno(A); if (s < 256) metti(s); else if (s === 256) break; else { const l = LB[s - 257] + q(LE[s - 257]), d = uno(Z), e = DB[d] + q(DE[d]); if (e > n) throw Error('gzip'); for (let k = 0; k < l; k++) metti(o[n - e]); } } }
  return o.subarray(0, n);
}
const pausa = (W, ms) => new Promise(r => W.setTimeout(r, ms));
class Errore extends Error { constructor(tipo, m) { super(m || tipo); this.tipo = tipo; } } // rete | limite | chiave | conflitto | altro

// da un'altra versione della stessa isola si tengono sempre le monete guadagnate qui e le stelle delle zone
const premiDi = s => { try { return Object.keys(JSON.parse(s).x?.zm || {}).join(); } catch { return ''; } };
const soldiDi = s => { try { return +JSON.parse(s).s || 0; } catch { return 0; } };
function fondi(e, mio, m) { try { const a = JSON.parse(e.s), b = JSON.parse(mio); let c = 0; const pi = k => (k === 'zr' ? 3 : 1e9); for (const k of ['zo', 'zr']) { const q = b.x?.[k]; if (q && typeof q === 'object') for (const z in q) { const v = Math.min(+q[z] || 0, pi(k)), p = +a.x?.[k]?.[z] || 0; if (v <= p) continue; ((a.x ||= {})[k] ||= {})[z] = v; c = 1; if (k === 'zr') for (let n = p + 1; n <= v; n++) { const d = ['zs_', 'zl_', 'zm_'][n - 1] + z; (a.inv ||= {})[d] = (+a.inv[d] || 0) + (n === 2 ? 4 : 1); } } } const fb = b.x?.fac, fa = a.x?.fac; if (+fb?.set > (+fa?.set || 0) && Array.isArray(fb.av) && fb.av.length) { const A = Array.isArray(fa?.av) ? fa.av : [], M = fb.av.filter(d => typeof d === 'string' && !A.includes(d)), L = M.length ? M.slice(-8) : [fb.av.at(-1)]; (a.x ||= {}).fac = { ...(fa || {}), set: fb.set, av: fb.av.length < 2 ? fb.av : [...A.filter(d => !fb.av.includes(d)), ...fb.av] }; for (const d of L) (a.inv ||= {})[d] = (+a.inv[d] || 0) + 1; c = 1; } { const pb = b.x?.pb, pa = a.x?.pb; if (pa && pb && +pb.z > (+pa.z || 0) && +pa.d > 0) { const q = Math.min(+pa.d, +pb.zq || 0); if (q > 0 && +a.s >= q) { a.s -= q; pa.d -= q; if (pa.d < .5) pa.d = pa.t = 0; pa.z = pb.z; pa.zq = pb.zq; c = 1; } } } /* debito restituito qui a mano */ let g = Number.isFinite(m?.sB) && m.imp === m.bImp ? (+b.s || 0) - m.sB : 0; { const mb = b.x?.zm || {}, ma = a.x?.zm || {}, gia = (m?.zB || '').split(','); for (const k in mb) { if (ma[k] !== undefined) { if (g > 0 && !gia.includes(k)) g = Math.max(0, g - (+mb[k] || 0)); } else { ((a.x ||= {}).zm ||= {})[k] = +mb[k] || 0; c = 1; } } } if (g > 0) { a.s = (+a.s || 0) + Math.round(g); c = 1; } return c ? JSON.stringify(a) : e.s; } catch { return e.s; } }

export function collega(D, W = globalThis) {
  const su = new Set(), N = { stato: 'no', quando: 0, err: '', lista: null, cattivi: new Map(), vecchio: false }, mio = D.io.id;
  const di = (s, e = '') => { if (s === 'ok') N.quando = W.Date.now(); N.stato = s; N.err = e; su.forEach(f => { try { f(N); } catch (x) { console.warn(x); } }); };
  // in prova (computer di casa) si usa solo lo spazio scritto in CH: le prove non toccano mai le isole vere
  const casa = (() => { if (/(^|\.)github\.io$/.test(W.location?.hostname || '')) return CASA; try { const c = JSON.parse(D.ls.dai(CH)); return c?.u ? c : null; } catch { return null; } })();
  // ---- le richieste ----
  async function chiedi(fn, args = {}, { viva, ms = 15000 } = {}) {
    if (!casa) throw new Errore('chiave'); const b = JSON.stringify(args), ab = viva ? null : new AbortController(), t = ab && W.setTimeout(() => ab.abort(), ms); let r, j = null, t2; const scade = new Promise((_, no) => { t2 = W.setTimeout(() => no(Error('tempo')), ms + 5000); }); scade.catch(() => 0);
    try { r = await Promise.race([scade, W.fetch(`${casa.u}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: casa.k, 'Content-Type': 'application/json' }, body: b, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: ab?.signal, ...(viva && b.length < 60000 ? { keepalive: true } : {}) })]); j = await Promise.race([scade, r.json().catch(() => null)]); }
    catch { throw new Errore('rete'); } finally { if (t) W.clearTimeout(t); W.clearTimeout(t2); }
    if (r.ok) return j; const m = j?.message || ''; if (r.status === 409 || /conflitto/.test(m)) throw new Errore('conflitto', m); if (r.status === 429) { N.fermo = W.Date.now() + 60000; throw new Errore('limite'); } throw new Errore(r.status >= 500 || r.status === 401 || r.status === 403 || r.status === 404 ? 'rete' : 'altro', m);
  }
  const buono = x => /^i?[a-z0-9]{4,40}$/.test(x);
  async function elenco() { const L = await chiedi('isole_elenco'); if (!Array.isArray(L)) throw new Errore('rete'); return N.lista = L.filter(f => f && buono(f.id) && typeof f.cod === 'string').map(f => ({ id: f.id, sha: f.cod })); }
  async function apri(testo, id) { let e; try { e = JSON.parse(testo); } catch { return null; } if (!e || e.id !== id || typeof e.rev !== 'string' || !Array.isArray(e.cat) || typeof e.dati !== 'string' || typeof e.nome !== 'string') return null; if (e.f > 1) { N.vecchio = true; return { futuro: 1 }; } try { const s = await allarga(e.z, e.dati), g = leggi(s); if (!g) return null; return { ...e, nome: e.nome.trim().slice(0, 40) || 'Isola', cat: e.cat.filter(c => Array.isArray(c) && typeof c[0] === 'string'), s, g, imp: impronta(g), nN: +e.nN || 1, vN: +e.vN || 0, via: +e.via || 0, t: +e.t || g.t, disp: String(e.disp || 'altro').slice(0, 20), foto: /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(e.foto) ? e.foto : null }; } catch { return null; } }
// l'isola com'è adesso: se intanto è andata avanti, vale il codice nuovo
  const leggiFile = async f => { const r = (await chiedi('isole_leggi', { p_id: f.id }, { ms: 40000 }))?.[0]; if (!r || typeof r.doc !== 'string') throw new Errore('rete'); f.sha = r.cod; return apri(r.doc, f.id); };

  // ---- una versione arrivata da fuori: nuova, più avanti, già nostra, o tutte e due cambiate ----
  const rango = (m, rev) => { const [d, s, n] = rev.split('.'); return d === mio && m.lin.some(l => l[0] === s && l[1] >= +n) ? +n : 0; };
  async function accogli(id, e, sha, insiste) {
    const nomi = new Set((await D.metas()).map(m => m.nome)), nome2 = (n, d) => { n = n.replace(/ \((telefono|tablet|computer|altro)?( ?\d+)?\)$/, '').slice(0, 26); let k = 1, x = `${n} (${d})`; while (nomi.has(x)) x = `${n} (${d} ${++k})`; return x; }; let passa = null, tolta = 0;
    const figlio = (x, r) => 'i' + firma(x + '|' + r), q = await D.passo(['m:' + id, 'i:' + id, 'm:' + figlio(id, e.rev)], (V, w) => {
      const m = V['m:' + id], pulita = { base: e.rev, bImp: e.imp, cat: e.cat, sha, cB: e.cont || 0, sB: +e.g.s || 0, zB: Object.keys(e.g.x?.zm || {}).join() };
      const fuso = () => fondi(e, V['i:' + id], m); const nuova = n => D.nuovaMeta(id, e.nome, e.g, { ...pulita, n, bn: n, lin: [[D.sess + 'n', n]], nN: e.nN, vN: e.vN, via: e.via, cN: e.nN, cV: e.vN, t: e.t, disp: e.disp, cont: e.cont || 0, ab: e.ab ?? null, foto: e.foto, da: e.da, prima: m?.prima });
      if (!m) { w['i:' + id] = e.s; w['m:' + id] = nuova(1); return 'nuova'; }
      // i nomi e il cestino: vince l'ultimo cambio contato, non quello con l'ora più tarda
      const R = { nome: m.nome, nN: m.nN, via: m.via, vN: m.vN, cN: e.nN, cV: e.vN }; if (e.nN > m.nN || e.nN === m.nN && e.nome > m.nome) { R.nome = e.nome; R.nN = e.nN; } if (e.vN > m.vN || e.vN === m.vN && e.via > m.via) { R.via = e.via; R.vN = e.vN; } if (R.via && !m.via) { R.u = D.caso(8); tolta = 1; } if (R.nome !== e.nome) R.cN = -1; if (R.via !== e.via) R.cV = -1;
      const sporca = m.n > m.bn, mia = sporca && m.imp !== m.bImp;
      if (e.rev === m.base) { if (mia && R.via && !m.via) { R.via = 0; R.vN++; delete R.u; tolta = 0; } w['m:' + id] = { ...m, ...R, sha }; return 'uguale'; }
      const avo = m.cat.some(c => c[0] === e.rev) || rango(m, e.rev) && rango(m, e.rev) <= m.bn; if (avo) { if (insiste) w['m:' + id] = { ...m, ...R, sha }; return 'vecchia'; } // una risposta in ritardo
      // quanto di nostro c'è già dentro: un invio arrivato senza che lo sapessimo
      let k = rango(m, e.rev); for (const c of e.cat) k = Math.max(k, rango(m, c[0])); const ki = k ? (rango(m, e.rev) === k ? e.imp : e.cat.find(c => rango(m, c[0]) === k)?.[1]) : null;
      if (rango(m, e.rev)) { w['m:' + id] = { ...m, ...R, ...pulita, bn: k }; return 'uguale'; }
      const bn = Math.max(m.bn, k), bImp = k > m.bn ? ki : m.bImp, tocc = m.n > bn && m.imp !== bImp, loro = e.imp !== bImp;
      const prendi = () => { D.copia(w, id, V['i:' + id], m, 'sostituita'); const F = w['i:' + id] = fuso(), due = F !== e.s ? { n: m.n + 2, lin: [[D.sess + 'n', m.n + 2]], cB: (e.cont || 0) - 1e6 } : null; w['m:' + id] = { ...nuova(m.n + 1), ...R, prima: m.prima, ...due }; return 'presa'; }; // se qui c'era qualcosa in più (monete, stelle), la somma torna online
      if (e.imp === m.imp) { if (m.n > bn && m.t > e.t) { w['m:' + id] = { ...m, ...R, ...pulita, bn }; return 'uguale'; } return prendi(); }
      if (!tocc) { if (loro && R.via && !e.via) { R.via = 0; R.vN++; } if (m.n > bn && !loro && m.t > e.t) { w['m:' + id] = { ...m, ...R, ...pulita, bn }; return 'uguale'; } return prendi(); }
      if (R.via) { R.via = 0; R.vN++; delete R.u; tolta = 0; }
      if (!loro && bImp) { w['m:' + id] = { ...m, ...R, ...pulita, bn }; return 'uguale'; }
      // tutte e due cambiate: la meno recente diventa un'altra isola, con il nome del dispositivo
      const aperta = D.S.id === id && !D.S.ferma, tengo = !aperta && m.t >= e.t, da = tengo ? e.disp : m.disp, b = { nN: 1, vN: 0, via: 0, cN: 0, cV: 0, base: null, bImp: null, cat: [], sha: null, bn: 0, da: { id, disp: da } };
      if (tengo) { const y = figlio(id, e.rev); if (!V['m:' + y]) { w['i:' + y] = e.s; w['m:' + y] = D.nuovaMeta(y, nome2(R.nome, da), e.g, { ...b, t: e.t, disp: e.disp, cont: e.cont || 0, ab: e.ab ?? null, foto: e.foto }); } w['m:' + id] = { ...m, ...R, ...pulita, bn }; return 'doppia'; }
      const y = figlio(id, `${mio}.${m.lin.at(-1)[0]}.${m.n}`); w['i:' + y] = V['i:' + id]; w['m:' + y] = { ...m, ...b, id: y, nome: nome2(R.nome, da), prima: undefined }; prendi(); if (aperta) passa = y; return 'doppia';
    });
    if (!q.ok) throw new Errore('altro', 'deposito'); D.pota(id).catch(() => 0); if (passa && D.S.id === id) { D.S.id = passa; D.ls.metti('mattonia-mia', passa); D.S.nome = (await D.meta(passa))?.nome; } if (tolta && q.r !== 'doppia' && (await D.meta(id))?.via) return 'tolta'; return q.r;
  }
  // ---- mandare fuori ----
  const serve = (m, tutto) => !m.sola && (!m.sha || m.nN !== m.cN || m.vN !== m.cV || m.n > m.bn && (m.imp !== m.bImp || tutto && (m.cont || 0) - (m.cB || 0) > 40)); // solo monete e ora del giorno: si manda dopo un po' di gioco, non a ogni occhiata
  async function spingi(id, viva) {
    const V = await D.passo(['m:' + id, 'i:' + id]), m = V.ok && V.r['m:' + id], s = V.ok && V.r['i:' + id]; if (!m || !s) return; const camb = m.n > m.bn || !m.base, rev = camb ? `${mio}.${m.lin.at(-1)[0]}.${m.n}` : m.base, cat = camb && m.base ? [...m.cat, [m.base, m.bImp]].slice(-CATENA) : m.cat;
    const f = { f: 1, id, nome: m.nome, nN: m.nN, via: m.via, vN: m.vN, rev, imp: m.imp, cat, disp: camb ? D.io.nome : m.disp, cont: Math.round(m.cont || 0), ab: m.ab ?? null, t: m.t, da: m.da || undefined, foto: m.foto || undefined, ...(await stringi(s)) };
    const sha = await chiedi('isole_scrivi', { p_id: id, p_doc: JSON.stringify(f), p_cod: m.sha || null }, { viva, ms: 40000 }); if (typeof sha !== 'string') throw new Errore('rete');
    await D.passo(['m:' + id], (V, w) => { const x = V['m:' + id]; if (x && x.base === m.base) w['m:' + id] = { ...x, sha, base: rev, bImp: m.imp, bn: Math.max(camb ? m.n : x.bn, 0), cat, cB: m.cont || 0, sB: soldiDi(s), zB: premiDi(s), cN: m.nN, cV: m.vN }; });
  }
  // ---- un giro completo: prima si guarda, poi si manda ----
  let fila = Promise.resolve(), att = 0;
  const giro = (o = {}) => { const p = fila.then(() => unGiro(o)); fila = p.catch(() => 0); return p; };
  async function unGiro({ tutto = true, solo, viva } = {}) {
    const E = { nuove: [], prese: [], doppie: [] }; if (!casa) { di('no'); return E; } if (N.fermo > W.Date.now()) { di('attesa', 'limite'); return E; } if (D.solo) { di('attesa'); return E; } if (W.navigator?.onLine === false) { di('attesa', 'rete'); return E; } di('giro');
    try {
      if (viva && solo) { const m = (await D.metas()).find(m => m.id === solo); if (m && serve(m, tutto)) await spingi(solo, true); di('ok'); return E; }
      for (let g = 0, insiste = null; ; g++) {
        const L = await elenco(), M = new Map((await D.metas()).map(m => [m.id, m])), Q = new Set(L.map(f => f.id)); if (L.length < 500) for (const m of M.values()) if (m.sha && !Q.has(m.id)) await D.passo(['m:' + m.id], (V, w) => { const x = V['m:' + m.id]; if (x) w['m:' + m.id] = { ...x, sha: null }; }); for (const f of L) { const m = M.get(f.id); if (m && m.sha === f.sha && insiste !== f.id) continue; if (N.cattivi.get(f.id) === f.sha) continue; const e = await leggiFile(f); if (e?.futuro) { N.cattivi.set(f.id, f.sha); continue; } if (!e) { N.cattivi.set(f.id, f.sha); if (m) await D.passo(['m:' + f.id], (V, w) => { if (V['m:' + f.id]) w['m:' + f.id] = { ...V['m:' + f.id], sha: f.sha, bn: -1 }; }); continue; } const r = await accogli(f.id, e, f.sha, insiste === f.id); (r === 'nuova' ? E.nuove : r === 'presa' || r === 'tolta' ? E.prese : r === 'doppia' ? E.doppie : []).push({ id: f.id, nome: e.nome, disp: e.disp, da: e.da, tolta: r === 'tolta' }); }
        insiste = null; let di2 = null; for (const m of (await D.metas()).filter(m => serve(m, tutto) && !(N.vecchio && N.cattivi.has(m.id)))) try { await spingi(m.id); } catch (e) { if (e.tipo === 'conflitto' && g < 5) { di2 = m.id; break; } throw e; }
        if (!di2) break; insiste = di2; await pausa(W, 400 * (g + 1) + Math.random() * 600);
      }
      att = 0; di('ok');
    } catch (e) { att++; di('attesa', e.tipo || String(e)); if (!e.tipo) console.warn('sincro', e); }
    return E;
  }
  // ---- le versioni di prima, dallo spazio in rete ----
  async function versioni(id) { return (await chiedi('isole_versioni', { p_id: id }) || []).map(c => ({ c: c.c, t: Date.parse(c.t) || 0, disp: String(c.disp || '') })); }
  async function versione(id, c) { const r = await chiedi('isole_versione', { p_id: id, p_c: c }, { ms: 40000 }); return typeof r === 'string' ? apri(r, id) : null; }
  // i saluti tra un'isola e l'altra (nube/saluti.sql)
  const saluta = (id, da, daId, dono, testo) => chiedi('isole_saluta', { p_id: id, p_da: String(da || '').slice(0, 40), p_da_id: String(daId || '').slice(0, 42), p_dono: dono, p_testo: String(testo || '').slice(0, 120) });
  const saluti = async (id, n) => { const L = await chiedi('isole_saluti', { p_id: id, p_n: n || 0 }); return Array.isArray(L) ? L.map(x => ({ n: +x?.n, da: String(x?.da || ''), da_id: String(x?.da_id || ''), dono: String(x?.dono || ''), testo: String(x?.testo || ''), t: x?.t })).filter(x => Number.isFinite(x.n)).sort((a, b) => a.n - b.n) : []; };
  const Z = { N, giro, saluta, saluti, versioni, versione, collegato: () => !!casa, ascolta: f => (su.add(f), () => su.delete(f)), get prove() { return att; } };
  di(casa ? 'attesa' : 'no'); return Z;
}
