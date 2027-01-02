// Un solo cartellino alla volta. Ordine: evento da guardare, poi strisce, poi sogno o richiesta (il consiglio prende il suo posto da solo).
// Chi aspetta resta nascosto e riappare con calma qualche secondo dopo.
const H = document.documentElement, $ = i => document.getElementById(i), su = i => { const e = $(i); return !!e && !e.hidden; };
const s = document.createElement('style'); s.textContent = `html.tur1 :is(#zcard,#rich,#slot,#cart),html.tur2 :is(#rich,#slot,#cart),html:has(#cart.su) :is(#rich,#slot),html:has(#evg:not([hidden])) #rzg{display:none!important}
html.ninna :is(#zcard,#rzg,#cart),html.scena #rzg{display:none!important}
body:not(.giu) :is(#evg,#rzg){left:50%!important;transform:translateX(-50%)!important;bottom:calc(98px + var(--sb))!important;max-width:min(440px,calc(100vw - 24px))!important}
@media (orientation:landscape) and (min-width:900px) and (min-height:521px){#posa,#prec,#mon{left:auto!important;right:16px;width:min(440px,42vw);margin:0}html #foglio{left:auto;right:16px;max-height:calc(100% - 120px);transform:translate(0,110%)}html #foglio.su{transform:none}body:has(#foglio.su) :is(#rich,#slot,#barra){visibility:hidden}}
#posa:has(#colori:not([hidden])) :is(#qua,#sta){display:none!important}#posa #colori .bt{min-height:46px}#colori{margin-top:8px}`; document.head.append(s);
let t1 = -1e9, t2 = -1e9;
// chiamata più volte al secondo
export function turno() { const t = performance.now(); if (su('evg') || su('rzg')) t1 = t; if (su('zcard')) t2 = t; else if (t - t1 > 5000 && H.classList.contains('tur1')) t2 = t - 2500; H.classList.toggle('tur1', t - t1 < 5000); H.classList.toggle('tur2', t - t2 < 4000); }
export const occupato = () => H.classList.contains('tur1');
// la cartolina arriva solo quando non c'è nient'altro da leggere
export const libero = () => !(H.classList.contains('tur1') || H.classList.contains('tur2') || su('slot'));
// con un foglio aperto su una cosa, la vista sale quanto basta: la cosa resta al centro di quello che si vede
export function spazio(una) { const f = $('foglio'); if (!f.classList.contains('su') || !una && !f.querySelector('.tvp')) return una ? .15 : 0; if (innerWidth > innerHeight) return 0; const h = Math.min(.78, f.offsetHeight / innerHeight), a = 62 / innerHeight; return Math.max(.1, Math.min(.34, .5 - (a + 1 - h) / 2)); }
