export const MOUTH_SHAPES = ['A','B','C','D','E','F','G','H','X'] as const;
export type MouthShape = (typeof MOUTH_SHAPES)[number];

/** w and h are relative to head radius */
export const MOUTHS: Record<MouthShape, {w: number; h: number; teeth?: boolean; tongue?: boolean; bite?: boolean}> = {
  A: {w: 0.42, h: 0},
  B: {w: 0.46, h: 0.09, teeth: true},
  C: {w: 0.44, h: 0.19, teeth: true},
  D: {w: 0.52, h: 0.33, teeth: true, tongue: true},
  E: {w: 0.34, h: 0.22},
  F: {w: 0.2, h: 0.14},
  G: {w: 0.42, h: 0.08, teeth: true, bite: true},
  H: {w: 0.44, h: 0.22, teeth: true, tongue: true},
  X: {w: 0.36, h: 0},
};

export type Emotion = 'neutral' | 'happy' | 'sad' | 'angry' | 'surprised' | 'scared';
export const EMOTIONS: Record<Emotion, {tilt: number; raise: number; eye: number; curve: number; tear?: boolean}> = {
  neutral:   {tilt: 0,   raise: 0,     eye: 1,    curve: 0.05},
  happy:     {tilt: -3,  raise: 0.05,  eye: 0.75, curve: 0.2},
  sad:       {tilt: -17, raise: 0.02,  eye: 0.7,  curve: -0.14, tear: true},
  angry:     {tilt: 18,  raise: -0.06, eye: 0.75, curve: -0.1},
  surprised: {tilt: 0,   raise: 0.17,  eye: 1.35, curve: 0},
  scared:    {tilt: -14, raise: 0.13,  eye: 1.3,  curve: -0.08},
};