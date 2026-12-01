// Emberwild world — deterministic generation of the Ashen Vale: a pond, dirt
// clearings, flower meadows, and the resource nodes the survival loop runs
// on (trees, rocks, berry bushes). Nodes deplete when gathered and regrow
// at dawn, so the map stays alive across days.

import { WORLD_W, WORLD_H, GATHER } from './config.js';
import { mulberry32, range, rangeInt, pick } from './random.js';

export function generateWorld(seed) {
  const rng = mulberry32(seed);
  const world = {
    seed,
    pond: { x: range(rng, 500, WORLD_W - 500), y: range(rng, 350, WORLD_H - 350), r: range(rng, 150, 210) },
    clearings: [],
    flowers: [],
    grassTufts: [],
    nodes: [],
    structures: [],
  };

  for (let i = 0; i < 7; i++) {
    world.clearings.push({
      x: range(rng, 150, WORLD_W - 150),
      y: range(rng, 150, WORLD_H - 150),
      r: range(rng, 90, 170),
    });
  }
  for (let i = 0; i < 260; i++) {
    world.flowers.push({
      x: range(rng, 30, WORLD_W - 30),
      y: range(rng, 30, WORLD_H - 30),
      color: pick(rng, ['#e86a8a', '#f2d24b', '#e8e8f2', '#c98ae8']),
      size: range(rng, 2.5, 4.5),
    });
  }
  for (let i = 0; i < 420; i++) {
    world.grassTufts.push({
      x: range(rng, 20, WORLD_W - 20),
      y: range(rng, 20, WORLD_H - 20),
      lean: range(rng, -0.4, 0.4),
      h: range(rng, 7, 13),
    });
  }

  const farFromPond = (x, y, pad) => {
    const dx = x - world.pond.x;
    const dy = y - world.pond.y;
    return Math.hypot(dx, dy) > world.pond.r + pad;
  };
  const scatter = (kind, count, minGap) => {
    let placed = 0;
    let tries = 0;
    while (placed < count && tries < count * 40) {
      tries++;
      const x = range(rng, 80, WORLD_W - 80);
      const y = range(rng, 80, WORLD_H - 80);
      if (!farFromPond(x, y, 60)) continue;
      let ok = true;
      for (const n of world.nodes) {
        if (Math.hypot(n.x - x, n.y - y) < minGap) {
          ok = false;
          break;
        }
      }
      if (!ok) continue;
      const spec = GATHER[kind];
      world.nodes.push({
        id: world.nodes.length,
        kind,
        x,
        y,
        r: kind === 'tree' ? 26 : kind === 'rock' ? 24 : 20,
        hits: spec.hits,
        hitsLeft: spec.hits,
        yield: spec.yield,
        item: spec.item,
        timeS: spec.timeS,
        variant: rangeInt(rng, 0, 2),
        sway: range(rng, 0, Math.PI * 2),
      });
      placed++;
    }
  };
  scatter('tree', 64, 95);
  scatter('rock', 30, 110);
  scatter('bush', 34, 100);
  return world;
}

// The node nearest (x, y) of a given kind within maxDist, or null.
export function nearestNode(world, x, y, maxDist, kinds) {
  let best = null;
  let bestD = maxDist;
  for (const n of world.nodes) {
    if (kinds && !kinds.includes(n.kind)) continue;
    const d = Math.hypot(n.x - x, n.y - y);
    if (d < bestD) {
      bestD = d;
      best = n;
    }
  }
  return best;
}

// True when the point is inside water or inside a built wall.
export function isBlocked(world, x, y) {
  const dx = x - world.pond.x;
  const dy = y - world.pond.y;
  if (Math.hypot(dx, dy) < world.pond.r - 8) return true;
  for (const s of world.structures) {
    if (s.kind === 'wall' && Math.hypot(s.x - x, s.y - y) < s.r + 10) return true;
  }
  return false;
}

// Slide a moving circle out of water and walls, axis by axis.
export function collideMove(world, pos, dx, dy, radius) {
  const nx = pos.x + dx;
  if (!isBlocked(world, nx, pos.y)) pos.x = nx;
  const ny = pos.y + dy;
  if (!isBlocked(world, pos.x, ny)) pos.y = ny;
  pos.x = Math.max(radius, Math.min(WORLD_W - radius, pos.x));
  pos.y = Math.max(radius, Math.min(WORLD_H - radius, pos.y));
}

// At dawn, every depleted node regrows with fresh hits.
export function regrowNodes(world) {
  for (const n of world.nodes) n.hitsLeft = n.hits;
}
