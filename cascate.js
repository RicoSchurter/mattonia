// Cascate: i salti tra un livello d'acqua e l'altro (velo curvo, schiuma, nebbiolina, arcobaleno) e lo strumento che le crea sul fianco di un monte
import * as T from 'three';
import { B, U, lin, caso, Forma, malla } from './motore.js';
const ND = 'float ha(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+vec2(1,1)),f.x),f.y);}';
let MV, MN, MA;
function materiali() {
  if (MV) return; MV = new T.MeshStandardMaterial({ roughness: .16, transparent: true, side: T.DoubleSide, depthWrite: false });
  // aK: 0 velo che cade, 1 schiuma ai piedi. uv = (lungo il bordo, quanto è già caduta o quanto è lontana)
  MV.onBeforeCompile = s => { s.uniforms.uT = U.t; s.uniforms.uN = U.n; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aK;varying vec2 vK,vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=aK;vQ=uv;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vK,vQ;uniform float uT,uN;' + ND).replace('#include <color_fragment>', `float al;vec3 co;if(vK.x<.5){float d=vQ.y,ac=sqrt(max(d,0.)+.15);float a=no(vec2(vQ.x*3.1,ac*3.4-uT*3.1))*.55+no(vec2(vQ.x*8.3,ac*6.-uT*5.2))*.45;float w=smoothstep(.34,.66,a);w=max(w,smoothstep(.5,.0,d)*.55);w=max(w,smoothstep(1.5,0.,vK.y-d)*.9);co=mix(vec3(.16,.66,.86),vec3(.97,1.,1.),w);al=.86+.14*w;}
else{float r=vQ.y,a=no(vec2(vQ.x*2.6,r*3.-uT*1.3))*.6+no(vec2(vQ.x*6.,r*6.-uT*2.2))*.4;al=smoothstep(.34+r*.42,.62+r*.3,a+.16)*smoothstep(1.,.55,r);al=max(al,smoothstep(.3,.0,r)*.92);co=vec3(.96,.99,1.);}diffuseColor=vec4(co,al);`).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=co*co*mix(vec3(.34),vec3(.07,.1,.17),uN);'); };
  MN = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: U.t, uN: U.n }, vertexShader: 'attribute vec4 aC;attribute vec2 aR;uniform float uT;varying vec3 v;void main(){float l=fract(uT*(.16+aC.w*.1)+aC.w*7.3),s=aR.x*(.55+l*1.3);vec3 c=aC.xyz;c.y+=l*aR.x*1.5;c.x+=sin(uT*.5+aC.w*40.)*.35*l;vec4 p=viewMatrix*vec4(c,1.);p.xy+=position.xy*s;gl_Position=projectionMatrix*p;v=vec3(position.xy,sin(l*3.14159)*aR.y);}', fragmentShader: 'varying vec3 v;uniform float uN;void main(){float d=length(v.xy);gl_FragColor=vec4(mix(vec3(.97,.99,1.),vec3(.3,.38,.55),uN),pow(max(0.,1.-d),1.6)*v.z);}' });
  MA = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uT: U.t, uN: U.n, uG: U.g }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform float uT,uN,uG;void main(){float t=v.y;vec3 c=clamp(vec3(abs(t*6.-5.)<1.9?1.:t<.14?.55:0.,0.,0.),0.,1.);c=vec3(smoothstep(.45,.8,t)+smoothstep(.2,.0,t)*.5,smoothstep(.22,.45,t)*smoothstep(.95,.68,t),smoothstep(.55,.3,t));float a=smoothstep(0.,.16,t)*smoothstep(1.,.84,t)*smoothstep(0.,.22,v.x)*smoothstep(1.,.78,v.x);gl_FragColor=vec4(c*a*(.3+.05*sin(uT*.7))*(1.-uN)*(1.-uG*.9),1.);}' });
}
export class Cascate {
  constructor(sc, terra) { this.sc = sc; this.terra = terra; this.m = new Map(); this.q = []; materiali(); }
  inizia() { this.q = []; }
  salto(x, z, dx, dz, y, g, acqua) { this.q.push({ x, z, dx, dz, y, g, acqua }); }
  // chiude il pezzo di terreno: una sola geometria per velo e schiuma, una per la nebbia, una per le pietre
  fine(X, Z) {
    const k = X + ',' + Z, v = this.m.get(k); if (v) { for (const q of v.ms) { this.sc.remove(q); q.geometry.dispose(); } this.m.delete(k); } const Q = this.q; this.q = []; if (Q.length || v) { const L = this.terra.cascate; L.length = 0; } const piedi = [];
    if (Q.length) {
      const p = [], n = [], uv = [], ak = [], ix = [], ms = [], ce = [], co = [], ar = [], ci = [], F = new Forma(), S = new Set(Q.map(q => [q.x, q.z, q.dx, q.dz].join())), has = (q, l) => S.has([q.x + (q.dx ? 0 : l), q.z + (q.dx ? l : 0), q.dx, q.dz].join()); F.slot = 1;
      for (const q of Q) {
        const { x, z, dx, dz, y, g } = q, L = y - g, w = dx ? (e, o) => [x + (dx > 0 ? 1 : 0) + dx * o, z + e] : (e, o) => [x + e, z + (dz > 0 ? 1 : 0) + dz * o], U0 = dx ? z : x, N = Math.max(4, Math.min(9, Math.ceil(L * 1.3) + 2)), spor = Math.min(.62, .2 + L * .1); let b = p.length / 3;
        // il velo: parte piano dal bordo, si piega e cade
        for (let i = 0; i <= N; i++) { const t = i / N, d = i < 2 ? 0 : L * ((i - 1) / (N - 1)) ** 1.35, o = i === 0 ? -.34 : i === 1 ? .04 : .04 + spor * Math.sqrt(d / L), yy = i === 0 ? y + .03 : y + .035 - d - (i === N ? .12 : 0), ny = i < 2 ? .8 : .28; for (const e of [0, 1]) { const [a, c] = w(e, o); p.push(a, yy, c); n.push(dx * (1 - ny), ny, dz * (1 - ny)); uv.push(U0 + e, d); ak.push(0, L); } if (i < N) { const a = b + i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
        if (q.acqua) { b = p.length / 3; for (let i = 0; i <= 3; i++) for (const e of [0, 1]) { const o = spor - .25 + i * .55, la = (e ? 1 : -1) * (has(q, e ? 1 : -1) ? 0 : .12 * i), [a, c] = w(e + la, o); p.push(a, g + .045, c); n.push(0, 1, 0); uv.push(U0 + e + la, i / 3); ak.push(1, L); } for (let i = 0; i < 3; i++) { const a = b + i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
        const [mx, mz] = w(.5, spor + .2); if (L > .9) piedi.push([mx, g, mz]); if (L > 1.3) for (let i = 0; i < (L > 3 ? 3 : 2); i++) { const [a, c] = w(caso(x + i, z), spor + .1 + caso(z, x + i) * .8), r = Math.min(1.7, .55 + L * .14), se = caso(x * 3 + i, z * 7), h = ce.length / 4; for (const [u, v2] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { co.push(u, v2, 0); ce.push(a, g + r * .35, c, se); ar.push(r, Math.min(.42, .16 + L * .035)); } ci.push(h, h + 1, h + 2, h, h + 2, h + 3); }
        // pietre ai lati del salto, allineate ai bottoncini
        for (const l of [-1, 1]) if (!has(q, l)) { const sx = x + (dx ? 0 : l), sz = z + (dx ? l : 0), c = [0x969086, 0x857F78, 0xA9A398][Math.floor(caso(sx, sz) * 3)], hp = this.alto?.(sx, sz); if (hp === undefined || hp > y + 1.5 || hp < y - .9) continue; F.box(sx + .04, hp, sz + .04, .92, .45 + caso(sz, sx) * .4, .92, c, { r: .6 }); if (caso(sx * 3, sz) < .5) F.cyl(sx + .5, hp + .45, sz + .5, .3, .3, .2 + caso(sz, sx) * .4, c, 8, { r: .6 }); }
      }
      const geo = (P) => { const q = new T.BufferGeometry(); for (const [k2, a, s] of P) q.setAttribute(k2, new T.Float32BufferAttribute(a, s)); return q; }, me = (q, i, m, o) => { q.setIndex(i); const e = new T.Mesh(q, m); e.renderOrder = o; this.sc.add(e); ms.push(e); return e; };
      me(geo([['position', p, 3], ['normal', n, 3], ['uv', uv, 2], ['aK', ak, 2]]), ix, MV, 2).receiveShadow = true;
      if (co.length) { const q = geo([['position', co, 3], ['aC', ce, 4], ['aR', ar, 2]]); q.boundingSphere = new T.Sphere(new T.Vector3(X + 12, 15, Z + 12), 40); me(q, ci, MN, 4); } if (F.p.length) { const q = malla(F.geo()); this.sc.add(q); ms.push(q); }
      // arcobaleno: uno per i salti alti, davanti al velo
      const G = new Map(); for (const q of Q) if (q.acqua && q.y - q.g > 3.3) { const h = [q.dx, q.dz, q.dx ? q.x : q.z, Math.round(q.g)].join(); (G.get(h) || G.set(h, []).get(h)).push(q); } const A = [...G.values()].sort((a, b) => b.length * (b[0].y - b[0].g) - a.length * (a[0].y - a[0].g)).slice(0, 2); if (A.length) { const P = [], V = [], I = []; for (const L of A) { const q = L[0], m = L.reduce((a, c) => a + (q.dx ? c.z : c.x), 0) / L.length + .5, R = Math.min(6.5, 1.6 + L.length * .35 + (q.y - q.g) * .42), b = P.length / 3; for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI; for (const r of [0, 1]) { const e = Math.cos(a) * (R + (r - .5) * R * .26), h = Math.sin(a) * (R + (r - .5) * R * .26) + q.g - .2; P.push(q.dx ? q.x + .5 + q.dx * 2.4 : m + e, h, q.dx ? m + e : q.z + .5 + q.dz * 2.4); V.push(i / 28, r); } if (i < 28) { const c = b + i * 2; I.push(c, c + 1, c + 2, c + 1, c + 3, c + 2); } } } me(geo([['position', P, 3], ['uv', V, 2]]), I, MA, 5); }
      this.m.set(k, { ms, piedi });
    }
    if (Q.length || v) for (const o of this.m.values()) this.terra.cascate.push(...o.piedi);
  }
  // quanto è vicina la cascata più vicina (per il suono)
  vicina(x, z) { let m = 1e9; for (const c of this.terra.cascate) m = Math.min(m, (c[0] - x) ** 2 + (c[2] - z) ** 2); return Math.sqrt(m); }
}

// ---- lo strumento: un tocco sul fianco, il resto lo fa lui ----
const DI = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export function progetta(C, M, x0, z0, w) {
  const { H, acquaA, haLotto } = M, W0 = -Math.floor(w / 2), ok = (x, z) => haLotto(Math.floor(x / 48), Math.floor(z / 48)), pu = (x, z, d, s, l) => d[0] ? [x + d[0] * s, z + W0 + l] : [x + W0 + l, z + d[1] * s], li = (x, z, d, s) => { let t = 0; for (let l = 0; l < w; l++) { const [a, b] = pu(x, z, d, s, l); t += acquaA(a, b) ?? H(a, b); } return t / w; };
  // il punto più ripido vicino al dito
  const T = []; for (let R = 0; R <= 12 && T.length < 40; R += 2) { const L = []; for (let a = -R; a <= R; a += 2) for (let b = -R; b <= R; b += 2) { if (Math.max(Math.abs(a), Math.abs(b)) !== R) continue; for (const d of DI) { const x = x0 + a, z = z0 + b; if (!ok(x, z)) continue; const v = li(x, z, d, -3) - li(x, z, d, 3); if (v >= 3) L.push({ v, x, z, d }); } } T.push(...L.sort((a, b) => b.v - a.v)); }
  let er = null; for (const be of T.slice(0, 40)) { const q = scava(be); if (q.ok) return q; er ||= q; } return er || { m: 'Serve un pendio: tocca il fianco di un monte' };
  function scava(be) {
  const { x, z, d } = be, h = s => li(x, z, d, s);
  let su = 0; while (su > -18 && !(h(su - 1) - h(su) < .6 && h(su - 3) - h(su) < 1.2)) su--; let giu = 1; while (giu < 26 && !(h(giu) - h(giu + 1) < .6 && h(giu) - h(giu + 3) < 1.2)) giu++;
  const fo = new Map(), met = (a, b, na) => { if (!ok(a, b)) return; const k = a + ',' + b, q = fo.get(k); if (!q || na < q[2]) fo.set(k, [a, b, na]); }; let c = Math.round(Math.min(h(su), h(su - 2))); const alto = c, ter = s => { let m = 99; for (let l = 0; l < w; l++) { const [a, b] = pu(x, z, d, s, l); m = Math.min(m, acquaA(a, b) ?? H(a, b)); } return m; }, fondo = Math.max(1, Math.min(ter(giu), ter(giu + 1))), mare = ter(giu + 1) < 1 || ter(giu) < 1;
  if (alto - fondo < 3) return { m: 'Qui il salto è troppo basso' };
  // in alto: sorgente tonda e un ruscello corto
  const ru = 3, cen = su - ru, r1 = w / 2 + .9; for (let i = -3; i <= 3; i++) for (let l = -3; l < w + 3; l++) { const e = l - (w - 1) / 2; if (Math.hypot(i, e) > r1) continue; const [a, b] = pu(x, z, d, cen + i, l); if (H(a, b) >= c - 1) met(a, b, c); } for (let s = cen; s <= su; s++) for (let l = 0; l < w; l++) met(...pu(x, z, d, s, l), c);
  // a gradini: si scende quando mancano almeno due livelli, o quando si arriva in fondo
  let da = 0; for (let s = su + 1; s <= giu; s++) { const t = Math.max(fondo, ter(s)); da++; if (t <= c - 2 && (da > 1 || t <= c - 4) || s === giu) { c = Math.min(c, s === giu ? fondo : t); da = 0; } for (let l = 0; l < w; l++) met(...pu(x, z, d, s, l), c); }
  // in fondo: una pozza tonda, oppure il mare o il fiume che c'è già
  if (!mare) { const r = w / 2 + 2.6, q = giu + r * .75; for (let i = -7; i <= 7; i++) for (let l = -7; l < w + 7; l++) { const e = l - (w - 1) / 2; if (Math.hypot(i, e * .92) > r + (caso(i, l) - .5) * .5) continue; const [a, b] = pu(x, z, d, Math.round(q) + i, l); if (Math.round(q) + i <= giu - 1) continue; if (acquaA(a, b) === undefined && H(a, b) >= fondo - 1 && H(a, b) <= fondo + 7) met(a, b, fondo); } }
  const D = new Map(), K = (a, b) => a + ',' + b; for (const [a, b, na] of fo.values()) { if (C.tocc(a, b)) return { m: 'Qui c’è già qualcosa: spostati un po’' }; const h0 = H(a, b), a0 = acquaA(a, b); if (a0 !== undefined && a0 <= na) continue; D.set(K(a, b), [a, b, h0, a0, na - 1, na]); }
  // sponde: l'acqua non esce di lato
  for (const [a, b, na] of [...fo.values()]) for (const [p, q] of DI) { const X = a + p, Z = b + q, k = K(X, Z); if (fo.has(k) || acquaA(X, Z) !== undefined || !ok(X, Z) || C.tocc(X, Z)) continue; const o = D.get(k), h1 = o ? o[4] : H(X, Z); if (h1 < 1 || h1 >= na) continue; D.set(k, [X, Z, H(X, Z), undefined, na, undefined]); }
  return D.size ? { ok: 1, D: [...D.values()], acqua: [...fo.values()], cx: x, cz: z, alto, fondo } : { m: 'Qui c’è già una cascata' };
  }
}
