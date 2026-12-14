const palettes = [
  { bg: "#090d16", card: "#111827", accent: "#22d3ee", score: "#a3e635" },
  { bg: "#161b22", card: "#21262d", accent: "#c8f55a", score: "#38bdf8" },
  { bg: "#18120e", card: "#261d17", accent: "#f59e0b", score: "#fb7185" }
];
let idx = 0;
document.getElementById("cycle-theme").addEventListener("click", () => {
  idx = (idx + 1) % palettes.length;
  const p = palettes[idx];
  document.body.style.background = p.bg;
  document.querySelector(".card").style.background = p.card;
  document.querySelector(".score").style.color = p.score;
  document.getElementById("cycle-theme").style.background = p.accent;
});
