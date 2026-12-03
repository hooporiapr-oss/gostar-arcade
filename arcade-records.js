/* ══════════════════════════════════════════════════════════════════
   GOSTAR ARCADE — personal bests and achievements (this device only)

   Every game already saves each finished run to its own board. This
   file listens for those saves (it never changes or blocks them) and
   keeps a small record on the device: plays, personal best and last
   result per game, plus achievements. Nothing new is sent anywhere.

   Loaded by the lobby (dynamic-hub.html) and by each game page.
   window.ARCADE exposes the games, the records and the achievements.
   ══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var KEY = 'ga-records-v1';

  // The arcade's games: id → names, category, page, and how a run is scored.
  var GAMES = {
    tempo:    { es: 'Tempo',       en: 'Tempo',       cat: 'speed',  page: 'vr-reaction-speed.html', cover: 'covers/tempo.svg', metric: 'pts',
                d: { es: 'Toca o desliza a tu propio ritmo. Todo juego arranca a tu tempo.', en: 'Tap or swipe at your own beat. Every game starts at your tempo.' } },
    reactific:{ es: 'Reactific',   en: 'Reactific',   cat: 'speed',  page: 'vr-reactific.html', cover: 'covers/reactific.svg', metric: 'pts',
                d: { es: 'Solo el rojo. Rápido y sin fallar.', en: 'Red only. Fast and clean.' } },
    swipe:    { es: 'Swipe It',    en: 'Swipe It',    cat: 'speed',  page: 'vr-swipe-it.html', cover: 'covers/swipe.svg', metric: 'hits',
                d: { es: 'Una flecha destella: deslízala hacia donde apuntó.', en: 'An arrow flashes: swipe it the way it pointed.' } },
    zona:     { es: 'Zona',        en: 'Zona',        cat: 'zones',  page: 'vr-zona.html', cover: 'covers/zona.svg', metric: 'hits',
                d: { es: 'La zona 2-1-2 se enciende a tu ritmo. Toca a tiempo.', en: 'The 2-1-2 zone lights up on your beat. Tap in time.' } },
    zonaroja: { es: 'Zona Roja',   en: 'Zona Roja',   cat: 'zones',  page: 'vr-zona-roja.html', cover: 'covers/zonaroja.svg', metric: 'hits',
                d: { es: 'Toca solo el rojo. Cualquier otro color te cuesta.', en: 'Tap only the red. Any other color costs you.' } },
    encadena: { es: 'Encadena',    en: 'Encadena',    cat: 'chains', page: 'vr-encadena.html', cover: 'covers/encadena.svg', metric: 'level',
                d: { es: 'Mira la cadena y repítela. Cada ronda suma uno.', en: 'Watch the chain, repeat it. Every round adds one.' } },
    echo:     { es: 'Eco',         en: 'Echo',        cat: 'chains', page: 'dynamic-memory-recall.html', cover: 'covers/echo.svg', metric: 'level',
                d: { es: 'Repite la secuencia. Cada nivel es más larga.', en: 'Repeat the sequence. Every level gets longer.' } },
    flash:    { es: 'Flash Find',  en: 'Flash Find',  cat: 'chains', page: 'dynamic-memory-recognition.html', cover: 'covers/flash.svg', metric: 'level',
                d: { es: 'Encuentra lo que cambió antes que nadie.', en: 'Find what changed before anyone else.' } }
  };
  var CATS = {
    speed:  { es: 'Velocidad', en: 'Speed' },
    zones:  { es: 'Zonas',     en: 'Zones' },
    chains: { es: 'Cadenas',   en: 'Chains' }
  };

  // Which arcade game a saved run belongs to, from the board and the run's game key.
  function gameOf(table, row) {
    var k = String(row.game_key || '');
    if (table === 'vr_reaction_speed_standings') return 'tempo';
    if (table === 'vr_reactific_standings') return 'reactific';
    if (table === 'dynamic_memory_quarter_standings') return k === 'recall' ? 'echo' : k === 'recognition' ? 'flash' : null;
    if (table === 'vr_mobile_standings') {
      if (k.indexOf('zona-roja') === 0) return 'zonaroja';
      if (k.indexOf('zona') === 0) return 'zona';
      if (k.indexOf('encadena') === 0) return 'encadena';
      if (k === 'swipe-it') return 'swipe';
      if (k === 'home-base') return 'tempo';
    }
    return null;
  }
  // The number a run is judged by: higher is always better.
  function valueOf(row) {
    if (row.level != null) return +row.level || 0;
    if (row.level_achieved != null) return +row.level_achieved || 0;
    if (row.hits != null) return +row.hits || 0;
    if (row.score != null) return +row.score || 0;
    if (row.bpm != null) return +row.bpm || 0;
    return 0;
  }

  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {} } catch (e) { return {} } }
  function save(r) { try { localStorage.setItem(KEY, JSON.stringify(r)) } catch (e) {} }
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate() }

  function record(table, row) {
    var id = gameOf(table, row); if (!id) return;
    var r = load(); r.games = r.games || {}; r.days = r.days || {};
    var g = r.games[id] || { plays: 0, best: 0 };
    var v = valueOf(row);
    g.plays += 1; g.last = v; g.at = Date.now();
    if (v > g.best) { g.best = v; g.newBest = true } else g.newBest = false;
    if (row.misses === 0 && (+row.hits || 0) > 0) g.perfect = true;
    r.games[id] = g; r.days[today()] = 1; r.total = (r.total || 0) + 1;
    save(r);
  }

  // Watch the games' own saves. The request goes out exactly as the game built it.
  var BOARDS = /\/rest\/v1\/(vr_mobile_standings|vr_reaction_speed_standings|vr_reactific_standings|dynamic_memory_quarter_standings)(\?|$)/;
  if (window.fetch) {
    var realFetch = window.fetch;
    window.fetch = function (url, opts) {
      try {
        var u = typeof url === 'string' ? url : (url && url.url) || '';
        var m = BOARDS.exec(u);
        if (m && opts && String(opts.method || '').toUpperCase() === 'POST' && typeof opts.body === 'string') {
          var body = JSON.parse(opts.body);
          (Array.isArray(body) ? body : [body]).forEach(function (row) { if (row && typeof row === 'object') record(m[1], row) });
        }
      } catch (e) { /* a record we cannot read is simply not counted */ }
      return realFetch.apply(this, arguments);
    };
  }

  // Achievements: each is a test on the device record.
  function played(r) { return Object.keys(r.games || {}).filter(function (k) { return GAMES[k] && r.games[k].plays > 0 }) }
  function bestLevel(r) { var b = 0; ['encadena', 'echo', 'flash'].forEach(function (k) { var g = (r.games || {})[k]; if (g && g.best > b) b = g.best }); return b }
  function streak(r) {
    var n = 0, d = new Date();
    for (;;) { var k = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); if (!(r.days || {})[k]) break; n++; d.setDate(d.getDate() - 1) }
    return n;
  }
  var ACH = [
    { id: 'first',    icon: '★', es: 'Primera partida',   en: 'First game',        des: 'Juega cualquier juego.',             den: 'Play any game.',                 test: function (r) { return (r.total || 0) >= 1 } },
    { id: 'ten',      icon: '10', es: 'Diez partidas',    en: 'Ten games',         des: 'Completa 10 partidas.',              den: 'Finish 10 games.',               test: function (r) { return (r.total || 0) >= 10 } },
    { id: 'fifty',    icon: '50', es: 'Cincuenta',        en: 'Fifty',             des: 'Completa 50 partidas.',              den: 'Finish 50 games.',               test: function (r) { return (r.total || 0) >= 50 } },
    { id: 'speed',    icon: '⚡', es: 'Velocista',        en: 'Speedster',         des: 'Juega los 3 juegos de velocidad.',   den: 'Play all 3 speed games.',        test: function (r) { return ['tempo', 'reactific', 'swipe'].every(function (k) { return (r.games || {})[k] }) } },
    { id: 'zones',    icon: '◎', es: 'Dueño de la zona',  en: 'Zone owner',        des: 'Juega Zona y Zona Roja.',            den: 'Play Zona and Zona Roja.',       test: function (r) { return (r.games || {}).zona && (r.games || {}).zonaroja } },
    { id: 'chains',   icon: '⛓', es: 'Eslabón',          en: 'Chain link',        des: 'Juega los 3 juegos de cadenas.',     den: 'Play all 3 chain games.',        test: function (r) { return ['encadena', 'echo', 'flash'].every(function (k) { return (r.games || {})[k] }) } },
    { id: 'all',      icon: '✦', es: 'Arcade completo',   en: 'Full arcade',       des: 'Juega los 8 juegos.',                den: 'Play all 8 games.',              test: function (r) { return played(r).length >= 8 } },
    { id: 'level5',   icon: '5', es: 'Nivel 5',           en: 'Level 5',           des: 'Llega al nivel 5 en una cadena.',    den: 'Reach level 5 in a chain game.', test: function (r) { return bestLevel(r) >= 5 } },
    { id: 'level10',  icon: '10', es: 'Nivel 10',         en: 'Level 10',          des: 'Llega al nivel 10 en una cadena.',   den: 'Reach level 10 in a chain game.', test: function (r) { return bestLevel(r) >= 10 } },
    { id: 'perfect',  icon: '✓', es: 'Perfecto',          en: 'Perfect run',       des: 'Termina una partida sin fallar.',    den: 'Finish a run with no misses.',   test: function (r) { return Object.keys(r.games || {}).some(function (k) { return r.games[k].perfect }) } },
    { id: 'streak3',  icon: '3', es: 'Tres días seguidos', en: 'Three-day streak', des: 'Juega 3 días seguidos.',             den: 'Play 3 days in a row.',          test: function (r) { return streak(r) >= 3 } },
    { id: 'streak7',  icon: '7', es: 'Semana completa',   en: 'Full week',         des: 'Juega 7 días seguidos.',             den: 'Play 7 days in a row.',          test: function (r) { return streak(r) >= 7 } }
  ];

  window.ARCADE = {
    GAMES: GAMES, CATS: CATS, ACH: ACH,
    records: load,
    unlocked: function () { var r = load(); return ACH.filter(function (a) { try { return !!a.test(r) } catch (e) { return false } }).map(function (a) { return a.id }) },
    streak: function () { return streak(load()) },
    _record: record   // used by the tests only
  };
})();
