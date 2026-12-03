/* ══════════════════════════════════════════════════════════════════
   GOSTAR ARCADE — Quick Play (preview)
   Players no longer have to finish Tempo before the other speed games.
   On the start screen: Easy 40 · Normal 60 · Fast 90 · Custom.
   • A chip sets the speed for this visit (sessionStorage 'ga-quick-bpm').
   • Without a chip, the player's own Tempo speed is used, as before
     (Personal Tempo — the "Play Tempo" link stays).
   • Custom opens the existing − / + speed box at 60.
   • Institutional players (MOVIL.inst) are untouched: no chips, same rules.
   The games call gaQuick() from their speed check; nothing is saved to the
   database by this file and no license or device behaviour changes.
   ══════════════════════════════════════════════════════════════════ */
(function () {
  var KEY = 'ga-quick-bpm', LEVELS = [['easy', 40], ['normal', 60], ['fast', 90]];
  function inst() { return !!(window.MOVIL && MOVIL.inst); }
  window.gaQuick = function () {
    if (inst()) return 0;
    try { var v = parseInt(sessionStorage.getItem(KEY), 10); return v > 0 ? v : 0; } catch (e) { return 0; }
  };
  var T = {
    es: { t: 'JUEGO RÁPIDO', easy: 'Fácil', normal: 'Normal', fast: 'Rápido', custom: 'A tu gusto', note: 'O juega Tempo para tu velocidad personal.' },
    en: { t: 'QUICK PLAY', easy: 'Easy', normal: 'Normal', fast: 'Fast', custom: 'Custom', note: 'Or play Tempo for your personal speed.' }
  };
  function lang() { try { return localStorage.getItem('rs-lang') === 'en' ? 'en' : 'es'; } catch (e) { return 'es'; } }
  function set(v) {
    try { if (v) sessionStorage.setItem(KEY, String(v)); else sessionStorage.removeItem(KEY); } catch (e) {}
    paint();
    if (typeof window.refreshBox === 'function') window.refreshBox(true);
  }
  var row;
  function paint() {
    if (!row) return;
    var t = T[lang()], cur = window.gaQuick();
    row.querySelector('.qp-t').textContent = t.t;
    row.querySelector('.qp-n').textContent = t.note;
    Array.prototype.forEach.call(row.querySelectorAll('button'), function (b) {
      var k = b.getAttribute('data-k'), v = +b.getAttribute('data-v');
      b.textContent = t[k] + (v ? ' · ' + v : '');
      b.setAttribute('aria-pressed', String(k === 'custom' ? (cur > 0 && LEVELS.every(function (l) { return l[1] !== cur; })) : cur === v));
    });
  }
  function build() {
    if (inst() || row) return;
    var anchor = document.getElementById('goRS'); if (!anchor) return;
    row = document.createElement('div'); row.className = 'qp-row'; row.setAttribute('role', 'group');
    row.innerHTML = '<div class="qp-t"></div><div class="qp-b">' +
      LEVELS.map(function (l) { return '<button type="button" data-k="' + l[0] + '" data-v="' + l[1] + '"></button>'; }).join('') +
      '<button type="button" data-k="custom" data-v="0"></button></div><div class="qp-n"></div>';
    anchor.parentNode.insertBefore(row, anchor);
    row.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var k = b.getAttribute('data-k');
      if (k === 'custom') { set(window.gaQuick() || 60); var i = document.getElementById('bpmInput'); if (i) setTimeout(function () { i.focus(); i.select && i.select(); }, 0); }
      else set(+b.getAttribute('data-v'));
    });
    var st = document.createElement('style');
    st.textContent = '.qp-row{margin:14px auto 6px;max-width:420px;text-align:center}' +
      '.qp-t{font:800 .78rem/1 system-ui,sans-serif;letter-spacing:3px;color:#FFD734;margin-bottom:8px}' +
      '.qp-b{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}' +
      '.qp-b button{min-height:48px;border-radius:14px;border:2px solid #00DFFF;background:#0B0F2A;color:#fff;font:800 .85rem system-ui,sans-serif;cursor:pointer;padding:6px 4px}' +
      '.qp-b button[aria-pressed="true"]{background:#00DFFF;color:#0B0F2A}' +
      '.qp-b button:focus-visible{outline:3px solid #FFD734;outline-offset:2px}' +
      '.qp-n{margin-top:8px;font-size:.85rem;color:#9aa3c7}';
    document.head.appendChild(st);
    paint();
    new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-lang]')) setTimeout(paint, 0); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
