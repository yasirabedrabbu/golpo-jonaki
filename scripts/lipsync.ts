import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {MOUTH_SHAPES} from '../src/characters/mouth';
import {TAGS} from '../src/anim/tags';

const exe = process.env.RHUBARB ?? path.join('tools', 'rhubarb', process.platform === 'win32' ? 'rhubarb.exe' : 'rhubarb');
if (!fs.existsSync(exe)) throw new Error(`Rhubarb not found at ${exe}`);

const only = process.argv[2] ? Number(process.argv[2]) : null;
for (let n = 1; n <= 12; n++) {
  if (only && n !== only) continue;
  const dir = `public/assets/reel_${String(n).padStart(2, '0')}`;
  const {lines} = JSON.parse(fs.readFileSync(`${dir}/lines.json`, 'utf8'));
  fs.mkdirSync(`${dir}/lipsync`, {recursive: true});
  for (const l of lines) {
    for (const tag of l.emotions) if (!TAGS[tag]) throw new Error(`Unmapped audio tag [${tag}] in reel ${n}`);
    const wav = `${dir}/${l.audio}`;
    if (!fs.existsSync(wav)) throw new Error(`Missing audio: ${wav}`);
    const out = `${dir}/lipsync/${path.basename(l.audio, '.wav')}.json`;
    if (!fs.existsSync(out) || fs.statSync(out).mtimeMs < fs.statSync(wav).mtimeMs) {
      execFileSync(exe, ['-r', 'phonetic', '-f', 'json', '--extendedShapes', 'GHX', '-o', out, wav], {stdio: 'inherit'});
    }
    const {mouthCues} = JSON.parse(fs.readFileSync(out, 'utf8'));
    for (const c of mouthCues)
      if (!MOUTH_SHAPES.includes(c.value)) throw new Error(`Unknown mouth shape ${c.value} in ${out}`);
  }
  console.log(`✓ Reel ${n} lip sync ready`);
}