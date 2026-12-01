// Clavier : le panier bouge tant que la flèche est enfoncée et s'arrête au relâchement.
// Espace tire un coup par appui (maintenir la touche ne mitraille pas).
const Input = (() => {
  const pressed = new Set();
  const ARROWS = ["ArrowLeft", "ArrowRight"];
  let shotRequested = false;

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

  return {
    direction: () => (pressed.has("ArrowRight") ? 1 : 0) - (pressed.has("ArrowLeft") ? 1 : 0),
    consumeShot() {
      const shot = shotRequested;
      shotRequested = false;
      return shot;
    },
    reset() { pressed.clear(); shotRequested = false; },
  };
})();
