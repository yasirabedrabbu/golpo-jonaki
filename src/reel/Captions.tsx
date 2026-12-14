import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Line} from '../anim/timeline';
import {fontFamily} from '../theme';
import {KEYWORDS} from './scenes';

const chunk = (words: Line['words']) => {
  const out: Line['words'][] = [[]];
  let size = 0;
  for (const w of words) {
    if (size + w.text.length > 34 && size > 0) { out.push([]); size = 0; }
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
  const group = [...groups].reverse().find((g) => t >= g[0].start) ?? groups[0];
  return (
    <div style={{position: 'absolute', left: 60, right: 60, bottom: 330, textAlign: 'center'}}>
      <span style={{fontFamily, fontWeight: 700, fontSize: 62, lineHeight: 1.45, color: '#fff',
        background: '#000000a8', borderRadius: 18, padding: '6px 18px', boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone'}}>
        {group.map((w, i) => (
          <span key={i} style={{color: KEYWORDS[reel].some((k) => w.text.includes(k)) ? '#ffd83d' : '#fff'}}>{w.text} </span>
        ))}
      </span>
    </div>
  );
};