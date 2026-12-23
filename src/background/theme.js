// Tema das barras do Firefox: cores e céu animado.
import { CORE_DEFAULTS, loadSettings } from "../core/settings.js";
import { accentOf, resolveMode, systemDark } from "../core/look.js";

const BARS = {
  dark: {
    frame: "#020306",
    frame_inactive: "#020306",
    tab_background_text: "#b9c7da",
    tab_selected: "#141c29",
    tab_text: "#ffffff",
    tab_line: "#a3b4ca",
    toolbar: "rgba(12, 18, 32, 0.55)",
    toolbar_text: "#e6edf7",
    toolbar_field: "#04060b",
    toolbar_field_text: "#e6edf7",
    toolbar_field_border: "#1e2b42",
    toolbar_field_focus: "#04060b",
    toolbar_field_border_focus: "#a3b4ca",
    popup: "#080c15",
    popup_text: "#e6edf7",
    popup_border: "#1e2b42",
    popup_highlight: "#1e2b42",
    popup_highlight_text: "#ffffff",
    sidebar: "#04060b",
    sidebar_text: "#e6edf7"
  },
  light: {
    frame: "#e3e9f1",
    frame_inactive: "#e3e9f1",
    tab_background_text: "#43536a",
    tab_selected: "#fbfcfe",
    tab_text: "#141c29",
    tab_line: "#4d6685",
    toolbar: "rgba(251, 252, 254, 0.55)",
    toolbar_text: "#141c29",
    toolbar_field: "#fbfcfe",
    toolbar_field_text: "#141c29",
    toolbar_field_border: "#b9c6d7",
    toolbar_field_focus: "#ffffff",
    toolbar_field_border_focus: "#4d6685",
    popup: "#fbfcfe",
    popup_text: "#141c29",
    popup_border: "#b9c6d7",
    popup_highlight: "#d6e0ec",
    popup_highlight_text: "#141c29",
    sidebar: "#eef2f7",
    sidebar_text: "#141c29"
  }
};

// Meteoro por cima, sem repetir; estrelas por baixo, preenchendo a barra.
function starLayers({ moving, meteors, meteorEvery, meteorSpeed }, mode) {
  const layers = [[moving ? "stars.png" : "stars-still.png", "left top", "repeat"]];
  if (moving && meteors) layers.unshift([`meteor-${meteorEvery}-${meteorSpeed}.png`, "right top", "no-repeat"]);
  return {
    images: { additional_backgrounds: layers.map(l => `/assets/sky/${mode}/${l[0]}`) },
    properties: {
      additional_backgrounds_alignment: layers.map(l => l[1]),
      additional_backgrounds_tiling: layers.map(l => l[2])
    }
  };
}

export const rememberSystem = isDark => browser.storage.local.set({ systemDark: isDark });

export async function applyTheme() {
  // O script de fundo nem sempre percebe a mudança do sistema; as páginas percebem e avisam.
  const { systemDark: seen } = await browser.storage.local.get("systemDark");
  const s = await loadSettings(CORE_DEFAULTS);
  const mode = resolveMode(s.mode, seen ?? systemDark().matches);
  // Só refaz o tema quando algo que aparece nas barras mudou, para as estrelas não pularem.
  const look = JSON.stringify([mode, s.mode === "auto", s.themeOn, s.accent, s.moving, s.meteors, s.meteorEvery, s.meteorSpeed]);
  const { look: last } = await browser.storage.session.get("look");
  if (look === last) return;
  await browser.storage.session.set({ look });
  if (!s.themeOn) return browser.theme.reset();
  const { accent, select } = accentOf(s.accent, mode);
  const colors = { ...BARS[mode], tab_line: accent, toolbar_field_border_focus: accent };
  if (mode === "dark") colors.tab_selected = select;
  const theme = { colors, ...starLayers(s, mode) };
  theme.properties.color_scheme = mode;
  // No automático, as páginas seguem o sistema. Sem isto, o Firefox usaria este
  // próprio tema como referência e o automático nunca mais mudaria.
  theme.properties.content_color_scheme = s.mode === "auto" ? "system" : mode;
  await browser.theme.update(theme);
}
