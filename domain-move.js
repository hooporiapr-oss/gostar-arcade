/* ══════════════════════════════════════════════════════════════════
   GOSTAR ARCADE — move from cognogym.com to gostararcade.com without
   losing a device's game data. Version 2: one-time tokens.

   Browsers keep saved data per address. When a page opens on the OLD
   address, this script sends this device's GAME data (device id, player
   name or nickname, personal records, language and game settings) to the
   database, which returns a random one-time token. Only that token goes in
   the link to the NEW address; move.html trades it for the data once.

   • No sign-in session and no access code ever leave the device: the player
     enters the code once on the new address, and the same device id is
     recognised, so no new device slot is used.
   • Tokens: 192-bit random, valid 5 minutes, single use; the database keeps
     only their hash and wipes the data as it is handed over (sql/ga-move.sql).
   • If the database cannot be reached, the device simply stays on the old
     address this time and tries again on the next visit. Nothing is lost.

   Off until approved: MOVE.active = false. Same file on both addresses.
   ══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var MOVE = Object.assign({
    active: false,                                         // ← switch on at launch (owner approval)
    oldHosts: ['cognogym.com', 'www.cognogym.com'],
    newOrigin: 'https://gostararcade.com',
    db: 'https://sdaphocueugzfvjovuxd.supabase.co',
    key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNkYXBob2N1ZXVnemZ2am92dXhkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM2MjQyMDgsImV4cCI6MjA5OTIwMDIwOH0.pDAzf4P6dD9eNEBlnP95SdF5BI-R84-Rdc0vKzYcn7M'
  }, window.GA_MOVE || {});                                // tests only: overrides for local addresses
  window.GA_MOVE_CONFIG = MOVE;
  if (!MOVE.active) return;
  if (MOVE.oldHosts.indexOf(location.hostname) < 0) return;   // only on the old address
  if (/[?&]stay=1/.test(location.search)) return;             // escape hatch for support
  try { if (sessionStorage.getItem('ga-move-tried') === String(new Date().toDateString())) return; } catch (e) {}

  // Game data only. Sign-in passes, access codes and anything else are never sent.
  var EXACT = ['gostar-device-id', 'gym-player', 'rs-lang', 'ga-records-v1', 'ga-sound', 'dm-fortress-best', 'fortress-tones', 'ritnome-bpm'];
  function wanted(k) { return EXACT.indexOf(k) >= 0 || (/^(rv-|rct-)/.test(k) && !/token/i.test(k)); }
  var data = {};
  try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (wanted(k)) data[k] = localStorage.getItem(k); } } catch (e) { return; }
  if (!data['gostar-device-id'] && !data['ga-records-v1'] && !data['gym-player']) {      // nothing to keep: go straight over
    location.replace(MOVE.newOrigin + location.pathname + location.search); return;
  }
  try { document.documentElement.style.visibility = 'hidden'; } catch (e) {}
  var show = function () { try { document.documentElement.style.visibility = ''; sessionStorage.setItem('ga-move-tried', new Date().toDateString()); } catch (e) {} };
  var timer = setTimeout(show, 4000);                     // never leave a blank page
  fetch(MOVE.db + '/rest/v1/rpc/ga_move_put', {
    method: 'POST',
    headers: { apikey: MOVE.key, Authorization: 'Bearer ' + MOVE.key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_payload: { v: 2, l: data } })
  }).then(function (r) { return r.ok ? r.json() : null; }).then(function (token) {
    if (typeof token !== 'string' || !/^[0-9a-f]{48}$/.test(token)) { clearTimeout(timer); show(); return; }
    location.replace(MOVE.newOrigin + '/move.html#t=' + token + '&to=' + encodeURIComponent(location.pathname + location.search));
  }).catch(function () { clearTimeout(timer); show(); });
})();
