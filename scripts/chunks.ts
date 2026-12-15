/** Prints a GitHub-Actions matrix.  usage: tsx scripts/chunks.ts render|reels   env: REELS="1,2,3" CHUNKS=4 */
const FPS = 60, TOTAL = 150 * FPS;
const mode = process.argv[2] ?? 'render';
const reels = (process.env.REELS ?? '1,2,3,4,5,6,7,8,9,10,11,12').split(',').map((s) => Number(s.trim())).filter((n) => n >= 1 && n <= 12);
const chunks = Math.max(1, Math.min(10, Number(process.env.CHUNKS ?? 4)));
if (!reels.length) throw new Error('No valid reel numbers in REELS');
const pad = (n: number) => String(n).padStart(2, '0');

if (mode === 'reels') {
  console.log(JSON.stringify({include: reels.map((r) => ({reel: pad(r)}))}));
} else {
  const size = Math.ceil(TOTAL / chunks);
  const include = reels.flatMap((r) => Array.from({length: chunks}, (_, i) => ({
    reel: pad(r), idx: pad(i), start: i * size, end: Math.min(TOTAL - 1, (i + 1) * size - 1),
  })));
  console.log(JSON.stringify({include}));
}