/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Award, Sparkles, Trophy, X } from 'lucide-react';
import { AchievementsModal } from './components/AchievementsModal';
import { CharacterStudio } from './components/CharacterStudio';
import { ControlsModal } from './components/ControlsModal';
import { GameCanvas } from './components/GameCanvas';
import { Header } from './components/Header';
import { LevelEditor } from './components/LevelEditor';
import { LevelSelect } from './components/LevelSelect';
import { MainMenu } from './components/MainMenu';
import { StatsModal } from './components/StatsModal';
import { evaluateAchievements, INITIAL_ACHIEVEMENTS } from './data/achievements';
import { DEFAULT_CUSTOM_LEVEL, LEVELS } from './data/levels';
import { Achievement, LevelData, LevelStats, PlayerCustom } from './types';
import { soundEngine } from './utils/audio';

const STORAGE_KEYS = {
  PLAYER_CUSTOM: 'platformer_studio_custom_v1',
  LEVEL_STATS: 'platformer_studio_stats_v1',
  CUSTOM_LEVEL: 'platformer_studio_user_level_v1',
  SOUND_MUTED: 'platformer_studio_muted_v1',
  ACHIEVEMENTS: 'platformer_studio_achievements_v1',
  STOMPS_COUNT: 'platformer_studio_stomps_v1',
  NANO_COUNT: 'platformer_studio_nano_v1',
  CUSTOM_PLAYED: 'platformer_studio_custom_played_v1',
  HARD_MODE: 'platformer_studio_hard_mode_v1',
};

const DEFAULT_PLAYER_CUSTOM: PlayerCustom = {
  mode: 'classic',
  bodyColor: '#3b82f6',
  accentColor: '#f43f5e',
  hat: 'band',
  trail: 'cyan',
};

export default function App() {
  const [currentView, setCurrentView] = useState<'menu' | 'select' | 'game' | 'customize' | 'editor'>('menu');
  const [activeLevelIdx, setActiveLevelIdx] = useState<number>(0);
  const [isCustomPlaytest, setIsCustomPlaytest] = useState(false);
  const [isHardMode, setIsHardMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.HARD_MODE) === 'true';
    } catch {
      return false;
    }
  });

  // Player custom gear
  const [playerCustom, setPlayerCustom] = useState<PlayerCustom>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PLAYER_CUSTOM);
      return saved ? JSON.parse(saved) : DEFAULT_PLAYER_CUSTOM;
    } catch {
      return DEFAULT_PLAYER_CUSTOM;
    }
  });

  // User Custom Level Sandbox
  const [customLevel, setCustomLevel] = useState<LevelData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CUSTOM_LEVEL);
      return saved ? JSON.parse(saved) : DEFAULT_CUSTOM_LEVEL;
    } catch {
      return DEFAULT_CUSTOM_LEVEL;
    }
  });

  // Campaign Level Stats Progress
  const [levelStats, setLevelStats] = useState<Record<string, LevelStats>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.LEVEL_STATS);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Achievements State
  const [achievements, setAchievements] = useState<Achievement[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ACHIEVEMENTS);
      if (saved) {
        const parsed: Achievement[] = JSON.parse(saved);
        // Merge with initial in case new achievements were added in code
        return INITIAL_ACHIEVEMENTS.map((initialAch) => {
          const match = parsed.find((p) => p.id === initialAch.id);
          return match ? { ...initialAch, ...match } : initialAch;
        });
      }
      return INITIAL_ACHIEVEMENTS;
    } catch {
      return INITIAL_ACHIEVEMENTS;
    }
  });

  // Counters for achievements
  const [totalEnemiesStomped, setTotalEnemiesStomped] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(STORAGE_KEYS.STOMPS_COUNT)) || 0;
    } catch {
      return 0;
    }
  });

  const [nanoTransforms, setNanoTransforms] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(STORAGE_KEYS.NANO_COUNT)) || 0;
    } catch {
      return 0;
    }
  });

  const [customPlayed, setCustomPlayed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.CUSTOM_PLAYED) === 'true';
    } catch {
      return false;
    }
  });

  const [recentUnlockedToast, setRecentUnlockedToast] = useState<Achievement | null>(null);

  const [isMuted, setIsMuted] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SOUND_MUTED);
      const muted = saved === 'true';
      soundEngine.setMuted(muted);
      return muted;
    } catch {
      return false;
    }
  });

  const [showControlsModal, setShowControlsModal] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [showAchievementsModal, setShowAchievementsModal] = useState(false);

  // Save changes to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PLAYER_CUSTOM, JSON.stringify(playerCustom));
    } catch {}
  }, [playerCustom]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CUSTOM_LEVEL, JSON.stringify(customLevel));
    } catch {}
  }, [customLevel]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.LEVEL_STATS, JSON.stringify(levelStats));
    } catch {}
  }, [levelStats]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ACHIEVEMENTS, JSON.stringify(achievements));
    } catch {}
  }, [achievements]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.STOMPS_COUNT, String(totalEnemiesStomped));
    } catch {}
  }, [totalEnemiesStomped]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.NANO_COUNT, String(nanoTransforms));
    } catch {}
  }, [nanoTransforms]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CUSTOM_PLAYED, String(customPlayed));
    } catch {}
  }, [customPlayed]);

  // Centralized achievement evaluation
  const runAchievementCheck = (overrides?: {
    stomps?: number;
    nano?: number;
    custom?: boolean;
    stats?: Record<string, LevelStats>;
    customGear?: PlayerCustom;
  }) => {
    const ctx = {
      levelStats: overrides?.stats || levelStats,
      playerCustom: overrides?.customGear || playerCustom,
      totalEnemiesStomped: overrides?.stomps ?? totalEnemiesStomped,
      nanoTransforms: overrides?.nano ?? nanoTransforms,
      customPlayed: overrides?.custom ?? customPlayed,
    };

    setAchievements((prev) => {
      const { updatedList, newlyUnlocked } = evaluateAchievements(prev, ctx);
      if (newlyUnlocked.length > 0) {
        soundEngine.play('powerup');
        setRecentUnlockedToast(newlyUnlocked[0]);
        setTimeout(() => {
          setRecentUnlockedToast((curr) => (curr?.id === newlyUnlocked[0].id ? null : curr));
        }, 4500);
      }
      return updatedList;
    });
  };

  // Run initial check and check on relevant changes
  useEffect(() => {
    runAchievementCheck();
  }, [levelStats, playerCustom, totalEnemiesStomped, nanoTransforms, customPlayed]);

  const toggleSound = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    soundEngine.setMuted(nextMuted);
    try {
      localStorage.setItem(STORAGE_KEYS.SOUND_MUTED, String(nextMuted));
    } catch {}
  };

  const handleStartLevel = (index: number) => {
    setActiveLevelIdx(index);
    setIsCustomPlaytest(false);
    setCurrentView('game');
  };

  const handleStartCustomPlaytest = (levelToTest?: LevelData) => {
    if (levelToTest) {
      setCustomLevel(levelToTest);
    }
    setIsCustomPlaytest(true);
    setCustomPlayed(true);
    runAchievementCheck({ custom: true });
    setCurrentView('game');
  };

  const handleNextLevel = () => {
    if (activeLevelIdx < LEVELS.length - 1) {
      setActiveLevelIdx((prev) => prev + 1);
    } else {
      setCurrentView('select');
    }
  };

  const handleLevelComplete = (stats: {
    levelId: string;
    score: number;
    coins: number;
    timeSec: number;
    stars: number;
    isHardMode?: boolean;
  }) => {
    setLevelStats((prev) => {
      const current = prev[stats.levelId] || {
        completed: false,
        stars: 0,
        highScore: 0,
        bestTimeSec: 9999,
        coinsCollected: 0,
      };

      const updated = {
        ...prev,
        [stats.levelId]: {
          completed: true,
          stars: Math.max(current.stars, stats.stars),
          highScore: Math.max(current.highScore, stats.score),
          bestTimeSec: Math.min(current.bestTimeSec, stats.timeSec),
          coinsCollected: Math.max(current.coinsCollected, stats.coins),
          hardCompleted: stats.isHardMode ? true : current.hardCompleted,
          hardStars: stats.isHardMode ? Math.max(current.hardStars || 0, stats.stars) : current.hardStars,
        },
      };

      runAchievementCheck({ stats: updated });
      return updated;
    });
  };

  const handleEnemyStomp = () => {
    setTotalEnemiesStomped((prev) => {
      const next = prev + 1;
      runAchievementCheck({ stomps: next });
      return next;
    });
  };

  const handleNanoTransform = () => {
    setNanoTransforms((prev) => {
      const next = prev + 1;
      runAchievementCheck({ nano: next });
      return next;
    });
  };

  const toggleHardMode = () => {
    setIsHardMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEYS.HARD_MODE, String(next));
      } catch {}
      return next;
    });
  };

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-cyan-500 selection:text-black relative overflow-x-hidden">
      {/* Universal Top Header */}
      <Header
        currentView={currentView}
        onNavigate={(view) => setCurrentView(view)}
        onOpenControls={() => setShowControlsModal(true)}
        onOpenStats={() => setShowStatsModal(true)}
        onOpenAchievements={() => setShowAchievementsModal(true)}
        unlockedAchievementsCount={unlockedCount}
        isMuted={isMuted}
        onToggleSound={toggleSound}
      />

      {/* View Switcher */}
      <main className="flex-1 flex flex-col justify-center items-center py-4 px-2 sm:px-4">
        {currentView === 'menu' && (
          <MainMenu
            playerCustom={playerCustom}
            levelStats={levelStats}
            unlockedAchievementsCount={unlockedCount}
            totalAchievementsCount={achievements.length}
            onPlayCampaign={() => setCurrentView('select')}
            onOpenCustomize={() => setCurrentView('customize')}
            onOpenEditor={() => setCurrentView('editor')}
            onOpenControls={() => setShowControlsModal(true)}
            onOpenStats={() => setShowStatsModal(true)}
            onOpenAchievements={() => setShowAchievementsModal(true)}
          />
        )}

        {currentView === 'select' && (
          <LevelSelect
            levels={LEVELS}
            customLevel={customLevel}
            levelStats={levelStats}
            isHardMode={isHardMode}
            onToggleHardMode={toggleHardMode}
            onSelectLevel={handleStartLevel}
            onPlayCustomLevel={() => handleStartCustomPlaytest()}
            onOpenLevelEditor={() => setCurrentView('editor')}
            onBack={() => setCurrentView('menu')}
          />
        )}

        {currentView === 'customize' && (
          <CharacterStudio
            playerCustom={playerCustom}
            onSave={(updated) => {
              setPlayerCustom(updated);
              runAchievementCheck({ customGear: updated });
              setCurrentView('menu');
            }}
            onBack={() => setCurrentView('menu')}
          />
        )}

        {currentView === 'editor' && (
          <LevelEditor
            customLevel={customLevel}
            onSaveLevel={(updated) => setCustomLevel(updated)}
            onPlaytest={(lvl) => handleStartCustomPlaytest(lvl)}
            onExit={() => setCurrentView('menu')}
          />
        )}

        {currentView === 'game' && (
          <GameCanvas
            level={isCustomPlaytest ? customLevel : LEVELS[activeLevelIdx]}
            playerCustom={playerCustom}
            isCustomPlaytest={isCustomPlaytest}
            isHardMode={isHardMode}
            onNextLevel={handleNextLevel}
            onExit={() => {
              if (isCustomPlaytest) {
                setCurrentView('editor');
              } else {
                setCurrentView('select');
              }
            }}
            onLevelComplete={handleLevelComplete}
            onEnemyStomp={handleEnemyStomp}
            onNanoTransform={handleNanoTransform}
            onCustomPlayed={() => {
              setCustomPlayed(true);
              runAchievementCheck({ custom: true });
            }}
          />
        )}
      </main>

      {/* Guide & Controls Modal */}
      {showControlsModal && (
        <ControlsModal onClose={() => setShowControlsModal(false)} />
      )}

      {/* Stats & Career Modal */}
      {showStatsModal && (
        <StatsModal
          levels={LEVELS}
          levelStats={levelStats}
          onClose={() => setShowStatsModal(false)}
          onOpenAchievements={() => {
            setShowStatsModal(false);
            setShowAchievementsModal(true);
          }}
        />
      )}

      {/* Hall of Achievements Modal */}
      {showAchievementsModal && (
        <AchievementsModal
          achievements={achievements}
          onClose={() => setShowAchievementsModal(false)}
        />
      )}

      {/* Achievement Unlocked Toast Banner */}
      {recentUnlockedToast && (
        <div className="fixed bottom-5 right-5 z-50 animate-in slide-in-from-bottom-5 duration-300">
          <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-amber-950 border-2 border-amber-400 rounded-2xl p-4 shadow-2xl shadow-amber-500/20 flex items-center gap-3.5 max-w-sm">
            <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-400 flex items-center justify-center text-amber-400 shrink-0 shadow-lg shadow-amber-500/30">
              <Trophy className="w-6 h-6 animate-bounce" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-400 uppercase tracking-wider font-mono">
                <Sparkles className="w-3.5 h-3.5" /> Achievement Unlocked!
              </div>
              <h4 className="text-sm font-black text-white font-display truncate">
                {recentUnlockedToast.title}
              </h4>
              <p className="text-slate-300 text-xs truncate">
                {recentUnlockedToast.description}
              </p>
            </div>
            <button
              onClick={() => setRecentUnlockedToast(null)}
              className="p-1 rounded-lg text-slate-400 hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
