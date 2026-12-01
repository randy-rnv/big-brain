// Paramètres de Big Brain Catch : tout le réglage de difficulté se fait ici.
const CONFIG = {
  colors: [
    { name: "ROUGE",  hex: "#ff2a2a" },
    { name: "BLEU",   hex: "#2f7bff" },
    { name: "VERT",   hex: "#39ff14" },
    { name: "JAUNE",  hex: "#ffe600" },
    { name: "ORANGE", hex: "#ff8c00" },
    { name: "ROSE",   hex: "#ff2bd6" },
  ],
  stage: { width: 400, height: 480 },
  basket: { width: 96, height: 22, speed: 440, bottomMargin: 14 },
  word: { size: 13, height: 14 },
  shot: { speed: 720, cooldown: 280, length: 14, points: 1 },
  maxLives: 3,
  comboThreshold: 5,
  spawn: { start: 1100, min: 450, decreasePerPoint: 25 },
  fall: { start: 110, max: 300, increasePerPoint: 6 },
  chances: { target: 0.35, trap: 0.4 },
  pauseAfterLoss: 800,
  hintDuration: 3500,
  delays: { beforeEnd: 700 },
  storageKey: "bigbrain-catch-best",
};
