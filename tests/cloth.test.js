import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ROWS, wholeFlow, weave } from '../cloth.js';
import { POSE, plan } from '../flow.js';

const BAND = POSE * ROWS; // rows for one pose, which starts with its name

test('the saved picture holds whole poses, wherever the loom is', () => {
  const rows = plan(0).beats * ROWS;
  for (let newest = 300; newest < 300 + rows; newest++) {
    const top = wholeFlow(newest);
    assert.equal(top % BAND, BAND - 1, 'the top row is the last one of a pose');
    assert.equal((top - rows + 1) % BAND, 0, 'the bottom row is the first one of a name');
    assert.ok(top <= newest && newest - top < BAND, 'and it is the newest whole flow');
  }
});

test('everyone sees the same flow on the same day, and every name can be woven', () => {
  for (let ago = 0; ago < 60; ago++) {
    const p = plan(ago);
    assert.deepEqual(p.flow, plan(ago).flow);
    for (let i = 0; i < p.beats * ROWS; i += 5) assert.ok(weave(p, i, 63, .5).every((stitch) => stitch.length === 3));
  }
});
