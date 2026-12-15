import React from 'react';
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {getSpec, metrics} from '../characters/specs';
import {Character} from '../characters/Character';
import {EMOTIONS, Emotion} from '../characters/mouth';
import type {Pose} from '../characters/Body';
import {Line, mouthAt} from './timeline';
import {readTags, Gesture} from './tags';
import {actionFor, Action} from './direct';
import {poseFor} from './pose';
import {COMIC} from '../reel/fx';
import {fontFamily} from '../theme';

const listen: Record<Emotion, Emotion> = {neutral: 'neutral', happy: 'happy', sad: 'sad', angry: 'scared', surprised: 'surprised', scared: 'scared'};
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const clamp01 = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

type Props = {id: string; reel: number; lines: Line[]; x: number; flip?: boolean; seated?: boolean; scale?: number};

export const Actor: React.FC<Props> = ({id, reel, lines, x, flip, seated, scale = 1.5}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = getSpec(id);
  const m = metrics(s);
  const comic = COMIC.has(id);
  const i = lines.reduce((acc, l, n) => (frame >= l.from ? n : acc), -1);

  const state = (n: number) => {
    const line = lines[n];
    if (!line) return {emotion: 'neutral' as Emotion, gesture: null as Gesture | null, action: 'idle' as Action, speaking: false};
    const tags = readTags(line.emotions);
    const speaking = line.id === id;
    const own = [...lines.slice(0, n)].reverse().find((l) => l.id === id);
    const narrated = line.id === 'narrator';
    const emotion = speaking ? tags.emotion : narrated ? (own ? readTags(own.emotions).emotion : 'neutral') : listen[tags.emotion];
    let action: Action = speaking ? actionFor(reel, line, tags.gesture) : 'idle';
    if (narrated && reel === 1 && line.number === 42) action = id === 'mitu' ? 'write' : 'wipe';
    return {emotion, gesture: speaking ? tags.gesture : null, action, speaking};
  };

  const now = state(i), before = state(i - 1);
  const line = lines[i];
  const since = line ? (frame - line.from) / fps : frame / fps;
  const talking = Boolean(line && now.speaking && frame < line.from + line.frames);
  const beat = talking ? Math.max(0, ...line.words.map((w) => 1 - Math.abs(since - w.start - 0.1) / 0.2)) : 0;
  const k = interpolate(since, [0, 0.45], [0, 1], {...clamp01, easing: Easing.bezier(0.45, -0.25, 0.25, 1.2)});

  const a = poseFor(s, before.action, before.gesture, frame / fps, 0);
  const b = poseFor(s, now.action, now.gesture, frame / fps, beat);
  const arm = (p: keyof Pose): [number, number] => [mix(a[p][0], b[p][0], k), mix(a[p][1], b[p][1], k)];

  const e0 = EMOTIONS[before.emotion], e1 = EMOTIONS[now.emotion];
  const soft = Math.max(0, Math.min(1, (since - (now.speaking ? 0 : 0.3)) / 0.35));
  const face = {tilt: mix(e0.tilt, e1.tilt, soft), raise: mix(e0.raise, e1.raise, soft), eye: mix(e0.eye, e1.eye, soft), curve: mix(e0.curve, e1.curve, soft), tear: soft > 0.5 ? e1.tear : e0.tear};

  const g = now.gesture;
  // what the current line does to a LISTENER (startle / double take)
  const lt = line && !now.speaking && line.id !== 'narrator' ? readTags(line.emotions) : null;
  const startle = lt && (lt.gesture === 'gasp' || lt.gesture === 'shout' || lt.emotion === 'surprised' || lt.emotion === 'scared') ? Math.max(0, 1 - since / 0.6) : 0;

  const lean = k * (g === 'whisper' || g === 'shout' ? 5 : g === 'gasp' ? -6 : g === 'laugh' ? -3 : 0) - startle * 5;
  const loud = talking && (g === 'shout' || g === 'gasp' || now.emotion === 'surprised' || now.emotion === 'scared');

  // comic jump + squash on loud lines
  const u = since / 0.5;
  const hop = comic && loud && u < 1 ? Math.sin(u * Math.PI) * 38 : 0;
  const squash = comic && loud && u < 1 ? Math.sin(u * Math.PI * 2) * 0.06 : 0;
  const shake = comic && startle > 0 ? Math.sin(frame * 1.9) * 5 * startle : 0;

  const dy = (talking && g === 'laugh' ? Math.sin(since * 22) * 4 : talking && g === 'cough' ? Math.max(0, Math.sin(since * 12)) * 9 : 0) - hop;
  const nod = talking ? beat * 3 : line && !now.speaking ? Math.sin(Math.min(1, Math.max(0, since - 0.6)) * Math.PI * 2) * 3 : 0;
  const tremble = talking && g === 'tremble' ? Math.sin(frame * 1.7) * 2 : 0;
  const shift = Math.sin(frame / fps * 0.45 + s.age) * 3;

  const walkIn = now.action === 'walk' ? interpolate(since, [0, 1.6], [flip ? 320 : -320, 0], {...clamp01, easing: Easing.inOut(Easing.cubic)}) : 0;
  const action: Action = now.action === 'walk' && since > 1.6 ? 'idle' : now.action;
  const pose = action === 'idle' && now.action === 'walk' ? poseFor(s, 'idle', now.gesture, frame / fps, beat) : {left: arm('left'), right: arm('right')};

  // "!" or "?" above the head for a moment
  const mark = (talking && loud) || (comic && startle > 0.2) ? '!' : talking && line && /confused|curious/.test(line.emotions.join(' ')) ? '?' : '';
  const markT = interpolate(since, [0, 0.12, 1.0, 1.3], [0, 1, 1, 0], clamp01);

  return (
    <g transform={`translate(${x + walkIn + tremble + shake + shift},1600) scale(${(flip ? -scale : scale) * (1 - squash * 0.6)},${scale * (1 + squash)})`}>
      <Character s={s} uid={`actor-${id}`} view="quarter" seated={seated} action={action} pose={pose}
        emotion={face} mouth={talking ? mouthAt(line, since) : 'X'} gaze={line?.id === 'narrator' ? 0 : 0.8}
        lean={lean} nod={nod} dy={dy} />
      {mark && markT > 0 && (
        <text x={flip ? m.r * -0.5 : m.r * 0.5} y={m.headY - m.r * 1.5} fontFamily={fontFamily} fontWeight={700} fontSize={m.r * 1.5}
          textAnchor="middle" fill="#ffd83d" stroke="#3b2a00" strokeWidth={6} paintOrder="stroke"
          transform={`scale(${flip ? -1 : 1},1) scale(${0.6 + 0.4 * markT})`} opacity={markT}>{mark}</text>
      )}
    </g>
  );
};