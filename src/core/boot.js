// Script clássico, no <head>: pinta a última aparência antes de a página surgir,
// para ela não piscar na cor errada. Quem grava esse cache é core/look.js.
(() => {
  const root = document.documentElement;
  const cached = JSON.parse(localStorage.getItem("look") ?? "null");
  const system = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  const mode = cached && cached.mode !== "auto" ? cached.mode : system;
  root.dataset.mode = mode;
  if (!cached) return;
  root.dataset.font = cached.font;
  root.style.setProperty("--accent", cached.palette[mode].accent);
  root.style.setProperty("--select", cached.palette[mode].select);
})();
