/* ══════════════════════════════════════════════════════════════════
   GOSTAR ARCADE — pre-launch guard for gostararcade.com
   Loaded first on the two pages that register a device (sign-in and the old
   coach view). On gostararcade.com / www.gostararcade.com, before launch, it
   stops the page before any sign-in code runs and shows a branded "coming soon"
   card (no outside links) — so no access code is checked and no
   licensed device slot is used there yet. Every other address (the old domain,
   the onrender.com addresses, previews) is untouched.
   Not a redirect: nothing is sent to the browser as a 301/302.
   At launch: set LAUNCHED = true (or remove this file and its <script> tag).
   ══════════════════════════════════════════════════════════════════ */
(function () {
  var LAUNCHED = false;
  var HOSTS = ['gostararcade.com', 'www.gostararcade.com'];
  if (LAUNCHED || HOSTS.indexOf(location.hostname) < 0) return;

  var en = false; try { en = localStorage.getItem('rs-lang') === 'en' } catch (e) {}
  var t = en
    ? { h: 'Coming soon', p: 'New games are on the way. See you soon.' }
    : { h: 'Muy pronto', p: 'Nuevos juegos en camino. Nos vemos pronto.' };

  try { window.stop(); } catch (e) {}          // the rest of the page (and its sign-in script) never loads
  var page =
    '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta name="robots" content="noindex"><title>Gostar Arcade · ' + t.h + '</title>' +
    '<style>html,body{margin:0;height:100%;background:#0B0F2A;color:#fff;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}' +
    'main{min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:32px;box-sizing:border-box}' +
    '.w{font-weight:900;font-style:italic;font-size:clamp(34px,10vw,64px);line-height:.95;letter-spacing:1px}' +
    '.w b{display:block;color:#FF2D9B}.w i{display:block;color:#00DFFF;font-style:italic}' +
    'h1{font-size:22px;margin:28px 0 8px;color:#FFD734;letter-spacing:3px;text-transform:uppercase}' +
    'p{max-width:420px;color:#c9cdea;font-size:17px;line-height:1.5;margin:0 0 24px}' +
    '.s{margin-top:28px;font-size:12px;color:#7d83ad;letter-spacing:2px}</style></head>' +
    '<body><main><div class="w"><b>GOSTAR</b><i>ARCADE</i></div><h1>' + t.h + '</h1>' +
    '<p>' + t.p + '</p>' +
    '<div class="s">PLAY. CHALLENGE. REPEAT.</div></main></body>';
  function show() { document.documentElement.innerHTML = page; }
  if (document.readyState === 'loading') { show(); document.addEventListener('DOMContentLoaded', show); } else show();
})();
