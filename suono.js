// Suoni creati dal codice: nessun file audio, nessun timer, nessun uso della data.
// Tutto passa da: fx / musica / ambiente -> volume generale -> compressore -> limite morbido (mai oltre 0.88).
// I timbri vengono calcolati una volta sola e riusati: ogni nota costa due nodi, che si staccano da soli alla fine.
const caso = (a, b) => a + Math.random() * (b - a), scelta = L => L[Math.floor(Math.random() * L.length)], hz = m => 440 * 2 ** ((m - 69) / 12);
const VOL = .8, LIV = { fx: 1, mus: .125, amb: .23 }, SR = 24000;
// Tonalita: [nota base, scala, distanza dell'accordo maggiore piu vicino]
const GIORNO = [[60, [0, 2, 4, 7, 9], 0], [53, [0, 2, 4, 7, 9, 11], 0], [55, [0, 2, 4, 7, 9], 0], [50, [0, 2, 5, 7, 9], 5]];
const NOTTE = [[57, [0, 3, 5, 7, 10], 3], [50, [0, 2, 3, 7, 9], 3], [52, [0, 3, 5, 7, 10], 3], [55, [0, 2, 3, 7, 10], 3]];

// Aggiunge a d una risonanza che si spegne (seno smorzato, senza chiamare Math.sin a ogni campione)
function modo(d, sr, f, a, tau, da = 0) {
  if (f > sr * .45) return; const w = 2 * Math.PI * f / sr, r = Math.exp(-1 / (tau * sr)), c = 2 * r * Math.cos(w), q = r * r, i0 = Math.floor(da * sr), n = Math.min(d.length, i0 + Math.ceil(tau * sr * 8));
  let y2 = 0, y1 = a * r * Math.sin(w); for (let i = i0 + 1; i < n; i++) { d[i] += y1; const y = c * y1 - q * y2; y2 = y1; y1 = y; }
}
function soffio(d, sr, a, tau, da, taglio) { let g = a, l = 0; const r = Math.exp(-1 / (tau * sr)), i0 = Math.floor(da * sr), n = Math.min(d.length, i0 + Math.ceil(tau * sr * 8)); for (let i = i0; i < n; i++) { l += ((Math.random() * 2 - 1) * g - l) * taglio; d[i] += l; g *= r; } }
function norma(L, p) { let m = 1e-9; for (const d of L) for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > m) m = v; } for (const d of L) for (let i = 0; i < d.length; i++) d[i] *= p / m; }
// Stanza morbida gia dentro il timbro: cosi il telefono non deve calcolare nessun riverbero mentre giochi
function stanza(x, out, sr, lun, quanto) {
  const n = x.length, y = new Float32Array(n); for (const ms of lun) { const k = Math.floor(ms * sr / 1000), b = new Float32Array(k), g = .001 ** (ms / 1900); let p = 0, l = 0; for (let i = 0; i < n; i++) { const o = b[p]; l += (o - l) * .42; b[p] = x[i] + l * g; if (++p === k) p = 0; y[i] += o; } }
  const k = Math.floor(.0057 * sr), b = new Float32Array(k); let p = 0; const fine = Math.floor(n * .7);
  for (let i = 0; i < n; i++) { const o = b[p], v = y[i] + o * -.6; b[p] = y[i] + o * .6; if (++p === k) p = 0; const c = i < fine ? 1 : (1 + Math.cos(Math.PI * (i - fine) / (n - fine))) / 2; out[i] = (x[i] + v * quanto) * c; }
}

export class Suono {
  constructor() { this.on = true; this.mu = true; this.c = null; this.b = {}; this.coda = []; this.fare = []; this.u = this.uf = this.un = -9; this.ult = -9; this.fila = 0; this.ton = GIORNO[0]; this.att = 0; }

  avvia() {
    if (!this.on || this.rotto) return;
    if (this.c && this.c.state !== 'closed') return this.sveglia();
    try { this.crea(); } catch (e) { this.rotto = 1; this.c = null; return; }
    return this.sveglia();
  }
  sveglia() { const c = this.c; if (!c || !this.on || c.state === 'running' || c.state === 'closed' || document.hidden) return; try { const p = c.resume(); p?.catch?.(() => {}); return p; } catch (e) { } }
  dormi() { const c = this.c; if (!c || c.state !== 'running') return; try { c.suspend()?.catch?.(() => {}); } catch (e) { } }

  crea() {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) { this.rotto = 1; return; }
    let c; try { c = new A({ latencyHint: 'interactive' }); } catch (e) { c = new A(); }
    const G = (v, a) => { const g = c.createGain(); g.gain.value = v; if (a) g.connect(a); return g; }, P = (v, a) => { if (!c.createStereoPanner) return a; const p = c.createStereoPanner(); p.pan.value = v; p.connect(a); return p; };
    const l = c.createWaveShaper(), cu = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = i / 1024 - 1, a = Math.abs(x); cu[i] = Math.sign(x) * (a < .6 ? a : .6 + .28 * Math.tanh((a - .6) / .28)); } l.curve = cu; l.connect(c.destination);
    const k = c.createDynamicsCompressor(); k.threshold.value = -14; k.knee.value = 12; k.ratio.value = 5; k.attack.value = .003; k.release.value = .18; k.connect(l);
    this.m = G(0, k); this.m.gain.setTargetAtTime(VOL, c.currentTime, .15);
    const bus = (v, max) => { const g = G(v, this.m); return { g, n: 0, max, p: [P(-.35, g), g, P(.35, g)] }; };
    this.fx = bus(LIV.fx, 44); this.mus = bus(this.mu ? LIV.mus : 0, 16); this.amb = bus(LIV.amb, 8);
    this.b = {}; this.b.clic = Array.from({ length: 5 }, () => this.fClic(c)); this.coda = []; this.tm = c.currentTime + 2.5; this.to = c.currentTime + 1; this.tv = c.currentTime + 3; this.u = this.uf = this.un = this.ult = -9; this.frasi = 0; this.motivo = null; this.fila = 0;
    // Il resto si prepara un pezzo ogni cinque fotogrammi, cosi il gioco non si ferma
    this.fare = [() => this.b.ka = this.fNota(c, 523.25, 3, 'k'), () => this.b.pi = this.fNota(c, 311.13, 4.2, 'p'), () => this.b.ba = this.fNota(c, 130.81, 4.6, 'p'), () => this.b.kb = this.fNota(c, 293.66, 3.6, 'k'), () => this.fMare(c, 'gr', 13), () => this.fMare(c, 'sc', 9.1), () => this.fGrillo(c)];
    this.c = c; c.onstatechange = () => { if (c === this.c && c.state === 'running' && document.hidden) this.dormi(); };
    if (!this.asc) { this.asc = 1; const su = () => this.sveglia(); for (const e of ['pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(e, su, { passive: true, capture: true }); document.addEventListener('visibilitychange', () => document.hidden ? this.dormi() : this.torna()); window.addEventListener('pagehide', () => this.dormi()); window.addEventListener('pageshow', () => this.torna()); }
  }
  torna() { const c = this.c; if (!c || !this.on) return; const g = this.m.gain, t = c.currentTime; if (c.state !== 'running') { g.cancelScheduledValues(t); g.setValueAtTime(0, t); g.setTargetAtTime(VOL, t + .05, .25); } this.sveglia(); }

  spegni(v) {
    this.on = !v; if (!v && !this.c) { this.avvia(); return; } if (!this.c) return;
    const t = this.c.currentTime, g = this.m.gain; g.cancelScheduledValues(t); g.setTargetAtTime(v ? 0 : VOL, t, v ? .04 : .15); this.zitto = t + .4; if (!v) this.sveglia();
  }
  // Facoltativo: solo la musica, lasciando clic e natura
  musica(v) { this.mu = !!v; if (!this.c) return; const t = this.c.currentTime, g = this.mus.g.gain; g.cancelScheduledValues(t); g.setTargetAtTime(v ? LIV.mus : 0, t, .3); this.coda = []; this.tm = t + 1.5; }

  // ---- timbri ----
  fClic(c) { // mattoncino: contatto leggero, poi lo scatto
    const sr = c.sampleRate, B = c.createBuffer(1, Math.floor(sr * .17), sr), d = B.getChannelData(0), t = caso(.013, .019), v = () => caso(.96, 1.04);
    soffio(d, sr, .5, .0012, 0, .5); modo(d, sr, 2350 * v(), .16, .004);
    soffio(d, sr, 1, .0022, t, .45); modo(d, sr, 1720 * v(), .5, .0085, t); modo(d, sr, 2780 * v(), .3, .006, t); modo(d, sr, 4300 * v(), .09, .003, t); modo(d, sr, 905 * v(), .4, .014, t); modo(d, sr, 428 * v(), .3, .019, t);
    norma([d], 1); return B;
  }
  fNota(c, f, dur, tipo) { // k = lamella di kalimba, p = pianoforte con feltro
    const n = Math.floor(SR * dur), x = new Float32Array(n), B = c.createBuffer(2, n, SR);
    if (tipo === 'k') { modo(x, SR, f, 1, .62); modo(x, SR, f * 1.003, .25, .8); modo(x, SR, f * 2.01, .1, .28); modo(x, SR, f * 5.42, .09, .05); modo(x, SR, f * 3.02, .05, .12); soffio(x, SR, .25, .003, 0, .25); }
    else { const T = f < 200 ? 1.25 : .9; for (let h = 1; h < 8; h++) { const g = f * h * Math.sqrt(1 + .0004 * h * h), a = h ** -1.75 * (h === 1 ? 1 : .8); modo(x, SR, g, a * .6, T / h ** .8); modo(x, SR, g * 1.0011, a * .4, T * 1.3 / h ** .8); } soffio(x, SR, .5, .012, 0, .05); }
    const at = Math.floor(SR * (tipo === 'k' ? .0025 : .011)); for (let i = 0; i < at; i++) x[i] *= (1 - Math.cos(Math.PI * i / at)) / 2;
    stanza(x, B.getChannelData(0), SR, [37.1, 43.7, 51.3], .17); stanza(x, B.getChannelData(1), SR, [39.9, 46.1, 54.7], .17); norma([B.getChannelData(0), B.getChannelData(1)], 1); return { B, f };
  }
  fMare(c, k, dur) { // gr = fondo lontano, sc = schiuma a riva. Inizio e fine sono fusi: il giro non si sente
    const gr = k === 'gr', n = Math.floor(SR * dur), m = Math.floor(SR * 1.2), B = c.createBuffer(gr ? 1 : 2, n, SR), L = [];
    for (let h = 0; h < B.numberOfChannels; h++) { const d = B.getChannelData(h), x = new Float32Array(n + m); let a = 0, b = 0, e = 0; for (let i = 0; i < n + m; i++) { const r = Math.random() * 2 - 1; if (gr) { a += (r - a) * .09; b += (a - b) * .09; e += (b - e) * .008; x[i] = b - e; } else { a += (r - a) * .42; b += (a - b) * .42; e += (b - e) * .16; x[i] = b - e; } } for (let i = 0; i < n; i++) { const q = i / m; d[i] = i < m ? x[i] * Math.sqrt(q) + x[n + i] * Math.sqrt(1 - q) : x[i]; } L.push(d); }
    norma(L, 1); const s = c.createBufferSource(), g = c.createGain(); s.buffer = B; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(this.amb.p[gr ? 1 : 2]); s.start(); this.b[k] = g;
  }
  fGrillo(c) { // un "cri" di tre colpetti e la sua pausa, da ripetere a gruppi
    const B = c.createBuffer(1, Math.floor(SR * .46), SR), d = B.getChannelData(0); for (let p = 0; p < 3; p++) { const i0 = Math.floor(p * .034 * SR), n = Math.floor(.024 * SR); for (let i = 0; i < n; i++) { const e = Math.sin(Math.PI * i / n); d[i0 + i] = e * e * Math.sin(2 * Math.PI * 3900 * i / SR) * (.6 + .2 * p); } } this.b.gri = B;
  }

  // ---- voci ----
  voce(bus, B, t, r, v, lato = 1) {
    if (!B || bus.n >= bus.max) return null; const c = this.c, s = c.createBufferSource(), g = c.createGain(); s.buffer = B; s.playbackRate.value = r; g.gain.value = v; s.connect(g); g.connect(bus.p[lato]); bus.n++;
    s.onended = () => { bus.n--; s.onended = null; s.disconnect(); g.disconnect(); }; s.start(t); return { s, g };
  }
  suona(bus, k, m, t, v, lato) { const f = hz(m), b = this.b, N = k === 'k' ? (f < 400 ? b.kb || b.ka : b.ka) : (f < 205 ? b.ba || b.pi : b.pi); return N && this.voce(bus, N.B, t, f / N.f, v, lato); }
  // Si puo suonare? Mentre l'audio si sta ancora svegliando lascia passare solo pochi suoni, per non farli esplodere tutti insieme
  ok() { const c = this.c; if (!c || !this.on || document.hidden) return false; if (c.state === 'running') { this.att = 0; return true; } return ++this.att <= 4; }

  // ---- effetti ----
  clac(q = 0, v = 1) {
    if (!this.ok()) return; const t = this.c.currentTime + Math.max(0, q), salto = t - this.ult; if (salto > 2) this.fila = 0; else if (Math.abs(salto) < .012) return;
    const k = this.fila++, su = 5 * (1 - Math.exp(-k / 9)); let n; do n = Math.floor(Math.random() * 5); while (n === this.nc); this.nc = n; if (t > this.ult) this.ult = t;
    this.voce(this.fx, this.b.clic[n], t, 2 ** ((su + caso(-.45, .45)) / 12), (.56 * v) * caso(.88, 1) * (1 - .25 * Math.min(1, k / 14)), k ? Math.floor(Math.random() * 3) : 1);
  }
  moneta() {
    if (!this.ok()) return; const t = this.c.currentTime, d = t - this.u; if (d < .16) return; this.u = t; this.mon = d < 1.5 ? Math.min(6, (this.mon || 0) + 1) : 0;
    const [r, , a] = this.ton, b = 72 + (r + a) % 12, [x, y] = scelta([[7, 12], [4, 12], [7, 16]]), v = .085 / (1 + this.mon * .3); this.suona(this.fx, 'k', b + x, t, v, 1); this.suona(this.fx, 'k', b + y, t + .075, v * .85, 2);
  }
  festa() {
    if (!this.ok()) return; const t = this.c.currentTime; if (t - this.uf < .7) return; this.uf = t; const [r, , a] = this.ton, b = 60 + (r + a) % 12 - ((r + a) % 12 > 7 ? 12 : 0);
    for (const [m, v] of [[-12, .17], [-5, .1], [4, .085]]) this.suona(this.fx, 'p', b + m, t + (m + 12) * .002, v, 1);
    scelta([[0, 4, 7, 12, 16], [0, 7, 4, 12, 19], [4, 7, 12, 14, 16]]).forEach((m, i) => this.suona(this.fx, 'k', b + 12 + m, t + .05 + i * .105 + caso(0, .012), (.13 + i * .008), i % 3));
    this.suona(this.fx, 'k', b + 24, t + .78, .065, 0); this.suona(this.fx, 'k', b + 31, t + .92, .045, 2); this.suona(this.fx, 'p', b + 7, t + .8, .08, 1);
    const g = this.mus.g.gain; if (this.mu) { g.cancelScheduledValues(t); g.setTargetAtTime(LIV.mus * .15, t, .1); g.setTargetAtTime(LIV.mus, t + 2.2, .9); } this.coda = []; this.tm = Math.max(this.tm, t + 4);
  }
  no() { if (!this.ok()) return; const t = this.c.currentTime; if (t - this.un < .25) return; this.un = t; const b = 53 + (this.ton[0] + this.ton[2]) % 12 % 7; for (const [m, d, v] of [[4, 0, .21], [0, .13, .19]]) { const x = this.suona(this.fx, 'p', b + m, t + d, v, 1); x?.g.gain.setTargetAtTime(0, t + d + .1, .07); } }

  // ---- un passo per fotogramma: prepara, compone, muove le onde ----
  passo(notte) {
    const c = this.c; if (!c) return; if (!this.on) { if (c.state === 'running' && c.currentTime > this.zitto) this.dormi(); return; }
    this.giri = (this.giri || 0) + 1; if (document.hidden) return; if (c.state !== 'running') { if (this.giri % 60 === 0) this.sveglia(); return; }
    if (this.fare.length) { if (this.giri % 5 === 0) this.fare.shift()(); return; }
    const t = c.currentTime; notte = !!notte; if (t >= this.to) this.onda(t, notte); if (t >= this.tv) this.natura(t + .05, notte);
    if (!this.mu) return; if (this.era !== undefined && notte !== this.era && this.coda.length) { const g = this.mus.g.gain; g.cancelScheduledValues(t); g.setTargetAtTime(0, t, .35); g.setTargetAtTime(LIV.mus, t + 1.6, .4); this.coda = []; this.tm = t + 1.8; } if (t >= this.tm) this.frase(t + .1, notte);
    while (this.coda.length && this.coda[0].t < t + .3) { const n = this.coda.shift(); if (n.t > t - .05) this.suona(this.mus, n.k, n.m, Math.max(t, n.t), n.v, n.l); }
  }
  onda(t, notte) {
    const A = this.b.gr.gain, B = this.b.sc.gain, f = caso(.65, 1) * (notte ? .75 : 1) * (this.riva ?? 1), s = caso(2.6, 3.8), P = s + caso(5, 9);
    A.setTargetAtTime(.17 * f, t, s * .45); A.setTargetAtTime(.075, t + s, 2.4); B.setTargetAtTime(.1 * f, t + s * .55, s * .3); B.setTargetAtTime(.014, t + s * 1.25, 1.9); this.to = t + P;
  }
  natura(t, notte) {
    if (notte) { // grilli: gruppi che entrano ed escono piano
      const d = caso(3, 8), x = this.voce(this.amb, this.b.gri, t, caso(.93, 1.07), 0, scelta([0, 2])); if (x) { const v = caso(.035, .08); x.s.loop = true; x.g.gain.setTargetAtTime(v, t, .9); x.g.gain.setTargetAtTime(0, t + d, .7); x.s.stop(t + d + 4); } this.tv = t + d * caso(.7, 1.3) + caso(1, 6); return;
    }
    if (this.amb.n >= 4) { this.tv = t + 2; return; } // uccellini: un solo oscillatore canta tutta la frase
    const c = this.c, o = c.createOscillator(), g = c.createGain(), F = caso(2700, 4100), v = caso(.045, .12), tipo = Math.floor(Math.random() * 3), bus = this.amb; let p = t; g.gain.value = 0;
    const canta = (f1, f2, d, a) => { o.frequency.setValueAtTime(f1, p); o.frequency.exponentialRampToValueAtTime(f2, p + d); g.gain.setValueAtTime(0, p); g.gain.linearRampToValueAtTime(v * a, p + d * .3); g.gain.linearRampToValueAtTime(0, p + d); p += d; };
    for (let r = Math.random() < .4 ? 2 : 1; r--; p += caso(.5, 1.1)) { const n = 2 + Math.floor(Math.random() * 4); if (tipo === 0) for (let i = 0; i < n; i++) { canta(F * 1.16, F * caso(.84, .9), caso(.06, .09), 1 - i * .1); p += caso(.05, .1); } else if (tipo === 1) { canta(F * .82, F * .86, .16, .8); p += .05; canta(F * .72, F * .68, .24, 1); } else { canta(F * .8, F, .11, .7); p += .03; for (let i = 0; i < n + 2; i++) { canta(F * 1.05, F * .95, .042, .75 - i * .07); p += .018; } } }
    o.connect(g); g.connect(bus.p[Math.floor(Math.random() * 3)]); bus.n++; o.onended = () => { bus.n--; o.onended = null; o.disconnect(); g.disconnect(); }; o.start(t); o.stop(p + .05); this.tv = p + caso(3, 12) * (this.rit || 1);
  }
  // Musica: un motivo inventato al momento, ripreso e variato qualche volta, poi silenzio. Ogni tanto cambia tonalita
  frase(t, notte) {
    const nuovo = notte !== this.era; if (nuovo || !this.motivo || this.frasi >= this.cambio) { const L = (notte ? NOTTE : GIORNO).filter(x => x !== this.ton); this.ton = scelta(L); this.era = notte; this.frasi = 0; this.cambio = 6 + Math.floor(Math.random() * 4); this.motivo = null; this.str = Math.random() < (notte ? .75 : .3) ? 'p' : 'k'; }
    if (!this.motivo || this.usi <= 0) { // nuovo motivo: sale, respira, torna a casa
      const n = 3 + Math.floor(Math.random() * 4), M = []; let g = scelta([0, 2, 3]); for (let i = 0; i < n; i++) { M.push({ g, d: i === n - 1 ? 3 : scelta([1, 1, 1, 1.5, 2, .5]) }); const s = Math.random() < .25 ? 2 : 1; g += (Math.random() < (i < n / 2 ? .72 : .25) ? 1 : -1) * s; } this.motivo = M; this.usi = 2 + Math.floor(Math.random() * 3);
    }
    this.usi--; this.frasi++; const [r, s] = this.ton, N = s.length, lo = notte ? 57 : 64, hi = notte ? 76 : 84, bat = (notte ? .86 : .64) * caso(.93, 1.08), sp = scelta([0, 0, 1, -1, 2]), M = this.motivo, V = notte ? .5 : .55, C = [];
    const nota = g => { let m = r + 12 * Math.floor(g / N) + s[(g % N + N) % N]; while (m < lo) m += 12; while (m > hi) m -= 12; return m; };
    let p = t; const bs = scelta([0, 0, 0, 2, 3]) % N, bm = (r + s[bs]) % 12 + 36 + ((r + s[bs]) % 12 < 7 ? 12 : 0);
    if (Math.random() < .8) { C.push({ t: p, k: 'p', m: bm, v: V * .6, l: 1 }); if (Math.random() < .55) C.push({ t: p + bat * 2, k: 'p', m: bm + 7 - (s.includes((s[bs] + 7) % 12) ? 0 : 7), v: V * .3, l: 1 }); p += scelta([0, bat, bat * 2]); }
    M.forEach((x, i) => { const ul = i === M.length - 1, v = V * (.62 + .38 * Math.sin(Math.PI * (i + .6) / M.length)) * caso(.85, 1); if (ul || i === 0 || Math.random() > .16) { const g = ul && Math.random() < .6 ? scelta([0, 0, N - 2]) : x.g + sp, m = nota(g); C.push({ t: p + caso(0, .02), k: this.str, m, v, l: i % 2 ? 2 : 1 }); if (x.d >= 1.5 && Math.random() < .3) { const a = nota(g - 2); if (a < m) C.push({ t: p + caso(.01, .04), k: 'p', m: a, v: v * .5, l: 0 }); } if (ul && Math.random() < .3) C.push({ t: p + bat * 1.5, k: 'k', m: m + 12, v: v * .3, l: 0 }); } p += x.d * bat; });
    this.coda = this.coda.concat(C).sort((a, b) => a.t - b.t); this.tm = p + (Math.random() < .2 ? caso(14, 24) : notte ? caso(6, 12) : caso(4, 9));
  }
}
