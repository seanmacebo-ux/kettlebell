// ============================================================
// MISHKA — pregnancy and postpartum training track
//
// Built against the 2019 Canadian Guideline for Physical Activity
// throughout Pregnancy (Mottola et al., BJSM), ACOG Committee Opinion
// 804, and Selman et al. 2022 (IJSPT) for the postpartum phases.
//
// Design notes:
//  - Guideline-mandated clearance gate. Nothing programme-shaped
//    renders until her provider has signed off. This is step one in
//    the guidelines themselves, not defensive decoration.
//  - Everything is symptom-gated, not calendar-gated. Week numbers
//    order the content; symptoms decide what she actually does.
//  - Self-contained: own view, own localStorage key, injected styles
//    prefixed .preg-. app.js and style.css are untouched.
// ============================================================

const PREG_KEY = 'kb-preg';
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const PREG_DEFAULTS = {
  v: 1,
  cleared: false,
  anchorWeek: 9,
  anchorDate: '2026-07-26',
  mode: 'prenatal',
  ppWeek: 0
};

// Absolute contraindications - Canadian guideline Table 2.
const ABSOLUTE = [
  'Ruptured membranes',
  'Premature labour',
  'Unexplained persistent vaginal bleeding',
  'Placenta praevia after 28 weeks',
  'Pre-eclampsia',
  'Incompetent cervix',
  'Intrauterine growth restriction',
  'High-order multiple pregnancy (triplets or more)',
  'Uncontrolled type 1 diabetes, hypertension or thyroid disease',
  'Other serious cardiovascular, respiratory or systemic disorder'
];

const RELATIVE = [
  'Recurrent pregnancy loss',
  'History of spontaneous preterm birth',
  'Gestational hypertension',
  'Symptomatic anaemia',
  'Malnutrition or eating disorder',
  'Twin pregnancy after week 28',
  'Other significant medical conditions'
];

// Box 2 - stop and seek care immediately. Always on screen.
const STOP_SIGNS = [
  'Persistent excessive shortness of breath that does not resolve on rest',
  'Severe chest pain',
  'Regular painful uterine contractions',
  'Vaginal bleeding',
  'Persistent loss of fluid from the vagina',
  'Persistent dizziness or faintness that does not resolve on rest'
];

// Trimester phases. Each carries what is green, what changes, and why.
const PHASES = [
  {
    id: 't1',
    from: 0,
    to: 13,
    name: 'First trimester',
    range: 'Weeks 1-13',
    headline: 'Everything is green. Keep training.',
    body: 'First-trimester activity did not increase the odds of miscarriage or congenital anomalies in the guideline evidence, and two separate meta-analyses covering over 266,000 participants found no association. Nothing needs restricting yet. The realistic limiter right now is nausea and fatigue, not risk.',
    green: [
      'Full glute and hamstring work: hip thrusts, RDLs, goblet squats, split squats, glute bridges, hip abduction',
      'Kettlebell swings and deadlifts at your usual load',
      'Supine positions - no restriction this trimester under any guideline',
      'Yoga and stretching (not hot yoga - heat is one of the few rules with real evidence)',
      'Pelvic floor training daily, with proper technique instruction'
    ],
    modify: [
      'Train to effort, not to failure - shift the intent from chasing PRs to maintaining',
      'Use the talk test as the primary intensity gauge. The old 140 bpm rule was dropped in 1994 and has no evidence behind it'
    ]
  },
  {
    id: 't2',
    from: 14,
    to: 27,
    name: 'Second trimester',
    range: 'Weeks 14-27',
    headline: 'Small, specific modifications start. Most things continue.',
    body: 'The supine rule begins around 16-20 weeks - but it is symptom-contingent, not a week-number cutoff. The guideline rates it weak, very low quality, and says outright it is primarily based on expert opinion. Modify if she feels light-headed, nauseated or unwell lying flat; otherwise it is not a hard stop.',
    green: [
      'All hip-dominant glute work continues: hip thrusts (shoulders elevated), RDLs, split squats, hip abduction',
      'Anti-rotation and anti-extension core: Pallof press, bird dog, side plank',
      'Kettlebell deadlifts and swings, watching for symptoms'
    ],
    modify: [
      'Supine: modify if light-headed, nauseated or unwell. Consider incline as the default for longer bouts',
      'Drop repeated loaded lumbar flexion - crunches, sit-ups, toes-to-bar',
      'Use coning or doming along the midline as the live test. Modify or drop anything that produces it repeatedly',
      'Bilateral before unilateral as balance shifts. Wider stances as the belly grows',
      'Reduce reliance on breath-holding. Not banned - the guideline trigger is light-headedness only - but exhale through effort where you can'
    ]
  },
  {
    id: 't3',
    from: 28,
    to: 42,
    name: 'Third trimester',
    range: 'Week 28 onward',
    headline: 'Keep the floor: at least 2 resistance days a week, full body.',
    body: 'The frequency floor holds through the third trimester. The risk under discussion has never been that she trains - it is that she stops. Women who maintained training to delivery reported fewer complications than those who backed off.',
    green: [
      'Hip thrusts, supported split squats, hip abduction, glute bridges',
      'Seated and supported upper body work',
      'Walking, and stretching or prenatal yoga'
    ],
    modify: [
      'Range of motion shrinks as the belly grows - elevate, incline, widen the stance',
      'Avoid bar or bell paths that travel over the abdomen. Break lifts into single-joint or offset variants',
      'Drop ballistic swings and overhead work if balance or symptoms say so - snatches go first',
      'Anything with a plausible fall risk comes out',
      'Ventilated space and hydration. Heat limits are one of the few rules with solid evidence'
    ]
  }
];

// Postpartum. Selman et al. 2022 IJSPT phase tables, cross-checked
// against Goom/Donnelly/Brockwell 2019 and Christopher 2024 Delphi.
// Evidence class is expert consensus throughout - no RCT defines these.
const POSTPARTUM = [
  {
    from: 0, to: 2, name: 'Weeks 0-2', focus: 'Recover. Nothing is being lost.',
    items: [
      'Diaphragmatic breathing',
      'Gentle pain-free mobility',
      'Body mechanics for lifting, carrying and feeding - this is real load',
      'Short household walking only',
      'Effort level 0-2 out of 10'
    ]
  },
  {
    from: 3, to: 4, name: 'Weeks 3-4', focus: 'Reconnect before you reload.',
    items: [
      'Walking programme, under 10-15 minutes at a time',
      'Deep core coordination: supine, side-lying, quadruped, around 20 holds of 5 seconds',
      'Double-leg bridges',
      'Pelvic floor contract and relax, short 5-second holds',
      'Watch symptoms over the following 24-48 hours before adding anything'
    ]
  },
  {
    from: 5, to: 6, name: 'Weeks 5-6', focus: 'Glutes come back first.',
    items: [
      'Walking to 20-30 minutes',
      'Muscular endurance: 15-30 reps with light load - the baby works as the weight',
      'Clamshells and reverse clamshells',
      'Standing hip abduction and hip extension',
      'Quadruped fire hydrants and donkey kicks',
      'Sit-to-stand, double-leg calf raises, four-way straight leg raise',
      'Pelvic floor long holds, 10 seconds'
    ]
  },
  {
    from: 7, to: 12, name: 'Weeks 7-12', focus: 'Load returns. Impact is earned, not scheduled.',
    items: [
      'Strength work: 8-12 reps as tolerated - squats, step-ups, single-leg sit-to-stand',
      'Progress double-leg to single-leg',
      'Horizontal impact before upright impact',
      'Kettlebell swing variations in all three planes are an impact-readiness marker here, not a risk',
      'Short jogging bouts under 20 seconds may fit from around week 8, then monitor 48 hours',
      'Internal pelvic floor assessment if wanted - the key question for a lifter is whether she needs up-training or down-training'
    ]
  },
  {
    from: 13, to: 999, name: 'Week 13 onward', focus: 'Return to full training.',
    items: [
      'Progressive load and volume, increasing roughly 2-10% a week',
      'Impact graded from horizontal to upright',
      'Readiness gate before running: walk 30 minutes symptom-free, plus one minute each of step-ups, wall sits, single-leg squats, double-leg squats and plank, all symptom-free',
      'Real-world benchmark: women who lifted through pregnancy returned to weightlifting at around 3 months, Olympic lifting at 4'
    ]
  }
];

const PP_RULES = [
  'The six-week check is clearance to <b>begin progressive loading</b>, not clearance to resume previous training.',
  'Any leaking, heaviness, dragging or pain under load is a stop-and-reassess signal, never something to push through.',
  'A pelvic health physiotherapy assessment is the highest-value referral available. Around half the women in the largest heavy-lifting cohort saw one.',
  'Exercise does not reduce milk supply or change its composition, given hydration and enough calories. Feed or pump before training.',
  'Caesarean is abdominal surgery. No loaded trunk flexion or heavy bracing until cleared. No trial compares return timelines by delivery mode - this is clinical judgement, not data.'
];

function pregLoad() {
  try {
    const raw = localStorage.getItem(PREG_KEY);
    if (!raw) return { ...PREG_DEFAULTS };
    return { ...PREG_DEFAULTS, ...JSON.parse(raw), v: 1 };
  } catch (e) {
    return { ...PREG_DEFAULTS };
  }
}

function pregSave(s) {
  try {
    localStorage.setItem(PREG_KEY, JSON.stringify(s));
  } catch (e) {
    /* storage blocked - still works in memory for this session */
  }
}

// Weeks advance from a stored anchor so she never has to update it manually.
function currentWeek(s) {
  const anchor = new Date(s.anchorDate + 'T00:00:00');
  if (Number.isNaN(anchor.getTime())) return s.anchorWeek;
  const elapsed = Math.floor((Date.now() - anchor.getTime()) / WEEK_MS);
  return Math.min(42, Math.max(1, s.anchorWeek + elapsed));
}

function phaseFor(week) {
  return PHASES.find(p => week >= p.from && week <= p.to) || PHASES[PHASES.length - 1];
}

function ppPhaseFor(week) {
  return POSTPARTUM.find(p => week >= p.from && week <= p.to) || POSTPARTUM[POSTPARTUM.length - 1];
}

function pregEsc(str) {
  return String(str).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
}

function list(items, cls) {
  return `<ul class="preg-list ${cls || ''}">${items.map(i => `<li>${pregEsc(i)}</li>`).join('')}</ul>`;
}

function clearanceGate(s) {
  return `
    <div class="preg-card preg-gate">
      <span class="preg-tag">Step one, per the guidelines</span>
      <h3 class="preg-h3">Clearance from your OB or midwife</h3>
      <p class="preg-body">Every guideline here - ACOG 804, the 2019 Canadian guideline, WHO 2020 - conditions all of it on the absence of contraindications, and only your provider can rule those out. The named screening tool is the <b>Get Active Questionnaire for Pregnancy</b> (formerly PARmed-X), completed with them.</p>
      <p class="preg-body">Once that is done, tick below and the programme unlocks.</p>

      <div class="preg-split">
        <div>
          <h4 class="preg-h4">Absolute contraindications</h4>
          ${list(ABSOLUTE)}
        </div>
        <div>
          <h4 class="preg-h4">Relative - discuss, don't assume</h4>
          ${list(RELATIVE)}
        </div>
      </div>

      <label class="preg-check">
        <input type="checkbox" id="preg-cleared" ${s.cleared ? 'checked' : ''}>
        <span>My OB or midwife has cleared me to exercise</span>
      </label>
    </div>`;
}

function stopBlock() {
  return `
    <div class="preg-card preg-stop">
      <h3 class="preg-h3">Stop and seek care immediately</h3>
      ${list(STOP_SIGNS)}
      <p class="preg-fine">Canadian guideline, Box 2. These are not "take it easy" signals - they are stop-and-call signals.</p>
    </div>`;
}

function prenatalView(s) {
  const week = currentWeek(s);
  const phase = phaseFor(week);

  return `
    <div class="preg-card preg-now">
      <div class="preg-week">
        <span class="preg-k">Week</span>
        <span class="preg-v">${week}</span>
        <span class="preg-u">${pregEsc(phase.name)} &middot; ${pregEsc(phase.range)}</span>
      </div>
      <p class="preg-headline">${pregEsc(phase.headline)}</p>
      <p class="preg-body">${pregEsc(phase.body)}</p>
    </div>

    <div class="preg-card">
      <h3 class="preg-h3">Green light</h3>
      ${list(phase.green, 'preg-ok')}
    </div>

    <div class="preg-card">
      <h3 class="preg-h3">Modify</h3>
      ${list(phase.modify, 'preg-mod')}
    </div>

    <div class="preg-card preg-anchor">
      <span class="preg-tag">Daily, non-negotiable</span>
      <h3 class="preg-h3">Pelvic floor</h3>
      <p class="preg-body">The highest-value thing on this entire page, and it costs nothing. A Cochrane review of 46 trials and 10,832 participants found antenatal pelvic floor training cut the odds of becoming incontinent in late pregnancy by around 62%.</p>
      <p class="preg-warn"><b>Important for someone who lifts:</b> strength athletes often have an <i>overactive</i> pelvic floor, where more squeezing makes things worse. You need relaxation work as well as contraction, and technique instruction to know which one you actually need. Whole-body strength is no proxy - squat and deadlift numbers show almost no correlation with pelvic floor strength.</p>
    </div>

    <div class="preg-card">
      <h3 class="preg-h3">Glutes and hamstrings</h3>
      <p class="preg-body">Your priority, and it is green-lit. Hip-dominant patterns carry no trimester-specific restriction right now. The closest direct evidence is a 2025 trial where hip abductor strengthening produced the largest reduction in pregnancy-related pelvic girdle pain.</p>
      ${list([
        'Hip thrusts - shoulders elevated on a bench, so not supine anyway',
        'Romanian deadlifts, kettlebell or barbell',
        'Goblet and front-racked squats to comfortable depth',
        'Split squats and reverse lunges',
        'Glute bridges, single and double leg',
        'Banded hip abduction, clamshells, lateral walks',
        'Kettlebell deadlifts and swings - watch for pelvic floor symptoms, coning, and balance'
      ])}
      <p class="preg-fine">Frequency floor: at least 2 resistance sessions a week, full body, every trimester including the third.</p>
    </div>

    <div class="preg-card">
      <h3 class="preg-h3">What the evidence actually says</h3>
      <p class="preg-body">The highest-graded statement in the 2019 Canadian guideline - a strong recommendation on high-quality evidence, the only high-quality rating in the document - is that pregnant women should do <b>both aerobic and resistance training</b>, and that adding yoga or gentle stretching helps too. Combined beats aerobic alone.</p>
      <p class="preg-body">A meta-analysis of 50 studies and 47,619 participants found resistance training in pregnancy cut gestational hypertension by 58%, gestational diabetes by 38% and perinatal mood disorders by 52%, with no adverse effect on caesarean rate, tearing, labour duration or birth weight.</p>
      <p class="preg-body"><b>Most of the restrictions people repeat are expert opinion, and the guidelines say so.</b> The supine rule is rated very low quality and primarily expert opinion. Breath-holding is symptom-triggered only. And the relaxin story does not hold: joint laxity is real, but it does not correlate with relaxin levels, and the higher-quality studies found no link to pain. Do not let it be used as a reason to stop training.</p>
      <p class="preg-fine">Rules that <b>do</b> have real evidence, and should be followed exactly: the contraindication screen, heat limits, fall and trauma avoidance, the stop-sign list, and pelvic floor training.</p>
    </div>

    <div class="preg-card">
      <h3 class="preg-h3">Honestly unknown</h3>
      ${list([
        'There is not one single study of kettlebell training during pregnancy. Everything kettlebell-specific here is extrapolation - defensible, but extrapolation',
        'Chronic heavy loading across a full pregnancy has only survey data behind it, never a prospective trial',
        'Chronic breath-holding has never been studied at all',
        'Optimal load prescription in pregnancy is named as the central gap by the 2025 meta-analysis itself'
      ])}
    </div>`;
}

function postpartumView(s) {
  const phase = ppPhaseFor(s.ppWeek);

  return `
    <div class="preg-card preg-now">
      <div class="preg-week">
        <span class="preg-k">Postpartum week</span>
        <span class="preg-v">${s.ppWeek}</span>
        <span class="preg-u">${pregEsc(phase.name)}</span>
      </div>
      <p class="preg-headline">${pregEsc(phase.focus)}</p>
      <label class="preg-field">
        <span>Weeks since birth</span>
        <input type="number" id="preg-ppweek" value="${s.ppWeek}" min="0" max="104" step="1" inputmode="numeric">
      </label>
    </div>

    <div class="preg-card">
      <h3 class="preg-h3">${pregEsc(phase.name)}</h3>
      ${list(phase.items)}
    </div>

    <div class="preg-card preg-anchor">
      <h3 class="preg-h3">The rules that override the timeline</h3>
      <ul class="preg-list">${PP_RULES.map(r => `<li>${r}</li>`).join('')}</ul>
      <p class="preg-fine">Phase tables from Selman et al. 2022 (IJSPT), cross-checked against Goom, Donnelly &amp; Brockwell 2019 and the Christopher 2024 international Delphi consensus. Evidence class is <b>expert consensus throughout</b> - no randomised trial defines postpartum return-to-lifting timelines. These are symptom-gated, not calendar-gated.</p>
    </div>`;
}

function pregRender(s) {
  const el = document.getElementById('preg-container');
  if (!el) return;

  const week = currentWeek(s);

  el.innerHTML = `
    <div class="preg-head">
      <h2 class="preg-h2">Mishka</h2>
      <p class="preg-sub">Pregnancy and postpartum training, built from the 2019 Canadian guideline, ACOG 804, and the postpartum consensus literature. Week numbers order the content. Symptoms decide what you actually do.</p>
    </div>

    ${!s.cleared ? clearanceGate(s) : ''}

    ${s.cleared ? `
      <div class="preg-modes">
        <button class="preg-mode ${s.mode === 'prenatal' ? 'active' : ''}" data-mode="prenatal">Pregnant &middot; wk ${week}</button>
        <button class="preg-mode ${s.mode === 'postpartum' ? 'active' : ''}" data-mode="postpartum">Postpartum</button>
      </div>

      ${stopBlock()}

      ${s.mode === 'prenatal' ? prenatalView(s) : postpartumView(s)}

      <div class="preg-card preg-gate-mini">
        <label class="preg-check">
          <input type="checkbox" id="preg-cleared" checked>
          <span>Cleared by my OB or midwife</span>
        </label>
        <p class="preg-fine">Untick this if anything changes. Re-screening is warranted at any new symptom, diagnosis or complication.</p>
      </div>
    ` : ''}

    <p class="preg-foot">
      Sources: Mottola et al. 2019 Canadian Guideline (BJSM) &middot; ACOG Committee Opinion 804 &middot; WHO 2020 &middot; Prevett et al. 2025 (BJSM) &middot; Woodley et al. 2020 Cochrane &middot; Selman et al. 2022 (IJSPT) &middot; Christopher et al. 2024 Delphi.<br>
      This summarises published clinical guidelines. It is not personal medical advice and does not replace your provider, who is the only one who can screen you for contraindications.
    </p>
  `;

  pregBind(s);
}

function pregBind(s) {
  const el = document.getElementById('preg-container');
  if (!el) return;

  el.querySelectorAll('#preg-cleared').forEach(box => {
    box.addEventListener('change', () => {
      const next = { ...s, cleared: box.checked };
      pregSave(next);
      pregRender(next);
    });
  });

  el.querySelectorAll('.preg-mode').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = { ...s, mode: btn.dataset.mode };
      pregSave(next);
      pregRender(next);
    });
  });

  const pp = el.querySelector('#preg-ppweek');
  if (pp) {
    pp.addEventListener('change', () => {
      const val = parseInt(pp.value, 10);
      if (Number.isNaN(val)) return;
      const next = { ...s, ppWeek: Math.max(0, Math.min(104, val)) };
      pregSave(next);
      pregRender(next);
    });
  }
}

const PREG_CSS = `
#preg-container { display: flex; flex-direction: column; gap: 16px; padding-bottom: 24px; }
.preg-head { display: flex; flex-direction: column; gap: 6px; }
.preg-h2 { font-size: 1.6rem; font-weight: 800; letter-spacing: -0.02em; color: var(--text); }
.preg-sub { font-size: 0.88rem; color: var(--text-dim); line-height: 1.55; max-width: 62ch; }

.preg-card {
  background: var(--bg-card); border: 1px solid var(--border);
  border-radius: var(--radius); padding: 18px;
  box-shadow: var(--shadow-card);
  display: flex; flex-direction: column; gap: 11px;
  backdrop-filter: blur(var(--glass-blur));
  -webkit-backdrop-filter: blur(var(--glass-blur));
}
.preg-h3 { font-size: 1rem; font-weight: 700; color: var(--text); letter-spacing: -0.01em; }
.preg-h4 { font-size: 0.72rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--text-muted); margin-bottom: 7px; }
.preg-body { font-size: 0.87rem; color: var(--text-dim); line-height: 1.6; }
.preg-body b { color: var(--text); font-weight: 650; }
.preg-fine { font-size: 0.75rem; color: var(--text-muted); line-height: 1.55; }
.preg-fine b { color: var(--text-dim); }

.preg-tag {
  font-family: var(--font-mono); font-size: 0.6rem; letter-spacing: 0.11em;
  text-transform: uppercase; color: var(--mg-glutes);
}
.preg-headline { font-size: 1rem; font-weight: 650; color: var(--green-bright); line-height: 1.45; }

.preg-gate { border-color: var(--mg-glutes); box-shadow: inset 0 0 30px rgba(244, 114, 182, 0.07); }
.preg-gate-mini { padding: 14px 18px; gap: 7px; }
.preg-stop { border-color: rgba(239, 68, 68, 0.45); background: rgba(239, 68, 68, 0.05); }
.preg-stop .preg-h3 { color: var(--danger); }
.preg-stop .preg-list li::before { background: var(--danger); }
.preg-anchor { border-color: rgba(244, 114, 182, 0.35); }
.preg-now { border-color: var(--green); box-shadow: inset 0 0 26px var(--green-glow); }

.preg-week { display: flex; flex-direction: column; gap: 1px; }
.preg-k { font-family: var(--font-mono); font-size: 0.6rem; letter-spacing: 0.11em; text-transform: uppercase; color: var(--text-muted); }
.preg-v { font-family: var(--font-mono); font-size: 2.1rem; font-weight: 700; line-height: 1.05; color: var(--green-bright); font-variant-numeric: tabular-nums; }
.preg-u { font-size: 0.78rem; color: var(--text-dim); }

.preg-list { list-style: none; display: flex; flex-direction: column; gap: 7px; }
.preg-list li {
  position: relative; padding-left: 16px;
  font-size: 0.85rem; color: var(--text-dim); line-height: 1.55;
}
.preg-list li::before {
  content: ''; position: absolute; left: 0; top: 0.55em;
  width: 5px; height: 5px; border-radius: 50%; background: var(--text-muted);
}
.preg-list li b { color: var(--text); font-weight: 650; }
.preg-list li i { color: var(--text); font-style: italic; }
.preg-ok li::before { background: #4ade80; }
.preg-mod li::before { background: var(--green); }

.preg-split { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }

.preg-check { display: flex; align-items: flex-start; gap: 10px; cursor: pointer; }
.preg-check input { width: 20px; height: 20px; accent-color: var(--green); flex-shrink: 0; margin-top: 1px; }
.preg-check span { font-size: 0.88rem; font-weight: 600; color: var(--text); line-height: 1.4; }

.preg-field { display: flex; flex-direction: column; gap: 6px; max-width: 190px; }
.preg-field span { font-size: 0.75rem; font-weight: 600; color: var(--text-dim); }
.preg-field input {
  font-family: var(--font-mono); font-size: 0.95rem;
  background: var(--bg-input); color: var(--text);
  border: 1px solid var(--border-solid); border-radius: var(--radius-xs);
  padding: 9px 11px; width: 100%;
}
.preg-field input:focus { outline: none; border-color: var(--green); box-shadow: 0 0 0 3px var(--green-glow); }

.preg-modes { display: flex; gap: 8px; }
.preg-mode {
  flex: 1; font-family: var(--font-ui); font-size: 0.82rem; font-weight: 650;
  padding: 11px 12px; border-radius: var(--radius-sm); cursor: pointer;
  background: var(--bg-card-solid); color: var(--text-dim);
  border: 1px solid var(--border);
}
.preg-mode.active { background: var(--green-glow); color: var(--green-bright); border-color: var(--green); }

.preg-warn {
  font-size: 0.83rem; line-height: 1.55; color: var(--text-dim);
  background: var(--warning-glow); border: 1px solid rgba(245, 158, 11, 0.3);
  border-radius: var(--radius-sm); padding: 11px 13px;
}
.preg-warn b { color: var(--green-bright); }
.preg-warn i { color: var(--text); font-style: italic; }

.preg-foot {
  font-family: var(--font-mono); font-size: 0.65rem; line-height: 1.7;
  color: var(--text-muted); border-top: 1px solid var(--border); padding-top: 14px;
}

@media (max-width: 420px) { .preg-card { padding: 15px; } }
`;

function pregInjectStyles() {
  if (document.getElementById('preg-styles')) return;
  const tag = document.createElement('style');
  tag.id = 'preg-styles';
  tag.textContent = PREG_CSS;
  document.head.appendChild(tag);
}

function pregInit() {
  if (!document.getElementById('preg-container')) return;
  pregInjectStyles();
  pregRender(pregLoad());
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', pregInit);
} else {
  pregInit();
}
