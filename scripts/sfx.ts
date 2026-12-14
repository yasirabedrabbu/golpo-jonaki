import fs from 'node:fs';

const SR = 44100;
const TAU = Math.PI * 2;
let seed = 7;
const noise = () => ((seed = (seed * 16807) % 2147483647) / 1073741823.5) - 1;
const sine = (f: number, t: number) => Math.sin(TAU * f * t);
const hit = (t: number, at: number, decay: number) => (t >= at ? Math.exp(-(t - at) * decay) : 0);

const write = (name: string, seconds: number, fn: (t: number) => number) => {
  const n = Math.floor(seconds * SR);
  const b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const fade = Math.min(1, t / 0.01, (seconds - t) / 0.01);
    b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, fn(t) * fade)) * 32000), 44 + i * 2);
  }
  fs.writeFileSync(`public/audio/${name}.wav`, b);
};

fs.mkdirSync('public/audio', {recursive: true});

const melody = (notes: number[], len: number, t: number) => {
  const i = Math.floor(t / len) % notes.length, u = t % len;
  const env = Math.min(1, u / 0.08) * Math.min(1, (len - u) / 0.15);
  const f = notes[i];
  return env * (sine(f, t + 0.0012 * sine(5, t) / 5) + 0.25 * sine(f * 2, t));
};

write('drone', 8, (t) => 0.18 * (sine(55, t) + sine(82.5, t) * 0.6 + sine(110.25, t) * 0.3) * (0.8 + 0.2 * sine(0.25, t)));
write('story', 8, (t) => {
  const u = t % 0.5, f = [196, 220, 247, 294, 247, 220, 196, 147][Math.floor(t / 0.5) % 8];
  return 0.25 * Math.exp(-u * 6) * (sine(f, u) + 0.5 * sine(f * 2, u) + 0.3 * sine(f * 3, u));
});
write('comedy', 4, (t) => {
  const u = t % 0.5, v = (t + 0.25) % 0.5;
  return 0.35 * sine(90 - u * 60, u) * Math.exp(-u * 12) + 0.15 * noise() * Math.exp(-v * 40)
    + 0.12 * sine([392, 440, 523, 440][Math.floor(t / 0.25) % 4], t) * Math.exp(-(t % 0.25) * 10);
});
write('flute', 12, (t) => 0.2 * melody([392, 440, 523, 494, 440, 392, 330, 392], 1.5, t));
write('victory', 4, (t) => {
  const u = t % 0.5;
  return 0.4 * sine(100 - u * 70, u) * Math.exp(-u * 8) + 0.15 * melody([392, 523, 659, 784], 0.5, t);
});

write('page', 0.7, (t) => noise() * 0.25 * Math.sin(Math.PI * t / 0.7) ** 2);
write('knock', 1.2, (t) => [0, 0.3, 0.6].reduce((a, at) => a + 0.8 * hit(t, at, 30) * sine(140, t), 0));
write('cow', 1.6, (t) => 0.35 * Math.sin(Math.PI * t / 1.6) * [1, 2, 3, 4].reduce((a, k) => a + sine(130 * k, t + 0.002 * sine(4, t)) / k, 0));
write('crickets', 6, (t) => 0.08 * sine(4200, t) * (sine(14, t) > 0.3 ? 1 : 0) * (sine(1.5, t) > -0.2 ? 1 : 0));
write('rumble', 3, (t) => (noise() * 0.1 + sine(38, t) * 0.4) * Math.sin(Math.PI * t / 3));
write('boots', 2, (t) => [0, 0.5, 1, 1.5].reduce((a, at) => a + hit(t, at, 25) * (noise() * 0.3 + sine(80, t) * 0.5), 0));
write('heartbeat', 2, (t) => [0, 0.25, 1, 1.25].reduce((a, at) => a + hit(t, at, 18) * sine(55, t), 0));
write('honk', 1, (t) => 0.25 * Math.sign(sine(t < 0.5 ? 420 : 310, t)) * Math.sin(Math.PI * ((t % 0.5) / 0.5)));
write('static', 2.5, (t) => noise() * 0.12 * (0.6 + 0.4 * sine(7, t)) + 0.05 * sine(900 + 400 * sine(0.8, t), t));
write('thud', 0.6, (t) => hit(t, 0, 14) * (sine(70, t) + noise() * 0.3));
write('splash', 1.2, (t) => noise() * 0.3 * Math.exp(-t * 3) * Math.min(1, t * 20));
write('rimshot', 1, (t) => [0, 0.18].reduce((a, at) => a + hit(t, at, 30) * sine(180, t), 0) + hit(t, 0.4, 5) * noise() * 0.35);
write('cheer', 3, (t) => noise() * 0.2 * Math.sin(Math.PI * t / 3) * (0.7 + 0.3 * sine(6, t)));
console.log('✓ Audio generated in public/audio');