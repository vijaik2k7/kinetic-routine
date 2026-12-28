export type PhaseId = 1 | 2 | 3;
export type DayId = 'A' | 'B' | 'ALT';

export interface ExerciseStep {
  title: string;
  detail: string;
}

export interface ExerciseVariation {
  id: string;
  name: string;
  imageFolder: string; // maps to public/exercises/<imageFolder>/0.jpg & 1.jpg
  sets: number;
  reps: string;
  rpe: string;
  rest: number;
  isBodyweight?: boolean;
  isTimed?: boolean;
  lowerBody?: boolean;
  muscles: string[];
  cues: string[];
  steps: ExerciseStep[];
}

export interface ExerciseSlot {
  id: string;
  pattern: string;
  phases: Record<PhaseId, ExerciseVariation>;
}

export interface SetLog {
  setNumber: number;
  weight: number; // lbs (0 for bodyweight, or added weight)
  reps: string;
  rpe: number;
  completed: boolean;
  completedAt?: string;
}

export interface ExerciseSessionLog {
  slotId: string;
  variationId: string;
  name: string;
  sets: SetLog[];
}

export interface WorkoutSession {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: string; // ISO
  day: DayId;
  phase: PhaseId;
  exercises: ExerciseSessionLog[];
  notes?: string;
}

export interface KineticAppState {
  version: number;
  currentPhase: PhaseId;
  preferredRestSeconds: number;
  customSwaps: Record<string, string>; // key: `${day}_${phase}_${slotId}` -> variationId
  altSlotIds: string[]; // variationIds chosen for 'ALT' day
  sessions: WorkoutSession[];
  updatedAt: string;
}

export const PHASES = [
  { id: 1 as PhaseId, name: 'Foundation', weeks: 'Wk 1-4', rpeTarget: '6-7', desc: 'Master mechanics with DB & bodyweight variations' },
  { id: 2 as PhaseId, name: 'Overload', weeks: 'Wk 5-8', rpeTarget: '7-8', desc: 'Primary barbell compounds & progressive load' },
  { id: 3 as PhaseId, name: 'Strength', weeks: 'Wk 9-12', rpeTarget: '8-9', desc: 'High-intensity heavy compounds & paused/weighted sets' }
];

export const DAY_A_EXERCISES: ExerciseSlot[] = [
  {
    id: 'squat',
    pattern: 'Knee Dominant',
    phases: {
      1: {
        id: 'goblet_squat',
        name: 'Goblet Squat',
        imageFolder: 'goblet_squat',
        sets: 3,
        reps: '8-10',
        rpe: '6-7',
        rest: 60,
        lowerBody: true,
        muscles: ['Quads', 'Glutes', 'Core'],
        cues: [
          'Hold dumbbell vertically tight against sternum',
          'Break at hips and knees simultaneously',
          'Track knees outward in line with toes',
          'Keep torso upright and drive through full foot'
        ],
        steps: [
          { title: 'Goblet Rack Setup', detail: 'Cup the top end of a dumbbell vertically against your chest with elbows tucked inward.' },
          { title: 'Controlled Descent', detail: 'Inhale, brace your core, and sit down between your hips while pushing knees out over your toes.' },
          { title: 'Bottom Depth', detail: 'Descend until hip crease reaches or drops slightly below knee level while keeping spine neutral.' },
          { title: 'Full Foot Drive', detail: 'Exhale and press evenly through midfoot and heels to stand tall and lock hips.' }
        ]
      },
      2: {
        id: 'barbell_squat',
        name: 'Barbell Back Squat',
        imageFolder: 'barbell_squat',
        sets: 3,
        reps: '6-8',
        rpe: '7-8',
        rest: 90,
        lowerBody: true,
        muscles: ['Quads', 'Glutes', 'Adductors'],
        cues: [
          'Pull bar tightly into upper traps to create a rigid shelf',
          'Inhale and brace 360° around your core before descending',
          'Drive knees out over toes throughout the ascent',
          'Push floor away through midfoot'
        ],
        steps: [
          { title: 'Setup & Bar Shelf', detail: 'Position barbell across upper traps, grip firmly, unrack, and set feet shoulder-width apart (toes 15–30° out).' },
          { title: 'Brace & Hinge', detail: 'Take a deep belly breath, lock your ribs down, and break at hips and knees together.' },
          { title: 'Parallel Depth', detail: 'Lower under control until thighs are at least parallel to the floor with flat back.' },
          { title: 'Drive & Lockout', detail: 'Drive hips and chest up at the same rate, exhaling past the sticking point.' }
        ]
      },
      3: {
        id: 'paused_squat',
        name: 'Paused Barbell Back Squat',
        imageFolder: 'paused_squat',
        sets: 4,
        reps: '4-6',
        rpe: '8-9',
        rest: 120,
        lowerBody: true,
        muscles: ['Quads', 'Glutes', 'Core'],
        cues: [
          'Hold a strict 2-second motionless pause in the hole',
          'Maintain full core and quad tension during the pause',
          'Do not bounce—drive explosively out of the bottom',
          'Keep chest proud and elbows locked under the bar'
        ],
        steps: [
          { title: 'Heavy Unrack & Brace', detail: 'Set upper back tight under the bar, step back with 2–3 deliberate steps, and build maximal intra-abdominal pressure.' },
          { title: 'Controlled Descent', detail: 'Lower smoothly into the bottom squat position without dive-bombing.' },
          { title: '2-Second Isometric Pause', detail: 'Hold completely still at parallel depth for a 2-count while keeping glutes and core braced.' },
          { title: 'Explosive Concentric', detail: 'Drive maximally through midfoot to return to standing lockout.' }
        ]
      }
    }
  },
  {
    id: 'bench',
    pattern: 'Horizontal Push',
    phases: {
      1: {
        id: 'db_bench',
        name: 'Flat Dumbbell Bench Press',
        imageFolder: 'db_bench',
        sets: 3,
        reps: '8-10',
        rpe: '6-7',
        rest: 60,
        muscles: ['Chest', 'Front Delts', 'Triceps'],
        cues: [
          'Retract and depress shoulder blades into the bench pad',
          'Tuck elbows at a 45° angle from torso',
          'Lower dumbbells until handles align with chest level',
          'Press up in a slight arc without clanking weights'
        ],
        steps: [
          { title: 'Kick-Back Setup', detail: 'Sit on edge of bench with dumbbells on thighs, rock back, and plant feet firmly on the floor.' },
          { title: 'Scapular Arch', detail: 'Pinch shoulder blades together and down into the bench to protect shoulders and pre-stretch pecs.' },
          { title: 'Deep Stretch Descent', detail: 'Lower dumbbells slowly with wrists stacked over elbows at a 45° angle.' },
          { title: 'Converging Press', detail: 'Drive dumbbells up over upper chest until arms are locked out.' }
        ]
      },
      2: {
        id: 'barbell_bench',
        name: 'Barbell Bench Press',
        imageFolder: 'barbell_bench',
        sets: 3,
        reps: '6-8',
        rpe: '7-8',
        rest: 90,
        muscles: ['Chest', 'Triceps', 'Front Delts'],
        cues: [
          'Pinch shoulder blades back and down into the pad',
          'Lower bar under control to lower sternum',
          'Keep wrists straight and forearms vertical',
          'Drive feet into floor to initiate the press'
        ],
        steps: [
          { title: 'Setup & 5-Point Contact', detail: 'Lie on bench with eyes under bar. Plant feet firmly, squeeze glutes, and retract shoulder blades.' },
          { title: 'Unrack & Stack', detail: 'Take a grip slightly wider than shoulder-width and bring bar directly over shoulders.' },
          { title: 'Touch Lower Chest', detail: 'Inhale and lower bar smoothly in a slight diagonal path to touch your lower sternum.' },
          { title: 'Leg Drive & Press', detail: 'Press bar up and slightly back toward the rack while driving feet into the floor.' }
        ]
      },
      3: {
        id: 'incline_bench',
        name: 'Heavy Barbell / Incline Press',
        imageFolder: 'incline_bench',
        sets: 4,
        reps: '4-6',
        rpe: '8-9',
        rest: 120,
        muscles: ['Chest', 'Upper Pecs', 'Triceps'],
        cues: [
          'Lock upper back tightly into the bench pad',
          'Pause briefly on the chest before pressing',
          'Keep elbows stacked directly beneath wrists',
          'Drive explosively through full lockout'
        ],
        steps: [
          { title: 'Maximal Tension Setup', detail: 'Set arch and retract scapulae hard. Grip bar tightly ("bend the bar" cue) to engage lats.' },
          { title: 'Controlled Eccentric', detail: 'Lower heavy load over 2 seconds to the chest without losing upper-back tightness.' },
          { title: 'Brief Chest Pause', detail: 'Touch chest lightly with zero bounce to maximize pectoral recruitment.' },
          { title: 'Power Lockout', detail: 'Exhale and press aggressively to full elbow extension.' }
        ]
      }
    }
  },
  {
    id: 'row',
    pattern: 'Horizontal Pull',
    phases: {
      1: {
        id: 'cable_row',
        name: 'Seated Cable / Inverted Row',
        imageFolder: 'cable_row',
        sets: 3,
        reps: '8-10',
        rpe: '6-7',
        rest: 60,
        muscles: ['Lats', 'Rhomboids', 'Mid Traps'],
        cues: [
          'Sit tall with chest elevated and knees slightly bent',
          'Initiate pull by retracting shoulder blades first',
          'Drive elbows straight back past your ribs',
          'Hold peak squeeze for 1 second before returning'
        ],
        steps: [
          { title: 'Tall Posture Setup', detail: 'Plant feet on platform with soft knees, grasp handle, and sit tall with braced core.' },
          { title: 'Scapular Protraction to Retraction', detail: 'Let shoulders stretch slightly forward at start, then pull shoulder blades together.' },
          { title: 'Pull to Abdomen', detail: 'Drive elbows back close to sides until handle touches lower sternum/upper abdomen.' },
          { title: 'Controlled Eccentric', detail: 'Extend arms smoothly over 2 seconds without leaning torso excessively forward.' }
        ]
      },
      2: {
        id: 'incline_db_row',
        name: 'Chest-Supported Dumbbell Row',
        imageFolder: 'incline_db_row',
        sets: 3,
        reps: '8-10',
        rpe: '7-8',
        rest: 90,
        muscles: ['Lats', 'Rhomboids', 'Rear Delts'],
        cues: [
          'Keep sternum glued against the incline pad',
          'Pull dumbbells back toward your hip pockets',
          'Squeeze shoulder blades hard at top contraction',
          'Let lats stretch fully at the bottom of each rep'
        ],
        steps: [
          { title: 'Incline Bench Setup', detail: 'Set bench to 30–45° incline. Lie chest-down on pad with feet planted and dumbbells hanging straight down.' },
          { title: 'Depress & Row', detail: 'Pull shoulders away from ears and drive elbows back in an arc toward your hips.' },
          { title: 'Peak Contraction', detail: 'Pause briefly at the top while squeezing mid-back and lats without lifting chest off pad.' },
          { title: 'Full Stretch Lower', detail: 'Lower weights slowly until arms are fully extended.' }
        ]
      },
      3: {
        id: 'barbell_row',
        name: 'Bent-Over / Pendlay Barbell Row',
        imageFolder: 'barbell_row',
        sets: 4,
        reps: '6-8',
        rpe: '8-9',
        rest: 120,
        muscles: ['Lats', 'Upper Back', 'Erectors'],
        cues: [
          'Hinge forward until torso is near parallel to floor',
          'Brace core and keep lumbar spine completely flat',
          'Row bar explosively into lower ribcage',
          'Control the descent without torso momentum'
        ],
        steps: [
          { title: 'Hip Hinge Stance', detail: 'Stand with feet hip-width apart, hinge at hips until torso is 15–45° above horizontal, and grip bar outside knees.' },
          { title: 'Lat & Core Brace', detail: 'Take a deep breath, lock spine neutral, and pull shoulder blades back.' },
          { title: 'Explosive Pull', detail: 'Drive elbows behind torso until barbell contacts lower ribs or upper abdomen.' },
          { title: 'Controlled Reset', detail: 'Lower barbell under strict control back to starting hang or floor.' }
        ]
      }
    }
  },
  {
    id: 'rdl',
    pattern: 'Hip Hinge',
    phases: {
      1: {
        id: 'db_rdl',
        name: 'Dumbbell Romanian Deadlift',
        imageFolder: 'db_rdl',
        sets: 2,
        reps: '8-10',
        rpe: '6-7',
        rest: 60,
        lowerBody: true,
        muscles: ['Hamstrings', 'Glutes', 'Erectors'],
        cues: [
          'Unlock knees (~15° bend) and freeze that angle',
          'Push hips straight back toward the wall behind you',
          'Shave dumbbells close along thighs and shins',
          'Stop as soon as hips stop moving backward'
        ],
        steps: [
          { title: 'Tall Stance', detail: 'Stand with feet hip-width apart holding dumbbells in front of thighs, shoulders pulled back.' },
          { title: 'Horizontal Hip Hinge', detail: 'Unlock knees slightly and push hips straight back while maintaining a flat spine.' },
          { title: 'Hamstring Stretch', detail: 'Lower dumbbells to mid-shin level where you feel a strong hamstring stretch.' },
          { title: 'Glute Drive Lockout', detail: 'Drive hips forward to stand tall, squeezing glutes at lockout without leaning back.' }
        ]
      },
      2: {
        id: 'barbell_rdl',
        name: 'Barbell Romanian Deadlift',
        imageFolder: 'barbell_rdl',
        sets: 3,
        reps: '8-10',
        rpe: '7-8',
        rest: 90,
        lowerBody: true,
        muscles: ['Hamstrings', 'Glutes', 'Lower Back'],
        cues: [
          'Engage lats to keep barbell grazing your legs',
          'Push hips horizontally backward with soft knees',
          'Keep neck neutral in line with spine',
          'Snap hips forward once bar reaches mid-shin'
        ],
        steps: [
          { title: 'Top Unrack', detail: 'Unrack barbell at hip height or deadlift it to standing with double-overhand grip.' },
          { title: 'Lat Engagement & Hinge', detail: 'Depress lats so the bar stays glued to your thighs and push hips straight back.' },
          { title: 'Loaded Stretch', detail: 'Descend until hamstrings reach full tension just below the knees while spine stays flat.' },
          { title: 'Hip Extension', detail: 'Drive through heels and thrust hips forward into the bar.' }
        ]
      },
      3: {
        id: 'deficit_rdl',
        name: 'Heavy / Deficit Barbell RDL',
        imageFolder: 'deficit_rdl',
        sets: 3,
        reps: '6-8',
        rpe: '8-9',
        rest: 120,
        lowerBody: true,
        muscles: ['Hamstrings', 'Glutes', 'Posterior Chain'],
        cues: [
          'Brace core maximally before initiating the hinge',
          'Control the 3-second eccentric into deep hamstring stretch',
          'Maintain strict flat lumbar spine at bottom range',
          'Drive hips forcefully through to lockout'
        ],
        steps: [
          { title: 'Platform or Heavy Setup', detail: 'Stand on a 1–2 inch plate/platform (or flat floor with heavy load), gripping bar with straps if needed.' },
          { title: 'Slow Eccentric Hinge', detail: 'Push hips back over a controlled 3-second count while keeping bar against shins.' },
          { title: 'Deep Range Pause', detail: 'Pause for 1 half-second in the deepest spine-neutral hamstring stretch.' },
          { title: 'Powerful Lockout', detail: 'Drive hips forward aggressively to full standing extension.' }
        ]
      }
    }
  },
  {
    id: 'legraise',
    pattern: 'Anterior Core',
    phases: {
      1: {
        id: 'hanging_knee_raise',
        name: 'Hanging Knee Raise',
        imageFolder: 'hanging_knee_raise',
        sets: 2,
        reps: '10-12',
        rpe: '6-7',
        rest: 45,
        isBodyweight: true,
        muscles: ['Lower Abs', 'Core', 'Hip Flexors'],
        cues: [
          'Depress shoulder blades into an active hang',
          'Curl pelvis upward (tuck tailbone) at the top',
          'Avoid swinging—pause 1s at peak contraction',
          'Lower legs on a slow 2-second count'
        ],
        steps: [
          { title: 'Active Hang', detail: 'Grip pull-up bar shoulder-width apart and pull shoulders down away from ears.' },
          { title: 'Posterior Pelvic Curl', detail: 'Exhale and draw knees toward your chest, curling your tailbone up at the top to flex the abs.' },
          { title: 'Peak Hold', detail: 'Squeeze lower abs for 1 second at the top of the movement.' },
          { title: 'Anti-Swing Descent', detail: 'Lower legs slowly under control to a dead stop without swinging.' }
        ]
      },
      2: {
        id: 'hanging_leg_raise',
        name: 'Hanging Straight Leg Raise',
        imageFolder: 'hanging_leg_raise',
        sets: 3,
        reps: '10-12',
        rpe: '7-8',
        rest: 60,
        isBodyweight: true,
        muscles: ['Rectus Abdominis', 'Obliques', 'Grip'],
        cues: [
          'Keep legs straight with knees locked or softly micro-bent',
          'Initiate by tilting pelvis backward',
          'Raise feet to at least hip height (or toward bar)',
          'Control the eccentric so torso never swings'
        ],
        steps: [
          { title: 'Dead Hang Tension', detail: 'Hang from bar, engage lats, and press legs together in front of torso.' },
          { title: 'Straight-Leg Sweep', detail: 'Exhale forcefully and raise straight legs up until parallel or higher while curling pelvis.' },
          { title: 'Top Contraction', detail: 'Hold briefly at top range with abs fully shortened.' },
          { title: 'Slow Eccentric', detail: 'Lower legs over 2–3 seconds back to vertical without momentum.' }
        ]
      },
      3: {
        id: 'weighted_leg_raise',
        name: 'Weighted Hanging Leg Raise',
        imageFolder: 'hanging_leg_raise',
        sets: 3,
        reps: '8-10',
        rpe: '8-9',
        rest: 60,
        muscles: ['Lower Abs', 'Core', 'Hip Flexors'],
        cues: [
          'Clamp a light dumbbell securely between feet',
          'Curl tailbone upward to maximize rectus abdominis load',
          'Keep lats engaged to prevent shoulder shrugging',
          'Lower slowly under strict eccentric control'
        ],
        steps: [
          { title: 'Dumbbell Foot Clamp', detail: 'Hold a light dumbbell between arches of your feet and establish an active hang.' },
          { title: 'Loaded Pelvic Flexion', detail: 'Raise legs and curl pelvis upward against the added load.' },
          { title: 'Peak Squeeze', detail: 'Pause briefly at the top of the range of motion.' },
          { title: 'Controlled Lower', detail: 'Lower weight smoothly back to starting hang.' }
        ]
      }
    }
  }
];

export const DAY_B_EXERCISES: ExerciseSlot[] = [
  {
    id: 'deadlift',
    pattern: 'Primary Hinge',
    phases: {
      1: {
        id: 'db_deadlift',
        name: 'Trap Bar / Dumbbell Deadlift',
        imageFolder: 'db_deadlift',
        sets: 3,
        reps: '8-10',
        rpe: '6-7',
        rest: 90,
        lowerBody: true,
        muscles: ['Glutes', 'Hamstrings', 'Quads', 'Back'],
        cues: [
          'Stand tall with feet hip-width apart and neutral spine',
          'Hinge hips back and drop knees to grasp handles',
          'Pull shoulders back and brace core before lifting',
          'Push the floor away evenly through full foot'
        ],
        steps: [
          { title: 'Centered Stance', detail: 'Stand with feet hip-width apart holding dumbbells at sides or inside a trap bar.' },
          { title: 'Hinge & Wedge', detail: 'Push hips back and bend knees until weights reach mid-shin height while chest stays proud.' },
          { title: 'Leg Drive', detail: 'Brace core and push straight down through the floor to stand up.' },
          { title: 'Tall Lockout', detail: 'Finish standing tall with glutes squeezed and shoulders stacked over hips.' }
        ]
      },
      2: {
        id: 'barbell_deadlift',
        name: 'Conventional Barbell Deadlift',
        imageFolder: 'barbell_deadlift',
        sets: 3,
        reps: '5',
        rpe: '7-8',
        rest: 120,
        lowerBody: true,
        muscles: ['Glutes', 'Hamstrings', 'Erectors', 'Lats'],
        cues: [
          'Set bar 1 inch from shins directly over midfoot',
          'Pull the slack out of the bar until it clicks against plates',
          'Protect armpits (engage lats) and push floor away',
          'Lock out by driving hips into bar—do not hyperextend spine'
        ],
        steps: [
          { title: 'Midfoot Setup', detail: 'Stand with bar over midfoot. Hinge down and grip bar just outside legs without rolling the bar.' },
          { title: 'Wedge & Pull Slack', detail: 'Bring shins to touch bar, lift chest, depress lats, and pull upward tension into the bar.' },
          { title: 'Push the Floor', detail: 'Drive through full foot using quads until the bar clears your knees.' },
          { title: 'Hip Lockout & Reset', detail: 'Drive hips forward to stand tall, then hinge hips back first to return bar to the floor.' }
        ]
      },
      3: {
        id: 'heavy_deadlift',
        name: 'Heavy Conventional Deadlift',
        imageFolder: 'barbell_deadlift',
        sets: 4,
        reps: '4-5',
        rpe: '8-9',
        rest: 180,
        lowerBody: true,
        muscles: ['Posterior Chain', 'Glutes', 'Hamstrings', 'Back'],
        cues: [
          'Reset and re-brace from a dead stop on every single rep',
          'Build full-body tension and pull slack before breaking floor',
          'Keep bar dragging close up shins and thighs',
          'Lock glutes and knees simultaneously at the top'
        ],
        steps: [
          { title: 'Dead-Stop Setup', detail: 'Set feet hip-width under bar, take mixed or hook/strapped grip, and brace 360° around midsection.' },
          { title: 'Maximal Wedge', detail: 'Wedge hips between shoulders and bar height, pulling slack out of the barbell.' },
          { title: 'Explosive Floor Break', detail: 'Push floor away forcefully while keeping lats locked tight.' },
          { title: 'Controlled Return', detail: 'Lock out cleanly, lower bar to a complete stop on the floor, and reset before the next rep.' }
        ]
      }
    }
  },
  {
    id: 'ohp',
    pattern: 'Vertical Push',
    phases: {
      1: {
        id: 'db_ohp',
        name: 'Seated Dumbbell Shoulder Press',
        imageFolder: 'db_ohp',
        sets: 3,
        reps: '8-10',
        rpe: '6-7',
        rest: 60,
        muscles: ['Shoulders', 'Triceps', 'Upper Chest'],
        cues: [
          'Keep lower back ribs pressed firmly against bench pad',
          'Hold dumbbells in the scapular plane (~30° forward of shoulders)',
          'Press weights vertically to full lockout overhead',
          'Lower dumbbells under control to ear/chin level'
        ],
        steps: [
          { title: 'Seated Support', detail: 'Set bench upright (~80–85°), plant feet flat, and kick dumbbells up to shoulder height.' },
          { title: 'Scapular Plane Alignment', detail: 'Angle elbows slightly forward (~30°) rather than flared straight out to the sides.' },
          { title: 'Overhead Press', detail: 'Exhale and press dumbbells straight up until arms are extended overhead.' },
          { title: 'Full Range Descent', detail: 'Lower weights slowly until dumbbell bells touch or reach shoulder level.' }
        ]
      },
      2: {
        id: 'barbell_ohp',
        name: 'Standing Barbell Overhead Press',
        imageFolder: 'barbell_ohp',
        sets: 3,
        reps: '6-8',
        rpe: '7-8',
        rest: 90,
        muscles: ['Deltoids', 'Triceps', 'Core'],
        cues: [
          'Squeeze glutes, quads, and abs to create a rigid pillar',
          'Stack wrists directly over elbows with vertical forearms',
          'Tuck chin back slightly so bar travels straight up past face',
          'Push head slightly through at lockout so bar stacks over midfoot'
        ],
        steps: [
          { title: 'Front Rack Setup', detail: 'Rest barbell on front delts/clavicle with grip just outside shoulders and forearms vertical.' },
          { title: 'Total Body Brace', detail: 'Lock knees, squeeze glutes hard, and brace abs so lower back cannot arch.' },
          { title: 'Vertical Bar Path', detail: 'Press bar straight up close to nose/forehead.' },
          { title: 'Stacked Lockout', detail: 'Once bar clears head, bring head neutral ("through the window") and lock elbows.' }
        ]
      },
      3: {
        id: 'heavy_ohp',
        name: 'Heavy Standing Barbell OHP',
        imageFolder: 'barbell_ohp',
        sets: 4,
        reps: '4-6',
        rpe: '8-9',
        rest: 120,
        muscles: ['Shoulders', 'Triceps', 'Upper Back', 'Core'],
        cues: [
          'Take a big belly breath at the rack before pressing',
          'Keep elbows slightly forward of the bar at the bottom',
          'Drive bar aggressively off the collarbones',
          'Shrug traps slightly at the very top of lockout for stability'
        ],
        steps: [
          { title: 'Tight Front Rack', detail: 'Grip bar firmly, build lat shelf under triceps, and unrack with braced torso.' },
          { title: 'Glute & Core Lock', detail: 'Contract glutes and quads maximally to eliminate torso sway.' },
          { title: 'Strict Press', detail: 'Press bar in a straight vertical line over midfoot without leg drive.' },
          { title: 'Controlled Lower', detail: 'Lower bar under control back to clavicle rack position.' }
        ]
      }
    }
  },
  {
    id: 'pullup',
    pattern: 'Vertical Pull',
    phases: {
      1: {
        id: 'lat_pulldown',
        name: 'Wide-Grip Lat Pulldown',
        imageFolder: 'lat_pulldown',
        sets: 3,
        reps: '8-10',
        rpe: '6-7',
        rest: 60,
        muscles: ['Lats', 'Teres Major', 'Biceps'],
        cues: [
          'Anchor thighs snugly under pad and lift chest tall',
          'Depress shoulder blades down before bending elbows',
          'Drive elbows down toward your hips',
          'Pull bar cleanly to upper chest / collarbone'
        ],
        steps: [
          { title: 'Grip & Anchor', detail: 'Take an overhand grip 1.5× shoulder-width on the bar and secure knees under the thigh pad.' },
          { title: 'Scapular Depression', detail: 'Pull shoulders down away from ears and lean torso back slightly (~10–15°).' },
          { title: 'Pull to Clavicle', detail: 'Drive elbows straight down into your sides until bar touches upper chest.' },
          { title: 'Full Stretch Return', detail: 'Control the bar all the way back up until lats are fully stretched overhead.' }
        ]
      },
      2: {
        id: 'pullup',
        name: 'Bodyweight Pull-Up',
        imageFolder: 'pullup',
        sets: 3,
        reps: '6-8',
        rpe: '7-8',
        rest: 90,
        isBodyweight: true,
        muscles: ['Lats', 'Biceps', 'Upper Back', 'Core'],
        cues: [
          'Start every rep from a full dead hang',
          'Depress shoulder blades down and back to initiate',
          'Drive elbows down toward your ribcage',
          'Clear chin or touch upper chest to the bar'
        ],
        steps: [
          { title: 'Dead Hang Setup', detail: 'Grip bar slightly wider than shoulder-width with overhand grip and brace core.' },
          { title: 'Active Scapular Pull', detail: 'Pull shoulder blades down and together to engage lats.' },
          { title: 'Chest-to-Bar Drive', detail: 'Pull body upward by driving elbows down until chin clears the bar.' },
          { title: 'Controlled Descent', detail: 'Lower smoothly over 2 seconds all the way to full arm extension.' }
        ]
      },
      3: {
        id: 'weighted_pullup',
        name: 'Weighted Pull-Up',
        imageFolder: 'pullup',
        sets: 4,
        reps: '4-6',
        rpe: '8-9',
        rest: 120,
        muscles: ['Lats', 'Biceps', 'Upper Back'],
        cues: [
          'Attach weight on a dip belt or hold dumbbell between feet',
          'Keep legs hollow/braced to eliminate kipping',
          'Pull explosively from dead hang to chin-over-bar',
          'Control the 2-second negative to protect elbows'
        ],
        steps: [
          { title: 'Load Setup', detail: 'Secure plate on a dip belt or clamp a dumbbell between feet and hang with full extension.' },
          { title: 'Hollow Body Tension', detail: 'Squeeze glutes and abs to keep torso rigid.' },
          { title: 'Concentric Pull', detail: 'Drive elbows forcefully down to pull chin cleanly above the bar.' },
          { title: 'Strict Eccentric', detail: 'Lower under complete control back to dead hang.' }
        ]
      }
    }
  },
  {
    id: 'lunge',
    pattern: 'Unilateral Leg',
    phases: {
      1: {
        id: 'db_lunge',
        name: 'Dumbbell Walking / Reverse Lunge',
        imageFolder: 'db_lunge',
        sets: 2,
        reps: '8-10/leg',
        rpe: '6-7',
        rest: 60,
        lowerBody: true,
        muscles: ['Quads', 'Glutes', 'Hamstrings'],
        cues: [
          'Step on hip-width "train tracks", not a tightrope',
          'Lower back knee under control until 1 inch above floor',
          'Keep front knee tracking aligned with middle toe',
          'Drive firmly through front heel and midfoot to stand'
        ],
        steps: [
          { title: 'Stance & Grip', detail: 'Hold dumbbells at sides with tall posture and shoulders retracted.' },
          { title: 'Split Step', detail: 'Step forward or backward keeping hip-width spacing for balance.' },
          { title: '90/90 Descent', detail: 'Lower hips straight down until both knees form roughly 90° angles.' },
          { title: 'Front Leg Drive', detail: 'Push through the front foot to return to standing.' }
        ]
      },
      2: {
        id: 'split_squat',
        name: 'Dumbbell Bulgarian Split Squat',
        imageFolder: 'split_squat',
        sets: 2,
        reps: '8-10/leg',
        rpe: '7-8',
        rest: 90,
        lowerBody: true,
        muscles: ['Quads', 'Glute Maximus', 'Glute Medius'],
        cues: [
          'Rest laces of rear foot lightly on bench behind you',
          'Keep 85% of your weight planted on the front foot',
          'Lower rear knee down and slightly back under control',
          'Drive through front midfoot without letting knee cave inward'
        ],
        steps: [
          { title: 'Foot Placement', detail: 'Stand ~2 feet in front of a bench, rest top of rear foot on pad, and hold dumbbells at sides.' },
          { title: 'Controlled Descent', detail: 'Lean torso slightly forward (~15°) and lower back knee toward the floor.' },
          { title: 'Deep Stretch', detail: 'Descend until front thigh is parallel to the floor and hip is deeply flexed.' },
          { title: 'Unilateral Drive', detail: 'Press hard through the front foot to return to lockout.' }
        ]
      },
      3: {
        id: 'heavy_split_squat',
        name: 'Heavy Bulgarian Split Squat',
        imageFolder: 'split_squat',
        sets: 3,
        reps: '6-8/leg',
        rpe: '8-9',
        rest: 90,
        lowerBody: true,
        muscles: ['Quads', 'Glutes', 'Adductors'],
        cues: [
          'Use straps if needed so grip never limits leg stimulus',
          'Control the 2-second descent into full hip & knee flexion',
          'Keep pelvis square and front knee tracking over toes',
          'Drive powerfully through front leg to full extension'
        ],
        steps: [
          { title: 'Loaded Setup', detail: 'Hold heavy dumbbells at sides (or barbell on back) with rear foot elevated on bench.' },
          { title: 'Strict Eccentric', detail: 'Lower smoothly without bouncing at the bottom.' },
          { title: 'Full Depth', detail: 'Reach parallel thigh depth on the working leg while keeping spine neutral.' },
          { title: 'Explosive Drive', detail: 'Drive straight up through the front foot; complete all reps on one leg before switching.' }
        ]
      }
    }
  },
  {
    id: 'plank',
    pattern: 'Anti-Extension Core',
    phases: {
      1: {
        id: 'plank',
        name: 'Forearm Plank Hold',
        imageFolder: 'plank',
        sets: 2,
        reps: '45s hold',
        rpe: '6-7',
        rest: 45,
        isBodyweight: true,
        isTimed: true,
        muscles: ['Transverse Abs', 'Rectus Abdominis', 'Glutes'],
        cues: [
          'Stack elbows directly beneath shoulders',
          'Tuck tailbone under into posterior pelvic tilt',
          'Squeeze glutes, quads, and abs maximally',
          'Pull elbows figuratively toward toes to fire core'
        ],
        steps: [
          { title: 'Forearm Base', detail: 'Place forearms on floor with elbows directly under shoulders and feet hip-width apart.' },
          { title: 'Pelvic Lock', detail: 'Tuck pelvis slightly under to flatten lower back and lock ribcage down.' },
          { title: 'Total Body Tension', detail: 'Contract quads, clench glutes, and pull elbows toward feet.' },
          { title: 'Steady Breathing', detail: 'Take controlled breaths while holding a rigid line from head to heels.' }
        ]
      },
      2: {
        id: 'ab_roller',
        name: 'Ab Wheel Rollout',
        imageFolder: 'ab_roller',
        sets: 3,
        reps: '8-10',
        rpe: '7-8',
        rest: 60,
        isBodyweight: true,
        muscles: ['Rectus Abdominis', 'Obliques', 'Lats'],
        cues: [
          'Start with pelvis tucked (slightly rounded lower back)',
          'Keep glutes squeezed and never let lower back sag',
          'Roll out only as far as you can maintain pelvic tuck',
          'Pull back using abs and lats rather than sitting hips back'
        ],
        steps: [
          { title: 'Kneeling Tuck Setup', detail: 'Kneel on a pad holding the ab wheel under your shoulders. Tuck tailbone under and brace abs.' },
          { title: 'Controlled Rollout', detail: 'Roll forward slowly with hips extending along with torso—do not let lumbar spine arch.' },
          { title: 'Extended Reach', detail: 'Reach out as far as control allows while keeping core locked.' },
          { title: 'Lat & Core Pullback', detail: 'Press wheel into floor and crunch abs to roll back to starting position.' }
        ]
      },
      3: {
        id: 'weighted_plank',
        name: 'Weighted Plank / Ab Rollout',
        imageFolder: 'plank',
        sets: 3,
        reps: '60s hold',
        rpe: '8-9',
        rest: 60,
        isTimed: true,
        muscles: ['Core', 'Transverse Abs', 'Serratus'],
        cues: [
          'Place weight plate across upper glutes/sacrum or perform slow rollouts',
          'Maintain strict posterior pelvic tilt under load',
          'Press forearms firmly into floor to protract shoulder blades',
          'Never allow hips to sag below shoulder height'
        ],
        steps: [
          { title: 'Loaded Setup', detail: 'Place a weight plate on lower back/hip crease and step into a forearm plank.' },
          { title: 'Rigid Brace', detail: 'Lock glutes, quads, and abs at 100% tension.' },
          { title: 'Isometric Hold', detail: 'Hold straight alignment for the full target duration without lumbar extension.' },
          { title: 'Safe Dismount', detail: 'Set knees down gently before removing weight.' }
        ]
      }
    }
  }
];

export const ALTERNATE_EXERCISES: ExerciseVariation[] = [
  {
    id: 'pushups',
    name: 'Push-Ups (Weighted / Bodyweight)',
    imageFolder: 'pushups',
    sets: 3,
    reps: '12-15',
    rpe: '7-8',
    rest: 60,
    isBodyweight: true,
    muscles: ['Chest', 'Triceps', 'Core'],
    cues: ['Keep body in a rigid plank line', 'Tuck elbows at 45°', 'Touch chest to floor on every rep', 'Protract shoulder blades at top'],
    steps: [
      { title: 'Plank Setup', detail: 'Place hands slightly wider than shoulders, brace abs, and squeeze glutes.' },
      { title: 'Full Descent', detail: 'Lower body as a single unit until chest touches the floor.' },
      { title: 'Strong Press', detail: 'Press through palms to full elbow extension.' }
    ]
  },
  {
    id: 'dips',
    name: 'Parallel Bar Dips',
    imageFolder: 'dips',
    sets: 3,
    reps: '8-10',
    rpe: '7-8',
    rest: 90,
    isBodyweight: true,
    muscles: ['Chest', 'Triceps', 'Front Delts'],
    cues: ['Depress shoulders down away from ears', 'Lean torso slightly forward', 'Lower until shoulders reach elbow level', 'Lock out cleanly at top'],
    steps: [
      { title: 'Support Hold', detail: 'Support body on parallel bars with locked arms and depressed shoulders.' },
      { title: 'Controlled Descent', detail: 'Bend elbows and lean slightly forward until upper arms are parallel to floor.' },
      { title: 'Press to Lockout', detail: 'Drive down through bars to return to top support.' }
    ]
  },
  {
    id: 'leg_press',
    name: '45° Leg Press',
    imageFolder: 'leg_press',
    sets: 3,
    reps: '10-12',
    rpe: '7-8',
    rest: 90,
    lowerBody: true,
    muscles: ['Quads', 'Glutes'],
    cues: ['Keep lower back & tailbone glued to seat pad', 'Track knees aligned with toes', 'Lower sled to 90°+ knee flexion', 'Drive through heels without locking knees hard'],
    steps: [
      { title: 'Sled Setup', detail: 'Sit firmly in leg press seat, place feet shoulder-width on sled, and release safety catches.' },
      { title: 'Deep Eccentric', detail: 'Lower sled smoothly toward chest without letting pelvis curl off the pad.' },
      { title: 'Quad Drive', detail: 'Press sled back up through full foot.' }
    ]
  },
  {
    id: 'face_pull',
    name: 'Cable Face Pull',
    imageFolder: 'face_pull',
    sets: 3,
    reps: '12-15',
    rpe: '7-8',
    rest: 60,
    muscles: ['Rear Delts', 'Rotator Cuff', 'Mid Traps'],
    cues: ['Pull rope toward forehead', 'Externally rotate shoulders so thumbs point back', 'Keep ribs tucked', 'Pause 1s at peak contraction'],
    steps: [
      { title: 'High Pulley Setup', detail: 'Set rope attachment at upper chest/face height and step back.' },
      { title: 'Pull & Rotate', detail: 'Pull rope apart toward temples while rotating forearms vertically into a double-biceps pose.' },
      { title: 'Squeeze & Return', detail: 'Hold rear delt squeeze for 1 second, then extend arms smoothly.' }
    ]
  },
  {
    id: 'kb_swing',
    name: 'Kettlebell Swing',
    imageFolder: 'kb_swing',
    sets: 3,
    reps: '15',
    rpe: '7-8',
    rest: 60,
    lowerBody: true,
    muscles: ['Glutes', 'Hamstrings', 'Conditioning'],
    cues: ['Hinge at hips—do not squat the swing', 'Hike bell high into groin like a football', 'Snap hips forcefully into standing plank', 'Let arms float bell to chest height'],
    steps: [
      { title: 'Hike Setup', detail: 'Set bell 1 foot in front of you, hinge at hips, and hike bell back between thighs.' },
      { title: 'Explosive Hip Snap', detail: 'Drive feet into floor and snap hips to standing plank.' },
      { title: 'Float & Re-Hinge', detail: 'Let bell float to chest height, then wait until forearms touch hips before hinging back.' }
    ]
  },
  {
    id: 'barbell_curl',
    name: 'Standing Barbell / DB Curl',
    imageFolder: 'barbell_curl',
    sets: 3,
    reps: '10-12',
    rpe: '7-8',
    rest: 60,
    muscles: ['Biceps', 'Forearms'],
    cues: ['Pin elbows at sides', 'Curl without swinging torso', 'Squeeze biceps hard at top', 'Lower over a full 2-second stretch'],
    steps: [
      { title: 'Tall Stance', detail: 'Stand tall with elbows tucked at sides holding barbell or dumbbells.' },
      { title: 'Strict Curl', detail: 'Flex elbows to bring weight to shoulder height without torso sway.' },
      { title: 'Full Extension', detail: 'Lower smoothly until arms are fully straight.' }
    ]
  }
];

export const ALL_VARIATIONS_BY_ID: Record<string, ExerciseVariation> = (() => {
  const map: Record<string, ExerciseVariation> = {};
  for (const slot of [...DAY_A_EXERCISES, ...DAY_B_EXERCISES]) {
    for (const p of [1, 2, 3] as PhaseId[]) {
      const v = slot.phases[p];
      map[v.id] = v;
    }
  }
  for (const alt of ALTERNATE_EXERCISES) {
    map[alt.id] = alt;
  }
  return map;
})();

export function getActiveExercises(
  day: DayId,
  phase: PhaseId,
  customSwaps: Record<string, string>,
  altSlotIds: string[]
): { slotId: string; pattern: string; variation: ExerciseVariation }[] {
  if (day === 'ALT') {
    const ids = altSlotIds.length > 0
      ? altSlotIds
      : ['goblet_squat', 'pushups', 'cable_row', 'kb_swing', 'plank'];
    return ids.map((vid, idx) => {
      const v = ALL_VARIATIONS_BY_ID[vid] || ALTERNATE_EXERCISES[0];
      return {
        slotId: `alt_${idx}`,
        pattern: 'Alternate Exercise',
        variation: v
      };
    });
  }

  const baseSlots = day === 'A' ? DAY_A_EXERCISES : DAY_B_EXERCISES;
  return baseSlots.map(slot => {
    const swapKey = `${day}_${phase}_${slot.id}`;
    const swappedId = customSwaps[swapKey];
    const variation = (swappedId && ALL_VARIATIONS_BY_ID[swappedId]) || slot.phases[phase];
    return {
      slotId: slot.id,
      pattern: slot.pattern,
      variation
    };
  });
}
