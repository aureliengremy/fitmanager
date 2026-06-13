// MuscleWiki API — mock dataset (POC)
// Hand-authored to mirror the documented response shape and, deliberately,
// to exercise the *hard* mapping cases:
//   - granular muscles that collapse to coarse FitManager groups (Biceps -> arms)
//   - equipment categories FitManager does NOT have (cable, machine)
//   - difficulty value mismatch (novice -> beginner)
//   - English-only steps (no FR equivalent)
// Swap this out for the live proxy once a paid tier key is available.

import type { MwExercise } from './types';

// Placeholder stream URLs — on the live API these are authenticated endpoints
// (GET /stream/videos/...). Here they point at a public sample so the <video>
// element renders something during the POC.
const SAMPLE_VIDEO =
  'https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4';

function video(gender: string, angle: string) {
  return {
    gender,
    angle,
    branded_url: SAMPLE_VIDEO,
    unbranded_url: SAMPLE_VIDEO,
  };
}

export const MOCK_EXERCISES: MwExercise[] = [
  {
    id: 1,
    name: 'Barbell Curl',
    primary_muscles: ['Biceps'],
    category: 'barbell',
    force: 'pull',
    grips: ['Underhand'],
    mechanic: 'isolation',
    difficulty: 'novice',
    steps: [
      'Stand upright holding a barbell with an underhand grip, hands shoulder-width apart.',
      'Keeping your elbows close to your torso, curl the bar up toward your chest.',
      'Squeeze your biceps at the top, then lower the bar under control.',
    ],
    videos: [video('male', 'front'), video('male', 'side'), video('female', 'front')],
    bodymap_male: null,
    bodymap_female: null,
  },
  {
    id: 2,
    name: 'Barbell Bench Press',
    primary_muscles: ['Pectorals', 'Triceps', 'Front Deltoids'],
    category: 'barbell',
    force: 'push',
    grips: ['Overhand'],
    mechanic: 'compound',
    difficulty: 'intermediate',
    steps: [
      'Lie flat on a bench with your feet planted on the floor.',
      'Grip the bar slightly wider than shoulder-width.',
      'Lower the bar to your mid-chest, then press it back up to full extension.',
    ],
    videos: [video('male', 'front'), video('male', 'side')],
    bodymap_male: null,
    bodymap_female: null,
  },
  {
    id: 3,
    name: 'Barbell Back Squat',
    primary_muscles: ['Quadriceps', 'Glutes', 'Hamstrings'],
    category: 'barbell',
    force: 'push',
    grips: ['Overhand'],
    mechanic: 'compound',
    difficulty: 'intermediate',
    steps: [
      'Position the barbell on your upper back and step out of the rack.',
      'Brace your core and descend until your thighs are parallel to the floor.',
      'Drive through your heels to return to standing.',
    ],
    videos: [video('male', 'side'), video('female', 'side')],
    bodymap_male: null,
    bodymap_female: null,
  },
  {
    id: 4,
    name: 'Cable Tricep Pushdown',
    // "cable" is NOT in the FitManager equipment enum -> mapper must flag it.
    primary_muscles: ['Triceps'],
    category: 'cable',
    force: 'push',
    grips: ['Overhand'],
    mechanic: 'isolation',
    difficulty: 'novice',
    steps: [
      'Attach a straight bar to a high cable pulley.',
      'Keeping elbows pinned, push the bar down until your arms are fully extended.',
      'Slowly let the bar rise back to chest height.',
    ],
    videos: [video('male', 'front')],
    bodymap_male: null,
    bodymap_female: null,
  },
  {
    id: 5,
    name: 'Leg Press',
    // "machine" is NOT in the FitManager equipment enum -> mapper must flag it.
    primary_muscles: ['Quadriceps', 'Glutes'],
    category: 'machine',
    force: 'push',
    grips: [],
    mechanic: 'compound',
    difficulty: 'novice',
    steps: [
      'Sit in the leg press machine with feet shoulder-width on the platform.',
      'Lower the platform until your knees reach about 90 degrees.',
      'Press the platform away without locking your knees.',
    ],
    videos: [video('male', 'side')],
    bodymap_male: null,
    bodymap_female: null,
  },
  {
    id: 6,
    name: 'Push-Up',
    primary_muscles: ['Pectorals', 'Triceps', 'Abdominals'],
    category: 'body_only',
    force: 'push',
    grips: [],
    mechanic: 'compound',
    difficulty: 'novice',
    steps: [
      'Start in a high plank with hands under your shoulders.',
      'Lower your chest toward the floor, keeping your body in a straight line.',
      'Push back up to the starting position.',
    ],
    videos: [video('male', 'front'), video('female', 'front')],
    bodymap_male: null,
    bodymap_female: null,
  },
  {
    id: 7,
    name: 'Pull-Up',
    primary_muscles: ['Lats', 'Biceps', 'Middle Back'],
    category: 'body_only',
    force: 'pull',
    grips: ['Overhand'],
    mechanic: 'compound',
    difficulty: 'intermediate',
    steps: [
      'Hang from a bar with an overhand grip, hands just wider than shoulders.',
      'Pull your chest toward the bar by driving your elbows down.',
      'Lower yourself under control to a full hang.',
    ],
    videos: [video('male', 'front'), video('male', 'side')],
    bodymap_male: null,
    bodymap_female: null,
  },
  {
    id: 8,
    name: 'Dumbbell Shoulder Press',
    primary_muscles: ['Front Deltoids', 'Triceps'],
    category: 'dumbbell',
    force: 'push',
    grips: ['Neutral'],
    mechanic: 'compound',
    difficulty: 'intermediate',
    steps: [
      'Sit upright holding a dumbbell in each hand at shoulder height.',
      'Press the dumbbells overhead until your arms are extended.',
      'Lower them back to shoulder height under control.',
    ],
    videos: [video('male', 'front'), video('female', 'front')],
    bodymap_male: null,
    bodymap_female: null,
  },
  {
    id: 9,
    name: 'Plank',
    primary_muscles: ['Abdominals', 'Obliques'],
    category: 'body_only',
    force: 'static',
    grips: [],
    mechanic: 'isolation',
    difficulty: 'novice',
    steps: [
      'Rest on your forearms and toes with your body in a straight line.',
      'Brace your core and hold the position without letting your hips sag.',
    ],
    videos: [video('male', 'side')],
    bodymap_male: null,
    bodymap_female: null,
  },
  {
    id: 10,
    name: 'Kettlebell Swing',
    primary_muscles: ['Glutes', 'Hamstrings', 'Lower Back'],
    category: 'kettlebell',
    force: 'pull',
    grips: ['Overhand'],
    mechanic: 'compound',
    difficulty: 'advanced',
    steps: [
      'Stand with feet shoulder-width, kettlebell on the floor in front of you.',
      'Hinge at the hips and hike the kettlebell back between your legs.',
      'Drive your hips forward explosively to swing it to chest height.',
    ],
    videos: [video('male', 'side'), video('female', 'side')],
    bodymap_male: null,
    bodymap_female: null,
  },
];
