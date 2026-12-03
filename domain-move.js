/* ══════════════════════════════════════════════════════════════════
   GOSTAR ARCADE — move from cognogym.com to gostararcade.com without
   losing anything stored on the device.

   Browsers keep saved data per address. This page's data (device id,
   player name, language, personal records, settings, and the current
   sign-in session) lives only in the browser, so a plain server redirect
   would leave it behind: the device would count as new against its code's
   device limit, and records and names would be gone.

   Instead, when a page is opened on the OLD address, this script packs the
   page's own saved data into the link's #fragment (fragments are never sent
   to any server and never appear in server logs) and opens the same page on
   the NEW address through move.html, which unpacks it there.

   Off until approved: MOVE.active = false. Same file on both addresses.
   ══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var MOVE = Object.assign({
    active: false,                                         // ← switch on at launch (owner approval)
    oldHosts: ['cognogym.com', 'www.cognogym.com'],
    newOrigin: 'https://gostararcade.com'
  }, window.GA_MOVE || {});                                // tests only: overrides for local addresses
  if (!MOVE.active) return;
  if (MOVE.oldHosts.indexOf(location.hostname) < 0) return;   // only on the old address
  if (/[?&]stay=1/.test(location.search)) return;             // escape hatch for support

  function dump(store) {
    var o = {};
    try { for (var i = 0; i < store.length; i++) { var k = store.key(i); o[k] = store.getItem(k); } } catch (e) {}
    return o;
  }
  var pack = { v: 1, t: Date.now(), l: dump(localStorage), s: dump(sessionStorage) };
  var json = JSON.stringify(pack);
  var b64 = btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  var to = location.pathname + location.search;
  // Stop the old page from doing anything else, then hand over.
  try { document.documentElement.style.visibility = 'hidden'; } catch (e) {}
  location.replace(MOVE.newOrigin + '/move.html#d=' + b64 + '&to=' + encodeURIComponent(to));
})();
