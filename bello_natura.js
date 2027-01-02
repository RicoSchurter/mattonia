// Alberi con il tronco di legno, fiori con il gambo, animali con occhi, naso, criniera, becco.
// I pezzi arrivano di un colore solo: qui ogni triangolo può prendere un colore suo, che resta fisso quando si cambia il colore della chioma o del pelo.
import { nucleo } from './realismo.js';
const { abs, hypot, max, sin, cos, PI } = Math;
const LE = 0x7A5230, TERRA = 0x5F452B, NE = 0x1D2127, W = 0xF6F3EA, AR = 0xEE8A1E, RO = 0xE58C93, R = 0xD02630, GI = 0xF6C12E, VE = 0x3F8F3C;
// c(x, y, z, r): colore del triangolo con quel centro (undefined = resta quello scelto). o: occhi e nasi [y, z, raggio, colore] sui due lati; f: palline [x, y, z, raggio, colore]; g: come o ma solo dal lato destro
const tronco = (h, foglia) => ({ c: (x, y, z, r, rm) => rm < foglia(y) ? LE : y < .52 ? TERRA : y < h ? LE : undefined });
const P = {
  albero: tronco(2.02, y => .46 - y * .04), pino: tronco(2.02, y => .44 - y * .03), pinetto: tronco(.9, () => .3), cipresso: tronco(1.75, y => .4 - y * .015),
  fiore: { c: (x, y) => y < .79 ? VE : y > 1.19 && hypot(x) < .4 ? undefined : undefined, sopra: [1.2, .42, GI] }, zucca: { c: (x, y, z, r) => y > 1.57 && r < .5 ? 0x4C7A33 : undefined },
  cane: { c: (x, y, z) => z > 1.84 && y < 2.62 ? NE : undefined, o: [[2.8, 1.5, .1, NE]] },
  terrier: { c: () => undefined, o: [[2.08, .98, .085, NE]], f: [[0, 1.98, 1.36, .1, NE]] }, bassotto: { c: (x, y, z) => z > 2.0 ? NE : undefined, o: [[1.84, 1.45, .08, NE]] },
  gatto: { c: () => undefined, g: [[1.52, .56, .1, NE], [1.24, 1.0, .1, NE], [1.17, .66, .07, RO]] }, gattos: { c: () => undefined, f: [[-.24, 2.12, .97, .1, NE], [.24, 2.12, .97, .1, NE], [0, 1.9, 1.04, .07, RO]] },
  coniglio: { c: (x, y, z) => z < -.84 ? W : undefined, o: [[1.24, .76, .075, NE]], f: [[0, .95, 1.1, .065, RO]] },
  gallina: { c: (x, y, z) => y < .48 ? AR : z > .8 && y > 1.7 && y < 2 ? AR : z > .68 && y > 1.4 && y < 1.75 ? R : y > 2 && abs(x) < .16 ? R : undefined, o: [[1.9, .66, .06, NE]] },
  maiale: { c: (x, y, z) => z > 2.16 ? 0xDE7C85 : undefined, o: [[1.3, 1.66, .085, NE]] },
  capra: { c: (x, y, z) => y > 3.22 || (y > 3 && z > 1.0 && z < 1.4) ? 0x8D7B66 : y < .24 ? 0x4A4036 : z > 1.3 && y < 2.14 ? 0xB9A58C : undefined, o: [[2.72, 1.52, .09, NE]] },
  puledro: { c: (x, y, z) => y < .27 ? 0x2F2620 : z < -1.45 && y > 1.35 && y < 2.75 ? 0x33241A : y > 2.95 && abs(x) < .2 && z < .62 + (y - 2.95) * .95 ? 0x33241A : undefined, o: [[3.62, 1.68, .1, NE]] },
  scoiattolo: { c: (x, y, z) => y > 1.95 && z < -.2 ? 0xF0D2A8 : z > .3 && y > .45 && y < 1.2 && abs(x) < .3 ? 0xF0D2A8 : undefined, o: [[1.84, .78, .09, NE]], f: [[0, 1.66, 1.27, .08, NE]] },
  anatroccolo: { c: (x, y, z) => y < .27 ? AR : z > .46 && y > 1 && y < 1.3 ? AR : undefined, o: [[1.34, .36, .065, NE]] }, pulcino: { c: (x, y, z) => z > .6 && y > .55 && y < .9 ? AR : undefined, f: [[-.26, 1.02, .58, .07, NE], [.26, 1.02, .58, .07, NE]] },
  tartaruga: { c: (x, y, z, r) => z < .36 && y > .42 && hypot(x, (z + .4) * .8) < .78 ? 0x8A6A36 : undefined, o: [[1.38, .98, .09, NE]] },
  foca: { c: () => undefined, o: [[.84, 1.34, .085, NE]], f: [[0, .74, 1.74, .11, NE]] }, granchio: { c: () => undefined, f: [[-.24, .76, .4, .12, W], [.24, .76, .4, .12, W], [-.24, .79, .49, .065, NE], [.24, .79, .49, .065, NE]] },
  pinguino: { c: (x, y, z) => y < .3 && z > .3 ? AR : z > .48 && y > 1.95 ? AR : z > .34 && abs(x) < .46 && y < 1.78 ? W : undefined, o: [[2.24, .28, .085, W]] },
  orso: { c: () => undefined, o: [[2.02, 1.0, .1, NE]], f: [[0, 1.84, 1.36, .15, NE]] },
  gufo: { c: (x, y, z) => y < .42 ? 0x5E4226 : z > .44 && y > .6 && y < 2.15 && abs(x) < .46 ? 0xD8BE94 : undefined, f: [[-.25, 2.66, .98, .17, GI], [.25, 2.66, .98, .17, GI], [-.25, 2.66, 1.1, .08, NE], [.25, 2.66, 1.1, .08, NE], [0, 2.46, 1.13, .09, AR]] },
  rana: { c: () => undefined, f: [[-.2, 1.08, .5, .075, NE], [.2, 1.08, .5, .075, NE]] },
  pappagallo: { c: (x, y, z) => z > .5 && y > 3 ? 0x2A2F38 : y < 1.18 ? 0x1B62B8 : abs(x) > .33 && y > 1.5 && y < 2.3 ? 0x1B62B8 : abs(x) > .33 && y < 2.8 && y > 1.5 ? GI : z > .28 && y < 1.6 ? 0x6B727A : undefined, o: [[3.32, .4, .085, W], [3.32, .42, .045, NE, .05]] },
  piccione: { c: (x, y, z) => z > .5 && y > 3 ? 0x4A5058 : y < 1.18 ? 0x59636F : abs(x) > .33 && y > 1.5 && y < 2.1 ? 0x59636F : y < 1.6 && z > .05 ? 0xD97A6A : z > .2 && y > 2.5 && y < 2.95 ? 0x3E8F86 : undefined, o: [[3.32, .4, .07, NE]] },
  gabbiano: { c: (x, y, z, r, rm, ym) => ym < .5 && z > -.55 ? null : z > 1.14 && y > 1.6 ? AR : abs(x) > 1.16 ? 0x8D98A5 : undefined, o: [[2.08, 1.0, .06, NE]] },
  delfino: { c: () => undefined, o: [[2.05, 2.1, .08, NE]] }, corvo: { c: (x, y, z) => z > 1.1 ? 0x6B727A : undefined, o: [[1.0, .9, .05, W]] },
};
const pallina = (S = 7, Q = 5) => { const p = [], i = []; for (let j = 0; j <= Q; j++) for (let k = 0; k < S; k++) { const t = j / Q * PI, a = k / S * 2 * PI; p.push([cos(a) * sin(t), cos(t), sin(a) * sin(t)]); } for (let j = 0; j < Q; j++) for (let k = 0; k < S; k++) { const a = j * S + k, b = j * S + (k + 1) % S; if (j) i.push(a, b, a + S); if (j < Q - 1) i.push(b, b + S, a + S); } return { p, i }; };
// la x più esterna del pezzo a quell'altezza e profondità, dal lato s
const fuori = (z, y0, z0, s) => { let m = null; const p = z.p, I = z.i; for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3], d = (p[b + 1] - p[a + 1]) * (p[c + 2] - p[a + 2]) - (p[c + 1] - p[a + 1]) * (p[b + 2] - p[a + 2]); if (abs(d) < 1e-9) continue; const u = ((y0 - p[a + 1]) * (p[c + 2] - p[a + 2]) - (p[c + 1] - p[a + 1]) * (z0 - p[a + 2])) / d, v = ((p[b + 1] - p[a + 1]) * (z0 - p[a + 2]) - (y0 - p[a + 1]) * (p[b + 2] - p[a + 2])) / d; if (u < -.01 || v < -.01 || u + v > 1.01) continue; const x = p[a] + (p[b] - p[a]) * u + (p[c] - p[a]) * v; if (m === null || x * s > m * s) m = x; } return m; };
export function dipingi(Z, lin) {
  const B = pallina(); if (Z.pappagallo && !Z.piccione) Z.piccione = { ...Z.pappagallo }; for (const k in P) { const z = Z[k], q = P[k]; if (!z || z.fx) continue; try {
    const n0 = z.p.length / 3, p = Array.from(z.p), n = Array.from(z.n), I = Array.from(z.i), fx = new Array(n0).fill(-1), gia = new Map(), usato = new Uint8Array(n0);
    const col = []; for (let t = 0; t < I.length; t += 3) { let x = 0, y = 0, d = 0, rm = 0, ym = 9; for (let j = 0; j < 3; j++) { const a = I[t + j] * 3; ym = Math.min(ym, p[a + 1]); x += p[a] / 3; y += p[a + 1] / 3; d += p[a + 2] / 3; rm = max(rm, hypot(p[a], p[a + 2])); } const r = hypot(x, d); let c = q.c(x, y, d, r, rm, ym); if (q.sopra && y > q.sopra[0] - .01 - (r < .32 ? 0 : 0) && rm < q.sopra[1]) c = q.sopra[2]; if (q.sopra && y > 1.2 && rm < q.sopra[1]) c = q.sopra[2]; col.push(c); if (c === undefined) for (let j = 0; j < 3; j++) usato[I[t + j]] = 1; }
    col.forEach((c, t) => { if (c == null) return; for (let j = 0; j < 3; j++) { const a = I[t * 3 + j]; if (!usato[a] && (fx[a] === -1 || fx[a] === c)) { fx[a] = c; continue; } const kk = a + '|' + c; let b = gia.get(kk); if (b === undefined) { b = p.length / 3; p.push(p[a * 3], p[a * 3 + 1], p[a * 3 + 2]); n.push(n[a * 3], n[a * 3 + 1], n[a * 3 + 2]); fx.push(c); gia.set(kk, b); } I[t * 3 + j] = b; } });
    const palla = (x, y, d, r, c, sx = 1, sz = 1) => { const b = p.length / 3; for (const v of B.p) { p.push(x + v[0] * r * sx, y + v[1] * r, d + v[2] * r * sz); n.push(...v); fx.push(c); } for (const i of B.i) I.push(b + i); };
    for (const [y, d, r, c, piu = 0] of q.o || []) for (const s of [-1, 1]) { const x = fuori(z, y, d, s); if (x !== null) palla(x + s * piu, y, d, r, c, .55); } for (const [y, d, r, c] of q.g || []) { const x = fuori(z, y, d, 1); if (x !== null) palla(x, y, d, r, c, .55); } for (const [x, y, d, r, c] of q.f || []) palla(x, y, d, r, c);
    nucleo(k, p, n, fx, I); if (col.includes(null)) { const K = I.filter((_, i) => col[Math.floor(i / 3)] !== null); I.length = 0; I.push(...K); } const C = new Float32Array(fx.length * 3), S = new Uint8Array(fx.length); fx.forEach((c, i) => { if (c < 0) return; const l = lin(c); S[i] = 1; C[i * 3] = l.r; C[i * 3 + 1] = l.g; C[i * 3 + 2] = l.b; }); z.p = new Float32Array(p); z.n = new Float32Array(n); z.i = new Uint16Array(I); z.fx = S; z.cx = C;
  } catch (e) { console.warn('natura', k, e); } } return Z;
}
// dentro una costruzione (modelli salvati): i vertici appena messi prendono il loro colore fisso
export const ricolora = (F, z, b) => { for (let i = 0; i < z.fx.length; i++) if (z.fx[i]) { const a = (b + i) * 3; F.c[a] = z.cx[i * 3]; F.c[a + 1] = z.cx[i * 3 + 1]; F.c[a + 2] = z.cx[i * 3 + 2]; } };
// materiale per un pezzo mostrato da solo (catalogo, sagoma mentre si posa): il colore scelto vale solo dove non c'è un colore fisso
export const tinta = (m, c) => { m.vertexColors = true; m.onBeforeCompile = s => { s.uniforms.uTi = { value: c }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aM;uniform vec3 uTi;').replace('#include <color_vertex>', '#include <color_vertex>\nif(aM.z>.5)vColor.rgb=uTi;'); }; m.customProgramCacheKey = () => 'tinta'; return m; };
