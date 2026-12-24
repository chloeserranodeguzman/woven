// The cloth. weave() works out the colours of one row, and stitch() draws them.

import { POSE, body, mod } from './flow.js';

export const ROWS = 3; // rows of cloth for each beat

// What each pose weaves. x counts out from the middle, so both sides match, and i counts rows upwards. 0 is the ground, 1 the pattern, 2 the accent
const PATTERNS = {
  mountain: (x, i) => ((x >> 1) + (i >> 1)) % 2,
  reach: (x, i) => (x % 6 < 2 ? (i % 6 < 4 ? 1 : 2) : 0),
  warrior: (x, i) => { const m = mod(x + i, 11); return m < 4 ? 1 : m === 6 ? 2 : 0; },
  triangle: (x, i) => { const wide = (12 - mod(i, 12)) * .6, d = Math.abs(mod(x, 16) - 8); return d < wide - 3 ? 2 : d < wide ? 1 : 0; },
  tree: (x, i) => { const h = mod(i, 12), d = Math.abs(mod(x, 14) - 7); return h < 3 ? (d < 1 ? 2 : 0) : d <= (12 - h) * .6 ? 1 : 0; },
  goddess: (x, i) => { const d = Math.abs(mod(x, 18) - 9) + Math.abs(mod(i, 18) - 9); return d < 4 ? 2 : d >= 6 && d < 9 ? 1 : 0; },
  crescent: (x, i) => { const m = mod(i + Math.abs(mod(x, 14) - 7), 9); return m < 3 ? 1 : m === 5 ? 2 : 0; },
  balance: (x, i) => (i % 8 < 3 ? 1 : i % 8 === 5 && x % 6 < 3 ? 2 : 0),
  boat: (x, i) => { const m = mod(i + Math.round(3 * Math.sin(x * .42)), 8); return m < 3 ? 1 : m === 5 ? 2 : 0; },
};
export const INK = [20, 40, 29], CREAM = [255, 251, 230];
const CITIES = [[[20, 74, 56], [168, 230, 207], CREAM], [[196, 42, 96], [255, 206, 72], [255, 214, 226]]]; // ground, pattern and accent in San Francisco and Barcelona
// The threads: [joint, colour, thick]. Joints are listed at body()
export const THREADS = [[7, [143, 196, 255]], [9, [255, 222, 89]], [3, [126, 217, 87]], [5, [255, 157, 189]], [8, [143, 196, 255], true], [10, [255, 222, 89], true], [4, [126, 217, 87], true], [6, [255, 157, 189], true]];

const speck = (x, y) => mod(Math.sin(x * 127.1 + y * 311.7) * 43758.5453, 1);
const turn = (i) => (Math.imul(i, 0x9E3779B1) >>> 0) / 4294967296; // spreads the two cities evenly through the rows

// One row of cloth, as a colour for each stitch
export const reach = (cols) => (cols > 100 ? .92 : 1.02) * cols; // how far across the cloth the threads spread
export function weave(p, i, cols, mix, ears) {
  const beat = i / ROWS, name = p.flow[mod(Math.floor(beat / POSE), p.flow.length)], at = mod(i, POSE * ROWS), middle = (cols - 1) / 2;
  const [ground, pattern, accent] = CITIES[turn(i >> 1) < mix ? 1 : 0], rim = at === 0 || at === 3, band = at === 1 || at === 2; // a border where one pose ends and the next begins
  const kick = ears ? ears.bass * (i % ROWS ? 10 : 70) : 0, glitter = ears ? ears.high * .16 : 0;
  const row = Array.from({ length: cols }, (_, x) => {
    const out = Math.floor(Math.abs(x - middle));
    if (rim) return INK;
    if (band) return ((out >> 1) + at) % 2 ? pattern : accent;
    if (glitter && speck(x, i) < glitter) return CREAM;
    return [ground, pattern, accent][PATTERNS[name](out, at + 240)].map((v) => Math.min(255, v + kick));
  });
  const now = body(p, beat), before = body(p, beat - 1 / ROWS);
  THREADS.forEach(([j, colour, thick]) => {
    const to = Math.round(middle + now[j][0] * reach(cols)), from = Math.round(middle + before[j][0] * reach(cols)), start = from + Math.sign(to - from); // the whole step, so a fast hand still leaves one unbroken thread
    const lo = Math.min(to, start) - (thick ? 1 : 0), hi = Math.max(to, start) + (thick ? 1 : 0);
    for (let x = lo; x <= hi; x++) if (x >= 0 && x < cols) row[x] = colour;
    if (thick) [lo - 1, hi + 1].forEach((x) => { if (x >= 0 && x < cols) row[x] = INK; });
  });
  return row;
}
const rgb = (c, by, add) => `rgb(${c.map((v) => Math.round(Math.max(0, Math.min(255, v * by + add)))).join()})`;
export function stitch(pen, row, y, wide, tall, i) {
  row.forEach((c, n) => {
    const odd = (n + i) & 1, x = Math.round(n * wide), w = Math.round((n + 1) * wide) - x, gap = wide > 4 ? 1 : 0;
    pen.fillStyle = rgb(c, .62, 0); pen.fillRect(x, y, w, tall);
    pen.fillStyle = rgb(c, 1, odd ? -14 : 6); pen.fillRect(x, y + (odd ? gap : 0), w - gap, tall - gap);
  });
}
