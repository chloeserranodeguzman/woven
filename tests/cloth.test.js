// Tests what the cloth is, without a browser. The promise is that everyone sees the same cloth on the same day.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ROWS, THREADS, hang, reach, stitch, weave, wholeFlow } from '../cloth.js';
import { POSE, body, plan } from '../flow.js';

const BAND = POSE * ROWS; // rows for one pose, which starts with its name
const DAY = new Date(2026, 11, 26, 18, 30);

test('everyone sees the same cloth on the same day', () => {
  const morning = plan(0, new Date(2026, 11, 26, 0, 1)), night = plan(0, new Date(2026, 11, 26, 23, 59));
  assert.deepEqual(morning.flow, night.flow);
  for (let i = 0; i < morning.beats * ROWS; i++) assert.deepEqual(weave(morning, i, 63, morning.mix(i / ROWS)), weave(night, i, 63, night.mix(i / ROWS)));
  // chloedegucci.com has its own copy of these rules, and its tests expect the same flow for this day
  assert.deepEqual(plan(0, DAY).flow, ['mountain', 'reach', 'goddess', 'warrior', 'tree', 'crescent', 'balance', 'triangle']);
});

test('another day gives another cloth, and yesterday is today a day later', () => {
  const flows = new Set(Array.from({ length: 30 }, (_, ago) => plan(ago, DAY).flow.join()));
  assert.ok(flows.size > 25, `${flows.size} flows in 30 days`);
  assert.deepEqual(plan(1, DAY).flow, plan(0, new Date(2026, 11, 25)).flow);
});

test('every name and pattern can be woven, also with sound, and the two cities dye it', () => {
  for (let ago = 0; ago < 14; ago++) {
    const p = plan(ago, DAY);
    for (let i = 0; i < p.beats * ROWS; i++) {
      const row = weave(p, i, 171, .5, { bass: 1, mid: 1, high: 1 });
      assert.equal(row.length, 171);
      assert.ok(row.every((c) => c.length === 3 && c.every((v) => v >= 0 && v <= 255)));
    }
  }
  const p = plan(0, DAY);
  assert.notDeepEqual(weave(p, 20, 63, 0), weave(p, 20, 63, 1));
});

test('her lowest part rests on the cloth, and her threads stay on the loom', () => {
  const p = plan(0, DAY);
  for (let beat = 0; beat < p.beats; beat += .25) {
    const joints = body(p, beat);
    assert.equal(Math.max(...joints.map(([, y]) => y)), 0);
    for (const [j] of THREADS) assert.ok(Math.abs(joints[j][0] * reach(63)) < 63);
  }
});

test('the saved picture holds whole poses, wherever the loom is', () => {
  const rows = plan(0, DAY).beats * ROWS;
  for (let newest = 300; newest < 300 + rows; newest++) {
    const top = wholeFlow(newest);
    assert.equal((top + 1) % BAND, 0, 'the top row is the last one of a pose');
    assert.equal((top - rows + 1) % BAND, 0, 'the bottom row is the first one of a name');
    assert.ok(top <= newest && newest - top < BAND, 'and it is the newest whole flow');
  }
});

test('rows are drawn from edge to edge, and a hanging cloth has a fringe', () => {
  const boxes = [], pen = { fillRect: (...box) => boxes.push(box) };
  stitch(pen, weave(plan(0, DAY), 5, 63, 0), 0, 5, 4, 5);
  assert.equal(boxes[0][0], 0);
  assert.equal(Math.max(...boxes.map(([x, , w]) => x + w)), 315);
  stitch(pen, weave(plan(0, DAY), 5, 63, 0), 0, 3, 4, 6); // too small for gaps
  boxes.length = 0;
  const canvas = { getContext: () => pen };
  hang(canvas, plan(3, DAY));
  assert.ok(boxes.some(([, y, , h]) => y + h > 96 * 4 && y + h <= canvas.height));
});
