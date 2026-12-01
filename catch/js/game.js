// Boucle de jeu et règles : score, vies, combo, cible, fin de partie.
const Game = (() => {
  let state = null;

  function freshState() {
    return {
      score: 0,
      lives: CONFIG.maxLives,
      streak: 0,
      target: Utils.pick(CONFIG.colors),
      world: World.create(Renderer.measure),
      running: false,
      rafId: null,
      lastTime: 0,
      elapsed: 0,
      lastShot: -Infinity,
      basketFlash: null,
      flashUntil: 0,
    };
  }

  function difficulty(score) {
    const { spawn, fall } = CONFIG;
    return {
      spawnInterval: Math.max(spawn.start - score * spawn.decreasePerPoint, spawn.min),
      fallSpeed: Math.min(fall.start + score * fall.increasePerPoint, fall.max),
    };
  }

  function start() {
    if (state && state.rafId) cancelAnimationFrame(state.rafId);
    state = freshState();
    state.running = true;
    Input.reset();
    if (document.activeElement) document.activeElement.blur();
    UI.show("game");
    UI.updateHud(state);
    UI.showTarget(state.target);
    Sound.start();
    Music.start();
    state.lastTime = performance.now();
    state.rafId = requestAnimationFrame(loop);
  }

  function loop(now) {
    if (!state.running) return;
    const dt = Math.min((now - state.lastTime) / 1000, 0.05);
    state.lastTime = now;
    state.elapsed += dt * 1000;

    const touchOffset = Renderer.toStageDistance(Input.consumeDrag()) * CONFIG.touch.dragGain;
    World.moveBasket(state.world, Input.direction(), dt, touchOffset);
    if (Input.consumeShot() && now - state.lastShot >= CONFIG.shot.cooldown) {
      state.lastShot = now;
      World.shoot(state.world);
      Sound.shoot();
    }
    const { caught, missed, hits } = World.update(state.world, dt, {
      target: state.target,
      ...difficulty(state.score),
    });

    hits.forEach((item) => (item.word === state.target ? lose(item, "OUPS !") : destroy(item)));
    caught.forEach((item) => (item.word === state.target ? win(item) : lose(item, "BOOM")));
    missed.filter((item) => item.word === state.target).forEach((item) => lose(item, "RATÉ !"));

    if (now > state.flashUntil) state.basketFlash = null;
    const hintAlpha = Math.max(0, 1 - state.elapsed / CONFIG.hintDuration);
    Renderer.draw(state.world, { basketFlash: state.basketFlash, hintAlpha });

    if (state.running) state.rafId = requestAnimationFrame(loop);
  }

  function flashBasket(color) {
    state.basketFlash = color;
    state.flashUntil = performance.now() + 200;
  }

  function win(item) {
    state.streak++;
    const combo = state.streak >= CONFIG.comboThreshold;
    const points = combo ? 2 : 1;
    state.score += points;

    const { x, y } = Renderer.toScreen(item.x, state.world.basket.y);
    Sound.good(combo);
    Music.setIntensity(state.score);
    Effects.particles(x, y, "#39ff14");
    Renderer.shockwave(item.x, state.world.basket.y);
    Renderer.pulse();
    Effects.floatText(x, y, `+${points}`, "#39ff14");
    flashBasket("#39ff14");

    state.target = Utils.pick(CONFIG.colors.filter((c) => c !== state.target));
    UI.showTarget(state.target);
    UI.updateHud(state);
  }

  // Un intrus abattu rapporte des points (la série de combo n'est pas modifiée).
  function destroy(item) {
    const points = CONFIG.shot.points;
    state.score += points;
    const { x, y } = Renderer.toScreen(item.x, item.y);
    Sound.zap();
    Effects.particles(x, y, item.ink.hex, 10);
    Renderer.pulse();
    Effects.floatText(x, y, `+${points}`, item.ink.hex);
    Music.setIntensity(state.score);
    UI.updateHud(state);
  }

  function lose(item, label) {
    if (!state.running) return;
    state.lives--;
    state.streak = 0;
    UI.updateHud(state);

    const y = Math.min(item.y, CONFIG.stage.height - 10);
    const { x: sx, y: sy } = Renderer.toScreen(item.x, y);
    Sound.bad();
    Effects.shake(UI.gameScreen);
    Effects.flash();
    Effects.explode(sx, sy);
    Renderer.glitch();
    Effects.floatText(sx, sy, label, "#ff2a2a");
    flashBasket("#ff2a2a");

    // Courte pause : l'écran se vide avant de relancer les mots
    World.clear(state.world, CONFIG.pauseAfterLoss);

    if (state.lives <= 0) {
      state.running = false;
      Renderer.draw(state.world, { basketFlash: "#ff2a2a", hintAlpha: 0 });
      later(end, CONFIG.delays.beforeEnd);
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
    Input.reset();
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
