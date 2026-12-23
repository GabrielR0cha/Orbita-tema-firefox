// Fundo animado: estrelas com rumo próprio e meteoros de vez em quando.

const AMOUNT = { few: 0.4, normal: 1, many: 2 };
const EVERY = { rare: [45, 75], normal: [15, 30], often: [5, 10] }; // segundos entre meteoros
const DURATION = { slow: 1.9, normal: 1.1, fast: 0.65 };            // segundos na tela
const COLORS = {
  dark: { star: "#e8effa", head: "#f2f7ff", tail: "#9fb8dc00" },
  light: { star: "#2f4a6d", head: "#141c29", tail: "#47668e00" }
};

const { random, sin, cos, PI } = Math;
const wrap = (a, b) => ((a % b) + b) % b;

/** `stars` é a quantidade normal de estrelas; `fps`, os quadros por segundo delas. */
export function createSky(canvas, { stars: base = 90, fps = 30 } = {}) {
  const ctx = canvas.getContext("2d");
  let stars = [], options = {}, colors = COLORS.dark, frame = 0, last = 0, time = 0, w = 0, h = 0;
  let meteor = null, nextMeteor = 4 + random() * 6;

  function createStar() {
    const near = random() ** 2.5, angle = PI + (random() - 0.5) * 1.3, speed = 1.5 + near * 7 + random() * 2;
    return {
      x: random(), y: random(), vx: cos(angle) * speed, vy: sin(angle) * speed * 0.5,
      size: 0.35 + near * 0.9, light: 0.2 + near * 0.6, twinkle: 0.3 + random() * 1.1, phase: random() * 6.3
    };
  }

  function resize() {
    const k = devicePixelRatio || 1;
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.round(w * k); canvas.height = Math.round(h * k);
    ctx.setTransform(k, 0, 0, k, 0, 0);
    draw();
  }

  function fire() {
    meteor = {
      x: w * (0.45 + random() * 0.5), y: h * random() * 0.25, angle: PI - 0.3 - random() * 0.3,
      t: 0, duration: DURATION[options.meteorSpeed] ?? DURATION.normal
    };
  }
  function schedule() {
    const [min, max] = EVERY[options.meteorEvery] ?? EVERY.normal;
    nextMeteor = min + random() * (max - min);
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = colors.star;
    for (const s of stars) {
      ctx.globalAlpha = s.light * (0.7 + 0.3 * sin(time * s.twinkle + s.phase));
      ctx.beginPath();
      ctx.arc(wrap(s.x * w + s.vx * time, w), wrap(s.y * h + s.vy * time, h), s.size, 0, 7);
      ctx.fill();
    }
    if (meteor) {
      const q = meteor.t / meteor.duration, d = q * 260, tail = 70 * sin(q * PI), c = cos(meteor.angle), z = sin(meteor.angle);
      const x = meteor.x + c * d, y = meteor.y + z * d;
      const g = ctx.createLinearGradient(x, y, x - c * tail, y - z * tail);
      g.addColorStop(0, colors.head); g.addColorStop(1, colors.tail);
      ctx.globalAlpha = sin(q * PI);
      ctx.strokeStyle = g; ctx.lineWidth = 1.4; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - c * tail, y - z * tail); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function loop(now) {
    frame = requestAnimationFrame(loop);
    // Poucos quadros bastam para as estrelas; o meteoro usa todos.
    if (!meteor && now - last < 1000 / fps - 4) return;
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now; time += dt;
    if (meteor && (meteor.t += dt) >= meteor.duration) meteor = null;
    if (options.meteors && (nextMeteor -= dt) < 0) { fire(); schedule(); }
    draw();
  }

  new ResizeObserver(resize).observe(canvas);
  return {
    fire,
    configure(next, mode) {
      const every = options.meteorEvery;
      options = next;
      colors = COLORS[mode];
      if (every && every !== next.meteorEvery) schedule();
      const count = Math.round(base * (AMOUNT[next.stars] ?? 1));
      while (stars.length < count) stars.push(createStar());
      stars.length = count;
      if (!next.meteors) meteor = null;
      cancelAnimationFrame(frame);
      if (next.moving) { last = performance.now(); frame = requestAnimationFrame(loop); }
      else { meteor = null; draw(); }
    }
  };
}
