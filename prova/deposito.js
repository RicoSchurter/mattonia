// Salvataggi: più isole sullo stesso dispositivo. Ogni isola sta nel deposito (IndexedDB), quella in uso anche in un secondo posto (localStorage),
// con una copia per ogni giorno di gioco e una prima di ogni cambio. Niente si cancella: quello che si toglie va nel Cestino.
// I posti della versione vecchia ('mattonia-2', 'ora', 'g:...') restano leggibili: se torna quella, funziona.
const LS = 'mattonia-2', ATT = 'mattonia-att', DISP = 'mattonia-disp', GIORNI = 10, COPIE = 60, DI = (n, l = 2) => String(n).padStart(l, '0');
// ---- un'isola è buona solo se ogni sua parte ha la forma giusta ----
const num = Number.isFinite, ogg = o => !!o && typeof o === 'object' && !Array.isArray(o), due = k => typeof k === 'string' && /^-?\d+,-?\d+$/.test(k);
export const buona = g => { try { return ogg(g) && g.v === 2 && Array.isArray(g.lo) && g.lo.length > 0 && g.lo.every(l => Array.isArray(l) && due(l[0]) && (l[1] == null || typeof l[1] === 'string'))
  && ogg(g.te) && Object.entries(g.te).every(([k, s]) => due(k) && typeof s === 'string') && ogg(g.ac) && Object.entries(g.ac).every(([k, L]) => due(k) && Array.isArray(L) && L.length % 2 === 0 && L.every(num))
  && Array.isArray(g.st) && g.st.every(s => Array.isArray(s) && num(s[0]) && num(s[1]) && typeof s[2] === 'string')
  && Array.isArray(g.og) && g.og.every(o => Array.isArray(o) && typeof o[0] === 'string' && num(o[1]) && num(o[2]) && (o[3] == null || num(o[3])) && (o[8] == null || ogg(o[8])))
  && num(g.s) && (g.inv == null || ogg(g.inv)) && (g.x == null || ogg(g.x)); } catch { return false; } };
// le piccole memorie (recenti, novità, quartieri...): una con la forma sbagliata si lascia fuori, l'isola resta
const LISTE = { ult: 'string', nuovi: 'string', ap: 'string', qu: 'object', al: 0 }, MEMO = ['ge', 'tu', 'mo', 'mti', 'qt', 'bn', 'sce', 'fac', 'cr', 'is', 'ct'], NUM = ['ri', 'rb', 'rn', 'maxAb', 'ora', 'monti', 'acqua', 'terre', 'mano', 'prLav', 'lu', 'cti'];
export function ripara(g) { const x = g.x; if (x) { for (const k in LISTE) if (x[k] !== undefined) { if (!Array.isArray(x[k])) delete x[k]; else if (LISTE[k]) x[k] = x[k].filter(v => v && typeof v === LISTE[k]); } for (const k of MEMO) if (x[k] != null && typeof x[k] !== 'object') delete x[k]; for (const k of NUM) if (x[k] !== undefined && !num(x[k])) delete x[k]; } if (g.inv) for (const k in g.inv) if (!num(g.inv[k])) delete g.inv[k]; if (typeof g.t !== 'number' || !num(g.t)) g.t = Date.now(); return g; }
export const leggi = s => { if (typeof s !== 'string') return null; try { const g = JSON.parse(s); return buona(g) ? ripara(g) : null; } catch { return null; } };
export const firma = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
// l'impronta di quello che ha costruito lui: soldi, ora del giorno e cose che cambiano da sole non contano
const DA_SOLE = new Set(['vv', 'ora', 'rb', 'rn', 'ri', 'maxAb', 'prLav', 'sg', 'lu', 'ge', 'prCa', 'sic', 'tu', 'qt', 'cti', 'nuovi', 'ult', 'al', 'ti', 'met', 'modo', 'mz', 'zi', 'noEv', 'bu', 'mano', 'ct', 'ctn', 'cr', 'fac', 'ap', 'rk']), vuota = v => v == null || typeof v === 'object' && Object.values(v).every(vuota);
export const impronta = g => { const J = JSON.stringify, X = {}; for (const k of Object.keys(g.x || {}).sort()) if (!DA_SOLE.has(k) && !vuota(g.x[k])) X[k] = g.x[k]; return firma([J(g.lo.map(l => J(l)).sort()), J(Object.keys(g.te).sort().map(k => [k, g.te[k]])), J(Object.keys(g.ac).sort().map(k => [k, g.ac[k]])), J(g.st.map(s => J(s)).sort()), J(g.og.map(o => J(o.map((v, i) => i === 7 ? 0 : v ?? 0))).sort()), J(X)].join('|')); };
export const simili = (a, b) => { const S = new Set([...a.og.map(o => o.slice(0, 3).join()), ...a.st.map(s => 's' + s.slice(0, 2).join())]), L = [...b.og.map(o => o.slice(0, 3).join()), ...b.st.map(s => 's' + s.slice(0, 2).join())]; return S.size > 0 && L.length > 0 && L.filter(k => S.has(k)).length >= .5 * Math.min(S.size, L.length); };
const quando = t => { const d = new Date(t); return `${d.getFullYear()}-${DI(d.getMonth() + 1)}-${DI(d.getDate())}`; }, istante = t => { const d = new Date(t); return `${quando(t)} ${DI(d.getHours())}:${DI(d.getMinutes())}:${DI(d.getSeconds())}.${DI(d.getMilliseconds(), 3)}`; };
export const caso = n => { const A = 'abcdefghijkmnpqrstuvwxyz23456789', b = globalThis.crypto?.getRandomValues?.(new Uint8Array(n)); let s = ''; for (let i = 0; i < n; i++) s += A[(b ? b[i] : Math.random() * 256 | 0) % A.length]; return s; };
// telefono, tablet o computer (i tablet Android e l'iPad spesso si presentano come computer: li tradisce il dito)
export function dispositivo(W = globalThis) { const n = W.navigator || {}, u = n.userAgent || '', d = n.maxTouchPoints || 0; if (/iPad/.test(u) || /Macintosh/.test(u) && d > 1) return 'tablet'; if (/iPhone|iPod/.test(u)) return 'telefono'; if (/Android/.test(u)) return /Mobile/.test(u) ? 'telefono' : 'tablet'; if (/Linux/.test(u) && d > 1 && W.matchMedia?.('(pointer:coarse)').matches) return 'tablet'; return 'computer'; }

export function crea(W = globalThis) {
  const ls = { dai: k => { try { return W.localStorage.getItem(k); } catch { return null; } }, metti: (k, v) => { try { W.localStorage.setItem(k, v); return true; } catch { return false; } }, via: k => { try { W.localStorage.removeItem(k); } catch { } } }, ora = () => W.Date.now();
  let idb = null, pronto = null; const sess = caso(6), S = { id: null, n: 0, u: null, imp: null, cont: 0, ferma: false };
  let io = null; try { io = JSON.parse(ls.dai(DISP)); } catch { } if (!io?.id) { io = { id: caso(6), nome: dispositivo(W) }; ls.metti(DISP, JSON.stringify(io)); }
  const apri = () => idb ||= new Promise(r => { let f = 0; const no = () => { if (!f) { f = 1; idb = null; r(null); } }; try { const q = W.indexedDB.open('mattonia', 1); q.onupgradeneeded = () => q.result.createObjectStore('k'); q.onsuccess = () => { const d = q.result; d.onclose = () => { idb = null; }; d.onversionchange = () => { d.close(); idb = null; }; if (f) { d.close(); return; } f = 1; r(d); }; q.onerror = no; W.setTimeout(no, 4000); } catch { no(); } });
  // Un passaggio solo: legge le chiavi, decide, scrive. O tutto o niente. Torna { ok, r }.
  const passo = async (K, f, secondo) => { const d = await apri(); if (!d) return { ok: false }; const q = await new Promise(r => { try { let out, er = null; const t = d.transaction('k', f ? 'readwrite' : 'readonly'), s = t.objectStore('k'), V = {}; let m = K.length; const fine = () => { if (!f) { out = V; return; } try { const w = {}; out = f(V, w); for (const k in w) w[k] === undefined ? s.delete(k) : s.put(w[k], k); } catch (e) { er = e; console.warn('deposito', e); t.abort(); } }; if (!m) fine(); for (const k of K) { const q = s.get(k); q.onsuccess = () => { V[k] = q.result; if (!--m) fine(); }; } t.oncomplete = () => r({ ok: true, r: out }); t.onabort = t.onerror = () => r({ ok: false, er, chiusa: !er && !t.error }); } catch (e) { r({ ok: false, er: e, chiusa: true }); } }); if (!q.ok && q.chiusa && !secondo) { idb = null; return passo(K, f, 1); } return q; };
  const chiavi = async p => { const d = await apri(); if (!d) return []; return new Promise(r => { try { const q = d.transaction('k', 'readonly').objectStore('k').getAllKeys(); q.onsuccess = () => r(q.result.filter(k => typeof k === 'string' && k.startsWith(p)).sort()); q.onerror = () => r([]); } catch { idb = null; r([]); } }); };
  const dai = async k => { const q = await passo([k]); return q.ok ? q.r[k] : undefined; };
  // il secondo posto dice da solo di chi è (mz, che la versione vecchia non scrive); ATT ricorda se il deposito l'ha già ricevuto
  const nota = () => { try { const a = JSON.parse(ls.dai(ATT)); return a?.id && num(a.n) ? a : null; } catch { return null; } }, att = () => { let z; try { z = JSON.parse(ls.dai(LS))?.mz; } catch { } const a = nota(); if (!z?.id || !num(z.n)) return a && { ...a, vecchia: 1 }; return a && a.id === z.id && a.n === z.n && a.sess === z.sess ? a : { ...z, nome: a?.id === z.id ? a.nome : z.nome }; };
  const coda = s => { if (!s) return null; const q = /"mz":(\{[^{}]*\})\}$/.exec(s.slice(-400)); try { return q ? JSON.parse(q[1]) : JSON.parse(s).mz || null; } catch { return null; } }, segno = (s, z) => z ? z.sess + '.' + z.n : firma(s);
  // nel secondo posto c'è il lavoro di un'altra finestra che nel deposito non è mai arrivato: prima di scriverci sopra si mette al sicuro
  async function soccorri(s, z) { const g = leggi(s); if (!g) return true; const id = caso(10), K = z ? ['m:' + z.id] : [], q = await passo(K, (V, w) => { const m = z && V['m:' + z.id]; if (m && (m.lin.some(l => l[0] === z.sess && l[1] >= z.n) || m.imp === impronta(g))) return; w['i:' + id] = s; w['m:' + id] = nuovaMeta(id, `${(m || z || {}).nome || `Isola del ${io.nome}`} (2)`.slice(0, 40), g, m ? { da: { id: m.id, disp: io.nome } } : {}); }); return q.ok; }
  const nuovaMeta = (id, nome, g, p = {}) => ({ id, nome, nN: 1, via: 0, vN: 0, n: 1, u: caso(8), lin: [[sess, 1]], imp: impronta(g), base: null, bImp: null, bn: 0, cat: [], sha: null, cN: 0, cV: 0, t: g.t || ora(), disp: io.nome, cont: 0, ab: null, foto: null, ...p });
  const lin = (L, s, n) => { const u = L[L.length - 1]; return u && u[0] === s ? [...L.slice(0, -1), [s, n]] : [...L, [s, n]].slice(-60); };
  const copia = (w, id, s, m, motivo) => { let t = ora(); const k = `c:${id}:${istante(t)} ${caso(3)}`; w[k] = { s, m: motivo, t: m?.t, nome: m?.nome, disp: m?.disp }; return k; };
  async function pota(id) { const L = await chiavi(`c:${id}:`), g = L.filter(k => !/ /.test(k)), o = L.filter(k => k.endsWith(' h')), e = L.filter(k => / /.test(k) && !k.endsWith(' h')), v = [...g.slice(0, Math.max(0, g.length - GIORNI)), ...o.slice(0, Math.max(0, o.length - 14)), ...e.slice(0, Math.max(0, e.length - COPIE))]; if (v.length) await passo([], (V, w) => { for (const k of v) w[k] = undefined; }); }

  // ---- all'apertura: il salvataggio di prima diventa la prima isola; quello che non era arrivato al deposito ci arriva adesso ----
  const sistema = () => pronto ||= (async () => {
    const A = att(), sl = ls.dai(LS), fl = sl ? firma(sl) : 0, K = ['k:mig', 'k:h', 'k:l', 'ora', ...(A ? ['m:' + A.id, 'i:' + A.id] : [])], gl = leggi(sl), nA = caso(10), gg = (await chiavi('g:')).reverse(); let vecchia = null; for (const k of gg.slice(0, 20)) if ((vecchia = leggi(await dai(k)))) break;
    const q = await passo(K, (V, w) => {
      const so = V['ora'], go = leggi(so), m = A && V['m:' + A.id]; const lsNota = A && !A.vecchia, visto = sl && V['k:l'] === fl; if (sl && !visto) w['k:l'] = fl;
      if (V['k:mig'] === undefined && !m) { // prima volta
        w['k:mig'] = { t: ora(), v: 1 }; if (sl) w['prima:ls'] = sl; if (so) w['prima:ora'] = so;
        if (!A) { const L = [gl && [gl, sl], go && [go, so]].filter(Boolean).sort((a, b) => b[0].t - a[0].t), g = L[0]?.[0] || vecchia; if (!g) return null; const id = nA, s = L[0]?.[1] || JSON.stringify(g); w['i:' + id] = s; w['m:' + id] = nuovaMeta(id, `Isola del ${io.nome}`, g, { prima: 1 }); if (L[1] && impronta(L[1][0]) !== impronta(g)) copia(w, id, L[1][1], null, 'prima'); w['k:h'] = so ? firma(so) : 0; return { id }; }
      }
      let R = null;
      if (A && lsNota && gl && !(visto && m)) { // il secondo posto è nostro: se è più avanti, il deposito aveva perso l'ultimo passo
        if (!m) { w['i:' + A.id] = sl; w['m:' + A.id] = nuovaMeta(A.id, A.nome || `Isola del ${io.nome}`, gl, { n: A.n, lin: [[A.sess, A.n]], t: gl.t }); R = { id: A.id }; }
        else if (!A.ok && !m.lin.some(l => l[0] === A.sess && l[1] >= A.n)) { if (A.u === m.u && A.n > m.n) { w['i:' + A.id] = sl; w['m:' + A.id] = { ...m, n: A.n, u: caso(8), lin: lin(m.lin, A.sess, A.n), imp: impronta(gl), t: gl.t, disp: io.nome }; } else { copia(w, A.id, sl, m, 'rimasta'); if (impronta(gl) !== m.imp) { const id = nA; w['i:' + id] = sl; w['m:' + id] = nuovaMeta(id, `${m.nome} (2)`, gl, { da: { id: A.id, disp: io.nome } }); } } R = { id: A.id }; }
      }
      // la versione vecchia del gioco ha scritto nei suoi posti: quel lavoro entra
      const nuovi = [gl && !lsNota && !visto && [gl, sl], go && V['k:h'] !== undefined && firma(so) !== V['k:h'] && so !== sl && [go, so]].filter(Boolean).sort((a, b) => b[0].t - a[0].t);
      if (nuovi.length && (A || V['k:mig'] !== undefined)) { const [g, s] = nuovi[0], m2 = w['m:' + A?.id] || m, im = impronta(g), id2 = caso(10); w['k:h'] = so ? firma(so) : 0;
        if (m2 && im === m2.imp) R = { id: A.id }; else if (m2 && A.n >= (m || m2).n && simili(leggi(w['i:' + A.id] || V['i:' + A.id]) || g, g)) { copia(w, A.id, w['i:' + A.id] || V['i:' + A.id], m2, 'prima'); w['i:' + A.id] = s; w['m:' + A.id] = { ...m2, n: m2.n + 1, u: caso(8), lin: lin(m2.lin, sess, m2.n + 1), imp: im, t: g.t, disp: io.nome }; R = { id: A.id }; } else { w['i:' + id2] = s; w['m:' + id2] = nuovaMeta(id2, `Isola del ${io.nome}`, g); R = { id: id2 }; } }
      if (V['k:mig'] === undefined) w['k:mig'] = { t: ora(), v: 1 }; return R;
    });
    if (q.ok && q.r) { const m = await dai('m:' + q.r.id); if (m) ls.metti(ATT, JSON.stringify({ id: m.id, nome: m.nome, n: m.n, sess: m.lin.at(-1)[0], u: m.u, ok: 1 })); }
    if (q.ok && sl) D.noto = segno(sl, coda(sl)); D.solo = !q.ok; // il deposito non si apre: si gioca con il secondo posto, e al prossimo avvio si rimette tutto in pari
    return D;
  })();

  const metas = async () => { await sistema(); const d = await apri(); let L = []; if (d) L = await new Promise(r => { try { const q = d.transaction('k', 'readonly').objectStore('k').getAll(W.IDBKeyRange ? W.IDBKeyRange.bound('m:', 'm:\uffff') : undefined); q.onsuccess = () => r(q.result.filter(m => m && m.id && m.lin)); q.onerror = () => r([]); } catch { idb = null; r([]); } }); if (!L.length) { const a = att(), g = leggi(ls.dai(LS)); if (g) L = [{ id: a?.id || (S.orf ||= caso(10)), nome: a?.nome || `Isola del ${io.nome}`, n: a?.n || 0, t: g.t, disp: io.nome, sola: 1, imp: impronta(g), lin: [], cat: [], via: 0, ab: null, u: a?.u }]; } return L.sort((a, b) => b.t - a.t); };
  const D = { io, S, sess, solo: false, sistema, ls, passo, dai, chiavi, metas, copia, lin, nuovaMeta, att,
    meta: async id => (await metas()).find(m => m.id === id) || null,
    elenco: async () => (await metas()).filter(m => !m.via), cestino: async () => (await metas()).filter(m => m.via && ora() - m.via < 60 * 864e5).sort((a, b) => b.via - a.via),
    async testo(id) { const s = await dai('i:' + id); if (s) return s; return att()?.id === id || D.solo ? ls.dai(LS) : null; },
    // l'isola, e dietro le sue copie: se una non si legge, si prova la prossima
    async candidati(id) { const L = [leggi(await D.testo(id))]; for (const c of await D.copie(id)) L.push(leggi(await D.leggiCopia(c.k))); return L.filter(Boolean); },
    async usa(id) { const m = id && await D.meta(id); Object.assign(S, { id: m ? id : null, nome: m?.nome, n: m?.n || 0, u: m?.u || null, imp: m?.imp || null, impM: m?.imp || null, imp0: null, cont: 0, ferma: false }); return m; },
    // appena montata: se il gioco la riscrive in forma un po' diversa, non è un cambiamento suo
    montata(g) { const p = leggi(JSON.stringify(g)); if (p && S.impM) S.imp0 = impronta(p); },
    toccata(g) { const p = leggi(JSON.stringify(g)); if (!p) return false; const i = impronta(p); return (S.imp0 && i === S.imp0 ? S.impM : i) !== S.imp; },
    async crea(nome, g, p = {}) { await sistema(); const id = p.id || caso(10), s = JSON.stringify(g); if (!leggi(s)) return null; const q = await passo(['m:' + id], (V, w) => { if (V['m:' + id]) return; w['m:' + id] = nuovaMeta(id, nome, g, p); w['i:' + id] = s; }); return q.ok ? id : null; },
    // Salva l'isola in uso. 'ok' | 'no' (spazio pieno) | 'altra' (un'altra finestra, o un altro dispositivo, è andata avanti)
    async salva(g, x = {}) {
      if (S.ferma) return 'altra'; await sistema(); const s = JSON.stringify(g), p = leggi(s); if (!p) return 'no'; if (S.ferma) return 'altra'; const nu = !S.id; if (nu) { S.id = caso(10); S.nome = x.nome || S.nome || `Isola del ${io.nome}`; S.n = 0; S.u = null; }
      const a = nota(), id = S.id; if (a && a.id === id && a.sess !== sess && a.n > S.n) return 'altra'; const n = ++S.n, i1 = impronta(p), im = S.imp0 && i1 === S.imp0 ? S.impM : i1, u0 = S.u, h = firma(s); let ok = 0;
      const l0 = ls.dai(LS), z0 = coda(l0), k0 = l0 && segno(l0, z0), salvo = !l0 || z0?.sess === sess || k0 === D.noto || a?.ok && a.sess === z0?.sess && a.n === z0?.n; if (!salvo) soccorri(l0, z0).then(v => { if (v) D.noto = k0; });
      if (salvo && ls.metti(LS, JSON.stringify({ ...g, mz: { id, n, sess, u: u0, nome: S.nome } }))) { ok++; ls.metti(ATT, JSON.stringify({ id, nome: S.nome, n, sess, u: u0 })); }
      const u = caso(8), dt = S.cont; const q = await passo(['m:' + id], (V, w) => { const m = V['m:' + id]; if (m) { const l = m.lin.at(-1); if (l?.[0] === sess) { if (m.n > n) return 'dopo'; } else if (m.u !== u0) return 'altra'; }
        const b = m || nuovaMeta(id, S.nome, p, { n: 0, lin: [] }); w['i:' + id] = s; w['m:' + id] = { ...b, n, u, lin: lin(b.lin, sess, n), imp: im, t: p.t, disp: io.nome, cont: (b.cont || 0) + dt, ab: x.ab ?? b.ab, foto: x.foto || b.foto }; w[`c:${id}:${quando(p.t)}`] = { s, t: p.t }; w[`c:${id}:${istante(p.t).slice(0, 13)}:00:00.000 h`] = { s, t: p.t }; w['ora'] = s; w['k:h'] = h; return 'ok'; });
      if (q.ok && q.r === 'altra') return 'altra'; if (q.ok && q.r === 'ok') { S.cont -= dt; S.u = u; const c = nota(); if (c?.id === id && c.sess === sess) ls.metti(ATT, JSON.stringify({ ...c, u, ...(c.n === n ? { ok: 1 } : {}) })); ok++; if (!S.pot) { S.pot = 1; pota(id).catch(() => 0); } } else if (q.ok) ok++;
      if (ok) S.imp = im; else if (nu) S.id = null; return ok ? 'ok' : 'no'; },
    // Mette un contenuto al posto di quello di adesso, che resta tra le copie (rilette e confrontate)
    async sostituisci(id, g, motivo) { await sistema(); const s = JSON.stringify(g); if (!leggi(s)) return false; let k; const q = await passo(['m:' + id, 'i:' + id], (V, w) => { const m = V['m:' + id]; if (!m) return false; if (V['i:' + id]) k = copia(w, id, V['i:' + id], m, motivo); const n = m.n + 1; w['i:' + id] = s; w['m:' + id] = { ...m, n, u: caso(8), lin: lin(m.lin, sess + 'r', n), imp: impronta(g), t: ora(), disp: io.nome }; return true; }); return q.ok && q.r === true; },
    async archivia(id, g, motivo = 'a mano') { await sistema(); const s = JSON.stringify(g); let k; const q = await passo(['m:' + id], (V, w) => { k = copia(w, id, s, V['m:' + id], motivo); }); return q.ok && (await dai(k))?.s === s; },
    async rinomina(id, nome) { nome = String(nome).trim().slice(0, 40); if (!nome) return false; const q = await passo(['m:' + id], (V, w) => { const m = V['m:' + id]; if (!m) return false; if (m.nome !== nome) w['m:' + id] = { ...m, nome, nN: m.nN + 1 }; return true; }); if (q.ok && q.r && S.id === id) S.nome = nome; return q.ok && q.r; },
    async cestina(id, v = true) { const q = await passo(['m:' + id], (V, w) => { const m = V['m:' + id]; if (!m) return false; if (!!m.via !== v) w['m:' + id] = { ...m, via: v ? ora() : 0, vN: m.vN + 1 }; return true; }); return q.ok && q.r; },
    async copie(id) { const L = (await chiavi(`c:${id}:`)).reverse().map(k => ({ k, q: k.slice(3 + id.length) })); if ((await D.meta(id))?.prima) L.push(...(await chiavi('g:')).reverse().map(k => ({ k, q: k.slice(2) }))); return L; },
    async leggiCopia(k) { const v = await dai(k); return typeof v === 'string' ? v : v?.s ?? null; },
  };
  return D;
}
export const DEP = crea();
