import { Achievement, LevelStats, PlayerCustom } from '../types';

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  // Campaign Progression
  {
    id: 'first_leap',
    title: 'First Leap',
    description: 'Complete Level 1: Meadow Breeze.',
    icon: 'Compass',
    category: 'campaign',
    unlocked: false,
  },
  {
    id: 'cyber_ascent',
    title: 'Cyber Ascent',
    description: 'Conquer Level 3: Neon Caverns with Robot mode.',
    icon: 'Zap',
    category: 'campaign',
    unlocked: false,
  },
  {
    id: 'sky_glider',
    title: 'Skyward Aviator',
    description: 'Complete Level 6: Skyward Citadel with continuous Jetpack flight.',
    icon: 'Rocket',
    category: 'campaign',
    unlocked: false,
  },
  {
    id: 'nano_pioneer',
    title: 'Quantum Explorer',
    description: 'Complete Level 11: Crystal Caverns in Nano Runner mode.',
    icon: 'Sparkles',
    category: 'campaign',
    unlocked: false,
  },
  {
    id: 'campaign_champion',
    title: 'Grand Champion',
    description: 'Clear all 15 campaign levels.',
    icon: 'Trophy',
    category: 'campaign',
    unlocked: false,
  },

  // Boss Battle Trophies
  {
    id: 'boss_mecha',
    title: 'Titan Dismantler',
    description: 'Defeat the Level 5 Boss: Mecha Titan.',
    icon: 'ShieldAlert',
    category: 'boss',
    unlocked: false,
  },
  {
    id: 'boss_void',
    title: 'Void Conqueror',
    description: 'Defeat the Level 10 Boss: Void Emperor.',
    icon: 'Crown',
    category: 'boss',
    unlocked: false,
  },
  {
    id: 'boss_solar',
    title: 'Solar Colossus Slayer',
    description: 'Defeat the Level 15 Grand Finale Boss: Solar Colossus.',
    icon: 'Flame',
    category: 'boss',
    unlocked: false,
  },

  // Mastery & Skill
  {
    id: 'hard_mode_initiate',
    title: 'Hardcore Pilot',
    description: 'Conquer any level in Hard Mode (No Checkpoints, 0 Shields).',
    icon: 'Flame',
    category: 'mastery',
    unlocked: false,
  },
  {
    id: 'hard_mode_boss',
    title: 'Unstoppable Titan',
    description: 'Defeat a Boss in Hard Mode without taking fatal damage.',
    icon: 'ShieldAlert',
    category: 'boss',
    unlocked: false,
  },
  {
    id: 'hard_mode_master',
    title: 'Iron Legend',
    description: 'Clear 5 or more Campaign levels in Hard Mode.',
    icon: 'Crown',
    category: 'mastery',
    unlocked: false,
    progress: { current: 0, max: 5 },
  },
  {
    id: 'aura_awakening',
    title: 'Aura of Power',
    description: 'Equip an Energy Aura and Custom Expression in Character Studio.',
    icon: 'Sparkles',
    category: 'creative',
    unlocked: false,
  },
  {
    id: 'star_collector',
    title: 'Star Collector',
    description: 'Earn 15 or more total stars across campaign worlds.',
    icon: 'Star',
    category: 'mastery',
    unlocked: false,
    progress: { current: 0, max: 15 },
  },
  {
    id: 'star_master',
    title: 'Starlight Sovereign',
    description: 'Earn 35 or more total stars across campaign worlds.',
    icon: 'Star',
    category: 'mastery',
    unlocked: false,
    progress: { current: 0, max: 35 },
  },
  {
    id: 'coin_hoarder',
    title: 'Cosmic Hoarder',
    description: 'Collect 250 total coins throughout your campaign journey.',
    icon: 'Coins',
    category: 'mastery',
    unlocked: false,
    progress: { current: 0, max: 250 },
  },
  {
    id: 'speed_runner',
    title: 'Velocity Demon',
    description: 'Complete any level in under 25 seconds.',
    icon: 'Gauge',
    category: 'mastery',
    unlocked: false,
  },
  {
    id: 'stomp_pro',
    title: 'Goomba Stomper',
    description: 'Defeat 20 enemy patrols by stomping them from above.',
    icon: 'Footprints',
    category: 'mastery',
    unlocked: false,
    progress: { current: 0, max: 20 },
  },

  // Creative & Customization
  {
    id: 'fashion_icon',
    title: 'Fashion Vanguard',
    description: 'Equip custom Headgear and a Particle Trail in Character Studio.',
    icon: 'Palette',
    category: 'creative',
    unlocked: false,
  },
  {
    id: 'level_architect',
    title: 'Level Architect',
    description: 'Save and playtest a custom map in the Level Creator.',
    icon: 'Wrench',
    category: 'creative',
    unlocked: false,
  },
  {
    id: 'nano_master',
    title: 'Nano Specialist',
    description: 'Transform using a Nano Portal 5 times.',
    icon: 'Minimize2',
    category: 'creative',
    unlocked: false,
    progress: { current: 0, max: 5 },
  },
];

export interface AchievementEvaluationContext {
  levelStats: Record<string, LevelStats>;
  playerCustom: PlayerCustom;
  totalEnemiesStomped?: number;
  nanoTransforms?: number;
  customPlayed?: boolean;
}

export function evaluateAchievements(
  currentList: Achievement[],
  ctx: AchievementEvaluationContext
): { updatedList: Achievement[]; newlyUnlocked: Achievement[] } {
  const newlyUnlocked: Achievement[] = [];
  const statsList = Object.entries(ctx.levelStats);

  const completedLevelIds = statsList.filter(([, s]) => s.completed).map(([id]) => id);
  const totalStars = statsList.reduce((sum, [, s]) => sum + (s.stars || 0), 0);
  const totalCoins = statsList.reduce((sum, [, s]) => sum + (s.coinsCollected || 0), 0);
  const bestTimeAnyLevel = statsList.reduce(
    (min, [, s]) => (s.completed && s.bestTimeSec < min ? s.bestTimeSec : min),
    9999
  );

  const updatedList = currentList.map((ach) => {
    if (ach.unlocked) return ach;

    let shouldUnlock = false;
    let newProgress = ach.progress ? { ...ach.progress } : undefined;

    switch (ach.id) {
      case 'first_leap':
        shouldUnlock = Boolean(ctx.levelStats['lvl-1']?.completed);
        break;

      case 'cyber_ascent':
        shouldUnlock = Boolean(ctx.levelStats['lvl-3']?.completed);
        break;

      case 'sky_glider':
        shouldUnlock = Boolean(ctx.levelStats['lvl-6']?.completed);
        break;

      case 'nano_pioneer':
        shouldUnlock = Boolean(ctx.levelStats['lvl-11']?.completed);
        break;

      case 'campaign_champion':
        shouldUnlock = completedLevelIds.length >= 15;
        break;

      case 'boss_mecha':
        shouldUnlock = Boolean(ctx.levelStats['lvl-5']?.completed);
        break;

      case 'boss_void':
        shouldUnlock = Boolean(ctx.levelStats['lvl-10']?.completed);
        break;

      case 'boss_solar':
        shouldUnlock = Boolean(ctx.levelStats['lvl-15']?.completed);
        break;

      case 'hard_mode_initiate': {
        const anyHardCompleted = statsList.some(([, s]) => s.hardCompleted);
        shouldUnlock = anyHardCompleted;
        break;
      }

      case 'hard_mode_boss': {
        const bossHardCompleted =
          Boolean(ctx.levelStats['lvl-5']?.hardCompleted) ||
          Boolean(ctx.levelStats['lvl-10']?.hardCompleted) ||
          Boolean(ctx.levelStats['lvl-15']?.hardCompleted);
        shouldUnlock = bossHardCompleted;
        break;
      }

      case 'hard_mode_master': {
        const totalHardCompleted = statsList.filter(([, s]) => s.hardCompleted).length;
        if (newProgress) newProgress.current = Math.min(totalHardCompleted, newProgress.max);
        shouldUnlock = totalHardCompleted >= 5;
        break;
      }

      case 'aura_awakening': {
        shouldUnlock =
          Boolean(ctx.playerCustom.aura && ctx.playerCustom.aura !== 'none') &&
          Boolean(ctx.playerCustom.expression && ctx.playerCustom.expression !== 'normal');
        break;
      }

      case 'star_collector':
        if (newProgress) newProgress.current = Math.min(totalStars, newProgress.max);
        shouldUnlock = totalStars >= 15;
        break;

      case 'star_master':
        if (newProgress) newProgress.current = Math.min(totalStars, newProgress.max);
        shouldUnlock = totalStars >= 35;
        break;

      case 'coin_hoarder':
        if (newProgress) newProgress.current = Math.min(totalCoins, newProgress.max);
        shouldUnlock = totalCoins >= 250;
        break;

      case 'speed_runner':
        shouldUnlock = bestTimeAnyLevel <= 25;
        break;

      case 'stomp_pro':
        const stomps = ctx.totalEnemiesStomped || 0;
        if (newProgress) newProgress.current = Math.min(stomps, newProgress.max);
        shouldUnlock = stomps >= 20;
        break;

      case 'fashion_icon':
        shouldUnlock = ctx.playerCustom.hat !== 'none' && ctx.playerCustom.trail !== 'none';
        break;

      case 'level_architect':
        shouldUnlock = Boolean(ctx.customPlayed);
        break;

      case 'nano_master':
        const nTrans = ctx.nanoTransforms || 0;
        if (newProgress) newProgress.current = Math.min(nTrans, newProgress.max);
        shouldUnlock = nTrans >= 5;
        break;
    }

    if (shouldUnlock) {
      const unlockedAch = {
        ...ach,
        unlocked: true,
        unlockedAt: Date.now(),
        progress: newProgress
          ? { ...newProgress, current: newProgress.max }
          : undefined,
      };
      newlyUnlocked.push(unlockedAch);
      return unlockedAch;
    }

    return { ...ach, progress: newProgress };
  });

  return { updatedList, newlyUnlocked };
}
