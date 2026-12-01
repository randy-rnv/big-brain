// Le monde du jeu : panier, mots qui tombent, apparitions et collisions. Aucun accès au DOM.
const World = (() => {
  const { colors, stage, basket: B, word: W, shot: S, chances } = CONFIG;
  const others = (c) => colors.filter((x) => x !== c);
  const inkNot = (...exclude) => Utils.pick(colors.filter((c) => !exclude.includes(c)));
  // Part haute du terrain dans laquelle un nouveau mot évite les colonnes déjà prises.
  const SAFE_ZONE = 0.6;

  function create(measure) {
    return {
      measure,
      basket: { x: stage.width / 2, y: stage.height - B.height - B.bottomMargin },
      items: [],
      shots: [],
      spawnTimer: 0,
    };
  }

  function shoot(world) {
    world.shots.push({ x: world.basket.x, y: world.basket.y });
  }

  const isHit = (shot, item) =>
    Math.abs(shot.x - item.x) <= item.width / 2 + 2 &&
    shot.y <= item.y + W.height / 2 && shot.y + S.length >= item.y - W.height / 2;

  // Fait monter les tirs et renvoie les mots touchés (un tir touche un seul mot).
  function updateShots(world, dt) {
    const hits = [];
    world.shots = world.shots.filter((shot) => {
      shot.y -= S.speed * dt;
      const item = world.items.find((i) => isHit(shot, i));
      if (item) {
        hits.push(item);
        world.items = world.items.filter((i) => i !== item);
        return false;
      }
      return shot.y + S.length > 0;
    });
    return hits;
  }

  // Choisit le prochain mot : le bon, un piège (écrit dans la couleur cible) ou un leurre.
  function makeWord(world, target) {
    const targetOnScreen = world.items.some((i) => i.word === target);
    if (!targetOnScreen || Math.random() < chances.target) {
      return { word: target, ink: inkNot(target) };
    }
    if (Math.random() < chances.trap) {
      return { word: Utils.pick(others(target)), ink: target };
    }
    const w = Utils.pick(others(target));
    return { word: w, ink: inkNot(w, target) };
  }

  // Deux mots sont en conflit si on ne peut pas attraper l'un sans l'autre.
  const conflicts = (x, width, item) => Math.abs(x - item.x) < (width + item.width) / 2 + B.width / 2;

  // Cherche une colonne libre par rapport aux mots encore proches du haut ;
  // à défaut, prend la position la plus éloignée d'eux.
  function pickX(world, width) {
    const recent = world.items.filter((i) => i.y < stage.height * SAFE_ZONE);
    const randomX = () => width / 2 + 6 + Math.random() * (stage.width - width - 12);
    let best = randomX(), bestDistance = -1;
    for (let tries = 0; tries < 15; tries++) {
      const x = randomX();
      if (!recent.some((i) => conflicts(x, width, i))) return x;
      const distance = Math.min(...recent.map((i) => Math.abs(x - i.x)));
      if (distance > bestDistance) { best = x; bestDistance = distance; }
    }
    return best;
  }

  function spawn(world, target) {
    const { word, ink } = makeWord(world, target);
    const width = world.measure(word.name);
    world.items.push({ word, ink, x: pickX(world, width), y: -W.height, width });
  }

  // direction : -1, 0 ou 1 (clavier) ; offset : déplacement direct en pixels du terrain (tactile)
  function moveBasket(world, direction, dt, offset = 0) {
    const half = B.width / 2;
    const b = world.basket;
    b.x = Math.max(half, Math.min(stage.width - half, b.x + direction * B.speed * dt + offset));
  }

  function isCaught(world, item) {
    const b = world.basket;
    const bottom = item.y + W.height / 2;
    return bottom >= b.y && item.y <= b.y + B.height && Math.abs(item.x - b.x) <= B.width / 2;
  }

  // Fait avancer le monde et renvoie les événements : mots attrapés et mots tombés.
  function update(world, dt, { target, spawnInterval, fallSpeed }) {
    world.spawnTimer -= dt * 1000;
    if (world.spawnTimer <= 0) {
      spawn(world, target);
      world.spawnTimer = spawnInterval;
    }

    const hits = updateShots(world, dt);

    // Même vitesse pour tous les mots : ils ne se rattrapent jamais.
    const caught = [], missed = [];
    world.items = world.items.filter((item) => {
      item.y += fallSpeed * dt;
      if (isCaught(world, item)) { caught.push(item); return false; }
      if (item.y - W.height > stage.height) { missed.push(item); return false; }
      return true;
    });
    return { caught, missed, hits };
  }

  function clear(world, pause) {
    world.items = [];
    world.shots = [];
    world.spawnTimer = pause;
  }

  return { create, update, moveBasket, shoot, clear };
})();
