// Training log: pure helpers + localStorage. kg everywhere.
const LOG_KEY = 'rt-log-v1';

// Epley estimated 1-rep max, kg. Null for bodyweight (0 kg) or no reps.
const e1rm = (kg, reps) => (kg > 0 && reps > 0 ? Math.round(kg * (1 + reps / 30) * 10) / 10 : null);

function upsertSet(session, e) {
  const k = session.sets.findIndex(s => s.name === e.name && s.set === e.set);
  if (k >= 0) session.sets[k] = e; else session.sets.push(e);
}

// Last time this exercise was done (other sessions): same set number if present, else its last set.
function lastFor(log, name, set, excludeId) {
  for (let n = log.length - 1; n >= 0; n--) {
    if (log[n].id === excludeId) continue;
    const ss = log[n].sets.filter(s => s.name === name);
    if (ss.length) return ss.find(s => s.set === set) || ss[ss.length - 1];
  }
  return null;
}

// One point per session: best e1RM (weighted lifts) or best reps (bodyweight only).
function series(log, name) {
  const pts = [];
  for (const ses of log) {
    const ss = ses.sets.filter(s => s.name === name && s.reps > 0);
    if (!ss.length) continue;
    pts.push({ date: ses.date, e: Math.max(0, ...ss.map(s => e1rm(s.kg, s.reps) || 0)), r: Math.max(...ss.map(s => s.reps)) });
  }
  const kind = pts.some(p => p.e > 0) ? 'e1rm' : 'reps';
  return { kind, pts: pts.map(p => ({ date: p.date, v: kind === 'e1rm' ? p.e : p.r })).filter(p => p.v > 0) };
}

const exerciseNames = log => [...new Set(log.flatMap(s => s.sets.map(x => x.name)))].sort();

function loadLog() {
  try { return JSON.parse(localStorage.getItem(LOG_KEY)) || []; } catch (e) { return []; }
}
function saveLog(log) { localStorage.setItem(LOG_KEY, JSON.stringify(log)); }

if (typeof module !== 'undefined') module.exports = { e1rm, upsertSet, lastFor, series, exerciseNames };
