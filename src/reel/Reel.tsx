import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Actor} from '../anim/Actor';
import {readTags} from '../anim/tags';
import {getSpec, metrics} from '../characters/specs';
import {fontFamily} from '../theme';
import {SCENES, CTA} from './scenes';
import {Background, Foreground} from './Background';
import {Captions} from './Captions';
import {Sound} from './Sound';
import {Fireflies, Letterbox, Lightning, Rain} from './Vfx';
import {TR, TWIST, lightningFrames, sceneStarts, transitionBetween} from './fx';
import {ReelData, TOTAL, OUTRO} from './timing';

const LAYOUT: Record<number, {xs: number[]; scale: number}> = {
  1: {xs: [540], scale: 1.5}, 2: {xs: [300, 780], scale: 1.45},
  3: {xs: [220, 540, 860], scale: 1.15}, 4: {xs: [160, 410, 660, 920], scale: 0.95},
};
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const io = Easing.inOut(Easing.cubic);

type Shot = {x: number; y: number; z: number};

export const Reel: React.FC<ReelData> = ({reel, title, lines}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (!lines.length) return null;

  const sec = frame / fps;
  const scenes = SCENES[reel];
  const starts = sceneStarts(reel, lines, fps);
  const si = starts.reduce((a, f, i) => (frame >= f ? i : a), 0);
  const scene = scenes[si];
  const end = starts[si + 1] ?? TOTAL * fps;
  const {xs, scale} = LAYOUT[scene.cast.length];
  const twist = sec >= TWIST[0] && sec <= TWIST[1];

  // ---------- camera ----------
  const wide: Shot = {x: 540, y: 1150, z: 1};
  const shot = (n: number): Shot => {
    const l = lines[n];
    if (!l || l.from < starts[si]) return wide;
    const c = scene.cast.indexOf(l.id);
    if (c < 0) return {x: 540, y: 1150, z: 1.04};
    const tags = readTags(l.emotions);
    const m = metrics(getSpec(l.id));
    const g = tags.gesture;
    let z = g === 'cry' || g === 'sigh' || g === 'think' || g === 'pride' ? 1.42
      : g === 'shout' || g === 'gasp' ? 1.3 : g === 'laugh' ? 1.2 : 1.16;
    if (l.number % 5 === 0 && scene.cast.length > 1) z = 1.02; // breathe back out to the two-shot
    const sec0 = l.from / fps;
    if (sec0 >= TWIST[0] && sec0 <= TWIST[1]) z *= 1.1;
    const sp = getSpec(l.id);
    const faceY = 1600 + scale * (m.headY + m.r * 0.4 + (scene.seated?.includes(l.id) ? m.h * 0.2 : 0) + (sp.hunch ?? 0));
    const k = Math.min(1, Math.max(0, (z - 1) / 0.4));
    const cx = z <= 1.05 ? 540 + (xs[c] - 540) * 0.3 : 540 + (xs[c] - 540) * (0.3 + 0.6 * k);
    return {x: cx, y: 1150 + (faceY - 1150) * k, z};
  };
  const li = lines.reduce((a, l, i) => (frame >= l.from ? i : a), 0);
  const cur = lines[li];
  const moveSecs = twist ? 1.5 : 0.8;
  const k = interpolate(frame - cur.from, [0, moveSecs * fps], [0, 1], {...clamp, easing: io});
  const A = shot(li - 1), B = shot(li);
  const push = interpolate(frame, [cur.from, cur.from + cur.frames], [0, twist ? 0.08 : 0.05], clamp);
  const drift = interpolate(frame, [starts[si], end], [0, 0.04], clamp);
  let z = A.z + (B.z - A.z) * k + push + drift;
  let cx = A.x + (B.x - A.x) * k;
  let cy = A.y + (B.y - A.y) * k;

  const flashes = lightningFrames(reel, lines, fps);
  const sinceFlash = flashes.reduce((a, f) => (frame >= f && frame - f < 14 ? frame - f : a), 99);
  const tg = cur ? readTags(cur.emotions).gesture : 'talk';
  const sinceLine = (frame - cur.from) / fps;
  const shake = (sinceFlash < 14 ? 9 * (1 - sinceFlash / 14) : 0) + (tg === 'shout' && sinceLine < 0.5 ? 6 * (1 - sinceLine / 0.5) : 0);
  cx += Math.sin(frame * 2.3) * shake; cy += Math.cos(frame * 2.9) * shake;
  cy = Math.min(1920 - 960 / z, Math.max(960 / z, cy));

  // ---------- transitions ----------
  const outP = si < scenes.length - 1 ? interpolate(end - frame, [0, TR * fps], [1, 0], clamp) : 0;
  const inP = si > 0 ? interpolate(frame - starts[si], [0, TR * fps], [1, 0], clamp) : 0;
  const p = Math.max(outP, inP), outgoing = outP > inP;
  const kind = p > 0 ? (outgoing ? transitionBetween(scene, scenes[si + 1]) : transitionBetween(scenes[si - 1], scene)) : 'fade';
  const ease = Easing.in(Easing.cubic)(p);
  const stage: React.CSSProperties = {};
  if (kind === 'whip' && p > 0) { stage.transform = `translateX(${(outgoing ? -1 : 1) * ease * 1100}px)`; stage.filter = `blur(${ease * 22}px)`; }
  if (kind === 'iris' && p > 0) stage.clipPath = `circle(${(1 - ease) * 85}% at 50% 58%)`;
  if (kind === 'wash' && p > 0) stage.filter = `blur(${ease * 12}px) brightness(${1 + ease * 0.5})`;
  const overlay = kind === 'fade' || kind === 'iris' || kind === 'whip' ? '#000' : kind === 'flash' ? '#e6efff' : '#fff2d6';
  const overlayA = kind === 'iris' || kind === 'whip' ? 0 : kind === 'fade' ? ease : kind === 'wash' ? ease * 0.95 : ease * ease;

  // ---------- mood ----------
  const past = scene.past;
  const outdoor = scene.place !== 'room' && scene.place !== 'school';
  const letter = interpolate(sec, [TWIST[0], TWIST[0] + 2, TWIST[1] - 2, TWIST[1]], [0, 1, 1, 0], clamp);
  const flicker = past ? 0.97 + 0.03 * Math.sin(frame * 0.9) * Math.sin(frame * 0.37) : 1;

  const introOpacity = interpolate(frame, [0, 0.2 * fps, 2.5 * fps, 3 * fps], [0, 1, 1, 0], clamp);
  const introPop = spring({frame, fps, config: {damping: 14}});
  const outro = interpolate(frame, [(TOTAL - OUTRO) * fps, (TOTAL - OUTRO + 0.6) * fps], [0, 1], clamp);
  const text: React.CSSProperties = {fontFamily, fontWeight: 700, color: '#fff', textAlign: 'center', padding: 80, lineHeight: 1.5, textShadow: '0 4px 20px #000'};

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <AbsoluteFill style={stage}>
        <AbsoluteFill style={{filter: past ? `sepia(0.5) saturate(0.8) contrast(1.05) brightness(${flicker})` : 'saturate(1.12)'}}>
          <svg viewBox="0 0 1080 1920">
            <g transform={`translate(540,960) scale(${z}) translate(${-cx},${-cy})`}>
              <Background scene={scene} cam={cx - 540} />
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
        {scene.rain && <AbsoluteFill style={{backgroundColor: '#14233f', opacity: 0.2}} />}
        {scene.rain && <Rain />}
        {outdoor && (scene.time === 'night' || scene.time === 'evening' || scene.time === 'dawn') && <Fireflies count={scene.time === 'night' ? 26 : 14} opacity={0.9} />}
        <Lightning times={flashes} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at center, transparent ${twist ? 38 : 52}%, #000${twist ? 'b' : '8'}0 100%)`}} />
      {past && <AbsoluteFill style={{background: 'linear-gradient(#ffd89a22, #6b3f1a33)', mixBlendMode: 'multiply'}} />}
      <AbsoluteFill style={{backgroundColor: overlay, opacity: overlayA}} />
      <Letterbox amount={letter} />
      <Captions reel={reel} lines={lines} />
      <AbsoluteFill style={{background: 'linear-gradient(#000000aa, transparent 22%)', opacity: introOpacity}} />
      <div style={{...text, position: 'absolute', top: 200, width: '100%', boxSizing: 'border-box', fontSize: 92, opacity: introOpacity, transform: `scale(${0.85 + 0.15 * introPop})`}}>
        <div style={{fontSize: 46, color: '#ffd83d'}}>গল্প জোনাকি</div>{title}
      </div>
      <AbsoluteFill style={{justifyContent: 'center', backgroundColor: '#07101fe0', opacity: outro}}>
        <Fireflies count={30} opacity={outro} />
        <div style={{...text, fontSize: 70}}>{CTA[reel]}<div style={{fontSize: 50, color: '#ffd83d', marginTop: 60}}>গল্প জোনাকি</div></div>
      </AbsoluteFill>
      <Sound reel={reel} lines={lines} />
    </AbsoluteFill>
  );
};