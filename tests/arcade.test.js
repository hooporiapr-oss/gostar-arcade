'use strict';
// Gostar Arcade rebrand checks. Run: node --test tests/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

// Load arcade-records.js against a fake browser to test the scoring rules.
function arcade() {
  const store = {}; const sent = [];
  const window = { fetch: (u, o) => { sent.push([u, o]); return Promise.resolve({ ok: true }) } };
  const localStorage = { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = String(v) } };
  new Function('window', 'localStorage', read('arcade-records.js'))(window, localStorage);
  return { A: window.ARCADE, window, sent, store };
}

test('records: each board and game key maps to the right arcade game and best value', async () => {
  const { A, window, sent } = arcade();
  const post = (t, row) => window.fetch('https://x.supabase.co/rest/v1/' + t, { method: 'POST', body: JSON.stringify(row) });
  await post('vr_mobile_standings', { game_key: 'zona-roja-25', hits: 12, misses: 3 });
  await post('vr_mobile_standings', { game_key: 'zona-10', hits: 9, misses: 1 });
  await post('vr_mobile_standings', { game_key: 'encadena-facil', hits: 5, misses: 1, level: 7 });
  await post('vr_mobile_standings', { game_key: 'home-base', bpm: 88, hits: 20, misses: 0 });
  await post('dynamic_memory_quarter_standings', { game_key: 'recognition', level_achieved: 4 });
  await post('vr_reactific_standings', { score: 9 });
  await post('vr_reaction_speed_standings', { score: 21 });
  await post('vr_mobile_standings', { game_key: 'zona-10', hits: 4, misses: 6 });   // worse run keeps the best
  const g = A.records().games;
  assert.equal(g.zonaroja.best, 12); assert.equal(g.zona.best, 9); assert.equal(g.zona.plays, 2); assert.equal(g.zona.last, 4);
  assert.equal(g.encadena.best, 7); assert.equal(g.flash.best, 4); assert.equal(g.reactific.best, 9); assert.equal(g.tempo.best, 21);
  assert.equal(sent.length, 8, 'every save still goes out, unchanged');
  assert.deepEqual(A.unlocked().sort(), ['first', 'level5', 'perfect', 'zones'].sort());
});

test('records: reads and unknown tables are ignored; a broken body never stops the save', async () => {
  const { A, window, sent } = arcade();
  await window.fetch('https://x.supabase.co/rest/v1/vr_mobile_standings?select=bpm', { method: 'GET' });
  await window.fetch('https://x.supabase.co/rest/v1/other_table', { method: 'POST', body: '{"hits":5}' });
  await window.fetch('https://x.supabase.co/rest/v1/vr_mobile_standings', { method: 'POST', body: 'not json' });
  assert.equal(sent.length, 3);
  assert.equal(A.records().total, undefined);
});

test('lobby lists 8 games in 3 categories, each page exists and loads the records hook', () => {
  const { A } = arcade();
  const ids = Object.keys(A.GAMES);
  assert.equal(ids.length, 8);
  assert.deepEqual([...new Set(ids.map((k) => A.GAMES[k].cat))].sort(), ['chains', 'speed', 'zones']);
  for (const k of ids) {
    const page = read(A.GAMES[k].page);
    assert.match(page, /<script src="arcade-records\.js"><\/script>/, k);
    assert.match(page, /<title>[^<]*Gostar Arcade<\/title>/, k);
  }
  assert.equal(A.ACH.length, 12);
});

test('no legacy brand or training wording on player screens', () => {
  const pages = fs.readdirSync(ROOT).filter((f) => /\.(html|js)$/.test(f) && !/LEGACY/.test(f));
  for (const f of pages) {
    const s = read(f).replace(/<!--[\s\S]*?-->/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    assert.ok(!/Cognitivo|COGNITIVO|Dynamic Memory|DYNAMIC MEMORY|Ritnome BPM|RITNOME BPM|Training Modes|THE HUB/.test(s), f);
    assert.ok(!/cl[ií]nic|therap|terap|rehab|brain|cerebr|neuro/i.test(s), f + ' has health wording');
  }
});

test('sign-in and access are preserved: same check, same pass keys, lobby still guarded', () => {
  const gate = read('index.html'); const hub = read('dynamic-hub.html');
  assert.match(gate, /rpc\/check_access/);
  assert.match(gate, /var PRODUCT = 'hooporia'/);
  for (const k of ['dynamic-memory-gate-pass', 'ritnome-gate-pass', 'hoop-license', 'hoop-school', 'ritnome-category']) assert.ok(gate.includes(k), k);
  assert.match(hub, /getItem\('dynamic-memory-gate-pass'\) !== '1'/);
  assert.match(hub, /window\.JUGADOR=\{modo:'hub'/);
  assert.ok(hub.includes('hooporia.mobi/coach.html'), 'leaderboards stay in Coach View, coach code only');
});

test('brand assets: neon orbital star set exists and uses only the approved palette', () => {
  const files = ['gostar-arcade-logo-master.svg', 'gostar-arcade-logo.svg', 'gostar-arcade-logo-transparent.svg', 'gostar-arcade-header.svg',
    'gostar-arcade-centered.svg', 'gostar-arcade-mark.svg', 'gostar-arcade-app-icon.svg', 'favicon.svg', 'gostar-arcade-logo-mono-white.svg',
    'gostar-arcade-logo-mono-navy.svg', 'gostar-arcade-logo-light.svg', 'social-banner-1500x500.svg', 'social-profile-1080.svg', 'gostar-arcade-intro.svg'];
  const ok = ['#0B0F2A', '#FF2D9B', '#00DFFF', '#FFFFFF', '#FFD734', '#FF6FBE', '#D01377', '#00A9C9', '#E8B400'];
  for (const f of files) {
    const s = read('brand/' + f);
    for (const c of new Set((s.match(/#[0-9A-Fa-f]{6}\b/g) || []).map((c) => c.toUpperCase()))) assert.ok(ok.includes(c), f + ' ' + c);
    assert.ok(!/<text\b/.test(s), f + ': lettering must be outlines, not live text');
  }
  for (const f of ['png/gostar-arcade-logo.png', 'png/app-icon-1024.png', 'png/apple-touch-icon.png', 'png/favicon-32.png', 'favicon.ico']) assert.ok(fs.existsSync(path.join(ROOT, 'brand', f)), f);
  assert.ok(!fs.existsSync(path.join(ROOT, 'brand/make-logo.py')), 'the old pixel logo is retired');
  assert.match(read('brand/gostar-arcade-intro.svg'), /prefers-reduced-motion/);
});

test('covers: one original cover per lobby game', () => {
  const { A } = arcade();
  for (const k of Object.keys(A.GAMES)) {
    const s = read(A.GAMES[k].cover);
    assert.match(s, /^<svg /); assert.match(s, /role="img"/);
  }
});

test('every game page loads the brand layer and the domain move; the move is off until approved', () => {
  const { A } = arcade();
  for (const k of Object.keys(A.GAMES)) {
    const p = read(A.GAMES[k].page);
    assert.match(p, /<script src="arcade-brand\.js"><\/script>/, k);
    assert.ok(p.indexOf('domain-move.js') < p.indexOf('arcade-records.js'), k + ': the move runs first');
  }
  assert.match(read('domain-move.js'), /active: false,/);
  for (const f of ['index.html', 'dynamic-hub.html']) assert.match(read(f), /<script src="domain-move\.js"><\/script>/);
});

test('domain move v2: only a one-time token travels; game data only, never the session or access code', async () => {
  const src = read('domain-move.js');
  assert.match(src, /active: false,/);
  const ls = { 'gostar-device-id': 'd-1', 'gym-player': 'Astro 27', 'ga-records-v1': '{"total":3}', 'rs-lang': 'en', 'rct-token': 'secret', 'rv-beat': '90', 'other': 'x' };
  const ss = { 'dynamic-memory-gate-pass': '1', 'hoop-license': 'CODE-123' };
  const mk = (o) => ({ get length() { return Object.keys(o).length }, key: (i) => Object.keys(o)[i], getItem: (k) => (k in o ? o[k] : null), setItem: (k, v) => { o[k] = String(v) } });
  let sent = null, went = null;
  const win = { GA_MOVE: { active: true, oldHosts: ['old.test'], newOrigin: 'https://new.test', db: 'https://db.test', key: 'k' } };
  const fetch = (u, o) => { sent = { u, body: JSON.parse(o.body) }; return Promise.resolve({ ok: true, json: () => Promise.resolve('ab'.repeat(24)) }) };
  const doc = { documentElement: { style: {} } };
  new Function('window', 'location', 'localStorage', 'sessionStorage', 'fetch', 'document', 'setTimeout', 'clearTimeout', src)(
    win, { hostname: 'old.test', search: '', pathname: '/vr-zona.html', replace: (u) => { went = u } }, mk(ls), mk(ss), fetch, doc, () => 0, () => {});
  await new Promise((r) => setImmediate(r));
  assert.ok(sent.u.endsWith('/rest/v1/rpc/ga_move_put'));
  const keys = Object.keys(sent.body.p_payload.l).sort();
  assert.deepEqual(keys, ['ga-records-v1', 'gostar-device-id', 'gym-player', 'rs-lang', 'rv-beat'], 'game data only');
  assert.ok(!JSON.stringify(sent.body).includes('CODE-123') && !JSON.stringify(sent.body).includes('secret'), 'no session, code or token keys');
  assert.equal(went, 'https://new.test/move.html#t=' + 'ab'.repeat(24) + '&to=' + encodeURIComponent('/vr-zona.html'));
  assert.ok(!/[?#].*(d-1|Astro|records)/.test(went), 'no data in the link');
});

test('move page v2: trades the token once; invalid, used or expired tokens import nothing; never leaves the site', async () => {
  const html = read('move.html');
  const code = html.slice(html.lastIndexOf('(function () {'), html.lastIndexOf('})();') + 5);
  async function run(hash, answer, existing = {}) {
    const ls = Object.assign({}, existing); let went = null, asked = null;
    const store = { getItem: (k) => (k in ls ? ls[k] : null), setItem: (k, v) => { ls[k] = String(v) } };
    const fetch = (u, o) => { asked = JSON.parse(o.body); return Promise.resolve({ ok: true, json: () => Promise.resolve(answer) }) };
    new Function('window', 'location', 'localStorage', 'history', 'fetch', 'setTimeout', code)(
      { GA_MOVE_CONFIG: { db: 'https://db.test', key: 'k' } }, { hash, pathname: '/move.html', replace: (u) => { went = went || u } }, store, { replaceState() {} }, fetch, () => 0);
    await new Promise((r) => setImmediate(r)); await new Promise((r) => setImmediate(r));
    return { ls, went, asked };
  }
  const T = 'c'.repeat(48);
  let r = await run('#t=' + T + '&to=' + encodeURIComponent('/vr-zona.html'), { v: 2, l: { 'gostar-device-id': 'd-1', 'gym-player': 'Astro 27' } });
  assert.equal(r.asked.p_token, T); assert.equal(r.ls['gostar-device-id'], 'd-1'); assert.equal(r.went, '/vr-zona.html');
  r = await run('#t=' + T + '&to=x', null);                                   // used / expired / unknown: database answers null
  assert.equal(r.ls['gostar-device-id'], undefined); assert.equal(r.went, '/index.html');
  r = await run('#t=not-a-token&to=' + encodeURIComponent('/vr-zona.html'), { v: 2, l: { 'gostar-device-id': 'x' } });
  assert.equal(r.asked, null, 'a malformed token never reaches the database'); assert.equal(r.ls['gostar-device-id'], undefined);
  r = await run('#t=' + T + '&to=x', { v: 2, l: { 'gostar-device-id': 'd-old', 'ga-records-v1': '{"total":1}' } }, { 'gostar-device-id': 'd-new', 'ga-records-v1': '{"total":5}' });
  assert.equal(r.ls['gostar-device-id'], 'd-new'); assert.equal(r.ls['ga-records-v1'], '{"total":5}');
  r = await run('#t=' + T + '&to=' + encodeURIComponent('//evil.example/x'), null);
  assert.equal(r.went, '/index.html');
});

test('SQL for move tokens: additive, hashed single-use tokens, 5-minute expiry, no direct table access', () => {
  const sql = read('sql/ga-move.sql');
  assert.match(sql, /enable row level security/); assert.match(sql, /digest\(t, 'sha256'\)/);
  assert.match(sql, /interval '5 minutes'/); assert.match(sql, /payload = null/); assert.match(sql, /NOT APPLIED/);
  assert.ok(!/drop table(?! if exists public\.ga_moves)/i.test(sql.split('-- Rollback')[0]), 'nothing existing is dropped');
});

test('nickname mode: an alias is offered and used when no name is typed; boards keep plain player names', () => {
  const j = read('jugador.js');
  assert.match(j, /function apodo\(\)/); assert.match(j, /if \(!pri && !ap\) \{ pri = alias \}/);
  assert.match(j, /ph:'Apodo o nombre'/); assert.match(j, /ph:'Nickname or name'/);
  assert.ok(!/obligatorio|required\)/.test(j.replace(/\/\*[\s\S]*?\*\//g, '')), 'no field says a real name is required');
});

test('Swipe It shared library: one source rebuilds both brands byte-for-byte', () => {
  const fs = require('fs'), path = require('path');
  const lib = require(path.join(__dirname, '..', 'shared', 'swipe-it', 'build.js'));
  assert.match(lib.version, /^\d+\.\d+\.\d+$/);
  assert.equal(lib.build('gostar-arcade'), fs.readFileSync(path.join(__dirname, '..', 'vr-swipe-it.html'), 'utf8'));
  assert.equal(lib.build('reaction-velocity'), fs.readFileSync(path.join(__dirname, '..', 'shared', 'swipe-it', 'reference', 'reaction-velocity.vr-swipe-it.html'), 'utf8'));
});
