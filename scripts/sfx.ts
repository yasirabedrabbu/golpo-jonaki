import fs from 'node:fs';

// Soft, hiss-free sounds. Noise is always low-passed; nothing is a constant high-pitched bed.
const SR = 44100;
const TAU = Math.PI * 2;
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const noise = () => rnd() * 2 - 1;
const sine = (f: number, t: number) => Math.sin(TAU * f * t);
const hit = (t: number, at: number, decay: number) => (t >= at ? Math.exp(-(t - at) * decay) : 0);
/** one-pole low-pass: a = 0.02 (very dark) .. 0.5 (bright) */
const lowpass = (a: number) => { let y = 0; return (x: number) => (y += a * (x - y)); };

const save = (name: string, data: Float32Array) => {
  const n = data.length;
  const b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    const t = i / SR, fade = Math.min(1, t / 0.015, (n / SR - t) / 0.015);
    b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, data[i] * fade)) * 32000), 44 + i * 2);
  }
  fs.writeFileSync(`public/audio/${name}.wav`, b);
};
const write = (name: string, seconds: number, make: () => (t: number) => number) => {
  const fn = make(), n = Math.floor(seconds * SR), out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = fn(i / SR);
  save(name, out);
};
const norm = (d: Float32Array, peak: number) => {
  let m = 0; for (const v of d) m = Math.max(m, Math.abs(v));
  if (m > 0) for (let i = 0; i < d.length; i++) d[i] *= peak / m;
  return d;
};

fs.mkdirSync('public/audio', {recursive: true});

const melody = (notes: number[], len: number, t: number) => {
  const i = Math.floor(t / len) % notes.length, u = t % len;
  const env = Math.min(1, u / 0.08) * Math.min(1, (len - u) / 0.15);
  const f = notes[i];
  return env * (sine(f, t + 0.0012 * sine(5, t) / 5) + 0.25 * sine(f * 2, t));
};

// ---- music beds (tonal, no noise) ----
write('drone', 8, () => (t) => 0.18 * (sine(55, t) + sine(82.5, t) * 0.6 + sine(110.25, t) * 0.3) * (0.8 + 0.2 * sine(0.25, t)));
write('story', 8, () => (t) => {
  const u = t % 0.5, f = [196, 220, 247, 294, 247, 220, 196, 147][Math.floor(t / 0.5) % 8];
  return 0.25 * Math.exp(-u * 6) * (sine(f, u) + 0.5 * sine(f * 2, u) + 0.3 * sine(f * 3, u));
});
write('comedy', 4, () => { const lp = lowpass(0.15); return (t) => {
  const u = t % 0.5, v = (t + 0.25) % 0.5;
  return 0.3 * sine(90 - u * 60, u) * Math.exp(-u * 12) + 0.15 * lp(noise()) * 3 * Math.exp(-v * 40)
    + 0.1 * sine([392, 440, 523, 440][Math.floor(t / 0.25) % 4], t) * Math.exp(-(t % 0.25) * 10);
}; });
write('flute', 12, () => (t) => 0.2 * melody([392, 440, 523, 494, 440, 392, 330, 392], 1.5, t));
write('victory', 4, () => (t) => {
  const u = t % 0.5;
  return 0.35 * sine(100 - u * 70, u) * Math.exp(-u * 8) + 0.15 * melody([392, 523, 659, 784], 0.5, t);
});

// ---- one shots ----
write('page', 0.7, () => { const lp = lowpass(0.3); return (t) => lp(noise()) * 0.5 * Math.sin(Math.PI * t / 0.7) ** 2; });
write('knock', 1.2, () => (t) => [0, 0.3, 0.6].reduce((a, at) => a + 0.8 * hit(t, at, 30) * sine(140, t), 0));
write('cow', 1.6, () => (t) => 0.35 * Math.sin(Math.PI * t / 1.6) * [1, 2, 3, 4].reduce((a, k) => a + sine(130 * k, t + 0.002 * sine(4, t)) / k, 0));
write('crickets', 6, () => { const lp = lowpass(0.2); return (t) => lp(0.05 * sine(2600, t) * (sine(14, t) > 0.3 ? 1 : 0) * (sine(1.5, t) > -0.2 ? 1 : 0)); }); // kept for old cue lists, never played
write('rumble', 3, () => { const lp = lowpass(0.03); return (t) => (lp(noise()) * 5 + sine(38, t) * 0.4) * Math.sin(Math.PI * t / 3); });
write('boots', 2, () => { const lp = lowpass(0.2); return (t) => [0, 0.5, 1, 1.5].reduce((a, at) => a + hit(t, at, 25) * (lp(noise()) * 1.2 + sine(80, t) * 0.5), 0); });
write('heartbeat', 2, () => (t) => [0, 0.25, 1, 1.25].reduce((a, at) => a + hit(t, at, 18) * sine(55, t), 0));
write('honk', 1, () => { const lp = lowpass(0.15); return (t) => lp(0.25 * Math.sign(sine(t < 0.5 ? 420 : 310, t))) * Math.sin(Math.PI * ((t % 0.5) / 0.5)); });
write('static', 2.5, () => { const lp = lowpass(0.25); return (t) => lp(noise()) * 0.35 * (0.6 + 0.4 * sine(7, t)) + 0.04 * sine(700 + 300 * sine(0.8, t), t); });
write('thud', 0.6, () => { const lp = lowpass(0.1); return (t) => hit(t, 0, 14) * (sine(70, t) + lp(noise()) * 2); });
write('splash', 1.2, () => { const lp = lowpass(0.22); return (t) => lp(noise()) * 1.1 * Math.exp(-t * 3) * Math.min(1, t * 20); });
write('rimshot', 1, () => { const lp = lowpass(0.3); return (t) => [0, 0.18].reduce((a, at) => a + hit(t, at, 30) * sine(180, t), 0) + hit(t, 0.4, 5) * lp(noise()) * 0.9; });
write('cheer', 3, () => { const lp = lowpass(0.12); return (t) => lp(noise()) * 1.4 * Math.sin(Math.PI * t / 3) * (0.7 + 0.3 * sine(6, t)); });

// ---- new in this version ----
write('whoosh', 0.9, () => { const lp = lowpass(0.1), lp2 = lowpass(0.04); return (t) => (lp(noise()) - lp2(noise())) * 3 * Math.sin(Math.PI * t / 0.9) ** 2; });
write('thunder', 4.5, () => { const lp = lowpass(0.025); return (t) => (lp(noise()) * 7 + sine(42, t) * 0.35) * Math.min(1, t / 0.25) * Math.exp(-t * 0.9); });
write('boing', 0.55, () => (t) => 0.5 * Math.sin(TAU * (240 * t + 28 * Math.sin(TAU * 7 * t))) * Math.exp(-t * 6));

// rain: a dark soft bed + many tiny round plops (nothing high-pitched), then softened again
{
  const secs = 8, n = secs * SR, out = new Float32Array(n);
  const bed = lowpass(0.06);
  for (let i = 0; i < n; i++) out[i] = bed(noise()) * 2.2;
  for (let d = 0; d < 260 * secs; d++) {
    const at = Math.floor(rnd() * (n - 1800)), f = 500 + rnd() * 1400, amp = 0.05 + rnd() * 0.12;
    for (let j = 0; j < 1800; j++) out[at + j] += amp * Math.exp(-j / 160) * Math.sin(TAU * f * j / SR);
  }
  const soft = lowpass(0.35);
  for (let i = 0; i < n; i++) out[i] = soft(out[i]);
  save('rain', norm(out, 0.6));
}
console.log('✓ Audio generated in public/audio');