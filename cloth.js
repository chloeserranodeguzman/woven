// The cloth. weave() works out the colours of one row, stitch() draws them, and hang() draws a day as a cloth on the rod.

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
const DYES = [[[20, 74, 56], [168, 230, 207], CREAM], [[196, 42, 96], [255, 206, 72], [255, 214, 226]]]; // ground, pattern and accent: green for calm poses, berry for hard ones
// The threads: [joint, colour]. Joints are listed at body()
export const THREADS = [[8, [143, 196, 255]], [10, [255, 222, 89]], [4, [126, 217, 87]], [6, [255, 157, 189]]];
// The letters of the pose names and the holidays, five stitches wide and seven tall. Each pair of digits is a row, from the top, and its bits are the stitches.
// A name with a new letter needs that letter here
const LETTERS = { A: '0e11111f111111', B: '1e11111e11111e', C: '0e11101010110e', D: '1e11111111111e', E: '1f10101e10101f', F: '1f10101e101010', G: '0e11101711110f', H: '1111111f111111', I: '0e04040404040e', J: '0702020202120c', K: '11121418141211', L: '1010101010101f', M: '111b1515111111', N: '11191513111111', O: '0e11111111110e', P: '1e11111e101010', R: '1e11111e141211', S: '0f10100e01011e', T: '1f040404040404', U: '1111111111110e', V: '11111111110a04', W: '11111115151b11', X: '11110a040a1111', Y: '11110a04040404', ' ': '00000000000000' };
const NAME = 11; // rows of cloth for the band with a pose's name

const speck = (x, y) => mod(Math.sin(x * 127.1 + y * 311.7) * 43758.5453, 1);
const spread = (i) => (Math.imul(i, 0x9E3779B1) >>> 0) / 4294967296; // spreads the two dyes evenly through the rows

export const reach = (cols) => (cols > 100 ? .92 : 1.02) * cols; // how far across the cloth the threads spread

// Is stitch x, y part of this word? Letters are six stitches apart
function lettered(word, x, y) {
  const letter = x >= 0 && word[Math.floor(x / 6)];
  return letter && x % 6 < 5 && parseInt(LETTERS[letter].slice(y * 2, y * 2 + 2), 16) >> (4 - x % 6) & 1;
}

// The top row of the newest whole flow: rows are counted upwards, and a pose ends just under the next one's name
export const wholeFlow = (newest) => Math.floor((newest + 1) / (POSE * ROWS)) * POSE * ROWS - 1;

// One row of cloth, as a colour for each stitch
export function weave(p, i, cols) {
  const beat = i / ROWS, turn = mod(Math.floor(beat / POSE), p.flow.length), name = p.flow[turn], word = p.words[turn], look = p.looks[turn], at = mod(i, POSE * ROWS), middle = (cols - 1) / 2;
  const [ground, pattern, accent] = DYES[spread(i >> 1) < p.mix(beat) ? 1 : 0];
  const from = Math.round(middle - (word.length * 6 - 1) / 2), to = from + word.length * 6 - 2; // the first and last stitch of the name
  const band = at < NAME, trim = at === 0 || at === NAME - 1, inside = at > 1 && at < NAME - 2; // each pose starts with its name, or with the holiday
  const colours = look.swap ? [pattern, ground, accent] : [ground, pattern, accent];
  const row = Array.from({ length: cols }, (_, x) => {
    const out = Math.floor(Math.abs(x - middle));
    if (trim) return pattern;
    if (band && x > from - 4 && x < to + 4) return inside && lettered(word, x - from, NAME - 3 - at) ? CREAM : INK;
    if (band) return inside && (out + at) % 6 < 2 ? pattern : INK;
    const aside = look.side && out > look.from; // some poses share the cloth with another pattern, with a dark line between them
    if (look.side && out === look.from) return INK;
    return colours[PATTERNS[aside ? look.side : name](Math.floor(out / look.wide) + look.slip, at + 240)];
  });
  const now = body(p, beat), before = body(p, beat - 1 / ROWS);
  THREADS.forEach(([j, colour]) => {
    const end = Math.round(middle + now[j][0] * reach(cols)), last = Math.round(middle + before[j][0] * reach(cols)), start = last + Math.sign(end - last); // the whole step, so a fast hand still leaves one unbroken thread
    for (let x = Math.min(end, start); x <= Math.max(end, start); x++) if (x >= 0 && x < cols && !(band && x > from - 3 && x < to + 3)) row[x] = colour; // threads pass behind the name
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

// A finished cloth for one day, with fringe at the bottom
const ACROSS = 67, FRINGE = 34; // stitches across a cloth on the rod, and pixels of fringe under it
export function hang(canvas, p) {
  canvas.width = ACROSS * 5; canvas.height = p.lines * 4 + FRINGE;
  const pen = canvas.getContext('2d'), top = Math.floor(p.beats * ROWS * 1.62), dye = DYES[p.mix((top - p.lines) / ROWS) > .5 ? 1 : 0];
  for (let x = 0; x < ACROSS; x++) { pen.fillStyle = rgb(dye[x % 4 === 1 ? 1 : 0], 1, 0); pen.fillRect(x * 5 + 1, p.lines * 4 - 2, 3, FRINGE * (.7 + speck(x, p.day.getDate()) * .3)); }
  for (let y = 0; y < p.lines; y++) stitch(pen, weave(p, top - y, ACROSS), y * 4, 5, 4, top - y);
}
