import React from 'react';
import {Spec, metrics} from './specs';

export type Arm = [shoulder: number, elbow: number];
export type Pose = {left: Arm; right: Arm};
type M = ReturnType<typeof metrics>;

export const defaultPose = (s: Spec): Pose => {
  const x = s.extras ?? [];
  if (x.includes('baby')) return {left: [18, -95], right: [18, -95]};
  if (x.includes('phone') || x.includes('singara')) return {left: [8, 4], right: [25, 105]};
  if (x.some((e) => e === 'lantern' || e === 'doll' || e === 'spatula')) return {left: [8, 4], right: [20, 55]};
  return {left: [9, 6], right: [9, 6]};
};

const Hand: React.FC<{k: number; skin: string}> = ({k, skin}) => (
  <g fill={skin} stroke="#3a150055" strokeWidth={1.5}>
    {[-1.5,-0.5,0.5,1.5].map((i) => (
      <rect key={i} x={i*k*0.24 - k*0.11} y={k*0.45} width={k*0.22} height={k*(Math.abs(i) > 1 ? 0.55 : 0.68)} rx={k*0.11} />
    ))}
    <rect x={-k*0.68} y={k*0.12} width={k*0.24} height={k*0.62} rx={k*0.12} transform={`rotate(28,${-k*0.5},${k*0.2})`} />
    <ellipse cy={k*0.35} rx={k*0.48} ry={k*0.45} />
  </g>
);

const Held: React.FC<{s: Spec; k: number}> = ({s, k}) => {
  const x = s.extras ?? [];
  return <g transform={`translate(0,${k*0.8})`}>
    {x.includes('lantern') && <g>
      <path d={`M${-k*0.5},${k*0.6} Q0,${-k*0.6} ${k*0.5},${k*0.6}`} stroke="#333" strokeWidth={4} fill="none" />
      <circle cy={k*1.4} r={k*1.5} fill="#ffb3302e" />
      <rect x={-k*0.5} y={k*0.7} width={k} height={k*1.3} rx={k*0.4} fill="#ffe29aaa" stroke="#444" strokeWidth={4} />
      <ellipse cy={k*1.45} rx={k*0.16} ry={k*0.35} fill="#ff8a00" />
      <rect x={-k*0.65} y={k*2} width={k*1.3} height={k*0.4} fill="#555" />
    </g>}
    {x.includes('doll') && <g>
      <path d={`M${-k*0.6},${k*1.8} L0,${k*0.4} L${k*0.6},${k*1.8}Z`} fill="#e56b8a" />
      <circle cy={k*0.2} r={k*0.45} fill="#e8bf98" stroke="#3b2a1f" strokeWidth={4} />
    </g>}
    {x.includes('phone') && <rect x={-k*0.4} y={-k*0.8} width={k*0.8} height={k*1.5} rx={5} fill="#181a20" stroke="#8899aa" strokeWidth={3} />}
    {x.includes('spatula') && <g fill="#9a6a3a"><rect x={-4} y={-k*2} width={8} height={k*2.4} rx={4} /><ellipse cy={-k*2.2} rx={k*0.45} ry={k*0.65} /></g>}
    {x.includes('singara') && <path d={`M0,${-k} L${k*0.8},${k*0.3} L${-k*0.8},${k*0.3}Z`} fill="#c8872f" stroke="#7d4e14" strokeWidth={3} />}
  </g>;
};

export const ArmRig: React.FC<{s: Spec; m: M; x: number; dir: 1 | -1; arm: Arm; held: boolean}> = ({s, m, x, dir, arm, held}) => {
  const up = m.h * 0.165, low = m.h * 0.15, th = m.w * 0.36, k = m.h * 0.032;
  const long = ['shirt','panjabi','hoodie','jacket'].includes(s.top);
  const bare = s.top === 'vest';
  const upper = bare ? s.skin : s.topColor;
  return (
    <g transform={`translate(${x},${m.shoulderY + th*0.3}) rotate(${-dir*arm[0]})`}>
      <path d={`M0,0 L0,${up}`} stroke={upper} strokeWidth={th} strokeLinecap="round" />
      <g transform={`translate(0,${up}) rotate(${-dir*arm[1]})`}>
        <path d={`M0,0 L0,${low}`} stroke={long ? s.topColor : s.skin} strokeWidth={th*0.8} strokeLinecap="round" />
        <path d={`M${-th*0.3},${th*0.1} q${th*0.3},${th*0.25} ${th*0.6},0`} stroke="#0003" strokeWidth={3} fill="none" />
        {s.extras?.includes('bangles') && [0,1,2].map((i) => <rect key={i} x={-th*0.42} y={low-14-i*7} width={th*0.84} height={4} rx={2} fill="#e0b03a" />)}
        <g transform={`translate(0,${low}) scale(${dir},1)`}>
          {held && <Held s={s} k={k} />}
          <Hand k={k} skin={s.skin} />
        </g>
      </g>
    </g>
  );
};

export const Legs: React.FC<{s: Spec; m: M; narrow: number; side: boolean; swing?: number}> = ({s, m, narrow, side, swing = 0}) => {
  const {h, hipY} = m, w = m.w * narrow;
  const full = s.bottom === 'trousers';
  const skirt = s.bottom === 'lungi' || s.bottom === 'sari' || s.bottom === 'frock';
  const end = s.bottom === 'frock' ? hipY + h*0.19 : -h*0.05;
  return <g>
    {[-1,1].map((d) => {
      const x = d * w * (side ? 0.16 : 0.45);
      const cloth = full ? -h*0.04 : s.bottom === 'shorts' ? hipY + h*0.17 : s.bottom === 'rolled' ? -h*0.14 : hipY;
      return <g key={d} transform={`rotate(${d * swing},${x},${hipY})`}>
        <path d={`M${x},${hipY} L${x},${-h*0.03}`} stroke={s.skin} strokeWidth={w*0.42} strokeLinecap="round" />
        {!skirt && <path d={`M${x},${hipY} L${x},${cloth}`} stroke={s.bottomColor} strokeWidth={w*0.62} />}
        <path d={`M${x-h*0.022},${-h*0.028} q${h*0.012},${-h*0.022} ${h*0.035},${-h*0.008} l${h*(side?0.05:0.022)},${h*0.022} q${h*0.008},${h*0.016} ${-h*0.012},${h*0.016} l${-h*(side?0.075:0.047)},0Z`} fill={s.shoes ?? s.skin} stroke="#0005" strokeWidth={2} />
        {s.extras?.includes('anklet') && <path d={`M${x-w*0.2},${-h*0.05} h${w*0.4}`} stroke="#d9dde2" strokeWidth={6} strokeDasharray="5 3" />}
      </g>;
    })}
    {skirt && <g>
      <path d={`M${-w*0.82},${hipY-8} L${w*0.82},${hipY-8} L${w*(s.bottom==='frock'?1.35:0.92)},${end} Q0,${end+h*0.018} ${-w*(s.bottom==='frock'?1.35:0.92)},${end}Z`} fill={s.bottomColor} stroke="#0003" strokeWidth={3} />
      {[-0.45,0,0.45].map((f) => <path key={f} d={`M${f*w},${hipY+12} Q${f*w*1.4},${(hipY+end)/2} ${f*w*1.2},${end-6}`} stroke="#0000002e" strokeWidth={4} fill="none" />)}
      {s.check && s.bottom === 'lungi' && <g stroke="#ffffff40" strokeWidth={3}>
        {[0.2,0.4,0.6,0.8].map((t) => <path key={t} d={`M${-w*0.85},${hipY+(end-hipY)*t} h${w*1.7}`} />)}
        {[-0.6,-0.2,0.2,0.6].map((t) => <path key={t} d={`M${w*t},${hipY} V${end}`} />)}
      </g>}
    </g>}
  </g>;
};

export const Torso: React.FC<{s: Spec; m: M; narrow: number}> = ({s, m, narrow}) => {
  const {shoulderY: y, hipY, h} = m, w = m.w * narrow;
  const bottom = s.top === 'panjabi' ? hipY + h*0.15 : hipY + 6;
  const belly = s.build === 'heavy' ? 1.25 : 0.82;
  const shape = `M${-w},${y+14} Q${-w*0.9},${y} ${-w*0.3},${y-6} L${w*0.3},${y-6} Q${w*0.9},${y} ${w},${y+14} Q${w*belly},${(y+hipY)/2+20} ${w*0.86},${bottom} Q0,${bottom+10} ${-w*0.86},${bottom} Q${-w*belly},${(y+hipY)/2+20} ${-w},${y+14}Z`;
  const has = (e: string) => s.extras?.includes(e as never);
  const gamcha = {stroke: '#c0392b', fill: 'none', strokeLinecap: 'round' as const};
  return <g>
    <path d={shape} fill={s.topColor} stroke="#0003" strokeWidth={3} />
    <path d={`M${w*0.35},${y} Q${w*0.95},${y+20} ${w*0.86},${bottom} L${w*0.4},${bottom}Z`} fill="#00000018" />
    <path d={`M${-w*0.55},${hipY-h*0.09} q${w*0.4},14 ${w*0.7},2 M${-w*0.4},${hipY-h*0.045} q${w*0.45},12 ${w*0.9},-4`} stroke="#00000026" strokeWidth={4} fill="none" />
    {['shirt','panjabi','jacket'].includes(s.top) && <g>
      <path d={`M${-w*0.32},${y-6} L0,${y+24} L${w*0.32},${y-6}`} stroke="#0004" strokeWidth={4} fill="none" />
      <path d={`M0,${y+24} V${bottom}`} stroke="#0003" strokeWidth={3} />
      {[1,2,3,4].map((i) => <circle key={i} cy={y+24+i*h*0.038} r={3.5} fill={s.top === 'jacket' ? '#ddd' : '#8a8378'} />)}
    </g>}
    {s.top === 'hoodie' && <path d={`M${-w*0.55},${y} Q0,${y+55} ${w*0.55},${y} M${-12},${y+30} v45 M12,${y+30} v45`} stroke="#0005" strokeWidth={6} fill="none" />}
    {s.top === 'jersey' && <path d={`M${-w*0.85},${y+55} H${w*0.85}`} stroke="#fff" strokeWidth={14} />}
    {s.top === 'sari' && <g>
      <path d={`M${-w},${y+8} L${-w*0.45},${y-2} L${w*0.86},${hipY-18} L${w*0.55},${hipY+6}Z`} fill="#ffffff2e" />
      <path d={`M${-w*0.45},${y-2} L${w*0.86},${hipY-18}`} stroke="#8c6d2f" strokeWidth={7} />
    </g>}
    {s.check && s.top === 'shirt' && <g stroke="#ffffff45" strokeWidth={3}>
      {[1,2,3,4].map((i) => <path key={i} d={`M${-w*0.82},${y+i*h*0.042} h${w*1.64}`} />)}
      {[-0.5,0,0.5].map((t) => <path key={t} d={`M${w*t},${y+8} V${bottom}`} />)}
    </g>}
    {s.torn && <path d={`M${-w*0.5},${hipY-30} l14,-18 l6,20 l14,-6 l-8,20Z`} fill={s.skin} />}
    {has('shawl') && <path d={`M${-w*1.05},${y+6} Q0,${y+h*0.12} ${w*1.05},${y+6} L${w*0.98},${y+h*0.16} Q0,${y+h*0.23} ${-w*0.98},${y+h*0.16}Z`} fill="#8a5a36" stroke="#5e3b22" strokeWidth={4} />}
    {has('gamchaNeck') && <path d={`M${-w*0.45},${y} Q0,${y+38} ${w*0.45},${y} M${-w*0.3},${y+15} v${h*0.14}`} {...gamcha} strokeWidth={16} />}
    {has('gamchaShoulder') && <path d={`M${-w*0.55},${y+h*0.17} L${-w*0.62},${y} L${-w*0.35},${y+h*0.12}`} {...gamcha} strokeWidth={20} />}
    {has('bag') && <g><path d={`M${-w*0.7},${y} L${w},${hipY-20}`} stroke="#5a3b24" strokeWidth={8} /><rect x={w*0.65} y={hipY-30} width={w*0.8} height={h*0.09} rx={10} fill="#7a5233" /></g>}
    {has('whistle') && <g><path d={`M${-w*0.3},${y} L0,${y+h*0.1} L${w*0.3},${y}`} stroke="#222" strokeWidth={4} fill="none" /><rect x={-12} y={y+h*0.1} width={24} height={14} rx={6} fill="#c9ccd1" /></g>}
    {has('baby') && <g>
      <ellipse cy={y+h*0.15} rx={w*0.85} ry={h*0.06} fill="#e8c9a0" stroke="#a88455" strokeWidth={3} transform={`rotate(-14,0,${y+h*0.15})`} />
      <circle cx={-w*0.55} cy={y+h*0.13} r={h*0.038} fill={s.skin} />
      <path d={`M${-w*0.66},${y+h*0.125} q8,5 16,0 M${-w*0.55},${y+h*0.145} q6,4 11,0`} stroke="#3a1a0c" strokeWidth={2.5} fill="none" />
    </g>}
  </g>;
};

export const Support: React.FC<{s: Spec; m: M}> = ({s, m}) => {
  const x = -m.w * 1.65, top = m.hipY - m.h*0.02;
  return <g stroke="#6d4a2a" strokeWidth={11} strokeLinecap="round" fill="none">
    {s.extras?.includes('stick') && <path d={`M${x},0 V${top} q18,-30 34,0`} />}
    {s.extras?.includes('crutch') && <path d={`M${x},0 V${m.shoulderY+m.h*0.07} M${x-26},${m.shoulderY+m.h*0.07} h52 M${x-18},${top} h36`} stroke="#aeb4bb" />}
  </g>;
};

export const Vehicle: React.FC<{s: Spec; m: M}> = ({s, m}) => {
  const bike = s.extras?.includes('bicycle'), rick = s.extras?.includes('rickshaw');
  if (!bike && !rick) return null;
  const R = m.h * 0.13;
  return <g transform={`translate(${m.w*2.1},0)`} fill="none" stroke="#2b2b2b" strokeWidth={9} strokeLinejoin="round">
    {[0, R*2.3].map((x) => <g key={x}><circle cx={x} cy={-R} r={R} /><path d={`M${x-R},${-R} h${R*2} M${x},${-R*2} v${R*2}`} strokeWidth={2} /></g>)}
    <path d={`M0,${-R} L${R*0.7},${-R*2.3} L${R*1.7},${-R*2.3} L${R*1.15},${-R} Z M${R*1.7},${-R*2.3} L${R*2.3},${-R} M${R*0.7},${-R*2.3} v${-R*0.4} h${-R*0.4} M${R*1.7},${-R*2.3} v${-R*0.6} h${R*0.4}`} stroke="#1f6f4a" />
    {rick && <path d={`M${-R*0.9},${-R*2.3} h${R*1.4} v${-R*0.8} q0,${-R} ${-R*1.4},${-R*0.6}Z`} fill="#b8332b" stroke="#f0c020" />}
  </g>;
};