// Basic boids: every bird checks every other bird (O(n²)), so it slows down past a few hundred.
// One hawk chases the nearest starling. No energy, food, breeding, seasons or seeding yet.

export const WIDTH = 900;
export const HEIGHT = 560;

export interface Bird {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface Rules {
  cohesion: number;
  alignment: number;
  separation: number;
  fear: number;
}

export interface World {
  birds: Bird[];
  hawk: Bird;
  caught: number;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);

export const spawnBird = (): Bird => ({ x: rand(0, WIDTH), y: rand(0, HEIGHT), vx: rand(-2, 2), vy: rand(-2, 2) });

export function makeWorld(count: number): World {
  return { birds: Array.from({ length: count }, spawnBird), hawk: { x: 50, y: 50, vx: 1, vy: 1 }, caught: 0 };
}

function limit(b: Bird, max: number) {
  const s = Math.hypot(b.vx, b.vy);
  if (s > max) {
    b.vx = (b.vx / s) * max;
    b.vy = (b.vy / s) * max;
  }
}

function wrap(b: Bird) {
  b.x = (b.x + WIDTH) % WIDTH;
  b.y = (b.y + HEIGHT) % HEIGHT;
}

export function step(world: World, rules: Rules) {
  const { birds, hawk } = world;
  const VIEW = 50;
  const CLOSE = 12;

  for (const b of birds) {
    let cx = 0, cy = 0, ax = 0, ay = 0, sx = 0, sy = 0, n = 0;
    for (const o of birds) {
      if (o === b) continue;
      const dx = o.x - b.x;
      const dy = o.y - b.y;
      const d = Math.hypot(dx, dy);
      if (d > VIEW) continue;
      cx += o.x;
      cy += o.y;
      ax += o.vx;
      ay += o.vy;
      if (d < CLOSE && d > 0) {
        sx -= dx / d;
        sy -= dy / d;
      }
      n++;
    }
    if (n) {
      b.vx += ((cx / n - b.x) * 0.005) * rules.cohesion + ((ax / n - b.vx) * 0.05) * rules.alignment;
      b.vy += ((cy / n - b.y) * 0.005) * rules.cohesion + ((ay / n - b.vy) * 0.05) * rules.alignment;
    }
    b.vx += sx * 0.1 * rules.separation;
    b.vy += sy * 0.1 * rules.separation;

    const hd = Math.hypot(hawk.x - b.x, hawk.y - b.y);
    if (hd < 90 && hd > 0) {
      b.vx -= ((hawk.x - b.x) / hd) * 0.4 * rules.fear;
      b.vy -= ((hawk.y - b.y) / hd) * 0.4 * rules.fear;
    }
    limit(b, 3.2);
  }
  for (const b of birds) {
    b.x += b.vx;
    b.y += b.vy;
    wrap(b);
  }

  // Hawk chases the nearest starling and catches it on contact.
  let target: Bird | null = null;
  let best = Infinity;
  for (const b of birds) {
    const d = Math.hypot(b.x - hawk.x, b.y - hawk.y);
    if (d < best) {
      best = d;
      target = b;
    }
  }
  if (target) {
    hawk.vx += ((target.x - hawk.x) / best) * 0.15;
    hawk.vy += ((target.y - hawk.y) / best) * 0.15;
    limit(hawk, 3.6);
    if (best < 6) {
      world.birds = birds.filter((b) => b !== target);
      world.caught++;
    }
  }
  hawk.x += hawk.vx;
  hawk.y += hawk.vy;
  wrap(hawk);
}
