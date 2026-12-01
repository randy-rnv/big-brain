// Boucle de jeu et règles : score, vies, combo, chrono, fin de partie.
const Game = (() => {
  let state = null;

  function freshState() {
    return {
      score: 0,
      lives: CONFIG.maxLives,
      streak: 0,
      nextInversion: CONFIG.inversionEvery,
      round: null,
      roundTime: CONFIG.time.start,
      roundStart: 0,
      locked: false,
      running: false,
      rafId: null,
    };
  }

  function difficulty(score) {
    const { words, time } = CONFIG;
    return {
      wordCount: Math.min(words.start + Math.floor(score / words.pointsPerStep), words.max),
      time: Math.max(time.start - score * time.decreasePerPoint, time.min),
    };
  }

  function start() {
    if (state && state.rafId) cancelAnimationFrame(state.rafId);
    state = freshState();
    state.running = true;
    UI.show("game");
    Sound.start();
    Music.start();
    UI.updateHud(state);
    nextRound();
  }

  function nextRound() {
    if (!state.running) return;
    state.locked = false;

    const inversion = state.score >= state.nextInversion;
    if (inversion) state.nextInversion += CONFIG.inversionEvery;

    const { wordCount, time } = difficulty(state.score);
    state.roundTime = inversion ? time + CONFIG.inversionBonusTime : time;
    state.round = Round.create({ wordCount, inversion });

    UI.renderRound(state.round, onPick);
    if (inversion) Sound.inversion();

    state.roundStart = performance.now();
    tick();
  }

  function tick() {
    if (!state.running) return;
    const elapsed = performance.now() - state.roundStart;
    const ratio = Math.max(0, 1 - elapsed / state.roundTime);
    UI.updateTimer(ratio);

    if (ratio <= 0 && !state.locked) {
      state.locked = true;
      UI.revealAnswer(state.round.answerIndex);
      loseLife(window.innerWidth / 2, window.innerHeight / 2, "TEMPS !");
      return;
    }
    state.rafId = requestAnimationFrame(tick);
  }

  function onPick(index, cell, e) {
    if (state.locked || !state.running) return;
    state.locked = true;
    cancelAnimationFrame(state.rafId);
    const x = e.clientX, y = e.clientY;

    if (index === state.round.answerIndex) {
      win(cell, x, y);
    } else {
      cell.classList.add("bad");
      UI.revealAnswer(state.round.answerIndex);
      loseLife(x, y, "BOOM");
    }
  }

  function win(cell, x, y) {
    state.streak++;
    const combo = state.streak >= CONFIG.comboThreshold;
    const points = combo ? 2 : 1;
    state.score += points;
    cell.classList.add("good");
    Sound.good(combo);
    Music.setIntensity(state.score);
    Effects.particles(x, y, "#39ff14");
    Effects.floatText(x, y, `+${points}`, "#39ff14");
    UI.updateHud(state);
    later(nextRound, CONFIG.delays.afterGood);
  }

  function loseLife(x, y, label) {
    state.lives--;
    state.streak = 0;
    UI.updateHud(state);
    Sound.bad();
    Effects.shake(UI.gameScreen);
    Effects.flash();
    Effects.explode(x, y);
    Effects.floatText(x, y, label, "#ff2a2a");

    if (state.lives <= 0) {
      state.running = false;
      later(end, CONFIG.delays.beforeEnd);
    } else {
      later(nextRound, CONFIG.delays.afterBad);
    }
  }

  // Différé annulé si la partie a été quittée ou relancée entre-temps.
  function later(fn, delay) {
    const current = state;
    setTimeout(() => { if (state === current && !current.aborted) fn(); }, delay);
  }

  function quit() {
    if (!state) return;
    state.running = false;
    state.aborted = true;
    cancelAnimationFrame(state.rafId);
    Music.stop();
    UI.show("home");
  }

  function end() {
    Music.stop();
    Sound.gameOver();
    const previous = Storage.getBest();
    const isRecord = state.score > previous;
    if (isRecord) Storage.setBest(state.score);
    const best = Math.max(previous, state.score);
    UI.showEnd(state.score, best, isRecord);
    UI.showHomeBest(best);
  }

  return { start, quit, isPlaying: () => !!state && state.running };
})();
