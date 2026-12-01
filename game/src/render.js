// Emberwild render — draws the world, its creatures and the light. The
// terrain is painted once to an offscreen canvas at world creation; each
// frame draws that, then the living things, then the day/night darkness with
// warm pools of lantern and campfire light punched through it.

import { WORLD_W, WORLD_H, COLORS } from './config.js';
import { mulberry32, range } from './random.js';

export function createTerrain(world) {
  const c = document.createElement('canvas');
  c.width = WORLD_W;
  c.height = WORLD_H;
  const g = c.getContext('2d');
  const rng = mulberry32(world.seed ^ 0x9e3779b9);

  g.fillStyle = COLORS.grassA;
  g.fillRect(0, 0, WORLD_W, WORLD_H);
  // Mottled grass: thousands of soft patches in two sibling greens.
  for (let i = 0; i < 5200; i++) {
    g.fillStyle = rng() < 0.5 ? COLORS.grassB : COLORS.grassC;
    g.globalAlpha = 0.16 + rng() * 0.2;
    const r = 8 + rng() * 30;
    g.beginPath();
    g.ellipse(range(rng, 0, WORLD_W), range(rng, 0, WORLD_H), r, r * 0.7, rng() * 3, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
  // Dirt clearings.
  for (const cl of world.clearings) {
    g.fillStyle = COLORS.dirt;
    g.globalAlpha = 0.85;
    g.beginPath();
    g.ellipse(cl.x, cl.y, cl.r, cl.r * 0.75, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = COLORS.dirtDark;
    g.globalAlpha = 0.5;
    g.beginPath();
    g.ellipse(cl.x, cl.y, cl.r * 0.6, cl.r * 0.45, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
  // The pond: deep centre, pale shore ring, sparkle flecks.
  const pond = world.pond;
  const grad = g.createRadialGradient(pond.x, pond.y, pond.r * 0.2, pond.x, pond.y, pond.r);
  grad.addColorStop(0, COLORS.pondDeep);
  grad.addColorStop(0.75, COLORS.pond);
  grad.addColorStop(1, '#7fb2c4');
  g.fillStyle = grad;
  g.beginPath();
  g.ellipse(pond.x, pond.y, pond.r, pond.r * 0.78, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.35)';
  g.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    g.ellipse(pond.x, pond.y, pond.r * (0.3 + i * 0.13), pond.r * 0.78 * (0.3 + i * 0.13), 0, rng() * 3, rng() * 2 + 0.8);
    g.stroke();
  }
  // Flowers and grass tufts.
  for (const f of world.flowers) {
    g.fillStyle = f.color;
    g.beginPath();
    g.arc(f.x, f.y, f.size, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = '#3a6b2c';
  g.lineWidth = 2;
  for (const t of world.grassTufts) {
    g.beginPath();
    g.moveTo(t.x, t.y);
    g.lineTo(t.x + t.lean * 6, t.y - t.h);
    g.stroke();
  }
  return c;
}

function drawShadow(g, x, y, r) {
  g.fillStyle = 'rgba(0,0,0,0.28)';
  g.beginPath();
  g.ellipse(x, y + r * 0.75, r, r * 0.42, 0, 0, Math.PI * 2);
  g.fill();
}

function drawTree(g, n, time) {
  drawShadow(g, n.x, n.y, n.r);
  const sway = Math.sin(time * 1.1 + n.sway) * 0.03;
  g.save();
  g.translate(n.x, n.y);
  g.rotate(sway);
  g.fillStyle = COLORS.trunk;
  g.fillRect(-5, -6, 10, 18);
  if (n.variant === 0) {
    // Pine: stacked triangles.
    g.fillStyle = COLORS.pine;
    for (let i = 0; i < 3; i++) {
      const w = 46 - i * 11;
      const y0 = -8 - i * 22;
      g.beginPath();
      g.moveTo(-w / 2, y0 + 26);
      g.lineTo(0, y0 - 6);
      g.lineTo(w / 2, y0 + 26);
      g.closePath();
      g.fill();
    }
    g.fillStyle = COLORS.pineLight;
    g.beginPath();
    g.moveTo(-14, -30);
    g.lineTo(0, -62);
    g.lineTo(14, -30);
    g.closePath();
    g.fill();
  } else {
    // Oak: clustered canopy blobs.
    g.fillStyle = COLORS.oak;
    for (const [ox, oy, or] of [[-16, -26, 17], [14, -28, 18], [0, -42, 20], [-6, -18, 15], [10, -16, 14]]) {
      g.beginPath();
      g.arc(ox, oy, or, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = COLORS.oakLight;
    for (const [ox, oy, or] of [[-10, -34, 10], [8, -38, 9], [0, -46, 8]]) {
      g.beginPath();
      g.arc(ox, oy, or, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
  if (n.hitsLeft < n.hits) {
    // A scarred trunk shows the tree has been worked.
    g.fillStyle = 'rgba(255,255,255,0.75)';
    g.fillRect(n.x - 8, n.y - 2, 4, 8);
  }
}

function drawRock(g, n) {
  drawShadow(g, n.x, n.y, n.r);
  g.fillStyle = COLORS.rockDark;
  g.beginPath();
  g.moveTo(n.x - 24, n.y + 10);
  g.lineTo(n.x - 14, n.y - 18);
  g.lineTo(n.x + 8, n.y - 22);
  g.lineTo(n.x + 24, n.y + 4);
  g.lineTo(n.x + 12, n.y + 14);
  g.lineTo(n.x - 12, n.y + 16);
  g.closePath();
  g.fill();
  g.fillStyle = COLORS.rock;
  g.beginPath();
  g.moveTo(n.x - 18, n.y + 6);
  g.lineTo(n.x - 10, n.y - 14);
  g.lineTo(n.x + 8, n.y - 17);
  g.lineTo(n.x + 18, n.y + 2);
  g.lineTo(n.x + 6, n.y + 10);
  g.closePath();
  g.fill();
  g.fillStyle = 'rgba(255,255,255,0.5)';
  g.beginPath();
  g.moveTo(n.x - 10, n.y - 12);
  g.lineTo(n.x + 2, n.y - 15);
  g.lineTo(n.x + 8, n.y - 8);
  g.lineTo(n.x - 4, n.y - 5);
  g.closePath();
  g.fill();
}

function drawBush(g, n) {
  drawShadow(g, n.x, n.y, n.r);
  g.fillStyle = '#2e5a26';
  for (const [ox, oy, or] of [[-12, -6, 13], [10, -8, 14], [0, -14, 14], [-2, 0, 12]]) {
    g.beginPath();
    g.arc(n.x + ox, n.y + oy, or, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = '#3f7a30';
  g.beginPath();
  g.arc(n.x - 6, n.y - 12, 8, 0, Math.PI * 2);
  g.fill();
  // Berries shrink as the bush is picked.
  const berries = Math.ceil((n.hitsLeft / n.hits) * 6);
  for (let i = 0; i < berries; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.5;
    g.fillStyle = COLORS.berry;
    g.beginPath();
    g.arc(n.x + Math.cos(a) * 12, n.y - 8 + Math.sin(a) * 8, 3.4, 0, Math.PI * 2);
    g.fill();
  }
}

function drawCampfire(g, s, time) {
  drawShadow(g, s.x, s.y, 34);
  g.fillStyle = COLORS.rockDark;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    g.beginPath();
    g.arc(s.x + Math.cos(a) * 30, s.y + Math.sin(a) * 22, 7, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = '#4a3018';
  g.lineWidth = 6;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(s.x - 16, s.y + 8);
  g.lineTo(s.x + 16, s.y - 6);
  g.moveTo(s.x + 16, s.y + 8);
  g.lineTo(s.x - 16, s.y - 6);
  g.stroke();
  // Animated flame: three flickering tongues.
  const flick = Math.sin(time * 9 + s.x) * 0.5 + Math.sin(time * 13.7) * 0.5;
  for (const [w, h, color] of [[26, 34, COLORS.fire], [17, 24, COLORS.fireCore], [9, 15, '#fff3b0']]) {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(s.x - w / 2, s.y + 4);
    g.quadraticCurveTo(s.x - w / 2 - flick * 3, s.y - h * 0.5, s.x + flick * 2, s.y - h - flick * 2);
    g.quadraticCurveTo(s.x + w / 2 + flick * 3, s.y - h * 0.5, s.x + w / 2, s.y + 4);
    g.closePath();
    g.fill();
  }
}

function drawWall(g, s) {
  drawShadow(g, s.x, s.y, s.r);
  g.fillStyle = '#6b4423';
  for (let i = -2; i <= 2; i++) {
    const px = s.x + i * 13;
    g.beginPath();
    g.roundRect(px - 6, s.y - 26, 12, 44, 5);
    g.fill();
  }
  g.fillStyle = '#8a5a2a';
  g.fillRect(s.x - 34, s.y - 8, 68, 6);
}

function drawPlayer(g, p, time) {
  drawShadow(g, p.x, p.y, p.radius);
  const bob = p.moving ? Math.sin(p.walkPhase) * 2.5 : 0;
  const flash = p.hurtFlash > 0;
  g.save();
  g.translate(p.x, p.y + bob * 0.3);
  // Cloak.
  g.fillStyle = flash ? '#ffffff' : COLORS.player;
  g.beginPath();
  g.moveTo(0, -20);
  g.quadraticCurveTo(17, -8, 15, 12);
  g.quadraticCurveTo(0, 18, -15, 12);
  g.quadraticCurveTo(-17, -8, 0, -20);
  g.fill();
  g.fillStyle = flash ? '#ffffff' : COLORS.playerDark;
  g.fillRect(-15, 8, 30, 5);
  // Hooded head.
  g.fillStyle = flash ? '#ffffff' : '#e8c98a';
  g.beginPath();
  g.arc(0, -14, 9, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = flash ? '#ffffff' : COLORS.player;
  g.beginPath();
  g.arc(0, -16, 10, Math.PI, 0);
  g.fill();
  // Lantern in the off hand, glowing.
  const lx = p.facing >= 0 ? 20 : -20;
  g.strokeStyle = '#7a5a20';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(p.facing >= 0 ? 10 : -10, -2);
  g.lineTo(lx, 2);
  g.stroke();
  g.fillStyle = COLORS.fireCore;
  g.beginPath();
  g.arc(lx, 6, 5 + Math.sin(time * 6) * 0.8, 0, Math.PI * 2);
  g.fill();
  // Axe swing arc.
  if (p.swing > 0) {
    const a0 = p.swingAngle - 0.9;
    const a1 = p.swingAngle + 0.9;
    g.strokeStyle = 'rgba(230,230,240,0.9)';
    g.lineWidth = 5;
    g.beginPath();
    g.arc(0, 0, 52, a0, a1);
    g.stroke();
  }
  g.restore();
}

function drawWolf(g, w, time) {
  drawShadow(g, w.x, w.y, w.radius);
  const bob = Math.sin(w.walkPhase) * 2;
  g.save();
  g.translate(w.x, w.y + bob * 0.3);
  const facing = w.x < 0 ? -1 : 1;
  void facing;
  // Body.
  g.fillStyle = w.flash > 0 ? '#ffffff' : COLORS.wolf;
  g.beginPath();
  g.ellipse(0, 0, 22, 13, 0, 0, Math.PI * 2);
  g.fill();
  // Tail.
  g.strokeStyle = w.flash > 0 ? '#ffffff' : COLORS.wolfDark;
  g.lineWidth = 6;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-20, -4);
  g.quadraticCurveTo(-32, -10 - bob, -30, 2);
  g.stroke();
  // Head with ears.
  g.fillStyle = w.flash > 0 ? '#ffffff' : COLORS.wolfDark;
  g.beginPath();
  g.moveTo(14, -10);
  g.lineTo(18, -22);
  g.lineTo(24, -10);
  g.closePath();
  g.fill();
  g.beginPath();
  g.arc(16, -6, 11, 0, Math.PI * 2);
  g.fill();
  // Snout.
  g.fillStyle = w.flash > 0 ? '#ffffff' : '#2e323e';
  g.beginPath();
  g.ellipse(26, -3, 7, 5, 0, 0, Math.PI * 2);
  g.fill();
  // Eyes glow at night.
  g.fillStyle = '#ff4a3a';
  g.beginPath();
  g.arc(18, -9, 2.2, 0, Math.PI * 2);
  g.arc(12, -10, 2.2, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

export function drawWorld(g, state, cam, time) {
  const { world, terrain } = state;
  g.save();
  g.translate(-cam.x, -cam.y);
  g.drawImage(terrain, 0, 0);
  // Structures under everything living.
  for (const s of world.structures) {
    if (s.kind === 'campfire') drawCampfire(g, s, time);
    else if (s.kind === 'wall') drawWall(g, s);
  }
  // Nodes, sorted with entities by y so nearer things overlap correctly.
  const drawables = [];
  for (const n of world.nodes) {
    if (n.hitsLeft > 0) drawables.push({ y: n.y, draw: () => {
      if (n.kind === 'tree') drawTree(g, n, time);
      else if (n.kind === 'rock') drawRock(g, n);
      else drawBush(g, n);
    } });
  }
  for (const w of state.wolves) {
    if (!w.dead) drawables.push({ y: w.y, draw: () => drawWolf(g, w, time) });
  }
  drawables.push({ y: state.player.y, draw: () => drawPlayer(g, state.player, time) });
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.draw();
  // Build ghost.
  if (state.build.active) {
    const b = state.build;
    g.globalAlpha = 0.6;
    if (b.kind === 'campfire') drawCampfire(g, { x: b.ghostX, y: b.ghostY }, time);
    else drawWall(g, { x: b.ghostX, y: b.ghostY, r: 30 });
    g.globalAlpha = 1;
    g.strokeStyle = b.valid ? '#7dff8a' : '#ff5a4a';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(b.ghostX, b.ghostY, b.kind === 'campfire' ? 48 : 34, 0, Math.PI * 2);
    g.stroke();
  }
  // Particles and floating text.
  for (const p of state.particles) {
    g.globalAlpha = Math.max(0, p.life / p.maxLife);
    g.fillStyle = p.color;
    g.beginPath();
    g.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
  g.font = 'bold 16px system-ui, sans-serif';
  g.textAlign = 'center';
  for (const f of state.floaters) {
    g.globalAlpha = Math.max(0, f.life / f.maxLife);
    g.fillStyle = f.color;
    g.strokeStyle = 'rgba(0,0,0,0.6)';
    g.lineWidth = 3;
    g.strokeText(f.text, f.x, f.y);
    g.fillText(f.text, f.x, f.y);
  }
  g.globalAlpha = 1;
  g.restore();
}

// Night darkness + warm light pools. lightLevel 1 = full day, 0 = deep night.
export function drawLighting(g, state, cam, lightLevel, time) {
  const W = 1280;
  const H = 800;
  const darkness = Math.max(0, 1 - lightLevel);
  if (darkness <= 0.01) return;
  g.save();
  g.fillStyle = `rgba(8, 12, 34, ${darkness * 0.88})`;
  g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'lighter';
  const glow = (x, y, r, color, alpha) => {
    const sx = x - cam.x;
    const sy = y - cam.y;
    if (sx < -r || sx > W + r || sy < -r || sy > H + r) return;
    const grad = g.createRadialGradient(sx, sy, 8, sx, sy, r);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = alpha;
    g.fillStyle = grad;
    g.beginPath();
    g.arc(sx, sy, r, 0, Math.PI * 2);
    g.fill();
  };
  const p = state.player;
  const lanternR = p.hasTorch ? 260 : 190;
  glow(p.x, p.y, lanternR, 'rgba(255, 190, 90, 0.55)', 0.75);
  for (const s of state.world.structures) {
    if (s.kind === 'campfire') {
      const flick = 280 + Math.sin(time * 7 + s.x) * 24;
      glow(s.x, s.y, flick, 'rgba(255, 150, 50, 0.6)', 0.85);
    }
  }
  // Fireflies drift over the dark vale.
  g.globalAlpha = 0.8;
  for (const f of state.fireflies) {
    const sx = f.x - cam.x;
    const sy = f.y - cam.y;
    if (sx < 0 || sx > W || sy < 0 || sy > H) continue;
    g.fillStyle = `rgba(190, 255, 120, ${0.35 + 0.4 * Math.sin(time * 3 + f.phase)})`;
    g.beginPath();
    g.arc(sx, sy, 2.6, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}
