// ============================================================
// FUEL — macro + supplement dose calculator
// Self-contained module. Renders into #fuel-container.
// Styles are injected below, all prefixed .fuel- to avoid
// collisions with style.css. State lives in its own
// localStorage key so kb-data (workout schema v2) is untouched.
// ============================================================

const STORE_KEY = 'kb-fuel';

const DEFAULTS = {
  v: 1,
  weight: 80,
  height: 178,
  age: 32,
  sex: 'm',
  activity: 1.375,
  goal: 0.10,
  pro: 1.8,
  fat: 1.0,
  meals: 4
};

const ACTIVITY_OPTS = [
  [1.2, 'Desk job, barely moving'],
  [1.375, 'Desk job + 3-5 sessions/wk'],
  [1.55, 'Active job or 6+ sessions/wk'],
  [1.725, 'Very active, physical job']
];

const GOAL_OPTS = [
  [0.10, 'Lean bulk (+10%)'],
  [0.15, 'Faster bulk (+15%)'],
  [0, 'Recomp - hold weight'],
  [-0.15, 'Cut (-15%)']
];

// Sourcing. "Organic creatine" does not exist - creatine monohydrate is
// synthesised from sarcosine and cyanamide, so organic certification has
// nothing to attach to. The real purity axis is DCD / DHT / creatinine,
// and that is what the AlzChem brands certify.
const BUY = [
  ['Foundation Creatine Monohydrate, 400 g', 'Dis-Chem, about R500. Made with Creapure. Roughly 80 days at 5 g, so about R190 a month. Best value by a distance.', 'best'],
  ['Creapure or Creavitalis on the tub', 'Both are AlzChem, Trostberg, same line, 99.9% pure. Creavitalis is just milled finer. Treat them as equivalent - most buyer guides miss this.', ''],
  ['Ingredients should read one line', 'Creatine monohydrate. Nothing else. Any flavour, sweetener or "matrix" is dilution you are paying for.', ''],
  ['Skip anything labelled organic', 'Certification applies to farmed products. A synthesised molecule cannot carry it, so the word signals marketing, not purity.', 'avoid'],
  ['Skip HCl, buffered, Kre-Alkalyn', 'All cost more. None has ever beaten plain monohydrate in a trial.', 'avoid'],
  ['Why the brand matters at all', 'Testing of 33 commercial creatines found about half breached EFSA contaminant limits. Non-German product has been measured at 5.4% dicyandiamide - over a thousand times the limit.', 'warn']
];

// Six categories, each with an evidentiary job. Gap audit: any box you
// cannot name three things you actually buy for is the one to grow.
const FOODS = [
  ['Anchor proteins', 'Hit the daily protein number', 'Eggs, fish, beef, lamb, yoghurt if dairy allows, whey isolate. Plant side: soy, tofu, lentils, pea-rice blend.', 'Whole eggs beat protein-matched egg whites for synthesis by about 40%. Buy whole foods, not isolated macros.'],
  ['Red meat and oily fish', 'Background creatine, iron, omega-3', 'Sardines and pilchards are the highest nutrient-per-rand item in the country - omega-3, vitamin D, complete protein, calcium from the bones.', 'Food gives you 1-2 g creatine a day. You cannot eat your way to a 5 g dose without a kilo of steak.'],
  ['Energy-dense carbs', 'A floor, not a maximiser', 'Samp and beans, sorghum, rice, potatoes, oats, maize meal, fruit. Samp and beans is complementary - maize lacks lysine, beans lack methionine, together they are complete.', 'At least 3-5 g/kg. More than enough buys nothing; under it costs training quality.'],
  ['Fats', 'Hormonal and vitamin floor', 'Olive oil, nuts, seeds, avocado, egg yolks. Oily fish two or three times a week.', '0.5-1.5 g/kg. Set the floor, let carbs fill the rest.'],
  ['Fibre and micronutrients', 'Close the actual gaps', 'Morogo, spinach, legumes, butternut, sweet potato, flaxseed, pumpkin seeds, avocado.', 'Target 14 g fibre per 1000 kcal - so the target climbs as you bulk. Ramp it over 2-3 weeks with water or digestion goes sideways.'],
  ['Bone broth and collagen', 'Connective tissue, NOT protein', 'Keep the broth as food. For the tendon effect, 15 g gelatin or hydrolysed collagen plus vitamin C, 30-60 min before you train.', 'Collagen scores about zero on DIAAS and has no tryptophan. A cup of broth is roughly 0.25 g leucine - you would need twelve. Timing before load is the whole intervention.']
];

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return { ...DEFAULTS };
    const parsed = JSON.parse(raw);
    return { ...DEFAULTS, ...parsed, v: 1 };
  } catch (e) {
    return { ...DEFAULTS };
  }
}

function save(s) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(s));
  } catch (e) {
    /* storage full or blocked - calculator still works in-memory */
  }
}

// ---- the maths -------------------------------------------------
// BMR: Mifflin-St Jeor. Protein breakpoint: Morton 2018 (1.62 g/kg).
// Fat range: Iraki 2019 (0.5-1.5 g/kg). Carbs: remainder, floor 3 g/kg.
// Fibre: 14 g per 1000 kcal. Doses: ISSN position stands.
function compute(s) {
  const bmr = 10 * s.weight + 6.25 * s.height - 5 * s.age + (s.sex === 'm' ? 5 : -161);
  const maintenance = bmr * s.activity;
  const kcal = maintenance * (1 + s.goal);

  const proteinG = s.weight * s.pro;
  const fatG = s.weight * s.fat;
  const carbG = (kcal - proteinG * 4 - fatG * 9) / 4;
  const fibreG = (kcal / 1000) * 14;

  return {
    bmr,
    maintenance,
    kcal,
    proteinG,
    fatG,
    carbG,
    carbPerKg: carbG / s.weight,
    fibreG,
    perMealProtein: proteinG / s.meals,
    perMealKcal: kcal / s.meals,
    creatine: s.weight > 90 ? '5 g' : '3-5 g',
    caffeineLo: s.weight * 3,
    caffeineHi: s.weight * 6,
    water: s.weight * 0.035,
    paceLo: s.weight * 0.0025,
    paceHi: s.weight * 0.005
  };
}

function flagsFor(s, c) {
  const out = [];
  if (c.carbG < 0) {
    out.push(['warn', 'Protein and fat alone already exceed your calorie target. Pull the fat slider down, or you are in a deeper deficit than you picked.']);
  } else if (c.carbPerKg < 3) {
    out.push(['warn', `Carbs land at ${c.carbPerKg.toFixed(1)} g/kg, under the 3 g/kg floor. Sustained restriction below this impaired hypertrophy and anaerobic performance over 8-12 weeks, and it bites hardest on swing and snatch intervals. Drop the fat slider to buy carbs back.`]);
  } else {
    out.push(['ok', `Carbs at ${c.carbPerKg.toFixed(1)} g/kg, clear of the 3 g/kg floor.`]);
  }
  if (s.goal >= 0.15) {
    out.push(['warn', 'A 15% surplus is the aggressive end. Two trials tested exactly this and the bigger surplus produced more fat with no extra lean mass. Only worth it if you are genuinely underweight.']);
  }
  return out;
}

// ---- rendering -------------------------------------------------
function esc(str) {
  return String(str).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
}

function paceCopy(s, c) {
  if (s.goal > 0) {
    return `Target <b>${c.paceLo.toFixed(2)}-${c.paceHi.toFixed(2)} kg per week</b> of gain, which is 0.25-0.5% of your bodyweight. Faster than that and the extra is overwhelmingly fat: in the trials, the aggressive group gained 3.9% bodyweight against 1.5%, but fat mass rose 15% against 3% with <b>no difference in lean mass</b>. Weigh daily, average the week, adjust monthly.`;
  }
  if (s.goal < 0) {
    return `Aim for roughly <b>${c.paceLo.toFixed(2)}-${c.paceHi.toFixed(2)} kg per week</b> of loss. Faster costs lean mass. Keep protein at the top of the range while cutting.`;
  }
  return `Recomp: weight stays flat while composition shifts. Slow, and nearly invisible on a scale, so <b>track your lifts and how clothes fit</b> instead. Works best returning after a layoff.`;
}

function render(state) {
  const c = compute(state);
  const el = document.getElementById('fuel-container');
  if (!el) return;

  const activitySel = ACTIVITY_OPTS
    .map(([v, label]) => `<option value="${v}"${Math.abs(v - state.activity) < 1e-9 ? ' selected' : ''}>${esc(label)}</option>`)
    .join('');

  const goalSel = GOAL_OPTS
    .map(([v, label]) => `<option value="${v}"${Math.abs(v - state.goal) < 1e-9 ? ' selected' : ''}>${esc(label)}</option>`)
    .join('');

  const flagHtml = flagsFor(state, c)
    .map(([kind, msg]) => `<div class="fuel-flag fuel-flag-${kind}">${esc(msg)}</div>`)
    .join('');

  el.innerHTML = `
    <div class="fuel-head">
      <h2 class="fuel-h2">Fuel</h2>
      <p class="fuel-sub">Your numbers, computed from your bodyweight. Defaults sit at the evidence-backed middle of each range; the sliders move inside the range, not outside it.</p>
    </div>

    <div class="fuel-card">
      <h3 class="fuel-h3">You</h3>
      <div class="fuel-grid">
        <label class="fuel-field"><span>Bodyweight (kg)</span>
          <input type="number" data-k="weight" value="${state.weight}" min="35" max="200" step="0.5" inputmode="decimal">
        </label>
        <label class="fuel-field"><span>Height (cm)</span>
          <input type="number" data-k="height" value="${state.height}" min="120" max="230" step="1" inputmode="numeric">
        </label>
        <label class="fuel-field"><span>Age</span>
          <input type="number" data-k="age" value="${state.age}" min="14" max="90" step="1" inputmode="numeric">
        </label>
        <label class="fuel-field"><span>Sex</span>
          <select data-k="sex">
            <option value="m"${state.sex === 'm' ? ' selected' : ''}>Male</option>
            <option value="f"${state.sex === 'f' ? ' selected' : ''}>Female</option>
          </select>
        </label>
        <label class="fuel-field"><span>Daily activity</span>
          <select data-k="activity">${activitySel}</select>
        </label>
        <label class="fuel-field"><span>Goal</span>
          <select data-k="goal">${goalSel}</select>
        </label>
      </div>
    </div>

    <div class="fuel-card">
      <h3 class="fuel-h3">Dial it in</h3>
      <div class="fuel-grid">
        <div class="fuel-slider">
          <div class="fuel-slider-top"><span>Protein</span><b>${state.pro.toFixed(1)} g/kg</b></div>
          <input type="range" data-k="pro" min="1.6" max="2.2" step="0.1" value="${state.pro}">
          <span class="fuel-hint">Breakpoint is 1.62. Above 2.2 the data show nothing extra.</span>
        </div>
        <div class="fuel-slider">
          <div class="fuel-slider-top"><span>Fat</span><b>${state.fat.toFixed(1)} g/kg</b></div>
          <input type="range" data-k="fat" min="0.5" max="1.5" step="0.1" value="${state.fat}">
          <span class="fuel-hint">A floor for hormones and fat-soluble vitamins, not a lever.</span>
        </div>
        <div class="fuel-slider">
          <div class="fuel-slider-top"><span>Meals per day</span><b>${state.meals}</b></div>
          <input type="range" data-k="meals" min="2" max="6" step="1" value="${state.meals}">
          <span class="fuel-hint">Distribution is real but second-order. The daily total is what matters.</span>
        </div>
      </div>
    </div>

    <div class="fuel-card">
      <h3 class="fuel-h3">Daily targets</h3>
      <div class="fuel-stats">
        <div class="fuel-stat fuel-stat-hero">
          <span class="fuel-k">Calories</span>
          <span class="fuel-v">${Math.round(c.kcal)}</span>
          <span class="fuel-u">maintenance ${Math.round(c.maintenance)}</span>
        </div>
        <div class="fuel-stat"><span class="fuel-k">Protein</span><span class="fuel-v">${Math.round(c.proteinG)}</span><span class="fuel-u">grams</span></div>
        <div class="fuel-stat"><span class="fuel-k">Carbs</span><span class="fuel-v">${Math.max(0, Math.round(c.carbG))}</span><span class="fuel-u">grams</span></div>
        <div class="fuel-stat"><span class="fuel-k">Fat</span><span class="fuel-v">${Math.round(c.fatG)}</span><span class="fuel-u">grams</span></div>
        <div class="fuel-stat"><span class="fuel-k">Fibre</span><span class="fuel-v">${Math.round(c.fibreG)}</span><span class="fuel-u">grams</span></div>
      </div>
      ${flagHtml}
      <p class="fuel-note">${paceCopy(state, c)}</p>
    </div>

    <div class="fuel-card">
      <h3 class="fuel-h3">Per meal, across ${state.meals}</h3>
      <div class="fuel-rows">
        <div class="fuel-row">
          <div><b>Protein</b><span>Around 0.4 g/kg per sitting so each meal clears the leucine threshold</span></div>
          <div class="fuel-num">${Math.round(c.perMealProtein)} g</div>
        </div>
        <div class="fuel-row">
          <div><b>Calories</b><span>Even split. Real meals won't be, and that's fine</span></div>
          <div class="fuel-num">${Math.round(c.perMealKcal)} kcal</div>
        </div>
      </div>
    </div>

    <div class="fuel-card">
      <h3 class="fuel-h3">Your doses</h3>
      <div class="fuel-rows">
        <div class="fuel-row">
          <div><b>Creatine monohydrate</b><span>Every day, training or not. Skip loading, 3 g daily saturates by day 28. Buy Creapure, not "organic"</span></div>
          <div class="fuel-num">${c.creatine} / day</div>
        </div>
        <div class="fuel-row">
          <div><b>Caffeine, pre-session</b><span>About 60 min before. Not daily, or tolerance eats the effect</span></div>
          <div class="fuel-num">${Math.round(c.caffeineLo)}-${Math.round(c.caffeineHi)} mg</div>
        </div>
        <div class="fuel-row">
          <div><b>Beta-alanine</b><span>Split into ~1.6 g doses to blunt the tingling. Needs 2-4 weeks before anything happens</span></div>
          <div class="fuel-num">4-6 g / day</div>
        </div>
        <div class="fuel-row">
          <div><b>Water, rough floor</b><span>Creatine pulls water intracellularly. A sane baseline, not a rule</span></div>
          <div class="fuel-num">${c.water.toFixed(1)} L / day</div>
        </div>
      </div>
    </div>

    <div class="fuel-card">
      <h3 class="fuel-h3">Buying creatine</h3>
      <div class="fuel-rows">
        ${BUY.map(([name, detail, kind]) => `
          <div class="fuel-row">
            <div><b class="fuel-b-${kind || 'plain'}">${esc(name)}</b><span>${esc(detail)}</span></div>
          </div>`).join('')}
      </div>
    </div>

    <div class="fuel-card">
      <h3 class="fuel-h3">Food categories</h3>
      <p class="fuel-note">Six categories, each doing a specific job. Read it as a gap audit: whichever box you can't name three things you actually buy for is the one to grow next.</p>
      <div class="fuel-foods">
        ${FOODS.map(([name, job, fills, ev]) => `
          <div class="fuel-food">
            <span class="fuel-job">${esc(job)}</span>
            <b>${esc(name)}</b>
            <span class="fuel-fills">${esc(fills)}</span>
            <span class="fuel-ev">${esc(ev)}</span>
          </div>`).join('')}
      </div>
    </div>

    <p class="fuel-foot">
      Calories: Mifflin-St Jeor BMR x activity factor. Protein: Morton 2018, breakpoint 1.62 g/kg. Fat: Iraki 2019. Carbs: remainder, floor 3 g/kg. Fibre: 14 g per 1000 kcal. Doses: ISSN position stands (Kreider 2017, Guest 2021, Trexler 2015).<br>
      Every equation here is a population average applied to one person. Track your real weekly weight change for a month, then adjust from what actually happened rather than what this predicted.
    </p>
  `;

  bind(state);
}

function bind(state) {
  const el = document.getElementById('fuel-container');
  if (!el) return;

  el.querySelectorAll('[data-k]').forEach(input => {
    const evt = input.tagName === 'SELECT' ? 'change' : 'input';
    input.addEventListener(evt, () => {
      const key = input.dataset.k;
      const raw = input.value;
      const next = { ...state };

      if (key === 'sex') {
        next.sex = raw;
      } else if (key === 'meals') {
        next.meals = parseInt(raw, 10) || DEFAULTS.meals;
      } else {
        const num = parseFloat(raw);
        // Let the field be empty mid-typing without nuking the value
        if (raw === '' || Number.isNaN(num)) return;
        next[key] = num;
      }

      save(next);

      // Sliders and selects re-render (their labels change). Number fields
      // patch in place so focus and caret position survive typing.
      if (input.type === 'range' || input.tagName === 'SELECT') {
        render(next);
      } else {
        Object.assign(state, next);
        patchResults(next);
      }
    });
  });
}

// Update only the computed output so typing in a number field
// doesn't tear down the input that currently has focus.
function patchResults(state) {
  const c = compute(state);
  const el = document.getElementById('fuel-container');
  if (!el) return;

  const stats = el.querySelectorAll('.fuel-stat .fuel-v');
  if (stats.length >= 5) {
    stats[0].textContent = Math.round(c.kcal);
    stats[1].textContent = Math.round(c.proteinG);
    stats[2].textContent = Math.max(0, Math.round(c.carbG));
    stats[3].textContent = Math.round(c.fatG);
    stats[4].textContent = Math.round(c.fibreG);
  }
  const maint = el.querySelector('.fuel-stat-hero .fuel-u');
  if (maint) maint.textContent = 'maintenance ' + Math.round(c.maintenance);

  const nums = el.querySelectorAll('.fuel-num');
  if (nums.length >= 6) {
    nums[0].textContent = Math.round(c.perMealProtein) + ' g';
    nums[1].textContent = Math.round(c.perMealKcal) + ' kcal';
    nums[2].textContent = c.creatine + ' / day';
    nums[3].textContent = Math.round(c.caffeineLo) + '-' + Math.round(c.caffeineHi) + ' mg';
    nums[5].textContent = c.water.toFixed(1) + ' L / day';
  }

  const firstFlag = el.querySelector('.fuel-flag');
  if (firstFlag && firstFlag.parentNode) {
    const holder = firstFlag.parentNode;
    holder.querySelectorAll('.fuel-flag').forEach(f => f.remove());
    const note = holder.querySelector('.fuel-note');
    flagsFor(state, c).forEach(([kind, msg]) => {
      const d = document.createElement('div');
      d.className = 'fuel-flag fuel-flag-' + kind;
      d.textContent = msg;
      holder.insertBefore(d, note);
    });
    if (note) note.innerHTML = paceCopy(state, c);
  }
}

// ---- styles ----------------------------------------------------
const CSS = `
#fuel-container { display: flex; flex-direction: column; gap: 18px; padding-bottom: 24px; }
.fuel-head { display: flex; flex-direction: column; gap: 6px; }
.fuel-h2 { font-size: 1.6rem; font-weight: 800; letter-spacing: -0.02em; color: var(--text); }
.fuel-sub { font-size: 0.9rem; color: var(--text-dim); line-height: 1.55; max-width: 60ch; }

.fuel-card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 18px;
  box-shadow: var(--shadow-card);
  display: flex; flex-direction: column; gap: 16px;
  backdrop-filter: blur(var(--glass-blur));
  -webkit-backdrop-filter: blur(var(--glass-blur));
}
.fuel-h3 { font-size: 0.72rem; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: var(--text-muted); }

.fuel-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 14px; }

.fuel-field { display: flex; flex-direction: column; gap: 6px; }
.fuel-field > span { font-size: 0.78rem; font-weight: 600; color: var(--text-dim); }
.fuel-field input, .fuel-field select {
  font-family: var(--font-mono); font-size: 0.95rem;
  background: var(--bg-input); color: var(--text);
  border: 1px solid var(--border-solid); border-radius: var(--radius-xs);
  padding: 10px 11px; width: 100%; -webkit-appearance: none; appearance: none;
}
.fuel-field select {
  background-image: linear-gradient(45deg, transparent 50%, var(--text-muted) 50%), linear-gradient(135deg, var(--text-muted) 50%, transparent 50%);
  background-position: calc(100% - 16px) center, calc(100% - 11px) center;
  background-size: 5px 5px, 5px 5px; background-repeat: no-repeat; padding-right: 30px;
}
.fuel-field input:focus, .fuel-field select:focus {
  outline: none; border-color: var(--green); box-shadow: 0 0 0 3px var(--green-glow);
}

.fuel-slider { display: flex; flex-direction: column; gap: 7px; }
.fuel-slider-top { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
.fuel-slider-top span { font-size: 0.78rem; font-weight: 600; color: var(--text-dim); }
.fuel-slider-top b {
  font-family: var(--font-mono); font-size: 0.82rem; color: var(--green-bright);
  background: var(--green-glow); padding: 2px 8px; border-radius: var(--radius-xs);
}
.fuel-slider input[type=range] { width: 100%; accent-color: var(--green); }
.fuel-hint { font-size: 0.72rem; color: var(--text-muted); line-height: 1.45; }

.fuel-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(112px, 1fr)); gap: 10px; }
.fuel-stat {
  background: var(--bg-card-solid); border: 1px solid var(--border);
  border-radius: var(--radius-sm); padding: 13px 14px;
  display: flex; flex-direction: column; gap: 2px;
}
.fuel-stat-hero { border-color: var(--green); box-shadow: inset 0 0 24px var(--green-glow); }
.fuel-k { font-size: 0.62rem; font-weight: 700; letter-spacing: 0.11em; text-transform: uppercase; color: var(--text-muted); }
.fuel-v { font-family: var(--font-mono); font-size: 1.5rem; font-weight: 700; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; color: var(--text); }
.fuel-stat-hero .fuel-v { color: var(--green-bright); }
.fuel-u { font-size: 0.68rem; color: var(--text-muted); }

.fuel-rows { display: flex; flex-direction: column; }
.fuel-row {
  display: flex; align-items: flex-start; justify-content: space-between; gap: 14px;
  padding: 12px 0; border-bottom: 1px solid var(--border);
}
.fuel-rows .fuel-row:last-child { border-bottom: none; padding-bottom: 0; }
.fuel-rows .fuel-row:first-child { padding-top: 0; }
.fuel-row b { display: block; font-size: 0.9rem; font-weight: 600; color: var(--text); margin-bottom: 2px; }
.fuel-row span { display: block; font-size: 0.75rem; color: var(--text-muted); line-height: 1.45; }
.fuel-num {
  font-family: var(--font-mono); font-size: 0.92rem; font-weight: 600;
  font-variant-numeric: tabular-nums; color: var(--green-bright);
  white-space: nowrap; text-align: right; flex-shrink: 0;
}

.fuel-b-best { color: var(--green-bright); }
.fuel-b-avoid { color: var(--text-muted); text-decoration: line-through; text-decoration-color: var(--danger); }
.fuel-b-warn { color: var(--danger); }

.fuel-foods { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 10px; }
.fuel-food {
  background: var(--bg-card-solid); border: 1px solid var(--border);
  border-radius: var(--radius-sm); padding: 14px;
  display: flex; flex-direction: column; gap: 5px;
}
.fuel-job { font-family: var(--font-mono); font-size: 0.6rem; letter-spacing: 0.1em; text-transform: uppercase; color: var(--green); }
.fuel-food b { font-size: 0.95rem; font-weight: 700; color: var(--text); }
.fuel-fills { font-size: 0.8rem; color: var(--text-dim); line-height: 1.5; }
.fuel-ev { font-size: 0.72rem; color: var(--text-muted); line-height: 1.5; border-top: 1px dashed var(--border); padding-top: 7px; margin-top: 2px; }

.fuel-flag { font-size: 0.82rem; line-height: 1.5; padding: 11px 13px; border-radius: var(--radius-sm); }
.fuel-flag-ok { color: #86efac; background: rgba(34, 197, 94, 0.1); border: 1px solid rgba(34, 197, 94, 0.25); }
.fuel-flag-warn { color: var(--green-bright); background: var(--warning-glow); border: 1px solid rgba(245, 158, 11, 0.3); }

.fuel-note { font-size: 0.82rem; color: var(--text-dim); line-height: 1.6; }
.fuel-note b { color: var(--text); font-weight: 600; }

.fuel-foot {
  font-family: var(--font-mono); font-size: 0.66rem; line-height: 1.7;
  color: var(--text-muted); border-top: 1px solid var(--border); padding-top: 14px;
}

@media (max-width: 420px) {
  .fuel-stats { grid-template-columns: repeat(2, 1fr); }
  .fuel-card { padding: 15px; }
}
`;

function injectStyles() {
  if (document.getElementById('fuel-styles')) return;
  const tag = document.createElement('style');
  tag.id = 'fuel-styles';
  tag.textContent = CSS;
  document.head.appendChild(tag);
}

// ---- boot ------------------------------------------------------
function init() {
  if (!document.getElementById('fuel-container')) return;
  injectStyles();
  render(load());
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
