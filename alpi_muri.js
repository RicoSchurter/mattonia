// Muretti a secco: dove un piano, una strada o una casa finiscono contro il pendio. Nascono e spariscono da soli, guardando com'è la terra.
import * as T from 'three';
import { B, caso, lin } from './motore.js';
import { PEZ, CASA, H, acquaA, k2 } from './mondo.js';
import { DEF } from './dati.js'; import { curvo } from './curve.js'; import { scavo } from './curve_disegno.js';
const { floor, max, min, abs } = Math, COL = [0xB5AEA2, 0xA29B8F, 0x8D867B, 0xBDB5A4, 0x979084, 0xAFA797].map(c => lin(c)), DI = [[1, 0], [-1, 0], [0, 1], [0, -1]];
let GEO, MAT; const pronti = () => { if (GEO) return; GEO = new T.BoxGeometry(1, 1, 1); const P = GEO.attributes.position; for (let i = 0; i < P.count; i++) if (P.getY(i) > 0) { P.setX(i, P.getX(i) * .9); P.setZ(i, P.getZ(i) * .84); } GEO.computeVertexNormals(); MAT = new T.MeshStandardMaterial({ roughness: .9 }); };
// sassi di un rettangolo di terra. h(x,z) = livello, m(x,z) = gruppo (0 niente, -1 mai)
export function sassi(x0, z0, x1, z1, h, m) {
  const L = [], sa = (x, y, z, w, a, d, or, k) => L.push([x, y, z, or ? d : w, a, or ? w : d, k]); for (let x = x0; x < x1; x++) for (let z = z0; z < z1; z++) { const a = m(x, z); if (a <= 0) continue; const ha = h(x, z); for (const [dx, dz] of DI) { const X = x + dx, Z = z + dz, hb = h(X, Z), sa2 = abs(ha - hb); if (sa2 < 2 || sa2 > 7 || max(ha, hb) < 5 || hb < 1) continue; const b = m(X, Z); if (b < 0 || b > 0 && ha < hb || a === 1 && b === 1 && sa2 < 3 || a === 1.5 && (b || ha > hb) || b === 1.5) continue;
    // faccia: dal livello basso a quello alto, guarda verso il basso
    const su = ha > hb, lo = min(ha, hb), f = su ? 1 : -1, or = !!dx, px = dx ? (dx > 0 ? x + 1 : x) : x + .5, pz = dz ? (dz > 0 ? z + 1 : z) : z + .5, nx = dx * f, nz = dz * f, u = or ? z : x, n = sa2 * 2;
    for (let r = 0; r < n; r++) { const q = caso(u * 3 + r, (or ? x : z) * 5 + r * 7), w = .8 + q * .24, s = r % 2 ? .25 : -.2, t = .2 + .12 * caso(r + u, px * 3 + pz), y = lo * B + (r + .5) * B / 2; sa(px + nx * t * .34 + (or ? 0 : s), y, pz + nz * t * .34 + (or ? s : 0), w, B / 2 * .97, t + .12, or, floor(q * 5.99)); }
    sa(px + nx * .04, (lo + sa2) * B + .11, pz + nz * .04, 1.02, .26 + .07 * caso(u, 3), .62, or, floor(caso(u, px + pz) * 5.99)); } } return L;
}
export function maglia(L) { pronti(); const q = new T.InstancedMesh(GEO, MAT, L.length), M = new T.Matrix4(); L.forEach((s, i) => { M.makeScale(s[3], s[4], s[5]); M.setPosition(s[0], s[1], s[2]); q.setMatrixAt(i, M); q.setColorAt(i, COL[s[6]]); }); q.castShadow = q.receiveShadow = true; q.computeBoundingSphere(); return q; }
export class Muri {
  constructor(C, sc) { this.C = C; this.sc = sc; this.m = new Map(); this.sp = new Set(); this.seg = new Map(); }
  get st() { const S = this.C.st; return (S.alp ||= {}).m ||= {}; }
  // i piani fatti con gli strumenti: una riga di 24 bit per ogni fila del pezzo
  segna(L, si) { const P = new Map(); for (const [x, z] of L) { const a = floor(x / PEZ), b = floor(z / PEZ), k = a + ',' + b, r = P.get(k) || P.set(k, (this.st[k] || new Array(PEZ).fill(0)).slice()).get(k), i = x - a * PEZ, j = z - b * PEZ; r[i] = si ? r[i] | 1 << j : r[i] & ~(1 << j); this.sp.add(k); } const pr = []; for (const [k, r] of P) { pr.push([k, this.st[k]]); if (r.some(v => v)) this.st[k] = r; else delete this.st[k]; } return () => { for (const [k, r] of pr) { if (r) this.st[k] = r; else delete this.st[k]; this.sp.add(k); } }; }
  tutto() { const { C } = this; for (const k in this.st) this.sp.add(k); for (const s of C.str.values()) if (s.h > 3) this.cas(s.a, s.b); for (const o of C.ogg) if (DEF[o.t].tipo === 'ed') this.ogg(o); }
  cas(a, b) { const x = a * CASA, z = b * CASA; for (const i of [-1, CASA]) for (const j of [-1, CASA]) this.sp.add(floor((x + i) / PEZ) + ',' + floor((z + j) / PEZ)); }
  ogg(o) { const [w, p] = this.C.dims(DEF[o.t], o.r); for (let x = o.x - 1; x <= o.x + w; x += min(PEZ, w + 1)) for (let z = o.z - 1; z <= o.z + p; z += min(PEZ, p + 1)) this.sp.add(floor(x / PEZ) + ',' + floor(z / PEZ)); }
  rifai(k) {
    const v = this.m.get(k); if (v) { this.sc.remove(v); v.dispose(); this.m.delete(k); } const { C } = this, [a, b] = k.split(',').map(Number), X = a * PEZ, Z = b * PEZ, N = PEZ / CASA, st = new Map(), str = (i, j) => { const q = i * 1e4 + j; let s = st.get(q); if (s === undefined) { const L = C.pila(i, j); st.set(q, s = !L.length ? 0 : L.some(s => s.ponte || s.tu || L.length > 1) ? -1 : 1); } return s; };
    const m = (x, z) => { const c = curvo(C, x + .5, z + .5); if (c) return c.ponte || c.tu ? -1 : 1.5; const s = str(floor(x / CASA), floor(z / CASA)); if (s) return s; if (acquaA(x, z) !== undefined) return -1; const o = C.chi.get(k2(x, z)); if (o) { const d = DEF[o.t]; if (o.mo || d?.cava || d?.mare) return -1; if (d?.tipo === 'ed') return 2; } const r = this.st[floor(x / PEZ) + ',' + floor(z / PEZ)]; return r && r[((x % PEZ) + PEZ) % PEZ] >> (((z % PEZ) + PEZ) % PEZ) & 1 ? 3 : 0; }; void N;
    const L = sassi(X, Z, X + PEZ, Z + PEZ, (x, z) => scavo(C, x, z, H(x, z)), m); if (!L.length) return; const q = maglia(L); this.sc.add(q); this.m.set(k, q);
  }
  passo(cx, cz) { let n = 0; for (const k of this.sp) { this.sp.delete(k); this.rifai(k); if (++n > 5) break; } void cx; void cz; }
}
