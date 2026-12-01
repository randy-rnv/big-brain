// Musique de fond générée en direct : arpèges synthwave, basse, batterie,
// filtre qui « respire » et écho pour l'effet psychédélique.
const Music = (() => {
  const VOLUME = 0.35;
  const BASE_BPM = 124;
  const MAX_BPM = 156;
  // Am – F – G – Em (notes MIDI)
  const CHORDS = [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 55, 59]];
  const ARP = [0, 1, 2, 3, 4, 5, 4, 3, 2, 3, 4, 5, 4, 3, 2, 1];

  let ctx = null, out, leadBus, filter, delay, noise;
  let timer = null, step = 0, nextTime = 0;
  let bpm = BASE_BPM, muted = false, playing = false;

  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const sixteenth = () => 60 / bpm / 4;

  function setup() {
    ctx = Sound.context();
    out = ctx.createGain();
    out.gain.value = 0;
    out.connect(ctx.destination);

    // Filtre balayé par un LFO lent : le son « respire »
    filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1400;
    filter.Q.value = 9;
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.18;
    lfoGain.gain.value = 1100;
    lfo.connect(lfoGain).connect(filter.frequency);
    lfo.start();

    // Écho avec réinjection
    delay = ctx.createDelay(1);
    const feedback = ctx.createGain();
    feedback.gain.value = 0.42;
    delay.connect(feedback).connect(delay);

    leadBus = ctx.createGain();
    leadBus.gain.value = 1;
    leadBus.connect(filter);
    filter.connect(out);
    filter.connect(delay);
    delay.connect(out);

    noise = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  function osc(freq, t, dur, type, vol, dest, detune = 0) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    o.detune.value = detune;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(dest);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  function kick(t) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(40, t + 0.15);
    g.gain.setValueAtTime(0.6, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.22);
  }

  function hat(t, vol) {
    const src = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noise;
    hp.type = "highpass";
    hp.frequency.value = 7000;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    src.connect(hp).connect(g).connect(out);
    src.start(t);
    src.stop(t + 0.06);
  }

  function playStep(s, t) {
    const len = sixteenth();
    const chord = CHORDS[Math.floor(s / 16) % CHORDS.length];
    const tones = [...chord, ...chord.map((n) => n + 12)];

    // Lead : deux oscillateurs désaccordés pour l'effet chorus
    const f = mtof(tones[ARP[s % 16]] + 12);
    osc(f, t, len * 0.9, "square", 0.05, leadBus, -9);
    osc(f, t, len * 0.9, "sawtooth", 0.04, leadBus, 9);

    // Basse en croches, octave alternée
    if (s % 2 === 0) {
      const root = chord[0] - (s % 4 === 0 ? 24 : 12);
      osc(mtof(root), t, len * 1.8, "sawtooth", 0.13, out);
    }

    // Pad aigu qui scintille au début de chaque accord
    if (s % 16 === 0) chord.forEach((n) => osc(mtof(n + 24), t, len * 14, "triangle", 0.025, leadBus));

    if (s % 4 === 0) kick(t);
    hat(t, s % 4 === 2 ? 0.12 : 0.04);
  }

  function scheduler() {
    while (nextTime < ctx.currentTime + 0.12) {
      playStep(step, nextTime);
      nextTime += sixteenth();
      step++;
    }
  }

  function fadeTo(value, duration) {
    const t = ctx.currentTime;
    out.gain.cancelScheduledValues(t);
    out.gain.setValueAtTime(out.gain.value, t);
    out.gain.linearRampToValueAtTime(value, t + duration);
  }

  function start() {
    if (!ctx) setup();
    bpm = BASE_BPM;
    delay.delayTime.value = sixteenth() * 3;
    if (!playing) {
      playing = true;
      clearInterval(timer);
      step = 0;
      nextTime = ctx.currentTime + 0.05;
      timer = setInterval(scheduler, 25);
    }
    fadeTo(muted ? 0 : VOLUME, 0.5);
  }

  function stop() {
    if (!playing) return;
    playing = false;
    fadeTo(0, 0.8);
    setTimeout(() => { if (!playing) clearInterval(timer); }, 900);
  }

  // Accélère avec le score pour faire monter la pression
  function setIntensity(score) {
    bpm = Math.min(BASE_BPM + score, MAX_BPM);
    if (ctx) delay.delayTime.setTargetAtTime(sixteenth() * 3, ctx.currentTime, 0.2);
  }

  function setMuted(value) {
    muted = value;
    if (ctx && playing) fadeTo(muted ? 0 : VOLUME, 0.1);
  }

  return { start, stop, setIntensity, setMuted };
})();
