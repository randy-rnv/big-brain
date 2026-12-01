// Bruitages générés par Web Audio, sans fichier.
const Sound = (() => {
  let ctx = null;
  let muted = false;

  function ac() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type = "square", vol = 0.15, slideTo = null, delay = 0) {
    if (muted) return;
    const a = ac(), t = a.currentTime + delay;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(a.destination);
    o.start(t);
    o.stop(t + dur);
  }

  function explosion(big = false) {
    if (muted) return;
    const a = ac(), t = a.currentTime;
    const dur = big ? 1.0 : 0.6;
    const buf = a.createBuffer(1, a.sampleRate * dur, a.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 2);
    }
    const src = a.createBufferSource();
    src.buffer = buf;
    const filter = a.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(big ? 3000 : 2000, t);
    filter.frequency.exponentialRampToValueAtTime(60, t + dur);
    const g = a.createGain();
    g.gain.setValueAtTime(big ? 0.9 : 0.7, t);
    src.connect(filter).connect(g).connect(a.destination);
    src.start(t);
    tone(120, dur * 0.8, "sine", 0.5, 30);
  }

  const arpeggio = (notes, step, dur = 0.1, type = "square", vol = 0.1, offset = 0) =>
    notes.forEach((f, i) => tone(f, dur, type, vol, null, offset + i * step));

  return {
    context: ac,
    toggleMute() { muted = !muted; return muted; },
    good: (combo) => tone(combo ? 880 : 660, 0.12, "square", 0.12, combo ? 1760 : 1320),
    bad: () => explosion(false),
    gameOver() { explosion(true); arpeggio([440, 330, 220], 0.25, 0.3, "sawtooth", 0.12, 0.3); },
    inversion: () => arpeggio([523, 659, 784], 0.08),
    start: () => arpeggio([392, 523, 659, 784], 0.07),
    shoot: () => tone(1400, 0.09, "square", 0.06, 300),
    zap: () => { tone(500, 0.12, "triangle", 0.15, 90); tone(1800, 0.06, "square", 0.04, 900); },
  };
})();
