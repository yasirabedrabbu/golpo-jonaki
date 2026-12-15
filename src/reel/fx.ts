import {Scene, SCENES, SFX} from './scenes';
import {Line} from '../anim/timeline';

/** characters who do big comic reactions (jump, squash, "!" mark) */
export const COMIC = new Set(['boltu', 'gedu', 'haru', 'potol', 'golu', 'laddu', 'felu', 'roni']);

/** the slow, emotional part of every reel (seconds) */
export const TWIST: [number, number] = [88, 112];

/** half-width of a scene transition, seconds */
export const TR = 0.3;

export type Trans = 'fade' | 'whip' | 'iris' | 'wash' | 'flash';

export const transitionBetween = (a: Scene, b: Scene): Trans => {
  if (a.past !== b.past) return 'wash';
  if (a.time !== b.time) return 'fade';
  if (a.rain || b.rain) return 'flash';
  if (a.place !== b.place) return 'whip';
  return 'iris';
};

export const sceneStarts = (reel: number, lines: Line[], fps: number) =>
  SCENES[reel].map((s, i) => (i === 0 ? 0 : lines[s.start - 1].from - Math.round(TR * fps)));

/** frames where lightning strikes: on "rumble" cues at night/evening/rain, and a few in rain scenes */
export const lightningFrames = (reel: number, lines: Line[], fps: number): number[] => {
  const scenes = SCENES[reel];
  const starts = sceneStarts(reel, lines, fps);
  const out: number[] = [];
  const sceneAt = (lineNo: number) => scenes.reduce((a, s, i) => (lineNo >= s.start ? i : a), 0);
  for (const [n, name] of SFX[reel]) {
    if (name !== 'rumble') continue;
    const s = scenes[sceneAt(n)];
    if (s.rain || s.time === 'night' || s.time === 'evening') out.push(lines[n - 1].from - Math.round(0.2 * fps));
  }
  scenes.forEach((s, i) => {
    if (!s.rain) return;
    const end = starts[i + 1] ?? Infinity;
    for (const sec of [1.4, 4.9, 9.3]) {
      const f = starts[i] + Math.round(sec * fps);
      if (f < end - fps) out.push(f);
    }
  });
  return out.sort((a, b) => a - b);
};