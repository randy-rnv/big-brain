// Paramètres du jeu : tout le réglage de difficulté se fait ici.
const CONFIG = {
  colors: [
    { name: "ROUGE",  hex: "#ff2a2a" },
    { name: "BLEU",   hex: "#2f7bff" },
    { name: "VERT",   hex: "#39ff14" },
    { name: "JAUNE",  hex: "#ffe600" },
    { name: "ORANGE", hex: "#ff8c00" },
    { name: "ROSE",   hex: "#ff2bd6" },
  ],
  gridSize: 16,
  maxLives: 3,
  comboThreshold: 5,
  inversionEvery: 10,
  inversionBonusTime: 800,
  words: { start: 8, max: 16, pointsPerStep: 4 },
  time: { start: 4000, min: 1500, decreasePerPoint: 90 },
  delays: { afterGood: 280, afterBad: 800, beforeEnd: 700 },
  storageKey: "bigbrain-best",
};
