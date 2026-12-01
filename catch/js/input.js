// Commandes : clavier (flèches + Espace) et boutons tactiles (◀ ▶ FEU).
// Le panier bouge tant que la commande est maintenue et s'arrête au relâchement.
// Un tir par appui (maintenir ne mitraille pas).
const Input = (() => {
  const pressed = new Set();
  const ARROWS = ["ArrowLeft", "ArrowRight"];
  let shotRequested = false;

  // Clavier
  window.addEventListener("keydown", (e) => {
    if (ARROWS.includes(e.key)) { pressed.add(e.key); e.preventDefault(); }
    if (e.code === "Space") {
      e.preventDefault(); // évite le défilement et le clic sur un bouton ayant le focus
      if (!e.repeat) shotRequested = true;
    }
  });
  window.addEventListener("keyup", (e) => {
    pressed.delete(e.key);
    if (e.code === "Space") e.preventDefault();
  });
  window.addEventListener("blur", () => pressed.clear());

  // Boutons tactiles : chaque doigt est suivi séparément (gauche + FEU en même temps).
  document.querySelectorAll(".pad").forEach((pad) => {
    const key = pad.dataset.key;
    const release = () => {
      pad.classList.remove("active");
      if (key) pressed.delete(key);
    };
    pad.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      pad.setPointerCapture(e.pointerId);
      pad.classList.add("active");
      if (key) pressed.add(key);
      if (pad.dataset.action === "fire") shotRequested = true;
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((type) => pad.addEventListener(type, release));
    pad.addEventListener("contextmenu", (e) => e.preventDefault());
  });

  return {
    direction: () => (pressed.has("ArrowRight") ? 1 : 0) - (pressed.has("ArrowLeft") ? 1 : 0),
    consumeShot() {
      const shot = shotRequested;
      shotRequested = false;
      return shot;
    },
    reset() {
      pressed.clear();
      shotRequested = false;
      document.querySelectorAll(".pad.active").forEach((p) => p.classList.remove("active"));
    },
    isTouch: () => window.matchMedia("(pointer: coarse)").matches,
  };
})();
