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

test('logo files exist and use only the approved palette', () => {
  for (const f of ['gostar-arcade-logo.svg', 'gostar-arcade-mark.svg', 'gostar-arcade-concept-marquee.svg', 'gostar-arcade-logo-light.svg', 'gostar-arcade-logo-mono.svg', 'gostar-arcade-header-web.svg', 'gostar-arcade-logo-web.svg']) {
    const s = read('brand/' + f);
    const colors = new Set((s.match(/#[0-9A-Fa-f]{6}/g) || []).map((c) => c.toUpperCase()));
    for (const c of colors) assert.ok(['#0B0F2A', '#FF2E88', '#22D3EE', '#FFD23F', '#FFFFFF'].includes(c), f + ' ' + c);
  }
});
