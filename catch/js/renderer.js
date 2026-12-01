// Rendu PixiJS (WebGL) avec filtres néon : bloom, écran CRT, glitch et onde de choc.
const Renderer = (() => {
  const { stage, basket: B, word: W } = CONFIG;
  const canvas = Utils.$("stage");
  const FONT = '"Press Start 2P", monospace';
  const CYAN = "#00f0ff";
  const measureCtx = document.createElement("canvas").getContext("2d");

  let app, gridGfx, itemsLayer, shotsGfx, basket, hint;
  const sprites = new Map();
  const fx = {};
  let lastTime = performance.now();
  let glitchUntil = 0, shockStart = -1, bloomBoostUntil = 0;

  async function init() {
    await document.fonts.load(`${W.size}px "Press Start 2P"`);
    app = new PIXI.Application();
    await app.init({
      canvas,
      width: stage.width,
      height: stage.height,
      backgroundAlpha: 0,
      antialias: true,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      autoStart: false,
      preference: "webgl",
      // Les commandes sont gérées par input.js : on coupe la gestion d'événements de Pixi
      eventFeatures: { move: false, globalMove: false, click: false, wheel: false },
    });
    app.renderer.events.setTargetElement(null);

    const scene = new PIXI.Container();
    scene.filterArea = new PIXI.Rectangle(0, 0, stage.width, stage.height);
    app.stage.addChild(scene);

    const panel = new PIXI.Graphics().rect(0, 0, stage.width, stage.height).fill({ color: 0x160c35, alpha: 0.85 });
    gridGfx = new PIXI.Graphics();
    itemsLayer = new PIXI.Container();
    shotsGfx = new PIXI.Graphics();
    basket = buildBasket();
    hint = buildHint();
    scene.addChild(panel, gridGfx, itemsLayer, shotsGfx, basket, hint);

    const F = PIXI.filters;
    fx.shock = new F.ShockwaveFilter({ amplitude: 14, wavelength: 70, speed: 380, brightness: 1.3, radius: 220 });
    fx.glitch = new F.GlitchFilter({ slices: 10, offset: 18, fillMode: 2 });
    fx.rgb = new F.RGBSplitFilter({ red: { x: -1, y: 0 }, green: { x: 0, y: 0 }, blue: { x: 1, y: 0 } });
    fx.bloom = new F.AdvancedBloomFilter({ threshold: 0.35, bloomScale: 1.1, brightness: 1, blur: 6, quality: 5 });
    fx.crt = new F.CRTFilter({
      curvature: 2, lineWidth: 1.5, lineContrast: 0.22,
      noise: 0.06, noiseSize: 1,
      vignetting: 0.32, vignettingAlpha: 0.7, vignettingBlur: 0.35,
    });
    fx.shock.enabled = false;
    fx.glitch.enabled = false;
    scene.filters = [fx.shock, fx.glitch, fx.rgb, fx.bloom, fx.crt];
  }

  // --- Construction des éléments ---------------------------------------

  function buildBasket() {
    const half = B.width / 2, h = B.height;
    const g = new PIXI.Graphics();
    g.poly([-half, 0, half, 0, half - 12, h, -half + 12, h])
      .fill({ color: 0xffffff, alpha: 0.15 })
      .stroke({ color: 0xffffff, width: 3 });
    // Tressage du panier
    for (let i = -2; i <= 2; i++) g.moveTo((i * half) / 3, 0).lineTo((i * (half - 12)) / 3, h);
    g.stroke({ color: 0xffffff, width: 1, alpha: 0.6 });
    return g;
  }

  function buildHint() {
    const container = new PIXI.Container();
    const style = { fontFamily: FONT, fontSize: 9, fill: 0xf4ecff, align: "center" };
    const lines = Input.isTouch()
      ? ["Glisse le doigt : panier", "Tape l'écran : tir"]
      : ["<  > pour déplacer le panier", "ESPACE pour tirer sur un mot"];
    lines.forEach((text, i) => {
      const t = new PIXI.Text({ text, style });
      t.anchor.set(0.5);
      t.position.set(stage.width / 2, stage.height / 2 - 12 + i * 24);
      container.addChild(t);
    });
    return container;
  }

  function makeWord(item) {
    const t = new PIXI.Text({
      text: item.word.name,
      style: {
        fontFamily: FONT,
        fontSize: W.size,
        fill: item.ink.hex,
        dropShadow: { color: item.ink.hex, blur: 6, distance: 0, alpha: 0.9, angle: 0 },
      },
    });
    t.anchor.set(0.5);
    return t;
  }

  // --- Dessin de chaque image ------------------------------------------

  // Sol synthwave qui défile à l'intérieur du terrain
  function drawGrid(now) {
    const g = gridGfx.clear();
    const horizon = stage.height * 0.45, depth = stage.height - horizon;
    const lines = 9, scroll = (now / 1500) % 1;
    for (let i = 0; i < lines; i++) {
      const k = ((i + scroll) / lines) ** 2;
      const y = horizon + depth * k;
      g.moveTo(0, y).lineTo(stage.width, y).stroke({ color: 0xff2bd6, width: 1, alpha: 0.08 + 0.22 * k });
    }
    for (let k = -8; k <= 8; k++) {
      g.moveTo(stage.width / 2 + k * 6, horizon)
        .lineTo(stage.width / 2 + k * 70, stage.height)
        .stroke({ color: 0xff2bd6, width: 1, alpha: 0.18 });
    }
  }

  // Associe un texte Pixi à chaque mot du monde ; supprime ceux qui ont disparu.
  function syncItems(items) {
    const alive = new Set(items);
    for (const [item, sprite] of sprites) {
      if (!alive.has(item)) { sprite.destroy(); sprites.delete(item); }
    }
    items.forEach((item) => {
      let sprite = sprites.get(item);
      if (!sprite) {
        sprite = makeWord(item);
        itemsLayer.addChild(sprite);
        sprites.set(item, sprite);
      }
      sprite.position.set(item.x, item.y);
    });
  }

  function drawShots(shots) {
    const g = shotsGfx.clear();
    shots.forEach(({ x, y }) => {
      g.moveTo(x, y).lineTo(x, y + CONFIG.shot.length).stroke({ color: 0x00f0ff, width: 7, alpha: 0.35, cap: "round" });
      g.moveTo(x, y).lineTo(x, y + CONFIG.shot.length).stroke({ color: 0xffffff, width: 3, cap: "round" });
    });
  }

  function updateFx(now, dt) {
    fx.crt.time += dt * 10;
    fx.crt.seed = Math.random();

    const glitching = now < glitchUntil;
    fx.glitch.enabled = glitching;
    if (glitching) {
      fx.glitch.offset = 10 + Math.random() * 25;
      fx.glitch.refresh();
    }
    const split = glitching ? 5 : 1;
    fx.rgb.red = { x: -split, y: 0 };
    fx.rgb.blue = { x: split, y: 0 };

    if (shockStart >= 0) {
      const t = (now - shockStart) / 1000;
      fx.shock.time = t;
      fx.shock.enabled = t < 0.6;
      if (t >= 0.6) shockStart = -1;
    }

    fx.bloom.bloomScale = now < bloomBoostUntil ? 1.8 : 1.1;
  }

  function draw(world, { basketFlash, hintAlpha }) {
    if (!app) return;
    const now = performance.now();
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    drawGrid(now);
    syncItems(world.items);
    drawShots(world.shots);
    basket.position.set(world.basket.x, world.basket.y);
    basket.tint = basketFlash || CYAN;
    hint.alpha = hintAlpha;
    hint.visible = hintAlpha > 0;
    updateFx(now, dt);
    app.render();
  }

  // --- Effets déclenchés par le jeu ------------------------------------

  function glitch(duration = 350) {
    glitchUntil = performance.now() + duration;
  }

  function shockwave(x, y) {
    fx.shock.center = { x, y };
    fx.shock.time = 0;
    fx.shock.enabled = true;
    shockStart = performance.now();
  }

  function pulse(duration = 150) {
    bloomBoostUntil = performance.now() + duration;
  }

  // --- Utilitaires -----------------------------------------------------

  function measure(text) {
    measureCtx.font = `${W.size}px ${FONT}`;
    return measureCtx.measureText(text).width;
  }

  // Convertit une position du monde en position à l'écran (pour les particules DOM).
  function toScreen(x, y) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: rect.left + (x / stage.width) * rect.width,
      y: rect.top + (y / stage.height) * rect.height,
    };
  }

  // Convertit une distance à l'écran (pixels CSS) en distance sur le terrain.
  function toStageDistance(dx) {
    const width = canvas.getBoundingClientRect().width;
    return width ? (dx * stage.width) / width : 0;
  }

  return { init, measure, draw, toScreen, toStageDistance, glitch, shockwave, pulse };
})();
