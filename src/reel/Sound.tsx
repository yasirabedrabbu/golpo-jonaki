import React from 'react';
import {Audio, Sequence, staticFile, useVideoConfig, interpolate} from 'remotion';
import {Line} from '../anim/timeline';
import {readTags} from '../anim/tags';
import {SCENES, SFX} from './scenes';
import {COMIC, TR, lightningFrames, sceneStarts, transitionBetween} from './fx';

// everything under the voice stays quiet
const MUSIC_GAIN = 0.3;
const SFX_GAIN = 0.6;
const MUTED = new Set<string>(['drone', 'crickets']); // constant hiss/hum: never played

const MUSIC: [number, number, string][] = [
  [0, 5, 'drone'], [5, 30, 'story'], [30, 55, 'comedy'], [55, 90, 'flute'],
  [90, 110, 'drone'], [110, 135, 'flute'], [135, 150, 'victory'],
];

export const Sound: React.FC<{reel: number; lines: Line[]}> = ({reel, lines}) => {
  const {fps} = useVideoConfig();
  const ramp = 0.25 * fps;
  const scenes = SCENES[reel];
  const starts = sceneStarts(reel, lines, fps);

  const duck = (f: number) => {
    const d = Math.min(...lines.map((l) => (f < l.from ? l.from - f : f > l.from + l.frames ? f - l.from - l.frames : 0)));
    return interpolate(d, [0, ramp], [0.1, 0.4], {extrapolateRight: 'clamp'});
  };

  const bumps: {at: number; file: string; vol: number; key: string}[] = [];
  lightningFrames(reel, lines, fps).forEach((f) => bumps.push({at: f + Math.round(0.25 * fps), file: 'thunder', vol: 0.5, key: `th${f}`}));
  scenes.forEach((s, i) => {
    if (i === 0) return;
    const kind = transitionBetween(scenes[i - 1], s);
    if (kind === 'whip' || kind === 'wash') bumps.push({at: starts[i] - Math.round(TR * fps), file: 'whoosh', vol: 0.4, key: `wh${i}`});
  });
  lines.forEach((l) => {
    if (!COMIC.has(l.id)) return;
    const t = readTags(l.emotions);
    if (t.gesture === 'gasp' || t.gesture === 'shout' || t.emotion === 'surprised') bumps.push({at: l.from + Math.round(0.08 * fps), file: 'boing', vol: 0.3, key: `bo${l.number}`});
  });

  return <>
    {lines.map((l) => (
      <Sequence key={l.number} from={l.from} durationInFrames={l.frames}>
        <Audio src={staticFile(l.audio)} />
      </Sequence>
    ))}
    {MUSIC.filter(([, , name]) => !MUTED.has(name)).map(([a, b, name]) => (
      <Sequence key={a} from={a * fps} durationInFrames={(b - a) * fps}>
        <Audio loop src={staticFile(`audio/${name}.wav`)}
          volume={(f) => MUSIC_GAIN * duck(a * fps + f) * Math.max(0, Math.min(1, f / ramp, ((b - a) * fps - f) / ramp))} />
      </Sequence>
    ))}
    {scenes.map((s, i) => s.rain ? (
      <Sequence key={`rain${i}`} from={starts[i]} durationInFrames={(starts[i + 1] ?? 150 * fps) - starts[i]}>
        <Audio loop src={staticFile('audio/rain.wav')}
          volume={(f) => MUSIC_GAIN * 0.5 * Math.min(1, f / (fps * 0.8))} />
      </Sequence>
    ) : null)}
    {SFX[reel].filter(([, name]) => !MUTED.has(name)).map(([n, name]) => (
      <Sequence key={`${n}-${name}`} from={Math.max(0, lines[n - 1].from - Math.round(0.2 * fps))}>
        <Audio src={staticFile(`audio/${name}.wav`)} volume={SFX_GAIN * 0.5} />
      </Sequence>
    ))}
    {bumps.map((b) => (
      <Sequence key={b.key} from={Math.max(0, b.at)}>
        <Audio src={staticFile(`audio/${b.file}.wav`)} volume={SFX_GAIN * b.vol} />
      </Sequence>
    ))}
  </>;
};