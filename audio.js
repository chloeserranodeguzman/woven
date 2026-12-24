// Two loops synthesized live at the same tempo. The crossfader blends them.
// Barcelona is also the yoga side, so its beat sits lower, under slow chords and soft bells.
export const Mix = (() => {
  const step = 60 / 104 / 4;
  let ctx, ears, bins, bus, muffle, vol, asleep = false, timer, next = 0, n = 0, m = 0, noise;
  const small = matchMedia('(pointer: coarse)').matches; // phone speakers can't reproduce deep bass
  // Like a DJ mixer: a deck is at full volume until the fader passes the middle, then fades to silence at the far end.
  // So each end is one deck alone, and the middle is both decks at full volume.
  const cut = (away) => (away <= .5 ? 1 : Math.max(0, Math.cos((away - .5) * Math.PI)));
  const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

  function tone(out, t, type, from, to, len, vol) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len * .5);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
    o.connect(g).connect(out); o.start(t); o.stop(t + len);
  }
  function low(out, t, midi, len) { // on phones, higher copies of the note let the bass line come through
    tone(out, t, 'triangle', hz(midi), hz(midi), len, .7);
    if (small) { tone(out, t, 'triangle', hz(midi + 12), hz(midi + 12), len, .45); tone(out, t, 'triangle', hz(midi + 24), hz(midi + 24), len, .35); }
  }
  function hiss(out, t, freq, len, vol) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise; f.type = 'highpass'; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
    s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + len);
  }
  function pad(out, t, midi, len) { // swells in and out like a breath
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = hz(midi);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.12, t + len * .45); g.gain.linearRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(out); o.start(t); o.stop(t + len);
  }
  function play(i, t) {
    const s = i % 16, bar = (i >> 4) % 4, [a, b, c] = bus;
    // San Francisco: bouncy, sparse, big low end
    if ([0, 3, 7, 10].includes(s)) tone(a, t, 'sine', 130, 45, .32, .9);
    if (s === 4 || s === 12) hiss(a, t, 1400, .16, .5);
    if (s % 2 === 0 || s === 15) hiss(a, t, 8000, .04, .16);
    const bass = { 0: 33, 3: 33, 6: 36, 10: 31, 13: 28 }[s];
    if (bass) low(a, t, bass, .3);
    const lead = { 0: 69, 2: 72, 5: 69, 8: 67, 11: 64 }[s];
    if (lead && bar % 2) tone(a, t, 'square', hz(lead), hz(lead), .12, .06);
    // Barcelona: four on the floor with warm offbeat chords
    if (s % 4 === 0) tone(b, t, 'sine', 150, 48, .24, .9);
    if (s % 4 === 2) hiss(b, t, 7000, .09, .24);
    if (s === 4 || s === 12) hiss(b, t, 1800, .12, .32);
    const chord = [[57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 62]][bar];
    if ([2, 6, 9, 14].includes(s)) chord.forEach((k) => tone(b, t, 'triangle', hz(k + 12), hz(k + 12), .3, .13));
    if ([2, 6, 10, 13].includes(s)) low(b, t, chord[0] - 24, .22);
    // Yoga: each chord held for a whole bar, overlapping the next, with a few bells on top
    if (s === 0) [chord[0] - 12, ...chord].forEach((k) => pad(c, t, k, step * 24));
    const bell = { 0: 2, 6: 3, 12: 1 }[s];
    if (bell && (bar + s) % 4 !== 1) tone(c, t, 'sine', hz(chord[bell] + 24), hz(chord[bell] + 24), 2.2, .12);
  }
  function tick() {
    if (next < ctx.currentTime) next = ctx.currentTime + .05;
    while (next < ctx.currentTime + .2) { play(n++, next); next += step; }
  }
  function level() {
    if (!ctx) return;
    muffle.frequency.setTargetAtTime(asleep ? 380 : 20000, ctx.currentTime, .25);
    vol.gain.setTargetAtTime((asleep ? .3 : .5) * (small ? 1.4 : 1), ctx.currentTime, .25);
    const sf = cut(m), bcn = cut(1 - m);
    [sf, bcn * .55, bcn * .8].forEach((to, i) => bus[i].gain.setTargetAtTime(to, ctx.currentTime, .008)); // quick, so sharp cuts sound sharp
  }
  return {
    fade(v) { m = v; level(); return [cut(m), cut(1 - m)]; }, // how loud each deck is now
    levels() { // how loud the bass, mids and highs are, 0 to 1, for the glitter in the cloth
      if (!ctx) return { bass: 0, mid: 0, high: 0 };
      ears.getByteFrequencyData(bins);
      const band = (lo, hi) => { const w = ctx.sampleRate / ears.fftSize; let sum = 0, k = 0; for (let i = Math.max(1, Math.round(lo / w)); i <= hi / w; i++) { sum += bins[i]; k++; } return sum / k / 255; };
      return { bass: band(30, 150), mid: band(300, 2400), high: band(5000, 13000) };
    },
    sleep(on) { asleep = on; level(); }, // as if heard through closed shutters
    async start() {
      if (navigator.audioSession) navigator.audioSession.type = 'playback'; // play even with the iPhone silent switch on
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        const out = ctx.createDynamicsCompressor();
        vol = ctx.createGain(); muffle = ctx.createBiquadFilter(); muffle.type = 'lowpass';
        vol.gain.value = .5; out.connect(muffle).connect(vol).connect(ctx.destination);
        ears = ctx.createAnalyser(); ears.fftSize = 2048; ears.smoothingTimeConstant = .55; muffle.connect(ears);
        bins = new Uint8Array(ears.frequencyBinCount);
        bus = [ctx.createGain(), ctx.createGain(), ctx.createGain()]; bus.forEach((g) => g.connect(out));
        noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
        noise.getChannelData(0).forEach((_, i, d) => { d[i] = Math.random() * 2 - 1; });
      }
      await ctx.resume(); level(); tick();
      clearInterval(timer); timer = setInterval(tick, 50);
    },
    stop() { clearInterval(timer); if (ctx) ctx.suspend(); if (navigator.audioSession) navigator.audioSession.type = 'auto'; },
  };
})();
