'use strict';
// Made-up games for the tests. Never use a real person's. The day is Wednesday, January 6, 2027.
const NOON = '2027-01-06T08:00:00', TODAY = '2027-1-6', { version } = require('../scripts/project.js').readApp(require('node:path').join(__dirname, '..'));
// Real puzzles from maker.js, with their answers. A 0 is an empty square.
const PUZZLES = {
  mini: ['304002000500030000401020100600046000', '354162612543235416461325123654546231'],
  easy: ['078923001000580090095010803406090000001000200907040165540860927000402010160300000', '678923451314587692295614873426195738851736249937248165543861927789452316162379584'],
  medium: ['000500900100070032900008570000009106000000000000231785502000600370006058089000003', '837512964165974832924368571753849126218657349496231785542183697371496258689725413'],
  hard: ['600000018850020000090000000000003964000002500076000030500000400003900000024507300', '637459218851326749492718653215873964348692571976145832569231487783964125124587396']
};
const list = text => [...text].map(Number);
// A puzzle as version 1.8.1 keeps it. left: only this many squares are still empty, the last ones.
const puzzle = (level, { left, ...more } = {}) => { const p = list(PUZZLES[level][0]), sol = list(PUZZLES[level][1]), v = p.slice(); if (left !== undefined) { const open = p.flatMap((x, i) => (x ? [] : [i])); for (const i of open.slice(0, open.length - left)) v[i] = sol[i]; } return { p, sol, v, n: p.map(() => 0), u: left === undefined ? [] : [[p.slice(), p.map(() => 0)]], t: 0, h: 0, done: false, ...more }; };
const OPT = { snd: false, say: false, bad: true, clean: true, time: true, color: 'ocean', mode: 'light', size: 1, font: 'clean', hc: false };
// Everything on a device that has played before. The keys are in the order the game writes them.
const data = (more = {}) => ({ level: 'easy', games: { easy: puzzle('easy', { left: 3, t: 125 }), mini: puzzle('mini') }, today: { d: TODAY, n: 2 }, total: 12, best: { easy: 300, mini: 60 }, by: { easy: 7, mini: 5 }, opt: { ...OPT }, tour: 1, setup: 1, ver: version, ...more });
// A device whose easy puzzle hasn't been touched.
const quiet = (more = {}) => data({ games: { easy: puzzle('easy') }, ...more });
// What a backup file and the old game's link hold.
const packed = (more = {}) => ({ l: 'easy', d: { d: TODAY, n: 2 }, T: 12, b: { easy: 300, mini: 60 }, y: { easy: 7, mini: 5 }, g: Object.fromEntries(Object.entries(data().games).sort(([a]) => (a === 'mini' ? -1 : 1)).map(([l, g]) => [l, [g.p.join(''), g.v.join(''), g.n.map(x => x.toString(36).padStart(2, '0')).join(''), g.t, g.h, 0, 1]])), o: { ...OPT }, w: 1, ...more });
const ideas = () => ({ ok: true, ideas: { limit: 2, week: '2027-01-03', now: [{ id: 'a', idea: 'A louder chime', group: 'Sounds' }, { id: 'b', idea: 'A bigger clock', more: 'For reading across the room.', group: 'Screens' }, { id: 'c', idea: 'More pictures', group: 'Screens' }], planned: [{ id: 'd', idea: 'A weekly look back', version: '9.0.0' }], live: [{ id: 'e', idea: 'A plain comment choice', version: '1.2.0' }] } });

module.exports = { NOON, TODAY, PUZZLES, OPT, version, list, puzzle, data, quiet, packed, ideas };
