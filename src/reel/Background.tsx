import React from 'react';
import {useCurrentFrame, useVideoConfig, random} from 'remotion';
import {Scene, Time} from './scenes';

const SKY: Record<Time, [string, string]> = {
  dawn: ['#6d6aa8', '#ffc59a'], day: ['#69b4e8', '#dff3ff'], evening: ['#57407a', '#ff9e58'], night: ['#070d24', '#25365f'],
};
const many = (n: number) => Array.from({length: n}, (_, i) => i);
const X = -400, W = 1900;

const Tree: React.FC<{x: number; y: number; k: number; t: number}> = ({x, y, k, t}) => (
  <g transform={`translate(${x},${y}) scale(${k})`}>
    <path d="M-22,0 L-12,-260 L12,-260 L26,0Z" fill="#5b3f27" />
    <g transform={`rotate(${Math.sin(t + x) * 1.6},0,-260)`}>
      {[[-90,-290,90],[80,-300,100],[0,-380,120],[-40,-310,100],[50,-360,85]].map(([cx, cy, r], i) =>
        <circle key={i} cx={cx} cy={cy} r={r} fill={i % 2 ? '#2f6b38' : '#3f8045'} />)}
    </g>
  </g>
);

const Hut: React.FC<{x: number; y: number; lit: boolean}> = ({x, y, lit}) => (
  <g transform={`translate(${x},${y})`}>
    <path d="M0,0 V-270 H420 V0Z" fill="#b9854f" />
    {many(13).map((i) => <path key={i} d={`M${i * 33 + 8},0 V-270`} stroke="#8a5d33" strokeWidth={4} />)}
    <path d="M-45,-250 L75,-410 H345 L465,-250Z" fill="#8c979c" stroke="#59646a" strokeWidth={6} />
    {many(14).map((i) => <path key={i} d={`M${80 + i * 19},-408 L${-30 + i * 37},-252`} stroke="#66727a" strokeWidth={3} />)}
    <rect x={165} y={-190} width={95} height={190} fill={lit ? '#ffbd59' : '#4a2f1c'} />
    <rect x={40} y={-180} width={75} height={75} fill={lit ? '#ffcf70' : '#4a2f1c'} stroke="#6b4524" strokeWidth={8} />
  </g>
);

const Lantern: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => {
  const f = 0.8 + 0.12 * Math.sin(t * 17) + 0.08 * Math.sin(t * 29);
  return <g transform={`translate(${x},${y})`}>
    <circle r={300 * f} fill="url(#glow)" />
    <rect x={-28} y={-40} width={56} height={75} rx={20} fill="#ffe2a0" stroke="#333" strokeWidth={7} />
    <ellipse cy={2} rx={9} ry={20 * f} fill="#ff8a00" />
    <rect x={-35} y={35} width={70} height={20} fill="#444" />
  </g>;
};

export const Background: React.FC<{scene: Scene; cam: number}> = ({scene, cam}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const {place, time, past} = scene;
  const [top, bottom] = SKY[time];
  const night = time === 'night';
  const indoor = place === 'room' || place === 'school';
  const far = `translate(${cam * 0.6},0)`, mid = `translate(${cam * 0.25},0)`;

  return (
    <g>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={bottom} /></linearGradient>
        <radialGradient id="glow"><stop offset="0" stopColor="#ffbb55" stopOpacity={0.55} /><stop offset="1" stopColor="#ffbb55" stopOpacity={0} /></radialGradient>
      </defs>
      <rect x={X} width={W} height={1920} fill="url(#sky)" />

      {!indoor && <g transform={far}>
        {night ? many(60).map((i) => <circle key={i} cx={random(`sx${i}`) * 1500 - 200} cy={random(`sy${i}`) * 700} r={2 + random(`sr${i}`) * 2} fill="#fff" opacity={0.5 + 0.5 * Math.sin(t * 2 + i)} />) : null}
        <circle cx={850} cy={time === 'day' ? 300 : 700} r={night ? 55 : 90} fill={night ? '#eef0ff' : '#ffe9a8'} />
        {many(4).map((i) => <g key={i} transform={`translate(${((i * 430 + t * 14) % 1700) - 300},${220 + (i % 3) * 130})`} fill="#ffffff66">
          <ellipse rx={120} ry={34} /><ellipse cx={45} cy={-22} rx={70} ry={38} />
        </g>)}
        <path d={`M${X},1100 ${many(20).map((i) => `Q${X + i * 100 + 50},${930 + random(`h${i}`) * 100} ${X + (i + 1) * 100},1070`).join(' ')} V1300 H${X}Z`} fill="#45705a" />
        {!night && many(5).map((i) => {
          const x = ((t * 60 + i * 90) % 1600) - 200, y = 420 + i * 35 + Math.sin(t + i) * 15, f = Math.sin(t * 9 + i) * 14;
          return <path key={i} d={`M${x - 22},${y - f} Q${x - 10},${y - 6} ${x},${y} Q${x + 10},${y - 6} ${x + 22},${y - f}`} stroke="#263238" strokeWidth={5} fill="none" />;
        })}
      </g>}

      {!indoor && <rect x={X} y={1180} width={W} height={740} fill={place === 'field' || place === 'paddy' ? '#6f9e3f' : '#b88c5a'} />}

      {place === 'courtyard' && <g transform={mid}>
        <Tree x={960} y={1300} k={1.5} t={t} /><Hut x={40} y={1300} lit={night} />
        {many(3).map((i) => <circle key={i} cx={470 + Math.sin(t + i) * 30} cy={1000 - ((t * 40 + i * 90) % 270)} r={24 + i * 8} fill="#ffffff38" />)}
      </g>}

      {place === 'river' && <g transform={mid}>
        <rect x={X} y={1100} width={W} height={440} fill={night ? '#152a4a' : '#4f93ad'} />
        {many(34).map((i) => <path key={i} d={`M${((random(`w${i}`) * 1700 + t * (25 + i % 5 * 10)) % 1800) - 350},${1120 + i * 12} q35,-9 70,0`} stroke="#ffffff55" strokeWidth={4} fill="none" />)}
        <g transform={`translate(540,${1500 + Math.sin(t * 1.5) * 8})`}>
          <path d="M-520,-10 Q0,230 520,-10 Q300,70 0,75 Q-300,70 -520,-10Z" fill="#70451f" stroke="#41260f" strokeWidth={8} />
        </g>
        <path d={`M${X},1540 Q540,1500 1500,1545 V1920 H${X}Z`} fill="#8d7049" />
      </g>}

      {(place === 'paddy' || place === 'road') && <g transform={mid}>
        <Tree x={100} y={1230} k={1} t={t} /><Tree x={990} y={1240} k={1.2} t={t + 2} />
        {many(160).map((i) => {
          const x = random(`p${i}`) * 1700 - 300, y = 1220 + random(`q${i}`) * 640;
          return <path key={i} d={`M${x},${y} q${Math.sin(t * 1.7 + x / 90) * 14},-35 ${Math.sin(t * 1.7 + x / 90) * 22},-65`} stroke={i % 3 ? '#8fb83e' : '#d3bb4b'} strokeWidth={6} fill="none" />;
        })}
        {place === 'road' && <path d={`M430,1180 H650 L1150,1920 H-70Z`} fill="#c09a68" />}
      </g>}

      {place === 'field' && <g transform={mid}>
        <Tree x={60} y={1220} k={1} t={t} /><Tree x={1020} y={1220} k={1} t={t + 1} />
        <path d="M250,1250 V960 H830 V1250" stroke="#f2f2f2" strokeWidth={18} fill="none" />
        {many(9).map((i) => <path key={i} d={`M${310 + i * 58},960 V1220`} stroke="#ffffff55" strokeWidth={3} />)}
      </g>}

      {place === 'shop' && <g transform={mid}>
        <rect x={100} y={620} width={880} height={700} fill="#8b5a32" />
        <path d="M50,640 L150,500 H930 L1030,640Z" fill="#87929a" />
        {[760, 900].map((y) => <g key={y}><rect x={150} y={y + 60} width={780} height={20} fill="#5a371c" />
          {many(8).map((i) => <g key={i}><rect x={180 + i * 92} y={y - 20} width={65} height={80} rx={14} fill="#dbeef355" stroke="#ddd" strokeWidth={4} /><circle cx={212 + i * 92} cy={y + 35} r={22} fill={i % 2 ? '#f3dfb8' : '#c7772e'} /></g>)}
        </g>)}
      </g>}

      {indoor && <g>
        <rect x={X} width={W} height={1330} fill={place === 'school' ? '#c9b48c' : past ? '#a8825c' : '#cfe0d4'} />
        <rect x={X} y={1330} width={W} height={590} fill={past ? '#8e6844' : '#b79a7b'} />
        <g transform={mid}>
          <rect x={90} y={420} width={300} height={340} fill="url(#sky)" stroke="#6b4527" strokeWidth={22} />
          {[190, 290].map((x) => <path key={x} d={`M${x},420 v340`} stroke="#6b4527" strokeWidth={9} />)}
          {place === 'school'
            ? <g><rect x={480} y={430} width={500} height={320} fill="#24362c" stroke="#6b4527" strokeWidth={18} />
                <text x={730} y={610} fill="#eee" fontSize={90} textAnchor="middle">অ আ ক খ</text></g>
            : <g><rect x={730} y={720} width={260} height={24} fill="#6b4527" />
                {many(6).map((i) => <rect key={i} x={750 + i * 36} y={610 + (i % 3) * 12} width={28} height={110 - (i % 3) * 12} fill={['#9b3b2f','#2f5d9b','#3f7a48'][i % 3]} />)}</g>}
        </g>
        {!night && many(30).map((i) => <circle key={i} cx={(random(`d${i}`) * 700 + t * 8) % 900} cy={500 + ((random(`e${i}`) * 700 + t * 14) % 800)} r={3} fill="#fff6d0" opacity={0.6} />)}
      </g>}

      {night && <><rect x={X} width={W} height={1920} fill="#08102f" opacity={0.38} />
        <Lantern x={indoor ? 940 : 980} y={indoor ? 1080 : 1300} t={t} /></>}
    </g>
  );
};

export const Foreground: React.FC<{scene: Scene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  return <g>
    {scene.place !== 'room' && scene.place !== 'school' && many(9).map((i) =>
      <ellipse key={i} cx={(random(`l${i}`) * 1080 + Math.sin(t + i) * 80 + t * 25) % 1150} cy={(random(`m${i}`) * 1900 + t * 90) % 1920}
        rx={16} ry={7} fill="#6f8f2f" transform={`rotate(${Math.sin(t * 2 + i) * 40},${(random(`l${i}`) * 1080 + Math.sin(t + i) * 80 + t * 25) % 1150},${(random(`m${i}`) * 1900 + t * 90) % 1920})`} />)}
    {scene.rain && many(140).map((i) => {
      const x = random(`r${i}`) * 1200, y = (random(`s${i}`) * 1920 + t * 1500) % 1920;
      return <path key={i} d={`M${x},${y} l-12,45`} stroke="#dbeaff99" strokeWidth={3} />;
    })}
  </g>;
};