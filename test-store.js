const assert = require('assert');
const { e1rm, upsertSet, lastFor, series, exerciseNames } = require('./store');
assert.strictEqual(e1rm(100, 5), 116.7);   // 100 * (1 + 5/30)
assert.strictEqual(e1rm(80, 10), 106.7);
assert.strictEqual(e1rm(0, 10), null);
assert.strictEqual(e1rm(50, 0), null);

const s = { id: 1, date: '2026-12-20', sets: [] };
upsertSet(s, { name: 'A', set: 1, kg: 100, reps: 5 });
upsertSet(s, { name: 'A', set: 1, kg: 100, reps: 6 });           // same set replaces
assert.strictEqual(s.sets.length, 1);
assert.strictEqual(s.sets[0].reps, 6);

const log = [
  { id: 1, date: '2026-12-20', sets: [{ name: 'A', set: 1, kg: 100, reps: 5 }, { name: 'A', set: 2, kg: 90, reps: 8 }, { name: 'P', set: 1, kg: 0, reps: 7 }] },
  { id: 2, date: '2026-12-27', sets: [{ name: 'A', set: 1, kg: 100, reps: 7 }, { name: 'P', set: 1, kg: 0, reps: 9 }] },
];
const a = series(log, 'A');
assert.strictEqual(a.kind, 'e1rm');
assert.deepStrictEqual(a.pts.map(p => p.v), [116.7, 123.3]);   // day 1 best is 100x5 (116.7), not 90x8 (114)
const p = series(log, 'P');
assert.strictEqual(p.kind, 'reps');
assert.deepStrictEqual(p.pts.map(x => x.v), [7, 9]);
assert.strictEqual(lastFor(log, 'A', 2, 2).kg, 90);                // excluding current session id 2
assert.strictEqual(lastFor(log, 'A', 1, 99).reps, 7);              // newest session
assert.strictEqual(lastFor(log, 'Z', 1, 99), null);
assert.deepStrictEqual(exerciseNames(log), ['A', 'P']);
console.log('store tests passed');
