// Tests what the cloth is, without a browser. The promise is that everyone sees the same cloth on the same day.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ROWS, THREADS, hang, reach, stitch, weave, wholeFlow } from '../cloth.js';
import { all, on } from '../holidays.js';
import { POSE, body, plan } from '../flow.js';

const BAND = POSE * ROWS; // rows for one pose, which starts with its name
const DAY = new Date(2026, 11, 26, 18, 30);

test('everyone sees the same cloth on the same day', () => {
  const morning = plan(0, new Date(2026, 11, 26, 0, 1)), night = plan(0, new Date(2026, 11, 26, 23, 59));
  assert.deepEqual(morning.flow, night.flow);
  for (let i = 0; i < morning.beats * ROWS; i++) assert.deepEqual(weave(morning, i, 63), weave(night, i, 63));
  // chloedegucci.com has its own copy of these rules, and its tests expect the same flow for this day
  assert.deepEqual(plan(0, DAY).flow, ['mountain', 'reach', 'goddess', 'crescent', 'warrior', 'tree', 'balance', 'boat', 'triangle', 'boat', 'triangle', 'balance', 'tree', 'goddess']);
});

test('another day gives another cloth, and yesterday is today a day later', () => {
  const flows = new Set(Array.from({ length: 30 }, (_, ago) => plan(ago, DAY).flow.join()));
  assert.ok(flows.size > 25, `${flows.size} flows in 30 days`);
  assert.deepEqual(plan(1, DAY).flow, plan(0, new Date(2026, 11, 25)).flow);
});

test('every name and pattern can be woven, and both dyes show', () => {
  for (let ago = 0; ago < 14; ago++) {
    const p = plan(ago, DAY);
    for (let i = 0; i < p.beats * ROWS; i++) {
      const row = weave(p, i, 171);
      assert.equal(row.length, 171);
      assert.ok(row.every((c) => c.length === 3 && c.every((v) => v >= 0 && v <= 255)));
    }
  }
  const p = plan(0, DAY), dyed = (berry) => weave({ ...p, mix: () => berry }, 20, 63);
  assert.notDeepEqual(dyed(0), dyed(1));
});

test('the harder the pose, the more berry its cloth has', () => {
  const berry = {}; // for each pose, which rows of its pattern are berry. The first 11 rows hold its name
  for (let ago = 0; ago < 30; ago++) {
    const p = plan(ago, DAY);
    p.flow.forEach((name, n) => {
      for (let i = n * BAND + 11; i < (n + 1) * BAND; i++) (berry[name] ??= []).push(weave(p, i, 171).some((c) => ['196,42,96', '255,206,72'].includes(c.join()))); // the ground and the pattern of the berry dye
    });
  }
  const share = (name) => berry[name].filter(Boolean).length / berry[name].length;
  for (const name of ['mountain', 'reach']) assert.equal(share(name), 0, name);
  for (const name of ['tree', 'triangle']) assert.ok(share(name) > .15 && share(name) < .35, `${name}: ${share(name)}`);
  for (const name of ['warrior', 'crescent', 'goddess']) assert.ok(share(name) > .65 && share(name) < .85, `${name}: ${share(name)}`);
  for (const name of ['balance', 'boat']) assert.equal(share(name), 1, name);
});

test('her lowest part rests on the cloth, and her threads stay on the loom', () => {
  const p = plan(0, DAY);
  for (let beat = 0; beat < p.beats; beat += .25) {
    const joints = body(p, beat);
    assert.equal(Math.max(...joints.map(([, y]) => y)), 0);
    for (const [j] of THREADS) assert.ok(Math.abs(joints[j][0] * reach(63)) < 63);
  }
});

test('every holiday is on its day, and the cloth has room and letters for it', () => {
  const name = (...date) => on(new Date(...date))?.name;
  assert.deepEqual([name(2026, 11, 25), name(2026, 11, 28), name(2027, 8, 24)], ['Christmas', undefined, 'La Mercè']);
  assert.deepEqual([name(2027, 0, 18), name(2027, 4, 31), name(2027, 5, 27), name(2027, 10, 25)], ['Martin Luther King Day', 'Memorial Day', 'Pride', 'Thanksgiving']); // days that move
  assert.deepEqual([name(2027, 2, 26), name(2027, 2, 28), name(2028, 3, 16), name(2030, 3, 21), name(2038, 3, 25)], ['Good Friday', ...Array(4).fill('Easter')]);
  assert.deepEqual([name(2027, 1, 6), all(2050).some((h) => h.name === 'Lunar New Year')], ['Lunar New Year', false]);
  for (const { day, says } of all(2027)) {
    assert.ok(says.length <= 11, `${says} is too long`);
    const p = plan(0, day); // every letter of it can be woven, or this fails
    assert.ok(p.words.filter((word) => word === p.holiday.says).length >= 5);
    for (let i = 0; i < p.beats * ROWS; i++) assert.equal(weave(p, i, 67).length, 67);
  }
});

test('flows and cloths differ in length, and no pose comes twice in a row', () => {
  const days = Array.from({ length: 60 }, (_, ago) => plan(ago, DAY));
  assert.ok(new Set(days.map((p) => p.flow.length)).size > 3 && new Set(days.map((p) => p.lines)).size > 30);
  for (const { flow, lines } of days) assert.ok(flow.length >= 10 && flow.length <= 14 && lines >= 130 && lines < 220 && flow.every((n, i) => n !== flow[i - 1]));
});

test('the saved picture holds whole poses, wherever the loom is', () => {
  const rows = plan(0, DAY).beats * ROWS;
  for (let newest = rows; newest < rows * 2; newest++) {
    const top = wholeFlow(newest);
    assert.equal((top + 1) % BAND, 0, 'the top row is the last one of a pose');
    assert.equal((top - rows + 1) % BAND, 0, 'the bottom row is the first one of a name');
    assert.ok(top <= newest && newest - top < BAND, 'and it is the newest whole flow');
  }
});

test('rows are drawn from edge to edge, and a hanging cloth has a fringe', () => {
  const boxes = [], pen = { fillRect: (...box) => boxes.push(box) };
  stitch(pen, weave(plan(0, DAY), 5, 63), 0, 5, 4, 5);
  assert.equal(boxes[0][0], 0);
  assert.equal(Math.max(...boxes.map(([x, , w]) => x + w)), 315);
  stitch(pen, weave(plan(0, DAY), 5, 63), 0, 3, 4, 6); // too small for gaps
  boxes.length = 0;
  const canvas = { getContext: () => pen };
  const p = plan(3, DAY);
  hang(canvas, p);
  assert.ok(boxes.some(([, y, , h]) => y + h > p.lines * 4 && y + h <= canvas.height));
});
