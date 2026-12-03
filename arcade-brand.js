/* ══════════════════════════════════════════════════════════════════
   GOSTAR ARCADE — brand layer for the game pages
   • A short branded loading screen while the game loads (gone as soon as
     the page is ready; never longer than 2.5 s; no motion with reduced motion).
   • The Gostar Arcade logo above each game's own title on its start screen.
   • Favicon and app icon.
   Changes no game rules, scores or saving.
   ══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var d = document;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var css =
    '#ga-load{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 40%,rgba(255,45,155,.22),#0B0F2A 60%);transition:opacity .35s ease}' +
    '#ga-load.out{opacity:0;pointer-events:none}' +
    '#ga-load .in{display:grid;justify-items:center;gap:18px;width:min(78vw,360px)}' +
    '#ga-load img{width:100%;height:auto}' +
    '#ga-load .bar{width:70%;height:6px;border-radius:6px;background:rgba(255,255,255,.12);overflow:hidden}' +
    '#ga-load .bar i{display:block;height:100%;width:40%;border-radius:6px;background:linear-gradient(90deg,#FF2D9B,#00DFFF);animation:gaBar 1.1s ease-in-out infinite}' +
    '#ga-load .lbl{font:900 .75rem/1 system-ui,Arial,sans-serif;letter-spacing:.3em;color:#FFD734}' +
    '@keyframes gaBar{0%{transform:translateX(-110%)}100%{transform:translateX(260%)}}' +
    '@media (prefers-reduced-motion:reduce){#ga-load .bar i{animation:none;width:100%}#ga-load{transition:none}}' +
    '.ga-game-logo{display:block;height:44px;width:auto;margin:0 auto 6px}' +
    '.ga-game-head{display:grid;justify-items:center;gap:12px;margin:0 auto 16px;width:min(86vw,360px)}' +
    '.ga-game-cover{width:100%;height:auto;border-radius:16px;box-shadow:0 12px 34px -12px rgba(255,45,155,.55)}' +
    '@media (max-width:420px){.ga-game-logo{height:36px}}';
  var st = d.createElement('style'); st.textContent = css; (d.head || d.documentElement).appendChild(st);

  function icon(rel, href, type, sizes) {
    var l = d.createElement('link'); l.rel = rel; l.href = href; if (type) l.type = type; if (sizes) l.sizes = sizes; d.head.appendChild(l);
  }

  var lang = 'es'; try { if (localStorage.getItem('rs-lang') === 'en') lang = 'en'; } catch (e) {}
  var shown = Date.now();
  function loader() {
    if (d.getElementById('ga-load') || !d.body) return;
    var o = d.createElement('div'); o.id = 'ga-load'; o.setAttribute('role', 'status'); o.setAttribute('aria-label', lang === 'en' ? 'Loading' : 'Cargando');
    o.innerHTML = '<div class="in"><img src="brand/' + (reduce ? 'gostar-arcade-centered.svg' : 'gostar-arcade-intro.svg') + '" alt="Gostar Arcade">' +
      '<div class="bar"><i></i></div><div class="lbl">' + (lang === 'en' ? 'LOADING' : 'CARGANDO') + '</div></div>';
    d.body.appendChild(o);
  }
  function hide() {
    var o = d.getElementById('ga-load'); if (!o) return;
    var wait = Math.max(0, (reduce ? 150 : 700) - (Date.now() - shown));
    setTimeout(function () { o.classList.add('out'); setTimeout(function () { o.remove(); }, 400); }, wait);
  }
  function header() {
    if (d.querySelector('.ga-game-logo')) return;
    var img = d.createElement('img'); img.className = 'ga-game-logo'; img.src = 'brand/gostar-arcade-header.svg'; img.alt = 'Gostar Arcade';
    var t = d.querySelector('.vrr-logo');            // the game's own big title on its start screen
    if (t) { t.parentNode.insertBefore(img, t); return; }
    // Start screens without a big title (Echo, Flash Find): logo + the game's cover above the player line.
    var who = d.querySelector('.jg-como'); if (!who) return;
    var page = location.pathname.split('/').pop(), cover = null, G = (window.ARCADE || {}).GAMES || {};
    Object.keys(G).forEach(function (k) { if (G[k].page === page) cover = G[k].cover; });
    var box = d.createElement('div'); box.className = 'ga-game-head'; box.appendChild(img);
    if (cover) { var c = d.createElement('img'); c.className = 'ga-game-cover'; c.src = cover; c.alt = ''; box.appendChild(c); }
    who.parentNode.insertBefore(box, who);
  }
  function ready() {
    icon('icon', 'brand/favicon.svg', 'image/svg+xml');
    icon('apple-touch-icon', 'brand/png/apple-touch-icon.png', null, '180x180');
    header();
  }
  /* Language guard: a few labels in older game code ignore the chosen language. Only these exact labels are
     swapped, wherever and whenever a game writes them; nothing else on the page is touched. */
  var FIX = { es: { 'Score': 'Puntos', 'SCORE': 'PUNTOS', 'Best': 'Récord', 'BEST': 'RÉCORD', 'Left': 'Quedan', 'LEFT': 'QUEDAN',
                    '▶ START': '▶ EMPEZAR', '← BACK': '← ATRÁS', '← Back': '← Atrás', 'Level': 'Nivel', 'LEVEL': 'NIVEL',
                    'Streak': 'Racha', 'STREAK': 'RACHA', 'Sequence': 'Secuencia', 'SEQUENCE': 'SECUENCIA', 'Pattern': 'Patrón', 'PATTERN': 'PATRÓN',
                    'Timer': 'Tiempo', 'TIMER': 'TIEMPO', '← HOME': '← INICIO', 'SETTINGS': 'AJUSTES', "LET'S GO": '¡VAMOS!', 'HOW TO PLAY': 'CÓMO JUGAR',
                    'PREVIEW': 'VISTA PREVIA', 'Play again': 'Jugar otra vez', 'Next Player': 'Siguiente jugador' } };
  FIX.en = {}; Object.keys(FIX.es).forEach(function (k) { FIX.en[FIX.es[k]] = k; });
  function fixText(root) {
    var map = FIX[lang]; if (!root) return;
    var w = d.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) {
      var t = n.nodeValue, k = t.trim();
      if (k && Object.prototype.hasOwnProperty.call(map, k)) n.nodeValue = t.replace(k, map[k]);
    }
  }
  function guard() {
    fixText(d.body);
    if (window.MutationObserver) new MutationObserver(function (ms) {
      try { lang = localStorage.getItem('rs-lang') === 'en' ? 'en' : 'es'; } catch (e) {}
      ms.forEach(function (m) { if (m.type === 'characterData') fixText(m.target.parentNode); else m.addedNodes.forEach(function (x) { fixText(x.nodeType === 3 ? x.parentNode : x); }); });
    }).observe(d.body, { subtree: true, childList: true, characterData: true });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', guard); else guard();

  if (d.body) loader(); else d.addEventListener('DOMContentLoaded', loader);
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', ready); else ready();
  if (d.readyState === 'complete') hide(); else addEventListener('load', function () { header(); hide(); });
  setTimeout(header, 600);                          // the player line is added by jugador.js after load
  setTimeout(hide, 2500);                           // never block play
})();
