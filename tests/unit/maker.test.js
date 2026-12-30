'use strict';
// The puzzle maker: one answer, no guessing, the right size for each level, and the same puzzle for everyone in a room.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const { ROOT } = require('./helpers.js'), { PUZZLES } = require('../samples.js');
const box = vm.createContext({}); vm.runInContext(`${fs.readFileSync(path.join(ROOT, 'maker.js'), 'utf8')}\nglobalThis.self = { GEO, logic, make, makeFrom, dice: () => rand === Math.random };`, box); const { GEO, logic, make, makeFrom, dice } = box.self;
const LEVELS = { mini: [36, 12, 14, 2], easy: [81, 38, 40, 1], medium: [81, 30, 32, 2], hard: [81, 25, 32, 3] };
// Counts answers by trying everything, without the game's own logic. It stops at two.
function answers(p) { const { N, PEERS } = GEO[p.length], g = [...p]; let found = 0; const go = () => { let at = -1, few = null; for (let i = 0; i < g.length; i++) if (!g[i]) { const taken = new Set(PEERS[i].map(q => g[q])), can = []; for (let d = 1; d <= N; d++) if (!taken.has(d)) can.push(d); if (!few || can.length < few.length) { at = i; few = can; if (few.length < 2) break; } } if (at < 0) { found++; return; } for (const d of few) { g[at] = d; go(); if (found > 1) break; } g[at] = 0; }; go(); return found; }
const right = (p, sol) => { const { N, UNITS } = GEO[p.length], all = Array.from({ length: N }, (_, i) => i + 1).join(); for (const u of UNITS) assert.equal(Array.from(u, i => sol[i]).sort((a, b) => a - b).join(), all); p.forEach((v, i) => { if (v) assert.equal(v, sol[i]); }); };

for (const [level, [size, least, most, tier]] of Object.entries(LEVELS)) test(`${level} puzzles have one answer, need no guess and are the right size`, () => {
  for (let seed = 1; seed <= 12; seed++) { const { p, sol } = makeFrom(level, seed), given = p.filter(Boolean).length; assert.equal(p.length, size); right(p, sol); assert.equal(answers(p), 1, `seed ${seed}`); assert.equal(Array.from(logic(p, tier)).join(), Array.from(sol).join()); assert.ok(given >= least && given <= most, `${level} ${seed}: ${given} given`); }
});
test('the same number gives everyone the same puzzle, in every version', () => { for (const [level, seed] of Object.entries({ mini: 3, easy: 7, medium: 5, hard: 9 })) { const { p, sol } = makeFrom(level, seed); assert.deepEqual([p.join(''), sol.join('')], PUZZLES[level], level); } });
test('after a room’s puzzle, chance goes back to normal', () => { makeFrom('mini', 1); assert.ok(dice()); assert.notEqual(make('mini').sol.join(''), make('mini').sol.join('')); });
