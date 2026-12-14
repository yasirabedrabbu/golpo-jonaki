import React from 'react';
import {Spec} from './specs';
import {EMOTIONS, Emotion, MOUTHS, MouthShape} from './mouth';

export type View = 'front' | 'quarter' | 'side';
export const YAW: Record<View, number> = {front: 0, quarter: 0.5, side: 1};

type Props = {s: Spec; r: number; view: View; emotion: Emotion | (typeof EMOTIONS)[Emotion]; mouth: MouthShape; blink: number; gaze: number; uid: string};

export const HairBack: React.FC<{s: Spec; r: number; view: View}> = ({s, r, view}) => {
  const back = -YAW[view] * r * 0.35;
  const c = s.hairColor;
  if (s.hair === 'ghomta')
    return <path d={`M${-r*1.25},${r*1.7} C${-r*1.6},${-r*1.9} ${r*1.6},${-r*1.9} ${r*1.25},${r*1.7} Z`}
      fill={s.topColor} stroke="#0003" strokeWidth={3} transform={`translate(${back},0)`} />;
  if (s.hair === 'bun') return <circle cx={-r*0.75 + back} cy={r*0.25} r={r*0.55} fill={c} />;
  if (s.hair === 'topknot') return <circle cx={back*0.5} cy={-r*1.22} r={r*0.36} fill={c} />;
  if (s.hair === 'braids')
    return <g fill={c}>
      {(view === 'side' ? [-1] : [-1, 1]).map((d) => (
        <g key={d}>
          {[0,1,2,3,4].map((i) => <ellipse key={i} cx={d*(r*0.98 + i*2) + back} cy={r*0.3 + i*r*0.34} rx={r*0.2 - i*1.2} ry={r*0.24} />)}
          <circle cx={d*(r*0.98 + 10) + back} cy={r*2} r={r*0.13} fill="#d23b3b" />
        </g>
      ))}
    </g>;
  return null;
};

const HairFront: React.FC<{s: Spec; r: number}> = ({s, r}) => {
  const c = s.hairColor;
  const cap = `M${-r*0.98},${-r*0.1} C${-r*1.1},${-r*1.5} ${r*1.1},${-r*1.5} ${r*0.98},${-r*0.1} C${r*0.7},${-r*0.75} ${-r*0.6},${-r*0.6} ${-r*0.98},${-r*0.1}Z`;
  if (s.hair === 'bald') return <ellipse cx={-r*0.25} cy={-r*0.75} rx={r*0.25} ry={r*0.1} fill="#fff5" />;
  if (s.hair === 'halfbald')
    return <g fill={c}>{[-1,1].map((d) => <path key={d} d={`M${d*r*0.98},${r*0.15} Q${d*r*1.14},${-r*0.7} ${d*r*0.55},${-r*0.82} Q${d*r*0.82},${-r*0.35} ${d*r*0.98},${r*0.15}Z`} />)}</g>;
  if (s.hair === 'buzz') return <path d={cap} fill={c} opacity={0.6} />;
  if (s.hair === 'curly')
    return <g fill={c}>{Array.from({length: 11}, (_, i) => {
      const a = Math.PI * (1 + i / 10);
      return <circle key={i} cx={Math.cos(a)*r*0.86} cy={Math.sin(a)*r*0.82 - r*0.08} r={r*0.3} />;
    })}</g>;
  return <g>
    <path d={cap} fill={c} />
    {s.hair === 'messy' && <path d={`M${-r*0.8},${-r*0.8} l${r*0.15},${-r*0.55} l${r*0.3},${r*0.3} l${r*0.25},${-r*0.45} l${r*0.25},${r*0.4} l${r*0.45},${-r*0.3} l${-r*0.1},${r*0.6}Z`} fill={c} />}
    {s.hair === 'side' && <path d={`M${-r*0.45},${-r*1.08} Q${r*0.5},${-r*1.45} ${r*0.96},${-r*0.25} Q${r*0.3},${-r*0.85} ${-r*0.45},${-r*1.08}Z`} fill={c} />}
    <path d={`M${-r*0.55},${-r*0.9} Q0,${-r*1.15} ${r*0.55},${-r*0.9}`} stroke="#fff3" strokeWidth={3} fill="none" />
  </g>;
};

export const Head: React.FC<Props> = ({s, r, view, emotion, mouth, blink, gaze, uid}) => {
  const yaw = YAW[view], m = MOUTHS[mouth];
const e = typeof emotion === 'string' ? EMOTIONS[emotion] : emotion;
  if (!m) throw new Error(`Missing mouth shape "${mouth}" for ${s.name}`);
  const fx = yaw * r * 0.45;
  const side = view === 'side';
  const eyes = side ? [{x: r*0.55, k: 0.75}] : [{x: -r*0.38 + fx, k: 1}, {x: r*0.38 + fx, k: 1 - yaw*0.35}];
  const open = Math.max(0.06, e.eye * (1 - blink));
  const mx = side ? r*0.66 : fx, my = r*0.56;
  const w = m.w * r * (side ? 0.6 : 1), h = m.h * r, c = e.curve * r;
  const lips = `M${mx-w},${my-c} Q${mx},${my+c-h*0.5} ${mx+w},${my-c} Q${mx},${my+c+h*1.7} ${mx-w},${my-c}Z`;
  const headPath = side
    ? `M0,${-r*1.08} C${r*0.75},${-r*1.08} ${r*0.95},${-r*0.55} ${r*0.93},${-r*0.1} L${r*1.2},${r*0.27} L${r*0.95},${r*0.38} C${r},${r*0.8} ${r*0.65},${r*1.1} ${r*0.25},${r*1.08} C${-r*0.2},${r} ${-r},${r*0.55} ${-r},${-r*0.15} C${-r},${-r*0.75} ${-r*0.6},${-r*1.08} 0,${-r*1.08}Z`
    : `M0,${-r*1.08} C${r*0.75},${-r*1.08} ${r},${-r*0.55} ${r*0.95},${r*0.05} C${r*0.9},${r*0.65} ${r*0.45},${r*1.12} ${fx*0.3},${r*1.12} C${-r*0.45},${r*1.12} ${-r*0.9},${r*0.65} ${-r*0.95},${r*0.05} C${-r},${-r*0.55} ${-r*0.75},${-r*1.08} 0,${-r*1.08}Z`;
  const ear = (x: number) => <g transform={`translate(${x},${r*0.08})`}>
    <ellipse rx={r*0.17} ry={r*0.26} fill={s.skin} stroke="#0004" strokeWidth={2} />
    <path d={`M${-r*0.04},${-r*0.12} q${r*0.14},${r*0.1} 0,${r*0.24}`} stroke="#0004" strokeWidth={2} fill="none" />
  </g>;

  return (
    <g>
      <defs>
        <radialGradient id={`${uid}-skin`} cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#fff" stopOpacity={0.22} />
          <stop offset="0.6" stopColor="#fff" stopOpacity={0} />
          <stop offset="1" stopColor="#3a1500" stopOpacity={0.28} />
        </radialGradient>
      </defs>
      {view === 'front' && <>{ear(-r*0.95)}{ear(r*0.95)}</>}
      {view === 'quarter' && ear(-r*0.9)}
      <path d={headPath} fill={s.skin} />
      <path d={headPath} fill={`url(#${uid}-skin)`} />
      {side && ear(-r*0.18)}
      {s.age >= 55 && <g stroke="#3a150055" strokeWidth={2} fill="none">
        <path d={`M${fx-r*0.35},${-r*0.62} q${r*0.35},${-r*0.08} ${r*0.7},0`} />
        {eyes.map((p, i) => <path key={i} d={`M${p.x-r*0.18},${r*0.16} q${r*0.18},${r*0.1} ${r*0.36},0`} />)}
      </g>}
      {s.beard && <path d={`M${side ? -r*0.1 : -r*0.85+fx*0.5},${r*0.25} Q${mx},${r*0.55} ${side ? r*0.95 : r*0.85+fx*0.3},${r*0.25} C${r*0.85+fx*0.4},${r*1.5} ${mx},${r*1.9} ${mx},${r*1.9} C${mx-r*0.4},${r*1.7} ${side ? -r*0.1 : -r*0.9},${r*1.1} ${side ? -r*0.1 : -r*0.85+fx*0.5},${r*0.25}Z`} fill={s.hairColor} />}
      {eyes.map((p, i) => (
        <g key={i} transform={`translate(${p.x},${-r*0.08}) scale(${p.k},1)`}>
          <ellipse rx={r*0.21} ry={r*0.135*open} fill="#fffdf8" />
          {open > 0.2 && <>
            <circle cx={gaze*r*0.07 + yaw*r*0.04} r={Math.min(r*0.105, r*0.135*open)} fill="#4a2a17" />
            <circle cx={gaze*r*0.07 + yaw*r*0.04} r={Math.min(r*0.05, r*0.07*open)} fill="#120a05" />
            <circle cx={gaze*r*0.07 + r*0.04} cy={-r*0.04*open} r={r*0.028} fill="#fff" />
          </>}
          <path d={`M${-r*0.23},0 Q0,${-r*0.3*open} ${r*0.23},0`} stroke="#1d120c" strokeWidth={r*0.055} strokeLinecap="round" fill="none" />
        </g>
      ))}
      {eyes.map((p, i) => {
        const d = side ? 1 : i === 0 ? 1 : -1;
        return <path key={i} d={`M${p.x-r*0.24},${-r*0.38} q${r*0.24},${-r*0.1} ${r*0.48},0`}
          transform={`translate(0,${-e.raise*r}) rotate(${d*e.tilt},${p.x},${-r*0.4})`}
          stroke={s.age >= 60 ? '#b9b4ac' : '#241812'} strokeWidth={r*0.085} strokeLinecap="round" fill="none" />;
      })}
      {!side && <path d={`M${fx},${r*0.02} q${r*0.04+fx*0.3},${r*0.28} ${-r*0.04+fx*0.1},${r*0.3} q${-r*0.08},${r*0.04} ${-r*0.14},${-r*0.02}`} stroke="#4a200066" strokeWidth={r*0.05} fill="none" strokeLinecap="round" />}
      {h < 1
        ? <path d={`M${mx-w},${my-c} Q${mx},${my+c} ${mx+w},${my-c}`} stroke="#6b2a22" strokeWidth={r*0.07} strokeLinecap="round" fill="none" />
        : <g>
            <clipPath id={`${uid}-lips`}><path d={lips} /></clipPath>
            <path d={lips} fill="#3b0f10" />
            <g clipPath={`url(#${uid}-lips)`}>
              {m.teeth && <rect x={mx-w} y={my-Math.abs(c)-h*0.5} width={w*2} height={h*0.55+Math.abs(c)} fill="#f7f2e8" />}
              {m.tongue && <ellipse cx={mx} cy={my+c+h*0.8} rx={w*0.65} ry={h*0.4} fill="#c2565a" />}
            </g>
            <path d={lips} fill="none" stroke="#8e3d35" strokeWidth={r*0.07} />
            {m.bite && <path d={`M${mx-w*0.8},${my+h*0.5} Q${mx},${my} ${mx+w*0.8},${my+h*0.5}`} stroke="#a94f46" strokeWidth={r*0.09} fill="none" />}
          </g>}
      {s.moustache && <path d={`M${mx},${r*0.39} q${-r*0.25},${-r*0.08} ${-r*(side?0.2:0.5)},${r*0.17} q${r*0.25},${r*0.02} ${r*(side?0.2:0.5)},${-r*0.05} q${r*0.25},${r*0.07} ${r*(side?0.32:0.5)},${r*0.05} q${-r*0.22},${-r*0.25} ${-r*(side?0.32:0.5)},${-r*0.17}Z`} fill={s.moustache} />}
      {e.tear && eyes.map((p, i) => <path key={i} d={`M${p.x},${r*0.08} q${r*0.09},${r*0.2} 0,${r*0.25} q${-r*0.09},${-r*0.05} 0,${-r*0.25}Z`} fill="#8fd3f4cc" />)}
      <HairFront s={s} r={r} />
      {s.hair === 'ghomta' && <path d={`M${-r*1.05},${r*0.5} C${-r*1.25},${-r*1.65} ${r*1.25},${-r*1.65} ${r*1.05},${r*0.5} C${r*0.9},${-r*1.05} ${-r*0.9},${-r*1.05} ${-r*1.05},${r*0.5}Z`} fill={s.topColor} stroke="#0003" strokeWidth={3} />}
      {s.glasses && <g stroke={s.glasses === 'thin' ? '#7a6338' : '#1b1512'} strokeWidth={r*(s.glasses === 'thick' ? 0.1 : 0.05)} fill={s.glasses === 'sun' ? '#111' : '#cfe8ff22'}>
        {eyes.map((p, i) => s.glasses === 'round'
          ? <circle key={i} cx={p.x} cy={-r*0.08} r={r*0.29*p.k} />
          : <rect key={i} x={p.x-r*0.3*p.k} y={-r*0.3} width={r*0.6*p.k} height={r*0.42} rx={r*0.1} />)}
        {!side && <path d={`M${eyes[0].x+r*0.29},${-r*0.12} L${eyes[1].x-r*0.27},${-r*0.12}`} />}
      </g>}
      {s.extras?.includes('headband') && <g fill="none" strokeWidth={r*0.18}>
        <path d={`M${-r*0.95},${-r*0.5} Q0,${-r*0.85} ${r*0.95},${-r*0.5}`} stroke="#127a43" />
        <path d={`M${-r*0.95},${-r*0.5} Q0,${-r*0.85} ${r*0.95},${-r*0.5}`} stroke="#d32f2f" strokeWidth={r*0.07} />
      </g>}
      {s.extras?.includes('gamchaHead') && <path d={`M${-r},${-r*0.45} C${-r},${-r*1.55} ${r},${-r*1.55} ${r},${-r*0.45} Q0,${-r*0.95} ${-r},${-r*0.45}Z`} fill="#c0392b" stroke="#f5e6d3" strokeWidth={3} strokeDasharray="8 6" />}
      {s.extras?.includes('pencil') && <path d={`M${-r*1.25},${-r*0.35} L${-r*0.55},${r*0.2}`} stroke="#e8a317" strokeWidth={r*0.11} strokeLinecap="round" />}
      {s.extras?.includes('earphones') && <path d={`M${-r*(side?0.18:0.92)},${r*0.1} q${-r*0.2},${r} ${r*0.5},${r*1.7}`} stroke="#fff" strokeWidth={4} fill="none" />}
    </g>
  );
};