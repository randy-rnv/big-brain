// Tout ce qui touche au DOM : écrans, HUD, grille, chrono.
const UI = (() => {
  const $ = Utils.$;
  const screens = { home: $("home"), game: $("game"), end: $("end") };
  const grid = $("grid");

  function show(name) {
    Object.values(screens).forEach((s) => s.classList.remove("active"));
    screens[name].classList.add("active");
  }

  function updateHud({ score, lives, streak }) {
    $("score").textContent = score;
    $("lives").innerHTML = Array.from({ length: CONFIG.maxLives }, (_, i) =>
      `<span style="opacity:${i < lives ? 1 : 0.2}">❤️</span>`
    ).join("");
    $("combo").textContent = streak >= CONFIG.comboThreshold ? "COMBO ×2" : "";
  }

  function renderRound(round, onPick) {
    grid.innerHTML = "";
    round.layout.forEach((card, i) => {
      const cell = document.createElement("div");
      cell.className = "cell";
      if (card) {
        cell.classList.add("word", "appear");
        cell.textContent = card.word.name;
        cell.style.color = card.ink.hex;
        cell.style.textShadow = `0 0 8px ${card.ink.hex}`;
        cell.addEventListener("pointerdown", (e) => onPick(i, cell, e));
      } else {
        cell.classList.add("empty");
      }
      grid.appendChild(cell);
    });

    const banner = $("banner");
    const name = round.target.name;
    if (round.inversion) {
      banner.textContent = "⚠ INVERSION ⚠";
      banner.classList.add("show");
      $("instruction").innerHTML = `Clique sur ce qui est <u>écrit en</u> <b>${name}</b>`;
    } else {
      banner.textContent = "";
      banner.classList.remove("show");
      $("instruction").innerHTML = `Clique sur le mot <b>${name}</b>`;
    }
  }

  function updateTimer(ratio) {
    const bar = $("timerBar");
    const color = ratio > 0.5 ? "#39ff14" : ratio > 0.25 ? "#ffe600" : "#ff2a2a";
    bar.style.width = ratio * 100 + "%";
    bar.style.background = color;
    bar.style.boxShadow = `0 0 10px ${color}`;
  }

  function revealAnswer(index) {
    const cell = grid.children[index];
    if (cell) cell.classList.add("reveal");
  }

  function endMessage(score) {
    if (score >= 30) return "Big Brain confirmé 🧠";
    if (score >= 15) return "Joli cerveau !";
    if (score >= 5) return "Ton cerveau s'échauffe…";
    return "Ton cerveau s'est fait avoir !";
  }

  function showEnd(score, best, isRecord) {
    $("endScore").textContent = score;
    $("endText").textContent = endMessage(score);
    $("endRecord").textContent = isRecord ? "★ NOUVEAU RECORD ★" : `Meilleur score : ${best}`;
    show("end");
  }

  function showHomeBest(best) {
    $("homeBest").textContent = best ? `Meilleur score : ${best}` : "";
  }

  return { show, updateHud, renderRound, updateTimer, revealAnswer, showEnd, showHomeBest, gameScreen: screens.game };
})();
