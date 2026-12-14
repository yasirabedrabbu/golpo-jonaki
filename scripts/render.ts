import {execSync} from 'node:child_process';

const n = Number(process.argv[2]);
if (!Number.isInteger(n) || n < 1 || n > 12) throw new Error('Usage: npm run reel -- <1-12>');
const run = (cmd: string) => execSync(cmd, {stdio: 'inherit'});
const id = String(n).padStart(2, '0');

run('npm run validate');
run('npm run sfx');
run(`npm run lipsync -- ${n}`);
run(`npx remotion render src/index.ts Reel-${id} out/reel_${id}.mp4 --codec h264 --crf 18`);