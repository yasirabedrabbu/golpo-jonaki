import {Gesture} from './tags';
import {Line} from './timeline';

export type Action = 'idle' | 'walk' | 'write' | 'cook' | 'row' | 'carry' | 'hug' | 'wipe';

/** key = "reel:lineNumber" */
const OVERRIDES: Record<string, Action> = {'1:1': 'walk', '1:2': 'idle', '1:4': 'idle'};

export const actionFor = (reel: number, line: Line, gesture: Gesture): Action => {
  const fixed = OVERRIDES[`${reel}:${line.number}`];
  if (fixed) return fixed;
  const t = line.text;
  if (gesture === 'cry') return 'wipe';
  if (/বৈঠা|হেইও|নৌকা বাই/.test(t)) return 'row';
  if (line.id === 'amena' && /ভাত|হাঁড়ি|ডাল/.test(t)) return 'cook';
  if (line.id === 'boltu' && /ঝুড়ি/.test(t)) return 'carry';
  if (/লিখ(ি|ব|ছি|বে)/.test(t)) return 'write';
  if (/বাপ\b|আমার পোলা ফির/.test(t)) return 'hug';
  return 'idle';
};