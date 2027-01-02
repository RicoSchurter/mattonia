// Da lontano i pezzetti piccolissimi non si disegnano: nessuno li vede, il telefono respira.
// Ogni modello tiene i suoi pezzetti in fondo all'elenco dei triangoli; da lontano si disegna solo la prima parte.
const PICCOLO = .42, LONTANO = 205;
// dopo aver disegnato un modello: prima i pezzi che contano, poi i pezzetti. Torna [indici, quanti sono i pezzetti]
export function ordina(F) {
  const { i: I, p: P, m: M, sg: S } = F, n = I.length, A = [], B = []; for (let s = 0; s < S.length; s += 2) {
    const i0 = S[s], i1 = s + 2 < S.length ? S[s + 2] : n; if (i1 <= i0) continue; let f = S[s + 1];
    if (f !== 2) { if (f === 1 || M[I[i0] * 4] > 0) f = 0; else { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = i0; i < i1; i++) { const k = I[i] * 3, x = P[k], y = P[k + 1], z = P[k + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; } f = Math.max(x1 - x0, y1 - y0, z1 - z0) < PICCOLO ? 2 : 0; } }
    const L = f === 2 ? B : A; for (let i = i0; i < i1; i++) L.push(I[i]);
  }
  if (A.length + B.length !== n || !A.length) return [new Uint32Array(I), 0]; const o = new Uint32Array(n); o.set(A); o.set(B, A.length); return [o, B.length];
}
// la stessa malla si guarda da camere diverse (gioco, foto, cartoline): si decide ogni volta
export function daLontano(_r, _s, cam, g) {
  const b = g.boundingSphere, m = this.matrixWorld.elements, c = cam.matrixWorld.elements; if (!b) return; const d = Math.hypot(c[12] - b.center.x - m[12], c[13] - b.center.y - m[13], c[14] - b.center.z - m[14]) - b.radius, v = d * (cam.fov || 30) / 30 > LONTANO; g.drawRange.count = v ? g.index.count - g.nf : Infinity;
}
