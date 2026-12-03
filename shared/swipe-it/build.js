/* Swipe It — one maintained source, one page per brand.
   node shared/swipe-it/build.js <brand> [outFile]   → writes that brand's page
   (used by tests/arcade.test.js to prove each build equals the live page)
   Template rules: {{key}} = a text setting; lines "@@if flag" … "@@end" are
   kept only when the brand turns that flag on. Nothing else differs. */
'use strict';
const fs = require('fs'), path = require('path');
const DIR = __dirname;
function build(brand) {
  const s = JSON.parse(fs.readFileSync(path.join(DIR, 'brands', brand + '.json'), 'utf8'));
  const out = []; let keep = [true];
  for (const line of fs.readFileSync(path.join(DIR, 'swipe-it.template.html'), 'utf8').split('\n')) {
    const m = /^@@if (\w+)$/.exec(line);
    if (m) { if (!(m[1] in s.flags)) throw new Error('unknown flag ' + m[1]); keep.push(keep[keep.length - 1] && !!s.flags[m[1]]); continue; }
    if (line === '@@end') { if (keep.length < 2) throw new Error('stray @@end'); keep.pop(); continue; }
    if (keep[keep.length - 1]) out.push(line.replace(/\{\{(\w+)\}\}/g, (_, k) => {
      if (typeof s[k] !== 'string') throw new Error('missing setting ' + k); return s[k];
    }));
  }
  if (keep.length !== 1) throw new Error('unclosed @@if');
  return out.join('\n');
}
module.exports = { build, version: fs.readFileSync(path.join(DIR, 'VERSION'), 'utf8').trim() };
if (require.main === module) {
  const [brand, file] = process.argv.slice(2);
  const html = build(brand);
  if (file) fs.writeFileSync(file, html); else process.stdout.write(html);
}
