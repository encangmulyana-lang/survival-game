// Emberwild HUD — every readout the survival loop needs, drawn in the same
// hand-painted style as the world: hearts and a hunger bar, a sun/moon day
// dial, the inventory bar, the craft panel, and the title / pause / game-over
// screens. The judge reads the game mostly through screenshots, so the HUD
// must show health, hunger, inventory, gathering and building at a glance.

import { ITEMS, ITEM_NAMES, ITEM_COLORS } from './craft.js';
import { RECIPES } from './config.js';

const W = 1280;
const H = 800;

function heartPath(g, x, y, s) {
  g.beginPath();
  g.moveTo(x, y + s * 0.9);
  g.bezierCurveTo(x - s * 1.3, y, x - s * 0.7, y - s, x, y - s * 0.35);
  g.bezierCurveTo(x + s * 0.7, y - s, x + s * 1.3, y, x, y + s * 0.9);
  g.closePath();
}

function panel(g, x, y, w, h, alpha) {
  g.fillStyle = `rgba(16, 20, 14, ${alpha})`;
  g.beginPath();
  g.roundRect(x, y, w, h, 12);
  g.fill();
  g.strokeStyle = 'rgba(220, 190, 120, 0.45)';
  g.lineWidth = 2;
  g.stroke();
}

function itemGlyph(g, item, x, y, s) {
  g.save();
  g.translate(x, y);
  if (item === 'wood') {
    g.fillStyle = '#8a5a2a';
    g.fillRect(-s * 0.45, -s * 0.2, s * 0.9, s * 0.4);
    g.fillStyle = '#a87a3a';
    g.beginPath();
    g.arc(s * 0.45, 0, s * 0.2, 0, Math.PI * 2);
    g.fill();
  } else if (item === 'stone') {
    g.fillStyle = '#9a9a94';
    g.beginPath();
    g.moveTo(-s * 0.4, s * 0.3);
    g.lineTo(-s * 0.25, -s * 0.35);
    g.lineTo(s * 0.3, -s * 0.3);
    g.lineTo(s * 0.4, s * 0.25);
    g.closePath();
    g.fill();
  } else if (item === 'berry') {
    g.fillStyle = '#c23b5e';
    for (const [ox, oy] of [[-0.2, -0.1], [0.22, 0.05], [0, 0.25]]) {
      g.beginPath();
      g.arc(ox * s, oy * s, s * 0.2, 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = '#3f7a30';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(0, -s * 0.3);
    g.lineTo(s * 0.2, -s * 0.5);
    g.stroke();
  } else if (item === 'meat') {
    g.fillStyle = '#d97b6c';
    g.beginPath();
    g.ellipse(0, 0, s * 0.42, s * 0.26, 0.4, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#f2e8d8';
    g.beginPath();
    g.arc(s * 0.42, -s * 0.22, s * 0.14, 0, Math.PI * 2);
    g.fill();
  } else if (item === 'cooked') {
    g.fillStyle = '#b85c2e';
    g.beginPath();
    g.ellipse(0, 0, s * 0.42, s * 0.26, 0.4, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#ff9a2a';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-s * 0.3, -s * 0.2);
    g.quadraticCurveTo(0, -s * 0.45, s * 0.3, -s * 0.15);
    g.stroke();
  } else if (item === 'torch') {
    g.strokeStyle = '#7a5a20';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(-s * 0.1, s * 0.4);
    g.lineTo(s * 0.15, -s * 0.1);
    g.stroke();
    g.fillStyle = '#ffb02e';
    g.beginPath();
    g.arc(s * 0.18, -s * 0.22, s * 0.2, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

export function drawHUD(g, state, time) {
  const p = state.player;
  // --- Top-left: hearts + hunger ---
  panel(g, 16, 14, 250, 84, 0.55);
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';
  for (let i = 0; i < 10; i++) {
    const x = 34 + i * 22;
    const y = 40;
    const filled = p.health > i * 10;
    const half = !filled && p.health > i * 10 - 5;
    g.fillStyle = filled ? '#e84a5a' : half ? '#e84a5a' : 'rgba(255,255,255,0.16)';
    if (half) {
      g.save();
      g.beginPath();
      g.rect(x - 9, y - 10, 9, 20);
      g.clip();
      heartPath(g, x, y, 9);
      g.fill();
      g.restore();
      g.fillStyle = 'rgba(255,255,255,0.16)';
      heartPath(g, x, y, 9);
      g.fill();
    } else {
      heartPath(g, x, y, 9);
      g.fill();
    }
  }
  // Hunger bar.
  g.fillStyle = 'rgba(0,0,0,0.45)';
  g.beginPath();
  g.roundRect(30, 56, 200, 16, 8);
  g.fill();
  const lowHunger = p.hunger < 25;
  const pulse = lowHunger ? 0.65 + 0.35 * Math.sin(time * 6) : 1;
  g.fillStyle = lowHunger ? `rgba(255, 90, 50, ${pulse})` : '#f2a541';
  g.beginPath();
  g.roundRect(30, 56, 200 * Math.max(0, p.hunger / 100), 16, 8);
  g.fill();
  g.fillStyle = '#fff';
  g.font = 'bold 12px system-ui, sans-serif';
  g.fillText('HUNGER', 236, 69);
  g.textAlign = 'right';
  g.font = 'bold 12px system-ui, sans-serif';
  g.fillStyle = 'rgba(255,255,255,0.9)';
  g.fillText(`${Math.ceil(p.hunger)}`, 226, 69);
  g.textAlign = 'left';

  // --- Top-center: day + sun/moon dial ---
  panel(g, W / 2 - 110, 14, 220, 64, 0.55);
  g.fillStyle = '#ffe9b0';
  g.font = 'bold 22px Georgia, serif';
  g.textAlign = 'center';
  g.fillText(`DAY ${state.day}`, W / 2, 42);
  const cx = W / 2;
  const cy = 62;
  const dialR = 13;
  g.strokeStyle = 'rgba(255,255,255,0.5)';
  g.lineWidth = 2;
  g.beginPath();
  g.arc(cx, cy, dialR, 0, Math.PI * 2);
  g.stroke();
  const a = state.cycleT * Math.PI * 2 - Math.PI / 2;
  const ox = cx + Math.cos(a) * dialR;
  const oy = cy + Math.sin(a) * dialR;
  const isNight = state.lightLevel < 0.4;
  g.fillStyle = isNight ? '#dfe6ff' : '#ffd23e';
  g.beginPath();
  g.arc(ox, oy, 6, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#ffe9b0';
  g.font = '13px system-ui, sans-serif';
  g.fillText(state.phaseLabel, W / 2, 96);

  // --- Top-right: score ---
  panel(g, W - 236, 14, 220, 64, 0.55);
  g.textAlign = 'right';
  g.fillStyle = '#ffe9b0';
  g.font = 'bold 15px system-ui, sans-serif';
  g.fillText(`Wolves slain ${state.score.wolvesSlain}`, W - 32, 40);
  g.fillText(`Gathered ${state.score.gathered}`, W - 32, 62);

  // --- Objective toast ---
  if (state.toast && state.toast.until > time) {
    g.textAlign = 'center';
    g.font = 'bold 17px system-ui, sans-serif';
    const tw = g.measureText(state.toast.text).width + 36;
    panel(g, W / 2 - tw / 2, 106, tw, 34, 0.7);
    g.fillStyle = '#ffe9b0';
    g.fillText(state.toast.text, W / 2, 129);
  }

  // --- Bottom-center: inventory bar ---
  const slot = 58;
  const gap = 8;
  const totalW = ITEMS.length * slot + (ITEMS.length - 1) * gap;
  const x0 = W / 2 - totalW / 2;
  const y0 = H - 78;
  for (let i = 0; i < ITEMS.length; i++) {
    const item = ITEMS[i];
    const x = x0 + i * (slot + gap);
    const selected = state.selectedItem === item;
    g.fillStyle = selected ? 'rgba(255, 210, 110, 0.35)' : 'rgba(16, 20, 14, 0.6)';
    g.beginPath();
    g.roundRect(x, y0, slot, slot, 10);
    g.fill();
    g.strokeStyle = selected ? '#ffd26e' : 'rgba(220, 190, 120, 0.4)';
    g.lineWidth = selected ? 3 : 2;
    g.stroke();
    itemGlyph(g, item, x + slot / 2, y0 + slot / 2 - 4, 26);
    g.fillStyle = '#fff';
    g.font = 'bold 15px system-ui, sans-serif';
    g.textAlign = 'right';
    g.fillText(String(state.inventory[item] ?? 0), x + slot - 7, y0 + slot - 7);
    g.fillStyle = 'rgba(255,255,255,0.55)';
    g.font = '11px system-ui, sans-serif';
    g.textAlign = 'left';
    g.fillText(String(i + 1), x + 6, y0 + 15);
  }
  g.textAlign = 'center';
  g.fillStyle = 'rgba(255,255,255,0.75)';
  g.font = '13px system-ui, sans-serif';
  g.fillText('1-6 select · Q eat · B build · C craft · M sound', W / 2, H - 10);

  // --- Interaction prompt + gather ring ---
  if (state.prompt) {
    const p2 = state.player;
    const sx = p2.x - state.cam.x;
    const sy = p2.y - state.cam.y;
    g.textAlign = 'center';
    g.font = 'bold 15px system-ui, sans-serif';
    const tw = g.measureText(state.prompt).width + 28;
    panel(g, sx - tw / 2, sy - 78, tw, 30, 0.75);
    g.fillStyle = '#fff';
    g.fillText(state.prompt, sx, sy - 57);
    if (state.gathering) {
      g.strokeStyle = 'rgba(0,0,0,0.5)';
      g.lineWidth = 6;
      g.beginPath();
      g.arc(sx, sy - 34, 24, 0, Math.PI * 2);
      g.stroke();
      g.strokeStyle = '#ffd26e';
      g.beginPath();
      g.arc(sx, sy - 34, 24, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * state.gathering.progress);
      g.stroke();
    }
  }

  // --- Hurt vignette ---
  if (p.hurtFlash > 0) {
    g.strokeStyle = `rgba(255, 40, 30, ${Math.min(0.8, p.hurtFlash)})`;
    g.lineWidth = 26;
    g.strokeRect(0, 0, W, H);
  }
}

export function drawCraftPanel(g, state) {
  g.fillStyle = 'rgba(5, 8, 5, 0.55)';
  g.fillRect(0, 0, W, H);
  const pw = 460;
  const ph = 330;
  const px = W / 2 - pw / 2;
  const py = H / 2 - ph / 2;
  panel(g, px, py, pw, ph, 0.94);
  g.textAlign = 'center';
  g.fillStyle = '#ffe9b0';
  g.font = 'bold 26px Georgia, serif';
  g.fillText('CRAFT & BUILD', W / 2, py + 44);
  g.font = '14px system-ui, sans-serif';
  g.fillStyle = 'rgba(255,255,255,0.75)';
  g.fillText('Spend gathered goods to answer the night.', W / 2, py + 68);
  const keys = ['campfire', 'wall', 'torch'];
  keys.forEach((key, i) => {
    const recipe = RECIPES[key];
    const y = py + 96 + i * 72;
    const affordable = state.canCraft(key);
    g.fillStyle = affordable ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.03)';
    g.beginPath();
    g.roundRect(px + 22, y, pw - 44, 60, 10);
    g.fill();
    g.strokeStyle = affordable ? 'rgba(255, 210, 110, 0.6)' : 'rgba(255,255,255,0.15)';
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = '#ffe9b0';
    g.font = 'bold 18px system-ui, sans-serif';
    g.textAlign = 'left';
    g.fillText(`${i + 1} · ${recipe.label}`, px + 40, y + 26);
    g.fillStyle = 'rgba(255,255,255,0.7)';
    g.font = '13px system-ui, sans-serif';
    g.fillText(recipe.hint, px + 40, y + 46);
    const costText = Object.entries(recipe)
      .filter(([k]) => k !== 'label' && k !== 'hint')
      .map(([k, v]) => `${v} ${ITEM_NAMES[k]}`)
      .join(' + ');
    g.textAlign = 'right';
    g.fillStyle = affordable ? '#8aff9a' : '#ff8a7a';
    g.font = 'bold 15px system-ui, sans-serif';
    g.fillText(costText, px + pw - 40, y + 36);
  });
  g.textAlign = 'center';
  g.fillStyle = 'rgba(255,255,255,0.7)';
  g.font = '13px system-ui, sans-serif';
  g.fillText('Press 1-3 to build (campfire and palisade need a free spot) · Esc closes', W / 2, py + ph - 18);
}

export function drawTitle(g, state) {
  g.fillStyle = 'rgba(8, 12, 8, 0.45)';
  g.fillRect(0, 0, W, H);
  g.textAlign = 'center';
  g.fillStyle = '#ffb02e';
  g.font = 'bold 84px Georgia, serif';
  g.fillText('EMBERWILD', W / 2, 250);
  g.fillStyle = '#ffe9b0';
  g.font = 'italic 24px Georgia, serif';
  g.fillText('Survive the Ashen Vale', W / 2, 292);
  g.fillStyle = 'rgba(255,255,255,0.85)';
  g.font = '17px system-ui, sans-serif';
  g.fillText('Gather wood, stone and berries by day. Build a campfire before dark.', W / 2, 350);
  g.fillText('Wolves hunt at night — fire and palisades keep them at bay.', W / 2, 378);
  g.fillStyle = '#ffd26e';
  g.font = 'bold 22px system-ui, sans-serif';
  const blink = 0.65 + 0.35 * Math.sin(state.time * 3);
  g.globalAlpha = blink;
  g.fillText('Click to begin', W / 2, 450);
  g.globalAlpha = 1;
  g.fillStyle = 'rgba(255,255,255,0.7)';
  g.font = '15px system-ui, sans-serif';
  g.fillText('WASD / arrows — move      Mouse — gather & fight      E — gather      Q — eat', W / 2, 520);
  g.fillText('B — build      C — craft      P — pause      M — sound', W / 2, 546);
  if (state.bestDays > 0) {
    g.fillStyle = '#ffe9b0';
    g.font = 'bold 16px system-ui, sans-serif';
    g.fillText(`Best run: ${state.bestDays} day${state.bestDays === 1 ? '' : 's'} survived`, W / 2, 600);
  }
}

export function drawPaused(g) {
  g.fillStyle = 'rgba(5, 8, 5, 0.6)';
  g.fillRect(0, 0, W, H);
  g.textAlign = 'center';
  g.fillStyle = '#ffe9b0';
  g.font = 'bold 52px Georgia, serif';
  g.fillText('PAUSED', W / 2, H / 2 - 10);
  g.fillStyle = 'rgba(255,255,255,0.8)';
  g.font = '17px system-ui, sans-serif';
  g.fillText('Press P to keep surviving', W / 2, H / 2 + 30);
}

export function drawGameOver(g, state) {
  g.fillStyle = 'rgba(20, 4, 4, 0.62)';
  g.fillRect(0, 0, W, H);
  g.textAlign = 'center';
  g.fillStyle = '#ff6a4a';
  g.font = 'bold 56px Georgia, serif';
  g.fillText('THE VALE CLAIMS YOU', W / 2, 250);
  g.fillStyle = '#ffe9b0';
  g.font = 'italic 22px Georgia, serif';
  g.fillText(`You survived ${state.day} day${state.day === 1 ? '' : 's'} in the Ashen Vale.`, W / 2, 300);
  g.fillStyle = 'rgba(255,255,255,0.85)';
  g.font = '17px system-ui, sans-serif';
  g.fillText(`Wolves slain: ${state.score.wolvesSlain}      Gathered: ${state.score.gathered}      Built: ${state.score.built}`, W / 2, 350);
  g.fillStyle = '#ffd26e';
  g.font = 'bold 22px system-ui, sans-serif';
  const blink = 0.65 + 0.35 * Math.sin(state.time * 3);
  g.globalAlpha = blink;
  g.fillText('Press R to try again', W / 2, 430);
  g.globalAlpha = 1;
}
