import React from 'react';
import {AbsoluteFill, random, useCurrentFrame, useVideoConfig} from 'remotion';

const many = (n: number) => Array.from({length: n}, (_, i) => i);

/** Two layers of slanted rain in screen space (not affected by the camera). */
export const Rain: React.FC<{opacity?: number}> = ({opacity = 1}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const layer = (n: number, speed: number, len: number, w: number, a: number, tag: string) =>
    many(n).map((i) => {
      const y = ((random(`${tag}y${i}`) * 2200 + t * speed) % 2200) - 140;
      const x = random(`${tag}x${i}`) * 1400 - 120 - y * 0.16;
      return <path key={`${tag}${i}`} d={`M${x},${y} l${-len * 0.16},${len}`} stroke={`rgba(214,230,255,${a})`} strokeWidth={w} strokeLinecap="round" />;
    });
  return (
    <AbsoluteFill style={{opacity, pointerEvents: 'none'}}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%">
        {layer(90, 1500, 46, 2.5, 0.38, 'f')}
        {layer(60, 2300, 90, 4, 0.55, 'n')}
      </svg>
    </AbsoluteFill>
  );
};

/** Double flash plus a jagged bolt. times = frames. */
export const Lightning: React.FC<{times: number[]}> = ({times}) => {
  const frame = useCurrentFrame();
  let a = 0, hit = -1;
  times.forEach((T, i) => {
    const d = frame - T;
    if (d < 0 || d > 30) return;
    const v = d < 8 ? 0.9 * (1 - d / 8) : d >= 9 && d < 20 ? 0.5 * (1 - (d - 9) / 11) : 0;
    if (v > a) { a = v; hit = i; }
  });
  if (a <= 0) return null;
  const seed = times[hit];
  let x = 200 + random(`bx${seed}`) * 680, y = 0;
  let path = `M${x},${y}`;
  for (let k = 0; k < 9; k++) {
    x += (random(`bj${seed}${k}`) - 0.5) * 120;
    y += 90 + random(`bk${seed}${k}`) * 70;
    path += ` L${x},${y}`;
  }
  const bolt = frame - times[hit] < 6;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{backgroundColor: '#dfe9ff', opacity: a * 0.75}} />
      {bolt && <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position: 'absolute'}}>
        <path d={path} stroke="#fff" strokeWidth={9} fill="none" strokeLinejoin="bevel" opacity={0.9} />
        <path d={path} stroke="#bcd4ff" strokeWidth={24} fill="none" opacity={0.3} />
      </svg>}
    </AbsoluteFill>
  );
};

/** the "জোনাকি" itself: slow glowing fireflies */
export const Fireflies: React.FC<{count?: number; opacity?: number}> = ({count = 22, opacity = 1}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{opacity, pointerEvents: 'none'}}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%">
        <defs>
          <radialGradient id="ff"><stop offset="0" stopColor="#e6ff8a" stopOpacity={0.9} /><stop offset="1" stopColor="#e6ff8a" stopOpacity={0} /></radialGradient>
        </defs>
        {many(count).map((i) => {
          const bx = random(`fx${i}`) * 1080, by = 700 + random(`fy${i}`) * 1000;
          const x = bx + Math.sin(t * 0.45 + i * 1.7) * 70, y = by + Math.cos(t * 0.37 + i * 2.3) * 55 - ((t * 12 + i * 40) % 120);
          const p = Math.max(0, Math.sin(t * 1.9 + i * 2.1)) ** 2;
          return <g key={i} transform={`translate(${x},${y})`} opacity={0.15 + 0.85 * p}>
            <circle r={26} fill="url(#ff)" /><circle r={4.5} fill="#f6ffc2" />
          </g>;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** cinema bars for the emotional twist: amount 0..1 */
export const Letterbox: React.FC<{amount: number}> = ({amount}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 150 * amount, backgroundColor: '#000'}} />
    <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: 150 * amount, backgroundColor: '#000'}} />
  </AbsoluteFill>
);