import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Line} from '../anim/timeline';
import {fontFamily} from '../theme';
import {KEYWORDS} from './scenes';

const chunk = (words: Line['words']) => {
  const out: Line['words'][] = [[]];
  let size = 0;
  for (const w of words) {
    if (size + w.text.length > 30 && size > 0) { out.push([]); size = 0; }
    out[out.length - 1].push(w);
    size += w.text.length + 1;
  }
  return out;
};

export const Captions: React.FC<{reel: number; lines: Line[]}> = ({reel, lines}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const line = lines.find((l) => frame >= l.from && frame < l.from + l.frames);
  if (!line) return null;
  const t = (frame - line.from) / fps;
  const groups = chunk(line.words);
  const group = [...groups].reverse().find((g) => t >= g[0].start - 0.05) ?? groups[0];
  const now = [...group].reverse().find((w) => t >= w.start - 0.02);
  const appear = Math.min(1, Math.max(0, (t - (group[0].start - 0.05)) / 0.12));
  return (
    <div style={{position: 'absolute', left: 50, right: 50, bottom: 330, textAlign: 'center', opacity: appear, transform: `translateY(${(1 - appear) * 18}px)`}}>
      <span style={{fontFamily, fontWeight: 700, fontSize: 64, lineHeight: 1.5, color: '#fff',
        background: '#000000b0', borderRadius: 20, padding: '8px 22px', boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone'}}>
        {group.map((w, i) => {
          const key = KEYWORDS[reel].some((k) => w.text.includes(k));
          const pop = w === now ? 1 + 0.16 * Math.max(0, 1 - (t - w.start) / 0.16) : 1;
          return <span key={i} style={{display: 'inline-block', marginRight: '0.28em', transform: `scale(${pop})`,
            color: key ? '#ffd83d' : w === now ? '#fff' : '#ffffffcc', textShadow: w === now ? '0 0 18px #ffffff88' : undefined}}>{w.text}</span>;
        })}
      </span>
    </div>
  );
};