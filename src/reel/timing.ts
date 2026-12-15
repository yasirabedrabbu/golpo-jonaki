import {staticFile} from 'remotion';
import {loadLines, Line} from '../anim/timeline';
import {SCENES, SFX} from './scenes';

export const INTRO = 3, OUTRO = 5, TOTAL = 150;

export type ReelData = {reel: number; title: string; lines: Line[]};

export const loadReel = async (reel: number, fps: number): Promise<ReelData> => {
  const file = `assets/reel_${String(reel).padStart(2, '0')}/lines.json`;
  const res = await fetch(staticFile(file));
  if (!res.ok) throw new Error(`Missing file: public/${file}`);
  const data = await res.json();
  const numbers = data.lines.map((_: unknown, i: number) => i + 1);
  const raw = await loadLines(reel, numbers, fps, 0, 0);

    const sounds = ['story','comedy','flute','victory','rain','whoosh','thunder','boing', ...SFX[reel].filter((s) => !['drone','crickets'].includes(s[1])).map((s) => s[1])];
  for (const name of sounds) {
    const r = await fetch(staticFile(`audio/${name}.wav`), {method: 'HEAD'});
    if (!r.ok) throw new Error(`Missing audio: public/audio/${name}.wav (run "npm run sfx")`);
  }

  const speech = raw.reduce((a, l) => a + l.frames, 0);
  const slack = (TOTAL - INTRO - OUTRO) * fps - speech;
  if (slack < 0) throw new Error(`Reel ${reel}: voice is longer than ${TOTAL}s`);
  const starts = new Set(SCENES[reel].map((s) => s.start));
  const weights = raw.slice(1).map((l) => (starts.has(l.number) ? 3 : 1));
  const sum = weights.reduce((a, b) => a + b, 0);

  let at = INTRO * fps;
  const lines = raw.map((l, i) => {
    if (i > 0) at += Math.floor((slack * weights[i - 1]) / sum);
    const line = {...l, from: at};
    at += l.frames;
    return line;
  });
  return {reel, title: data.title, lines};
};