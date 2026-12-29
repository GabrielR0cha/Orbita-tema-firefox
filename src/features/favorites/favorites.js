// Dados dos favoritos, sem tocar na página: opções, endereço, posição e leitura do que foi salvo.
import { angleBetween, pointAt } from "./orbit.js";

export const MAX_FAVORITES = 12;

export const TYPES = [["star", "Estrela"], ["planet", "Planeta"], ["ringed", "Com anéis"], ["gas", "Gasoso"], ["moon", "Lua"]];
export const COLORS = [["gold", "Dourado"], ["coral", "Coral"], ["rose", "Rosa"], ["violet", "Violeta"],
  ["blue", "Azul"], ["cyan", "Ciano"], ["green", "Verde"], ["silver", "Prata"]];
export const SIZES = [["small", "Pequeno"], ["medium", "Médio"], ["large", "Grande"]];

// Doze lugares em volta do relógio, a 30 graus um do outro e em duas distâncias. A ordem espalha os primeiros.
const SLOTS = [11, 6, 2, 9, 4, 0, 7, 3, 10, 5, 1, 8].map(i => pointAt(i * Math.PI / 6, i % 2 ? 0.43 : 0.36));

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

/** Primeiro lugar livre ou, se não houver, o mais afastado. Conta o ângulo, que não muda enquanto giram. */
export function freePosition(favorites) {
  const room = slot => Math.min(...favorites.map(f => angleBetween(f, slot)));
  return { ...(SLOTS.find(slot => room(slot) > 0.42) ?? SLOTS.reduce((a, b) => room(b) > room(a) ? b : a)) };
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
