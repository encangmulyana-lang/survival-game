// Emberwild crafting — the inventory, the recipes, and build placement.
// Gathering fills the bag; the bag buys the things that answer the night:
// a campfire for light and cooking, a palisade to block wolves, a torch to
// carry light with you. One resource is spent to save another — that is the
// trade the whole game is about.

import { RECIPES, FOOD } from './config.js';

export const ITEMS = ['wood', 'stone', 'berry', 'meat', 'cooked', 'torch'];

export const ITEM_NAMES = {
  wood: 'Wood',
  stone: 'Stone',
  berry: 'Berry',
  meat: 'Raw Meat',
  cooked: 'Cooked Meat',
  torch: 'Torch',
};

export const ITEM_COLORS = {
  wood: '#8a5a2a',
  stone: '#9a9a94',
  berry: '#c23b5e',
  meat: '#d97b6c',
  cooked: '#b85c2e',
  torch: '#ffb02e',
};

export function createInventory() {
  return { wood: 0, stone: 0, berry: 0, meat: 0, cooked: 0, torch: 0 };
}

export function addItem(inv, item, n) {
  inv[item] = (inv[item] ?? 0) + n;
}

export function hasItems(inv, cost) {
  for (const k of Object.keys(cost)) {
    if ((inv[k] ?? 0) < cost[k]) return false;
  }
  return true;
}

export function takeItems(inv, cost) {
  if (!hasItems(inv, cost)) return false;
  for (const k of Object.keys(cost)) inv[k] -= cost[k];
  return true;
}

export function inventoryTotal(inv) {
  return Object.values(inv).reduce((a, b) => a + b, 0);
}

// Eat the best food available: cooked meat first, then berries, then raw meat.
export function eatBest(inv) {
  if (inv.cooked > 0) {
    inv.cooked -= 1;
    return { item: 'cooked', ...FOOD.cooked };
  }
  if (inv.berry > 0) {
    inv.berry -= 1;
    return { item: 'berry', ...FOOD.berry };
  }
  if (inv.meat > 0) {
    inv.meat -= 1;
    return { item: 'meat', ...FOOD.meat };
  }
  return null;
}

export function canCraft(inv, recipeKey) {
  const recipe = RECIPES[recipeKey];
  if (!recipe) return false;
  const cost = {};
  for (const k of Object.keys(recipe)) {
    if (k === 'label' || k === 'hint') continue;
    cost[k] = recipe[k];
  }
  return hasItems(inv, cost);
}

export function craftCost(recipeKey) {
  const recipe = RECIPES[recipeKey];
  const cost = {};
  for (const k of Object.keys(recipe)) {
    if (k === 'label' || k === 'hint') continue;
    cost[k] = recipe[k];
  }
  return cost;
}

// Build mode: the player picks a structure, a ghost follows the mouse, and
// a click places it if the spot is free and the bag can pay for it.
export function createBuildState() {
  return { active: false, kind: null, ghostX: 0, ghostY: 0, valid: false };
}

export function placementValid(world, structures, x, y, kind) {
  const r = kind === 'campfire' ? 46 : 30;
  if (x < 60 || y < 60 || x > 2540 || y > 1840) return false;
  const dx = x - world.pond.x;
  const dy = y - world.pond.y;
  if (Math.hypot(dx, dy) < world.pond.r + r) return false;
  for (const s of structures) {
    if (Math.hypot(s.x - x, s.y - y) < s.r + r + 24) return false;
  }
  for (const n of world.nodes) {
    if (Math.hypot(n.x - x, n.y - y) < n.r + r) return false;
  }
  return true;
}
