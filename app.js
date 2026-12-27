// The page: the loom, the mixer, this week's cloths and the saved picture.

import { Mix } from './audio.js';
import { draw as drawChloe } from './chloe.js';
import { INK, ROWS, THREADS, hang, reach, stitch, weave, wholeFlow } from './cloth.js';
import { POSE, body, plan } from './flow.js';

const $ = (s) => document.querySelector(s), make = (tag, props) => Object.assign(document.createElement(tag), props);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const BPM = 104; // the speed of the mix in audio.js

const loom = $('#loom'), canvas = $('#loom canvas'), pen = canvas.getContext('2d'), pose = drawChloe(loom);
const cloth = make('canvas', {}), sew = cloth.getContext('2d'); // the finished cloth, which slides down as rows are added
let p, beat, rows = [], woven = 0; // the day's flow, where we are in it, the cloth's rows (newest first), and the number of the newest
let how = []; // the mix and the sound each row was woven with, so the cloth can be woven again at another size. One pose longer than the cloth, for the saved picture
let W = 0, H = 0, sharp = 1, cols, wide, tall, edge, joints, posed = -1; // edge: where the cloth starts
let fader = 0, mixing = false, playing = false; // until someone uses the mixer, the cloth follows the day's own mix
const mixNow = () => (mixing ? fader : p.mix(beat));
const knob = $('#fader'), paused = () => loom.getAttribute('aria-pressed') === 'true';
const place = (m) => (m < .02 ? 'San Francisco' : m > .98 ? 'Barcelona' : `${Math.round(m * 100)}% of the way to Barcelona`);
function point(m) { // the crossfader sits where the dye is, also while the day mixes itself
  const at = Math.round(m * 100);
  if (+knob.value !== at) { knob.value = at; knob.setAttribute('aria-valuetext', place(m)); if (playing) Mix.fade(m); }
}

const again = (n) => weave(p, woven - n, cols, how[n].mix, how[n].ears); // row n of the cloth, as it was woven
const density = () => Math.min(2, devicePixelRatio || 1); // more changes nothing you can see
function fit() { // size everything, and weave the cloth so far
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w) return;
  sharp = density();
  W = canvas.width = Math.round(w * sharp); H = canvas.height = Math.round(h * sharp);
  cols = Math.max(63, Math.min(171, Math.round(w / 6.4))) | 1; wide = W / cols; tall = Math.max(2, Math.round(wide * .84)); edge = Math.round(H * .52);
  woven = Math.floor(beat * ROWS);
  for (let n = 0; n < (p.beats + POSE) * ROWS; n++) how[n] ??= { mix: p.mix((woven - n) / ROWS) }; // nobody was here for this row, so the day dyed it
  rows = Array.from({ length: p.beats * ROWS }, (_, n) => again(n));
  cloth.width = W; cloth.height = H - edge + tall * 2;
  rows.forEach((row, n) => { if (n * tall < cloth.height) stitch(sew, row, n * tall, wide, tall, woven - n); });
  posed = -1; draw();
}

function draw() {
  if (density() !== sharp) return fit(); // the window moved to a sharper screen, or the page was zoomed
  const line = beat * ROWS, ears = playing ? Mix.levels() : null, mix = mixNow();
  if (!mixing) point(mix);
  while (woven < Math.floor(line)) { // a new row: everything moves down one, and it goes on top
    const row = weave(p, ++woven, cols, mix, ears);
    rows.unshift(row); rows.pop();
    how.unshift({ mix, ears: ears && { ...ears } }); how.pop();
    sew.drawImage(cloth, 0, tall); stitch(sew, row, 0, wide, tall, woven);
  }

  // She's animated like clay: twelve poses a second, while the cloth stays smooth
  const size = Math.min(edge * .86, W * .8), x = W / 2, y = edge - Math.max(8, H * .03), tick = Math.floor(beat * 60 / BPM * 12);
  if (tick !== posed) { posed = tick; joints = body(p, beat); pose(joints, x / sharp, y / sharp, size / sharp, mix < .5); } // headphones are for San Francisco

  // The bare threads behind her
  pen.fillStyle = '#fffbe6'; pen.fillRect(0, 0, W, edge);
  pen.fillStyle = '#14281d1c';
  for (let n = 1; n < cols; n += 2) pen.fillRect(Math.round(n * wide), 0, Math.max(1, Math.round(wide * .16)), edge);

  // The threads she's pulling, from each joint to its place in the cloth
  pen.lineCap = 'round';
  THREADS.forEach(([j, colour]) => {
    const hx = x + joints[j][0] * size, hy = y + joints[j][1] * size, to = (Math.round((cols - 1) / 2 + joints[j][0] * reach(cols)) + .5) * wide;
    [[INK, 3], [colour, 1.6]].forEach(([ink, w]) => {
      pen.strokeStyle = `rgb(${ink})`; pen.lineWidth = w * sharp;
      pen.beginPath(); pen.moveTo(hx, hy); pen.quadraticCurveTo(hx + (to - hx) * .35, hy + (edge - hy) * .75, to, edge); pen.stroke();
    });
  });

  // The cloth, and the bar above it, which thickens with the bass
  pen.drawImage(cloth, 0, edge - tall + Math.round((line - Math.floor(line)) * tall));
  pen.fillStyle = '#14281d'; pen.fillRect(0, edge - tall * 1.2, W, tall * 1.6);
  pen.fillStyle = mix < .5 ? '#a8e6cf' : '#ffde59'; pen.fillRect(0, edge - tall * .9, W, tall * (.5 + (ears ? ears.bass * .7 : 0)));
}

// Tells the visitor something: in the line under the mixer, and to screen readers
const hint = $('#hint span'), hand = $('#hand');
const say = (text) => { $('#said').textContent = text; };
let trouble;
function guide() { // what the line says when nothing went wrong
  clearTimeout(trouble); hand.hidden = !mixing;
  hint.textContent = mixing ? 'You’re mixing this cloth.' : playing ? 'The day is mixing. Move the crossfader to take over.' : `Play the mix and move the crossfader: the cloth remembers what you did until you close the page.${still ? ' Press the loom to weave one pose.' : ''}`;
}
function tell(text) { guide(); hint.textContent = text; trouble = setTimeout(guide, 8000); }
function sorry(text) { tell(text); say(text); }

// It runs only while it's on screen, and a tap pauses it
const rest = $('#rest');
let frame, last = 0, seen = false, held = false; // held: the mix is waiting for the loom to go on
function pause(on) { // the mix stops with the loom, and comes back with it
  loom.setAttribute('aria-pressed', on); rest.textContent = on ? 'Go on weaving' : 'Pause the loom'; say(on ? 'Paused' : 'Weaving'); run();
  if (on && playing) { held = true; music(false); } else if (!on && held) { held = false; music(true); }
}
function run() {
  cancelAnimationFrame(frame);
  if (still || !seen || paused()) return;
  last = performance.now();
  const loop = (now) => { beat += Math.max(0, Math.min(.05, (now - last) / 1000)) * BPM / 60; last = now; if (W) draw(); frame = requestAnimationFrame(loop); };
  frame = requestAnimationFrame(loop);
}
if (still) { // nothing moves by itself, so there is nothing to pause: each press weaves one pose, all at once
  loom.removeAttribute('aria-pressed'); rest.hidden = true;
  loom.addEventListener('click', () => { beat += POSE; draw(); say(`Woven: ${p.flow[Math.floor(beat / POSE) % p.flow.length]}`); });
} else [loom, rest].forEach((b) => b.addEventListener('click', () => pause(!paused())));

// The mixer
const take = () => { mixing = true; fader = knob.value / 100; guide(); }; // from here on the visitor mixes, starting where the day's mix was
let before; // the mix as it was when a finger came down
knob.addEventListener('pointerdown', () => { before = { mixing, fader, how }; take(); });
knob.addEventListener('pointercancel', () => { // the finger was scrolling the page, so it never meant the crossfader
  ({ mixing, fader } = before); point(mixNow()); guide();
  if (still) { ({ how } = before); fit(); } else if (paused()) { posed = -1; draw(); }
});
knob.addEventListener('input', () => {
  take(); Mix.fade(fader); knob.setAttribute('aria-valuetext', place(fader));
  if (still) { how = how.map(() => ({ mix: fader })); fit(); } // a still cloth takes the new dye all at once
  else if (paused()) { posed = -1; draw(); } // the bar and her headphones still answer
});
hand.addEventListener('click', () => { // hands the crossfader back
  mixing = false; guide(); knob.focus();
  if (still) { how = []; fit(); } else if (paused()) { posed = -1; draw(); }
});
const deck = $('#play');
deck.style.setProperty('--beat', `${60 / BPM}s`); // its dot pulses in time
let turn = 0, starting = false; // `turn` counts presses, so a late answer from the browser can't undo a newer one
const heard = () => Promise.race([Mix.start(), new Promise((_, late) => setTimeout(late, 4000, new Error('No sound')))]);
function show(on) { playing = on; starting = false; deck.textContent = on ? 'Stop the mix' : 'Play the mix'; deck.classList.toggle('on', on); guide(); }
async function music(on) { // it only says it plays once it does
  const mine = ++turn;
  if (!on) { Mix.stop(); return show(false); }
  starting = true; take(); Mix.fade(fader);
  try { await heard(); } catch (e) {
    if (mine === turn) { Mix.stop(); show(false); sorry('The sound didn’t start. Press Play the mix to try again.'); }
    return;
  }
  if (mine === turn) show(true); else if (!playing && !starting) Mix.stop();
}
deck.addEventListener('click', () => { held = false; if (!playing && !still && paused()) pause(false); music(!playing && !starting); }); // the mix sets a paused loom going again
document.addEventListener('visibilitychange', () => { if (document.hidden && (playing || starting)) music(false); }); // phones cut the sound anyway

// This week: a cloth for each day, hanging from a rod
const days = $('#week');
let today = new Date(); // the day the rod was hung on. Every label counts from it, and turnOver() moves it on after midnight
const same = (a, b) => a.toDateString() === b.toDateString();
const label = (day) => (same(day, today) ? 'Today' : day.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' })); // the same words on the rod and on the loom
const long = (day) => day.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
const kept = {}; // each day's cloth and mix as you left them, until the page closes
function name() { // everything that says which day is on the loom
  $('#day').textContent = label(p.day);
  loom.setAttribute('aria-label', `${label(p.day)}. ${still ? 'Weave one pose on' : 'Pause'} the loom, where mini Chloe does yoga and threads run from her hands and feet into a patterned cloth`);
  $('#flow').textContent = `${same(p.day, today) ? 'Today\'s flow' : `The flow for ${long(p.day)}`}: ${p.flow.join(', ')}. Then it starts again.`;
  rod.forEach((b) => b.setAttribute('aria-pressed', same(b.day, p.day)));
}
function open(day) {
  if (p && same(day, p.day)) return; // it's on the loom already, with whatever was mixed into it
  if (p) kept[p.day.toDateString()] = { how, beat, mixing, fader };
  p = plan(0, day);
  const left = kept[p.day.toDateString()] ?? { how: [], beat: p.beats * 1.62, mixing: false, fader }; // partway through a flow, on a cloth that's already growing
  ({ how, beat } = left);
  if (!playing) { // a new day mixes itself and one you mixed has your mix, unless you're in the middle of another
    ({ mixing, fader } = left);
    if (mixing) point(fader);
  }
  guide(); fit(); name();
}
const rod = Array.from({ length: 7 }, () => { // oldest first
  const b = make('button', { type: 'button' });
  b.append(make('canvas', {}), make('span', {}));
  b.addEventListener('click', () => {
    const { day } = b; // the day its label says, also when midnight just passed
    turnOver(); open(day); say(`${label(day)}, the cloth for ${long(day)} is on the loom`);
    loom.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' }); // on a phone it can be off screen
  });
  return b;
});
function week() {
  rod.forEach((b, i) => {
    const q = plan(6 - i, today); b.day = q.day;
    hang(b.firstChild, q); b.lastChild.textContent = label(q.day);
    b.setAttribute('aria-label', `${label(q.day)}, the cloth for ${long(q.day)}`);
  });
}
let midnight;
function turnOver() { // after midnight the rod moves on a day. The loom keeps the cloth it has, under that day's own name
  const now = new Date();
  clearTimeout(midnight); midnight = setTimeout(turnOver, new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now + 50);
  if (same(now, today)) return;
  today = now; week(); name();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) turnOver(); }); // a sleeping computer or phone can miss midnight
week(); days.append(...rod);

$('.rack').scrollLeft = 1e4; // on a phone the rod is wider than the screen, and today hangs at its end

// Save the last whole flow as a picture
const keep = $('#save'), ask = keep.textContent;
let back;
function saved() { // say so for two seconds, on the button and to screen readers
  keep.style.minWidth = `${keep.offsetWidth}px`; // so the shorter word doesn't move the buttons
  keep.textContent = 'Saved'; say('Saved. The picture has the last whole flow'); tell('Saved. The picture has the last whole flow, so it can differ a little from the loom.');
  clearTimeout(back); back = setTimeout(() => { keep.textContent = ask; say(''); keep.style.minWidth = ''; }, 2000);
}
const unsaved = () => sorry('The picture couldn’t be saved. Try once more.');
function picture() { // a canvas with whole poses only, from the first row of a name
  const newer = woven - wholeFlow(woven);
  const w = 1400 / cols, h = Math.round(w * .84), pad = 100, c = make('canvas', { width: 1400 + pad * 2, height: rows.length * h + pad * 2 + 90 }), ink = c.getContext('2d');
  ink.fillStyle = '#fffbe6'; ink.fillRect(0, 0, c.width, c.height);
  ink.translate(pad, pad); rows.forEach((_, n) => stitch(ink, again(n + newer), n * h, w, h, woven - newer - n)); ink.resetTransform();
  ink.fillStyle = '#14281d'; ink.font = '800 44px Archivo, sans-serif';
  ink.fillText(p.day.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), pad, c.height - 72);
  ink.textAlign = 'right'; ink.fillText('chloedegucci.com', c.width - pad, c.height - 72);
  return c;
}
keep.addEventListener('click', () => {
  try { picture().toBlob((file) => {
    if (!file) return unsaved(); // the browser had no room for it
    const two = (n) => `${n}`.padStart(2, 0), a = make('a', { href: URL.createObjectURL(file), download: `woven-${p.day.getFullYear()}-${two(p.day.getMonth() + 1)}-${two(p.day.getDate())}.png` });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    saved();
  }); } catch (e) { unsaved(); }
});

open(today); turnOver();
$('#late').remove(); // the words for when this file didn't load
new ResizeObserver(() => { if (Math.round(canvas.clientWidth * sharp) !== W || Math.round(canvas.clientHeight * sharp) !== H) fit(); }).observe(canvas);
new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(loom);
