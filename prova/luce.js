// Luce: il sole che gira e scende, i colori delle ore, la luce rimbalzata, le ombre stabili. Un solo passo leggero a fotogramma.
import * as T from 'three';
import { U } from './motore.js';
// ---- ritocchi ai pezzi di shader comuni (valgono per tutti i materiali) ----
const K = T.ShaderChunk, cam = (k, a, b) => { if (K[k].includes(a)) K[k] = K[k].replace(a, b); else console.warn('luce: manca', k); };
if (!K.mattonia) {
  K.mattonia = '1';
  // la luce diffusa del cielo arriva dall'emisfero (colori scelti qui sotto), i riflessi prendono la tinta dell'ora
  cam('lights_fragment_maps', 'iblIrradiance += getIBLIrradiance( geometryNormal );', '');
  cam('lights_fragment_maps', 'radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );', `radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#if NUM_HEMI_LIGHTS > 0
		radiance *= hemisphereLights[ 0 ].skyColor;
	#endif`);
  // le facce in controluce non leggono la mappa delle ombre: metà dei pixel più leggeri
  cam('lights_fragment_begin', 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap', 'directLight.color *= ( directLight.visible && receiveShadow && dot( geometryNormal, directLight.direction ) > 0. ) ? getShadow( directionalShadowMap');
  // l'ombra svanisce piano al bordo della mappa, senza la riga netta
  cam('shadowmap_pars_fragment', 'return mix( 1.0, shadow, shadowIntensity );', 'vec2 bo = abs( shadowCoord.xy - .5 ); return mix( 1.0, shadow, shadowIntensity * smoothstep( .5, .44, max( bo.x, bo.y ) ) );');
}
// ---- le ore: [ora, sole, forza, altezza, cielo, forza, terra, forza, foschia, esposizione, saturazione, luci, ombre, riflessi]
const ORE = [
  [0, 0xB4C6F4, 1.3, 50, 0x6C84C6, 1.15, 0x4C5682, .9, 0x16223F, 1.42, 1.0, 0xF6F4FF, 0x0A0E2A, .55],
  [4.6, 0xB4C6F4, 1.2, 48, 0x6C84C6, 1.15, 0x4C5682, .9, 0x1A2646, 1.42, 1.0, 0xF6F4FF, 0x0A0E2A, .55],
  [5.7, 0xFFA880, .2, 16, 0x8C96DC, 1.7, 0x6A6488, 1.1, 0x8A7AA8, 1.3, 1.02, 0xFFF4EE, 0x100C26, .6],
  [6.6, 0xFFB680, 4.4, 20, 0xB4BEEC, 1.95, 0xB49A88, 1.4, 0xF2C4AC, 1.26, 1.04, 0xFFF6E8, 0x0A0A1E, .75],
  [7.6, 0xFFD09A, 5.6, 28, 0xACC8F4, 1.95, 0xB4A480, 1.45, 0xD3DCE4, 1.14, 1.05, 0xFFFAEE, 0x07081E, .8],
  [9.5, 0xFFE8C6, 4.7, 40, 0xA2C8F8, 1.95, 0xA6AA80, 1.45, 0xA2D4F4, 1.02, 1.05, 0xFFFCF4, 0x040A1E, .85],
  [12, 0xFFF1DC, 4.7, 51, 0xA0CAFA, 1.9, 0xA8B080, 1.45, 0x8ED2F7, .98, 1.05, 0xFFFDF7, 0x030A1C, .85],
  [15.5, 0xFFEAC8, 4.7, 45, 0xA2C6F8, 1.9, 0xAEAE80, 1.45, 0x9AD2F2, 1.04, 1.05, 0xFFFCF2, 0x050A1E, .85],
  [17.2, 0xFFD08C, 6.0, 33, 0xB2C2EC, 1.9, 0xBEA678, 1.45, 0xCCD6DA, 1.1, 1.06, 0xFFFAE8, 0x080A1E, .8],
  [18.5, 0xFFB45E, 7.2, 25, 0xC2B8D8, 1.9, 0xC89C72, 1.5, 0xF6CC98, 1.27, 1.08, 0xFFF6DE, 0x0E0A20, .8],
  [19.4, 0xFF9450, 6.0, 18, 0xBCA6D0, 1.95, 0xB88880, 1.45, 0xF4AE8C, 1.32, 1.08, 0xFFF0E0, 0x120C28, .75],
  [20.1, 0xFF8A70, .4, 15, 0x8A96E2, 1.8, 0x7668A4, 1.2, 0x927CB4, 1.36, 1.04, 0xFBF2FF, 0x0E0E2C, .6],
  [21, 0xB4C6F4, 1.1, 48, 0x7088CC, 1.2, 0x50598C, .95, 0x223058, 1.38, 1.02, 0xF6F4FF, 0x0A0E2A, .55],
  [24, 0xB4C6F4, 1.3, 50, 0x6C84C6, 1.15, 0x4C5682, .9, 0x16223F, 1.42, 1.0, 0xF6F4FF, 0x0A0E2A, .55],
].map(r => r.map((v, i) => i && v > 999 ? new T.Color(v) : v));
const COLI = [1, 4, 6, 8, 11, 12], NUMI = [2, 3, 5, 7, 9, 10, 13], nuovo = () => { const o = []; for (const i of COLI) o[i] = new T.Color(); for (const i of NUMI) o[i] = 0; return o; };
const A = nuovo(), F = nuovo(), GRI = new T.Color(0x9FB0BD), BIA = new T.Color(0xC4D2E0);
function leggi(h, o) { let i = 1; while (i < ORE.length - 1 && ORE[i][0] < h) i++; const a = ORE[i - 1], b = ORE[i]; let k = (h - a[0]) / (b[0] - a[0]); k = k < 0 ? 0 : k > 1 ? 1 : k; for (const c of COLI) o[c].copy(a[c]).lerp(b[c], k); for (const c of NUMI) o[c] = a[c] + (b[c] - a[c]) * k; return o; }
const d = new T.Vector3(), x = new T.Vector3(), y = new T.Vector3(), SU = new T.Vector3(0, 1, 0), PI = Math.PI;
// azimut: la mattina da destra, a mezzogiorno di fronte, la sera da sinistra. Le ombre si allungano e si accorciano da sole
function direzione(h, el, notte, v) { const k = Math.max(0, Math.min(1, (h - 6.2) / 13.4)) ** .75, a = notte ? 2.25 : .38 + k * 2.42, e = el * PI / 180; return v.set(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)); }
// p: {sole, emi, sc, fin, ren, n notte, ora, fis, leg, qual, tx, tz, ex, d distanza, isola, fermo (sta costruendo), dt}
export function luce(p) {
  const { sole, emi, sc, fin, n, fis } = p, g = U.g.value, h = p.ora;
  leggi(h, A); if (fis > .001) { leggi(n > .5 ? 0 : 11, F); for (const c of COLI) A[c].lerp(F[c], fis); for (const c of NUMI) A[c] += (F[c] - A[c]) * fis; }
  const su = 1 - .72 * g;
  sole.color.copy(A[1]); sole.intensity = A[2] * su; emi.color.copy(A[4]).lerp(BIA, g * .7 * (1 - n)); emi.groundColor.copy(A[6]).multiplyScalar(A[7] / A[5]); emi.intensity = A[5] * (1 + .45 * g * (1 - n));
  sc.environmentIntensity = A[13]; sc.fog.color.copy(A[8]).lerp(GRI, g * (1 - n) * .85);
  // direzione: di notte è la luna. Il cambio avviene quando la luce è quasi zero, così nessuno lo vede
  const no = fis > .5 ? n > .5 : h > 20.25 || h < 5.5; direzione(h, A[3], no, d); if (fis > .5 && !no) direzione(11, 47, 0, d);
  const ex = p.ex, sn = ex * 2 / sole.shadow.mapSize.x; x.crossVectors(SU, d).normalize(); y.crossVectors(d, x);
  // la mappa si muove a passi interi di un suo punto: i bordi delle ombre non tremano
  const t = sole.target.position.set(p.tx, 4, p.tz), a = t.dot(x), b = t.dot(y); t.addScaledVector(x, Math.round(a / sn) * sn - a).addScaledVector(y, Math.round(b / sn) * sn - b);
  sole.position.copy(t).addScaledVector(d, 150); const q = sole.shadow.camera; if (q.far !== 330 || q.right !== ex) { q.left = q.bottom = -ex; q.right = q.top = ex; q.near = 5; q.far = 330; q.updateProjectionMatrix(); }
  // colore finale
  const f = fin.fi.uniforms; f.es.value = A[9] * (1 + .1 * g); f.sa.value = A[10] * (1 - .12 * g); f.lu.value.copy(A[11]); f.om.value.copy(A[12]);
  f.mi.value = p.fermo || !p.isola ? 0 : Math.max(0, Math.min(.32, (p.d - 60) / 260)); fin.livello(p.leg === 0 && p.qual >= 1.5);
}

// mappa piccola delle luci della città, per i riflessi notturni sull'acqua: si rifà solo quando cambia qualcosa
const NL = 160, dati = new Uint8Array(NL * NL); export const LUCI = { value: new T.DataTexture(dati, NL, NL, T.RedFormat) }; LUCI.value.magFilter = LUCI.value.minFilter = T.LinearFilter; LUCI.value.unpackAlignment = 1; LUCI.value.needsUpdate = true;
let firma = '', quando = 0;
export function specchio(t, n, o, lam, ogg, ver, DEF) {
  if (n < .05 || t < quando) return; quando = t + 1.5; const f = ver + '|' + lam.length + '|' + o.x + '|' + o.y + '|' + o.z; if (f === firma) return; firma = f; dati.fill(0); const S = o.z / NL;
  const punto = (x, z, r, k) => { const a = (x - o.x) / S + NL / 2 - .5, b = (z - o.y) / S + NL / 2 - .5, R = Math.max(1, r / S), q = Math.ceil(R); for (let j = Math.floor(b) - q; j <= b + q; j++) for (let i = Math.floor(a) - q; i <= a + q; i++) { if (i < 1 || j < 1 || i >= NL - 1 || j >= NL - 1) continue; const d = 1 - Math.hypot(i - a, j - b) / (R + .5); if (d > 0) dati[j * NL + i] = Math.min(255, dati[j * NL + i] + 255 * k * d); } };
  for (const l of lam) punto(l[0], l[2], 1.6, .9); for (const g of ogg) { const d = DEF[g.t]; if (d?.tipo === 'ed' && d.pad !== 'g' || g.t === 'faro') { const w = g.r % 2 ? d.D : d.W, p = g.r % 2 ? d.W : d.D; punto(g.x + (w || 8) / 2, g.z + (p || 8) / 2, 4, .4); } } LUCI.value.needsUpdate = true;
}
