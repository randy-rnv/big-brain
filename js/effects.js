// Effets visuels : tremblement, flash, particules, texte flottant.
const Effects = {
  shake(el) {
    el.classList.remove("shake");
    void el.offsetWidth;
    el.classList.add("shake");
  },

  flash() {
    const f = Utils.$("flash");
    f.style.opacity = 0.35;
    setTimeout(() => (f.style.opacity = 0), 120);
  },

  particles(x, y, color, n = 14) {
    for (let i = 0; i < n; i++) {
      const p = document.createElement("div");
      p.className = "particle";
      p.style.background = color;
      p.style.boxShadow = `0 0 6px ${color}`;
      p.style.left = x + "px";
      p.style.top = y + "px";
      document.body.appendChild(p);
      const angle = Math.random() * Math.PI * 2;
      const dist = 40 + Math.random() * 70;
      p.animate(
        [
          { transform: "translate(0,0) scale(1)", opacity: 1 },
          { transform: `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist}px) scale(.2)`, opacity: 0 },
        ],
        { duration: 500 + Math.random() * 250, easing: "cubic-bezier(.2,.8,.4,1)" }
      ).onfinish = () => p.remove();
    }
  },

  floatText(x, y, text, color) {
    const el = document.createElement("div");
    el.className = "float";
    el.textContent = text;
    el.style.left = x - 20 + "px";
    el.style.top = y - 20 + "px";
    el.style.color = color;
    el.style.textShadow = `0 0 8px ${color}`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 700);
  },

  explode(x, y) {
    this.particles(x, y, "#ff2a2a", 22);
    this.particles(x, y, "#ff8c00", 12);
  },
};
