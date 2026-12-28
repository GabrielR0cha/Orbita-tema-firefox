// Opções da Órbita: o que existe, os valores padrão e como ler e acompanhar.
//
// Um campo é { key, type, label, default } e "type" pode ser:
//   "switch"  liga e desliga
//   "choice"  uma entre poucas opções, em "options": [[valor, texto], ...]
//   "action"  botão sem valor guardado, em "action": nome da ação
// A central de ajustes é desenhada a partir destes campos.

export const SECTIONS = [
  { id: "weather", title: "Clima" },
  { id: "favorites", title: "Favoritos" },
  { id: "look", title: "Aparência" },
  { id: "sky", title: "Céu" },
  { id: "home", title: "Na home" }
];

export const CORE_FIELDS = [
  { section: "look", key: "mode", type: "choice", label: "Modo", default: "auto",
    options: [["auto", "Automático"], ["light", "Claro"], ["dark", "Escuro"]] },
  { section: "look", key: "font", type: "choice", label: "Fonte", default: "outfit",
    options: [["outfit", "Outfit"], ["exo", "Exo 2"], ["mono", "JetBrains"]] },
  { section: "look", key: "accent", type: "choice", label: "Cor", default: "slate",
    options: [["slate", "Cinza azulado"], ["blue", "Azul"], ["gray", "Cinza"]] },
  { section: "look", key: "themeOn", type: "switch", label: "Tema espacial nas barras do Firefox", default: true },

  { section: "sky", key: "moving", type: "switch", label: "Estrelas em movimento", default: true },
  { section: "sky", key: "stars", type: "choice", label: "Quantidade de estrelas", default: "normal",
    options: [["few", "Poucas"], ["normal", "Normal"], ["many", "Muitas"]] },
  { section: "sky", key: "meteors", type: "switch", label: "Meteoros", default: true },
  { section: "sky", key: "meteorEvery", type: "choice", label: "Meteoros aparecem", default: "normal",
    options: [["rare", "A cada 1 min"], ["normal", "A cada 20 s"], ["often", "A cada 7 s"]] },
  { section: "sky", key: "meteorSpeed", type: "choice", label: "Velocidade do meteoro", default: "normal",
    options: [["slow", "Lenta"], ["normal", "Normal"], ["fast", "Rápida"]] },
  { section: "sky", type: "action", action: "fireMeteor", label: "Ver um meteoro" }
];

export const defaultsOf = fields =>
  Object.fromEntries(fields.filter(f => f.key).map(f => [f.key, f.default]));

export const CORE_DEFAULTS = defaultsOf(CORE_FIELDS);

export async function loadSettings(defaults) {
  return { ...defaults, ...await browser.storage.local.get(Object.keys(defaults)) };
}

export const saveSetting = (key, value) => browser.storage.local.set({ [key]: value });
export const resetSettings = defaults => browser.storage.local.remove(Object.keys(defaults));

/** Chama `apply` agora e sempre que uma opção de `defaults` mudar, em qualquer aba. */
export function watchSettings(defaults, apply) {
  const run = async () => apply(await loadSettings(defaults));
  browser.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && Object.keys(changes).some(key => key in defaults)) run();
  });
  return run();
}
