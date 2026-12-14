import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {Actor} from './anim/Actor';
import {Line} from './anim/timeline';

export type TestProps = {lines: Line[]};

export const TestClip: React.FC<TestProps> = ({lines}) => (
  <AbsoluteFill>
    <svg viewBox="0 0 1080 1920">
      <rect width={1080} height={1920} fill="#f1d9a8" />
      <rect y={1450} width={1080} height={470} fill="#b98b5e" />
      <Actor id="mitu" reel={1} lines={lines} x={300} />
      <Actor id="dadu" reel={1} lines={lines} x={770} flip seated />
    </svg>
    {lines.map((l) => (
      <Sequence key={l.number} from={l.from} durationInFrames={l.frames}>
        <Audio src={staticFile(l.audio)} />
      </Sequence>
    ))}
  </AbsoluteFill>
);