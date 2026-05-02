export const CHUNK_SIZE = 32;
export const TILE_SIZE = 32;
export const WORLD_DYNAMICS = {
  GRAVITY: 0.5,
  FRICTION: 0.9,
  WATER_DRAG: 0.7,
  WIND_STRENGTH: 0.05,
  HUNGER_RATE: 0.001,
  OXYGEN_RATE: 0.01,
};

export const LEVELS = [
  { id: 1, name: 'Training Forest', biome: 'FOREST', unlockCondition: 'None' },
  { id: 2, name: 'Desert Survival', biome: 'DESERT', unlockCondition: 'Reach Level 2' },
  { id: 3, name: 'Abandoned City', biome: 'CITY_RUINS', unlockCondition: 'Reach Level 3' },
  { id: 4, name: 'Water Island', biome: 'WATER_ISLAND', unlockCondition: 'Reach Level 4' },
  { id: 5, name: 'Mountain Wind Zone', biome: 'MOUNTAINS', unlockCondition: 'Reach Level 5' },
  { id: 6, name: 'Horror Night Zone', biome: 'HORROR_ZONE', unlockCondition: 'Reach Level 6' },
  { id: 7, name: 'Boss Arena', biome: 'CAVES', unlockCondition: 'Reach Level 7' },
];

export const BIOME_COLORS = {
  FOREST: '#2d5a27',
  DESERT: '#e3c6a4',
  SNOW: '#e0f2f1',
  CITY_RUINS: '#3a3a3a',
  WATER_ISLAND: '#0077be',
  MOUNTAINS: '#8b8b8b',
  CAVES: '#2a1a1a',
  HORROR_ZONE: '#1a0a2e',
  VILLAGE: '#8b4513',
};

export const ITEMS = {
  WOOD: { id: 'wood', name: 'Wood', type: 'resource', icon: '🪵' },
  STONE: { id: 'stone', name: 'Stone', type: 'resource', icon: '🪨' },
  FOOD: { id: 'food', name: 'Food', type: 'food', icon: '🍎' },
  COIN: { id: 'coin', name: 'Coin', type: 'resource', icon: '🪙' },
  ENERGY: { id: 'energy', name: 'Energy', type: 'resource', icon: '⚡' },
  SWORD_WOODEN: { id: 'sword_wooden', name: 'Wooden Sword', type: 'weapon', icon: '🗡️' },
  HEALTH_KIT: { id: 'health_kit', name: 'Health Kit', type: 'resource', icon: '🩹' },
  CAMPFIRE: { id: 'campfire', name: 'Campfire', type: 'resource', icon: '🔥' },
};

export const CRAFTING_RECIPES = [
  {
    id: 'campfire',
    name: 'Campfire',
    ingredients: [{ itemId: 'wood', amount: 3 }],
    resultItemId: 'campfire',
    icon: '🔥'
  },
  {
    id: 'health_kit',
    name: 'Health Kit',
    ingredients: [{ itemId: 'food', amount: 2 }],
    resultItemId: 'health_kit',
    icon: '🩹'
  },
  {
    id: 'wooden_sword',
    name: 'Wooden Sword',
    ingredients: [{ itemId: 'wood', amount: 5 }],
    resultItemId: 'sword_wooden',
    icon: '🗡️'
  }
];
