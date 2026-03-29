// Exercise definitions and session templates
const EXERCISES = {
  // === LEGS — POSTERIOR POWER ===
  'two-hand-swing': {
    name: 'Two-Hand Swing',
    muscle: 'Posterior Chain (Power)',
    muscleShort: 'Post. Power',
    bilateral: true,
    timerType: 'continuous', // 3 min straight
    defaultWeight: 16,
    tempo: 'Explosive ~1.5s/rep',
    video: 'https://www.tiktok.com/@squatuniversity/video/7172939297124027694',
    cues: [
      'HINGE, not squat — hips back, minimal knee bend',
      'Snap hips forward explosively',
      'Squeeze glutes hard at top',
      'Arms are ropes — bell floats to chest height',
      'Exhale at top, inhale on hinge'
    ],
    errors: [
      'Squatting instead of hinging → becomes a front raise',
      'Pulling with arms → arm fatigue, low power',
      'Hyperextending back at top → lower back stress'
    ]
  },
  'single-arm-swing': {
    name: 'Single-Arm Swing',
    muscle: 'Posterior Chain (Power)',
    muscleShort: 'Post. Power',
    bilateral: false,
    handProtocol: 'switch-every-15',
    timerType: 'continuous',
    defaultWeight: 16,
    tempo: 'Explosive ~1.5s/rep',
    video: 'https://www.tiktok.com/@janekvandervoort/video/7288092426735177006',
    cues: [
      'Same as two-hand — power from hips',
      'Switch hands at top of swing every 10-15 reps',
      'Free hand mirrors working hand',
      'Stay square — resist rotation'
    ],
    errors: [
      'Rotating torso on switch → stay square',
      'Gripping too tight → relax hand, hook grip'
    ]
  },
  'high-pull': {
    name: 'High Pull',
    muscle: 'Posterior Chain (Power)',
    muscleShort: 'Post. Power',
    bilateral: false,
    handProtocol: 'switch-at-half',
    timerType: 'continuous',
    defaultWeight: 16,
    tempo: 'Explosive ~1s/rep',
    video: 'https://www.tiktok.com/@livfitkarl/video/7046604550505008390',
    cues: [
      'Power comes from HIPS, not arms',
      'Hinge and snap hips like a swing',
      'Pull elbow high and back (like starting a lawnmower)',
      'Hand finishes near chest/chin, elbow higher than hand',
      'Reset fully at bottom'
    ],
    errors: [
      'Pulling with arms from the start → shoulder fatigue',
      'Low elbow → becomes a front raise',
      'No hip snap → just an arm exercise'
    ]
  },

  // === CHEST ===
  'floor-press': {
    name: 'Floor Press (Alt. Single Arm)',
    muscle: 'Chest',
    muscleShort: 'Chest',
    bilateral: false,
    handProtocol: 'complete-one-side',
    timerType: 'intervals',
    defaultWeight: 12,
    tempo: '2 down, 1 pause, 1 up',
    video: 'https://www.tiktok.com/@brandonspfit/video/7257933014921907499',
    cues: [
      'Shoulder blades pinched and down',
      'Elbow at 45° to torso — NOT flared to 90°',
      'Dead stop when triceps touch floor',
      'Exhale on press, inhale on descent',
      'Wrist straight, bell resting on forearm'
    ],
    errors: [
      'Flaring elbows → strains shoulder, reduces chest engagement',
      'Bouncing off floor → eliminates dead stop, reduces TUT',
      'Lifting hips → creates momentum'
    ]
  },
  'pushup-on-kbs': {
    name: 'Push-Up on Kettlebells',
    muscle: 'Chest',
    muscleShort: 'Chest',
    bilateral: true,
    timerType: 'intervals',
    defaultWeight: 0,
    tempo: '3 down, 1 pause, 1 up',
    video: 'https://www.tiktok.com/@trevorsinstinct/video/7257625137661480238',
    cues: [
      'Grip handles, bells on floor parallel',
      'Lower chest BETWEEN bells for max stretch',
      'Glutes squeezed, core braced, body rigid',
      'Pause 1 sec at bottom',
      'Drop to knees if needed — keep going'
    ],
    errors: [
      'Hips sagging → lower back strain',
      'Hips piking up → reduces chest work',
      'Shallow ROM → missing the stretch that drives growth'
    ]
  },
  'squeeze-press': {
    name: 'Squeeze Press (Double Bell)',
    muscle: 'Chest',
    muscleShort: 'Chest',
    bilateral: true,
    timerType: 'intervals',
    defaultWeight: 8,
    weightNote: 'per hand (double)',
    tempo: '2 down, 2 up, constant squeeze',
    video: 'https://www.tiktok.com/@billmaeda/video/7154607224659217707',
    cues: [
      'Press bells together — maintain contact throughout',
      'Actively squeeze bells together entire ROM',
      'Feel constant tension in inner chest',
      'Elbows at 45°',
      'Control the movement — tension over speed'
    ],
    errors: [
      'Bells separating at top → losing tension',
      'Pressing too fast → momentum over tension',
      'Relaxing squeeze at bottom → losing the point'
    ]
  },

  // === BACK ===
  'single-arm-row': {
    name: 'Single-Arm Row',
    muscle: 'Back',
    muscleShort: 'Back',
    bilateral: false,
    handProtocol: 'complete-one-side',
    timerType: 'intervals',
    defaultWeight: 16,
    tempo: '1 up, 1 squeeze, 2 down',
    video: 'https://www.tiktok.com/@workoutwithroxanne/video/7420537132189601032',
    cues: [
      'Hinged at hips ~45° torso angle',
      'Pull elbow toward HIP, not shoulder',
      'Squeeze shoulder blade at top — 1 sec hold',
      'Lower with control — 2 sec descent',
      'Stay square — no rotation'
    ],
    errors: [
      'Pulling elbow too high/wide → becomes a high pull',
      'Rotating torso → momentum cheating',
      'Standing up between reps → losing position'
    ]
  },
  'gorilla-row': {
    name: 'Gorilla Row (Double Bell)',
    muscle: 'Back',
    muscleShort: 'Back',
    bilateral: true,
    timerType: 'intervals',
    defaultWeight: 12,
    weightNote: 'per hand (double)',
    tempo: '1 up, 1 hold, 1 down',
    video: 'https://www.tiktok.com/@kettlebellwarrior/video/7336576957380840746',
    cues: [
      'Both bells on floor, shoulder-width',
      'Row one bell while pressing into the other for stability',
      'Alternate continuously — quick transitions',
      'Minimal torso rotation',
      'Stay in hinge — don\'t stand between reps'
    ],
    errors: [
      'Excessive rotation → becoming a rotational row',
      'Standing up → losing hip hinge position',
      'Going too fast → sacrificing squeeze at top'
    ]
  },

  // === LEGS — QUAD ===
  'goblet-squat': {
    name: 'Goblet Squat',
    muscle: 'Legs (Quad)',
    muscleShort: 'Quads',
    bilateral: true,
    timerType: 'intervals',
    defaultWeight: 16,
    tempo: '2 down, 1 pause, 2 up',
    video: 'https://www.tiktok.com/@brandonspfit/video/7470246059458006302',
    cues: [
      'Bell at chest, held by horns',
      'Sit BETWEEN hips — not back',
      'Full depth — hip crease below knee',
      'Elbows inside knees at bottom',
      'Drive through whole foot, squeeze glutes at top'
    ],
    errors: [
      'Knees caving in → push them out',
      'Heels rising → weight too far forward',
      'Stopping above parallel → cheating yourself',
      'Forward lean → load shifts to lower back'
    ]
  },
  'reverse-lunge': {
    name: 'Reverse Lunge',
    muscle: 'Legs (Quad)',
    muscleShort: 'Quads',
    bilateral: false,
    handProtocol: 'alternate-every-rep',
    timerType: 'intervals',
    defaultWeight: 12,
    tempo: '2 down, 1 pause, 2 up',
    video: 'https://www.tiktok.com/@scouthembroww/video/7207948722280336645',
    cues: [
      'Bell in goblet position or racked on one side',
      'Step BACK with one leg',
      'Back knee nearly touches floor',
      'Front shin stays relatively vertical',
      'Drive through front heel to stand'
    ],
    errors: [
      'Leaning forward → balance issues, back strain',
      'Front knee shooting forward → poor leverage',
      'Too narrow step → balance problems'
    ]
  },

  // === LEGS — POSTERIOR HYPERTROPHY ===
  'single-leg-rdl': {
    name: 'Single-Leg RDL',
    muscle: 'Posterior Chain (Hypertrophy)',
    muscleShort: 'Post. Hyp.',
    bilateral: false,
    handProtocol: 'complete-one-side',
    timerType: 'intervals',
    defaultWeight: 12,
    tempo: '3 down, 1 pause, 2 up',
    video: 'https://www.tiktok.com/@squatuniversity/video/7128451542306262314',
    cues: [
      'Soft knee on standing leg — not locked',
      'HINGE at hip — push hips BACK',
      'Back leg floats for counterbalance',
      'Bell travels close to standing leg',
      'Stop at max hamstring stretch — squeeze glute to stand'
    ],
    errors: [
      'Rounding lower back → spine stress',
      'Letting bell drift forward → balance loss',
      'Bending standing knee too much → becomes a squat',
      'Kicking back leg too high → losing hip position'
    ]
  },
  'double-rdl': {
    name: 'Double Kettlebell RDL',
    muscle: 'Posterior Chain (Hypertrophy)',
    muscleShort: 'Post. Hyp.',
    bilateral: true,
    timerType: 'intervals',
    defaultWeight: 12,
    weightNote: 'per hand (double)',
    tempo: '3 down, 1 pause, 2 up',
    video: 'https://www.tiktok.com/@tylerenglishfitness/video/7236869409476857131',
    cues: [
      'Feet hip-width, slight knee bend',
      'Hinge — push hips BACK, chest proud',
      'Bells travel close to legs',
      'Lower until max hamstring stretch',
      'Drive hips forward, squeeze glutes at top'
    ],
    errors: [
      'Rounding back → keep flat throughout',
      'Locking knees → keep soft bend',
      'Rushing reps → slow eccentric is where growth happens'
    ]
  },
  'staggered-rdl': {
    name: 'Staggered Stance RDL',
    muscle: 'Posterior Chain (Hypertrophy)',
    muscleShort: 'Post. Hyp.',
    bilateral: false,
    handProtocol: 'complete-one-side',
    timerType: 'intervals',
    defaultWeight: 16,
    tempo: '3 down, 1 pause, 2 up',
    video: 'https://www.tiktok.com/@whitelionathletics/video/7384944652245273862',
    cues: [
      'Front foot flat, back foot on toes',
      '~80% weight on front leg',
      'Hinge into front hip',
      'Same movement as single-leg RDL but more stable',
      'Great alternative if balance is an issue'
    ],
    errors: [
      'Shifting weight to back foot → defeats purpose',
      'Rounding back → maintain flat back'
    ]
  },

  // === SHOULDERS ===
  'clean-and-press': {
    name: 'Clean & Press',
    muscle: 'Shoulders',
    muscleShort: 'Shoulders',
    bilateral: false,
    handProtocol: 'complete-one-side',
    timerType: 'intervals',
    defaultWeight: 12,
    tempo: '1 clean, 1 up, 1 hold, 2 down',
    video: 'https://www.tiktok.com/@scouthembroww/video/7207667508155845890',
    cues: [
      'Clean: swing bell to rack position in one motion',
      'Rack: wrist straight, elbow tucked, bell on forearm',
      'Brace core hard — no leaning back',
      'Press straight up — lockout with bicep near ear',
      'Lower with control to rack, then back to hang'
    ],
    errors: [
      'Leaning back → lower back compensation',
      'Pressing forward instead of up → shoulder strain',
      'No lockout → incomplete ROM',
      'Sloppy clean → wrist banging'
    ]
  },
  'push-press': {
    name: 'Push Press',
    muscle: 'Shoulders',
    muscleShort: 'Shoulders',
    bilateral: false,
    handProtocol: 'complete-one-side',
    timerType: 'intervals',
    defaultWeight: 12,
    tempo: 'Dip-drive fast, 2 down',
    video: 'https://www.tiktok.com/@patdamiano_/video/7223519201628278062',
    cues: [
      'Start in rack position',
      'Quick dip — bend knees 2-3 inches',
      'EXPLOSIVE leg drive',
      'Press follows the momentum',
      'Lock out overhead, lower with control'
    ],
    errors: [
      'Dipping too deep → slow transition',
      'Dipping forward → forward press path',
      'No leg drive → just a strict press',
      'Pressing too early → missing the momentum'
    ]
  },

  // === BICEPS ===
  'kb-curl': {
    name: 'Kettlebell Curl',
    muscle: 'Biceps',
    muscleShort: 'Biceps',
    bilateral: false,
    handProtocol: 'complete-one-side',
    timerType: 'intervals',
    defaultWeight: 8,
    tempo: '2 up, 1 squeeze, 3 down',
    video: 'https://www.tiktok.com/@gino.boom/video/7234061015304981765',
    cues: [
      'Elbow PINNED to ribs — no drift',
      'Curl bell to shoulder',
      'Squeeze bicep at top — 1 sec hold',
      'SLOW negative — 3 sec down (this is where growth happens)',
      'Full extension at bottom'
    ],
    errors: [
      'Elbows drifting forward → front delt takes over',
      'Swinging bell up → momentum cheating',
      'Fast negative → missing the growth stimulus',
      'Stopping short → reduced ROM'
    ]
  },
  'hammer-curl': {
    name: 'Hammer Curl (by horns)',
    muscle: 'Biceps',
    muscleShort: 'Biceps',
    bilateral: false,
    handProtocol: 'complete-one-side',
    timerType: 'intervals',
    defaultWeight: 8,
    tempo: '2 up, 1 squeeze, 3 down',
    video: 'https://www.tiktok.com/@kettlebellkings/video/7083483611692829998',
    cues: [
      'Hold bell by horns vertically',
      'Curl to shoulder — neutral grip throughout',
      'Squeeze at top, slow controlled descent',
      'Same pinned-elbow rule as regular curl'
    ],
    errors: [
      'Swinging → keep strict',
      'Fast negatives → slow down, feel the stretch'
    ]
  },

  // === TRICEPS ===
  'skull-crusher': {
    name: 'Floor Skull Crusher',
    muscle: 'Triceps',
    muscleShort: 'Triceps',
    bilateral: true,
    timerType: 'intervals',
    defaultWeight: 8,
    tempo: '2 down, 1 pause, 2 up',
    video: 'https://www.tiktok.com/@kettlebellkings/video/7145508579062140206',
    cues: [
      'Lie on back, hold bell by horns, arms toward ceiling',
      'Upper arms stay VERTICAL — don\'t let elbows drift',
      'Lower toward forehead/ears',
      'Stop just before contact',
      'Squeeze triceps hard at top — full lockout'
    ],
    errors: [
      'Elbows flaring → shoulder strain',
      'Moving upper arms → becomes a pullover',
      'Lowering behind head → less tricep, more shoulder'
    ]
  },
  'close-grip-press': {
    name: 'Close-Grip Floor Press',
    muscle: 'Triceps',
    muscleShort: 'Triceps',
    bilateral: true,
    timerType: 'intervals',
    defaultWeight: 12,
    tempo: '2 down, 1 pause, 2 up',
    video: 'https://www.tiktok.com/@brandonspfit/video/7257933014921907499',
    cues: [
      'Hold bell by horns or ball, hands close',
      'Elbows TIGHT to ribs throughout',
      'Press up, full lockout',
      'Lower until triceps touch floor — dead stop',
      'Pause 1 sec, then press'
    ],
    errors: [
      'Elbows flaring → becomes chest press',
      'Bouncing off floor → losing tricep focus',
      'Incomplete lockout → short ROM'
    ]
  },
  'tricep-kickback': {
    name: 'Tricep Kickback',
    muscle: 'Triceps',
    muscleShort: 'Triceps',
    bilateral: false,
    handProtocol: 'complete-one-side',
    timerType: 'intervals',
    defaultWeight: 4,
    tempo: '1 up, 1 squeeze, 2 down',
    video: 'https://www.tiktok.com/@cameronharn/video/7520652455470812446',
    cues: [
      'Hinged over, upper arm parallel to floor',
      'Lock elbow in place — only forearm moves',
      'Full extension at top — squeeze hard',
      'Controlled descent — no swinging',
      'Light weight only — this is a feel exercise'
    ],
    errors: [
      'Moving upper arm → losing isolation',
      'Going too heavy → momentum takes over',
      'Rushing reps → defeats the purpose'
    ]
  },

  // === CORE ===
  'dead-bugs': {
    name: 'Dead Bugs (Weighted)',
    muscle: 'Core',
    muscleShort: 'Core',
    bilateral: true,
    timerType: 'continuous',
    defaultWeight: 8,
    tempo: '3 sec per rep, controlled',
    video: 'https://www.tiktok.com/@blakesteller/video/7233800815545175339',
    cues: [
      'Lie on back, hold KB overhead with both arms locked',
      'Knees at 90°, shins parallel to floor',
      'Extend opposite arm and leg simultaneously',
      'Lower back PRESSED into floor — no arch',
      'Return to start, alternate sides'
    ],
    errors: [
      'Lower back arching → core not engaged, reduce ROM',
      'Rushing → slow and controlled is the point',
      'Holding breath → breathe out as you extend'
    ]
  },

  // === WARM-UP ===
  'halo': {
    name: 'Halo',
    muscle: 'Warm-Up',
    muscleShort: 'Warm-Up',
    bilateral: true,
    timerType: 'continuous',
    defaultWeight: 8,
    tempo: '3-4 sec per rotation',
    video: 'https://www.tiktok.com/@thebioneer/video/7340406047414308128',
    cues: [
      'Hold bell by horns, bottom up',
      'Circle bell close to head',
      'Core braced — no twisting or leaning',
      'Alternate direction every 10-15 reps',
      'Controlled speed throughout'
    ],
    errors: [
      'Wide circles → less shoulder work',
      'Leaning/twisting → losing core engagement',
      'Going too fast → momentum over control'
    ]
  }
};

// Warm-up template
const WARMUP = {
  duration: 300, // 5 minutes total
  steps: [
    { name: '20 × Bodyweight Squats', duration: 60 },
    { name: '10 × Push-Ups', duration: 45 },
    { name: '20 × KB Halos (4-8kg)', duration: 60, note: 'Alternate direction' },
    { name: '10 × Hip Hinges (no weight)', duration: 45 },
    { name: '10 × Arm Circles each direction', duration: 45 }
  ]
};

// Session templates
const SESSIONS = {
  A: {
    name: 'Session A',
    exercises: [
      { id: 'two-hand-swing', weight: 16 },
      { id: 'floor-press', weight: 12 },
      { id: 'gorilla-row', weight: 12 },
      { id: 'goblet-squat', weight: 16 },
      { id: 'single-leg-rdl', weight: 12 },
      { id: 'clean-and-press', weight: 12 },
      { id: 'kb-curl', weight: 8 },
      { id: 'skull-crusher', weight: 8 },
      { id: 'dead-bugs', weight: 8 }
    ]
  },
  B: {
    name: 'Session B',
    exercises: [
      { id: 'single-arm-swing', weight: 16 },
      { id: 'pushup-on-kbs', weight: 0 },
      { id: 'single-arm-row', weight: 16 },
      { id: 'reverse-lunge', weight: 12 },
      { id: 'double-rdl', weight: 12 },
      { id: 'push-press', weight: 12 },
      { id: 'hammer-curl', weight: 8 },
      { id: 'close-grip-press', weight: 12 },
      { id: 'dead-bugs', weight: 8 }
    ]
  },
  C: {
    name: 'Session C',
    exercises: [
      { id: 'high-pull', weight: 16 },
      { id: 'squeeze-press', weight: 8 },
      { id: 'single-arm-row', weight: 16 },
      { id: 'goblet-squat', weight: 16 },
      { id: 'staggered-rdl', weight: 16 },
      { id: 'clean-and-press', weight: 12 },
      { id: 'kb-curl', weight: 8 },
      { id: 'tricep-kickback', weight: 4 },
      { id: 'dead-bugs', weight: 8 }
    ]
  }
};

// Timer configurations
const TIMER_CONFIGS = {
  continuous: {
    totalDuration: 180, // 3 minutes straight
    label: '3 min continuous'
  },
  intervals: {
    workDuration: 45,
    restDuration: 20,
    rounds: 3,
    label: '3 × 45s work / 20s rest'
  },
  core: {
    totalDuration: 60,
    label: '1 min'
  },
  transition: {
    restDuration: 90, // rest between exercises
    prepDuration: 10  // "get ready" countdown before work starts
  }
};

// Available bell weights
const BELLS = [0, 4, 8, 12, 16];

// Progression benchmarks (Week 1 baseline targets — conservative)
const BASELINE_TARGETS = {
  'two-hand-swing': { weight: 16, reps: 80 },
  'single-arm-swing': { weight: 12, reps: 80 },
  'high-pull': { weight: 12, reps: 60 },
  'floor-press': { weight: 12, reps: 24 },
  'pushup-on-kbs': { weight: 0, reps: 25 },
  'squeeze-press': { weight: 8, reps: 20 },
  'single-arm-row': { weight: 12, reps: 30 },
  'gorilla-row': { weight: 12, reps: 36 },
  'goblet-squat': { weight: 12, reps: 24 },
  'reverse-lunge': { weight: 8, reps: 24 },
  'single-leg-rdl': { weight: 8, reps: 20 },
  'double-rdl': { weight: 8, reps: 20 },
  'staggered-rdl': { weight: 12, reps: 20 },
  'clean-and-press': { weight: 8, reps: 24 },
  'push-press': { weight: 12, reps: 30 },
  'kb-curl': { weight: 8, reps: 20 },
  'hammer-curl': { weight: 8, reps: 20 },
  'skull-crusher': { weight: 8, reps: 24 },
  'close-grip-press': { weight: 8, reps: 24 },
  'tricep-kickback': { weight: 4, reps: 30 },
  'dead-bugs': { weight: 8, reps: 20 }
};

export { EXERCISES, SESSIONS, WARMUP, TIMER_CONFIGS, BELLS, BASELINE_TARGETS };
