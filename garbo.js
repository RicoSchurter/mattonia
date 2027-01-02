// Garbo: piccoli movimenti dell'interfaccia. Le monete contano, i pannelli salgono morbidi, i pulsanti rispondono al dito.
const ico = p => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#000' stroke-width='2.1' stroke-linecap='round' stroke-linejoin='round'>${p}</svg>`)}")`;
const MATTONE = ico("<path d='M3 10h18v9H3zM6 10V6.5h4V10M14 10V6.5h4V10'/>"), OCCHIO = ico("<path d='M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z'/><circle cx='12' cy='12' r='2.8'/>"), BUSTA = ico("<path d='M6 3.5h12v17H6zM6 7.5h12M12 11l1.2 2.3 2.5.4-1.8 1.8.4 2.5-2.3-1.2-2.3 1.2.4-2.5-1.8-1.8 2.5-.4z'/>");
const s = document.createElement('style'); s.id = 'garbo'; s.textContent = `
#barra .gb{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;line-height:1.1;transition:transform .12s,box-shadow .12s}
#barra .gb::before{content:"";width:25px;height:25px;background:currentColor;-webkit-mask:var(--i) center/contain no-repeat;mask:var(--i) center/contain no-repeat}
#costruisci{--i:${MATTONE}}#vistab{--i:${OCCHIO}}#busta{--i:${BUSTA}}#barra .gb.r{flex-direction:row;gap:10px}#barra .gb.r::before{width:28px;height:28px}
.cassa,#fel,.ora,#rich,#posa,#mon,#chi{box-shadow:0 4px 0 #0b1d3a22,0 10px 24px #0b1d3a1c}.pil{box-shadow:0 4px 14px #0b1d3a33}
.cassa,#fel,.ora,.pil,.cp,.sch,.bt,.pf button,#rich,.pal,.tab button,#x,.mn{transition:transform .14s cubic-bezier(.3,1.6,.6,1),background-color .16s,box-shadow .16s,color .16s}
.cp:active,.pf button:active:not(:disabled),.pal:active,.tab button:active,#x:active{transform:scale(.94)}.cassa:active,.ora:active{transform:translateY(2px)}.mn:active{transform:translateX(3px)}
.cp.on{box-shadow:0 3px 0 #0b1d3a33}#gru .cp.on{box-shadow:0 3px 0 #0d3f7a55}
#fel u,#rich u,.br u,.mg u{box-shadow:inset 0 1px 2px #0b1d3a1f}
body.cos #pan{animation:gSu .3s cubic-bezier(.2,.9,.3,1)}body.pos #posa,body.mon #mon,body.int #int{animation:gSu2 .28s cubic-bezier(.2,.9,.3,1)}
@keyframes gSu{from{transform:translateY(60%)}}@keyframes gSu2{from{transform:translateY(40px);opacity:0}}
#foglio{transition:transform .34s cubic-bezier(.2,.9,.3,1)}
body:has(#foglio.su) #avviso{top:calc(130px + var(--st))}
.m{transition:transform .2s}.m.piu{animation:gMon .5s}@keyframes gMon{35%{transform:scale(1.18) rotate(-12deg)}70%{transform:scale(.96) rotate(5deg)}}
`; document.body.append(s);
// il numero delle monete sale o scende contando, e si ferma sempre sulla cifra esatta
let vis = null, meta = 0, giro = 0; export function conta(e, v, fmt) {
  if (vis === null || document.hidden) { vis = meta = v; e.textContent = fmt(v); return; } if (Math.abs(v - meta) < .5) { if (!giro) { vis = v; e.textContent = fmt(v); } meta = v; return; }
  const su = v - meta > 15, da = vis, t0 = performance.now(), d = Math.min(700, 260 + Math.abs(v - vis) * 2); meta = v; if (su) { const m = e.closest('.cassa')?.querySelector('.m'); if (m) { m.classList.remove('piu'); void m.offsetWidth; m.classList.add('piu'); } }
  cancelAnimationFrame(giro); const f = t => { const k = Math.min(1, Math.max(0, (t - t0) / d)), q = 1 - (1 - k) ** 3; vis = da + (meta - da) * q; e.textContent = fmt(k < 1 ? vis : meta); giro = k < 1 ? requestAnimationFrame(f) : 0; }; giro = requestAnimationFrame(f);
}
