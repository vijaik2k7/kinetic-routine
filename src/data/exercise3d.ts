import type { Sex } from '../player';

export const DATA_CDN_URL =
  'https://cdn.jsdelivr.net/gh/cihataykas/talktofit-3d-exercises@v2.0.2/data';

const SEX_STORAGE_KEY = 'kinetic_body_sex';

export interface Exercise3DMuscle {
  name: string;
  share: number;
}

export interface Exercise3DMistake {
  id: string;
  label: string;
  region: string;
}

export interface Exercise3DSpec {
  clipId: string;
  muscles: Exercise3DMuscle[];
  mistakes: Exercise3DMistake[];
}

export const EXERCISE_3D_MAP: Record<string, Exercise3DSpec> = {
  goblet_squat: {
    clipId: 'dumbbell-goblet-squat',
    muscles: [
      { name: 'Quads', share: 1.0 },
      { name: 'Glutes', share: 0.85 },
      { name: 'Adductors', share: 0.5 },
      { name: 'Core', share: 0.35 }
    ],
    mistakes: [
      { id: 'knees', label: 'Knees cave in', region: 'knees' },
      { id: 'heels', label: 'Heels come off the floor', region: 'feet' },
      { id: 'back', label: 'Back rounds', region: 'back' }
    ]
  },
  barbell_squat: {
    clipId: 'barbell-squat',
    muscles: [
      { name: 'Quads', share: 1.0 },
      { name: 'Glutes', share: 0.9 },
      { name: 'Adductors', share: 0.5 },
      { name: 'Lower Back', share: 0.4 },
      { name: 'Hamstrings', share: 0.35 }
    ],
    mistakes: [
      { id: 'knees', label: 'Knees cave in', region: 'knees' },
      { id: 'lean', label: 'Chest falls forward', region: 'torso' },
      { id: 'half', label: 'Squat is too shallow', region: 'hips' }
    ]
  },
  paused_squat: {
    clipId: 'barbell-squat',
    muscles: [
      { name: 'Quads', share: 1.0 },
      { name: 'Glutes', share: 0.9 },
      { name: 'Adductors', share: 0.5 },
      { name: 'Lower Back', share: 0.4 },
      { name: 'Hamstrings', share: 0.35 }
    ],
    mistakes: [
      { id: 'knees', label: 'Knees cave in', region: 'knees' },
      { id: 'lean', label: 'Chest falls forward', region: 'torso' },
      { id: 'half', label: 'Squat is too shallow', region: 'hips' }
    ]
  },
  db_bench: {
    clipId: 'dumbbell-bench-press',
    muscles: [
      { name: 'Chest', share: 1.0 },
      { name: 'Front Delts', share: 0.6 },
      { name: 'Triceps', share: 0.6 }
    ],
    mistakes: [
      { id: 'flare', label: 'Elbows flare out', region: 'elbows' },
      { id: 'half', label: 'Only half of the way down', region: 'chest' },
      { id: 'hips', label: 'Hips come off the bench', region: 'hips' }
    ]
  },
  barbell_bench: {
    clipId: 'barbell-bench-press',
    muscles: [
      { name: 'Chest', share: 1.0 },
      { name: 'Front Delts', share: 0.6 },
      { name: 'Triceps', share: 0.6 }
    ],
    mistakes: [
      { id: 'flare', label: 'Elbows flare out', region: 'elbows' },
      { id: 'half', label: 'Only half of the way down', region: 'chest' },
      { id: 'hips', label: 'Hips come off the bench', region: 'hips' }
    ]
  },
  incline_bench: {
    clipId: 'barbell-incline-bench-press',
    muscles: [
      { name: 'Chest', share: 0.9 },
      { name: 'Front Delts', share: 0.8 },
      { name: 'Triceps', share: 0.6 }
    ],
    mistakes: [
      { id: 'flare', label: 'Elbows flare out', region: 'elbows' },
      { id: 'half', label: 'Only half of the way down', region: 'chest' }
    ]
  },
  cable_row: {
    clipId: 'machine-seated-cable-row',
    muscles: [
      { name: 'Upper Back', share: 1.0 },
      { name: 'Lats', share: 0.9 },
      { name: 'Rear Delts', share: 0.6 },
      { name: 'Biceps', share: 0.6 },
      { name: 'Traps', share: 0.5 },
      { name: 'Lower Back', share: 0.4 }
    ],
    mistakes: [
      { id: 'swing', label: 'Leaning far back', region: 'back' },
      { id: 'slouch', label: 'Upper back slouches', region: 'back' },
      { id: 'shrug', label: 'Shoulders creep up to the ears', region: 'shoulders' }
    ]
  },
  incline_db_row: {
    clipId: 'chest-supported-dumbbell-row',
    muscles: [
      { name: 'Upper Back', share: 1.0 },
      { name: 'Lats', share: 0.9 },
      { name: 'Rear Delts', share: 0.6 },
      { name: 'Biceps', share: 0.6 },
      { name: 'Traps', share: 0.5 },
      { name: 'Lower Back', share: 0.4 }
    ],
    mistakes: [
      { id: 'half', label: 'Elbows stop too early', region: 'elbows' },
      { id: 'neck', label: 'Head is thrown back', region: 'neck' },
      { id: 'shrug', label: 'Shoulders creep up to the ears', region: 'shoulders' }
    ]
  },
  barbell_row: {
    clipId: 'pendlay-row',
    muscles: [
      { name: 'Upper Back', share: 1.0 },
      { name: 'Lats', share: 0.9 },
      { name: 'Rear Delts', share: 0.6 },
      { name: 'Biceps', share: 0.6 },
      { name: 'Traps', share: 0.5 },
      { name: 'Lower Back', share: 0.4 }
    ],
    mistakes: [
      { id: 'back', label: 'Back rounds', region: 'back' },
      { id: 'swing', label: 'Body jerks up', region: 'back' },
      { id: 'half', label: 'Elbows stop too early', region: 'elbows' }
    ]
  },
  db_rdl: {
    clipId: 'dumbbell-stiff-leg-deadlift',
    muscles: [
      { name: 'Hamstrings', share: 1.0 },
      { name: 'Glutes', share: 0.9 },
      { name: 'Lower Back', share: 0.65 },
      { name: 'Adductors', share: 0.4 },
      { name: 'Forearms', share: 0.35 },
      { name: 'Upper Back', share: 0.3 }
    ],
    mistakes: [
      { id: 'back', label: 'Back rounds', region: 'back' },
      { id: 'squat', label: 'Squatting instead of hinging', region: 'knees' },
      { id: 'over', label: 'Leaning back at the top', region: 'back' }
    ]
  },
  barbell_rdl: {
    clipId: 'barbell-romanian-deadlift',
    muscles: [
      { name: 'Hamstrings', share: 1.0 },
      { name: 'Glutes', share: 0.9 },
      { name: 'Lower Back', share: 0.65 },
      { name: 'Adductors', share: 0.4 },
      { name: 'Forearms', share: 0.35 },
      { name: 'Upper Back', share: 0.3 }
    ],
    mistakes: [
      { id: 'back', label: 'Back rounds', region: 'back' },
      { id: 'squat', label: 'Squatting instead of hinging', region: 'knees' },
      { id: 'over', label: 'Leaning back at the top', region: 'back' }
    ]
  },
  deficit_rdl: {
    clipId: 'deficit-barbell-romanian-deadlift',
    muscles: [
      { name: 'Hamstrings', share: 1.0 },
      { name: 'Glutes', share: 0.9 },
      { name: 'Lower Back', share: 0.65 },
      { name: 'Adductors', share: 0.4 },
      { name: 'Forearms', share: 0.35 },
      { name: 'Upper Back', share: 0.3 }
    ],
    mistakes: [
      { id: 'back', label: 'Back rounds', region: 'back' },
      { id: 'squat', label: 'Squatting instead of hinging', region: 'knees' },
      { id: 'over', label: 'Leaning back at the top', region: 'back' }
    ]
  },
  hanging_knee_raise: {
    clipId: 'hanging-knee-raises',
    muscles: [
      { name: 'Core', share: 1.0 },
      { name: 'Hip Flexors', share: 0.8 },
      { name: 'Forearms', share: 0.3 }
    ],
    mistakes: [
      { id: 'half', label: 'Legs lift only a little', region: 'hips' },
      { id: 'swing', label: 'Body swings', region: 'torso' }
    ]
  },
  hanging_leg_raise: {
    clipId: 'hanging-leg-raise',
    muscles: [
      { name: 'Core', share: 1.0 },
      { name: 'Hip Flexors', share: 0.9 },
      { name: 'Forearms', share: 0.3 }
    ],
    mistakes: [
      { id: 'half', label: 'Legs lift only a little', region: 'hips' },
      { id: 'swing', label: 'Body swings', region: 'torso' }
    ]
  },
  weighted_leg_raise: {
    clipId: 'hanging-leg-raise',
    muscles: [
      { name: 'Core', share: 1.0 },
      { name: 'Hip Flexors', share: 0.9 },
      { name: 'Forearms', share: 0.3 }
    ],
    mistakes: [
      { id: 'half', label: 'Legs lift only a little', region: 'hips' },
      { id: 'swing', label: 'Body swings', region: 'torso' }
    ]
  },
  db_deadlift: {
    clipId: 'trap-bar-deadlift',
    muscles: [
      { name: 'Quads', share: 1.0 },
      { name: 'Glutes', share: 0.95 },
      { name: 'Hamstrings', share: 0.6 },
      { name: 'Traps', share: 0.5 },
      { name: 'Lower Back', share: 0.5 },
      { name: 'Forearms', share: 0.4 }
    ],
    mistakes: [
      { id: 'back', label: 'Back rounds', region: 'back' },
      { id: 'squat', label: 'Hips start too low', region: 'hips' },
      { id: 'over', label: 'Leaning back at the top', region: 'back' }
    ]
  },
  barbell_deadlift: {
    clipId: 'barbell-deadlift',
    muscles: [
      { name: 'Glutes', share: 1.0 },
      { name: 'Hamstrings', share: 0.9 },
      { name: 'Lower Back', share: 0.75 },
      { name: 'Quads', share: 0.6 },
      { name: 'Upper Back', share: 0.45 },
      { name: 'Traps', share: 0.4 },
      { name: 'Forearms', share: 0.4 }
    ],
    mistakes: [
      { id: 'back', label: 'Back rounds', region: 'back' },
      { id: 'squat', label: 'Hips start too low', region: 'hips' },
      { id: 'over', label: 'Leaning back at the top', region: 'back' }
    ]
  },
  heavy_deadlift: {
    clipId: 'barbell-deadlift',
    muscles: [
      { name: 'Glutes', share: 1.0 },
      { name: 'Hamstrings', share: 0.9 },
      { name: 'Lower Back', share: 0.75 },
      { name: 'Quads', share: 0.6 },
      { name: 'Upper Back', share: 0.45 },
      { name: 'Traps', share: 0.4 },
      { name: 'Forearms', share: 0.4 }
    ],
    mistakes: [
      { id: 'back', label: 'Back rounds', region: 'back' },
      { id: 'squat', label: 'Hips start too low', region: 'hips' },
      { id: 'over', label: 'Leaning back at the top', region: 'back' }
    ]
  },
  db_ohp: {
    clipId: 'dumbbell-seated-overhead-press',
    muscles: [
      { name: 'Front Delts', share: 1.0 },
      { name: 'Side Delts', share: 0.7 },
      { name: 'Triceps', share: 0.7 },
      { name: 'Traps', share: 0.3 }
    ],
    mistakes: [
      { id: 'arch', label: 'Lower back arches', region: 'back' },
      { id: 'half', label: 'Arms stop short', region: 'elbows' },
      { id: 'front', label: 'Weight drifts forward', region: 'arms' }
    ]
  },
  barbell_ohp: {
    clipId: 'barbell-overhead-press',
    muscles: [
      { name: 'Front Delts', share: 1.0 },
      { name: 'Side Delts', share: 0.7 },
      { name: 'Triceps', share: 0.7 },
      { name: 'Traps', share: 0.3 }
    ],
    mistakes: [
      { id: 'arch', label: 'Lower back arches', region: 'back' },
      { id: 'half', label: 'Arms stop short', region: 'elbows' },
      { id: 'front', label: 'Weight drifts forward', region: 'arms' }
    ]
  },
  heavy_ohp: {
    clipId: 'barbell-overhead-press',
    muscles: [
      { name: 'Front Delts', share: 1.0 },
      { name: 'Side Delts', share: 0.7 },
      { name: 'Triceps', share: 0.7 },
      { name: 'Traps', share: 0.3 }
    ],
    mistakes: [
      { id: 'arch', label: 'Lower back arches', region: 'back' },
      { id: 'half', label: 'Arms stop short', region: 'elbows' },
      { id: 'front', label: 'Weight drifts forward', region: 'arms' }
    ]
  },
  lat_pulldown: {
    clipId: 'wide-grip-lat-pulldown',
    muscles: [
      { name: 'Lats', share: 1.0 },
      { name: 'Upper Back', share: 0.9 },
      { name: 'Rear Delts', share: 0.5 },
      { name: 'Biceps', share: 0.5 },
      { name: 'Traps', share: 0.3 }
    ],
    mistakes: [
      { id: 'swing', label: 'Leaning far back', region: 'back' },
      { id: 'half', label: 'Bar stops too high', region: 'elbows' },
      { id: 'shrug', label: 'Shoulders creep up to the ears', region: 'shoulders' }
    ]
  },
  pullup: {
    clipId: 'pull-ups',
    muscles: [
      { name: 'Lats', share: 1.0 },
      { name: 'Upper Back', share: 0.8 },
      { name: 'Biceps', share: 0.7 },
      { name: 'Rear Delts', share: 0.4 },
      { name: 'Forearms', share: 0.5 },
      { name: 'Traps', share: 0.3 }
    ],
    mistakes: [
      { id: 'half', label: 'Chin stays below the bar', region: 'elbows' },
      { id: 'kick', label: 'Legs kick to help', region: 'hips' },
      { id: 'neck', label: 'Chin reaches for the bar', region: 'neck' }
    ]
  },
  weighted_pullup: {
    clipId: 'weighted-pull-ups',
    muscles: [
      { name: 'Lats', share: 1.0 },
      { name: 'Upper Back', share: 0.8 },
      { name: 'Biceps', share: 0.7 },
      { name: 'Rear Delts', share: 0.4 },
      { name: 'Forearms', share: 0.5 },
      { name: 'Traps', share: 0.3 }
    ],
    mistakes: [
      { id: 'half', label: 'Chin stays below the bar', region: 'elbows' },
      { id: 'neck', label: 'Chin reaches for the bar', region: 'neck' },
      { id: 'tempo', label: 'Rushing the reps', region: 'torso' }
    ]
  },
  db_lunge: {
    clipId: 'dumbbell-walking-lunges',
    muscles: [
      { name: 'Quads', share: 1.0 },
      { name: 'Glutes', share: 0.9 },
      { name: 'Hamstrings', share: 0.45 },
      { name: 'Adductors', share: 0.4 },
      { name: 'Calves', share: 0.3 },
      { name: 'Forearms', share: 0.3 }
    ],
    mistakes: [
      { id: 'knees', label: 'Knees cave in', region: 'knees' },
      { id: 'lean', label: 'Torso tips over the front leg', region: 'torso' },
      { id: 'slouch', label: 'Upper back slouches', region: 'back' }
    ]
  },
  split_squat: {
    clipId: 'dumbbell-bulgarian-split-squat',
    muscles: [
      { name: 'Quads', share: 1.0 },
      { name: 'Glutes', share: 0.9 },
      { name: 'Hamstrings', share: 0.45 },
      { name: 'Adductors', share: 0.4 },
      { name: 'Calves', share: 0.3 },
      { name: 'Forearms', share: 0.3 }
    ],
    mistakes: [
      { id: 'knees', label: 'Knees cave in', region: 'knees' },
      { id: 'lean', label: 'Torso tips over the front leg', region: 'torso' },
      { id: 'half', label: 'Back knee stays too high', region: 'knees' }
    ]
  },
  heavy_split_squat: {
    clipId: 'barbell-bulgarian-split-squat',
    muscles: [
      { name: 'Quads', share: 1.0 },
      { name: 'Glutes', share: 0.9 },
      { name: 'Hamstrings', share: 0.45 },
      { name: 'Adductors', share: 0.4 },
      { name: 'Calves', share: 0.3 }
    ],
    mistakes: [
      { id: 'knees', label: 'Knees cave in', region: 'knees' },
      { id: 'lean', label: 'Torso tips over the front leg', region: 'torso' },
      { id: 'half', label: 'Back knee stays too high', region: 'knees' }
    ]
  },
  plank: {
    clipId: 'front-plank-on-elbows',
    muscles: [
      { name: 'Core', share: 1.0 },
      { name: 'Front Delts', share: 0.4 },
      { name: 'Glutes', share: 0.3 },
      { name: 'Quads', share: 0.3 }
    ],
    mistakes: [
      { id: 'sag', label: 'Hips sag', region: 'hips' },
      { id: 'pike', label: 'Hips are too high', region: 'hips' },
      { id: 'neck', label: 'Head drops forward', region: 'neck' }
    ]
  },
  ab_roller: {
    clipId: 'suspension-kneeling-rollout',
    muscles: [
      { name: 'Core', share: 1.0 },
      { name: 'Lats', share: 0.6 },
      { name: 'Triceps', share: 0.4 },
      { name: 'Front Delts', share: 0.4 }
    ],
    mistakes: [
      { id: 'sag', label: 'Hips sag', region: 'hips' },
      { id: 'half', label: 'Only half of the way', region: 'shoulders' },
      { id: 'neck', label: 'Head drops forward', region: 'neck' }
    ]
  },
  weighted_plank: {
    clipId: 'front-plank-on-elbows',
    muscles: [
      { name: 'Core', share: 1.0 },
      { name: 'Front Delts', share: 0.4 },
      { name: 'Glutes', share: 0.3 },
      { name: 'Quads', share: 0.3 }
    ],
    mistakes: [
      { id: 'sag', label: 'Hips sag', region: 'hips' },
      { id: 'pike', label: 'Hips are too high', region: 'hips' },
      { id: 'neck', label: 'Head drops forward', region: 'neck' }
    ]
  },
  pushups: {
    clipId: 'push-up',
    muscles: [
      { name: 'Chest', share: 1.0 },
      { name: 'Triceps', share: 0.8 },
      { name: 'Front Delts', share: 0.7 },
      { name: 'Core', share: 0.4 }
    ],
    mistakes: [
      { id: 'sag', label: 'Hips sag', region: 'hips' },
      { id: 'pike', label: 'Hips are too high', region: 'hips' },
      { id: 'half', label: 'Only half of the way down', region: 'elbows' }
    ]
  },
  dips: {
    clipId: 'parallel-bar-dips',
    muscles: [
      { name: 'Chest', share: 1.0 },
      { name: 'Triceps', share: 0.9 },
      { name: 'Front Delts', share: 0.6 }
    ],
    mistakes: [
      { id: 'half', label: 'Only half of the way down', region: 'elbows' },
      { id: 'shrug', label: 'Shoulders creep up to the ears', region: 'shoulders' },
      { id: 'flare', label: 'Elbows flare out', region: 'elbows' }
    ]
  },
  leg_press: {
    clipId: 'machine-leg-press',
    muscles: [
      { name: 'Quads', share: 1.0 },
      { name: 'Glutes', share: 0.8 },
      { name: 'Adductors', share: 0.4 },
      { name: 'Hamstrings', share: 0.35 }
    ],
    mistakes: [
      { id: 'knees', label: 'Knees cave in', region: 'knees' },
      { id: 'half', label: 'Only half of the way down', region: 'knees' }
    ]
  },
  face_pull: {
    clipId: 'cable-rope-face-pulls',
    muscles: [
      { name: 'Rear Delts', share: 1.0 },
      { name: 'Upper Back', share: 0.8 },
      { name: 'Traps', share: 0.7 },
      { name: 'Biceps', share: 0.3 }
    ],
    mistakes: [
      { id: 'low', label: 'Elbows drop', region: 'elbows' },
      { id: 'swing', label: 'Leaning back to pull', region: 'back' },
      { id: 'shrug', label: 'Shoulders creep up to the ears', region: 'shoulders' }
    ]
  },
  kb_swing: {
    clipId: 'kettlebell-swing',
    muscles: [
      { name: 'Glutes', share: 1.0 },
      { name: 'Hamstrings', share: 0.95 },
      { name: 'Lower Back', share: 0.6 },
      { name: 'Core', share: 0.5 },
      { name: 'Front Delts', share: 0.4 },
      { name: 'Forearms', share: 0.4 }
    ],
    mistakes: [
      { id: 'back', label: 'Back rounds', region: 'back' },
      { id: 'squat', label: 'Squatting instead of hinging', region: 'knees' },
      { id: 'neck', label: 'Head is thrown back', region: 'neck' }
    ]
  },
  barbell_curl: {
    clipId: 'barbell-curl',
    muscles: [
      { name: 'Biceps', share: 1.0 },
      { name: 'Forearms', share: 0.5 }
    ],
    mistakes: [
      { id: 'swing', label: 'Body swings to help', region: 'back' },
      { id: 'drift', label: 'Elbows drift forward', region: 'elbows' },
      { id: 'wrists', label: 'Wrists bend back', region: 'wrists' }
    ]
  }
};

export function getExercise3DSpec(variationId: string): Exercise3DSpec | undefined {
  return EXERCISE_3D_MAP[variationId];
}

export function loadPreferredSex(): Sex {
  try {
    const saved = localStorage.getItem(SEX_STORAGE_KEY);
    return saved === 'female' ? 'female' : 'male';
  } catch {
    return 'male';
  }
}

export function savePreferredSex(sex: Sex): void {
  try {
    localStorage.setItem(SEX_STORAGE_KEY, sex);
  } catch {
    // ignore storage errors
  }
}
