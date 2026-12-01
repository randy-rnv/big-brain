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

  // Tactile : événements touch (fiables sur iPhone/WebKit), pointer en secours pour les stylets.
  const zone = Utils.$("game");
  const isUiButton = (target) => target.closest && target.closest("button");

  function fingerDown(id, x, y) {
    if (drag) { shotRequested = true; return; } // second doigt : tir immédiat
    drag = { id, lastX: x, startX: x, startY: y, startTime: performance.now(), moved: false };
  }

  function fingerMove(id, x, y) {
    if (!drag || id !== drag.id) return;
    dragDx += x - drag.lastX;
    drag.lastX = x;
    if (Math.hypot(x - drag.startX, y - drag.startY) > TAP_MAX_MOVE) drag.moved = true;
  }

  function fingerUp(id, cancelled) {
    if (!drag || id !== drag.id) return;
    const isTap = !drag.moved && performance.now() - drag.startTime <= TAP_MAX_MS;
    if (isTap && !cancelled) shotRequested = true;
    drag = null;
  }

  if ("ontouchstart" in window) {
    const opts = { passive: false }; // nécessaire pour preventDefault (bloque défilement et zoom)
    zone.addEventListener("touchstart", (e) => {
      if (isUiButton(e.target)) return;
      e.preventDefault();
      for (const t of e.changedTouches) fingerDown(t.identifier, t.clientX, t.clientY);
    }, opts);
    zone.addEventListener("touchmove", (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) fingerMove(t.identifier, t.clientX, t.clientY);
    }, opts);
    zone.addEventListener("touchend", (e) => {
      for (const t of e.changedTouches) fingerUp(t.identifier, false);
    });
    zone.addEventListener("touchcancel", (e) => {
      for (const t of e.changedTouches) fingerUp(t.identifier, true);
    });
  } else {
    zone.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" || isUiButton(e.target)) return;
      e.preventDefault();
      fingerDown(e.pointerId, e.clientX, e.clientY);
    });
    zone.addEventListener("pointermove", (e) => fingerMove(e.pointerId, e.clientX, e.clientY));
    zone.addEventListener("pointerup", (e) => fingerUp(e.pointerId, false));
    zone.addEventListener("pointercancel", (e) => fingerUp(e.pointerId, true));
  }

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
