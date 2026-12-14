import {Spec, metrics} from '../characters/specs';
import {Arm, Pose, defaultPose} from '../characters/Body';
import {Action} from './direct';
import {Gesture} from './tags';

/** Two-bone IK: hand target -> shoulder and elbow angles */
const reach = (s: Spec, dir: 1 | -1, tx: number, ty: number): Arm => {
  const m = metrics(s);
  const a = m.h * 0.165, b = m.h * 0.15;
  const x = dir * (tx - dir * m.w * 0.78), y = ty - (m.shoulderY + m.w * 0.11);
  const d = Math.min(a + b - 0.1, Math.max(Math.abs(a - b) + 0.1, Math.hypot(x, y)));
  const clamp = (v: number) => Math.max(-1, Math.min(1, v));
  const alpha = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d)));
  const inner = Math.acos(clamp((a * a + b * b - d * d) / (2 * a * b)));
  const deg = 180 / Math.PI;
  return [(Math.atan2(x, y) + alpha) * deg, -(Math.PI - inner) * deg];
};

export const poseFor = (s: Spec, action: Action, gesture: Gesture | null, t: number, beat: number): Pose => {
  const m = metrics(s), h = m.h;
  const sy = m.shoulderY, head = m.headY + (s.hunch ?? 0);
  const L = (x: number, y: number) => reach(s, -1, x * h, y);
  const R = (x: number, y: number) => reach(s, 1, x * h, y);
  const base = defaultPose(s);
  const wave = Math.sin(t * Math.PI * 2);

  switch (action) {
    case 'walk': return {left: [8 + wave * 16, 8], right: [8 - wave * 16, 8]};
    case 'write': return {left: L(-0.02, sy + h * 0.2), right: R(0.03 + Math.sin(t * 11) * 0.012, sy + h * 0.17)};
    case 'cook': return {left: L(-0.08, sy + h * 0.24), right: R(0.08 + Math.cos(t * 4) * 0.04, sy + h * 0.22 + Math.sin(t * 4) * h * 0.02)};
    case 'row': return {left: L(0.0 + wave * 0.05, sy + h * 0.17), right: R(0.12 + wave * 0.05, sy + h * 0.14)};
    case 'carry': return {left: L(-0.09, sy + h * 0.2), right: R(0.09, sy + h * 0.2)};
    case 'hug': return {left: L(0.07, sy + h * 0.1), right: R(-0.07, sy + h * 0.13)};
    case 'wipe': return {left: base.left, right: R(0.045 + Math.sin(t * 7) * 0.012, head)};
    default: break;
  }
  const lift = beat * h * 0.035;
  switch (gesture) {
    case 'talk': return {left: base.left, right: R(0.17, sy + h * 0.17 - lift)};
    case 'laugh': return {left: L(-0.04, sy + h * 0.2), right: R(0.05, head + m.r * 0.9)};
    case 'whisper': return {left: base.left, right: R(0.06, head + m.r * 0.7)};
    case 'cough': return {left: base.left, right: R(0.02, head + m.r * 0.9)};
    case 'shout': return {left: L(-0.2, sy - h * 0.02), right: R(0.2, sy - h * 0.02)};
    case 'gasp': return {left: L(-0.07, sy + h * 0.07), right: R(0.07, sy + h * 0.07)};
    case 'think': return {left: L(0.02, sy + h * 0.17), right: R(0.02, head + m.r * 1.15)};
    case 'pride': return {left: base.left, right: R(0.0, sy + h * 0.1 - lift)};
    case 'cry': return {left: base.left, right: R(0.045, head)};
    default: return base;
  }
};