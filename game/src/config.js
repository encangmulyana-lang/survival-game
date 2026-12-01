// Emberwild tuning — every number that shapes the survival loop lives here,
// so the day/night rhythm, gathering pace and wolf pressure can be tuned
// without touching the systems that read them.

export const WORLD_W = 2600;
export const WORLD_H = 1900;
export const TILE = 64;

// One full day lasts this long in seconds; the fraction below is daylight.
export const DAY_LENGTH_S = 200;
export const DAY_FRACTION = 0.58;
export const DUSK_FRACTION = 0.12;
export const NIGHT_FRACTION = 0.3;

export const PLAYER = {
  radius: 18,
  speed: 205,
  maxHealth: 100,
  maxHunger: 100,
  hungerDrainPerSec: 0.32,
  starveDamagePerSec: 2.5,
  regenPerSec: 1.1,
  regenHungerNeeded: 70,
  axeRange: 78,
  axeArc: 1.9,
  axeDamage: 1,
  axeCooldownS: 0.38,
};

export const WOLF = {
  radius: 16,
  speed: 168,
  hp: 3,
  damage: 12,
  attackRange: 46,
  attackCooldownS: 1.1,
  fearOfFire: 150,
  meatDrop: 1,
};

export const GATHER = {
  tree: { timeS: 1.2, yield: 3, item: 'wood', hits: 3 },
  rock: { timeS: 1.6, yield: 3, item: 'stone', hits: 3 },
  bush: { timeS: 0.8, yield: 2, item: 'berry', hits: 2 },
};

export const FOOD = {
  berry: { hunger: 22, health: 0 },
  meat: { hunger: 18, health: 0 },
  cooked: { hunger: 55, health: 12 },
};

export const RECIPES = {
  campfire: { wood: 3, stone: 2, label: 'Campfire', hint: 'Light, warmth, cooks meat' },
  wall: { wood: 4, label: 'Palisade', hint: 'Blocks wolves' },
  torch: { wood: 1, label: 'Torch', hint: 'Carried light at night' },
};

export const CAMPFIRE = {
  lightRadius: 300,
  warmRadius: 220,
  cookRadius: 150,
};

export const COLORS = {
  grassA: '#4d7a3a',
  grassB: '#5d8a42',
  grassC: '#3f6b31',
  dirt: '#7a5c38',
  dirtDark: '#6b4e2e',
  pond: '#2e6f8e',
  pondDeep: '#1f5570',
  trunk: '#5d4126',
  pine: '#2c5a2e',
  pineLight: '#3a7038',
  oak: '#4a7a2e',
  oakLight: '#6a9a3e',
  rock: '#8a8a86',
  rockDark: '#6e6e6a',
  berry: '#c23b5e',
  player: '#e8b34a',
  playerDark: '#a87c2a',
  wolf: '#5a5f6e',
  wolfDark: '#3a3e4a',
  fire: '#ff9a2a',
  fireCore: '#ffd23e',
  night: '#0a1226',
  dawn: '#e8804a',
};
