// Opens Woven in Chrome at laptop and phone size and does what a visitor does. Any error or missing file fails.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { serve } from './server.js';

const SIZES = {
  laptop: { viewport: { width: 1280, height: 800 } },
  phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
};
const AXE = readFileSync(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');
// A broken page must not hold up every other check on this Mac. A test that fails never closes its window, so after
// three of those the rest fails at once. And whatever happens, it all ends after five minutes.
const left = new Set();
async function fresh(options) { // a new, empty browser window
  if (left.size > 2) throw new Error('Three tests before this one failed, so this one was not tried.');
  const context = await browser.newContext(options);
  left.add(context); context.on('close', () => left.delete(context));
  return context;
}
setTimeout(() => { console.error('Failed: the browser tests took more than five minutes, so they were stopped.'); process.exit(1); }, 5 * 60_000).unref();

// Tests wait for the thing itself and never a fixed time, because a busy Mac is slow. These two help:
// `frames` lets the page draw itself a few times, to see that nothing changed. `until` asks again until something is true.
const frames = (page, n = 2) => page.evaluate((left) => new Promise((done) => { const next = () => (left-- ? requestAnimationFrame(next) : done()); next(); }), n);
async function until(ask, what) {
  for (const end = Date.now() + 60_000; !await ask();) {
    if (Date.now() > end) throw new Error(`Still waiting after a minute: ${what}`);
    await new Promise((next) => { setTimeout(next, 50); });
  }
}

let site, browser;
before(async () => { site = await serve(); browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] }); });
after(async () => { await browser?.close(); site?.close(); });

async function open(size, { broken, ...options } = {}) { // broken: runs in the page first, to take something away from it
  const context = await fresh({ ...SIZES[size], acceptDownloads: true, ...options }), page = await context.newPage(), wrong = [];
  page.setDefaultTimeout(60_000);
  page.on('console', (m) => { if (m.type() === 'error') wrong.push(m.text()); });
  page.on('pageerror', (e) => wrong.push(`${e}`));
  page.on('response', (r) => { if (r.status() >= 400) wrong.push(`${r.status()} ${r.url()}`); });
  if (broken) await page.addInitScript(broken);
  await page.goto(site.address);
  await page.waitForFunction(() => !document.querySelector('#late') && document.querySelector('#loom canvas').width > 300); // the loom has started
  return { page, context, wrong };
}
const words = (page, what) => page.locator(what).innerText();
const picture = (page) => page.locator('#loom canvas').evaluate((c) => c.toDataURL());

for (const size of Object.keys(SIZES)) describe(size, () => {
  test('today’s cloth is on the loom, and nothing is wrong', async () => {
    const { page, context, wrong } = await open(size);
    assert.equal(await words(page, '#day'), 'Today');
    assert.match(await words(page, '#flow'), /^Today's flow: mountain, reach/);
    assert.equal(await page.locator('#week button').count(), 7);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
    await page.evaluate(AXE);
    assert.deepEqual(await page.evaluate(async () => (await window.axe.run()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target)}`)), []);
    assert.deepEqual(wrong, []);
    await context.close();
  });

  test('the crossfader dyes the cloth, each day keeps its own, and the day can have it back', async () => {
    const { page, context, wrong } = await open(size, { reducedMotion: 'reduce' }); // a still cloth takes the dye at once, so it can be compared
    const own = await picture(page), at = await page.locator('#fader').inputValue();
    await page.locator('#fader').fill('0'); const green = await picture(page);
    await page.locator('#fader').fill('100'); const red = await picture(page);
    assert.notEqual(green, red);
    await page.locator('#week button').nth(2).click();
    assert.equal(await words(page, '#day'), await words(page, '#week button:nth-child(3)'));
    assert.notEqual(await picture(page), red);
    await page.locator('#week button').nth(6).click();
    assert.equal(await picture(page), red, 'today is as it was left');
    await page.locator('#fader').fill('100'); await page.locator('#hand').click();
    assert.equal(await page.locator('#fader').inputValue(), at);
    assert.equal(await picture(page), own);
    assert.deepEqual(wrong, []);
    await context.close();
  });

  test('the mix plays and stops, and waits while the loom is paused', async () => {
    const { page, context, wrong } = await open(size);
    const says = (text) => page.waitForFunction((t) => document.querySelector('#play').textContent === t, text);
    await page.locator('#play').click(); await says('Stop the mix');
    await page.locator('#loom').click(); await says('Play the mix');
    assert.equal(await page.locator('#loom').getAttribute('aria-pressed'), 'true');
    const held = await picture(page); await frames(page, 20);
    assert.equal(await picture(page), held, 'nothing moves');
    await page.locator('#loom').click(); await says('Stop the mix');
    await until(async () => await picture(page) !== held, 'the loom to go on');
    await page.locator('#play').click(); await says('Play the mix');
    assert.deepEqual(wrong, []);
    await context.close();
  });

  test('a cloth is saved with its date in the name', async () => {
    const { page, context, wrong } = await open(size);
    await page.locator('#week button').nth(5).click(); // yesterday
    const [file] = await Promise.all([page.waitForEvent('download'), page.locator('#save').click()]);
    const day = new Date(); day.setDate(day.getDate() - 1);
    const two = (n) => `${n}`.padStart(2, 0);
    assert.equal(file.suggestedFilename(), `woven-${day.getFullYear()}-${two(day.getMonth() + 1)}-${two(day.getDate())}.png`);
    assert.equal(await words(page, '#save'), 'Saved');
    assert.match(await words(page, '#hint'), /last whole flow/, 'and it says which cloth is in the picture');
    assert.deepEqual(wrong, []);
    await context.close();
  });
});

test('a day you mixed still has your mix when you come back to it', async () => {
  const context = await fresh({ ...SIZES.laptop, reducedMotion: 'reduce' }), page = await context.newPage();
  page.setDefaultTimeout(60_000);
  await page.clock.setFixedTime(new Date(2026, 11, 27, 12)); // a day that mixes itself to the other city
  await page.goto(site.address);
  await page.waitForFunction(() => !document.querySelector('#late') && document.querySelector('#loom canvas').width > 300);
  const fader = () => page.locator('#fader').inputValue(), press = (n) => page.locator('#week button').nth(n).click();
  assert.equal(await fader(), '0');
  await page.locator('#fader').fill('100');
  const mixed = await picture(page);
  await press(2);
  assert.ok(!await page.locator('#hand').isVisible(), 'a day nobody touched mixes itself');
  await press(6);
  assert.equal(await fader(), '100');
  assert.equal(await page.locator('#fader').getAttribute('aria-valuetext'), 'Barcelona');
  assert.equal(await picture(page), mixed);
  await page.locator('#hand').click();
  assert.equal(await fader(), '0', 'and the day can have it back');
  await context.close();
});

test('a page left open past midnight keeps each cloth with its own day', async () => {
  const context = await fresh({ ...SIZES.laptop, acceptDownloads: true, reducedMotion: 'reduce' }), page = await context.newPage();
  page.setDefaultTimeout(60_000);
  await page.clock.install({ time: new Date(2026, 11, 26, 23, 50) });
  await page.goto(site.address);
  await page.waitForFunction(() => !document.querySelector('#late') && document.querySelector('#loom canvas').width > 300);
  const flow = async () => (await words(page, '#flow')).split(': ')[1].split('.')[0];
  const hung = (n) => page.locator('#week canvas').nth(n).evaluate((c) => c.toDataURL());
  const saves = async () => (await Promise.all([page.waitForEvent('download'), page.locator('#save').click()]))[0].suggestedFilename();
  await page.locator('#fader').fill('100');
  const saturday = await flow(), cloth = await picture(page), hanging = await hung(6);
  await page.clock.fastForward('20:00'); // ten past midnight, so it's Sunday

  assert.equal(await words(page, '#day'), 'Sat 26', 'the loom still has Saturday, under its own name');
  assert.equal(await flow(), saturday);
  assert.equal(await picture(page), cloth);
  assert.equal(await saves(), 'woven-2026-12-26.png');
  assert.equal(await words(page, '#week button:nth-child(6)'), 'Sat 26');
  assert.equal(await page.locator('#week button').nth(5).getAttribute('aria-pressed'), 'true');
  assert.equal(await hung(5), hanging, 'and it hangs one place further');

  await page.locator('#week button').nth(6).click(); // today, which is Sunday
  assert.equal(await words(page, '#day'), 'Today');
  assert.notEqual(await flow(), saturday);
  assert.equal(await saves(), 'woven-2026-12-27.png');
  await page.locator('#week button').nth(5).click();
  assert.equal(await flow(), saturday);
  assert.equal(await picture(page), cloth, 'Saturday is as it was left, mix and all');
  assert.equal(await saves(), 'woven-2026-12-26.png');
  await context.close();
});

test('a computer that slept past midnight opens the day its label said', async () => {
  const context = await fresh({ ...SIZES.laptop, reducedMotion: 'reduce' }), page = await context.newPage();
  page.setDefaultTimeout(60_000);
  await page.clock.install({ time: new Date(2026, 11, 26, 23, 50) });
  await page.goto(site.address);
  await page.waitForFunction(() => !document.querySelector('#late') && document.querySelector('#loom canvas').width > 300);
  const cloth = await page.locator('#week canvas').nth(5).evaluate((c) => c.toDataURL());
  await page.clock.setSystemTime(new Date(2026, 11, 27, 8)); // the clock moves on, but no timer has run yet
  assert.equal(await words(page, '#week button:nth-child(6)'), 'Fri 25');
  await page.locator('#week button').nth(5).click();
  assert.equal(await words(page, '#day'), 'Fri 25');
  assert.equal(await words(page, '#week button:nth-child(5)'), 'Fri 25');
  assert.equal(await page.locator('#week button').nth(4).getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('#week canvas').nth(4).evaluate((c) => c.toDataURL()), cloth);
  await context.close();
});

test('the loom pauses with a button you can see', async () => {
  const { page, context, wrong } = await open('laptop');
  assert.equal(await words(page, '#rest'), 'Pause the loom');
  await page.locator('#rest').click();
  assert.equal(await page.locator('#loom').getAttribute('aria-pressed'), 'true');
  assert.equal(await words(page, '#rest'), 'Go on weaving');
  const held = await picture(page); await frames(page, 20);
  assert.equal(await picture(page), held);
  await page.locator('#rest').click();
  await until(async () => await picture(page) !== held, 'the loom to go on');
  await page.locator('#loom').click(); // the loom itself still does the same
  assert.equal(await words(page, '#rest'), 'Go on weaving');
  assert.deepEqual(wrong, []);
  await context.close();
  const less = await open('laptop', { reducedMotion: 'reduce' }); // nothing moves by itself there, so there is nothing to pause
  assert.ok(!await less.page.locator('#rest').isVisible());
  await less.context.close();
});

test('the cloth fits again when the window changes size or moves to a sharper screen', async () => {
  const { page, context, wrong } = await open('laptop');
  const fits = (sharp) => page.waitForFunction((s) => { const c = document.querySelector('#loom canvas'); return c.width === Math.round(c.clientWidth * s) && c.height === Math.round(c.clientHeight * s); }, sharp);
  const screen = await context.newCDPSession(page);
  for (const [width, height] of [[390, 844], [768, 1024], [1024, 768], [1280, 800]]) {
    await page.setViewportSize({ width, height }); await fits(1);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, `nothing sticks out at ${width}`);
    const top = async (what) => (await page.locator(what).boundingBox()).y;
    assert.equal(await top('#save'), await top('#play'), `the buttons share a row at ${width}`);
  }
  await screen.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 2, mobile: false });
  await fits(2);
  await screen.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await fits(1);
  assert.deepEqual(wrong, []);
  await context.close();
});

test('a scroll that starts on the crossfader leaves the mix to the day', async () => {
  const { page, context } = await open('phone');
  await page.locator('#fader').scrollIntoViewIfNeeded();
  const { x, y, width, height } = await page.locator('#fader').boundingBox(), from = await page.evaluate(() => scrollY);
  const finger = await context.newCDPSession(page);
  await finger.send('Input.synthesizeScrollGesture', { x: x + width / 2, y: y + height / 2, yDistance: -200, gestureSourceType: 'touch' });
  assert.ok(await page.evaluate(() => scrollY) > from, 'the page moved');
  assert.ok(!await page.locator('#hand').isVisible());
  await page.locator('#fader').tap(); // a real press still takes over
  await page.locator('#hand').waitFor();
  await context.close();
});

test('with less motion nothing moves, and each press weaves one pose', async () => {
  const { page, context } = await open('laptop', { reducedMotion: 'reduce' });
  const first = await picture(page); await frames(page, 20);
  assert.equal(await picture(page), first);
  await page.locator('#loom').click();
  assert.notEqual(await picture(page), first);
  await context.close();
});

test('it says so when the sound or the picture fails, or the loom can’t start', async () => {
  const { page, context } = await open('laptop', { broken: () => { AudioContext.prototype.resume = () => Promise.reject(new Error('blocked')); HTMLCanvasElement.prototype.toBlob = (give) => give(null); } });
  await page.locator('#play').click();
  await page.locator('#hint', { hasText: 'The sound didn’t start' }).waitFor();
  assert.equal(await words(page, '#play'), 'Play the mix');
  await page.locator('#save').click();
  await page.locator('#hint', { hasText: 'couldn’t be saved' }).waitFor();
  await context.close();

  const plain = await fresh({ javaScriptEnabled: false }), bare = await plain.newPage();
  await bare.goto(site.address);
  assert.ok(await bare.locator('.still').evaluate((i) => i.naturalWidth > 0));
  assert.ok(!await bare.locator('#play').isVisible());
  await plain.close();
});
