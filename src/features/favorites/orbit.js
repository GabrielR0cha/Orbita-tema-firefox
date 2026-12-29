// Translação: cada favorito percorre uma elipse em volta do relógio, partindo de onde foi colocado.
// Todos giram na mesma velocidade angular, então mantêm a distância entre si.

export const ORBITS = [["off", "Parada"], ["slow", "Lenta"], ["normal", "Normal"], ["fast", "Rápida"]];
const TURN_SECONDS = { slow: 480, normal: 240, fast: 120 }; // uma volta completa

const CENTER = { x: 0.5, y: 0.45 };
const FLATTEN = 0.8;            // altura da elipse em relação à largura
const MIN = 0.32, MAX = 0.45;   // raio, em fração da tela: fora do relógio e dentro da janela

/** Radianos por segundo; 0 quando parada. */
export const orbitSpeed = orbit => TURN_SECONDS[orbit] ? 2 * Math.PI / TURN_SECONDS[orbit] : 0;

const angleOf = ({ x, y }) => Math.atan2((y - CENTER.y) / FLATTEN, x - CENTER.x);

export const pointAt = (angle, radius) => ({
  x: CENTER.x + Math.cos(angle) * radius, y: CENTER.y + Math.sin(angle) * radius * FLATTEN
});

/** Ângulo entre dois pontos vistos do relógio, de 0 a π. */
export function angleBetween(a, b) {
  const gap = Math.abs(angleOf(a) - angleOf(b));
  return Math.min(gap, 2 * Math.PI - gap);
}

/** Onde está, depois de girar `turn` radianos, o que partiu de `point`. Com `-turn`, desfaz o giro. */
export function orbitAt(point, turn) {
  const radius = Math.hypot(point.x - CENTER.x, (point.y - CENTER.y) / FLATTEN);
  return pointAt(angleOf(point) + turn, Math.min(MAX, Math.max(MIN, radius)));
}
