// Tout ce qui touche au DOM hors canvas : écrans, HUD, consigne.
const UI = (() => {
  const $ = Utils.$;
  const screens = { home: $("home"), game: $("game"), end: $("end") };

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

  function showTarget(target) {
    const el = $("instruction");
    el.innerHTML = `Attrape le mot <b>${target.name}</b>`;
    el.classList.remove("appear");
    void el.offsetWidth;
    el.classList.add("appear");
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

  return { show, updateHud, showTarget, showEnd, showHomeBest, gameScreen: screens.game };
})();
