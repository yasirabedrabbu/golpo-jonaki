import fs from 'node:fs';
import {SPECS} from '../src/characters/specs';
import {MOUTHS, MOUTH_SHAPES} from '../src/characters/mouth';

const fail = (msg: string): never => { console.error(`\n❌ ${msg}\n`); process.exit(1); };
const read = (p: string) => fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : fail(`Missing file: ${p}`);
const clean = (s: string) => s.replace(/\\/g, '').normalize('NFC').replace(/\s+/g, ' ').trim();
const NO_RIG = ['ন্যারেটর', 'অচেনা কণ্ঠ'];

for (const shape of MOUTH_SHAPES) if (!MOUTHS[shape]) fail(`Missing mouth shape: ${shape}`);

// 1. character sheet
const rows = read('content/characters-reels.md').split('\n')
  .filter((l) => l.startsWith('|'))
  .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()))
  .filter((c) => c[0] !== 'name' && !/^-+$/.test(c[0]) && !NO_RIG.includes(clean(c[0])));

for (const [name, , age] of rows) {
  const spec = SPECS.find((s) => clean(s.name) === clean(name)) ?? fail(`No rig for character: ${name}`);
  if (spec.age !== Number(age)) fail(`Age mismatch for ${name}: sheet ${age}, rig ${spec.age}`);
}
for (const s of SPECS)
  if (!rows.some((r) => clean(r[0]) === clean(s.name))) fail(`Rig not in characters-reels.md: ${s.name}`);

// 2. voice-over script
const md = read('content/Scripts.md');
const start = md.indexOf('ভয়েসওভার স্ক্রিপ্ট');
if (start < 0) fail('Voice-over section not found in Scripts.md');
const script: Record<number, {speaker: string; text: string}[]> = {};
let reel = 0;
for (const line of md.slice(start).split(/\r?\n/)) {
  const head = line.match(/^##\s+\**রিল\s+([০-৯]+)/);
  if (head) {
    reel = Number([...head[1]].map((d) => '০১২৩৪৫৬৭৮৯'.indexOf(d)).join(''));
    script[reel] = [];
    continue;
  }
  const m = line.trim().match(/^\d+\\?\.\s+\*\*(.+?):\*\*\s*(.*)$/);
  if (m && reel) script[reel].push({speaker: clean(m[1]), text: clean(m[2].replace(/\\?\[[^\]]*?\\?\]/g, ''))});
}

// 3. audio data
for (let n = 1; n <= 12; n++) {
  const dir = `public/assets/reel_${String(n).padStart(2, '0')}`;
  const data = JSON.parse(read(`${dir}/lines.json`));
  const expected = script[n] ?? fail(`Reel ${n} is missing from Scripts.md`);
  if (expected.length !== data.lines.length) fail(`Reel ${n}: script has ${expected.length} lines, audio has ${data.lines.length}`);
  data.lines.forEach((l: any, i: number) => {
    const at = `Reel ${n}, line ${i + 1}`;
    if (clean(l.speaker) !== expected[i].speaker || clean(l.text) !== expected[i].text)
      fail(`${at} differs from script.\n  script: ${expected[i].speaker}: ${expected[i].text}\n  audio:  ${l.speaker}: ${l.text}`);
    if (!fs.existsSync(`${dir}/${l.audio}`)) fail(`${at}: missing audio ${dir}/${l.audio}`);
    if (!l.words?.length) fail(`${at}: missing word timings`);
    if (!NO_RIG.includes(clean(l.speaker))) {
      const spec = SPECS.find((s) => s.id === l.id) ?? fail(`${at}: no rig for id "${l.id}"`);
      if (clean(spec.name) !== clean(l.speaker)) fail(`${at}: id "${l.id}" does not match speaker ${l.speaker}`);
    }
  });
  console.log(`✓ Reel ${n}: ${data.lines.length} lines`);
}
console.log(`✓ ${SPECS.length} character rigs validated`);