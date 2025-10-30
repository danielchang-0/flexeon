export type Exercise = {
  slug: string;
  title: string;
  overview: string;
  sets: number;
  reps: number;
  steps: string[];
  tips: string[];
};

export const EXERCISES: Record<string, Exercise> = {
  'shoulder-flexion': {
    slug: 'shoulder-flexion',
    title: 'Shoulder Flexion',
    overview: 'Raise your arm forward and overhead within comfort.',
    sets: 3,
    reps: 10,
    steps: [
      'Stand or sit tall with your back straight',
      'Keep your arm straight at your side',
      'Slowly lift your arm forward and up to shoulder level or as tolerated',
      'Hold for 2–3 seconds',
      'Slowly lower back to the starting position',
      'Repeat for the prescribed reps',
    ],
    tips: [
      'Relax the shoulders; avoid shrugging',
      'Move slowly and controlled',
      'Stop if you feel sharp pain',
    ],
  },
  'shoulder-abduction': {
    slug: 'shoulder-abduction',
    title: 'Shoulder Abduction',
    overview: 'Lift your arm out to the side up to shoulder height.',
    sets: 3,
    reps: 10,
    steps: [
      'Stand or sit tall with your back straight',
      'Keep your palm forward and elbow straight',
      'Lift your arm out to the side to shoulder level',
      'Hold for 2–3 seconds',
      'Lower down slowly to the start',
      'Repeat for the prescribed reps',
    ],
    tips: [
      'Do not arch your back',
      'Avoid lifting past shoulder height unless directed',
      'Keep movements slow and controlled',
    ],
  },
  'heel-slides': {
    slug: 'heel-slides',
    title: 'Heel Slides',
    overview: 'Slide your heel toward your hips to bend the knee.',
    sets: 3,
    reps: 10,
    steps: [
      'Lie on your back with legs straight',
      'Slide your heel toward your buttocks, bending the knee',
      'Stop at a comfortable range and hold 2–3 seconds',
      'Slide the heel back to the start',
      'Repeat for the prescribed reps',
    ],
    tips: [
      'Keep the movement smooth and pain-free',
      'Do not force the range',
      'Use a towel under your heel for easier sliding if needed',
    ],
  },
  'straight-leg-raises': {
    slug: 'straight-leg-raises',
    title: 'Straight Leg Raises',
    overview: 'Tighten the thigh and lift the straight leg while lying.',
    sets: 3,
    reps: 10,
    steps: [
      'Lie on your back with one knee bent and the other straight',
      'Tighten the thigh of the straight leg',
      'Lift the straight leg 12–18 inches (30–45 cm)',
      'Hold for 2–3 seconds',
      'Lower slowly back down',
      'Repeat for the prescribed reps',
    ],
    tips: [
      'Keep your core engaged and back neutral',
      'Move slowly; avoid momentum',
      'Stop if you feel pain in the hip or back',
    ],
  },
};

