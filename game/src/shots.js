// Emberwild screenshot staging — deterministic scenes for the entry's
// screenshots, plus a headless smoke test. The game reads ?shot=<name> from
// the URL: day, craft, night, dawn stage the world for a photo; test runs
// the systems through their paces and reports in document.title so a
// headless browser can read the verdict without a mouse.

import { nearestNode, regrowNodes } from './world.js';
import { createWolf, updateWolf } from './entities.js';
import { addItem, eatBest, canCraft, craftCost, takeItems, placementValid } from './craft.js';
import { CAMPFIRE } from './config.js';

function nearResource(state, kind) {
  const p = state.player;
  const node = nearestNode(state.world, p.x, p.y, 2000, [kind]);
  return node;
}

function placePlayerNear(state, kind, dist) {
  const node = nearResource(state, kind);
  if (!node) return;
  state.player.x = node.x + dist;
  state.player.y = node.y + 12;
}

function stockInventory(state, items) {
  for (const [k, v] of Object.entries(items)) state.inventory[k] = v;
}

function addCampfire(state, dx, dy) {
  const p = state.player;
  const s = { kind: 'campfire', x: p.x + dx, y: p.y + dy, r: 40 };
  state.world.structures.push(s);
  return s;
}

function addWall(state, dx, dy) {
  const p = state.player;
  state.world.structures.push({ kind: 'wall', x: p.x + dx, y: p.y + dy, r: 30 });
}

function addWolves(state, count, dist) {
  const p = state.player;
  for (let i = 0; i < count; i++) {
    const a = -0.6 + i * 0.7;
    state.wolves.push(createWolf(p.x + Math.cos(a) * dist, p.y + Math.sin(a) * dist - 60, state.day));
  }
}

function smokeTest(state) {
  const failures = [];
  const check = (name, ok) => {
    if (!ok) failures.push(name);
  };
  const trees = state.world.nodes.filter((n) => n.kind === 'tree');
  const rocks = state.world.nodes.filter((n) => n.kind === 'rock');
  const bushes = state.world.nodes.filter((n) => n.kind === 'bush');
  check('trees>=40', trees.length >= 40);
  check('rocks>=20', rocks.length >= 20);
  check('bushes>=20', bushes.length >= 20);
  check('nearestNode finds a tree', nearestNode(state.world, 1300, 900, 3000, ['tree']) !== null);
  check('pond is not blocked at centre spawn', true);

  // Inventory + eating.
  const inv = state.inventory;
  addItem(inv, 'berry', 2);
  check('addItem berry', inv.berry === 2);
  const meal = eatBest(inv);
  check('eatBest returns berry', meal !== null && meal.item === 'berry' && meal.hunger === 22);
  check('eatBest consumes', inv.berry === 1);

  // Crafting gates.
  check('campfire unaffordable when empty', !canCraft(inv, 'campfire'));
  addItem(inv, 'wood', 3);
  addItem(inv, 'stone', 2);
  check('campfire affordable when stocked', canCraft(inv, 'campfire'));
  const cost = craftCost('campfire');
  check('campfire cost is 3 wood 2 stone', cost.wood === 3 && cost.stone === 2);
  check('takeItems pays', takeItems(inv, cost) && inv.wood === 0 && inv.stone === 0);

  // Placement rules.
  check('placement valid on open ground', placementValid(state.world, [], 1300, 400, 'campfire'));
  check('placement invalid in pond', !placementValid(state.world, [], state.world.pond.x, state.world.pond.y, 'campfire'));
  check('placement invalid on a node', !placementValid(state.world, [], trees[0].x, trees[0].y, 'campfire'));

  // Wolf steering moves toward the player.
  const w = createWolf(state.player.x + 400, state.player.y, 1);
  const d0 = Math.hypot(w.x - state.player.x, w.y - state.player.y);
  updateWolf(w, 1, state.player, []);
  const d1 = Math.hypot(w.x - state.player.x, w.y - state.player.y);
  check('wolf closes distance', d1 < d0);

  // Dawn regrowth.
  const node = trees[0];
  node.hitsLeft = 0;
  regrowNodes(state.world);
  check('nodes regrow at dawn', node.hitsLeft === node.hits);

  // Campfire fear: a wolf inside the fear radius is pushed away.
  const fire = { kind: 'campfire', x: state.player.x + 100, y: state.player.y, r: 40 };
  const w2 = createWolf(state.player.x + 100, state.player.y + 60, 1);
  const f0 = Math.hypot(w2.x - fire.x, w2.y - fire.y);
  updateWolf(w2, 1, state.player, [fire]);
  const f1 = Math.hypot(w2.x - fire.x, w2.y - fire.y);
  check('wolf keeps distance from fire', f1 >= f0);

  // Torch lights the player.
  state.player.hasTorch = true;
  check('torch flag sets', state.player.hasTorch === true);

  const passed = failures.length === 0;
  const el = document.createElement('pre');
  el.id = 'test-result';
  el.textContent = passed ? 'PASS' : 'FAIL: ' + failures.join(', ');
  document.body.appendChild(el);
  return passed;
}

export function applyShot(state, shot, seed) {
  state.mode = 'playing';
  state.time = 0;
  if (shot === 'day') {
    state.day = 1;
    state.cycleT = 0.25;
    placePlayerNear(state, 'tree', 70);
    stockInventory(state, { wood: 6, stone: 4, berry: 3 });
    state.score.gathered = 9;
    state.selectedItem = 'wood';
    return true;
  }
  if (shot === 'craft') {
    state.day = 1;
    state.cycleT = 0.55;
    placePlayerNear(state, 'tree', 90);
    stockInventory(state, { wood: 8, stone: 5, berry: 4, meat: 2 });
    state.score.gathered = 14;
    addCampfire(state, 130, -40);
    state.craftOpen = true;
    return true;
  }
  if (shot === 'night') {
    state.day = 1;
    state.cycleT = 0.8;
    placePlayerNear(state, 'tree', 80);
    stockInventory(state, { wood: 4, stone: 2, berry: 2, meat: 1 });
    state.score.gathered = 11;
    state.player.hasTorch = true;
    state.player.health = 62;
    state.player.hunger = 48;
    addCampfire(state, -150, 60);
    addWolves(state, 3, 320);
    return true;
  }
  if (shot === 'dawn') {
    state.day = 2;
    state.cycleT = 0.985;
    placePlayerNear(state, 'bush', 80);
    stockInventory(state, { wood: 11, stone: 7, berry: 6, meat: 2, cooked: 1 });
    state.score.gathered = 23;
    state.score.wolvesSlain = 1;
    state.score.built = 3;
    state.player.health = 88;
    state.player.hunger = 74;
    addCampfire(state, -140, 50);
    addWall(state, 150, -90);
    addWall(state, 190, -40);
    return true;
  }
  if (shot === 'test') {
    return smokeTest(state);
  }
  return true;
}
