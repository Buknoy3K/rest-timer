const assert = require('assert');
const { WORKOUTS } = require('./workouts');
const { buildSteps } = require('./flow');

// Set totals counted from the PDF tables
const expected = { mon: 19, tue: 20, thu: 20, fri: 23, sat: 21 };
for (const [k, n] of Object.entries(expected)) {
  assert.strictEqual(buildSteps(WORKOUTS[k]).length, n, `${k} step count`);
  const s = buildSteps(WORKOUTS[k]);
  assert.strictEqual(s[s.length - 1].rest, 0, `${k} ends with no rest`);
}

// Monday superset 4: leg ext (2) + cable fly (3): A,B,A,B then the extra fly set
const mon = buildSteps(WORKOUTS.mon).slice(9, 14);
assert.deepStrictEqual(mon.map(s => [s.name.split(',')[0], s.set, s.rest]), [
  ['Leg extension', 1, 45], ['Single-arm low-to-high cable fly', 1, 120],
  ['Leg extension', 2, 45], ['Single-arm low-to-high cable fly', 2, 120],
  ['Single-arm low-to-high cable fly', 3, 120]]);

// Even superset (Tue 5A/5B 3x3) alternates with 45 / 120
const tue = buildSteps(WORKOUTS.tue).slice(12, 18).map(s => s.rest);
assert.deepStrictEqual(tue, [45, 120, 45, 120, 45, 120]);

// Straight sets use their own rest
assert.strictEqual(buildSteps(WORKOUTS.mon)[0].rest, 165);
assert.strictEqual(buildSteps(WORKOUTS.sat).slice(-2)[0].rest, 60);
console.log('all tests passed');
