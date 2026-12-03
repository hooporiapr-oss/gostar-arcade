/* ══════════════════════════════════════════════════════════════════
   GOSTAR ARCADE — pre-launch guard for gostararcade.com
   Loaded first on the two pages that register a device (sign-in and the old
   coach view). On gostararcade.com / www.gostararcade.com, before launch, it
   stops the page before any sign-in code runs and shows a "coming soon" card
   with a plain link back to cognogym.com — so no access code is checked and no
   licensed device slot is used there yet. Every other address (cognogym.com,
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
    ? { h: 'Coming soon', p: 'Gostar Arcade is getting ready. Keep playing at', b: 'Go to cognogym.com' }
    : { h: 'Muy pronto', p: 'Gostar Arcade se está preparando. Sigue jugando en', b: 'Ir a cognogym.com' };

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
    'a{display:inline-block;padding:14px 26px;border-radius:999px;background:#FF2D9B;color:#fff;font-weight:800;text-decoration:none;letter-spacing:1px}' +
    '.s{margin-top:28px;font-size:12px;color:#7d83ad;letter-spacing:2px}</style></head>' +
    '<body><main><div class="w"><b>GOSTAR</b><i>ARCADE</i></div><h1>' + t.h + '</h1>' +
    '<p>' + t.p + ' cognogym.com.</p><a href="https://cognogym.com/">' + t.b + '</a>' +
    '<div class="s">PLAY. CHALLENGE. REPEAT.</div></main></body>';
  function show() { document.documentElement.innerHTML = page; }
  if (document.readyState === 'loading') { show(); document.addEventListener('DOMContentLoaded', show); } else show();
})();
