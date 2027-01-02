// La vista dalla funivia: lungo il cavo si guarda avanti; vicino alle stazioni ci si sposta di fianco, dal lato più libero, per non finire dentro il tetto.
const { sin, cos, hypot, min, max } = Math, mor = t => { t = max(0, min(1, t)); return t * t * (3 - 2 * t); };
export function vistaFun(c, G) {
  const q = c.cab[0].position, S = c.lati ||= [0, 1].map(k => { const x = c.a[0] + c.d[0] * k, z = c.a[2] + c.d[2] * k; let b = 1, m = 1e9; for (const s of [1, -1]) { let h = 0; for (const l of [8, 11, 14]) { const r = c.ry + s * 1.4; h = max(h, G.cima(x - sin(r) * l, z - cos(r) * l)); } if (h < m) { m = h; b = s; } } return [x, z, b]; });
  const [u, v] = S.map(s => hypot(q.x - s[0], q.z - s[1])), s = S[u < v ? 0 : 1], k = mor((22 - min(u, v)) / 9); return { x: q.x, y: q.y - 2, z: q.z, ry: c.ry + s[2] * 1.4 * k, d: 9 + 5 * k, h: 3 + 1.5 * k };
}
