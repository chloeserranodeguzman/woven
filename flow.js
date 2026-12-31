// The yoga. A flow is picked by the date, and body() says where every joint is at any moment.

import { on } from './holidays.js';

const RAD = Math.PI / 180;
export const mod = (a, b) => ((a % b) + b) % b;

export const POSE = 8; // beats for each pose

// The poses, as angles in degrees: 0 points down, 90 right, 180 up.
// [lean of the back, left upper arm, left forearm, right upper arm, right forearm, left thigh, left shin, right thigh, right shin]
const POSES = {
  mountain: [0, -22, -12, 22, 12, -6, -3, 6, 3], reach: [0, -152, -186, 152, 186, -6, -3, 6, 3],
  warrior: [0, -90, -90, 90, 90, -54, -54, 78, 0], triangle: [62, -180, -180, 4, 2, -30, -30, 30, 30],
  tree: [0, -140, -206, 140, 206, 0, 0, 68, -74], goddess: [0, -88, -172, 88, 172, -72, -4, 72, 4],
  crescent: [-8, -158, -184, 150, 178, -58, -60, 76, 0], balance: [84, 84, 90, 96, 90, -94, -92, 0, 0],
  boat: [-30, 84, 92, 96, 88, 120, 112, 114, 106],
};
// How hard each pose is, from 0 to 1. It's also how much of its cloth is berry
const EFFORT = { mountain: 0, reach: 0, tree: .25, triangle: .25, warrior: .75, crescent: .75, goddess: .75, balance: 1, boat: 1 };
const mirrored = ([lean, a, b, c, d, e, f, g, h]) => [-lean, -c, -d, -a, -b, -g, -h, -e, -f];

// Random numbers that come out the same for the same seed
const dice = (seed) => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

export function plan(ago, today = new Date()) { // the flow for a day: the same all day, for everyone
  const day = new Date(today); day.setHours(12, 0, 0, 0); day.setDate(day.getDate() - ago);
  const roll = dice(day.getFullYear() * 10000 + (day.getMonth() + 1) * 100 + day.getDate()), names = Object.keys(POSES), any = (list) => list[Math.floor(roll() * list.length)];
  const rest = [], length = 8 + Math.floor(roll() * 5); // how many poses come after mountain and reach
  while (rest.length < length) { // every pose once before one comes back, and never the same one twice in a row
    const bag = names.slice(2);
    for (let i = bag.length - 1; i; i--) { const j = Math.floor(roll() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
    if (bag[0] === rest.at(-1)) bag.reverse();
    rest.push(...bag);
  }
  const flow = [...names.slice(0, 2), ...rest.slice(0, length)], holiday = on(day);
  return { day, flow, holiday, beats: flow.length * POSE, poses: flow.map((n, i) => (i > 1 && roll() < .5 ? mirrored(POSES[n]) : POSES[n])),
    words: flow.map((n, i) => (holiday && i % 2 ? holiday.says : n.toUpperCase())), // on a holiday every other band says so
    looks: flow.map(() => ({ wide: roll() < .3 ? 2 : 1, slip: Math.floor(roll() * 9), swap: roll() < .4, side: roll() < .5 ? any(names) : null, from: 12 + Math.floor(roll() * 14) })), // how each pose is woven that day, see weave()
    lines: 130 + Math.floor(roll() * 90), // rows of the cloth on the rod
    mix: (beat) => EFFORT[flow[mod(Math.floor(beat / POSE), flow.length)]] }; // how much berry the cloth has there: 0 is all green, 1 is all berry
}

// Where her joints are. 0 head, 1 neck, 2 hips, 3 and 4 left elbow and hand, 5 and 6 right, 7 and 8 left knee and foot, 9 and 10 right, 11 and 12 shoulders, 13 and 14 tops of the legs
export function body(p, beat) {
  const n = p.poses.length, i = Math.floor(beat / POSE), s = Math.min(1, mod(beat, POSE) / POSE / .62), f = s * s * (3 - 2 * s), was = p.poses[mod(i - 1, n)], next = p.poses[mod(i, n)];
  const a = was.map((v, j) => (v + (next[j] - v) * f + Math.sin(beat * .8 + j) * 1.2) * RAD), go = ([x, y], t, len) => [x + Math.sin(t) * len, y + Math.cos(t) * len];
  const up = Math.PI - a[0], across = up - Math.PI / 2, hips = [0, 0], neck = go(hips, up, .24), chest = go(hips, up, .215);
  const [l, r] = [go(chest, across, -.055), go(chest, across, .055)], [m, o] = [go(hips, across, -.035), go(hips, across, .035)];
  const [el, er, kl, kr] = [go(l, a[1], .18), go(r, a[3], .18), go(m, a[5], .21), go(o, a[7], .21)];
  const all = [go(neck, up, .135), neck, hips, el, go(el, a[2], .18), er, go(er, a[4], .18), kl, go(kl, a[6], .21), kr, go(kr, a[8], .21), l, r, m, o];
  const xs = all.map(([x]) => x), low = Math.max(...all.map(([, y]) => y)), middle = (Math.min(...xs) + Math.max(...xs)) / 2 * .85;
  return Object.assign(all.map(([x, y]) => [x - middle, y - low]), { lean: a[0] }); // the lowest part of her rests on the cloth
}
