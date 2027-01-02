// Trasloco: quando una cosa diventa grande, l'arredo fatto a mano la segue. Muri, pavimento, colori e mobili aggiunti vanno nella stanza nuova;
// quello che là non ha posto resta scritto in ar.x, così non si perde mai. Vale anche per le isole dove era già sparito.
import { DEF } from './dati.js';
import { stanza, salvata, versione, cifra, comera, defi, gira, giro, vale, passa } from './arredi.js';
import { appoggio } from './stili.js';
const { min, max, abs } = Math, fir = k => k.split('.')[1];
// chi lavora, studia o ama un posto lo ritrova nella cosa nuova; lo stesso per chi si è segnato in G.scambi (linee del traghetto)
export function cambia(k, a, b) { const F = k.V.FA; for (const p of new Set([...k.V.P, ...(F?.culle || []), ...(F?.att || [])])) for (const c of ['lav', 'lx', 'app', 'posto']) if (p[c] === a) p[c] = b; for (const f of k.G.scambi || []) try { f(a, b); } catch (e) { console.warn('scambio', e); } }
// quello che va conservato quando si riscrive l'arredo di una cosa
export const resto = o => !o.ar ? {} : o.ar.t !== o.t ? { x: o.ar } : o.ar.x ? { x: o.ar.x } : {};
export function adatta(ca, o) {
  const a = o.ar; if (!a || a.t === o.t || !a.p || !DEF[a.t] || DEF[o.t].era !== a.t) return; const v = { t: a.t, r: o.r, c: o.c, v: o.v, ex: 0, ar: a }, A = ca.piani(v), B = ca.piani(o), M = new Map(); let re = 0; if (!B.length) return;
  for (const q of Object.keys(a.p).map(Number).sort((x, y) => x - y)) {
    const S = A[q]; if (!S || !salvata(v, q)) { re = 1; continue; } const i = min(q, B.length - 1), V = stanza(v, S, q); let N = M.get(i); if (!N) { const { R } = stanza(o, B[i], i); M.set(i, N = { R, st: comera(R), px: ca.A.porta(o, B[i], i), us: new Set() }); }
    if (V.st.m != null) N.st.m = V.st.m; if (V.st.f) N.st.f = V.st.f; if (metti(V, N)) re = 1;
  }
  const P = {}; for (const [i, N] of M) { const u = { v: versione(o, i) }, c = { ...cifra(N.st), ...u }; if (JSON.stringify(c) !== JSON.stringify({ ...cifra(comera(N.R)), ...u })) P[i] = c; }
  o.ar = re || Object.keys(P).length ? { t: o.t, p: P, ...(re ? { x: a } : {}) } : undefined;
}
// i mobili di una stanza in quella nuova. Torna 1 se qualcosa è rimasto fuori
function metti({ R, st }, N) {
  const R2 = N.R, D = a => defi(R, a.k), T = a => D(a)?.t, dove = new Map(), nuovi = []; let re = 0;
  for (const a of st.L) {
    if (!a.k.includes('.')) { nuovi.push([a, a.k]); continue; } const f = fir(a.k), U = R2.L.filter(r => fir(r.k) === f), c = U.find(r => !N.us.has(r.k)), o = D(a), mia = a.tin && Object.keys(a.tin).length, mossa = o && (abs(o.x - a.x) + abs(o.z - a.z) > .03 || o.q !== a.q);
    if (c) { N.us.add(c.k); const n = N.st.L.find(n => n.k === c.k); if (n) { if (mia) n.tin = { ...a.tin }; if (mossa) { N.st.L.splice(N.st.L.indexOf(n), 1); nuovi.push([a, c.k, n]); } else dove.set(a, n); } } else if (U.length) nuovi.push([a, U[0].k]); else if (mia || mossa || st.L.filter(b => b.k === a.k).indexOf(a) > 0) re = 1;
  }
  const or = a => T(a) === 't' ? 0 : T(a) === 's' ? 2 : 1; nuovi.sort((a, b) => or(a[0]) - or(b[0]) || (b[2] ? 1 : 0) - (a[2] ? 1 : 0));
  const ch0 = passa(R2, N.st.L, N.px).chiuse, lato = (lo, hi, W, W2, x) => lo < .35 ? x : hi > W - .35 ? x + W2 - W : x * W2 / W;
  for (const [a, k, era] of nuovi) {
    const E = defi(R2, k); if (!E) { re = 1; continue; } const b = gira(E.b, a.q, a.x, a.y, a.z), n = { k, x: lato(b[0], b[3], R.w, R2.w, a.x), z: lato(b[2], b[5], R.d, R2.d, a.z), q: a.q, y: a.y }; if (a.tin) n.tin = { ...a.tin };
    if (E.t === 's' && a.y > .2) { const su = st.L.find(c => { if (c === a || !dove.has(c) || T(c) === 's') return 0; const e = gira(D(c).b, c.q, c.x, c.y, c.z); return a.x > e[0] && a.x < e[3] && a.z > e[2] && a.z < e[5]; }); if (su) { const m = dove.get(su), dq = (m.q - su.q + 4) % 4, [x, z] = giro(dq, a.x - su.x, a.z - su.z); n.x = m.x + x; n.z = m.z + z; n.q = (a.q + dq) % 4; } }
    const L = N.st.L, x0 = n.x, z0 = n.z, prova = (x, z) => { n.x = x; n.z = z; if (E.t === 's') n.y = appoggio(R2, L, n); else if (E.t !== 'q') { const e = gira(E.b, n.q, x, 0, z); n.x += max(0, -e[0]) - max(0, e[3] - R2.w); n.z += max(0, -e[2]) - max(0, e[5] - R2.d); } return !vale(R2, L, n, N.px) && ('tqs'.includes(E.t) || passa(R2, [...L, n], N.px).chiuse <= max(14, ch0 + 14)); };
    let ok = prova(x0, z0); const fisso = E.t === 'q' ? [1] : E.t === 'm' ? [1, 0] : [0]; for (const w of fisso) for (let r = 1; r <= max(R2.w, R2.d) * 4 && !ok; r++) for (let i = -r; i <= r && !ok; i++) for (let j = -r; j <= r && !ok; j++) { if (max(abs(i), abs(j)) !== r || w && (n.q % 2 ? i : j)) continue; const x = x0 + i * .25, z = z0 + j * .25; if (x < 0 || z < 0 || x > R2.w || z > R2.d) continue; ok = prova(x, z); }
    if (!ok) { re = 1; if (era) { L.push(era); dove.set(a, era); } continue; } L.push(n); dove.set(a, n);
  } return re;
}
