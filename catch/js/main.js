// Point d'entrée : branche les boutons.
Utils.$("startBtn").addEventListener("click", Game.start);
Utils.$("replayBtn").addEventListener("click", Game.start);
Utils.$("quitBtn").addEventListener("click", Game.quit);
Utils.$("menuBtn").addEventListener("click", () => UI.show("home"));
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && Utils.$("game").classList.contains("active")) Game.quit();
});
Utils.$("mute").addEventListener("click", (e) => {
  const muted = Sound.toggleMute();
  Music.setMuted(muted);
  e.currentTarget.textContent = muted ? "🔇" : "🔊";
  e.currentTarget.blur();
});
UI.showHomeBest(Storage.getBest());

// PixiJS s'initialise de façon asynchrone : on n'autorise la partie qu'une fois prêt.
const startBtn = Utils.$("startBtn");
startBtn.disabled = true;
Renderer.init()
  .then(() => { startBtn.disabled = false; })
  .catch((err) => {
    console.error(err);
    Utils.$("homeBest").textContent = "WebGL indisponible : le jeu ne peut pas démarrer.";
  });
