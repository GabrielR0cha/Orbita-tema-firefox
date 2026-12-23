// Modo claro ou escuro, cor de destaque e fonte. As demais cores estão em look.css.

export const ACCENTS = {
  dark: {
    slate: { accent: "#a3b4ca", select: "#141c29" },
    blue: { accent: "#7ea6d8", select: "#0f1c30" },
    gray: { accent: "#b9bcc2", select: "#1a1c20" }
  },
  light: {
    slate: { accent: "#4d6685", select: "#d6e0ec" },
    blue: { accent: "#2f62a3", select: "#d3e2f5" },
    gray: { accent: "#565c66", select: "#dfe2e7" }
  }
};

/** "auto" vira "dark" ou "light", conforme o sistema. */
export function resolveMode(mode, systemIsDark) {
  if (mode === "light" || mode === "dark") return mode;
  return systemIsDark ? "dark" : "light";
}

export const accentOf = (accent, mode) => ACCENTS[mode][accent] ?? ACCENTS[mode].slate;

export const systemDark = () => matchMedia("(prefers-color-scheme: dark)");

/** Aplica a aparência à página e devolve o modo em uso. */
export function applyLook({ mode: choice, font, accent }) {
  const systemIsDark = systemDark().matches;
  const mode = resolveMode(choice, systemIsDark);
  const palette = { dark: accentOf(accent, "dark"), light: accentOf(accent, "light") };
  const root = document.documentElement;
  root.dataset.mode = mode;
  root.dataset.font = font;
  root.style.setProperty("--accent", palette[mode].accent);
  root.style.setProperty("--select", palette[mode].select);
  localStorage.setItem("look", JSON.stringify({ mode: choice, font, palette })); // lido por boot.js
  // O script de fundo nem sempre percebe a mudança do sistema; a página avisa.
  browser.runtime.sendMessage({ systemDark: systemIsDark }).catch(() => {});
  return mode;
}
