export enum GameMode {
  MENU = 'MENU',
  SINGLE_PLAYER = 'SINGLE_PLAYER',
  LOCAL_MULTIPLAYER = 'LOCAL_MULTIPLAYER',
  ONLINE_LOBBY = 'ONLINE_LOBBY',
}

export enum ViewMode {
  VIEW_2D = 'VIEW_2D',
  VIEW_3D = 'VIEW_3D',
}

export type Vec2 = { x: number; y: number };
export type Vec3 = { x: number; y: number; z: number };

export enum BiomeType {
  FOREST = 'FOREST',
  DESERT = 'DESERT',
  SNOW = 'SNOW',
  CITY_RUINS = 'CITY_RUINS',
  WATER_ISLAND = 'WATER_ISLAND',
  MOUNTAINS = 'MOUNTAINS',
  CAVES = 'CAVES',
  HORROR_ZONE = 'HORROR_ZONE',
  VILLAGE = 'VILLAGE',
}

export interface InventoryItem {
  id: string;
  name: string;
  type: 'weapon' | 'tool' | 'resource' | 'food' | 'material';
  quantity: number;
}

export enum ObjectType {
  TREE = 'TREE',
  ROCK = 'ROCK',
  BUSH = 'BUSH',
  FLOWER = 'FLOWER',
  RESOURCE_NODE = 'RESOURCE_NODE',
}

export interface WorldObject {
  id: string;
  type: ObjectType;
  pos: Vec2;
  health: number;
  yields: { itemId: string; amount: number }[];
}

export interface Enemy {
  id: string;
  type: 'SLIME' | 'WOLF' | 'GOBLIN' | 'HORROR';
  pos: Vec2;
  health: number;
  maxHealth: number;
  speed: number;
  damage: number;
}

export interface Collectible {
  id: string;
  itemId: string;
  pos: Vec2;
  amount: number;
}

export interface PlayerStats {
  health: number;
  maxHealth: number;
  stamina: number;
  maxStamina: number;
  hunger: number;
  maxHunger: number;
  oxygen: number;
  maxOxygen: number;
  xp: number;
  level: number;
  coins: number;
}

export interface PlayerData {
  id: string;
  name: string;
  pos: Vec2;
  pos3d: Vec3;
  inventory: InventoryItem[];
  stats: PlayerStats;
  characterId: string;
  isSprinting: boolean;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  reward: { coins: number; xp: number };
}

export interface GameState {
  mode: GameMode;
  viewMode: ViewMode;
  players: PlayerData[];
  currentLevel: number;
  unlockedLevels: number[];
  missions: Mission[];
  worldSeed: string;
  gameTime: number; // in-game seconds
  activeObjects: WorldObject[];
  activeEnemies: Enemy[];
  activeCollectibles: Collectible[];
}
