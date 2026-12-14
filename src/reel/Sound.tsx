import React from 'react';
import {Audio, Sequence, staticFile, useVideoConfig, interpolate} from 'remotion';
import {Line} from '../anim/timeline';
import {SFX} from './scenes';

const MUSIC: [number, number, string][] = [
  [0, 5, 'drone'], [5, 30, 'story'], [30, 55, 'comedy'], [55, 90, 'flute'],
  [90, 110, 'drone'], [110, 135, 'flute'], [135, 150, 'victory'],
];

export const Sound: React.FC<{reel: number; lines: Line[]}> = ({reel, lines}) => {
  const {fps} = useVideoConfig();
  const ramp = 0.25 * fps;
  const duck = (f: number) => {
    const d = Math.min(...lines.map((l) => (f < l.from ? l.from - f : f > l.from + l.frames ? f - l.from - l.frames : 0)));
    return interpolate(d, [0, ramp], [0.12, 0.45], {extrapolateRight: 'clamp'});
  };
  return <>
    {lines.map((l) => (
      <Sequence key={l.number} from={l.from} durationInFrames={l.frames}>
        <Audio src={staticFile(l.audio)} />
      </Sequence>
    ))}
    {MUSIC.map(([a, b, name]) => (
      <Sequence key={a} from={a * fps} durationInFrames={(b - a) * fps}>
        <Audio loop src={staticFile(`audio/${name}.wav`)}
          volume={(f) => duck(a * fps + f) * Math.max(0, Math.min(1, f / ramp, ((b - a) * fps - f) / ramp))} />
      </Sequence>
    ))}
    {SFX[reel].map(([n, name]) => (
      <Sequence key={`${n}-${name}`} from={Math.max(0, lines[n - 1].from - Math.round(0.2 * fps))}>
        <Audio src={staticFile(`audio/${name}.wav`)} volume={0.35} />
      </Sequence>
    ))}
  </>;
};