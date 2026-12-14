import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {SPECS, metrics} from './characters/specs';
import {Character} from './characters/Character';
import {EMOTIONS, Emotion, MOUTH_SHAPES} from './characters/mouth';
import {fontFamily, theme} from './theme';

const Label: React.FC<{children: React.ReactNode; size?: number}> = ({children, size = 30}) => (
  <div style={{fontSize: size, fontWeight: 700, textAlign: 'center'}}>{children}</div>
);

const base: React.CSSProperties = {backgroundColor: theme.bg, color: theme.ink, fontFamily, padding: 30};

/** One character per second: three views, six emotions, nine mouth shapes */
export const CharacterSheet: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = SPECS[Math.min(SPECS.length - 1, Math.floor(frame / fps))];
  const {r, headY} = metrics(s);
  const crop = `${-r * 1.7} ${headY + (s.hunch ?? 0) - r * 1.7} ${r * 3.4} ${r * 3.9}`;
  return (
    <AbsoluteFill style={base}>
      <Label size={60}>{s.name} · {s.age}</Label>
      <div style={{display: 'flex'}}>
        {(['front', 'quarter', 'side'] as const).map((view) => (
          <div key={view} style={{width: 340}}>
            <svg width={340} height={760} viewBox="-190 -780 380 800">
              <Character s={s} uid={`v-${view}`} view={view} />
            </svg>
            <Label>{view}</Label>
          </div>
        ))}
      </div>
      <div style={{display: 'flex', flexWrap: 'wrap'}}>
        {(Object.keys(EMOTIONS) as Emotion[]).map((e) => (
          <div key={e} style={{width: 340, background: theme.card, border: `5px solid ${theme.bg}`}}>
            <svg width={330} height={280} viewBox={crop}><Character s={s} uid={`e-${e}`} emotion={e} /></svg>
            <Label size={24}>{e}</Label>
          </div>
        ))}
      </div>
      <div style={{display: 'flex', marginTop: 20}}>
        {MOUTH_SHAPES.map((shape) => (
          <div key={shape} style={{width: 113}}>
            <svg width={113} height={130} viewBox={crop}><Character s={s} uid={`m-${shape}`} mouth={shape} /></svg>
            <Label size={24}>{shape}</Label>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const Lineup: React.FC = () => (
  <AbsoluteFill style={{...base, display: 'flex', flexDirection: 'row', flexWrap: 'wrap', alignContent: 'flex-start'}}>
    {SPECS.map((s) => (
      <div key={s.id} style={{width: 170}}>
        <svg width={170} height={232} viewBox="-270 -780 540 800"><Character s={s} uid={`l-${s.id}`} /></svg>
        <Label size={22}>{s.name}</Label>
      </div>
    ))}
  </AbsoluteFill>
);

export const FontCheck: React.FC = () => (
  <AbsoluteFill style={{...base, justifyContent: 'center', gap: 40}}>
    <Label size={90}>গল্প জোনাকি</Label>
    <Label size={70}>ক্ষ জ্ঞ ঞ্চ ন্ত্র স্ত্র ষ্ণ হ্ম ক্ত ঙ্গ</Label>
    <Label size={60}>মুক্তিযুদ্ধ, স্বাধীনতা, বিদ্বান, আল্লাহ</Label>
    <Label size={60}>শিক্ষক বললেন, “লেখা থামিও না।”</Label>
  </AbsoluteFill>
);