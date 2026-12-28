// Dados dos favoritos, sem tocar na página: opções, endereço, posição e leitura do que foi salvo.

export const MAX_FAVORITES = 12;

export const TYPES = [["star", "Estrela"], ["planet", "Planeta"], ["ringed", "Com anéis"], ["gas", "Gasoso"], ["moon", "Lua"]];
export const COLORS = [["gold", "Dourado"], ["coral", "Coral"], ["rose", "Rosa"], ["violet", "Violeta"],
  ["blue", "Azul"], ["cyan", "Ciano"], ["green", "Verde"], ["silver", "Prata"]];
export const SIZES = [["small", "Pequeno"], ["medium", "Médio"], ["large", "Grande"]];

// Lugares livres da home, em fração da tela: longe do relógio, do clima e do computador.
const SLOTS = [[0.80, 0.26], [0.24, 0.40], [0.66, 0.15], [0.86, 0.50], [0.15, 0.54], [0.36, 0.14],
  [0.80, 0.73], [0.27, 0.72], [0.51, 0.11], [0.93, 0.34], [0.06, 0.68], [0.62, 0.78]];

const has = (options, value) => options.some(([id]) => id === value);
const pick = (options, value, fallback) => has(options, value) ? value : fallback;

/** Mantém o favorito dentro da tela. */
export const clampPosition = value => Math.min(0.95, Math.max(0.05, value));

/** Endereço completo, ou null se não for um site. "github.com" vira "https://github.com/". */
export function normalizeUrl(text) {
  const typed = text.trim();
  const local = /^(localhost|127\.0\.0\.1)([:/]|$)/i.test(typed);
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(typed) ? typed : `${local ? "http" : "https"}://${typed}`);
    return /^https?:$/.test(url.protocol) && !url.username ? url.href : null;
  } catch { return null; }
}

export const siteName = url => new URL(url).hostname.replace(/^www\./, "");

/** Primeiro lugar livre ou, se não houver, o mais afastado dos outros. */
export function freePosition(favorites) {
  const room = ([x, y]) => Math.min(...favorites.map(f => Math.hypot(f.x - x, f.y - y)));
  const [x, y] = SLOTS.find(slot => room(slot) > 0.1) ?? SLOTS.reduce((a, b) => room(b) > room(a) ? b : a);
  return { x, y };
}

/** Sugestão para o próximo favorito, variando tipo e cor. */
export const nextStyle = count => ({
  type: TYPES[count % TYPES.length][0], color: COLORS[count % COLORS.length][0], size: "medium"
});

/** Descarta o que não dá para abrir e completa o que faltar no que estava salvo. */
export function readFavorites(saved) {
  if (!Array.isArray(saved)) return [];
  return saved.flatMap(item => {
    const url = typeof item?.url === "string" ? normalizeUrl(item.url) : null;
    if (!url || !item.id) return [];
    return [{
      id: String(item.id), url, name: item.name || siteName(url),
      type: pick(TYPES, item.type, "star"), color: pick(COLORS, item.color, "gold"), size: pick(SIZES, item.size, "medium"),
      x: clampPosition(Number.isFinite(item.x) ? item.x : 0.5), y: clampPosition(Number.isFinite(item.y) ? item.y : 0.11)
    }];
  });
}
