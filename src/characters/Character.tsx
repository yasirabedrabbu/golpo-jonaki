import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Spec, metrics} from './specs';
import {Head, HairBack, View, YAW} from './Head';
import {ArmRig, Legs, Torso, Support, Vehicle, Pose, defaultPose} from './Body';
import {EMOTIONS, Emotion, MouthShape} from './mouth';
import {SeatedLegs, ActionProps} from './Props';
import type {Action} from '../anim/direct';

export type CharacterProps = {
  s: Spec; uid: string; view?: View; emotion?: Emotion | (typeof EMOTIONS)[Emotion];
  mouth?: MouthShape; pose?: Pose; gaze?: number; action?: Action; seated?: boolean;
  lean?: number; nod?: number; dy?: number;
};

export const Character: React.FC<CharacterProps> = ({
  s, uid, view = 'front', emotion = 'neutral', mouth = 'X', pose, gaze = 0,
  action = 'idle', seated = false, lean = 0, nod = 0, dy = 0,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const m = metrics(s);
  const seed = [...s.id].reduce((a, c) => a + c.charCodeAt(0), 0);
  const t = frame / fps + (seed % 17);
  const breath = Math.sin((t * Math.PI * 2) / 3.6);
  const sway = Math.sin((t * Math.PI * 2) / 6.5);
  const cycle = t % (2.8 + (seed % 5) * 0.25);
  const blink = cycle < 0.16 ? Math.sin((cycle / 0.16) * Math.PI) : 0;

  const walking = action === 'walk';
  const yaw = YAW[view], side = view === 'side';
  const narrow = 1 - yaw * 0.36;
  const p = pose ?? defaultPose(s);
  const sx = m.w * narrow * (side ? 0.1 : 0.94);
  const drop = seated ? m.h * 0.2 : 0;
  const bob = walking ? -Math.abs(Math.sin((frame / fps) * Math.PI * 2)) * m.h * 0.012 : 0;
  const left = <ArmRig s={s} m={m} x={-sx} dir={-1} arm={p.left} held={false} />;
  const right = <ArmRig s={s} m={m} x={sx} dir={1} arm={p.right} held={action === 'idle'} />;

  return (
    <g>
      <ellipse rx={m.w * 1.25} ry={m.h * 0.018} fill="#00000035" />
      <Vehicle s={s} m={m} />
      <Support s={s} m={m} />
      {!seated && <Legs s={s} m={m} narrow={narrow} side={side} swing={walking ? Math.sin((frame / fps) * Math.PI * 2) * 14 : 0} />}
      {seated && <SeatedLegs s={s} />}
      <g transform={`translate(0,${drop + dy + bob}) rotate(${(s.hunch ?? 0) * yaw + lean + sway * 0.5},0,${m.hipY}) translate(0,${-breath * 1.8})`}>
        <g transform={`translate(0,${m.headY + (s.hunch ?? 0)}) rotate(${sway * 1.4 + nod})`}>
          <HairBack s={s} r={m.r} view={view} />
        </g>
        {view !== 'front' && left}
        <rect x={-m.w * 0.22} y={m.neckY - m.r * 0.3} width={m.w * 0.44} height={m.r * 0.8} fill={s.skin} />
        <Torso s={s} m={m} narrow={narrow} />
        {view === 'front' && left}
        <g transform={`translate(${yaw * m.r * 0.15},${m.headY + (s.hunch ?? 0)}) rotate(${sway * 1.4 + breath * 0.5 + nod})`}>
          <Head s={s} r={m.r} view={view} emotion={emotion} mouth={mouth} blink={blink} gaze={gaze} uid={uid} />
        </g>
        <ActionProps s={s} action={action} t={frame / fps} />
        {right}
      </g>
    </g>
  );
};