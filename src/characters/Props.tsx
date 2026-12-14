import React from 'react';
import {Spec, metrics} from './specs';
import {Action} from '../anim/direct';

export const SeatedLegs: React.FC<{s: Spec}> = ({s}) => {
  const {w, h, hipY} = metrics(s);
  const y = hipY + h * 0.2;
  return <g>
    <path d={`M${-w * 1.3},${y + 25} h${w * 2.6} M${-w},${y + 25} V0 M${w},${y + 25} V0`} stroke="#7a5230" strokeWidth={18} />
    {[-1, 1].map((d) => <g key={d}>
      <path d={`M${d * w * 0.6},${y + 30} V${-h * 0.02}`} stroke={s.bottom === 'shorts' ? s.skin : s.bottomColor} strokeWidth={w * 0.5} strokeLinecap="round" />
      <ellipse cx={d * w * 0.65} cy={-h * 0.012} rx={h * 0.04} ry={h * 0.016} fill={s.shoes ?? s.skin} />
    </g>)}
    <path d={`M${-w * 0.9},${y - 25} Q0,${y - 45} ${w * 0.9},${y - 25} L${w},${y + 35} Q0,${y + 65} ${-w},${y + 35}Z`} fill={s.bottomColor} stroke="#0003" strokeWidth={3} />
  </g>;
};

export const ActionProps: React.FC<{s: Spec; action: Action; t: number}> = ({s, action, t}) => {
  const {h, w, shoulderY: y} = metrics(s);
  if (action === 'write') return <g>
    <rect x={-w * 0.8} y={y + h * 0.17} width={w * 1.5} height={h * 0.075} rx={6} fill="#fdf8ea" stroke="#9b3b2f" strokeWidth={5} />
    <path d={`M${h * 0.03 + Math.sin(t * 11) * h * 0.012},${y + h * 0.18} l${h * 0.035},${-h * 0.055}`} stroke="#e8a317" strokeWidth={8} />
  </g>;
  if (action === 'cook') return <g>
    <path d={`M${-w},${y + h * 0.24} q${w},${h * 0.16} ${w * 2},0Z`} fill="#8b4a2b" stroke="#5a2c17" strokeWidth={5} />
    {[0, 1, 2].map((i) => <circle key={i} cx={(i - 1) * 24 + Math.sin(t * 3 + i) * 10} cy={y + h * 0.22 - ((t * 45 + i * 30) % 90)} r={12} fill="#ffffff66" />)}
  </g>;
  if (action === 'row') return <path transform={`rotate(${Math.sin(t * Math.PI * 2) * 9},0,${y + h * 0.16})`}
    d={`M${h * 0.2},${y + h * 0.08} L${-h * 0.22},${y + h * 0.42} l-28,45 l45,-25Z`} stroke="#8a5a33" strokeWidth={14} fill="#8a5a33" />;
  if (action === 'carry') return <g>
    <path d={`M${-w * 1.1},${y + h * 0.18} h${w * 2.2} l${-w * 0.3},${h * 0.12} h${-w * 1.6}Z`} fill="#b9853f" stroke="#70481c" strokeWidth={5} />
    {[-0.6, -0.2, 0.2, 0.6].map((f) => <ellipse key={f} cx={f * w} cy={y + h * 0.17} rx={w * 0.2} ry={w * 0.25} fill="#f3e6cf" />)}
  </g>;
  return null;
};