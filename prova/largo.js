// Un posto libero per le cose grandi: prima davanti a una strada, poi il prato libero più vicino. "Pieno" si dice solo se è pieno davvero.
import { LOT, haLotto, H } from './mondo.js';
const C6 = 6, { round, floor, max, abs, hypot } = Math;
function prato(G, d, cx, cz, r0) {
  let m = null; for (const r of [r0, (r0 + 1) % 4]) {
    const [w, p] = G.dims(d, r), ci = round((cx - w / 2) / C6), cj = round((cz - p / 2) / C6), prova = (x, z) => { for (const [i, j] of [[1, 1], [w - 2, 1], [1, p - 2], [w - 2, p - 2], [w >> 1, p >> 1]]) if (G.strA(x + i, z + j)) return 0; const q = G.puo(d.id, x, z, r); return q.ok && !q.togli?.size && !q.D?.length; };
    for (let R = 0; R < 48 && !(m && R * C6 - C6 / 2 > m.h); R++) for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b += abs(a) === R ? 1 : max(1, 2 * R)) { const x = (ci + a) * C6, z = (cj + b) * C6, h = hypot(x + w / 2 - cx, z + p / 2 - cz); if (m && h >= m.h) continue; if (prova(x, z)) m = { x, z, r, v: 0, R, h }; }
  } return m;
}
export function postoLibero(M, d, gh, primo) { const k = M.k, G = k.G, [w, p] = G.dims(d, gh.r), cx = gh.x + w / 2, cz = gh.z + p / 2; let s = primo || M.siti(d, cx, cz)[0]; if (!s && d.tipo === 'ed' && !d.mare && !d.monte && !d.cava) s = k.FA.lontano(d) || prato(G, d, cx, cz, gh.r); return s || null; }
// Terra nuova: il primo pezzo di mare libero attaccato alla riva, il più vicino a dove guardi
export function mareLibero(C) { const a0 = floor(C.x / LOT), b0 = floor(C.z / LOT); let m = null; for (let R = 0; R < 15 && !(m && R > m[2] + 1); R++) for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) { if (max(abs(i), abs(j)) !== R) continue; const a = a0 + i, b = b0 + j; if (haLotto(a, b) || !(haLotto(a + 1, b) || haLotto(a - 1, b) || haLotto(a, b + 1) || haLotto(a, b - 1))) continue; const d = hypot((a + .5) * LOT - C.x, (b + .5) * LOT - C.z) / LOT; if (!m || d < m[2]) m = [a, b, d]; } return m; }
// Un porto è buono se il battello e il traghetto arrivano al pontile: acqua libera dai due lati e davanti
export function pontile(V, d, x, z, r) { const t = d.era || d.id; if (t !== 'porto' || !V?.telaio) return 0; const q = V.telaio({ t: d.id, x, z, r, y: 0 }), e = d.id === 'portog' ? 24 : 0; for (const k of [.58, .75]) { const [a, b] = q.l(d.W * k, d.D + 3); if (!(H(floor(a), floor(b)) > 1)) return -30; } for (const zl of [5.9, 7.7, 9.5]) for (let xl = 12; xl <= 30; xl += 3) { const [a, b] = q.b(xl + e, zl); if (H(floor(a), floor(b)) > 0 || V.G?.strA?.(a, b)) return 0; } return 30; }
