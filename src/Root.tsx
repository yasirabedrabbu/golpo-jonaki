import React from 'react';
import {Composition} from 'remotion';
import {CharacterSheet, Lineup, FontCheck} from './Sheets';
import {SPECS} from './characters/specs';
import {TestClip} from './TestClip';
import {loadLines} from './anim/timeline';
import {Reel} from './reel/Reel';
import {loadReel, TOTAL} from './reel/timing';

const size = {width: 1080, height: 1920, fps: 60};

export const Root: React.FC = () => (
  <>
    <Composition id="CharacterSheet" component={CharacterSheet} durationInFrames={SPECS.length * 60} {...size} />
    <Composition id="Lineup" component={Lineup} durationInFrames={360} {...size} />
    <Composition id="FontCheck" component={FontCheck} durationInFrames={60} {...size} />
    <Composition id="TestClip" component={TestClip} durationInFrames={900} {...size}
      defaultProps={{lines: []}}
      calculateMetadata={async () => ({props: {lines: await loadLines(1, [1, 2, 4, 42], 60)}})} />
    {Array.from({length: 12}, (_, i) => i + 1).map((n) => (
      <Composition key={n} id={`Reel-${String(n).padStart(2, '0')}`} component={Reel}
        durationInFrames={TOTAL * 60} {...size}
        defaultProps={{reel: n, title: '', lines: []}}
        calculateMetadata={async () => ({props: await loadReel(n, 60)})} />
    ))}
  </>
);