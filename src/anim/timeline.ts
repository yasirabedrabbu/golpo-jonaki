import {staticFile} from 'remotion';
import {MOUTH_SHAPES, MouthShape} from '../characters/mouth';

export type Cue = {start: number; end: number; value: MouthShape};
export type Line = {
  number: number; id: string; speaker: string; text: string; emotions: string[];
  audio: string; duration: number; onscreen: boolean;
  words: {text: string; start: number; end: number}[];
  from: number; frames: number; cues: Cue[];
};

const getJson = async (file: string) => {
  const res = await fetch(staticFile(file));
  if (!res.ok) throw new Error(`Missing file: public/${file} (did you run "npm run lipsync"?)`);
  return res.json();
};

export const loadLines = async (reel: number, numbers: number[], fps: number, lead = 0.3, gap = 0.25): Promise<Line[]> => {
  const dir = `assets/reel_${String(reel).padStart(2, '0')}`;
  const data = await getJson(`${dir}/lines.json`);
  let at = Math.round(lead * fps);
  const out: Line[] = [];
  for (const number of numbers) {
    const raw = data.lines[number - 1];
    if (!raw) throw new Error(`Reel ${reel} has no line ${number}`);
    const name = raw.audio.split('/').pop().replace('.wav', '');
    const {mouthCues} = await getJson(`${dir}/lipsync/${name}.json`);
    for (const c of mouthCues)
      if (!MOUTH_SHAPES.includes(c.value)) throw new Error(`Unknown mouth shape: ${c.value}`);
    const frames = Math.ceil(raw.duration * fps);
    out.push({...raw, number, audio: `${dir}/${raw.audio}`, from: at, frames, cues: mouthCues});
    at += frames + Math.round(gap * fps);
  }
  return out;
};

export const mouthAt = (line: Line, seconds: number): MouthShape =>
  line.cues.find((c) => seconds >= c.start && seconds < c.end)?.value ?? 'X';