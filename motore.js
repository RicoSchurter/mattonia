// Motore: geometrie a mattoncino, materiali animati, attori, effetti di luce
import { vedi } from './vedi.js'; import { pianta, LAMPA, FOGLIA, VETRO, ombraLeggera } from './realismo.js'; import * as T from 'three'; import { ordina, daLontano } from './sfoltisci.js'; import { dipingi, ricolora, tinta } from './bello_natura.js';
export const B = 1.2;                       // altezza di un mattone (1 = un bottoncino di lato)
// t tempo, n notte, g grigio, ora 0-24, ba strade bagnate, nu ombre di nuvola
export const U = { t: { value: 0 }, n: { value: 0 }, g: { value: 0 }, ora: { value: 12 }, ba: { value: 0 }, nu: { value: 0 } };
// finestre vere: una casella ogni 6 bottoncini, rosso = quante luci sono accese (0 = come viene), verde = vetrine; e i lampioni spenti con un tocco
export const FINE_CASE = { value: new T.DataTexture(new Uint8Array(128 * 128 * 4), 128, 128) }, SPENTI = { value: Array.from({ length: 8 }, () => new T.Vector2(1e6, 1e6)) };
// aria condivisa da tutti i materiali: la raffica che attraversa l'isola e le ombre leggere delle nuvole
export const ARIA = `uniform float uNu;
float raffica(vec2 p){float a=sin(dot(p,vec2(.043,.026))-uT*.55+sin(p.y*.05)*.5)*.5+.5;a*=a;return a*a*(.55+.45*sin(uT*.17+p.x*.006));}
float nube(vec2 p){return smoothstep(.45,1.35,sin(p.x*.031-uT*.055+1.7*sin(p.y*.021+uT*.011))+sin(p.y*.037+uT*.03+1.3*sin(p.x*.027+2.)));}
`;
export const raffica = (x, z, t) => { let a = Math.sin(x * .043 + z * .026 - t * .55 + Math.sin(z * .05) * .5) * .5 + .5; a *= a; return a * a * (.55 + .45 * Math.sin(t * .17 + x * .006)); };
export const aria = s => { s.uniforms.uT = U.t; s.uniforms.uNu = U.nu; };
// i lampioni si accendono a onda da un capo all'altro del paese
export const onda = (x, z) => .5 + .5 * Math.sin(x * .031 + z * .023);
const cc = {};
export const lin = c => cc[c] || (cc[c] = new T.Color(c));   // THREE converte in lineare da solo
export const caso = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

// ---- modello di cubo smussato: 24 vertici, 44 triangoli ----
const CUBO = (() => {
  const v = [], idx = [], s = [-1, 1];
  for (const x of s) for (const y of s) for (const z of s) for (let a = 0; a < 3; a++) v.push([x, y, z, a]);
  const id = (x, y, z, a) => (((x + 1) / 2) * 4 + ((y + 1) / 2) * 2 + (z + 1) / 2) * 3 + a;
  const P = i => { const [x, y, z, a] = v[i], e = .2, p = [x, y, z]; return p.map((t, k) => k === a ? t : t * (1 - e)); };
  const tri = (a, b, c) => {
    const A = P(a), Bb = P(b), C = P(c), u = Bb.map((t, i) => t - A[i]), w = C.map((t, i) => t - A[i]);
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const m = A.map((t, i) => t + Bb[i] + C[i]);
    (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] > 0) ? idx.push(a, b, c) : idx.push(a, c, b);
  };
  const quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
  const mk = (k, p) => { const o = [0, 0, 0]; for (const i in p) o[i] = p[i]; return id(o[0], o[1], o[2], k); };
  for (let a = 0; a < 3; a++) { const b = (a + 1) % 3, c = (a + 2) % 3; for (const q of s) quad(mk(a, { [a]: q, [b]: -1, [c]: -1 }), mk(a, { [a]: q, [b]: 1, [c]: -1 }), mk(a, { [a]: q, [b]: 1, [c]: 1 }), mk(a, { [a]: q, [b]: -1, [c]: 1 })); }
  for (let c = 0; c < 3; c++) { const a = (c + 1) % 3, b = (c + 2) % 3; for (const q of s) for (const r of s) quad(mk(a, { [a]: q, [b]: r, [c]: -1 }), mk(a, { [a]: q, [b]: r, [c]: 1 }), mk(b, { [a]: q, [b]: r, [c]: 1 }), mk(b, { [a]: q, [b]: r, [c]: -1 })); }
  for (const x of s) for (const y of s) for (const z of s) tri(id(x, y, z, 0), id(x, y, z, 1), id(x, y, z, 2));
  return { v, idx };
})();

export const GLIFI = { A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', K: '101101110101101', L: '100100100100111', M: '1000111011101011000110001', N: '10011101101110011001', O: '111101101101111', P: '110101110100100', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', Z: '111001010100111', ' ': '000000000000000', J: '001001001101111', Q: '11101010101010101111', W: '1000110001101011101110001', X: '101101010101101', Y: '101101010010010', 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001011001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111', '&': '0110010010011011001001101', '-': '000000111000000', '.': '00001', '!': '11101', "'": '11000' }, ACC = { 'À': ['A', 1], 'È': ['E', 1], 'É': ['E', -1], 'Ì': ['I', 1], 'Ò': ['O', 1], 'Ù': ['U', 1] }, gli = l => GLIFI[ACC[l]?.[0] || l] || GLIFI[' '];

export class Forma {
  constructor() { this.sg = []; this.te = 0; this.p = []; this.n = []; this.c = []; this.m = []; this.a = []; this.i = []; this.ox = this.oy = this.oz = this.r = 0; this.k = 0; this.fumo = []; this.luci = []; this.porta = null; this.slot = 0; this.muri = 0; this.stanze = []; }
  at(x, y, z, r = 0) { this.ox = x; this.oy = y; this.oz = z; this.r = r; return this; }
  mondo(x, y, z) { const r = this.r; let X = x, Z = z; if (r === 1) { X = z; Z = -x; } else if (r === 2) { X = -x; Z = -z; } else if (r === 3) { X = -z; Z = x; } return [X + this.ox, y + this.oy, Z + this.oz]; }
  // opzioni: g luce, r ruvidità, an [tipo,px,py,pz,vel], q [rx,ry,rz], d ritardo fisso
  ini(c, o = {}) {
    this.sg.push(this.i.length, this.te); this.col = lin(c); this.g = o.g || 0; this.ru = o.r ?? .32; const an = o.an; this.q = o.q; this.qc = o.qc;
    if (an) { let t = an[0]; let sg = 1; if ((t === 3 && this.r > 1) || (t === 1 && (this.r === 1 || this.r === 2))) sg = -1; if (this.r % 2 && (t === 1 || t === 3)) t = 4 - t; this.an = t >= 6 && t < 7 ? [t, an[1], an[2], this.r, an[4]] : [t, ...this.mondo(an[1], an[2], an[3]), an[4] * (t < 4 ? sg : 1)]; } else this.an = [0, 0, 0, 0, 0];
    this.dl = o.d ?? this.k++; if (this.slot) this.dl = o.s ?? 0;
    if (o.q) { const e = new T.Euler(...o.q, 'YXZ'); this.M = new T.Matrix4().makeRotationFromEuler(e).elements; } else this.M = null;
    this.b = this.p.length / 3; this.cx = this.cy = this.cz = 0;
  }
  vert(x, y, z, nx, ny, nz) {
    const M = this.M; if (M) { const dx = x - this.cx, dy = y - this.cy, dz = z - this.cz; x = M[0] * dx + M[4] * dy + M[8] * dz + this.cx; y = M[1] * dx + M[5] * dy + M[9] * dz + this.cy; z = M[2] * dx + M[6] * dy + M[10] * dz + this.cz; const a = nx, b = ny, c = nz; nx = M[0] * a + M[4] * b + M[8] * c; ny = M[1] * a + M[5] * b + M[9] * c; nz = M[2] * a + M[6] * b + M[10] * c; }
    const w = this.mondo(x, y, z), r = this.r; let NX = nx, NZ = nz; if (r === 1) { NX = nz; NZ = -nx; } else if (r === 2) { NX = -nx; NZ = -nz; } else if (r === 3) { NX = -nz; NZ = nx; }
    this.p.push(w[0], w[1], w[2]); this.n.push(NX, ny, NZ); this.c.push(this.col.r, this.col.g, this.col.b); this.m.push(this.g, this.ru, this.dl, this.an[0]); this.a.push(this.an[1], this.an[2], this.an[3], this.an[4]);
  }
  // muri: una scatola grande diventa file di mattoni, vuota dentro, così si costruisce davvero e si può guardare dentro
  box(x, y, z, w, h, d, c, o) {
    if (this.muri && w >= 4 && d >= 4 && h >= 2 && !o?.q && !o?.an && !o?.g) { const t = .34, n = Math.max(2, Math.round((h - .16) / .84)), H = (h - .16) / n, ro = o?.r ?? .45; this.muri = 0; this.stanze.push({ x, y, z, w, d, h, o: [this.ox, this.oy, this.oz, this.r] }); this.box(x + .1, y, z + .1, w - .2, .1, d - .2, 0xB98A58, { r: .6 }); for (let i = 0; i < n; i++) { const Y = y + i * H, s = i % 2, q = s ? 0 : t, u = { r: ro }; this.box(x + (s ? t : 0), Y, z + d - t, w - (s ? 2 * t : 0), H, t, c, u); this.box(x + (s ? t : 0), Y, z, w - (s ? 2 * t : 0), H, t, c, u); this.box(x, Y, z + q, t, H, d - 2 * q, c, u); this.box(x + w - t, Y, z + q, t, H, d - 2 * q, c, u); } this.box(x, y + h - .16, z, w, .16, d, c, { r: ro }); this.muri = 1; return this; }
    this.ini(c, o); const M1 = Math.max(w, h, d), m1 = Math.min(w, h, d), liscio = o?.li || M1 < .46 || (m1 < .17 && M1 < 2.4), e = liscio ? 0 : Math.min(.07, w / 4, h / 4, d / 4), hx = w / 2, hy = h / 2, hz = d / 2; this.cx = x + hx; this.cy = y + hy; this.cz = z + hz; if (this.qc) [this.cx, this.cy, this.cz] = this.qc;
    const X = x + hx, Y = y + hy, Z = z + hz;
    for (const [a, b, q, k] of CUBO.v) this.vert(X + a * (k === 0 ? hx : hx - e), Y + b * (k === 1 ? hy : hy - e), Z + q * (k === 2 ? hz : hz - e), k === 0 ? a : 0, k === 1 ? b : 0, k === 2 ? q : 0);
    for (let i = 0, n = liscio ? 36 : CUBO.idx.length; i < n; i++) this.i.push(this.b + CUBO.idx[i]); return this; // i pezzi piccoli non hanno lo smusso: nessuno lo vede, il telefono respira
  }
  cyl(x, y, z, r1, r2, h, c, s = 14, o) {
    this.ini(c, o); this.cx = x; this.cy = y + h / 2; this.cz = z; if (this.qc) [this.cx, this.cy, this.cz] = this.qc; const b = this.b, ny = (r1 - r2) / h, l = Math.hypot(1, ny);
    for (let i = 0; i < s; i++) { const a = i / s * 6.28318, C = Math.cos(a), S = Math.sin(a); this.vert(x + C * r1, y, z + S * r1, C / l, ny / l, S / l); this.vert(x + C * r2, y + h, z + S * r2, C / l, ny / l, S / l); }
    for (let i = 0; i < s; i++) { const a = b + i * 2, n = b + (i + 1) % s * 2; this.i.push(a, a + 1, n + 1, a, n + 1, n); }
    for (const [r, Y, n] of [[r2, y + h, 1], [r1, y, -1]]) { if (r < .01) continue; const q = this.p.length / 3; this.vert(x, Y, z, 0, n, 0); for (let i = 0; i < s; i++) { const a = i / s * 6.28318; this.vert(x + Math.cos(a) * r, Y, z + Math.sin(a) * r, 0, n, 0); } for (let i = 0; i < s; i++) { const A = q + 1 + i, N = q + 1 + (i + 1) % s; n > 0 ? this.i.push(q, N, A) : this.i.push(q, A, N); } }
    return this;
  }
  sfe(x, y, z, r, c, o, sx = 1, sy = 1, sz = 1, S = 12, R = 8) {
    if (o && r > .19 && pianta(this, x, y, z, r, c, o, sx, sy, sz, S, R)) return this;
    this.ini(c, o); this.cx = x; this.cy = y; this.cz = z; const b = this.b;
    for (let j = 0; j <= R; j++) { const t = j / R * Math.PI, st = Math.sin(t), ct = Math.cos(t); for (let i = 0; i <= S; i++) { const a = i / S * 6.28318, nx = Math.cos(a) * st, nz = Math.sin(a) * st; this.vert(x + nx * r * sx, y + ct * r * sy, z + nz * r * sz, nx, ct, nz); } }
    for (let j = 0; j < R; j++) for (let i = 0; i < S; i++) { const a = b + j * (S + 1) + i, d = a + S + 1; this.i.push(a, a + 1, d, a + 1, d + 1, d); } return this;
  }
  bott(x, y, z, c, o) { const k = this.k; this.cyl(x, y, z, .3, .3, .2, c, 9, o); if (!(o && o.d != null)) this.k = k; return this; }
  botts(x, y, z, w, d, c, o) { const t = { ...(o || {}), d: this.k }; for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) this.bott(x + i + .5, y, z + j + .5, c, t); return this; }
  // prisma: colmo lungo x
  colmo(x, y, z, w, h, d, c, o) {
    this.ini(c, o); const b = this.b, l = Math.hypot(h, d / 2), ny = d / 2 / l, nz = h / l, m = z + d / 2, V = (a, e, f, n) => this.vert(a, e, f, ...n), q = k => this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
    let n = [0, ny, nz]; V(x, y, z + d, n); V(x + w, y, z + d, n); V(x + w, y + h, m, n); V(x, y + h, m, n); q(b); n = [0, ny, -nz]; V(x + w, y, z, n); V(x, y, z, n); V(x, y + h, m, n); V(x + w, y + h, m, n); q(b + 4);
    n = [-1, 0, 0]; V(x, y, z, n); V(x, y, z + d, n); V(x, y + h, m, n); this.i.push(b + 8, b + 9, b + 10); n = [1, 0, 0]; V(x + w, y, z + d, n); V(x + w, y, z, n); V(x + w, y + h, m, n); this.i.push(b + 11, b + 12, b + 13); return this;
  }
  testo(s, x, y, z, k, c, o) { const te = this.te; this.te = 1; let X = x; for (const l of s) { const g = gli(l), w = g.length / 5; if (ACC[l]) this.box(X + k * (w / 2 - .53), y + k * .3, z, k * 1.06, k * .4, .16, c, o?.q ? o : { ...o, q: [0, 0, -.42 * ACC[l][1]] }); for (let i = 0; i < g.length; i++) if (g[i] === '1') this.box(X + (i % w) * k, y - (Math.floor(i / w) + 1) * k, z, k * .94, k * .94, .16, c, o); X += (w + 1) * k; } this.te = te; return X - x - k; }
  static largo(s, k) { let w = 0; for (const l of s) w += (gli(l).length / 5 + 1) * k; return w - k; }
  pezzo(z, x, y, zz, c, s = 1, ry = 0) { this.ini(c, { r: .34 }); const b = this.b, C = Math.cos(ry) * s, S = Math.sin(ry) * s, p = z.p, n = z.n; for (let i = 0; i < p.length; i += 3) this.vert(x + C * p[i] + S * p[i + 2], y + p[i + 1] * s, zz - S * p[i] + C * p[i + 2], (C * n[i] + S * n[i + 2]) / s, n[i + 1], (-S * n[i] + C * n[i + 2]) / s); for (const i of z.i) this.i.push(b + i); if (z.fx) ricolora(this, z, b); return this; }
  // dati compatti per unire molte costruzioni in una sola malla
  dati() { const f = a => new Float32Array(a), [ix, nf] = ordina(this); return { nf, p: f(this.p), n: f(this.n), c: f(this.c), m: f(this.m), a: f(this.a), i: ix, fumo: this.fumo, luci: this.luci, porta: this.porta, k: this.k, stanze: this.stanze }; }
  geo(durata = 0) {
    const g = new T.BufferGeometry(), f = (a, n) => new T.BufferAttribute(new Float32Array(a), n);
    if (durata && this.k > 1) { const q = durata / this.k; for (let i = 2; i < this.m.length; i += 4) this.m[i] *= q; }
    g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('color', f(this.c, 3)); g.setAttribute('aM', f(this.m, 4)); g.setAttribute('aP', f(this.a, 4)); g.setIndex(this.p.length / 3 > 65535 ? new T.Uint32BufferAttribute(this.i, 1) : new T.Uint16BufferAttribute(this.i, 1)); return g;
  }
}

export function unisci(L, durata = 0) {
  let v = 0, t = 0; for (const o of L) { v += o.d.p.length / 3; t += o.d.i.length; } const p = new Float32Array(v * 3), n = new Float32Array(v * 3), c = new Float32Array(v * 3), m = new Float32Array(v * 4), a = new Float32Array(v * 4), ix = new Uint32Array(t), fi = []; let b = 0, q = 0, tf = 0;
  for (const { d, x, y, z } of L) { const N = d.p.length / 3, P = d.p, A = d.a, M = d.m; for (let i = 0, j = b * 3; i < N * 3; i += 3, j += 3) { p[j] = P[i] + x; p[j + 1] = P[i + 1] + y; p[j + 2] = P[i + 2] + z; } n.set(d.n, b * 3); c.set(d.c, b * 3); m.set(M, b * 4); if (durata && d.k > 1) for (let i = b * 4 + 2; i < (b + N) * 4; i += 4) m[i] *= durata / d.k; a.set(A, b * 4); for (let i = 0; i < N; i++) { const k = M[i * 4 + 3], j = (b + i) * 4; if (k > .5 && !(k > 5.5 && k < 7.01)) { a[j] += x; a[j + 1] += y; a[j + 2] += z; } else if (k < .5 && M[i * 4] > 0) a[j + 3] = M[i * 4] > 1 ? .01 + .98 * onda(x, z) : .01 + .98 * caso(M[i * 4 + 2] * 3.7 + x * .37, z * .73 + y); } const nf = d.nf || 0, k = d.i.length - nf; for (let i = 0; i < k; i++) ix[q++] = d.i[i] + b; if (nf) { fi.push(d, b); tf += nf; } b += N; } for (let j = 0; j < fi.length; j += 2) { const d = fi[j], b = fi[j + 1]; for (let i = d.i.length - d.nf; i < d.i.length; i++) ix[q++] = d.i[i] + b; }
  const g = new T.BufferGeometry(), f = (k, u, w) => g.setAttribute(k, new T.BufferAttribute(u, w)); f('position', p, 3); f('normal', n, 3); f('color', c, 3); f('aM', m, 4); f('aP', a, 4); g.setIndex(new T.BufferAttribute(ix, 1)); g.nf = tf; return g;
}
const SEMPRE = { value: 1e6 };
// ---- materiale unico per tutto ciò che è costruito ----
const TESTA = `attribute vec4 aM;attribute vec4 aP;uniform float uT;uniform float uB;varying vec4 vM;varying vec4 vH;
${ARIA}
vec3 gira(vec3 p,float k,float a){float c=cos(a),s=sin(a);if(k<1.5)return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);if(k<2.5)return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);return vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}
float q01(float a,float b,float x){return smoothstep(a,b,x);}
float quotaT(float s){return 1.5+8.5*q01(26.5,40.,s)-6.9*q01(43.,51.5,s)-1.6*q01(60.,66.5,s)+(s>51.5&&s<60.5?2.2*pow(sin(3.14159*(s-51.5)/9.),2.):0.);}
vec3 giroT(vec3 q,float r){return r<.5?q:r<1.5?vec3(-q.z,q.y,q.x):r<2.5?vec3(-q.x,q.y,-q.z):vec3(q.z,q.y,-q.x);}
vec3 treno(vec3 p,vec3 n,float no){float r=floor((aM.w-10.)*10.+.5),L=26.023,M=14.4513,T=67.126;vec3 q=giroT(p-aP.xyz,r),m=giroT(n,r);float i=floor((q.x+5.65)/1.5),xi=-4.9+1.5*i,w=uT*aP.w,s=mod(19.923-xi+w+5.*sin(6.28318*w/T),T),y=quotaT(s),a=atan((quotaT(s+.1)-quotaT(s-.1))/.2);vec2 c,t;
if(s<L){t=vec2(-1.,0.);if(s<2.5)c=vec2(6.1-s,4.6-.78*q01(0.,2.5,s));else if(s<16.323){float f=(s-2.5)/2.2;c=vec2(3.6-2.2*sin(f),3.82+.78*f/3.14159);y+=2.2*(1.-cos(f));a=f;}else c=vec2(19.923-s,4.6+.78*(1.-q01(0.,2.5,s-16.323)));}
else if(s<L+M){float f=(s-L)/4.6;c=vec2(-6.1-4.6*sin(f),4.6*cos(f));t=vec2(-cos(f),-sin(f));}else if(s<L+M+12.2){c=vec2(s-L-M-6.1,-4.6);t=vec2(1.,0.);}else{float f=(s-L-M-12.2)/4.6;c=vec2(6.1+4.6*sin(f),-4.6*cos(f));t=vec2(cos(f),sin(f));}
vec3 A=vec3(t.x*cos(a),sin(a),t.y*cos(a)),H=vec3(-t.x*sin(a),cos(a),-t.y*sin(a)),N=cross(H,A);float k=mod(4.-r,4.);if(no>.5)return giroT(-A*m.x+H*m.y+N*m.z,k);return giroT(vec3(c.x,y,c.y)-A*(q.x-xi)+H*(q.y-1.5)+N*(q.z-4.6),k)+aP.xyz;}
vec3 anima(vec3 p){float k=aM.w;if(k>9.5&&k<10.5)p=treno(p,vec3(0.),0.);else if(k>.5&&k<3.5)p=gira(p-aP.xyz,k,uT*aP.w)+aP.xyz;else if(k>3.5&&k<4.5){float h=max(0.,p.y-aP.y);float q=1.+2.6*raffica(aP.xz);p.x+=(sin(uT*1.3+aP.x*.7+aP.z)*q+q-1.)*h*aP.w;p.z+=cos(uT*1.1+aP.z*.6)*h*aP.w*.6*q;}else if(k>4.5&&k<5.5)p.y+=sin(uT*2.+aP.x)*aP.w;else if(k>5.5&&k<7.){float a0=aP.y,a=a0+uT*aP.w;vec2 d=aP.x*(vec2(cos(a),sin(a))-vec2(cos(a0),sin(a0)));if(aP.z<.5)p.x+=d.x;else if(aP.z<1.5)p.z-=d.x;else if(aP.z<2.5)p.x-=d.x;else p.z+=d.x;p.y+=d.y;}else if(k>7.5&&k<8.5){float h=p.x-aP.x;p.z+=sin(h*2.2-uT*5.)*.16*min(1.,abs(h));}
float f=clamp((uB-aM.z)/.42,0.,1.);p.y+=(1.-f*f)*13.;if(uB<aM.z)p=vec3(0.,-999.,0.);return p;}`;
// quanta luce fa ogni finestra: si accende quando vuole lei, si spegne quando va a dormire; qualcuna resta accesa, in qualcuna c'è la tele
const LUCE = `uniform float uN,uO,uC;uniform sampler2D uCa;uniform vec2 uSp[8];
vec2 luce(){float h=aP.w,g=aM.x;if(g<=0.||aM.w>.5||h<.005)return vec2(uN,.3);vec2 wp=(modelMatrix*vec4(position,1.)).xz;if(g>1.){float s=1.;for(int i=0;i<8;i++){vec2 q=wp-uSp[i];if(dot(q,q)<.5)s=0.;}return vec2(smoothstep(0.,.035,uN-.1-h*.42)*mix(.55,1.,uN)*s,0.);}
vec4 ca=texelFetch(uCa,ivec2(floor((wp-normal.xz*.6)/6.))&127,0);
float a=fract(h*7.31),b=fract(h*13.7),c=fract(h*29.3),t=uO>12.?uO-24.:uO,l=smoothstep(0.,.02,uN-.07-h*.8)*mix(.62,1.,uN)*(.72+.36*c);
if(ca.r>0.){float q=.04+.93*a,k=smoothstep(-.012,.012,(ca.r*255.-1.)/254.-q);l*=g>.995?max(k,ca.g):k;}else if(a>.27){float s=-1.9+b*3.4,w=4.9+b*1.5;l*=1.-(smoothstep(s,s+.05,t)-smoothstep(w,w+.05,t))*(g>.995?.68:.95);}
if(c<.13&&g<.995){l*=.74+.13*sin(uT*1.9+h*90.)*sin(uT*.83+h*37.)+.07*sin(uT*3.7+h*51.);c=2.;}return vec2(l,c);}`;
function innesta(m, uB, prof, uC = SEMPRE) {
  m.onBeforeCompile = s => {
    aria(s); s.uniforms.uN = U.n; s.uniforms.uB = uB; s.uniforms.uC = uC; s.uniforms.uO = U.ora; s.uniforms.uCa = FINE_CASE; s.uniforms.uSp = SPENTI; s.uniforms.uBa = U.ba;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + TESTA + (prof ? '' : LUCE)).replace('#include <begin_vertex>', 'vec3 transformed=anima(position);vH=vec4(position,normal.y);vM=vec4(aM.xy,' + (prof ? '0.,0.);' : 'luce());if(aM.x==0.){vec2 pq=(modelMatrix*vec4(position,1.)).xz;vColor.rgb*=(1.-uNu*nube(pq))*(.955+.09*fract(sin(aM.z*12.9898+aM.y*4.)*437.58));}') + (prof ? '' : LAMPA + FOGLIA)).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nif(aM.w>.5&&aM.w<3.5)objectNormal=gira(objectNormal,aM.w,uT*aP.w);if(aM.w>9.5&&aM.w<10.5)objectNormal=treno(position,objectNormal,1.);');
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec4 vH;uniform float uC;\nvoid main() {if(vH.y>uC)discard;');
    if (!prof) { vedi(s, uB !== SEMPRE); s.fragmentShader = s.fragmentShader.replace('#include <fog_pars_fragment>', '#include <fog_pars_fragment>\n' + VETRO); } if (!prof) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vM;uniform float uBa;float pz(vec2 p){return sin(p.x*.9+1.6*sin(p.y*.47))+sin(p.y*1.1+1.4*sin(p.x*.61+1.));}').replace('#include <roughnessmap_fragment>', `float roughnessFactor=vM.y;
if(uBa>.01&&vH.w>.9&&vM.x==0.){float po=step(vH.y,4.6)*smoothstep(1.02,1.12,pz(vH.xz*1.15)*.68+uBa*.36)*smoothstep(.15,.5,uBa);roughnessFactor=mix(mix(roughnessFactor,.24,uBa*.7),.03,po);diffuseColor.rgb*=1.-.2*uBa-.5*po*(1.-po);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.27,.38,.49),po*.55);}`).replace('#include <emissivemap_fragment>', `float gg=vM.x,lv=1.;if(vM.y<.105&&abs(vH.w)<.5&&gg>=0.&&gg<=1.)lv=vetro(diffuseColor.rgb,totalEmissiveRadiance,normal,vViewPosition,1.-.9*vM.z*step(.01,gg),1.2);if(gg>0.&&gg<=1.)diffuseColor.rgb*=1.-min(1.,gg*vM.z*1.3)*.85;if(gg>0.&&gg<=1.)totalEmissiveRadiance+=(vM.w>1.5?vec3(.56,.58,.72):mix(vec3(1.,.4,.085),vec3(1.,.49,.15),vM.w))*gg*vM.z*1.45*lv;else if(gg>1.)totalEmissiveRadiance+=mix(vColor*vColor,vec3(1.,.5,.12),step(.55,min(vColor.r,min(vColor.g,vColor.b*1.3))))*(gg-1.)*vM.z*1.25;else if(gg<0.)totalEmissiveRadiance-=vColor*gg;`);
  }; m.customProgramCacheKey = () => prof ? 'prof' : 'stat'; return m;
}
let M0, D0;
// sceglie una parte dei pezzi (da..a) e cambia i colori scelti da chi costruisce
export const chiaveCol = (r, g, b) => (Math.round(r * 200) << 16 | Math.round(g * 200) << 8 | Math.round(b * 200)).toString(36);
export function parte(d, da, a, tin) {
  let i = d.i; if (da > 0 || a < 1e5) { const L = []; for (let k = 0; k < i.length; k += 3) { const q = d.m[i[k] * 4 + 2]; if (q >= da && q < a) L.push(i[k], i[k + 1], i[k + 2]); } i = new Uint32Array(L); } let c = d.c; if (tin && Object.keys(tin).length) { c = c.slice(); const M = Object.fromEntries(Object.entries(tin).map(([k, h]) => [k, lin(h)])); for (let k = 0; k < c.length; k += 3) { const q = M[chiaveCol(d.c[k], d.c[k + 1], d.c[k + 2])]; if (q) { c[k] = q.r; c[k + 1] = q.g; c[k + 2] = q.b; } } } return { ...d, i, c, nf: i === d.i ? d.nf : 0 };
}
export function malla(geo, uB, uC) {
  let m, d; if (uB) { m = innesta(new T.MeshStandardMaterial({ vertexColors: true }), uB, 0, uC); d = innesta(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }), uB, 1, uC); }
  else { M0 ||= innesta(new T.MeshStandardMaterial({ vertexColors: true }), SEMPRE); D0 ||= innesta(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }), SEMPRE, 1); m = M0; d = D0; }
  const q = new T.Mesh(geo, m); q.customDepthMaterial = d; q.castShadow = q.receiveShadow = true; q.userData.uB = uB; if (geo.nf) { q.onBeforeRender = daLontano; q.onBeforeShadow = ombraLeggera; } return q;
}
export function posa(q) { q.material.dispose(); q.customDepthMaterial.dispose(); const t = malla(q.geometry); q.material = t.material; q.customDepthMaterial = t.customDepthMaterial; q.userData.uB = null; }

// ---- attori: molte copie animate con un solo disegno ----
const TA = `uniform float uT;${ARIA}attribute vec4 aM;attribute vec4 aP;attribute vec4 iA;attribute vec3 i1;attribute vec3 i2;attribute vec3 i3;attribute vec3 i4;varying vec2 vM;
vec3 gx(vec3 p,vec3 c,float a){vec3 q=p-c;float k=cos(a),s=sin(a);return vec3(q.x,k*q.y-s*q.z,s*q.y+k*q.z)+c;}
vec3 gz(vec3 p,vec3 c,float a){vec3 q=p-c;float k=cos(a),s=sin(a);return vec3(k*q.x-s*q.y,s*q.x+k*q.y,q.z)+c;}
// alberi e fiori (aM.w 9): ondeggiano piano, e quando passa la raffica si piegano uno dopo l'altro
vec3 chioma(vec3 p){vec3 o=instanceMatrix[3].xyz;float r=raffica(o.xz),h=max(0.,p.y-.35),f=dot(o.xz,vec2(.71,.37));h*=min(1.,h*.45);vec3 d=vec3(.84,0.,.54)*(r*.055+(.007+.016*r)*sin(uT*1.5+f))*h+vec3(-.54,0.,.84)*.006*sin(uT*1.1+f*1.7)*h;p+=(d*mat3(instanceMatrix))/dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz);return p+vec3(.01,0.,-.007)*sin(uT*3.4+position.y*1.3+f)*h*(.2+1.6*r);}
vec3 arto(vec3 p){float k=aM.w,f=iA.x,m=iA.y,o=floor(iA.z+.5);if(k<10.5)return p;if(k>19.5)return mod(floor(iA.w/exp2(floor(k-20.+.5))),2.)>.5?p:vec3(0.,-999.,0.);if(k>14.5&&k<15.5)return gx(p,aP.xyz,f*2.2);
bool gamba=k<12.5,sin1=k<11.5||(k>12.5&&k<13.5);if(gamba){if(o==1.)return gx(p,aP.xyz,-1.45);return gx(p,aP.xyz,sin(f+(sin1?0.:3.1416))*m*(o==5.?1.5:1.));}
float a=sin(f+(sin1?3.1416:0.))*m*(o==5.?1.5:.8);vec3 q=p;if(o==2.&&!sin1)return gz(q,aP.xyz,2.5+sin(f*3.)*.35);if(o==3.)return gz(gx(q,aP.xyz,sin(f*2.+(sin1?0.:1.6))*.5),aP.xyz,(sin1?-1.:1.)*(1.9+sin(f*2.)*.6));if(o==4.)return gx(q,aP.xyz,-.7-sin(f*2.3+(sin1?0.:2.))*.45);if(o==6.&&!sin1)return gx(q,aP.xyz,-1.25);if(o==7.)return gx(q,aP.xyz,-1.5+sin(f*2.)*.12);if(o==1.)return gx(q,aP.xyz,-.35);if(o==8.)return gz(q,aP.xyz,(sin1?-1.:1.)*(2.5+sin(f*3.)*.3));return gx(q,aP.xyz,a);}`;
function innestaA(m, prof) {
  m.onBeforeCompile = s => {
    aria(s); s.uniforms.uN = U.n; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + TA).replace('#include <begin_vertex>', 'vec3 transformed=arto(position);vM=aM.xy;if(aM.w>8.5&&aM.w<9.5)transformed=chioma(transformed);' + (prof ? '' : 'if(instanceMatrix[3].y<22.&&aM.x==0.)vColor.rgb*=1.-uNu*nube(instanceMatrix[3].xz);'));
    if (!prof) { vedi(s); s.fragmentShader = s.fragmentShader.replace('#include <fog_pars_fragment>', '#include <fog_pars_fragment>\n' + VETRO); s.vertexShader = s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nif(aM.z>3.5)vColor=i4;else if(aM.z>2.5)vColor=i3;else if(aM.z>1.5)vColor=i2;else if(aM.z>.5)vColor=i1;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vM;uniform float uN;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vM.y;').replace('#include <emissivemap_fragment>', 'if(vM.y<.06&&vM.x<=1.)vetro(diffuseColor.rgb,totalEmissiveRadiance,normal,vViewPosition,1.-.9*uN,.7);if(vM.x>1.)totalEmissiveRadiance+=vColor*(vM.x-1.)*uN*1.6;else if(vM.x>0.)totalEmissiveRadiance+=vec3(1.,.45,.12)*vM.x*uN*.9;'); }
  }; m.customProgramCacheKey = () => prof ? 'aprof' : 'att'; return m;
}
let MA, DA; const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _v = new T.Vector3(), _s = new T.Vector3();
export class Attori {
  constructor(sc, geo, max) {
    MA ||= innestaA(new T.MeshStandardMaterial({ vertexColors: true })); DA ||= innestaA(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }), 1);
    const q = this.q = new T.InstancedMesh(geo, MA, max); q.customDepthMaterial = DA; q.castShadow = q.receiveShadow = true; q.frustumCulled = false; q.count = 0; this.max = max;
    for (const [k, n] of [['iA', 4], ['i1', 3], ['i2', 3], ['i3', 3], ['i4', 3]]) { const a = new T.InstancedBufferAttribute(new Float32Array(max * n), n); if (k === 'iA') a.setUsage(T.DynamicDrawUsage); geo.setAttribute(k, a); this[k] = a; } sc.add(q);
  }
  nuovo(...c) { const i = this.q.count++; c.forEach((h, k) => { const l = lin(h); this['i' + (k + 1)].setXYZ(i, l.r, l.g, l.b); this['i' + (k + 1)].needsUpdate = true; }); return i; }
  metti(i, x, y, z, ry, s = 1, fase = 0, amp = 0, rx = 0, rz = 0, posa = 0, cose = 0) { _e.set(rx, ry, rz, 'YXZ'); _q.setFromEuler(_e); _m.compose(_v.set(x, y, z), _q, _s.setScalar(s)); this.q.setMatrixAt(i, _m); this.iA.setXYZW(i, fase, amp, posa, cose); }
  colora(i, ...c) { c.forEach((h, k) => { const l = lin(h), a = this['i' + (k + 1)]; a.setXYZ(i, l.r, l.g, l.b); a.needsUpdate = true; }); }
  fine() { this.q.instanceMatrix.needsUpdate = true; this.iA.needsUpdate = true; }
}

// gruppo che cresce da solo: per alberi, fiori, pezzi e animali messi dal giocatore
export class Folla {
  constructor(sc, geo) { this.sc = sc; this.geo = geo; this.cap = 0; this.n = 0; }
  prepara(n) { if (n > this.cap) { this.cap = Math.max(24, Math.ceil(n * 1.6)); if (this.A) { this.sc.remove(this.A.q); this.A.q.dispose(); } this.A = new Attori(this.sc, this.geo.clone(), this.cap); } this.n = n; if (this.A) this.A.q.count = n; }
}
// ---- pezzi veri dalla raccolta LDraw ----
export function leggiPezzi(J) {
  const d = (s, K) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new K(u.buffer); }, R = {};
  for (const k in J) { const o = J[k], P = d(o.p, Int16Array), N = d(o.n, Int8Array), n = P.length / 3, p = new Float32Array(n * 3), nn = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) { p[i] = P[i] / 32000 * o.s; nn[i] = N[i] / 127; } for (let i = 0; i < n; i++) if (Math.hypot(nn[i * 3], nn[i * 3 + 1], nn[i * 3 + 2]) < .2) nn[i * 3 + 1] = 1; R[k] = { p, n: nn, i: d(o.i, Uint16Array), s: o.s, d: o.d }; } return dipingi(R, lin);
}
export function geoPezzo(z, scala = 1, slot = 1) {
  const g = new T.BufferGeometry(), n = z.p.length / 3, m = new Float32Array(n * 4), c = new Float32Array(n * 3).fill(1); for (let i = 0; i < n; i++) { m[i * 4 + 1] = .34; m[i * 4 + 2] = z.fx?.[i] ? 0 : slot; if (z.fx?.[i]) c.set(z.cx.subarray(i * 3, i * 3 + 3), i * 3); }
  g.setAttribute('position', new T.BufferAttribute(z.p.map(v => v * scala), 3)); g.setAttribute('normal', new T.BufferAttribute(z.n.slice(), 3)); g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setAttribute('aM', new T.BufferAttribute(m, 4)); g.setAttribute('aP', new T.BufferAttribute(new Float32Array(n * 4), 4)); g.setIndex(new T.BufferAttribute(z.i.slice(), 1)); return g;
}

// ---- percorso continuo ----
export class Via {
  constructor(pt, chiuso = true, giri = 3) { let P = pt.map(a => a.slice()); for (let k = 0; k < giri; k++) { const Q = []; for (let i = 0; i < P.length - (chiuso ? 0 : 1); i++) { const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, f = Math.min(.25, 1.1 / (L * (k + 1))); Q.push(a.map((v, j) => v + (b[j] - v) * f), a.map((v, j) => v + (b[j] - v) * (1 - f))); } if (!chiuso) { Q.unshift(P[0]); Q.push(P[P.length - 1]); } P = Q; } if (chiuso) P.push(P[0]); this.P = P; this.L = [0]; for (let i = 1; i < P.length; i++) this.L.push(this.L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2])); this.lung = this.L[P.length - 1]; this.ch = chiuso; }
  pos(s, o = {}) { const L = this.L; s = this.ch ? ((s % this.lung) + this.lung) % this.lung : Math.max(0, Math.min(this.lung - 1e-4, s)); let a = 0, b = L.length - 1; while (b - a > 1) { const m = (a + b) >> 1; L[m] <= s ? a = m : b = m; } const A = this.P[a], C = this.P[a + 1], f = (s - L[a]) / (L[a + 1] - L[a] || 1); o.x = A[0] + (C[0] - A[0]) * f; o.y = A[1] + (C[1] - A[1]) * f; o.z = A[2] + (C[2] - A[2]) * f; o.ry = Math.atan2(C[0] - A[0], C[2] - A[2]); o.rx = -Math.atan2(C[1] - A[1], Math.hypot(C[0] - A[0], C[2] - A[2])); return o; }
  vicino(x, z) { let m = 1e9, r = 0; for (let s = 0; s < this.lung; s += .5) { const p = this.pos(s), d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < m) { m = d; r = s; } } return r; }
}

// ---- immagine finale: vedi finale.js ----
export { Finale } from './finale.js';

export const matPezzo = (c, o) => tinta(new T.MeshStandardMaterial(o), lin(c));
