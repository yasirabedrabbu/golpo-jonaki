import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {MOUTH_SHAPES} from '../src/characters/mouth';
import {TAGS} from '../src/anim/tags';

const exe = process.env.RHUBARB ?? path.join('tools', 'rhubarb', process.platform === 'win32' ? 'rhubarb.exe' : 'rhubarb');
const force = Boolean(process.env.FORCE);

const only = process.argv[2] ? Number(process.argv[2]) : null;
let made = 0;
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
    // keep an existing result when its length still matches the audio (same on every machine, CI included)
    let fresh = false;
    if (!force && fs.existsSync(out)) {
      const d = JSON.parse(fs.readFileSync(out, 'utf8'));
      fresh = Math.abs((d.metadata?.duration ?? -1) - l.duration) < 0.05;
    }
    if (!fresh) {
      if (!fs.existsSync(exe)) throw new Error(`Lip sync is missing for ${wav} and Rhubarb was not found at ${exe} (set RHUBARB=...)`);
      execFileSync(exe, ['-r', 'phonetic', '-f', 'json', '--extendedShapes', 'GHX', '-o', out, wav], {stdio: 'inherit'});
      made++;
    }
    const {mouthCues} = JSON.parse(fs.readFileSync(out, 'utf8'));
    for (const c of mouthCues)
      if (!MOUTH_SHAPES.includes(c.value)) throw new Error(`Unknown mouth shape ${c.value} in ${out}`);
  }
  console.log(`✓ Reel ${n} lip sync ready`);
}
console.log(made ? `Rhubarb ran for ${made} files` : 'All lip sync files already up to date');