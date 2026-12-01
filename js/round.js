// Génère une manche : la cible, les cartes {word, ink} et leur placement dans la grille.
const Round = (() => {
  const { colors, gridSize } = CONFIG;
  const others = (c) => colors.filter((x) => x !== c);
  const inkNot = (...exclude) => Utils.pick(colors.filter((c) => !exclude.includes(c)));

  // Mode normal : trouver le MOT cible, piégé par un autre mot écrit dans la couleur cible.
  function normalCards(target, count) {
    const cards = [
      { word: target, ink: inkNot(target), answer: true },
      { word: Utils.pick(others(target)), ink: target },
    ];
    while (cards.length < count) {
      const w = Utils.pick(others(target));
      cards.push({ word: w, ink: inkNot(w, target) });
    }
    return cards;
  }

  // Mode inversion : trouver ce qui est ÉCRIT EN couleur cible, piégé par le mot cible.
  function inversionCards(target, count) {
    const cards = [
      { word: Utils.pick(others(target)), ink: target, answer: true },
      { word: target, ink: inkNot(target) },
    ];
    while (cards.length < count) {
      const w = Utils.pick(colors);
      cards.push({ word: w, ink: inkNot(w, target) });
    }
    return cards;
  }

  function create({ wordCount, inversion }) {
    const target = Utils.pick(colors);
    const cards = Utils.shuffle(
      inversion ? inversionCards(target, wordCount) : normalCards(target, wordCount)
    );
    const slots = Utils.shuffle([...Array(gridSize).keys()]).slice(0, cards.length);
    const layout = Array(gridSize).fill(null);
    slots.forEach((slot, i) => (layout[slot] = cards[i]));

    return {
      target,
      inversion,
      layout,
      answerIndex: layout.findIndex((c) => c && c.answer),
    };
  }

  return { create };
})();
