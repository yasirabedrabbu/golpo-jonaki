import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Actor} from '../anim/Actor';
import {fontFamily} from '../theme';
import {SCENES, CTA} from './scenes';
import {Background, Foreground} from './Background';
import {Captions} from './Captions';
import {Sound} from './Sound';
import {ReelData, TOTAL, OUTRO} from './timing';

const LAYOUT: Record<number, {xs: number[]; scale: number}> = {
  1: {xs: [540], scale: 1.5}, 2: {xs: [300, 780], scale: 1.45},
  3: {xs: [220, 540, 860], scale: 1.15}, 4: {xs: [160, 410, 660, 920], scale: 0.95},
};
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const Reel: React.FC<ReelData> = ({reel, title, lines}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (!lines.length) return null;

  const scenes = SCENES[reel];
  const starts = scenes.map((s, i) => (i === 0 ? 0 : lines[s.start - 1].from - Math.round(0.3 * fps)));
  const si = starts.reduce((a, f, i) => (frame >= f ? i : a), 0);
  const scene = scenes[si];
  const end = starts[si + 1] ?? TOTAL * fps;
  const {xs, scale} = LAYOUT[scene.cast.length];

  // camera: ease from the previous shot to the current speaker
  const li = lines.reduce((a, l, i) => (frame >= l.from ? i : a), 0);
  const shot = (i: number) => {
    const l = lines[i];
    if (!l || l.from < starts[si]) return {x: 540, z: 1};
    const c = scene.cast.indexOf(l.id);
    return c < 0 ? {x: 540, z: 1} : {x: 540 + (xs[c] - 540) * 0.45, z: l.number % 3 === 0 ? 1.22 : 1.1};
  };
  const k = interpolate(frame - lines[li].from, [0, 0.8 * fps], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const a = shot(li - 1), b = shot(li);
  const drift = interpolate(frame, [starts[si], end], [0, 0.04], clamp);
  const x = a.x + (b.x - a.x) * k, z = a.z + (b.z - a.z) * k + drift;

  const fade = Math.max(
    si > 0 ? interpolate(frame - starts[si], [0, 0.25 * fps], [1, 0], clamp) : 0,
    si < scenes.length - 1 ? interpolate(end - frame, [0, 0.25 * fps], [1, 0], clamp) : 0,
  );
  const introOpacity = interpolate(frame, [0, 0.2 * fps, 2.5 * fps, 3 * fps], [0, 1, 1, 0], clamp);
  const outro = interpolate(frame, [(TOTAL - OUTRO) * fps, (TOTAL - OUTRO + 0.6) * fps], [0, 1], clamp);
  const text: React.CSSProperties = {fontFamily, fontWeight: 700, color: '#fff', textAlign: 'center', padding: 80, lineHeight: 1.5, textShadow: '0 4px 20px #000'};

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <AbsoluteFill style={{filter: scene.past ? 'sepia(0.35) saturate(0.85)' : 'saturate(1.12)'}}>
        <svg viewBox="0 0 1080 1920">
          <g transform={`translate(540,1150) scale(${z}) translate(${-x},-1150)`}>
            <Background scene={scene} cam={x - 540} />
            <g style={{filter: scene.time === 'night' ? 'brightness(0.78)' : scene.time === 'evening' ? 'sepia(0.15)' : undefined}}>
              {scene.cast.map((id, i) => (
                <Actor key={`${si}-${id}`} id={id} reel={reel} lines={lines} x={xs[i]} scale={scale}
                  flip={xs[i] > 540} seated={scene.seated?.includes(id)} />
              ))}
            </g>
          </g>
          <Foreground scene={scene} />
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, #0007 100%)'}} />
      <AbsoluteFill style={{backgroundColor: '#000', opacity: fade}} />
      <Captions reel={reel} lines={lines} />
      <div style={{...text, position: 'absolute', top: 200, width: '100%', boxSizing: 'border-box', fontSize: 92, opacity: introOpacity}}>
        <div style={{fontSize: 46, color: '#ffd83d'}}>গল্প জোনাকি</div>{title}
      </div>
      <AbsoluteFill style={{justifyContent: 'center', backgroundColor: '#07101fe0', opacity: outro}}>
        <div style={{...text, fontSize: 70}}>{CTA[reel]}<div style={{fontSize: 50, color: '#ffd83d', marginTop: 60}}>গল্প জোনাকি</div></div>
      </AbsoluteFill>
      <Sound reel={reel} lines={lines} />
    </AbsoluteFill>
  );
};