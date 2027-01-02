// Realismo: chiome a foglie di mattoncino al posto delle palle lisce, vetri che riflettono, semafori con una luce sola, auto con chi guida.
// Nessun import: lo usano motore.js ed edifici*.js, che si caricano prima di tutto.
const { cos, sin, PI, max, min, floor, sqrt, abs } = Math;
const VE = 0x3E9A3A, GC = 0xC6CBD0, NE = 0x252A31, LE = 0x74492A;
const ca = (a, b = 0) => { const s = sin(a * 127.1 + b * 311.7) * 43758.5453; return s - floor(s); };
// ---- foglie: piastre frastagliate una sull'altra, con qualche bottoncino. La ruvidità tra .93 e .94 dice allo shader quanto è chiara la foglia:
// il colore resta uno solo, così "cambia colore" continua a valere per tutta la chioma
const tono = k => .9301 + .0098 * max(0, min(1, k));
// una piastra con la punta doppia per ogni foglia; sotto = disegna anche la faccia di sotto
function piastra(F, x, y, z, R, h, n, a0, sotto) {
  const P = []; for (let i = 0; i < n; i++) { const a = a0 + i / n * 2 * PI, d = PI / n, q = .84 + .24 * ca(i + a0, R); P.push([cos(a - d) * R * .7, sin(a - d) * R * .7], [cos(a - d * .42) * R * q, sin(a - d * .42) * R * q], [cos(a + d * .42) * R * q, sin(a + d * .42) * R * q]); }
  const m = P.length, fac = (Y, s) => { const b = F.p.length / 3; F.vert(x, Y, z, 0, s, 0); for (const p of P) F.vert(x + p[0], Y, z + p[1], 0, s, 0); for (let i = 0; i < m; i++) { const A = b + 1 + i, N = b + 1 + (i + 1) % m; s > 0 ? F.i.push(b, N, A) : F.i.push(b, A, N); } };
  fac(y + h, 1); if (sotto) fac(y, -1);
  for (let i = 0; i < m; i++) { const p = P[i], q = P[(i + 1) % m], ex = q[0] - p[0], ez = q[1] - p[1], l = Math.hypot(ex, ez) || 1, nx = ez / l, nz = -ex / l, b = F.p.length / 3; F.vert(x + p[0], y, z + p[1], nx, 0, nz); F.vert(x + q[0], y, z + q[1], nx, 0, nz); F.vert(x + q[0], y + h, z + q[1], nx, 0, nz); F.vert(x + p[0], y + h, z + p[1], nx, 0, nz); F.i.push(b, b + 2, b + 1, b, b + 3, b + 2); }
}
// bottoncino senza il fondo: metà triangoli
function bottone(F, x, y, z, r, h, s = 7) { const b = F.p.length / 3; for (let i = 0; i < s; i++) { const a = i / s * 2 * PI, C = cos(a), S = sin(a); F.vert(x + C * r, y, z + S * r, C, 0, S); F.vert(x + C * r, y + h, z + S * r, C, 0, S); } for (let i = 0; i < s; i++) { const a = b + i * 2, n = b + (i + 1) % s * 2; F.i.push(a, a + 1, n + 1, a, n + 1, n); } const c = F.p.length / 3; for (let i = 0; i < s; i++) { const a = i / s * 2 * PI; F.vert(x + cos(a) * r, y + h, z + sin(a) * r, 0, 1, 0); } for (let i = 1; i < s - 1; i++) F.i.push(c, c + i + 1, c + i); }
// chioma di raggio R e mezza altezza RY col centro in (x, y, z); fiori = colore dei bottoncini
export function chioma(F, x, y, z, R, RY, c, o = {}, fiori, semplice) {
  const k = F.k, d = o.d ?? k, n = semplice === 2 ? 4 : semplice ? 3 : R > .72 ? 5 : R > .6 ? 4 : 3, lo = semplice === 2 ? 6 : semplice ? 5 : R > .72 ? 7 : 6, sp = semplice === 1 ? .74 : .6, se = x * 1.3 + z * .7 + R, p = 2 * RY / n, te = F.te, opz = r => ({ ...o, d, r });
  const L = []; for (let j = 0; j < n; j++) { const v = (j + .45) / n * 2 - 1, q = R * sqrt(max(.12, 1 - v * v * .9)) * (1.02 + .14 * (ca(j, se) - .5)); L.push([y - RY + j * p, q, (ca(j, se + 5) - .5) * R * .16, (ca(j + 9, se) - .5) * R * .16]); }
  L.forEach(([Y, q, u, v], j) => { F.ini(c, opz(tono(.12 + .8 * j / max(1, n - 1) + .16 * (ca(j + 3, se) - .5)))); piastra(F, x + u, Y, z + v, q, p * sp, lo, ca(j, se + 2) * 2 + j * .45, j < (semplice ? 1 : 2)); });
  { F.ini(c, opz(tono(0))); const s = 7, q = F.p.length / 3, r = R * .56, h0 = y - RY + p * .3, h1 = y + RY - p * .9; for (let i = 0; i < s; i++) { const a = i / s * 2 * PI + se, C = cos(a), S = sin(a); F.vert(x + C * r * .9, h0, z + S * r * .9, C, 0, S); F.vert(x + C * r, h1, z + S * r, C, 0, S); } for (let i = 0; i < s; i++) { const a = q + i * 2, n = q + (i + 1) % s * 2; F.i.push(a, a + 1, n + 1, a, n + 1, n); } } // il fitto dentro: tra una piastra e l'altra non si vede attraverso
  if (semplice && fiori === undefined) { F.k = o.d != null ? k : k + 1; return F; }
  F.te = 2; const b = fiori ?? c, h = p * sp, rb = min(.15, R * .22); L.forEach(([Y, q, u, v], j) => { const su = j === n - 1, r0 = su ? 0 : L[j + 1][1], m = su ? 3 : fiori !== undefined ? 4 : 3; if (!su && q < r0 - .02 && fiori === undefined) return; F.ini(b, opz(fiori !== undefined ? .4 : tono(.3 + .8 * j / max(1, n - 1)))); for (let i = 0; i < m; i++) { const a = ca(j + 7, se) * 6 + i / m * 2 * PI, e = su ? q * .5 : max(q * .76, r0 * .9); bottone(F, x + u + cos(a) * e, Y + h - .01, z + v + sin(a) * e, rb, rb * .62, 6); } });
  F.te = te; F.k = o.d != null ? k : k + 1; return F;
}
// le palle che si muovono col vento, e quelle verdi, sono piante: diventano foglie. Gialle, rosse e rosa piccole: cespuglio verde con i fiori di quel colore. Torna 1 se ci ha pensato lui
const FIORI = new Set([0xF6BE1E, 0xC7202A, 0xF08FC0, 0xF3EFE6, 0x29A7A0]), VERDI = new Set([0x3E9A3A, 0x1F6F35, 0x57B04A, 0x6CBB3C, 0x8CCB45, 0x57A83A]);
const verde = c => { const r = c >> 16, g = c >> 8 & 255, b = c & 255; return g > r * 1.05 && g > b * 1.15; };
export function pianta(F, x, y, z, r, c, o, sx, sy, sz, S, Q) {
  const R = r * (sx + sz) / 2, mossa = o.an?.[0] === 4; if (R < .34 || R > 2.6 || S > 10 || Q > 7 || Q === 7 && S < 10 || o.g || o.q || o.r < .5 || sx > sz * 1.3 || sz > sx * 1.3 || sy > 1.7 || sy < .45) return 0;
  const f = mossa && R < .66 && FIORI.has(c) && (S === 9 || S === 8); if (o.an ? !mossa || !f && !verde(c) && c !== 0xF08FC0 && c !== 0xE39A2D : !VERDI.has(c)) return 0;
  chioma(F, x, y, z, R, r * sy, f ? VE : c, o, f ? c : undefined, sy === .95 ? 2 : S <= 8 && R < 1.6 || S === 7 ? 1 : 0); return 1;
}
// davanzale fiorito: cassetta di legno, verde, e bottoncini colorati
export function davanzale(F, x, y, z, w, C) { const k = F.k; F.box(x - w / 2, y - .1, z + .1, w, .24, .26, LE, { d: k, li: 1 }); F.box(x - w / 2 + .05, y + .12, z + .13, w - .1, .12, .2, VE, { d: k, li: 1 }); const n = max(3, Math.round(w / .36)), te = F.te; F.te = 2; for (let i = 0; i < n; i++) { F.ini(C[floor(ca(i + x, z) * C.length)], { d: k }); bottone(F, x - w / 2 + (i + .5) * w / n, y + .2 + .06 * (i % 2), z + .23, .135, .13, 6); } F.te = te; F.k = k + 1; }
// ---- semaforo: tre luci, visiera, una sola accesa (verde, giallo, rosso, rosso e giallo) ----
export function semaforo(F, x, z) {
  const D = { d: 0 }, lu = (a, b, y, c, w) => { F.ini(c, { d: 0, an: [9, 0, 0, 0, w] }); const q = F.p.length / 3, r = .115, X = x + a * .222, Z = z + b * .222; for (let i = 0; i < 8; i++) { const t = i / 8 * 2 * PI, u = cos(t) * r, v = sin(t) * r; F.vert(X + (b ? u : 0), y + v, Z + (a ? u : 0), a, 0, b); } for (let i = 1; i < 7; i++) (a < 0 || b > 0) ? F.i.push(q, q + i, q + i + 1) : F.i.push(q, q + i + 1, q + i); };
  F.cyl(x, .2, z, .13, .11, .22, NE, 8, D); F.cyl(x, .4, z, .065, .065, 1.55, NE, 6, D); F.box(x - .2, 1.88, z - .2, .4, 1.22, .4, NE, D); F.box(x - .15, 3.1, z - .15, .3, .07, .3, NE, D);
  for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const v = a ? 3 : 0; [[2.86, 0xFF2A1A, 0], [2.49, 0xFFB01E, 1], [2.12, 0x2BFF6A, 2]].forEach(([y, c, i]) => { lu(a, b, y, c, 2 + v + i); F.box(x + a * .26 - (a ? .06 : .14), y + .11, z + b * .26 - (b ? .06 : .14), a ? .12 : .28, .035, b ? .12 : .28, NE, { d: 0, li: 1 }); }); }
}
// dentro lo shader dei lampeggianti: i codici da 2 in su sono le luci del semaforo; quella spenta è scura
export const LAMPA = `if(aM.w>8.5&&aM.w<9.5){bool ac=(mod(uT,12.)<6.)==(aP.w<.5);if(aP.w>1.5){float se=floor(aP.w-1.5),ve=step(2.5,se),l=se-3.*ve,t=mod(uT+6.*ve,12.);ac=l<.5?t<6.:l<1.5?((t>5.2&&t<6.)||t>11.2):(t>=6.&&t<=11.2);}vM.x=ac?-1.8:0.;if(!ac)vColor.rgb*=.09;}`;
export const FOGLIA = 'if(aM.y>.93&&aM.y<.94){vColor.rgb*=.66+(aM.y-.93)*52.;vM.y=.5;}';
// ---- vetro: dietro una stanza in penombra che scorre quando ti muovi, davanti il cielo e la strada riflessi ----
export const VETRO = `float vha(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float vetro(inout vec3 dif,inout vec3 emi,vec3 N,vec3 vp,float giorno,float pr){
vec3 rw=(vec4(-vp,0.)*viewMatrix).xyz,nw=normalize((vec4(N,0.)*viewMatrix).xyz);float di=length(rw);vec3 vd=rw/di,pw=cameraPosition+rw;float co=clamp(-dot(vd,nw),.08,1.);
vec3 q=pw+vd*(pr/co);float ua=abs(nw.x)>abs(nw.z)?pw.z:pw.x,uq=abs(nw.x)>abs(nw.z)?q.z:q.x;
float vi=smoothstep(150.,40.,di);vec2 ce=vec2(uq*.62,q.y*.5),cf=fract(ce);float a=vha(floor(ce)+floor(nw.xz*3.+.5)),b=smoothstep(.0,.12,cf.x)*smoothstep(1.,.88,cf.x)*smoothstep(0.,.1,cf.y)*smoothstep(1.,.9,cf.y);
float st=mix(.5,.34+.5*a*b,vi);
vec3 rf=reflect(vd,nw);float s=rf.y,ti=.05+.16*vha(vec2(floor(atan(rf.x,rf.z)*5.),3.));
#ifdef USE_FOG
vec3 ciel=mix(fogColor*1.05+.05,fogColor*vec3(.42,.66,1.),smoothstep(0.,.6,s));
#else
vec3 ciel=mix(vec3(.75,.87,.95),vec3(.3,.55,.9),smoothstep(0.,.6,s));
#endif
vec3 ter=mix(vec3(.2,.21,.2),vec3(.34,.33,.31),smoothstep(-.1,-.7,s))*giorno;vec3 r=mix(ter,ciel,smoothstep(ti-.03,ti+.03,s));
float f=.1+.9*pow(1.-co,3.);float g=fract((ua*.8+pw.y+dot(vd,vec3(2.2,1.5,2.2)))*.19),la=smoothstep(.0,.03,g)*smoothstep(.17,.14,g)+.6*smoothstep(.21,.23,g)*smoothstep(.29,.27,g);
dif*=mix(1.,st,giorno*.9+.1);dif*=1.-f*.6;emi+=r*f*.75*mix(.35,1.,giorno)+ciel*la*mix(.05,.13,vi)*giorno;
float mo=step(.35,a)*step(abs(cf.x-.5),.12+.25*fract(a*7.3))*smoothstep(.04,-.04,cf.y-.2-.45*fract(a*3.7));return mix(.84,(.6+.5*smoothstep(-.1,.9,cf.y))*(1.-.55*mo)*mix(.55,1.,b),vi);}
`;
// ---- automobile: parabrezza e lunotto veri, finestrini aperti, chi guida al volante, ruote con il cerchione ----
export const ruota = (F, x, z, r = .34) => { const an = [15, x, r, z, 0], s = x < 0 ? -1 : 1, e = x + s * .14; F.cyl(x, r - .13, z, r, r, .26, NE, 14, { s: 0, an, q: [0, 0, 1.5708], r: .8 }); F.cyl(e, r - .02, z, r * .6, r * .6, .04, GC, 9, { s: 0, an, q: [0, 0, 1.5708], r: .25 }); for (const [a, b] of [[r * .95, .07], [.07, r * .95]]) F.box(e + s * .012 - .02, r - a / 2, z - b / 2, .04, a, b, 0x8D949B, { s: 0, an }); };
export function abitacolo(F, x0, x1, y, h, z0, z1, VT) {
  const w = x1 - x0, o = { s: 0, li: 1 }, v = { s: 0, r: .05, li: 1 }; F.box(x0, y, z1 - .1, w, h, .1, VT, v); F.box(x0, y, z0, w, h, .1, VT, v); F.box(x0 + .02, y - .04, z0 + .08, w - .04, .08, z1 - z0 - .16, NE, o);
  for (const s of [-1, 1]) F.box(s * .3 - .22, y, z0 + .87, .44, .34, .12, NE, o); F.box(x0 + .1, y, z0 + .16, w - .2, .3, .22, NE, o);
  const X = .3, Z = z0 + 1.13; F.box(X - .19, y, Z - .12, .38, .2, .24, 0xffffff, { s: 2, li: 1 }); F.cyl(X, y + .2, Z, .13, .13, .24, 0xffffff, 8, { s: 4, r: .5 }); F.box(X - .155, y + .37, Z - .17, .31, .13, .29, 0xffffff, { s: 3, li: 1 }); F.box(X - .155, y + .24, Z - .17, .31, .2, .1, 0xffffff, { s: 3, li: 1 });
  for (const s of [-.16, .16]) F.box(X + s - .05, y + .1, Z + .08, .1, .1, .3, 0xffffff, { s: 2, li: 1 }); F.cyl(X, y + .12, Z + .4, .15, .15, .04, NE, 8, { s: 0, q: [1.25, 0, 0] });
}
const MAG = [0x1B62B8, 0xF3EFE6, 0xC7202A, 0x3E9A3A, 0xF6BE1E, 0x29A7A0, 0x7A3FA8, 0xE79A93], CAP = [0x3A2416, 0x1D1A18, 0x74492A, 0xC98B3A, 0x8D949B, 0x5A2E1A], PEL = [0xF1C9A5, 0xE0AC7E, 0xB97A4E, 0x7A4A2E, 0xF6D7BC];
// maglia, capelli, pelle: sempre gli stessi per la stessa auto
export const guidatore = m => { const q = floor(ca((m.vm || 4) * 7.3, m.L || 3) * 9973); return [MAG[q % 8], CAP[floor(q / 8) % 6], PEL[floor(q / 48) % 5]]; };
// auto diverse tra loro: 1 familiare, 2 portapacchi con le valigie, 4 sportiva, 8 tetto bianco. Si sommano; ogni pezzo si vede solo se l'auto ce l'ha
export function versioni(F, VT) {
  const k = (b, s, x = {}) => ({ s, li: 1, an: [20 + b, 0, 0, 0, 0], ...x }), W = 0xF3EFE6;
  F.box(-.7, .78, -1.58, 1.4, .56, .7, 0xffffff, k(0, 1)); F.box(-.68, 1.33, -1.6, 1.36, .12, .72, 0xffffff, k(0, 1)); F.box(-.72, .9, -1.46, 1.44, .34, .44, VT, k(0, 0, { r: .05 })); F.box(-.56, .9, -1.61, 1.12, .34, .06, VT, k(0, 0, { r: .05 }));
  for (const z of [-.66, .36]) F.box(-.7, 1.45, z, 1.4, .08, .08, 0x8D949B, k(1, 0)); F.box(-.52, 1.53, -.62, .62, .28, .44, 0x8A5A34, k(1, 0)); F.box(-.3, 1.58, -.64, .1, .24, .48, 0xD9B27C, k(1, 0)); F.box(.14, 1.53, -.66, .44, .22, .84, 0x29A7A0, k(1, 0)); F.box(-.5, 1.53, -.08, .5, .18, .46, 0xC7202A, k(1, 0));
  for (const [z, l, y] of [[.84, .77, .795], [-.9, 1.6, 1.445], [-1.6, .62, .795]]) F.box(-.13, y, z, .26, .02, l, W, k(2, 0)); F.box(-.7, 1.06, -1.66, 1.4, .07, .3, 0xffffff, k(2, 1)); for (const x of [-.5, .42]) F.box(x, .8, -1.58, .08, .27, .14, 0x252A31, k(2, 0));
  F.box(-.69, 1.44, -.91, 1.38, .035, 1.62, W, k(3, 0));
}
export const versione = m => m.t === 'auto' ? [0, 1, 8, 2, 4, 9, 0, 3][floor(ca((m.vm || 4) * 3.1, 7) * 8)] : 0;
// ruota tonda per le auto in sosta: e di lato, k in lungo, girata come l'auto
export function gomma(F, x, y, z, a, e, k, r = .29) { const C = cos(a), S = sin(a), X = x + e * C + k * S, Z = z - e * S + k * C; F.cyl(X, y + r - .12, Z, r, r, .24, NE, 12, { q: [0, a, PI / 2] }); F.cyl(X, y + r - .135, Z, r * .58, r * .58, .27, GC, 8, { q: [0, a, PI / 2] }); }
// palma: otto foglie lunghe che salgono e poi ricadono, ognuna di quattro piastre
export function fronde(F, X, Y, Z, o, chiaro = 0x57B04A) {
  const P = [[.1, .1, 0], [.95, .38, .56], [1.8, .3, .74], [2.55, -.18, .6], [3.02, -.78, .3]], k0 = F.k; for (let i = 0; i < 8; i++) { const a = i * PI / 4 + (i % 2) * .16, C = cos(a), S = sin(a), q = i % 2 ? .88 : 1, al = i % 2 ? .12 : 0; for (let j = 0; j < 4; j++) { const [r0, y0] = P[j], [r1, y1, w] = P[j + 1], l = Math.hypot(r1 - r0, y1 - y0) * q + .12, m = (r0 + r1) / 2 * q, h = (y0 + y1) / 2 * q + al; F.box(X + C * m - l / 2, Y + h - .045, Z + S * m - w / 2, l, .09, w, i % 2 ? chiaro : VE, { q: [0, -a, Math.atan2(y1 - y0, r1 - r0)], li: 1, r: .5, d: k0 + i, ...o }); } } F.k = k0 + 8;
}
// fumo e spruzzi: morbidi al bordo, non palle di vetro
export const sbuffo = m => { m.depthWrite = false; m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\ndiffuseColor.a*=smoothstep(.1,.85,abs(dot(normal,normalize(vViewPosition))))*1.25*smoothstep(1.5,10.,length(vViewPosition));'); }; return m; };
// l'ombra dei pezzetti minuscoli si disegna solo da vicino: quello che si risparmia paga le foglie
export function ombraLeggera(_r, _o, cam, _l, g) { const b = g.boundingSphere; if (!b) return; const m = this.matrixWorld.elements, c = cam.matrixWorld.elements, d = Math.hypot(c[12] - b.center.x - m[12], c[13] - b.center.y - m[13], c[14] - b.center.z - m[14]) - b.radius; g.drawRange.count = d * (cam.fov || 30) / 30 > 14 ? g.index.count - g.nf : Infinity; }
// alberi grandi: il fitto dentro la chioma, dello stesso colore scelto. Da vicino non si vede più attraverso
const DENTRO = { albero: [[2.3, .5], [3.3, 1.5], [5.5, 1.5], [6.7, .6]], pino: [[2.2, 1.35], [4.6, .85], [7.2, .2]], cipresso: [[2, 1], [4.6, 1.75], [8, 1.4], [12.4, .35]] };
export function nucleo(k, p, n, fx, I) { const L = DENTRO[k], s = 8; if (!L) return; for (let j = 0; j < L.length - 1; j++) { const [y0, r0] = L[j], [y1, r1] = L[j + 1], ny = (r0 - r1) / (y1 - y0), l = Math.hypot(1, ny), b = p.length / 3; for (let i = 0; i < s; i++) { const a = i / s * 2 * PI, C = cos(a), S = sin(a); for (const [y, r] of [[y0, r0], [y1, r1]]) { p.push(C * r, y, S * r); n.push(C / l, ny / l, S / l); fx.push(-1); } } for (let i = 0; i < s; i++) { const a = b + i * 2, q = b + (i + 1) % s * 2; I.push(a, a + 1, q + 1, a, q + 1, q); } } }
