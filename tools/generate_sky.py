#!/usr/bin/env python3
"""Gera src/assets/sky/: o céu animado (APNG) das barras do Firefox.

As barras só aceitam imagens, então cada combinação de modo, frequência e
velocidade vira um arquivo. A home e o painel desenham ao vivo (src/core/sky.js).

Uso: pip install numpy pillow && python tools/generate_sky.py
"""
import math
import random
from pathlib import Path

import numpy as np
from PIL import Image

OUTPUT = Path(__file__).parent.parent / "src/assets/sky"
COLORS = {"dark": (232, 239, 250), "light": (47, 74, 109)}
HEIGHT = 140

STARS_WIDTH, STARS_COUNT, LOOP_SECONDS, STARS_FPS = 800, 64, 30, 10

METEOR_WIDTH = 700
METEOR_FRAME_MS = 40
METEOR_PATHS = ((640, 8, .24), (420, 2, .36), (560, 30, .17))  # x, y, ângulo
METEOR_PAUSES = {"rare": (50, 65, 58), "normal": (23, 17, 26), "often": (7, 5, 8)}  # segundos
METEOR_SECONDS = {"slow": 2.0, "normal": 1.12, "fast": .68}


def save(name, frames, durations):
    """Grava os quadros (opacidade de 0 a 1) nas cores de cada modo."""
    for mode, color in COLORS.items():
        images = []
        for frame in frames:
            alpha = (np.round(np.clip(frame, 0, 1) * 28) * 9).astype("uint8")  # menos tons, arquivo menor
            pixels = np.zeros(alpha.shape + (4,), "uint8")
            pixels[alpha > 0, :3] = color
            pixels[..., 3] = alpha
            images.append(Image.fromarray(pixels, "RGBA"))
        folder = OUTPUT / mode
        folder.mkdir(parents=True, exist_ok=True)
        images[0].save(folder / f"{name}.png", save_all=True, append_images=images[1:],
                       duration=durations, loop=0, disposal=0, blend=0)
        if name == "stars":
            images[0].save(folder / "stars-still.png")


def draw_star(frame, x, y, radius, light):
    left, top = math.floor(x), math.floor(y)
    for row in range(top - 2, top + 4):
        for column in range(left - 2, left + 4):
            value = light * min(1, max(0, radius + .5 - math.hypot(column - x, row - y)))
            if value > 0:
                cell = row % HEIGHT, column % STARS_WIDTH
                frame[cell] = max(frame[cell], value)


def stars():
    rng = random.Random(11)
    sky = []
    for _ in range(STARS_COUNT):
        near = rng.random() ** 2.5
        angle = math.pi + (rng.random() - .5) * 1.3
        speed = 1.5 + near * 7 + rng.random() * 2
        sky.append((rng.random() * STARS_WIDTH, rng.random() * HEIGHT,
                    math.cos(angle) * speed, math.sin(angle) * speed * .5,
                    .5 + near * .75, .28 + near * .6,
                    rng.random(), rng.randint(2, 7), rng.random() * 6.3))
    frames, total = [], LOOP_SECONDS * STARS_FPS
    for index in range(total):
        frame = np.zeros((HEIGHT, STARS_WIDTH))
        for x, y, vx, vy, radius, light, offset, twinkles, phase in sky:
            # Cada estrela nasce apagada, deriva e some: assim o ciclo fecha sem emenda.
            life = (index / total + offset) % 1
            fade = min(1, life * 8, (1 - life) * 8)
            twinkle = .72 + .28 * math.sin(life * twinkles * 6.283 + phase)
            draw_star(frame, x + vx * life * LOOP_SECONDS, y + vy * life * LOOP_SECONDS, radius, light * fade * twinkle)
        frames.append(frame)
    save("stars", frames, round(1000 / STARS_FPS))


def meteor(every, speed):
    rows, columns = np.mgrid[0:HEIGHT, 0:METEOR_WIDTH]
    empty = np.zeros((HEIGHT, METEOR_WIDTH))
    pauses, steps = METEOR_PAUSES[every], round(METEOR_SECONDS[speed] * 1000 / METEOR_FRAME_MS)
    frames, durations = [empty], [pauses[2] * 400]
    for (x, y, angle), pause in zip(METEOR_PATHS, pauses):
        dx, dy = -math.cos(angle), math.sin(angle)
        for step in range(1, steps):
            life = step / steps
            light, tail = math.sin(life * math.pi), max(8, 75 * math.sin(life * math.pi))
            head_x, head_y = x + dx * life * 300, y + dy * life * 300
            behind = -((columns - head_x) * dx + (rows - head_y) * dy)
            aside = abs(-(columns - head_x) * dy + (rows - head_y) * dx)
            trail = np.where((behind >= 0) & (behind < tail), 1 - behind / tail, 0)
            frames.append(np.clip(1.2 - aside, 0, 1) * trail * light)
            durations.append(METEOR_FRAME_MS)
        frames.append(empty)
        durations.append(pause * 1000)
    save(f"meteor-{every}-{speed}", frames, durations)


if __name__ == "__main__":
    stars()
    for every in METEOR_PAUSES:
        for speed in METEOR_SECONDS:
            meteor(every, speed)
