export type GameMode = 'classic' | 'robot' | 'jetpack' | 'nano' | 'gravity';

export type HatType =
  | 'band'
  | 'ninja'
  | 'crown'
  | 'flame_crown'
  | 'cap'
  | 'horns'
  | 'antenna'
  | 'goggles'
  | 'halo'
  | 'viking'
  | 'samurai'
  | 'cybervisor'
  | 'spacehelmet'
  | 'tophat'
  | 'wizard'
  | 'cat'
  | 'none';

export type TrailType =
  | 'sparkle'
  | 'fire'
  | 'cyan'
  | 'rainbow'
  | 'matrix'
  | 'stardust'
  | 'shadow'
  | 'bubble'
  | 'laser'
  | 'none';

export type ExpressionType = 'normal' | 'fierce' | 'cyber' | 'happy' | 'laser' | 'cool';

export type AuraType = 'none' | 'plasma' | 'solar' | 'cosmic' | 'glitch' | 'gold';

export interface PlayerCustom {
  mode: GameMode;
  bodyColor: string;
  accentColor: string;
  hat: HatType;
  trail: TrailType;
  expression?: ExpressionType;
  aura?: AuraType;
}

export interface Platform {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface MovingPlatform extends Platform {
  vx: number;
  minX: number;
  maxX: number;
}

export interface Spring {
  x: number;
  y: number;
  w: number;
  h: number;
  force: number;
}

export interface Spike {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Coin {
  x: number;
  y: number;
  r?: number;
  collected?: boolean;
}

export interface Enemy {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  minX: number;
  maxX: number;
  alive?: boolean;
}

export interface Portal {
  x: number;
  y: number;
  targetMode: GameMode;
}

export interface Goal {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ThemeColors {
  skyTop: string;
  skyBottom: string;
  hillColor: string;
  platColor: string;
  platTop: string;
  platBorder: string;
  cloudColor: string;
  glowColor?: string;
  gridColor?: string;
}

export interface Boss {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  name: string;
  type: 'mecha' | 'void' | 'colossus' | 'omega';
  active: boolean;
  state: 'HOVER' | 'VULNERABLE';
  timer: number;
  attackTimer: number;
  projectiles: Array<{ x: number; y: number; vx: number; vy: number; r: number; color?: string }>;
}

export interface LevelData {
  id?: string;
  name: string;
  difficulty: 'EASY' | 'NORMAL' | 'HARD' | 'HARDER' | 'INSANE' | 'EXPERT' | 'MASTER' | 'EXTREME' | 'NIGHTMARE' | 'DEMON' | 'GRAND BOSS' | 'CELESTIAL BOSS' | 'OMEGA APEX' | 'CUSTOM';
  badgeColor: string;
  mode: GameMode;
  hasBoss?: 'mecha' | 'void' | 'colossus' | 'omega';
  theme: ThemeColors;
  worldWidth: number;
  platforms: Platform[];
  movingPlatforms?: MovingPlatform[];
  portals?: Portal[];
  springs?: Spring[];
  spikes?: Spike[];
  enemies?: Enemy[];
  coins: { x: number; y: number }[];
  goal: Goal;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  decay: number;
}

export interface LevelStats {
  completed: boolean;
  stars: number; // 0-3
  highScore: number;
  bestTimeSec: number;
  coinsCollected: number;
  hardCompleted?: boolean;
  hardStars?: number;
  hardHighScore?: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'campaign' | 'boss' | 'mastery' | 'creative';
  unlocked: boolean;
  unlockedAt?: number;
  progress?: {
    current: number;
    max: number;
  };
}

export type EditorTool =
  | 'plat'
  | 'movePlat'
  | 'spring'
  | 'spike'
  | 'coin'
  | 'enemy'
  | 'portal-classic'
  | 'portal-robot'
  | 'portal-jetpack'
  | 'portal-nano'
  | 'portal-gravity'
  | 'goal'
  | 'erase';
