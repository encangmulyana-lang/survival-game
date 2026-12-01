// Emberwild entities — the wanderer, the night wolves, and the small
// feedback effects (particles, floating text, screen shake) that make hits
// and pickups read instantly.

import { PLAYER, WOLF } from './config.js';

export function createPlayer(x, y) {
  return {
    x,
    y,
    radius: PLAYER.radius,
    facing: 1,
    moveX: 0,
    moveY: 0,
    walkPhase: 0,
    moving: false,
    health: PLAYER.maxHealth,
    hunger: PLAYER.maxHunger,
    axeCooldown: 0,
    hurtFlash: 0,
    gatherTarget: null,
    gatherProgress: 0,
    hasTorch: false,
    swing: 0,
    swingAngle: 0,
  };
}

export function createWolf(x, y, day) {
  return {
    x,
    y,
    radius: WOLF.radius,
    hp: WOLF.hp,
    speed: WOLF.speed + Math.min(30, day * 6),
    attackCooldown: 0,
    growled: false,
    walkPhase: Math.random() * 6,
    flash: 0,
    dead: false,
    knockX: 0,
    knockY: 0,
  };
}

export function createParticles() {
  return [];
}

export function spawnParticles(list, x, y, color, count, speed, life, size) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.4 + Math.random() * 0.8);
    list.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - speed * 0.35,
      life: life * (0.6 + Math.random() * 0.7),
      maxLife: life,
      size: size * (0.7 + Math.random() * 0.6),
      color,
    });
  }
}

export function updateParticles(list, dt) {
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i];
    p.life -= dt;
    if (p.life <= 0) {
      list.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
  }
}

export function createFloaters() {
  return [];
}

export function addFloater(list, x, y, text, color) {
  list.push({ x, y, text, color, life: 1.1, maxLife: 1.1 });
}

export function updateFloaters(list, dt) {
  for (let i = list.length - 1; i >= 0; i--) {
    const f = list[i];
    f.life -= dt;
    f.y -= 34 * dt;
    if (f.life <= 0) list.splice(i, 1);
  }
}

export function createShake() {
  return { trauma: 0 };
}

export function shakeAdd(shake, amount) {
  shake.trauma = Math.min(1, shake.trauma + amount);
}

export function shakeOffset(shake, dt) {
  shake.trauma = Math.max(0, shake.trauma - dt * 1.4);
  const s = shake.trauma * shake.trauma * 14;
  return {
    x: (Math.random() * 2 - 1) * s,
    y: (Math.random() * 2 - 1) * s,
  };
}

// A wolf steers toward the player but keeps its distance from lit campfires.
export function updateWolf(wolf, dt, player, fires) {
  if (wolf.dead) return;
  const dx = player.x - wolf.x;
  const dy = player.y - wolf.y;
  const d = Math.hypot(dx, dy) || 1;
  let mx = dx / d;
  let my = dy / d;
  for (const f of fires) {
    const fdx = wolf.x - f.x;
    const fdy = wolf.y - f.y;
    const fd = Math.hypot(fdx, fdy);
    if (fd < WOLF.fearOfFire && fd > 1) {
      const push = (1 - fd / WOLF.fearOfFire) * 1.6;
      mx += (fdx / fd) * push;
      my += (fdy / fd) * push;
    }
  }
  const len = Math.hypot(mx, my) || 1;
  mx /= len;
  my /= len;
  wolf.x += (mx * wolf.speed + wolf.knockX) * dt;
  wolf.y += (my * wolf.speed + wolf.knockY) * dt;
  wolf.knockX *= 0.86;
  wolf.knockY *= 0.86;
  wolf.walkPhase += dt * 9;
  wolf.attackCooldown = Math.max(0, wolf.attackCooldown - dt);
  wolf.flash = Math.max(0, wolf.flash - dt * 4);
}
