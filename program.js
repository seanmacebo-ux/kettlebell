// ============================================================
// PROGRAM — rep-based hypertrophy training
//
// This exists because the timer doctrine was wrong for the goal.
// 3 x 45s on a clock is low load, far from failure, and few hard
// sets per muscle. Refalo 2023 and Lasevicius 2018 identify that
// exact combination as the worst case for muscle growth.
//
// What replaces it:
//   - Rep ranges, not clock time. Sets taken to 1-3 reps in reserve,
//     because Schoenfeld 2017 found light loads only match heavy
//     loads for hypertrophy WHEN taken close to failure.
//   - Real load logging, so progression is a number and not a vibe.
//   - Hard sets counted per muscle per week against a target,
//     because Schoenfeld 2017 (volume) showed growth scales with
//     hard sets per muscle per week, not with training days.
//   - A bell inventory, so the app knows what you can actually
//     load and can tell you when the equipment is the ceiling.
//
// Self-contained: own view, own localStorage key, .prog- prefixed
// CSS. app.js, style.css and exercises.js are not modified.
// ============================================================

import { EXERCISES, MUSCLE_GROUPS } from './exercises.js';

const PROG_KEY = 'kb-prog';

const PROG_DEFAULTS = {
  v: 1,
  bells: [8, 12, 16],
  pairs: false,
  day: 'A',
  log: {}
};

const ALL_BELLS = [4, 8, 12, 16, 20, 24, 28, 32, 40];

// Weekly hard sets per muscle. 10 is the widely used working
// minimum for growth; Schoenfeld's dose-response shows ~0.37%
// extra growth per additional weekly set, with returns flattening.
const WEEKLY_TARGET = 10;

// Four days, because Sean's honest commitment is 4-5 and volume
// scales with sets per muscle rather than days on the calendar.
const DAYS = {
  A: {
    name: 'Lower — Squat',
    note: 'Quads and glutes lead. Heaviest lower-body day.',
    work: [
      { id: 'goblet-squat', sets: 4, reps: '8-12', note: 'Double front rack if you have pairs. This is the main quad driver.' },
      { id: 'reverse-lunge', sets: 3, reps: '10-12 each', note: 'Long range under load. Do not rush the bottom.' },
      { id: 'double-rdl', sets: 3, reps: '8-12', note: 'Hamstrings through a stretch. Feel it, do not just move it.' },
      { id: 'sumo-deadlift', sets: 3, reps: '6-10', note: 'Heaviest bell you own. Set position, then pull.' },
      { id: 'farmer-carry', sets: 3, reps: '40-60s', note: 'Grip and trunk. Heaviest pair, walk until it slips.' }
    ]
  },
  B: {
    name: 'Upper — Push',
    note: 'Chest, shoulders, triceps. Doubles wherever possible.',
    work: [
      { id: 'floor-press', sets: 4, reps: '8-12', note: 'Both bells. Pause a beat on the floor, no bouncing.' },
      { id: 'push-press', sets: 3, reps: '6-10', note: 'Legs help you past the sticking point, so you can load heavier.' },
      { id: 'squeeze-press', sets: 3, reps: '10-15', note: 'Crush the bells together the whole way. Chest under tension.' },
      { id: 'close-grip-press', sets: 3, reps: '10-15', note: 'Triceps focus.' },
      { id: 'overhead-tricep-extension', sets: 3, reps: '12-15', note: 'Long head under stretch. Slow on the way down.' }
    ]
  },
  C: {
    name: 'Lower — Hinge',
    note: 'Posterior chain. Where kettlebells are genuinely strongest.',
    work: [
      { id: 'staggered-rdl', sets: 4, reps: '8-12 each', note: 'More load per leg than a double RDL at the same bell weight.' },
      { id: 'single-leg-rdl', sets: 3, reps: '8-12 each', note: 'Slow. Balance is the point as much as the load.' },
      { id: 'two-hand-swing', sets: 4, reps: '12-15', note: 'Power, not hypertrophy. Heaviest bell, crisp hips, stop when speed drops.' },
      { id: 'goblet-squat', sets: 3, reps: '12-15', note: 'Higher reps here since day A took the heavy squat work.' },
      { id: 'suitcase-carry', sets: 3, reps: '40s each', note: 'Anti-lateral-flexion. One bell, stay square.' }
    ]
  },
  D: {
    name: 'Upper — Pull',
    note: 'Back, rear delts, biceps. The half swings never touch.',
    work: [
      { id: 'gorilla-row', sets: 4, reps: '10-12 each', note: 'Both bells down, row one at a time. Heavy and stable.' },
      { id: 'single-arm-row', sets: 3, reps: '10-12 each', note: 'Full stretch at the bottom, elbow past the ribs at the top.' },
      { id: 'high-pull', sets: 3, reps: '10-12', note: 'Rear delts and traps.' },
      { id: 'kb-curl', sets: 3, reps: '10-15', note: 'Biceps get almost nothing from swings. This is deliberate.' },
      { id: 'hammer-curl', sets: 3, reps: '10-15', note: 'Brachialis and forearm.' }
    ]
  }
};

// ---------- state ----------
function load() {
  try {
    const raw = localStorage.getItem(PROG_KEY);
    if (!raw) return { ...PROG_DEFAULTS };
    const p = JSON.parse(raw);
    return { ...PROG_DEFAULTS, ...p, log: p.log || {}, v: 1 };
  } catch (e) {
    return { ...PROG_DEFAULTS };
  }
}

function save(s) {
  try { localStorage.setItem(PROG_KEY, JSON.stringify(s)); } catch (e) { /* memory only */ }
}

let S = load();

function set(patch) {
  S = { ...S, ...patch };
  save(S);
  render();
}

function todayKey() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

// Sets logged in the trailing 7 days, counted per muscle using the
// involvement map already in exercises.js.
function weeklyVolume() {
  const out = {};
  MUSCLE_GROUPS.forEach(m => { out[m] = 0; });

  const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
  Object.keys(S.log).forEach(day => {
    const t = new Date(day + 'T00:00:00').getTime();
    if (Number.isNaN(t) || t < cutoff) return;
    S.log[day].forEach(entry => {
      const ex = EXERCISES[entry.ex];
      if (!ex || !ex.muscles) return;
      Object.keys(ex.muscles).forEach(m => {
        // Only count a hard set where the muscle is meaningfully
        // involved. A 0.2 contribution is not a hard set.
        if (ex.muscles[m] >= 0.5 && out[m] !== undefined) out[m] += 1;
      });
    });
  });
  return out;
}

function heaviest() {
  const b = (S.bells || []).slice().sort((a, x) => x - a);
  if (!b.length) return 0;
  return S.pairs ? b[0] * 2 : b[0];
}

function esc(s) {
  return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

// ---------- render ----------
function render() {
  const el = document.getElementById('prog-container');
  if (!el) return;

  const day = DAYS[S.day] || DAYS.A;
  const vol = weeklyVolume();
  const logged = S.log[todayKey()] || [];
  const maxLoad = heaviest();
  const lagging = MUSCLE_GROUPS.filter(m => vol[m] < WEEKLY_TARGET);

  el.innerHTML = `
    <div class="prog-head">
      <h2 class="prog-h2">Program</h2>
      <p class="prog-sub">Rep-based sets taken to 1-3 reps in reserve, not a timer. Log the weight and reps so progression becomes a number instead of a feeling.</p>
    </div>

    <div class="prog-card">
      <h3 class="prog-h3">Your bells</h3>
      <p class="prog-note">The app needs to know what you can actually load. This decides whether the programme is even possible.</p>
      <div class="prog-bells">
        ${ALL_BELLS.map(b => `
          <button class="prog-bell ${S.bells.includes(b) ? 'on' : ''}" data-bell="${b}">${b}kg</button>`).join('')}
      </div>
      <label class="prog-check">
        <input type="checkbox" data-act="pairs" ${S.pairs ? 'checked' : ''}>
        <span>I have pairs of these (doubles everything)</span>
      </label>
      ${maxLoad < 24 ? `
        <p class="prog-warn"><b>Heaviest load available: ${maxLoad}kg.</b> That is likely under the threshold for growth in your bigger lifts. Lasevicius 2018 found loads must clear roughly 30-40% of your one-rep max, and matching volume does not rescue you below it. Two ways out: get pairs or a heavier bell, or take these sets genuinely to 1-2 reps in reserve, which is the one condition under which light loads match heavy ones.</p>`
      : `<p class="prog-ok">Heaviest load available: <b>${maxLoad}kg</b>. Enough to train the main lifts in the 6-12 range.</p>`}
    </div>

    <div class="prog-days">
      ${Object.keys(DAYS).map(k => `
        <button class="prog-day ${k === S.day ? 'on' : ''}" data-day="${k}">
          <span>${k}</span>${esc(DAYS[k].name)}
        </button>`).join('')}
    </div>

    <div class="prog-card">
      <h3 class="prog-h3">${esc(day.name)}</h3>
      <p class="prog-note">${esc(day.note)}</p>
      <div class="prog-work">
        ${day.work.map(w => {
          const ex = EXERCISES[w.id];
          const done = logged.filter(l => l.ex === w.id).length;
          return `
            <div class="prog-ex ${done >= w.sets ? 'done' : ''}">
              <div class="prog-ex-top">
                <span class="prog-ex-name">${esc(ex ? ex.name : w.id)}</span>
                <span class="prog-ex-dose">${w.sets} x ${esc(w.reps)}</span>
              </div>
              <span class="prog-ex-note">${esc(w.note)}</span>
              <div class="prog-ex-foot">
                <span class="prog-sets">${done}/${w.sets} sets logged</span>
                <button class="prog-log" data-log="${w.id}">Log a set</button>
              </div>
            </div>`;
        }).join('')}
      </div>
    </div>

    <div class="prog-card">
      <h3 class="prog-h3">Hard sets this week</h3>
      <p class="prog-note">Counted per muscle over the last 7 days, against a target of ${WEEKLY_TARGET}. This is the number that drives growth, not how many days you trained.</p>
      <div class="prog-vol">
        ${MUSCLE_GROUPS.map(m => {
          const n = vol[m];
          const pct = Math.min(100, (n / WEEKLY_TARGET) * 100);
          return `
            <div class="prog-vol-row">
              <span class="prog-vol-name">${esc(m)}</span>
              <div class="prog-bar"><div class="prog-bar-fill ${n >= WEEKLY_TARGET ? 'hit' : ''}" style="width:${pct}%"></div></div>
              <span class="prog-vol-n">${n}</span>
            </div>`;
        }).join('')}
      </div>
      ${lagging.length ? `<p class="prog-warn">Under target: <b>${lagging.map(esc).join(', ')}</b>. Add sets there before adding days.</p>` : `<p class="prog-ok">Every muscle group is at or above ${WEEKLY_TARGET} hard sets.</p>`}
    </div>

    <p class="prog-foot">
      Rep ranges and proximity to failure: Schoenfeld et al. 2017 (low vs high load) and Refalo et al. 2023 (proximity to failure). Weekly set targets: Schoenfeld, Ogborn &amp; Krieger 2017. Load threshold: Lasevicius et al. 2018. All four are in the Papers tab.<br>
      Logging writes to its own store and never touches your existing workout history.
    </p>
  `;

  bind();
}

function bind() {
  const el = document.getElementById('prog-container');
  if (!el) return;

  el.querySelectorAll('[data-bell]').forEach(btn => {
    btn.addEventListener('click', () => {
      const b = parseInt(btn.dataset.bell, 10);
      const next = S.bells.includes(b) ? S.bells.filter(x => x !== b) : S.bells.concat(b).sort((a, x) => a - x);
      set({ bells: next });
    });
  });

  el.querySelectorAll('[data-act="pairs"]').forEach(box => {
    box.addEventListener('change', () => set({ pairs: box.checked }));
  });

  el.querySelectorAll('[data-day]').forEach(btn => {
    btn.addEventListener('click', () => set({ day: btn.dataset.day }));
  });

  el.querySelectorAll('[data-log]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.log;
      const kg = parseFloat(prompt('Weight in kg for this set?', String(heaviest() || 16)));
      if (Number.isNaN(kg)) return;
      const reps = parseInt(prompt('Reps completed?', '10'), 10);
      if (Number.isNaN(reps)) return;

      const key = todayKey();
      const log = { ...S.log };
      log[key] = (log[key] || []).concat({ ex: id, kg, reps, rir: null });
      set({ log });
    });
  });
}

const PROG_CSS = `
#prog-container { display: flex; flex-direction: column; gap: 15px; padding-bottom: 24px; }
.prog-head { display: flex; flex-direction: column; gap: 6px; }
.prog-h2 { font-size: 1.6rem; font-weight: 800; letter-spacing: -0.02em; color: var(--text); }
.prog-sub { font-size: 0.87rem; color: var(--text-dim); line-height: 1.55; max-width: 60ch; }

.prog-card {
  background: var(--bg-card); border: 1px solid var(--border);
  border-radius: var(--radius); padding: 18px; box-shadow: var(--shadow-card);
  display: flex; flex-direction: column; gap: 12px;
  backdrop-filter: blur(var(--glass-blur)); -webkit-backdrop-filter: blur(var(--glass-blur));
}
.prog-h3 { font-size: 1rem; font-weight: 700; color: var(--text); }
.prog-note { font-size: 0.84rem; color: var(--text-dim); line-height: 1.6; }
.prog-note b, .prog-warn b, .prog-ok b { color: var(--text); font-weight: 650; }

.prog-warn {
  font-size: 0.83rem; line-height: 1.6; color: var(--text-dim);
  background: var(--warning-glow); border: 1px solid rgba(245,158,11,0.32);
  border-radius: var(--radius-sm); padding: 11px 13px;
}
.prog-warn b { color: var(--green-bright); }
.prog-ok {
  font-size: 0.83rem; color: var(--text-dim);
  background: rgba(34,197,94,0.09); border: 1px solid rgba(34,197,94,0.25);
  border-radius: var(--radius-sm); padding: 10px 13px;
}
.prog-ok b { color: #86efac; }

.prog-bells { display: flex; flex-wrap: wrap; gap: 7px; }
.prog-bell {
  font-family: var(--font-mono); font-size: 0.8rem; font-weight: 600;
  padding: 8px 13px; border-radius: var(--radius-sm); cursor: pointer;
  background: var(--bg-input); color: var(--text-muted); border: 1px solid var(--border);
}
.prog-bell.on { background: var(--green-glow); color: var(--green-bright); border-color: var(--green); }

.prog-check { display: flex; align-items: center; gap: 10px; cursor: pointer; }
.prog-check input { width: 19px; height: 19px; accent-color: var(--green); flex-shrink: 0; }
.prog-check span { font-size: 0.85rem; font-weight: 600; color: var(--text); }

.prog-days { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 8px; }
.prog-day {
  display: flex; flex-direction: column; gap: 3px; text-align: left;
  font-family: var(--font-ui); font-size: 0.78rem; font-weight: 600;
  padding: 11px 13px; border-radius: var(--radius-sm); cursor: pointer;
  background: var(--bg-card-solid); color: var(--text-dim); border: 1px solid var(--border);
}
.prog-day span { font-family: var(--font-mono); font-size: 0.62rem; letter-spacing: 0.12em; color: var(--text-muted); }
.prog-day.on { background: var(--green-glow); color: var(--green-bright); border-color: var(--green); }
.prog-day.on span { color: var(--green-bright); }

.prog-work { display: flex; flex-direction: column; gap: 10px; }
.prog-ex {
  background: var(--bg-card-solid); border: 1px solid var(--border);
  border-radius: var(--radius-sm); padding: 13px 15px;
  display: flex; flex-direction: column; gap: 5px;
}
.prog-ex.done { border-color: rgba(34,197,94,0.4); }
.prog-ex-top { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.prog-ex-name { font-size: 0.93rem; font-weight: 650; color: var(--text); }
.prog-ex-dose {
  font-family: var(--font-mono); font-size: 0.8rem; color: var(--green-bright);
  background: var(--green-glow); padding: 2px 8px; border-radius: var(--radius-xs); white-space: nowrap;
}
.prog-ex-note { font-size: 0.76rem; color: var(--text-muted); line-height: 1.5; }
.prog-ex-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 4px; }
.prog-sets { font-family: var(--font-mono); font-size: 0.72rem; color: var(--text-muted); }
.prog-log {
  font-family: var(--font-ui); font-size: 0.76rem; font-weight: 650; cursor: pointer;
  padding: 6px 12px; border-radius: var(--radius-xs);
  background: var(--green); color: #1a1408; border: none;
}

.prog-vol { display: flex; flex-direction: column; gap: 7px; }
.prog-vol-row { display: grid; grid-template-columns: 88px 1fr 26px; align-items: center; gap: 10px; }
.prog-vol-name { font-size: 0.76rem; color: var(--text-dim); }
.prog-bar { height: 7px; background: var(--bg-input); border-radius: 999px; overflow: hidden; }
.prog-bar-fill { height: 100%; background: var(--text-muted); border-radius: 999px; transition: width 0.3s ease; }
.prog-bar-fill.hit { background: #4ade80; }
.prog-vol-n { font-family: var(--font-mono); font-size: 0.74rem; color: var(--text-dim); text-align: right; font-variant-numeric: tabular-nums; }

.prog-foot {
  font-family: var(--font-mono); font-size: 0.65rem; line-height: 1.7;
  color: var(--text-muted); border-top: 1px solid var(--border); padding-top: 14px;
}

@media (max-width: 420px) {
  .prog-card { padding: 15px; }
  .prog-vol-row { grid-template-columns: 74px 1fr 24px; }
}
`;

function injectStyles() {
  if (document.getElementById('prog-styles')) return;
  const t = document.createElement('style');
  t.id = 'prog-styles';
  t.textContent = PROG_CSS;
  document.head.appendChild(t);
}

function init() {
  if (!document.getElementById('prog-container')) return;
  injectStyles();
  render();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
