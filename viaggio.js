// La barca tra un'isola e l'altra. Sta fuori da tutto il resto: si vede subito, anche mentre il gioco si prepara, e continua da dov'era quando la pagina cambia.
(function () {
  var K = 'mattonia-viaggio', $ = function (i) { return document.getElementById(i); };
  function leggi() { try { var v = JSON.parse(sessionStorage.getItem(K)); return v && v.t && Date.now() - v.t < 120000 && Date.now() >= v.t ? v : null; } catch (e) { return null; } }
  function metti(v) { try { v ? sessionStorage.setItem(K, JSON.stringify(v)) : sessionStorage.removeItem(K); } catch (e) { } }
  function b(x, y, w, h, c, r) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r == null ? 1.2 : r) + '" fill="' + c + '"/>'; }
  function bot(x, y, n, c) { for (var s = '', i = 0; i < n; i++) s += b(x + 2 + i * 8, y - 2.4, 4.6, 3, c, 1); return s; }
  // barca di mattoncini
  function barca() {
    var R = '#c7202a', r = '#a5161f', W = '#f6f2e8', G = '#f6be1e';
    return '<g>' + b(40.6, -46, 2.6, 60, '#74492a', 1) + '<g class="vgv">' + b(45, -40, 10, 7.4, W) + b(45, -32, 18, 7.4, G) + b(45, -24, 26, 7.4, W) + b(45, -16, 33, 7.4, G) + b(45, -8, 38, 7.4, W) + '</g>' + b(28, -44, 11.5, 6.5, R, 1) +
      b(6, 4, 24, 12, W) + bot(6, 4, 3, W) + b(10, 7, 6.5, 6, '#7fc4e4', 1.5) + b(20, 7, 6.5, 6, '#7fc4e4', 1.5) +
      b(-2, 15.5, 92, 5, W) + b(0, 20, 88, 7.5, R) + b(5, 27, 79, 7, r) + b(11, 33.5, 68, 6, R) + bot(60, 15.5, 3, W) +
      '<g>' + b(33.5, 5.5, 6, 5.5, '#f1c9a5', 1.5) + b(33, 3.5, 7, 3, '#3a2416', 1) + b(32.5, 11, 8, 5, '#1b62b8', 1) + '</g></g>';
  }
  function onda(y, c, s) { for (var d = '', i = 0; i < 26; i++) d += b(i * 40, y, 22, 4, s, 2) + b(i * 40 + 26, y + 11 + i % 3 * 4, 12, 3, s, 1.5); return b(-40, y + 2, 1120, 400, c, 0) + d; }
  function meta() { // l'isola là in fondo: gradini verdi, casette, un faro
    var s = b(-96, 0, 210, 7, '#f0d693', 2) + b(-84, -8, 184, 9, '#62b94c', 2) + b(-70, -16, 92, 9, '#57a946', 2) + b(-58, -24, 60, 9, '#4c9c40', 2) + b(-46, -32, 38, 9, '#8a9a6a', 2) + b(-37, -40, 20, 9, '#a39d92', 2);
    s += b(18, -19, 15, 12, '#f2d58c') + b(16, -24, 19, 6, '#c8553d') + b(39, -23, 13, 16, '#9cc5b4') + b(37, -28, 17, 6, '#35596b') + b(58, -18, 14, 11, '#f0b7a4') + b(56, -23, 18, 6, '#6d3a2e');
    s += '<g class="vgf">' + b(22, -15, 4, 4, '#ffe08a', .6) + b(44, -18, 4, 4, '#ffe08a', .6) + b(63, -14, 4, 4, '#ffe08a', .6) + '</g>';
    return s + b(84, -36, 9, 29, '#fff') + b(84, -29, 9, 6, '#c7202a', 0) + b(84, -17, 9, 6, '#c7202a', 0) + b(82, -40, 13, 4.5, '#252a31') + b(85, -46, 7, 6, '#ffe08a') + b(83, -49, 11, 4, '#c7202a');
  }
  function nuvola(x, y, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + b(0, 0, 66, 12, '#fff', 3) + b(12, -10, 40, 12, '#fff', 3) + bot(16, -10, 4, '#fff') + '</g>'; }
  var CSS = '#vgg{position:fixed;inset:0;z-index:30;overflow:hidden;background:linear-gradient(#6fc3ee,#c9edf9 58%);opacity:1;transition:opacity .9s;color:#fff;touch-action:none}#vgg.en{animation:vge .5s both}#vgg.via{opacity:0;pointer-events:none}@keyframes vge{from{opacity:0}}#vgg svg{position:absolute;left:50%;top:50%;width:max(100vw,1150px);height:auto;transform:translate(-50%,-50%);overflow:visible;aspect-ratio:1000/1000}#vgg.to svg{transform:translate(-50%,-50%) scaleX(-1)}' +
    '#vgg .vt{position:absolute;left:24px;right:24px;top:calc(13vh + env(safe-area-inset-top,0px));text-align:center;text-shadow:0 2px 0 #0e3f6366,0 0 18px #0e3f6355}#vgg .vt span{display:block;font-size:19px;font-weight:500}#vgg .vt b{display:block;font-size:clamp(32px,9vw,56px);line-height:1.08;font-weight:600;margin-top:4px;overflow-wrap:anywhere}' +
    '#vgg .vgb{animation:vgb 11s cubic-bezier(.16,.72,.3,1) both;animation-delay:var(--d)}@keyframes vgb{from{transform:translateX(-190px)}to{transform:translateX(-2px)}}#vgg .vgo{animation:vgo 2.6s ease-in-out infinite alternate;transform-origin:44px 24px;animation-delay:var(--d)}@keyframes vgo{from{transform:translateY(-2px) rotate(-2.2deg)}to{transform:translateY(3px) rotate(2.4deg)}}' +
    '#vgg .vg1,#vgg .vg2,#vgg .vg3{animation:vgw 5s linear infinite;animation-delay:var(--d)}#vgg .vg2{animation-duration:3.6s}#vgg .vg3{animation-duration:2.6s}@keyframes vgw{to{transform:translateX(-40px)}}#vgg .vgn{animation:vgn 40s linear infinite alternate;animation-delay:var(--d)}@keyframes vgn{to{transform:translateX(-90px)}}#vgg .vgi{animation:vgi 11s cubic-bezier(.16,.72,.3,1) both;animation-delay:var(--d);transform-origin:0 0}@keyframes vgi{from{transform:translateX(46px) scale(.66)}to{transform:translateX(0) scale(.98)}}#vgg .vgv{transform-origin:45px -10px;animation:vgv 2.1s ease-in-out infinite alternate}@keyframes vgv{to{transform:scaleX(.9)}}#vgg .vgf{opacity:0}' +
    '#vgg.no{background:linear-gradient(#0a1230,#2b3a78 60%)}#vgg.no .vgs{fill:#f3efdc}#vgg.no .vgk{opacity:.18}#vgg.no .vgm{filter:brightness(.56) saturate(.9)}#vgg.no .vgf{opacity:1}#vgg.no .vgi .vgq,#vgg.no .vgo{filter:brightness(.62)}' +
    '#vgg .bt{position:absolute;left:50%;bottom:calc(40px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);width:min(300px,80vw);color:#17243a}';
  var el = null, skip = null;
  function mostra(v, entra) {
    if (el) el.remove(); if (!$('vgcss')) { var c = document.createElement('style'); c.id = 'vgcss'; c.textContent = CSS; document.head.appendChild(c); }
    el = document.createElement('div'); el.id = 'vgg'; el.className = (v.torna ? 'to ' : '') + (v.notte ? 'no ' : '') + (entra ? 'en' : ''); el.style.setProperty('--d', -(Date.now() - v.t) / 1000 + 's');
    el.innerHTML = '<svg viewBox="0 0 1000 1000" aria-hidden="true"><circle class="vgs" cx="612" cy="398" r="27" fill="#fff3c4"/><g class="vgn vgk">' + nuvola(300, 420, .9) + nuvola(560, 372, .62) + nuvola(760, 445, 1) + nuvola(120, 380, .7) + nuvola(930, 400, .8) + '</g><g class="vgm vg1">' + onda(520, '#2b93bd', '#4fb0d3') + '</g><g transform="translate(588 522)"><g class="vgi"><g class="vgq">' + meta() + '</g></g></g><g class="vgm vg2">' + onda(541, '#1f7fae', '#4aa9cf') + '</g><g transform="translate(396 532)"><g class="vgb"><g class="vgo">' + barca() + '</g></g></g>' + [[566, 1.25, 'vg3', '#15699a', '#3690bb'], [612, 1.8, 'vg2', '#115d8c', '#2c83b0'], [690, 2.6, 'vg3', '#0e527e', '#2374a0'], [806, 3.7, 'vg1', '#0b466d', '#1b658f']].map(function (o) { return '<g class="vgm" transform="scale(' + o[1] + ')"><g class="' + o[2] + '">' + onda(o[0] / o[1], o[3], o[4]) + '</g></g>'; }).join('') + '</svg>';
    var t = document.createElement('div'); t.className = 'vt'; var s = document.createElement('span'), n = document.createElement('b'); s.textContent = v.torna ? 'Si torna a casa' : 'In barca verso'; n.textContent = v.nome || ''; t.appendChild(s); t.appendChild(n); el.appendChild(t); el.onclick = function () { if (skip) skip(); }; (document.body || document.documentElement).appendChild(el);
  }
  window.viaggio = {
    // parte: la barca entra in scena. Torna una promessa: dopo un attimo (o con un tocco) si può cambiare pagina
    parti: function (v) { v.t = Date.now(); metti(v); mostra(v, 1); return new Promise(function (r) { skip = r; setTimeout(r, 1100); }); },
    fine: function () { metti(null); if (!el) return; var e = el; el = null; e.classList.add('via'); setTimeout(function () { e.remove(); }, 950); },
    annulla: function () { metti(null); if (el) el.remove(); el = null; },
    casa: null, // se qualcosa non va, chi sa come si torna
    male: function () { if (!el) return false; metti(null); if (window.viaggio.casa) { window.viaggio.casa(); return true; } location.reload(); return true; }
  };
  var v = leggi(); metti(null); if (v) { mostra(v); setTimeout(function () { if (!el) return; var q = document.createElement('button'); q.className = 'bt'; q.textContent = 'Torna a casa'; q.onclick = function () { window.viaggio.male(); }; el.appendChild(q); }, 30000); }
})();
