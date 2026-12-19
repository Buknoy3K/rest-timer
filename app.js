const app = document.getElementById('app');
let steps = [], i = 0, endAt = 0, fired = false, ticker = null, wake = null, ctx = null;
let log = loadLog(), session = null;

const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const num = v => (v === '' || v == null || isNaN(+v) ? 0 : +v);
const fmtDate = d => new Date(d).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

function beep() {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    for (let n = 0; n < 3; n++) {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + n * 0.3;
      o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(0.4, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      o.start(t); o.stop(t + 0.22);
    }
  } catch (e) {}
  if (navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 500]);
}

async function keepAwake() {
  try { if ('wakeLock' in navigator) wake = await navigator.wakeLock.request('screen'); } catch (e) {}
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && steps.length) keepAwake(); });

/* ---------- picker ---------- */
function pick() {
  clearInterval(ticker);
  steps = []; session = null;
  if (wake) { wake.release().catch(() => {}); wake = null; }
  app.innerHTML = `<h1>Pick a session</h1><div class="dim">Rest timer · works offline</div><div class="list">` +
    Object.entries(WORKOUTS).map(([k, w]) =>
      `<button class="pick" data-k="${k}"><b>${w.label}</b><small>${esc(w.sub)}</small></button>`).join('') +
    `</div><div class="row"><button id="hist">History</button><button id="prog">Progress</button></div>`;
  app.querySelectorAll('.pick').forEach(b => b.onclick = () => start(b.dataset.k));
  document.getElementById('hist').onclick = history;
  document.getElementById('prog').onclick = progress;
}

function start(k) {
  steps = buildSteps(WORKOUTS[k]);
  i = 0;
  session = { id: Date.now(), date: new Date().toISOString(), day: WORKOUTS[k].label, sets: [] };
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); // unlock audio on a tap
  if (ctx.resume) ctx.resume();
  keepAwake();
  showSet();
}

/* ---------- set logging ---------- */
const prev = s => session.sets.find(x => x.name === s.name && x.set === s.set) || lastFor(log, s.name, s.set, session.id);

function logBox(s) {
  const p = prev(s);
  return `<div class="log"><label>kg<input id="kg" type="number" inputmode="decimal" step="0.5" min="0" value="${p ? p.kg : ''}"></label>
    <label>reps<input id="reps" type="number" inputmode="numeric" min="0" value="${p ? p.reps : ''}"></label></div>
    <div class="note">${p ? 'Pre-filled from your last time' : 'Enter what you did (kg 0 for bodyweight)'}</div>`;
}

function saveCurrent() {
  const kg = document.getElementById('kg'), reps = document.getElementById('reps');
  if (!kg || !session) return;
  const s = steps[i], r = num(reps.value);
  if (r <= 0) return;
  upsertSet(session, { name: s.name, set: s.set, kg: num(kg.value), reps: r });
  if (!log.includes(session)) log.push(session);
  saveLog(log);
}
const wireLog = () => ['kg', 'reps'].forEach(id => document.getElementById(id).addEventListener('input', saveCurrent));

/* ---------- workout screens ---------- */
const header = () => `<div class="top"><button id="q">‹ Sessions</button><span>${i + 1} / ${steps.length}</span>${i ? '<button id="back">Back</button>' : '<span></span>'}</div>
  <div class="bar"><i style="width:${(i / steps.length) * 100}%"></i></div>`;

function wireTop() {
  document.getElementById('q').onclick = pick;
  const b = document.getElementById('back');
  if (b) b.onclick = () => { i--; showSet(); };
}

function showSet() {
  clearInterval(ticker);
  const s = steps[i];
  app.innerHTML = header() + `<div class="body">
    <div class="setno">Set ${s.set} of ${s.of}</div>
    <div class="name">${esc(s.name)}</div>
    <div class="target">${esc(s.reps)} reps · ${esc(s.rir)} RIR</div>
    ${s.note ? `<div class="note">${esc(s.note)}</div>` : ''}</div>
    <button class="big" id="done">${s.rest ? 'Set done' : 'Log last set'}</button>`;
  wireTop();
  document.getElementById('done').onclick = () => (s.rest ? startRest(s.rest) : lastSet());
}

function lastSet() {
  const s = steps[i];
  app.innerHTML = header() + `<div class="body"><div class="setno">Last set · ${s.set} of ${s.of}</div>
    <div class="name">${esc(s.name)}</div>${logBox(s)}</div>
    <button class="big" id="fin">Save & finish</button>`;
  wireTop(); wireLog();
  document.getElementById('fin').onclick = () => { saveCurrent(); finish(); };
}

function startRest(sec) {
  endAt = Date.now() + sec * 1000; fired = false;
  const s = steps[i], nx = steps[i + 1];
  app.innerHTML = header() + `<div class="body">
    <div class="setno">Rest</div>
    <div class="timer" id="t">${fmt(sec)}</div>
    <div class="row"><button id="m">−15 s</button><button id="p">+15 s</button></div>
    <div class="setno" style="margin-top:14px">Log: ${esc(s.name)} · set ${s.set}</div>${logBox(s)}</div>
    <div class="next">Next: <b>${esc(nx.name)}</b> · set ${nx.set} of ${nx.of} · ${esc(nx.reps)} reps</div>
    <button class="big" id="go" style="margin-top:12px">Skip rest</button>`;
  wireTop(); wireLog();
  document.getElementById('m').onclick = () => { endAt -= 15000; tick(); };
  document.getElementById('p').onclick = () => { endAt += 15000; fired = false; tick(); };
  document.getElementById('go').onclick = next;
  clearInterval(ticker);
  ticker = setInterval(tick, 250);
}

function tick() {
  const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
  const t = document.getElementById('t');
  if (!t) return;
  t.textContent = fmt(left);
  t.classList.toggle('done', left === 0);
  if (left === 0 && !fired) {
    fired = true; beep();
    document.getElementById('go').textContent = 'Next set';
  }
}

function next() { saveCurrent(); i++; showSet(); }

function finish() {
  clearInterval(ticker);
  if (wake) { wake.release().catch(() => {}); wake = null; }
  const n = session ? session.sets.length : 0;
  app.innerHTML = `<div class="body"><div class="name">Session done</div><div class="dim">${steps.length} sets, ${n} logged.</div></div>
    <button class="big" id="h">Back to sessions</button>`;
  document.getElementById('h').onclick = pick;
}

/* ---------- history ---------- */
function history() {
  const sessions = [...log].reverse();
  app.innerHTML = `<div class="top"><button id="q">‹ Sessions</button><span>History</span><button id="bk">Backup</button></div>` +
    (sessions.length ? sessions.map(ses => {
      const groups = [];
      ses.sets.forEach(x => { let g = groups.find(g => g.name === x.name); if (!g) groups.push(g = { name: x.name, sets: [] }); g.sets.push(x); });
      return `<div class="card"><b>${esc(ses.day)}</b> <span class="dim">${esc(fmtDate(ses.date))}</span>` +
        groups.map(g => `<div class="hl"><span>${esc(g.name)}</span><span>${g.sets.map(x => `${x.kg}×${x.reps}`).join(' · ')}</span></div>`).join('') + `</div>`;
    }).join('') : `<p class="dim">No sets logged yet. Enter kg and reps during a rest.</p>`);
  document.getElementById('q').onclick = pick;
  document.getElementById('bk').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(log, null, 1)], { type: 'application/json' }));
    a.download = 'rest-timer-backup.json'; a.click();
  };
}

/* ---------- progress ---------- */
function progress(sel) {
  const names = exerciseNames(log);
  if (!names.length) {
    app.innerHTML = `<div class="top"><button id="q">‹ Sessions</button><span>Progress</span><span></span></div><p class="dim">Log some sets first, then your progress shows here.</p>`;
    document.getElementById('q').onclick = pick; return;
  }
  const name = typeof sel === 'string' ? sel : names[0];
  const { kind, pts } = series(log, name);
  const unit = kind === 'e1rm' ? 'kg e1RM' : 'reps';
  const first = pts[0], last = pts[pts.length - 1];
  const pct = first && last && first.v ? Math.round(((last.v - first.v) / first.v) * 1000) / 10 : 0;
  app.innerHTML = `<div class="top"><button id="q">‹ Sessions</button><span>Progress</span><span></span></div>
    <select id="ex">${names.map(n => `<option ${n === name ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>
    ${chart(pts)}
    <div class="card"><b>${last ? last.v : '–'} ${unit}</b> now · started at ${first ? first.v : '–'} · <b>${pct > 0 ? '+' : ''}${pct}%</b>
    <div class="note">${kind === 'e1rm' ? 'e1RM = kg × (1 + reps ÷ 30), your best set each session (Epley formula).' : 'Bodyweight lift: best reps in a set each session.'}</div></div>`;
  document.getElementById('q').onclick = pick;
  document.getElementById('ex').onchange = e => progress(e.target.value);
}

function chart(pts) {
  const W = 320, H = 190, L = 38, R = 10, T = 14, B = 26;
  if (pts.length < 2) return `<div class="card dim">${pts.length ? 'One session logged. A second one draws the line.' : 'No data.'}</div>`;
  const vs = pts.map(p => p.v), lo = Math.min(...vs), hi = Math.max(...vs), span = hi - lo || 1;
  const x = k => L + (k / (pts.length - 1)) * (W - L - R);
  const y = v => T + (1 - (v - lo) / span) * (H - T - B);
  const d = pts.map((p, k) => `${x(k)},${y(p.v)}`).join(' ');
  const short = d => new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  return `<svg viewBox="0 0 ${W} ${H}" class="chart">
    <text x="${L - 6}" y="${y(hi) + 4}" text-anchor="end">${hi}</text><text x="${L - 6}" y="${y(lo) + 4}" text-anchor="end">${lo}</text>
    <line x1="${L}" x2="${W - R}" y1="${y(hi)}" y2="${y(hi)}" class="g"/><line x1="${L}" x2="${W - R}" y1="${y(lo)}" y2="${y(lo)}" class="g"/>
    <polyline points="${d}" fill="none" stroke="#ff7a1a" stroke-width="2.5" stroke-linejoin="round"/>
    ${pts.map((p, k) => `<circle cx="${x(k)}" cy="${y(p.v)}" r="3.5" fill="#ff7a1a"/>`).join('')}
    <text x="${L}" y="${H - 6}">${short(pts[0].date)}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">${short(pts[pts.length - 1].date)}</text></svg>`;
}

pick();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
