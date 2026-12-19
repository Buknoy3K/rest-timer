// Turns a session into a flat list of steps. step.rest = seconds of rest after it (0 = session over).
const SS_BETWEEN = 45; // A -> B
const SS_AFTER = 120;  // after the pair, before next round / next exercise
const SS_EXTRA = 60;   // extra sets of the longer exercise in an uneven pair

function buildSteps(session) {
  const steps = [];
  const push = (e, set, rest) =>
    steps.push({ name: e.name, set, of: e.sets, reps: e.reps, rir: e.rir, note: e.note, rest });
  for (const item of session.items) {
    if (item.ss) {
      const [a, b] = item.ss;
      const rounds = Math.min(a.sets, b.sets);
      for (let i = 1; i <= rounds; i++) {
        push(a, i, SS_BETWEEN);
        push(b, i, SS_AFTER);
      }
      const long = a.sets > b.sets ? a : b;
      for (let i = rounds + 1; i <= long.sets; i++) push(long, i, i === long.sets ? SS_AFTER : SS_EXTRA);
    } else {
      for (let i = 1; i <= item.sets; i++) push(item, i, item.rest);
    }
  }
  if (steps.length) steps[steps.length - 1].rest = 0;
  return steps;
}

if (typeof module !== 'undefined') module.exports = { buildSteps, SS_BETWEEN, SS_AFTER, SS_EXTRA };
