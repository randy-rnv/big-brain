// Commandes clavier : flèches (maintenues) + Espace (un tir par appui).
// Commandes tactiles sur la zone de jeu :
//  - glisser le doigt déplace le panier du même mouvement (pas besoin de toucher le panier) ;
//  - taper brièvement tire ; avec un doigt qui glisse déjà, un second doigt tire aussi.
const Input = (() => {
  const pressed = new Set();
  const ARROWS = ["ArrowLeft", "ArrowRight"];
  const TAP_MAX_MS = 250;
  const TAP_MAX_MOVE = 12;
  let shotRequested = false;
  let dragDx = 0;
  let drag = null; // { id, lastX, startX, startY, startTime, moved }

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
  window.addEventListener("blur", () => { pressed.clear(); drag = null; });

  // Tactile
  const zone = Utils.$("game");

  zone.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" || e.target.closest("button")) return;
    e.preventDefault();
    if (drag) { shotRequested = true; return; } // second doigt : tir immédiat
    drag = { id: e.pointerId, lastX: e.clientX, startX: e.clientX, startY: e.clientY, startTime: performance.now(), moved: false };
  });

  zone.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    dragDx += e.clientX - drag.lastX;
    drag.lastX = e.clientX;
    if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > TAP_MAX_MOVE) drag.moved = true;
  });

  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const isTap = !drag.moved && performance.now() - drag.startTime <= TAP_MAX_MS;
    if (isTap && e.type === "pointerup") shotRequested = true;
    drag = null;
  };
  zone.addEventListener("pointerup", endDrag);
  zone.addEventListener("pointercancel", endDrag);

  return {
    direction: () => (pressed.has("ArrowRight") ? 1 : 0) - (pressed.has("ArrowLeft") ? 1 : 0),
    // Déplacement du doigt (en pixels écran) depuis le dernier appel
    consumeDrag() {
      const dx = dragDx;
      dragDx = 0;
      return dx;
    },
    consumeShot() {
      const shot = shotRequested;
      shotRequested = false;
      return shot;
    },
    reset() {
      pressed.clear();
      shotRequested = false;
      dragDx = 0;
      drag = null;
    },
    isTouch: () => window.matchMedia("(pointer: coarse)").matches,
  };
})();
