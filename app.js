import { EXERCISES, SESSIONS, WARMUP, TIMER_CONFIGS, BELLS, BASELINE_TARGETS, MUSCLE_GROUPS, WEEKLY_BASELINE } from './exercises.js';

// ============================================================
// STATE
// ============================================================
const state = {
  view: 'home',
  workout: null,
  timerInterval: null,
  timerRemaining: 0,
  timerTotal: 0,
  timerPhase: 'idle', // idle | work | rest | done
  currentRound: 0,
  totalRounds: 0,
  selectedWeight: 0,
  cuesOpen: false,
  audioCtx: null,
  // Hand protocol state
  handSide: 0, // 0 = first side, 1 = second side
  handSwitchPending: false,
  continuousSwitchDone: false,
  // Warmup state
  warmupStepIndex: 0,
  warmupCompleted: [],
  warmupSkipped: false,
  warmupStartTime: null,
  warmupTimerActive: false,
  // Auto-flow state
  autoFlowPhase: 'idle', // idle | transition | prep | active
  transitionTimerActive: false,
  prepTimerActive: false,
};

// ============================================================
// DATA PERSISTENCE
// ============================================================
function loadData() {
  try {
    const data = JSON.parse(localStorage.getItem('kb-data')) || defaultData();
    return migrateData(data);
  } catch { return defaultData(); }
}

function defaultData() {
  return { version: 2, workouts: [], nextSession: 'A', blockWeek: 1, rotationCount: 0 };
}

function migrateData(data) {
  if (!data.version || data.version < 2) {
    data.version = 2;
    if (data.rotationCount === undefined) data.rotationCount = 0;
    saveData(data);
  }
  return data;
}

function saveData(data) {
  localStorage.setItem('kb-data', JSON.stringify(data));
}

// ============================================================
// STATS HELPERS
// ============================================================
function getWeekStart() {
  const d = new Date();
  d.setDate(d.getDate() - d.getDay());
  d.setHours(0, 0, 0, 0);
  return d;
}

function getStats() {
  const data = loadData();
  const weekStart = getWeekStart();
  const thisWeek = data.workouts.filter(w => new Date(w.date) >= weekStart).length;

  // Streak: count consecutive days with workouts going back from today
  let streak = 0;
  if (data.workouts.length > 0) {
    const sorted = [...data.workouts].sort((a, b) => new Date(b.date) - new Date(a.date));
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let checkDate = new Date(today);
    // Check if there's a workout today or yesterday first
    const latestDate = new Date(sorted[0].date);
    latestDate.setHours(0, 0, 0, 0);
    const diffDays = Math.floor((today - latestDate) / 86400000);
    if (diffDays > 1) {
      streak = 0;
    } else {
      if (diffDays === 1) checkDate.setDate(checkDate.getDate() - 1);
      for (let i = 0; i < 365; i++) {
        const dayStr = checkDate.toISOString().split('T')[0];
        const hasWorkout = sorted.some(w => w.date.split('T')[0] === dayStr);
        if (hasWorkout) {
          streak++;
          checkDate.setDate(checkDate.getDate() - 1);
        } else {
          break;
        }
      }
    }
  }

  return {
    thisWeek,
    total: data.workouts.length,
    blockWeek: data.blockWeek,
    nextSession: data.nextSession,
    streak
  };
}

function getMuscleCoverage() {
  const data = loadData();
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  const stimulus = {};
  MUSCLE_GROUPS.forEach(m => stimulus[m] = 0);

  data.workouts
    .filter(w => new Date(w.date) >= weekAgo)
    .forEach(w => {
      w.exercises.forEach(e => {
        const ex = EXERCISES[e.exerciseId];
        if (!ex || !ex.muscles) return;
        for (const [muscle, intensity] of Object.entries(ex.muscles)) {
          if (stimulus.hasOwnProperty(muscle)) {
            stimulus[muscle] += intensity;
          }
        }
      });
    });

  // Normalize against weekly baseline
  const coverage = {};
  MUSCLE_GROUPS.forEach(m => {
    coverage[m] = Math.min(1, stimulus[m] / (WEEKLY_BASELINE[m] || 1));
  });

  return { coverage, muscleGroups: MUSCLE_GROUPS, raw: stimulus };
}

// Per-exercise best tracking for PR detection
function getExerciseBest(exerciseId) {
  const data = loadData();
  let bestReps = 0;
  let bestWeight = 0;
  data.workouts.forEach(w => {
    w.exercises.forEach(e => {
      if (e.exerciseId === exerciseId) {
        if (e.totalReps > bestReps) bestReps = e.totalReps;
        if (e.weight > bestWeight) bestWeight = e.weight;
      }
    });
  });
  return { bestReps, bestWeight };
}

// ============================================================
// AUDIO (Web Audio API)
// ============================================================
function initAudio() {
  if (!state.audioCtx) {
    state.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (state.audioCtx.state === 'suspended') {
    state.audioCtx.resume();
  }
}

function beep(freq, duration, vol = 0.3) {
  if (!state.audioCtx) return;
  const ctx = state.audioCtx;
  if (ctx.state === 'suspended') ctx.resume();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.frequency.value = freq;
  osc.type = 'sine';
  gain.gain.setValueAtTime(vol, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + duration);
}

function playWorkBeep() {
  beep(880, 0.15);
  setTimeout(() => beep(1100, 0.2), 180);
}

function playRestBeep() {
  beep(440, 0.3, 0.25);
}

function playDoneBeep() {
  beep(660, 0.1);
  setTimeout(() => beep(880, 0.1), 120);
  setTimeout(() => beep(1100, 0.2), 240);
}

function playCountdown() {
  beep(600, 0.08);
}

function playPrepBeep() {
  beep(520, 0.12, 0.2);
}

function playSwitch() {
  beep(500, 0.15);
  setTimeout(() => beep(700, 0.15), 150);
  setTimeout(() => beep(500, 0.15), 300);
}

function vibrate(pattern) {
  if (navigator.vibrate) navigator.vibrate(pattern);
}

// ============================================================
// VIDEO MODAL
// ============================================================
function openVideoModal(videoSrc, fallbackUrl, aspect) {
  if (!videoSrc) return;

  const isPortrait = aspect !== 'landscape';
  const overlay = document.createElement('div');
  overlay.className = 'video-modal-overlay';
  overlay.innerHTML = `
    <div class="video-modal ${isPortrait ? 'video-portrait' : 'video-landscape'}">
      <button class="video-modal-close">&times;</button>
      <video
        class="video-modal-player"
        src="${videoSrc}"
        controls
        playsinline
        preload="metadata"
      ></video>
    </div>
  `;

  document.body.appendChild(overlay);

  const modal = overlay.querySelector('.video-modal');
  const video = overlay.querySelector('video');

  const close = () => { try { video.pause(); } catch {} overlay.remove(); };

  // If file is missing, fall back to external link if available, otherwise placeholder
  video.addEventListener('error', () => {
    video.remove();
    const placeholder = document.createElement('div');
    placeholder.className = 'video-placeholder';
    if (fallbackUrl) {
      const host = (() => { try { return new URL(fallbackUrl).hostname.replace(/^www\./, ''); } catch { return 'external'; } })();
      placeholder.innerHTML = `
        <div class="video-placeholder-icon">&#127909;</div>
        <div class="video-placeholder-title">Local clip unavailable</div>
        <div class="video-placeholder-sub">Watch the original on ${host}</div>
        <a class="video-placeholder-link" href="${fallbackUrl}" target="_blank" rel="noopener noreferrer">Open Form Video &#8599;</a>
      `;
    } else {
      placeholder.innerHTML = `
        <div class="video-placeholder-icon">&#127909;</div>
        <div class="video-placeholder-title">Form video coming soon</div>
        <div class="video-placeholder-sub">This clip hasn't been added yet.</div>
      `;
    }
    modal.appendChild(placeholder);
  });

  video.play().catch(() => {});

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });
  overlay.querySelector('.video-modal-close').onclick = close;
}

// ============================================================
// PARTICLES BACKGROUND
// ============================================================
function initParticles() {
  const canvas = document.getElementById('particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h;
  const particles = [];
  const COUNT = 40;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }

  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < COUNT; i++) {
    particles.push({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 1.5 + 0.5,
      alpha: Math.random() * 0.3 + 0.05,
    });
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;
      if (p.y < 0) p.y = h;
      if (p.y > h) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(245, 158, 11, ${p.alpha})`;
      ctx.fill();
    });

    // Draw connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(245, 158, 11, ${0.04 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(draw);
  }

  draw();
}

// ============================================================
// NAVIGATION
// ============================================================
function navigate(view) {
  state.view = view;

  // Update views
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const viewEl = document.getElementById(`view-${view}`);
  if (viewEl) viewEl.classList.add('active');

  // Update bottom nav
  document.querySelectorAll('.bnav-btn').forEach(b => b.classList.remove('active'));
  document.querySelector(`.bnav-btn[data-view="${view}"]`)?.classList.add('active');

  // Update sidebar
  document.querySelectorAll('.sidebar-btn').forEach(b => b.classList.remove('active'));
  document.querySelector(`.sidebar-btn[data-view="${view}"]`)?.classList.add('active');

  // Render
  if (view === 'home') renderHome();
  else if (view === 'exercises') renderExercises();
  else if (view === 'progress') renderProgress();
  else if (view === 'workout' && !state.workout) renderWorkoutIdle();
}

// ============================================================
// RENDER: HOME
// ============================================================
// Muscle group color map
const MG_COLORS = {
  'Glutes': 'var(--mg-glutes)', 'Hamstrings': 'var(--mg-hamstrings)',
  'Quads': 'var(--mg-quads)', 'Core': 'var(--mg-core)', 'Chest': 'var(--mg-chest)',
  'Back/Lats': 'var(--mg-back)', 'Shoulders': 'var(--mg-shoulders)',
  'Biceps': 'var(--mg-biceps)', 'Triceps': 'var(--mg-triceps)', 'Forearms': 'var(--mg-forearms)'
};

function renderHome() {
  const stats = getStats();
  const data = loadData();
  const session = SESSIONS[stats.nextSession];
  const container = document.getElementById('home-container');

  // Header badges
  document.getElementById('header-session-badge').textContent = `Session ${stats.nextSession}`;
  document.getElementById('header-week-badge').textContent = `W${stats.blockWeek}`;

  // Muscle coverage
  const { coverage, muscleGroups } = getMuscleCoverage();
  const muscleHtml = muscleGroups.map(m => {
    const pct = Math.round((coverage[m] || 0) * 100);
    const color = MG_COLORS[m] || 'var(--green)';
    const level = pct >= 80 ? 'high' : pct >= 40 ? 'mid' : pct > 0 ? 'low' : '';
    return `
      <div class="muscle-cell ${level}" style="--mg-color: ${color}">
        <div class="muscle-cell-bar"><div class="muscle-cell-fill" style="width:${pct}%"></div></div>
        <div class="muscle-cell-name">${m}</div>
        <div class="muscle-cell-pct">${pct}%</div>
      </div>
    `;
  }).join('');

  // Compact session preview — show first 4 exercises, rest collapsed
  const previewCount = 4;
  const previewExercises = session.exercises.slice(0, previewCount);
  const remainingCount = session.exercises.length - previewCount;
  const sessionPreviewHtml = previewExercises.map(ex => {
    const config = EXERCISES[ex.id];
    const primaryMuscle = config.muscles ? Object.keys(config.muscles)[0] : '';
    const color = MG_COLORS[primaryMuscle] || 'var(--text-muted)';
    return `
      <div class="session-preview-item">
        <div class="session-preview-dot" style="background:${color}"></div>
        <span class="session-preview-name">${config.name}</span>
        <span class="session-preview-weight">${ex.weight > 0 ? ex.weight + 'kg' : 'BW'}</span>
      </div>
    `;
  }).join('');

  container.innerHTML = `
    <div class="home-stats-row">
      <div class="home-stat">
        <div class="home-stat-value">${stats.streak}</div>
        <div class="home-stat-label">Day Streak</div>
      </div>
      <div class="home-stat">
        <div class="home-stat-value">${stats.thisWeek}</div>
        <div class="home-stat-label">This Week</div>
      </div>
      <div class="home-stat">
        <div class="home-stat-value">W${stats.blockWeek}</div>
        <div class="home-stat-label">Block</div>
      </div>
    </div>

    <div class="card card-coverage">
      <div class="card-top">
        <span class="card-label">Muscle Coverage</span>
        <span class="card-sub">Last 7 days</span>
      </div>
      <div class="muscle-grid">${muscleHtml}</div>
    </div>

    <div class="card card-glow card-next-session">
      <div class="card-top">
        <span class="card-label">${session.name}</span>
        <span class="tag tag-green">Up Next</span>
      </div>
      <div class="session-preview">${sessionPreviewHtml}</div>
      ${remainingCount > 0 ? `<div class="session-preview-more">+${remainingCount} more exercises</div>` : ''}
      <button class="btn btn-primary btn-xl" id="btn-start">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21"/></svg>
        Start Workout
      </button>
    </div>
  `;

  document.getElementById('btn-start').onclick = () => {
    initAudio();
    startWorkout(stats.nextSession);
  };
}

// ============================================================
// RENDER: WORKOUT (idle state)
// ============================================================
function renderWorkoutIdle() {
  const stats = getStats();
  const container = document.getElementById('workout-container');
  container.innerHTML = `
    <div class="empty-state">
      <p class="empty-state-text" style="margin-bottom:20px">No active workout</p>
      <button class="btn btn-primary btn-lg" id="workout-idle-start">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21"/></svg>
        Start Session ${stats.nextSession}
      </button>
    </div>
  `;
  document.getElementById('workout-idle-start').onclick = () => {
    initAudio();
    startWorkout(stats.nextSession);
  };
}

// ============================================================
// WORKOUT FLOW
// ============================================================
function getCurrentExercise() {
  if (!state.workout) return null;
  return state.workout.session.exercises[state.workout.exerciseIndex];
}

function startWorkout(sessionKey) {
  const session = SESSIONS[sessionKey];
  state.workout = {
    sessionKey,
    session,
    exerciseIndex: -1,
    results: [],
    startTime: Date.now()
  };
  state.handSide = 0;
  state.handSwitchPending = false;
  state.continuousSwitchDone = false;
  navigate('workout');
  showWarmup();
}

function totalSteps() {
  if (!state.workout) return 1;
  return state.workout.session.exercises.length + 1; // +1 warmup
}

function currentStep() {
  if (!state.workout) return 0;
  return state.workout.exerciseIndex + 1; // warmup = step 0
}

function progressPct() {
  return Math.round((currentStep() / totalSteps()) * 100);
}

// ============================================================
// WARMUP
// ============================================================
function showWarmup() {
  state.warmupStepIndex = 0;
  state.warmupCompleted = [];
  state.warmupSkipped = false;
  state.warmupStartTime = Date.now();
  renderWarmupStep();
}

function renderWarmupStep() {
  const container = document.getElementById('workout-container');
  const step = WARMUP.steps[state.warmupStepIndex];
  const totalSteps = WARMUP.steps.length;
  const pct = Math.round((state.warmupStepIndex / (totalSteps + 1)) * 100); // +1 for exercises after

  // Build step list showing progress
  const stepsHtml = WARMUP.steps.map((s, i) => {
    let cls = 'warmup-step-row';
    if (i < state.warmupStepIndex) cls += ' completed';
    else if (i === state.warmupStepIndex) cls += ' active';
    return `<div class="${cls}">
      <div class="warmup-step-indicator">${i < state.warmupStepIndex ? '\u2713' : i + 1}</div>
      <div class="warmup-step-name">${s.name}</div>
    </div>`;
  }).join('');

  container.innerHTML = `
    <div class="workout-progress-bar"><div class="workout-progress-fill" style="width:${pct}%"></div></div>
    <div class="workout-step-label">Warm-Up \u00B7 ${state.warmupStepIndex + 1} / ${totalSteps}</div>

    <div class="exercise-info-card">
      <div class="exercise-title">${step.name}</div>
      ${step.note ? `<div class="exercise-meta"><span class="meta-tag meta-tag-tempo">${step.note}</span></div>` : ''}
    </div>

    <div class="timer-area" id="timer-area">
      <div class="timer-glow"></div>
      <div class="timer-ring-wrap">
        <svg viewBox="0 0 230 230">
          <circle class="timer-ring-bg" cx="115" cy="115" r="105"/>
          <circle class="timer-ring-progress" id="timer-ring" cx="115" cy="115" r="105"/>
        </svg>
        <div class="timer-center">
          <div class="timer-phase-label ready" id="timer-phase">READY</div>
          <div class="timer-digits" id="timer-digits">--</div>
        </div>
      </div>
    </div>

    <div class="warmup-steps-list">${stepsHtml}</div>

    <div class="btn-row">
      <button class="btn btn-skip btn-lg" id="warmup-skip-all">Skip Warm-Up</button>
      <button class="btn btn-primary btn-lg" id="warmup-timer-btn">Start</button>
    </div>
  `;

  document.getElementById('warmup-skip-all').onclick = () => {
    stopTimer();
    state.warmupSkipped = true;
    // Save warmup as skipped
    state.workout.warmup = { skipped: true, steps: [] };
    nextExercise();
  };

  document.getElementById('warmup-timer-btn').onclick = handleWarmupTimerBtn;
}

function handleWarmupTimerBtn() {
  initAudio();
  const btn = document.getElementById('warmup-timer-btn');
  const step = WARMUP.steps[state.warmupStepIndex];

  if (state.timerPhase === 'idle' || state.timerPhase === 'done') {
    playWorkBeep();
    vibrate([100, 50, 100]);
    startTimerTick(step.duration, 'work');
    btn.textContent = 'Done Early';

    // Override onTimerComplete for warmup flow
    state.warmupTimerActive = true;
  } else {
    // "Done Early" — stop current, move to next
    stopTimer();
    advanceWarmupStep();
  }
}

function advanceWarmupStep() {
  const step = WARMUP.steps[state.warmupStepIndex];
  state.warmupCompleted.push({
    name: step.name,
    duration: step.duration
  });

  state.warmupStepIndex++;

  if (state.warmupStepIndex >= WARMUP.steps.length) {
    // Warmup done
    state.warmupTimerActive = false;
    const warmupDuration = Math.round((Date.now() - state.warmupStartTime) / 1000);
    state.workout.warmup = {
      skipped: false,
      steps: state.warmupCompleted,
      totalTime: warmupDuration
    };
    playDoneBeep();
    vibrate([200, 100, 200]);
    nextExercise();
  } else {
    // Next warmup step — auto-start after brief pause
    playRestBeep();
    vibrate(150);
    renderWarmupStep();
    // Auto-start next step after 3 seconds
    setTimeout(() => {
      if (state.warmupStepIndex < WARMUP.steps.length && state.view === 'workout') {
        handleWarmupTimerBtn();
      }
    }, 3000);
  }
}

// ============================================================
// NEXT EXERCISE
// ============================================================
function nextExercise() {
  stopTimer();
  state.warmupTimerActive = false;
  state.workout.exerciseIndex++;
  state.currentRound = 0;
  state.cuesOpen = false;
  state.handSide = 0;
  state.handSwitchPending = false;
  state.continuousSwitchDone = false;
  state.autoFlowPhase = 'idle'; // idle | transition | prep | active

  const exercise = getCurrentExercise();
  if (!exercise) {
    showComplete();
    return;
  }

  const config = EXERCISES[exercise.id];
  state.selectedWeight = exercise.weight;

  if (config.timerType === 'continuous' || config.timerType === 'carry') {
    state.totalRounds = 1;
  } else {
    state.totalRounds = TIMER_CONFIGS.intervals.rounds;
  }

  // If this isn't the first exercise, show transition rest first
  if (state.workout.exerciseIndex > 0) {
    showTransitionRest();
  } else {
    renderExerciseView();
    startAutoFlow();
  }
}

// ============================================================
// TRANSITION REST (between exercises)
// ============================================================
function showTransitionRest() {
  const exercise = getCurrentExercise();
  const config = EXERCISES[exercise.id];
  const container = document.getElementById('workout-container');

  state.autoFlowPhase = 'transition';

  container.innerHTML = `
    <div class="workout-progress-bar"><div class="workout-progress-fill" style="width:${progressPct()}%"></div></div>
    <div class="workout-step-label">Rest \u00B7 Next: ${state.workout.exerciseIndex + 1} / ${state.workout.session.exercises.length}</div>

    <div class="transition-card">
      <div class="transition-label">REST BETWEEN EXERCISES</div>
      <div class="transition-next-label">Up Next</div>
      <div class="transition-next-name">${config.name}</div>
      <div class="exercise-meta" style="justify-content:center;margin-top:8px">
        <span class="meta-tag meta-tag-muscle">${config.muscleShort}</span>
        <span class="meta-tag meta-tag-tempo">${config.tempo}</span>
      </div>
      ${config.video ? `<button class="btn-video" id="btn-transition-video" data-video="${config.video}" data-fallback="${config.videoUrl || ''}" data-aspect="${config.videoAspect || 'portrait'}" style="margin-top:12px">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21"/></svg>
        Watch Form Video
      </button>` : ''}
    </div>

    <div class="timer-area" id="timer-area">
      <div class="timer-glow"></div>
      <div class="timer-ring-wrap">
        <svg viewBox="0 0 230 230">
          <circle class="timer-ring-bg" cx="115" cy="115" r="105"/>
          <circle class="timer-ring-progress" id="timer-ring" cx="115" cy="115" r="105"/>
        </svg>
        <div class="timer-center">
          <div class="timer-phase-label rest" id="timer-phase">REST</div>
          <div class="timer-digits" id="timer-digits">--</div>
        </div>
      </div>
    </div>

    <div class="btn-row">
      <button class="btn btn-primary btn-lg" id="btn-skip-rest">Skip Rest \u2192</button>
    </div>
  `;

  const transVideoBtn = document.getElementById('btn-transition-video');
  if (transVideoBtn) transVideoBtn.onclick = () => openVideoModal(transVideoBtn.dataset.video, transVideoBtn.dataset.fallback, transVideoBtn.dataset.aspect);

  document.getElementById('btn-skip-rest').onclick = () => {
    stopTimer();
    state.autoFlowPhase = 'idle';
    renderExerciseView();
    startAutoFlow();
  };

  // Start transition rest timer
  playRestBeep();
  vibrate(150);
  startTimerTick(TIMER_CONFIGS.transition.restDuration, 'rest');
  state.transitionTimerActive = true;
}

// ============================================================
// AUTO-FLOW (prep countdown → auto-start work)
// ============================================================
function startAutoFlow() {
  state.autoFlowPhase = 'prep';

  // Short delay, then start the prep countdown in its own phase
  setTimeout(() => {
    if (state.autoFlowPhase !== 'prep' || state.view !== 'workout' || !state.workout) return;

    state.prepTimerActive = true;
    playPrepBeep();
    vibrate(80);
    startTimerTick(TIMER_CONFIGS.transition.prepDuration, 'prep');
  }, 500);
}

// ============================================================
// RENDER: EXERCISE VIEW
// ============================================================
function renderExerciseView() {
  const exercise = getCurrentExercise();
  const config = EXERCISES[exercise.id];
  const isContinuous = config.timerType === 'continuous' || config.timerType === 'carry';
  const isCore = config.muscle === 'Core';
  const isCarry = config.timerType === 'carry';
  const isUnilateral = !config.bilateral && config.handProtocol === 'complete-one-side';

  let timerLabel;
  if (isCarry) timerLabel = TIMER_CONFIGS.carry.label;
  else if (isCore) timerLabel = TIMER_CONFIGS.core.label;
  else if (isContinuous) timerLabel = TIMER_CONFIGS.continuous.label;
  else timerLabel = TIMER_CONFIGS.intervals.label;

  // If unilateral complete-one-side, double the display info
  const sideLabel = isUnilateral ? ` (${state.handSide === 0 ? 'Side 1' : 'Side 2'})` : '';

  // Timer dots for intervals
  let dotsHtml = '';
  if (!isContinuous) {
    const dots = [];
    for (let i = 0; i < state.totalRounds; i++) {
      dots.push(`<div class="timer-dot" data-round="${i}" data-type="work"></div>`);
      if (i < state.totalRounds - 1) {
        dots.push(`<div class="timer-dot" data-round="${i}" data-type="rest"></div>`);
      }
    }
    dotsHtml = `<div class="timer-dots">${dots.join('')}</div>`;
  }

  // Rep inputs
  let repInputsHtml = '';
  if (isContinuous) {
    repInputsHtml = buildRepInput(0, 'Total reps');
  } else {
    for (let i = 0; i < state.totalRounds; i++) {
      repInputsHtml += buildRepInput(i, `Round ${i + 1}`);
    }
  }

  // Weight selector
  let weightHtml = '';
  if (config.defaultWeight > 0) {
    weightHtml = `
      <div class="input-section">
        <div class="input-label">Weight${config.weightNote ? ' (' + config.weightNote + ')' : ''}</div>
        <div class="weight-pills">
          ${BELLS.filter(b => b > 0).map(b => `
            <button class="weight-pill ${b === state.selectedWeight ? 'active' : ''}" data-weight="${b}">${b}kg</button>
          `).join('')}
        </div>
      </div>
    `;
  }

  // Hand protocol badge
  let handHtml = '';
  if (config.handProtocol) {
    handHtml = `<div class="hand-badge">${handProtocolLabel(config.handProtocol)}${sideLabel}</div>`;
  }

  const container = document.getElementById('workout-container');
  container.innerHTML = `
    <div class="workout-progress-bar"><div class="workout-progress-fill" style="width:${progressPct()}%"></div></div>
    <div class="workout-step-label">${state.workout.exerciseIndex + 1} / ${state.workout.session.exercises.length}</div>

    <div class="exercise-info-card">
      <div class="exercise-title">${config.name}</div>
      <div class="exercise-meta">
        <span class="meta-tag meta-tag-muscle">${config.muscleShort}</span>
        <span class="meta-tag meta-tag-tempo">${config.tempo}</span>
        <span class="meta-tag meta-tag-timer">${timerLabel}</span>
      </div>
      ${handHtml}
      ${config.video ? `<button class="btn-video" id="btn-video" data-video="${config.video}" data-fallback="${config.videoUrl || ''}" data-aspect="${config.videoAspect || 'portrait'}">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21"/></svg>
        Watch Form Video
      </button>` : ''}
      <button class="cues-toggle ${state.cuesOpen ? 'open' : ''}" id="cues-btn">
        <span>Technique Cues</span>
        <span class="cues-arrow">\u25B8</span>
      </button>
      <div class="cues-panel ${state.cuesOpen ? 'open' : ''}" id="cues-panel">
        <div class="cues-section-title">Key Cues</div>
        <ul class="cue-list">${config.cues.map(c => `<li class="cue-item">${c}</li>`).join('')}</ul>
        <div class="cues-section-title">Common Errors</div>
        <ul class="cue-list">${config.errors.map(e => `<li class="cue-item error">${e}</li>`).join('')}</ul>
      </div>
    </div>

    <div class="timer-area" id="timer-area">
      <div class="timer-glow"></div>
      <div class="timer-ring-wrap">
        <svg viewBox="0 0 230 230">
          <circle class="timer-ring-bg" cx="115" cy="115" r="105"/>
          <circle class="timer-ring-progress" id="timer-ring" cx="115" cy="115" r="105"/>
        </svg>
        <div class="timer-center">
          <div class="timer-phase-label ready" id="timer-phase">READY</div>
          <div class="timer-digits" id="timer-digits">--</div>
        </div>
      </div>
      <div class="timer-round-label" id="timer-round-label"></div>
      ${dotsHtml}
    </div>

    <div class="card">
      ${weightHtml}
      <div class="input-section">
        <div class="input-label">Reps</div>
        ${repInputsHtml}
      </div>
    </div>

    <div class="btn-row">
      <button class="btn btn-skip btn-lg" id="btn-skip">Skip</button>
      <button class="btn btn-primary btn-lg" id="btn-timer">Start Timer</button>
      <button class="btn btn-primary btn-lg" id="btn-next" style="display:none">Next \u2192</button>
    </div>
  `;

  // Bind events
  const videoBtn = document.getElementById('btn-video');
  if (videoBtn) videoBtn.onclick = () => openVideoModal(videoBtn.dataset.video, videoBtn.dataset.fallback, videoBtn.dataset.aspect);
  document.getElementById('cues-btn').onclick = toggleCues;
  document.getElementById('btn-skip').onclick = skipExercise;
  document.getElementById('btn-timer').onclick = handleTimerBtn;
  document.getElementById('btn-next').onclick = saveAndNext;

  // Weight pills
  document.querySelectorAll('.weight-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      state.selectedWeight = parseInt(btn.dataset.weight);
      document.querySelectorAll('.weight-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Rep +/- buttons
  document.querySelectorAll('.rep-adj-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const round = parseInt(btn.dataset.round);
      const delta = parseInt(btn.dataset.delta);
      const input = document.getElementById(`rep-${round}`);
      if (input) {
        input.value = Math.max(0, parseInt(input.value || 0) + delta);
      }
    });
  });
}

function buildRepInput(round, label) {
  return `
    <div class="rep-row">
      <span class="rep-label">${label}</span>
      <div class="rep-adj">
        <button class="rep-adj-btn" data-round="${round}" data-delta="-1">\u2212</button>
      </div>
      <input type="number" class="rep-value" id="rep-${round}" value="0" inputmode="numeric">
      <div class="rep-adj">
        <button class="rep-adj-btn" data-round="${round}" data-delta="1">+</button>
      </div>
    </div>
  `;
}

function handProtocolLabel(protocol) {
  switch (protocol) {
    case 'complete-one-side': return '\u21BB Complete one side, then switch';
    case 'switch-at-half': return '\u21BB Switch sides at halfway';
    case 'switch-every-15': return '\u21BB Switch hands every 10-15 reps';
    case 'alternate-every-rep': return '\u21BB Alternate sides every rep';
    default: return '';
  }
}

function toggleCues() {
  state.cuesOpen = !state.cuesOpen;
  document.getElementById('cues-panel').classList.toggle('open');
  document.getElementById('cues-btn').classList.toggle('open');
}

function skipExercise() {
  stopTimer();
  nextExercise();
}

function saveAndNext() {
  const exercise = getCurrentExercise();
  const config = EXERCISES[exercise.id];
  const isContinuous = config.timerType === 'continuous' || config.timerType === 'carry';

  let reps = [];
  let totalReps = 0;

  if (isContinuous) {
    const val = parseInt(document.getElementById('rep-0')?.value || 0);
    reps = [val];
    totalReps = val;
  } else {
    for (let i = 0; i < state.totalRounds; i++) {
      const val = parseInt(document.getElementById(`rep-${i}`)?.value || 0);
      reps.push(val);
      totalReps += val;
    }
  }

  state.workout.results.push({
    exerciseId: exercise.id,
    weight: state.selectedWeight,
    reps,
    totalReps
  });

  nextExercise();
}

// ============================================================
// TIMER
// ============================================================
function getContinuousDuration(config) {
  if (config.timerType === 'carry') return TIMER_CONFIGS.carry.totalDuration;
  if (config.muscle === 'Core') return TIMER_CONFIGS.core.totalDuration;
  return TIMER_CONFIGS.continuous.totalDuration;
}

function startTimerTick(duration, phase) {
  clearInterval(state.timerInterval);
  state.timerRemaining = duration;
  state.timerTotal = duration;
  state.timerPhase = phase;
  updateTimerUI();

  state.timerInterval = setInterval(() => {
    state.timerRemaining--;

    // Check for continuous half-switch
    const exercise = getCurrentExercise();
    const config = exercise ? EXERCISES[exercise.id] : null;
    if (config && config.handProtocol === 'switch-at-half' && state.timerPhase === 'work') {
      const half = Math.floor(state.timerTotal / 2);
      if (state.timerRemaining === half && !state.continuousSwitchDone) {
        state.continuousSwitchDone = true;
        showHandSwitchPrompt('Switch sides now!', 'Halfway point reached');
      }
    }

    // Countdown beeps for last 3 seconds
    if (state.timerRemaining <= 3 && state.timerRemaining > 0) {
      playCountdown();
      vibrate(50);
    }

    if (state.timerRemaining <= 0) {
      clearInterval(state.timerInterval);
      onTimerComplete();
    }

    updateTimerUI();
  }, 1000);
}

function onTimerComplete() {
  // Handle warmup timer completion
  if (state.warmupTimerActive) {
    advanceWarmupStep();
    return;
  }

  // Handle transition rest completion — move to exercise view + auto-flow
  if (state.transitionTimerActive) {
    state.transitionTimerActive = false;
    renderExerciseView();
    startAutoFlow();
    return;
  }

  // Handle prep countdown completion — auto-start the actual work timer
  if (state.prepTimerActive) {
    state.prepTimerActive = false;
    state.autoFlowPhase = 'active';
    // Now start the real exercise timer
    const exercise = getCurrentExercise();
    const config = exercise ? EXERCISES[exercise.id] : null;
    if (!config) return;

    if (config.timerType === 'continuous' || config.timerType === 'carry') {
      const duration = getContinuousDuration(config);
      playWorkBeep();
      vibrate([100, 50, 100]);
      startTimerTick(duration, 'work');
    } else {
      playWorkBeep();
      vibrate([100, 50, 100]);
      startTimerTick(TIMER_CONFIGS.intervals.workDuration, 'work');
    }

    const btn = document.getElementById('btn-timer');
    if (btn) btn.textContent = 'Stop';
    const nextBtn = document.getElementById('btn-next');
    if (nextBtn) nextBtn.style.display = 'none';
    return;
  }

  const exercise = getCurrentExercise();
  const config = exercise ? EXERCISES[exercise.id] : null;
  if (!config) return;

  const isUnilateral = !config.bilateral && config.handProtocol === 'complete-one-side';

  if (config.timerType === 'continuous' || config.timerType === 'carry') {
    // Check if unilateral and first side
    if (isUnilateral && state.handSide === 0) {
      state.handSide = 1;
      state.continuousSwitchDone = false;
      playSwitch();
      vibrate([200, 100, 200, 100, 200]);
      showHandSwitchPrompt('Switch Sides!', 'Same thing, other side', () => {
        // Restart the same timer for side 2
        const duration = getContinuousDuration(config);
        playWorkBeep();
        vibrate([100, 50, 100]);
        startTimerTick(duration, 'work');
        // Update hand badge
        const badge = document.querySelector('.hand-badge');
        if (badge) badge.innerHTML = handProtocolLabel(config.handProtocol) + ' (Side 2)';
      });
      return;
    }

    state.timerPhase = 'done';
    playDoneBeep();
    vibrate([200, 100, 200]);
    updateTimerUI();
    showNextButton();
    return;
  }

  // Interval-based
  if (state.timerPhase === 'work') {
    state.currentRound++;
    if (state.currentRound >= state.totalRounds) {
      // Check if unilateral and first side
      if (isUnilateral && state.handSide === 0) {
        state.handSide = 1;
        state.currentRound = 0;
        playSwitch();
        vibrate([200, 100, 200, 100, 200]);
        showHandSwitchPrompt('Switch Sides!', 'Same rounds, other side', () => {
          playWorkBeep();
          vibrate([100, 50, 100]);
          startTimerTick(TIMER_CONFIGS.intervals.workDuration, 'work');
          const badge = document.querySelector('.hand-badge');
          if (badge) badge.innerHTML = handProtocolLabel(config.handProtocol) + ' (Side 2)';
        });
        return;
      }

      state.timerPhase = 'done';
      playDoneBeep();
      vibrate([200, 100, 200]);
      updateTimerUI();
      showNextButton();
    } else {
      playRestBeep();
      vibrate(150);
      startTimerTick(TIMER_CONFIGS.intervals.restDuration, 'rest');
    }
  } else if (state.timerPhase === 'rest') {
    playWorkBeep();
    vibrate([100, 50, 100]);
    startTimerTick(TIMER_CONFIGS.intervals.workDuration, 'work');
  }
}

function stopTimer() {
  clearInterval(state.timerInterval);
  state.timerPhase = 'idle';
  state.transitionTimerActive = false;
  state.prepTimerActive = false;
}

function showNextButton() {
  const timerBtn = document.getElementById('btn-timer');
  const nextBtn = document.getElementById('btn-next');
  if (timerBtn) timerBtn.style.display = 'none';
  if (nextBtn) nextBtn.style.display = '';
}

function handleTimerBtn() {
  initAudio();
  const exercise = getCurrentExercise();
  const config = EXERCISES[exercise.id];
  const btn = document.getElementById('btn-timer');

  // Cancel any auto-flow prep if user manually starts
  if (state.prepTimerActive) {
    state.prepTimerActive = false;
    stopTimer();
  }
  state.autoFlowPhase = 'active';

  if (state.timerPhase === 'idle' || state.timerPhase === 'done') {
    state.currentRound = 0;
    state.handSide = 0;
    state.continuousSwitchDone = false;

    if (config.timerType === 'continuous' || config.timerType === 'carry') {
      const duration = getContinuousDuration(config);
      playWorkBeep();
      vibrate([100, 50, 100]);
      startTimerTick(duration, 'work');
    } else {
      playWorkBeep();
      vibrate([100, 50, 100]);
      startTimerTick(TIMER_CONFIGS.intervals.workDuration, 'work');
    }
    btn.textContent = 'Stop';

    // Hide next button when restarting
    const nextBtn = document.getElementById('btn-next');
    if (nextBtn) nextBtn.style.display = 'none';
  } else {
    stopTimer();
    state.timerPhase = 'done';
    updateTimerUI();
    btn.textContent = 'Restart';
    showNextButton();
  }
}

// ============================================================
// HAND SWITCH PROMPT
// ============================================================
function showHandSwitchPrompt(title, subtitle, onContinue) {
  const overlay = document.createElement('div');
  overlay.className = 'hand-switch-overlay';
  overlay.innerHTML = `
    <div class="hand-switch-content">
      <div class="hand-switch-icon">\u21BB</div>
      <div class="hand-switch-text">${title}</div>
      <div class="hand-switch-sub">${subtitle}</div>
      ${onContinue ? '<button class="btn btn-primary btn-lg" id="hand-switch-go">Continue</button>' : '<button class="btn btn-secondary btn-lg" id="hand-switch-go">OK</button>'}
    </div>
  `;
  document.body.appendChild(overlay);

  document.getElementById('hand-switch-go').onclick = () => {
    overlay.remove();
    if (onContinue) onContinue();
  };

  // Auto-dismiss non-blocking prompts after 3s
  if (!onContinue) {
    setTimeout(() => { if (overlay.parentNode) overlay.remove(); }, 3000);
  }
}

// ============================================================
// TIMER UI UPDATE
// ============================================================
function updateTimerUI() {
  const digits = document.getElementById('timer-digits');
  const phaseEl = document.getElementById('timer-phase');
  const roundLabel = document.getElementById('timer-round-label');
  const ring = document.getElementById('timer-ring');
  const area = document.getElementById('timer-area');

  if (!digits) return;

  // Time display
  if (state.timerPhase === 'idle') {
    digits.textContent = '--';
  } else {
    const mins = Math.floor(Math.max(0, state.timerRemaining) / 60);
    const secs = Math.max(0, state.timerRemaining) % 60;
    digits.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  // Countdown pulse
  digits.classList.toggle('countdown', state.timerRemaining <= 5 && state.timerRemaining > 0 && state.timerPhase !== 'idle');

  // Phase label
  if (phaseEl) {
    phaseEl.className = 'timer-phase-label';
    if (state.timerPhase === 'work') { phaseEl.classList.add('work'); phaseEl.textContent = 'WORK'; }
    else if (state.timerPhase === 'rest') { phaseEl.classList.add('rest'); phaseEl.textContent = 'REST'; }
    else if (state.timerPhase === 'prep') { phaseEl.classList.add('prep'); phaseEl.textContent = 'GET READY'; }
    else if (state.timerPhase === 'done') { phaseEl.classList.add('done'); phaseEl.textContent = 'DONE'; }
    else { phaseEl.classList.add('ready'); phaseEl.textContent = 'READY'; }
  }

  // Ring progress
  if (ring && state.timerTotal > 0) {
    const circumference = 2 * Math.PI * 105;
    const progress = state.timerPhase === 'idle' ? 0 : state.timerRemaining / state.timerTotal;
    ring.style.strokeDasharray = circumference;
    ring.style.strokeDashoffset = circumference * (1 - progress);
    ring.classList.toggle('rest', state.timerPhase === 'rest');
    ring.classList.toggle('prep', state.timerPhase === 'prep');
  }

  // Area glow
  if (area) {
    area.classList.remove('phase-work', 'phase-rest', 'phase-prep');
    if (state.timerPhase === 'work') area.classList.add('phase-work');
    else if (state.timerPhase === 'rest') area.classList.add('phase-rest');
    else if (state.timerPhase === 'prep') area.classList.add('phase-prep');
  }

  // Round label
  if (roundLabel) {
    const exercise = getCurrentExercise();
    const config = exercise ? EXERCISES[exercise.id] : null;
    if (config && config.timerType === 'intervals') {
      const sideStr = (!config.bilateral && config.handProtocol === 'complete-one-side')
        ? ` \u00B7 Side ${state.handSide + 1}` : '';
      roundLabel.textContent = `Round ${Math.min(state.currentRound + 1, state.totalRounds)} of ${state.totalRounds}${sideStr}`;
    } else {
      roundLabel.textContent = '';
    }
  }

  // Dots
  document.querySelectorAll('.timer-dot').forEach(dot => {
    const round = parseInt(dot.dataset.round);
    const type = dot.dataset.type;
    dot.classList.remove('completed', 'active-work', 'active-rest');

    if (type === 'work') {
      if (round < state.currentRound) dot.classList.add('completed');
      else if (round === state.currentRound && state.timerPhase === 'work') dot.classList.add('active-work');
    } else if (type === 'rest') {
      if (round < state.currentRound) dot.classList.add('completed');
      else if (round === state.currentRound && state.timerPhase === 'rest') dot.classList.add('active-rest');
    }
  });
}

// ============================================================
// WORKOUT COMPLETE
// ============================================================
function showComplete() {
  const results = state.workout.results;
  const duration = Math.round((Date.now() - state.workout.startTime) / 60000);
  const totalReps = results.reduce((sum, r) => sum + r.totalReps, 0);
  const totalExercises = results.length;

  const container = document.getElementById('workout-container');
  container.innerHTML = `
    <div class="workout-progress-bar"><div class="workout-progress-fill" style="width:100%"></div></div>
    <div class="complete-wrap">
      <div class="complete-icon-ring">\u2713</div>
      <div class="complete-title">Workout Complete</div>
      <div class="complete-sub">${state.workout.session.name}</div>

      <div class="complete-stats">
        <div class="complete-stat">
          <div class="complete-stat-num">${duration}</div>
          <div class="complete-stat-label">Minutes</div>
        </div>
        <div class="complete-stat">
          <div class="complete-stat-num">${totalExercises}</div>
          <div class="complete-stat-label">Exercises</div>
        </div>
        <div class="complete-stat">
          <div class="complete-stat-num">${totalReps}</div>
          <div class="complete-stat-label">Total Reps</div>
        </div>
        <div class="complete-stat">
          <div class="complete-stat-num" id="rpe-display">\u2014</div>
          <div class="complete-stat-label">RPE</div>
        </div>
      </div>

      <div class="input-label" style="text-align:center">Session RPE</div>
      <div class="rpe-row" id="rpe-row">
        ${[1,2,3,4,5,6,7,8,9,10].map(n => `<button class="rpe-btn" data-rpe="${n}">${n}</button>`).join('')}
      </div>

      <div class="card" style="text-align:left">
        <div class="input-label">Exercise Summary</div>
        ${results.map(r => {
          const config = EXERCISES[r.exerciseId];
          return `
            <div class="summary-exercise">
              <span>${config ? config.name : r.exerciseId}</span>
              <span class="summary-reps">${r.totalReps} reps @ ${r.weight}kg</span>
            </div>
          `;
        }).join('')}
      </div>

      <textarea class="session-notes" id="session-notes" placeholder="Session notes (optional)..."></textarea>

      <button class="btn btn-primary btn-xl" id="btn-save">Save & Finish</button>
    </div>
  `;

  // RPE buttons
  let selectedRPE = null;
  document.querySelectorAll('.rpe-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedRPE = parseInt(btn.dataset.rpe);
      document.querySelectorAll('.rpe-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('rpe-display').textContent = selectedRPE;
    });
  });

  // Save
  document.getElementById('btn-save').onclick = () => {
    const data = loadData();
    const notes = document.getElementById('session-notes')?.value || '';

    const workout = {
      date: new Date().toISOString(),
      session: state.workout.sessionKey,
      blockWeek: data.blockWeek,
      duration,
      rpe: selectedRPE,
      warmup: state.workout.warmup || { skipped: true, steps: [] },
      exercises: state.workout.results,
      notes
    };

    data.workouts.push(workout);

    // Advance session rotation (A-E)
    const rotation = ['A', 'B', 'C', 'D', 'E'];
    const idx = rotation.indexOf(state.workout.sessionKey);
    data.nextSession = rotation[(idx + 1) % rotation.length];

    // Block week logic — advances after completing one full rotation (5 sessions)
    if (data.rotationCount === undefined) data.rotationCount = 0;
    data.rotationCount++;
    if (data.rotationCount >= rotation.length) {
      data.rotationCount = 0;
      if (data.blockWeek >= 4) {
        data.blockWeek = 1;
      } else {
        data.blockWeek++;
      }
    }

    saveData(data);
    state.workout = null;
    navigate('home');
  };
}

// ============================================================
// RENDER: EXERCISES
// ============================================================
function renderExercises(query) {
  const container = document.getElementById('exercises-list');
  const groups = {};

  for (const [id, ex] of Object.entries(EXERCISES)) {
    if (ex.muscle === 'Warm-Up') continue;
    if (query) {
      const q = query.toLowerCase();
      const muscleMatch = ex.muscles ? Object.keys(ex.muscles).some(m => m.toLowerCase().includes(q)) : false;
      if (!ex.name.toLowerCase().includes(q) && !ex.muscle.toLowerCase().includes(q) && !muscleMatch) continue;
    }
    const groupKey = ex.muscle || 'Other';
    if (!groups[groupKey]) groups[groupKey] = [];
    groups[groupKey].push({ id, ...ex });
  }

  if (Object.keys(groups).length === 0) {
    container.innerHTML = '<div class="empty-state"><p class="empty-state-text">No exercises found.</p></div>';
    return;
  }

  // Group color map
  const groupColors = {
    'Posterior Chain (Power)': 'var(--mg-glutes)', 'Chest': 'var(--mg-chest)',
    'Back': 'var(--mg-back)', 'Legs (Quad)': 'var(--mg-quads)',
    'Posterior Chain (Hypertrophy)': 'var(--mg-hamstrings)', 'Shoulders': 'var(--mg-shoulders)',
    'Biceps': 'var(--mg-biceps)', 'Triceps': 'var(--mg-triceps)', 'Core': 'var(--mg-core)',
    'Conditioning': 'var(--green)', 'Mobility': 'var(--cyan)', 'Warm-Up': 'var(--text-muted)'
  };

  container.innerHTML = Object.entries(groups).map(([group, exercises]) => {
    const color = groupColors[group] || 'var(--text-dim)';
    return `
      <div class="group-header" data-group="${group}" style="--group-color: ${color}">
        <span class="group-header-dot" style="background:${color}"></span>
        ${group}
        <span class="group-header-count">${exercises.length}</span>
      </div>
      <div class="ex-grid">
        ${exercises.map(ex => `
          <div class="ex-card" data-exid="${ex.id}" style="--card-accent: ${color}">
            <div class="ex-card-name">${ex.name}</div>
            <div class="ex-card-detail">${ex.defaultWeight > 0 ? ex.defaultWeight + 'kg' : 'BW'}</div>
          </div>
        `).join('')}
      </div>
    `;
  }).join('');

  // Click handlers
  container.querySelectorAll('.ex-card').forEach(card => {
    card.addEventListener('click', () => showExerciseDetail(card.dataset.exid));
  });
}

function showExerciseDetail(id) {
  const config = EXERCISES[id];
  if (!config) return;

  const container = document.getElementById('exercises-list');
  container.innerHTML = `
    <button class="back-link" id="ex-back">\u2190 Back</button>
    <div class="detail-card">
      <div class="detail-title">${config.name}</div>
      <div class="detail-meta">
        <span class="meta-tag meta-tag-muscle">${config.muscle}</span>
        <span class="meta-tag meta-tag-tempo">${config.tempo}</span>
        <span class="meta-tag">${config.defaultWeight > 0 ? config.defaultWeight + 'kg default' : 'Bodyweight'}</span>
        ${config.weightNote ? `<span class="meta-tag">${config.weightNote}</span>` : ''}
        ${config.bilateral ? '<span class="meta-tag">Bilateral</span>' : '<span class="meta-tag">Unilateral</span>'}
      </div>
      ${config.handProtocol ? `
        <div class="hand-badge" style="margin-top:12px">${handProtocolLabel(config.handProtocol)}</div>
      ` : ''}
      ${config.video ? `<button class="btn-video" id="btn-detail-video" data-video="${config.video}" data-fallback="${config.videoUrl || ''}" data-aspect="${config.videoAspect || 'portrait'}" style="margin-top:12px">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21"/></svg>
        Watch Form Video
      </button>` : ''}

      <div class="detail-section">
        <div class="detail-section-title">Key Cues</div>
        <ul class="detail-list">${config.cues.map(c => `<li>${c}</li>`).join('')}</ul>
      </div>

      <div class="detail-section">
        <div class="detail-section-title">Common Errors</div>
        <ul class="detail-list errors">${config.errors.map(e => `<li>${e}</li>`).join('')}</ul>
      </div>
    </div>
  `;

  document.getElementById('ex-back').onclick = () => renderExercises(document.getElementById('search-input').value);
  const detailVideoBtn = document.getElementById('btn-detail-video');
  if (detailVideoBtn) detailVideoBtn.onclick = () => openVideoModal(detailVideoBtn.dataset.video, detailVideoBtn.dataset.fallback, detailVideoBtn.dataset.aspect);
}

// ============================================================
// RENDER: PROGRESS
// ============================================================
function renderProgress() {
  const data = loadData();
  const container = document.getElementById('progress-container');

  // Block overview with rotation progress
  const rotationCount = data.rotationCount || 0;
  const rotationLabels = ['A', 'B', 'C', 'D', 'E'];
  let blockHtml = `
    <div class="block-overview">
      <div class="input-label" style="margin-bottom:10px">Training Block</div>
      <div class="block-weeks">
        ${[1,2,3,4].map(w => {
          let cls = 'block-week-item';
          if (w === data.blockWeek) cls += ' current';
          else if (w < data.blockWeek) cls += ' completed';
          return `
            <div class="${cls}">
              <div class="block-week-num">W${w}</div>
              <div class="block-week-label">Week ${w}</div>
            </div>
          `;
        }).join('')}
      </div>
      <div class="rotation-progress">
        <div class="input-label" style="margin-top:12px;margin-bottom:6px">Rotation Progress</div>
        <div class="rotation-dots">
          ${rotationLabels.map((l, i) => `<div class="rotation-dot ${i < rotationCount ? 'done' : i === rotationCount ? 'next' : ''}">${l}</div>`).join('')}
        </div>
      </div>
    </div>
  `;

  // Actions
  let actionsHtml = `
    <div class="progress-header">
      <div class="progress-title">Progress</div>
      <div class="progress-actions">
        <button class="progress-action-btn" id="btn-export">Export</button>
        <button class="progress-action-btn" id="btn-import">Import</button>
      </div>
    </div>
  `;

  if (data.workouts.length === 0) {
    const calendarHtml = renderCalendarHeatMap(data);
    container.innerHTML = `
      ${actionsHtml}
      ${blockHtml}
      ${calendarHtml}
      <div class="empty-state">
        <p class="empty-state-text">No workouts logged yet.</p>
        <p class="empty-state-text">Complete your first session to see progress.</p>
      </div>
    `;
    bindProgressActions();
    return;
  }

  // Build PR map
  const prMap = buildPRMap(data.workouts);

  // Workout history
  const recent = [...data.workouts].reverse().slice(0, 30);
  let historyHtml = recent.map((w, wi) => {
    const date = new Date(w.date);
    const dateStr = date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

    return `
      <div class="history-card">
        <div class="history-header">
          <div class="history-date">${dateStr} \u00B7 ${w.duration || '?'}min</div>
          <div class="history-tags">
            <span class="history-tag history-tag-session">Session ${w.session}</span>
            ${w.rpe ? `<span class="history-tag history-tag-rpe">RPE ${w.rpe}</span>` : ''}
            <span class="history-tag" style="color:var(--text-muted);background:rgba(113,113,122,0.1)">W${w.blockWeek}</span>
          </div>
        </div>
        ${w.exercises.map(e => {
          const config = EXERCISES[e.exerciseId];
          const name = config ? config.name : e.exerciseId;
          // Check if this was a PR at time of logging
          const isPR = prMap[e.exerciseId] && (
            (prMap[e.exerciseId].repPRDate === w.date && prMap[e.exerciseId].repPRReps === e.totalReps) ||
            (prMap[e.exerciseId].weightPRDate === w.date && prMap[e.exerciseId].weightPRWeight === e.weight)
          );
          return `
            <div class="history-exercise">
              <span class="history-exercise-name">${name}</span>
              <div class="history-exercise-data">
                ${isPR ? '<span class="pr-badge">PR</span>' : ''}
                <span class="history-reps">${e.totalReps}</span>
                <span class="history-weight">@ ${e.weight}kg</span>
              </div>
            </div>
          `;
        }).join('')}
        ${w.notes ? `<div class="history-notes">${w.notes}</div>` : ''}
      </div>
    `;
  }).join('');

  // Calendar heat map + adherence
  const calendarHtml = renderCalendarHeatMap(data);
  const adherenceHtml = renderWeeklyAdherence(data);

  container.innerHTML = actionsHtml + blockHtml + calendarHtml + adherenceHtml + historyHtml;
  bindProgressActions();
}

function renderCalendarHeatMap(data) {
  const weeks = 12;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Build map of date -> session info
  const dayMap = {};
  data.workouts.forEach(w => {
    const key = w.date.split('T')[0];
    if (!dayMap[key]) dayMap[key] = [];
    dayMap[key].push(w.session);
  });

  // Start from (weeks) ago, aligned to Sunday
  const startDate = new Date(today);
  startDate.setDate(startDate.getDate() - (weeks * 7) + (7 - today.getDay()));

  const dayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  let cellsHtml = '';

  for (let day = 0; day < 7; day++) {
    cellsHtml += `<div class="cal-label">${dayLabels[day]}</div>`;
    for (let week = 0; week < weeks; week++) {
      const d = new Date(startDate);
      d.setDate(d.getDate() + week * 7 + day);
      const key = d.toISOString().split('T')[0];
      const sessions = dayMap[key];
      const isFuture = d > today;
      const level = isFuture ? 'future' : sessions ? 'active' : 'empty';
      const tip = sessions ? `Session ${sessions.join(', ')}` : '';
      cellsHtml += `<div class="cal-cell ${level}" title="${tip}"></div>`;
    }
  }

  return `
    <div class="card">
      <div class="card-top">
        <span class="card-label">Activity</span>
        <span class="card-sub">Last ${weeks} weeks</span>
      </div>
      <div class="cal-grid" style="grid-template-columns: 20px repeat(${weeks}, 1fr);">
        ${cellsHtml}
      </div>
    </div>
  `;
}

function renderWeeklyAdherence(data) {
  const numWeeks = 8;
  const weeks = [];

  for (let i = numWeeks - 1; i >= 0; i--) {
    const weekEnd = new Date();
    weekEnd.setDate(weekEnd.getDate() - (i * 7));
    weekEnd.setHours(23, 59, 59, 999);
    const weekStart = new Date(weekEnd);
    weekStart.setDate(weekStart.getDate() - 6);
    weekStart.setHours(0, 0, 0, 0);

    const count = data.workouts.filter(w => {
      const d = new Date(w.date);
      return d >= weekStart && d <= weekEnd;
    }).length;

    const label = weekStart.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    weeks.push({ label, count, target: 3 });
  }

  const barsHtml = weeks.map(w => {
    const pct = Math.min(100, Math.round((w.count / w.target) * 100));
    const color = w.count >= w.target ? 'var(--green)' : w.count > 0 ? 'var(--blue)' : 'var(--bg-input)';
    return `
      <div class="adherence-row">
        <span class="adherence-label">${w.label}</span>
        <div class="adherence-bar">
          <div class="adherence-fill" style="width:${pct}%;background:${color}"></div>
        </div>
        <span class="adherence-count">${w.count}/${w.target}</span>
      </div>
    `;
  }).join('');

  return `
    <div class="card">
      <div class="card-top">
        <span class="card-label">Weekly Sessions</span>
        <span class="card-sub">Target: 3/week</span>
      </div>
      ${barsHtml}
    </div>
  `;
}

function buildPRMap(workouts) {
  const prMap = {};
  workouts.forEach(w => {
    w.exercises.forEach(e => {
      if (!prMap[e.exerciseId]) {
        prMap[e.exerciseId] = { repPRReps: 0, repPRDate: null, weightPRWeight: 0, weightPRDate: null };
      }
      if (e.totalReps > prMap[e.exerciseId].repPRReps) {
        prMap[e.exerciseId].repPRReps = e.totalReps;
        prMap[e.exerciseId].repPRDate = w.date;
      }
      if (e.weight > prMap[e.exerciseId].weightPRWeight && e.totalReps > 0) {
        prMap[e.exerciseId].weightPRWeight = e.weight;
        prMap[e.exerciseId].weightPRDate = w.date;
      }
    });
  });
  return prMap;
}

function bindProgressActions() {
  document.getElementById('btn-export')?.addEventListener('click', exportData);
  document.getElementById('btn-import')?.addEventListener('click', importData);
}

// ============================================================
// DATA EXPORT / IMPORT
// ============================================================
function exportData() {
  const data = loadData();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `kettlebell-data-${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function importData() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json';
  input.onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        if (data.workouts && Array.isArray(data.workouts)) {
          saveData(data);
          navigate('progress');
        } else {
          alert('Invalid data format: missing workouts array');
        }
      } catch { alert('Invalid JSON file'); }
    };
    reader.readAsText(file);
  };
  input.click();
}

// ============================================================
// INIT
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  // Particle background
  initParticles();

  // Bottom nav
  document.querySelectorAll('.bnav-btn[data-view]').forEach(btn => {
    btn.addEventListener('click', () => navigate(btn.dataset.view));
  });

  // Sidebar nav
  document.querySelectorAll('.sidebar-btn[data-view]').forEach(btn => {
    btn.addEventListener('click', () => navigate(btn.dataset.view));
  });

  // Search
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      renderExercises(e.target.value);
    });
  }

  // Service worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }

  // Initial render
  navigate('home');
});
