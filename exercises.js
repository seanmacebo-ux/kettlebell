// Exercise definitions and session templates

// Canonical muscle groups for coverage tracking
const MUSCLE_GROUPS = [
  'Glutes', 'Hamstrings', 'Quads', 'Core', 'Chest',
  'Back/Lats', 'Shoulders', 'Biceps', 'Triceps', 'Forearms'
];

// "Good week" stimulus targets — used to normalize muscle coverage percentages
const WEEKLY_BASELINE = {
  'Glutes': 6, 'Hamstrings': 5, 'Quads': 4, 'Core': 5, 'Chest': 4,
  'Back/Lats': 5, 'Shoulders': 4, 'Biceps': 3, 'Triceps': 3, 'Forearms': 4
};

const EXERCISES = {
  // ═══════════════════════════════════════════
  // POSTERIOR CHAIN — POWER
  // ═══════════════════════════════════════════
  'two-hand-swing': {
    name: 'Two-Hand Swing',
    muscle: 'Posterior Chain (Power)',
    muscleShort: 'Post. Power',
    muscles: { 'Glutes': 1.0, 'Hamstrings': 0.9, 'Core': 0.5, 'Back/Lats': 0.4, 'Forearms': 0.3, 'Shoulders': 0.2 },
    bilateral: true,
    timerType: 'continuous',
    defaultWeight: 16,
    tempo: 'Explosive ~1.5s/rep',
    video: 'videos/two-hand-swing.mp4',
    videoUrl: 'https://www.tiktok.com/@squatuniversity/video/7172939297124027694',
    videoAspect: 'portrait',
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
    muscles: { 'Glutes': 0.9, 'Hamstrings': 0.85, 'Core': 0.6, 'Back/Lats': 0.4, 'Forearms': 0.4 },
    bilateral: false,
    handProtocol: 'switch-every-15',
    timerType: 'continuous',
    defaultWeight: 16,
    tempo: 'Explosive ~1.5s/rep',
    video: 'videos/single-arm-swing.mp4',
    videoUrl: 'https://www.tiktok.com/@janekvandervoort/video/7288092426735177006',
    videoAspect: 'portrait',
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
    muscles: { 'Glutes': 0.8, 'Hamstrings': 0.7, 'Shoulders': 0.7, 'Back/Lats': 0.5, 'Biceps': 0.4, 'Core': 0.4, 'Forearms': 0.4 },
    bilateral: false,
    handProtocol: 'switch-at-half',
    timerType: 'continuous',
    defaultWeight: 16,
    tempo: 'Explosive ~1s/rep',
    video: 'videos/high-pull.mp4',
    videoUrl: 'https://www.tiktok.com/@livfitkarl/video/7046604550505008390',
    videoAspect: 'portrait',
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
  'snatch': {
    name: 'Kettlebell Snatch',
    muscle: 'Posterior Chain (Power)',
    muscleShort: 'Post. Power',
    muscles: { 'Glutes': 1.0, 'Hamstrings': 0.85, 'Shoulders': 0.7, 'Back/Lats': 0.5, 'Core': 0.6, 'Forearms': 0.5 },
    bilateral: false,
    handProtocol: 'switch-at-half',
    timerType: 'continuous',
    defaultWeight: 12,
    tempo: 'Explosive ~1.5s/rep',
    video: 'videos/snatch.mp4',
    videoUrl: 'https://www.youtube.com/watch?v=6l2Iu26oWW8',
    videoAspect: 'landscape',
    cues: [
      'Start like a single-arm swing — power from hips',
      'As bell passes chest height, punch hand through the handle',
      'Bell should roll softly onto forearm at top — NOT slam',
      'Lock out overhead — bicep near ear, wrist straight',
      'Control the drop — let it fall into the backswing'
    ],
    errors: [
      'Pulling with arm → use hip snap, arm just guides',
      'Bell slamming wrist → punch through earlier, tame the arc',
      'No lockout → shoulder instability, wasted rep',
      'Casting the bell out → keep it close to body'
    ]
  },
  'clean': {
    name: 'Kettlebell Clean',
    muscle: 'Posterior Chain (Power)',
    muscleShort: 'Post. Power',
    muscles: { 'Glutes': 0.85, 'Hamstrings': 0.7, 'Shoulders': 0.5, 'Core': 0.5, 'Forearms': 0.6, 'Back/Lats': 0.3 },
    bilateral: false,
    handProtocol: 'complete-one-side',
    timerType: 'continuous',
    defaultWeight: 12,
    tempo: 'Explosive ~1.5s/rep',
    video: 'videos/clean.mp4',
    videoUrl: 'https://www.youtube.com/watch?v=fGKMchSmj7c',
    videoAspect: 'landscape',
    cues: [
      'Hike the bell back — same start as swing',
      'Hip snap drives the bell up',
      'As bell rises, pull elbow tight to ribs',
      'Bell lands softly in rack position — wrist straight, elbow down',
      'Drop bell back to backswing in one motion'
    ],
    errors: [
      'Bell banging forearm → keep it close, smooth the arc',
      'Using arms to curl it up → power from hips only',
      'Loose rack → elbow should be tight to body'
    ]
  },

  // ═══════════════════════════════════════════
  // CHEST
  // ═══════════════════════════════════════════
  'floor-press': {
    name: 'Floor Press (Alt. Single Arm)',
    muscle: 'Chest',
    muscleShort: 'Chest',
    muscles: { 'Chest': 0.9, 'Triceps': 0.7, 'Shoulders': 0.5, 'Core': 0.3 },
    bilateral: false,
    handProtocol: 'complete-one-side',
    timerType: 'intervals',
    defaultWeight: 12,
    tempo: '2 down, 1 pause, 1 up',
    video: 'videos/floor-press.mp4',
    videoUrl: 'https://www.tiktok.com/@brandonspfit/video/7257933014921907499',
    videoAspect: 'portrait',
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
    muscles: { 'Chest': 0.9, 'Triceps': 0.6, 'Shoulders': 0.5, 'Core': 0.6 },
    bilateral: true,
    timerType: 'intervals',
    defaultWeight: 0,
    tempo: '3 down, 1 pause, 1 up',
    video: 'videos/pushup-on-kbs.mp4',
    videoUrl: 'https://www.tiktok.com/@trevorsinstinct/video/7257625137661480238',
    videoAspect: 'portrait',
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
    muscles: { 'Chest': 1.0, 'Triceps': 0.4, 'Shoulders': 0.4, 'Core': 0.3 },
    bilateral: true,
    timerType: 'intervals',
    defaultWeight: 8,
    weightNote: 'per hand (double)',
    tempo: '2 down, 2 up, constant squeeze',
    video: 'videos/squeeze-press.mp4',
    videoUrl: 'https://www.tiktok.com/@billmaeda/video/7154607224659217707',
    videoAspect: 'portrait',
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

  // ═══════════════════════════════════════════
  // BACK
  // ═══════════════════════════════════════════
  'single-arm-row': {
    name: 'Single-Arm Row',
    muscle: 'Back',
    muscleShort: 'Back',
    muscles: { 'Back/Lats': 0.9, 'Biceps': 0.6, 'Core': 0.5, 'Forearms': 0.4, 'Shoulders': 0.3 },
    bilateral: false,
    handProtocol: 'complete-one-side',
    timerType: 'intervals',
    defaultWeight: 16,
    tempo: '1 up, 1 squeeze, 2 down',
    video: 'videos/single-arm-row.mp4',
    videoUrl: 'https://www.tiktok.com/@workoutwithroxanne/video/7420537132189601032',
    videoAspect: 'portrait',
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
    muscles: { 'Back/Lats': 0.85, 'Core': 0.7, 'Biceps': 0.5, 'Forearms': 0.5, 'Shoulders': 0.3 },
    bilateral: true,
    timerType: 'intervals',
    defaultWeight: 12,
    weightNote: 'per hand (double)',
    tempo: '1 up, 1 hold, 1 down',
    video: 'videos/gorilla-row.mp4',
    videoUrl: 'https://www.tiktok.com/@kettlebellwarrior/video/7336576957380840746',
    videoAspect: 'portrait',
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
  'renegade-row': {
    name: 'Renegade Row',
    muscle: 'Back',
    muscleShort: 'Back',
    muscles: { 'Back/Lats': 0.8, 'Core': 0.9, 'Chest': 0.4, 'Shoulders': 0.5, 'Forearms': 0.4 },
    bilateral: true,
    timerType: 'intervals',
    defaultWeight: 12,
    weightNote: 'per hand (double)',
    tempo: '1 up, 1 hold, 1 down, alternate',
    video: 'videos/renegade-row.mp4',
    videoUrl: 'https://www.youtube.com/watch?v=w2GNGfMk7Nc',
    videoAspect: 'landscape',
    cues: [
      'Push-up position on two kettlebells',
      'Feet wide for stability',
      'Row one bell to hip while pressing other into floor',
      'Keep hips completely square — NO rotation',
      'Alternate sides, controlled tempo'
    ],
    errors: [
      'Hips rotating → widen feet, slow down',
      'Hips sagging → engage glutes and core',
      'Rushing reps → defeats anti-rotation purpose'
    ]
  },
  'chest-supported-row': {
    name: 'Chest-Supported Row',
    muscle: 'Back',
    muscleShort: 'Back',
    muscles: { 'Back/Lats': 0.95, 'Shoulders': 0.5, 'Biceps': 0.6, 'Forearms': 0.3 },
    bilateral: false,
    handProtocol: 'complete-one-side',
    timerType: 'intervals',
    defaultWeight: 12,
    tempo: '1 up, 1 squeeze, 2 down',
    video: 'videos/chest-supported-row.mp4',
    videoUrl: 'https://www.youtube.com/watch?v=FMvURXFqAx8',
    videoAspect: 'landscape',
    cues: [
      'Lie face down on incline bench or prop yourself up',
      'Let bell hang straight down, arm fully extended',
      'Pull elbow back and squeeze shoulder blade',
      'Pause at top — feel the contraction',
      'Slow controlled descent'
    ],
    errors: [
      'Lifting chest off support → defeats isolation purpose',
      'Shrugging shoulders → pull with lats not traps',
      'Using momentum → keep strict, feel every rep'
    ]
  },
  'high-row': {
    name: 'High Row',
    muscle: 'Back',
    muscleShort: 'Back',
    muscles: { 'Back/Lats': 0.7, 'Shoulders': 0.7, 'Biceps': 0.4, 'Forearms': 0.3 },
    bilateral: false,
    handProtocol: 'complete-one-side',
    timerType: 'intervals',
    defaultWeight: 12,
    tempo: '1 up, 1 squeeze, 2 down',
    video: 'videos/high-row.mp4',
    videoUrl: 'https://www.youtube.com/watch?v=aYNuXNT2iT0',
    videoAspect: 'landscape',
    cues: [
      'Hinged position, similar to standard row',
      'Pull elbow out and UP (wider angle than standard row)',
      'Target rear delts and upper back',
      'Squeeze at top — feel between shoulder blades',
      'Control the negative'
    ],
    errors: [
      'Pulling too low → becomes a standard row',
      'Too much torso rotation → stay square',
      'Going too heavy → this is a feel exercise'
    ]
  },

  // ═══════════════════════════════════════════
  // LEGS — QUAD
  // ═══════════════════════════════════════════
  'goblet-squat': {
    name: 'Goblet Squat',
    muscle: 'Legs (Quad)',
    muscleShort: 'Quads',
    muscles: { 'Quads': 0.95, 'Glutes': 0.7, 'Core': 0.5, 'Hamstrings': 0.3, 'Back/Lats': 0.3 },
    bilateral: true,
    timerType: 'intervals',
    defaultWeight: 16,
    tempo: '2 down, 1 pause, 2 up',
    video: 'videos/goblet-squat.mp4',
    videoUrl: 'https://www.tiktok.com/@brandonspfit/video/7470246059458006302',
    videoAspect: 'portrait',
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
    muscles: { 'Quads': 0.9, 'Glutes': 0.7, 'Hamstrings': 0.4, 'Core': 0.5 },
    bilateral: false,
    handProtocol: 'alternate-every-rep',
    timerType: 'intervals',
    defaultWeight: 12,
    tempo: '2 down, 1 pause, 2 up',
    video: 'videos/reverse-lunge.mp4',
    videoUrl: 'https://www.youtube.com/watch?v=gWN9epxFqX8',
    videoAspect: 'landscape',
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
  'sumo-deadlift': {
    name: 'Sumo Deadlift',
    muscle: 'Legs (Quad)',
    muscleShort: 'Quads',
    muscles: { 'Quads': 0.7, 'Glutes': 0.8, 'Hamstrings': 0.6, 'Core': 0.5, 'Back/Lats': 0.4, 'Forearms': 0.4 },
    bilateral: true,
    timerType: 'intervals',
    defaultWeight: 16,
    tempo: '2 down, 1 pause, 2 up',
    video: 'videos/sumo-deadlift.mp4',
    videoUrl: 'https://www.youtube.com/watch?v=FpeXq8U6KdA',
    videoAspect: 'landscape',
    cues: [
      'Wide stance, toes pointed out 30-45°',
      'Bell between feet, grip with both hands',
      'Chest proud, back flat',
      'Push knees out over toes',
      'Drive through heels, squeeze glutes at top'
    ],
    errors: [
      'Knees caving in → push them out hard',
      'Rounding lower back → keep chest up',
      'Pulling with back → push the floor away with legs'
    ]
  },
  'jump-squat': {
    name: 'Jump Squat',
    muscle: 'Legs (Quad)',
    muscleShort: 'Quads',
    muscles: { 'Quads': 0.8, 'Glutes': 0.7, 'Hamstrings': 0.4, 'Core': 0.4 },
    bilateral: true,
    timerType: 'intervals',
    defaultWeight: 0,
    tempo: 'Explosive — soft landing',
    video: 'videos/jump-squat.mp4',
    videoUrl: 'https://www.youtube.com/watch?v=tZSYZdtbONc',
    videoAspect: 'landscape',
    cues: [
      'Bodyweight or hold light bell at chest',
      'Squat to parallel',
      'Explode up — jump as high as possible',
      'Land SOFT — absorb through whole foot',
      'Reset between reps — quality over speed'
    ],
    errors: [
      'Hard landing → absorb impact, bend knees',
      'Shallow squat → get to parallel for full power',
      'Landing on toes → whole foot, knees tracking out'
    ]
  },

  // ═══════════════════════════════════════════
  // LEGS — POSTERIOR HYPERTROPHY
  // ═══════════════════════════════════════════
  'single-leg-rdl': {
    name: 'Single-Leg RDL',
    muscle: 'Posterior Chain (Hypertrophy)',
    muscleShort: 'Post. Hyp.',
    muscles: { 'Hamstrings': 0.95, 'Glutes': 0.85, 'Core': 0.5, 'Back/Lats': 0.3, 'Forearms': 0.2 },
    bilateral: false,
    handProtocol: 'complete-one-side',
    timerType: 'intervals',
    defaultWeight: 12,
    tempo: '3 down, 1 pause, 2 up',
    video: 'videos/single-leg-rdl.mp4',
    videoUrl: 'https://www.tiktok.com/@squatuniversity/video/7128451542306262314',
    videoAspect: 'portrait',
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
    muscles: { 'Hamstrings': 0.9, 'Glutes': 0.85, 'Core': 0.4, 'Back/Lats': 0.4, 'Forearms': 0.4 },
    bilateral: true,
    timerType: 'intervals',
    defaultWeight: 12,
    weightNote: 'per hand (double)',
    tempo: '3 down, 1 pause, 2 up',
    video: 'videos/double-rdl.mp4',
    videoUrl: 'https://www.tiktok.com/@tylerenglishfitness/video/7236869409476857131',
    videoAspect: 'portrait',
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
    muscles: { 'Hamstrings': 0.85, 'Glutes': 0.8, 'Core': 0.5, 'Back/Lats': 0.3, 'Forearms': 0.2 },
    bilateral: false,
    handProtocol: 'complete-one-side',
    timerType: 'intervals',
    defaultWeight: 16,
    tempo: '3 down, 1 pause, 2 up',
    video: 'videos/staggered-rdl.mp4',
    videoUrl: 'https://www.tiktok.com/@whitelionathletics/video/7384944652245273862',
    videoAspect: 'portrait',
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

  // ═══════════════════════════════════════════
  // SHOULDERS
  // ═══════════════════════════════════════════
  'clean-and-press': {
    name: 'Clean & Press',
    muscle: 'Shoulders',
    muscleShort: 'Shoulders',
    muscles: { 'Shoulders': 0.9, 'Triceps': 0.5, 'Core': 0.5, 'Glutes': 0.4, 'Forearms': 0.4 },
    bilateral: false,
    handProtocol: 'complete-one-side',
    timerType: 'intervals',
    defaultWeight: 12,
    tempo: '1 clean, 1 up, 1 hold, 2 down',
    video: 'videos/clean-and-press.mp4',
    videoUrl: 'https://www.youtube.com/watch?v=sAtZ4yAsQnI',
    videoAspect: 'landscape',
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
    muscles: { 'Shoulders': 0.85, 'Triceps': 0.5, 'Quads': 0.4, 'Core': 0.4, 'Glutes': 0.3 },
    bilateral: false,
    handProtocol: 'complete-one-side',
    timerType: 'intervals',
    defaultWeight: 12,
    tempo: 'Dip-drive fast, 2 down',
    video: 'videos/push-press.mp4',
    videoUrl: 'https://www.tiktok.com/@patdamiano_/video/7223519201628278062',
    videoAspect: 'portrait',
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

  // ═══════════════════════════════════════════
  // BICEPS
  // ═══════════════════════════════════════════
  'kb-curl': {
    name: 'Kettlebell Curl',
    muscle: 'Biceps',
    muscleShort: 'Biceps',
    muscles: { 'Biceps': 0.95, 'Forearms': 0.4 },
    bilateral: false,
    handProtocol: 'complete-one-side',
    timerType: 'intervals',
    defaultWeight: 8,
    tempo: '2 up, 1 squeeze, 3 down',
    video: 'videos/kb-curl.mp4',
    videoUrl: 'https://www.tiktok.com/@gino.boom/video/7234061015304981765',
    videoAspect: 'portrait',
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
    muscles: { 'Biceps': 0.85, 'Forearms': 0.6 },
    bilateral: false,
    handProtocol: 'complete-one-side',
    timerType: 'intervals',
    defaultWeight: 8,
    tempo: '2 up, 1 squeeze, 3 down',
    video: 'videos/hammer-curl.mp4',
    videoUrl: 'https://www.tiktok.com/@kettlebellkings/video/7083483611692829998',
    videoAspect: 'portrait',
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

  // ═══════════════════════════════════════════
  // TRICEPS
  // ═══════════════════════════════════════════
  'skull-crusher': {
    name: 'Floor Skull Crusher',
    muscle: 'Triceps',
    muscleShort: 'Triceps',
    muscles: { 'Triceps': 0.95, 'Chest': 0.2, 'Shoulders': 0.2 },
    bilateral: true,
    timerType: 'intervals',
    defaultWeight: 8,
    tempo: '2 down, 1 pause, 2 up',
    video: 'videos/skull-crusher.mp4',
    videoUrl: 'https://www.tiktok.com/@kettlebellkings/video/7145508579062140206',
    videoAspect: 'portrait',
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
    muscles: { 'Triceps': 0.85, 'Chest': 0.5, 'Shoulders': 0.4, 'Core': 0.3 },
    bilateral: true,
    timerType: 'intervals',
    defaultWeight: 12,
    tempo: '2 down, 1 pause, 2 up',
    video: 'videos/close-grip-press.mp4',
    videoUrl: 'https://www.tiktok.com/@brandonspfit/video/7257933014921907499',
    videoAspect: 'portrait',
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
    muscles: { 'Triceps': 0.9, 'Shoulders': 0.2 },
    bilateral: false,
    handProtocol: 'complete-one-side',
    timerType: 'intervals',
    defaultWeight: 4,
    tempo: '1 up, 1 squeeze, 2 down',
    video: 'videos/tricep-kickback.mp4',
    videoUrl: 'https://www.tiktok.com/@cameronharn/video/7520652455470812446',
    videoAspect: 'portrait',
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
  'overhead-tricep-extension': {
    name: 'Overhead Tricep Extension',
    muscle: 'Triceps',
    muscleShort: 'Triceps',
    muscles: { 'Triceps': 0.95, 'Shoulders': 0.3, 'Core': 0.3 },
    bilateral: true,
    timerType: 'intervals',
    defaultWeight: 8,
    tempo: '2 down, 1 pause, 2 up',
    video: 'videos/overhead-tricep-extension.mp4',
    videoUrl: 'https://www.youtube.com/watch?v=qS5q6FgddTI',
    videoAspect: 'landscape',
    cues: [
      'Hold bell by horns behind head, elbows pointed up',
      'Upper arms stay vertical — only forearms move',
      'Extend fully overhead — squeeze triceps at top',
      'Lower slowly behind head — feel the stretch',
      'Core braced — no arching back'
    ],
    errors: [
      'Elbows flaring wide → keep them close to head',
      'Arching back → brace core, reduce weight if needed',
      'Rushing the negative → slow down for long head stretch'
    ]
  },

  // ═══════════════════════════════════════════
  // CORE
  // ═══════════════════════════════════════════
  'dead-bugs': {
    name: 'Dead Bugs (Weighted)',
    muscle: 'Core',
    muscleShort: 'Core',
    muscles: { 'Core': 0.9, 'Shoulders': 0.2 },
    bilateral: true,
    timerType: 'continuous',
    defaultWeight: 8,
    tempo: '3 sec per rep, controlled',
    video: 'videos/dead-bugs.mp4',
    videoUrl: 'https://www.tiktok.com/@blakesteller/video/7233800815545175339',
    videoAspect: 'portrait',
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
  'pallof-press': {
    name: 'Pallof Press',
    muscle: 'Core',
    muscleShort: 'Core',
    muscles: { 'Core': 0.9, 'Shoulders': 0.4 },
    bilateral: false,
    handProtocol: 'complete-one-side',
    timerType: 'intervals',
    defaultWeight: 8,
    tempo: '2 out, 1 hold, 2 back',
    video: 'videos/pallof-press.mp4',
    videoUrl: 'https://www.youtube.com/watch?v=nFspBRHke4w',
    videoAspect: 'landscape',
    cues: [
      'Stand perpendicular to anchor — bell in both hands at chest',
      'Press bell straight out from chest — arms fully extended',
      'RESIST rotation — this is anti-rotation training',
      'Hold at full extension 1-2 sec, then return to chest',
      'Core braced throughout — no twisting'
    ],
    errors: [
      'Rotating toward the weight → defeats the purpose',
      'Rushing the press → hold the extension',
      'Too heavy → you should feel tension but control it'
    ]
  },
  'wood-chop': {
    name: 'Wood Chop',
    muscle: 'Core',
    muscleShort: 'Core',
    muscles: { 'Core': 0.85, 'Shoulders': 0.5, 'Quads': 0.3, 'Glutes': 0.3 },
    bilateral: false,
    handProtocol: 'complete-one-side',
    timerType: 'intervals',
    defaultWeight: 8,
    tempo: '1 up, 1 down with control',
    video: 'videos/wood-chop.mp4',
    videoUrl: 'https://www.youtube.com/watch?v=XENe6OJHbY4',
    videoAspect: 'landscape',
    cues: [
      'Hold bell by horns — start at one hip',
      'Rotate and lift diagonally across body to opposite shoulder',
      'Power from hips and core — arms just guide',
      'Control the downward chop — don\'t let gravity do the work',
      'Pivot back foot slightly to allow rotation'
    ],
    errors: [
      'All arms, no core → initiate from hips',
      'Locking knees → soft bend, allow hip rotation',
      'Rushing → control both directions'
    ]
  },
  'farmer-carry': {
    name: 'Farmer\'s Carry',
    muscle: 'Core',
    muscleShort: 'Core',
    muscles: { 'Core': 0.7, 'Forearms': 0.9, 'Back/Lats': 0.4, 'Shoulders': 0.3 },
    bilateral: true,
    timerType: 'carry',
    defaultWeight: 16,
    weightNote: 'per hand (double)',
    tempo: 'Steady walk, controlled',
    video: 'videos/farmer-carry.mp4',
    videoUrl: 'https://www.youtube.com/watch?v=lLAw6fUccKA',
    videoAspect: 'landscape',
    cues: [
      'One heavy bell in each hand at sides',
      'Stand tall — shoulders back and down',
      'Core braced — ribs down, no leaning',
      'Walk with controlled steps',
      'Grip hard — this builds forearms and mental toughness'
    ],
    errors: [
      'Leaning to one side → even out weight or use same weight',
      'Shrugging shoulders → pull them down',
      'Short shuffling steps → take normal strides'
    ]
  },
  'suitcase-carry': {
    name: 'Suitcase Carry',
    muscle: 'Core',
    muscleShort: 'Core',
    muscles: { 'Core': 0.9, 'Forearms': 0.8, 'Back/Lats': 0.4, 'Shoulders': 0.3 },
    bilateral: false,
    handProtocol: 'complete-one-side',
    timerType: 'carry',
    defaultWeight: 16,
    tempo: 'Steady walk, controlled',
    video: 'videos/suitcase-carry.mp4',
    videoUrl: 'https://www.youtube.com/watch?v=3RKKnZhhelE',
    videoAspect: 'landscape',
    cues: [
      'One bell in one hand at your side',
      'Stand TALL — resist leaning toward the weight',
      'This is anti-lateral flexion training',
      'Walk with controlled steps, body straight',
      'Switch sides at halfway'
    ],
    errors: [
      'Leaning toward the bell → the whole point is to resist',
      'Hiking the shoulder up → keep it down',
      'Rushing → slow, controlled steps'
    ]
  },

  // ═══════════════════════════════════════════
  // CONDITIONING / FULL-BODY
  // ═══════════════════════════════════════════
  'thrusters': {
    name: 'Kettlebell Thrusters',
    muscle: 'Conditioning',
    muscleShort: 'Conditioning',
    muscles: { 'Quads': 0.7, 'Glutes': 0.7, 'Shoulders': 0.8, 'Core': 0.6, 'Triceps': 0.3 },
    bilateral: true,
    timerType: 'intervals',
    defaultWeight: 12,
    tempo: '2 down, explosive up + press',
    video: 'videos/thrusters.mp4',
    videoUrl: 'https://www.youtube.com/watch?v=jeWG8rvDdkQ',
    videoAspect: 'landscape',
    cues: [
      'Bell(s) in rack position at chest',
      'Squat to depth — same form as goblet squat',
      'Drive up explosively and press overhead in one motion',
      'Use the leg drive to power the press',
      'Lower bell to rack as you descend into next squat'
    ],
    errors: [
      'Squatting and pressing as two separate moves → one fluid motion',
      'Not using leg drive → press follows the momentum from legs',
      'Leaning back at top → stay stacked, core braced'
    ]
  },
  'tgu': {
    name: 'Turkish Get-Up',
    muscle: 'Conditioning',
    muscleShort: 'Conditioning',
    muscles: { 'Core': 0.9, 'Shoulders': 0.8, 'Glutes': 0.6, 'Quads': 0.5, 'Back/Lats': 0.4 },
    bilateral: false,
    handProtocol: 'complete-one-side',
    timerType: 'intervals',
    defaultWeight: 12,
    tempo: 'Slow — ~30s per rep',
    video: 'videos/tgu.mp4',
    videoUrl: 'https://www.youtube.com/watch?v=sgd8n917Zv0',
    videoAspect: 'landscape',
    cues: [
      'Start lying down, bell pressed up with one arm locked',
      'Roll to elbow, then to hand — eyes on bell the WHOLE time',
      'Bridge hips up, sweep leg under to kneeling',
      'Stand up while keeping bell locked overhead',
      'Reverse every step to get back down — same path'
    ],
    errors: [
      'Losing eye contact with bell → watch it constantly',
      'Bending the pressing arm → keep it locked, vertical',
      'Rushing → this is slow and deliberate, not a race',
      'Skipping steps → each position matters'
    ]
  },
  'windmill': {
    name: 'Kettlebell Windmill',
    muscle: 'Conditioning',
    muscleShort: 'Conditioning',
    muscles: { 'Core': 0.8, 'Shoulders': 0.7, 'Hamstrings': 0.5, 'Glutes': 0.4 },
    bilateral: false,
    handProtocol: 'complete-one-side',
    timerType: 'intervals',
    defaultWeight: 8,
    tempo: '3 down, 1 pause, 2 up',
    video: 'videos/windmill.mp4',
    videoUrl: 'https://www.youtube.com/watch?v=ITSmgn_BQgY',
    videoAspect: 'landscape',
    cues: [
      'Press bell overhead, lock arm — feet angled 45° away',
      'Push hip out toward the bell side',
      'Hinge and slide free hand down front leg',
      'Eyes on the bell the ENTIRE time',
      'Stand back up by driving hips forward'
    ],
    errors: [
      'Bending the overhead arm → keep locked',
      'Looking down → eyes UP on the bell',
      'Rounding back → hinge from hip, keep spine neutral',
      'Going too heavy → start light, this is a skill exercise'
    ]
  },

  // ═══════════════════════════════════════════
  // MOBILITY / WARM-UP
  // ═══════════════════════════════════════════
  'halo': {
    name: 'Halo',
    muscle: 'Warm-Up',
    muscleShort: 'Warm-Up',
    muscles: { 'Shoulders': 0.5, 'Core': 0.3 },
    bilateral: true,
    timerType: 'continuous',
    defaultWeight: 8,
    tempo: '3-4 sec per rotation',
    video: 'videos/halo.mp4',
    videoUrl: 'https://www.tiktok.com/@thebioneer/video/7340406047414308128',
    videoAspect: 'portrait',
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
  },
  'goblet-hold': {
    name: 'Goblet Squat Hold',
    muscle: 'Mobility',
    muscleShort: 'Mobility',
    muscles: { 'Quads': 0.4, 'Glutes': 0.3, 'Core': 0.5 },
    bilateral: true,
    timerType: 'continuous',
    defaultWeight: 8,
    tempo: 'Hold 30-60 sec',
    video: 'videos/goblet-hold.mp4',
    videoUrl: 'https://www.youtube.com/watch?v=ShvTpCsgTiw',
    videoAspect: 'landscape',
    cues: [
      'Squat to full depth with bell at chest',
      'Use elbows to push knees out',
      'Sit in the bottom — breathe and relax into it',
      'Keep chest up, back neutral',
      'Use the bell as a counterbalance'
    ],
    errors: [
      'Rounding back → keep chest proud',
      'Heels rising → shift weight back',
      'Holding breath → breathe deeply, relax into the stretch'
    ]
  },
  'thoracic-rotation': {
    name: 'Thoracic Rotation',
    muscle: 'Mobility',
    muscleShort: 'Mobility',
    muscles: { 'Core': 0.4, 'Shoulders': 0.3, 'Back/Lats': 0.3 },
    bilateral: true,
    timerType: 'continuous',
    defaultWeight: 4,
    tempo: '3 sec per rotation',
    video: 'videos/thoracic-rotation.mp4',
    videoUrl: 'https://www.youtube.com/watch?v=QWwiOHexU8I',
    videoAspect: 'landscape',
    cues: [
      'Half-kneeling or seated position',
      'Hold light bell at chest',
      'Rotate upper body to one side — hips stay square',
      'Feel the stretch through mid-back',
      'Alternate sides slowly'
    ],
    errors: [
      'Rotating hips → only upper back rotates',
      'Going too fast → slow and controlled',
      'Using too much weight → this is mobility, not strength'
    ]
  }
};

// Warm-up template
const WARMUP = {
  duration: 300,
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
    name: 'Session A — Strength Push',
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
    name: 'Session B — Strength Pull',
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
    name: 'Session C — Power Mix',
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
  },
  D: {
    name: 'Session D — Conditioning',
    exercises: [
      { id: 'snatch', weight: 12 },
      { id: 'thrusters', weight: 12 },
      { id: 'tgu', weight: 12 },
      { id: 'clean', weight: 12 },
      { id: 'jump-squat', weight: 0 },
      { id: 'suitcase-carry', weight: 16 },
      { id: 'farmer-carry', weight: 16 },
      { id: 'windmill', weight: 8 },
      { id: 'dead-bugs', weight: 8 }
    ]
  },
  E: {
    name: 'Session E — Core & Stability',
    exercises: [
      { id: 'pallof-press', weight: 8 },
      { id: 'wood-chop', weight: 8 },
      { id: 'renegade-row', weight: 12 },
      { id: 'tgu', weight: 12 },
      { id: 'sumo-deadlift', weight: 16 },
      { id: 'suitcase-carry', weight: 16 },
      { id: 'overhead-tricep-extension', weight: 8 },
      { id: 'goblet-hold', weight: 8 },
      { id: 'thoracic-rotation', weight: 4 }
    ]
  }
};

// Timer configurations
const TIMER_CONFIGS = {
  continuous: {
    totalDuration: 180,
    label: '3 min continuous'
  },
  intervals: {
    workDuration: 45,
    restDuration: 20,
    rounds: 3,
    label: '3 × 45s work / 20s rest'
  },
  carry: {
    totalDuration: 60,
    label: '60s carry'
  },
  core: {
    totalDuration: 60,
    label: '1 min'
  },
  transition: {
    restDuration: 90,
    prepDuration: 10
  }
};

// Available bell weights
const BELLS = [0, 4, 8, 12, 16];

// Progression benchmarks (Week 1 baseline targets — conservative)
const BASELINE_TARGETS = {
  // Existing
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
  'dead-bugs': { weight: 8, reps: 20 },
  // New exercises
  'snatch': { weight: 12, reps: 60 },
  'clean': { weight: 12, reps: 60 },
  'thrusters': { weight: 12, reps: 24 },
  'tgu': { weight: 12, reps: 6 },
  'windmill': { weight: 8, reps: 16 },
  'suitcase-carry': { weight: 16, reps: 1 },
  'farmer-carry': { weight: 16, reps: 1 },
  'pallof-press': { weight: 8, reps: 24 },
  'wood-chop': { weight: 8, reps: 24 },
  'renegade-row': { weight: 12, reps: 20 },
  'chest-supported-row': { weight: 12, reps: 24 },
  'high-row': { weight: 12, reps: 24 },
  'sumo-deadlift': { weight: 16, reps: 24 },
  'jump-squat': { weight: 0, reps: 20 },
  'overhead-tricep-extension': { weight: 8, reps: 24 },
  'goblet-hold': { weight: 8, reps: 1 },
  'thoracic-rotation': { weight: 4, reps: 20 }
};

export { EXERCISES, SESSIONS, WARMUP, TIMER_CONFIGS, BELLS, BASELINE_TARGETS, MUSCLE_GROUPS, WEEKLY_BASELINE };
