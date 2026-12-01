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
});
UI.showHomeBest(Storage.getBest());
