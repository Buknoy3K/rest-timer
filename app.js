const app = document.getElementById('app');
let steps = [], i = 0, endAt = 0, rest = 0, fired = false, ticker = null, wake = null, ctx = null;

const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const esc = s => String(s ?? '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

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

function pick() {
  clearInterval(ticker);
  steps = [];
  if (wake) { wake.release().catch(() => {}); wake = null; }
  app.innerHTML = `<h1>Pick a session</h1><div class="dim">Rest timer · works offline</div><div class="list">` +
    Object.entries(WORKOUTS).map(([k, w]) =>
      `<button class="pick" data-k="${k}"><b>${w.label}</b><span>${esc(w.title)}<small>${esc(w.sub)}</small></span></button>`).join('') + `</div>`;
  app.querySelectorAll('.pick').forEach(b => b.onclick = () => start(b.dataset.k));
}

function start(k) {
  steps = buildSteps(WORKOUTS[k]);
  i = 0;
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); // unlock audio on a tap
  if (ctx.resume) ctx.resume();
  keepAwake();
  showSet();
}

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
    <button class="big" id="done">${s.rest ? 'Set done' : 'Finish session'}</button>`;
  wireTop();
  document.getElementById('done').onclick = () => (s.rest ? startRest(s.rest) : finish());
}

function startRest(sec) {
  rest = sec; endAt = Date.now() + sec * 1000; fired = false;
  const nx = steps[i + 1];
  app.innerHTML = header() + `<div class="body">
    <div class="setno">Rest</div>
    <div class="timer" id="t">${fmt(sec)}</div>
    <div class="row"><button id="m">−15 s</button><button id="p">+15 s</button></div></div>
    <div class="next">Next: <b>${esc(nx.name)}</b> · set ${nx.set} of ${nx.of} · ${esc(nx.reps)} reps</div>
    <button class="big" id="go" style="margin-top:12px">Skip rest</button>`;
  wireTop();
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

function next() { i++; showSet(); }

function finish() {
  clearInterval(ticker);
  if (wake) { wake.release().catch(() => {}); wake = null; }
  app.innerHTML = `<div class="body"><div class="name">Session done</div><div class="dim">${steps.length} sets completed.</div></div>
    <button class="big" id="h">Back to sessions</button>`;
  document.getElementById('h').onclick = pick;
}

pick();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
