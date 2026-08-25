import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Compass,
  Crown,
  Flame,
  Gamepad2,
  Lock,
  Play,
  Rocket,
  ShieldAlert,
  Sparkles,
  Star,
  Trophy,
  Wrench,
  Zap,
} from 'lucide-react';
import { GameMode, LevelData, LevelStats } from '../types';
import { soundEngine } from '../utils/audio';

interface LevelSelectProps {
  levels: LevelData[];
  customLevel: LevelData;
  levelStats: Record<string, LevelStats>;
  isHardMode: boolean;
  onToggleHardMode: () => void;
  onSelectLevel: (index: number) => void;
  onPlayCustomLevel: () => void;
  onOpenLevelEditor: () => void;
  onBack: () => void;
}

export const LevelSelect: React.FC<LevelSelectProps> = ({
  levels,
  customLevel,
  levelStats,
  isHardMode,
  onToggleHardMode,
  onSelectLevel,
  onPlayCustomLevel,
  onOpenLevelEditor,
  onBack,
}) => {
  const [filter, setFilter] = useState<'all' | 'classic' | 'nano' | 'robot' | 'jetpack' | 'boss'>('all');

  // Find highest uncompleted level to suggest as "Next Mission"
  const nextLevelIdx = Math.max(
    0,
    levels.findIndex((lvl) => !levelStats[lvl.id]?.completed)
  );

  const filteredLevels = levels.filter((lvl) => {
    if (filter === 'all') return true;
    if (filter === 'classic') return (lvl.mode === 'classic' || !lvl.mode) && !lvl.hasBoss;
    if (filter === 'nano') return lvl.mode === 'nano' || (lvl.portals && lvl.portals.some(p => p.targetMode === 'nano'));
    if (filter === 'robot') return lvl.mode === 'robot' && !lvl.hasBoss;
    if (filter === 'jetpack') return lvl.mode === 'jetpack' && !lvl.hasBoss;
    if (filter === 'boss') return Boolean(lvl.hasBoss);
    return true;
  });

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-5 p-3 sm:p-6 animate-in fade-in duration-300">
      {/* Top Header & Hard Mode Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900/90 p-5 rounded-2xl border border-slate-800 backdrop-blur-xl shadow-xl">
        <div className="flex items-center gap-3.5">
          <button
            onClick={() => {
              soundEngine.play('click');
              onBack();
            }}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition border border-slate-700 shadow"
            title="Back to Home Menu"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-white font-display flex items-center gap-2.5 leading-none">
              <Trophy className="w-7 h-7 text-amber-400" />
              CAMPAIGN WORLDS ({levels.length})
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm mt-1">
              15 Handcrafted Worlds across 4 Combat Modes & 3 Epic Boss Battles
            </p>
          </div>
        </div>

        {/* Hard Mode Toggle Button */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          <button
            onClick={() => {
              soundEngine.play(isHardMode ? 'click' : 'powerup');
              onToggleHardMode();
            }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all duration-200 border shadow-lg ${
              isHardMode
                ? 'bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 text-white border-red-400 shadow-red-600/40 animate-pulse'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700 hover:text-white'
            }`}
          >
            <Flame className={`w-4 h-4 ${isHardMode ? 'text-amber-200 fill-amber-200' : 'text-red-400'}`} />
            <span>{isHardMode ? '🔥 HARD MODE: ON' : '⚡ HARD MODE: OFF'}</span>
          </button>
        </div>
      </div>

      {/* Filter Row & Hard Mode Rules Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-2xl border border-slate-800/80 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-950/80 p-1.5 rounded-xl border border-slate-800">
          <button
            onClick={() => {
              soundEngine.play('click');
              setFilter('all');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition font-display ${
              filter === 'all'
                ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            All ({levels.length})
          </button>
          <button
            onClick={() => {
              soundEngine.play('click');
              setFilter('classic');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 font-display ${
              filter === 'classic'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Compass className="w-3.5 h-3.5" /> Classic
          </button>
          <button
            onClick={() => {
              soundEngine.play('click');
              setFilter('nano');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 font-display ${
              filter === 'nano'
                ? 'bg-teal-600 text-white shadow-md shadow-teal-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" /> Nano
          </button>
          <button
            onClick={() => {
              soundEngine.play('click');
              setFilter('robot');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 font-display ${
              filter === 'robot'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Zap className="w-3.5 h-3.5" /> Robot
          </button>
          <button
            onClick={() => {
              soundEngine.play('click');
              setFilter('jetpack');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 font-display ${
              filter === 'jetpack'
                ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Rocket className="w-3.5 h-3.5" /> Jetpack
          </button>
          <button
            onClick={() => {
              soundEngine.play('click');
              setFilter('boss');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 font-display ${
              filter === 'boss'
                ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" /> Bosses
          </button>
        </div>

        {isHardMode && (
          <div className="flex items-center gap-2 text-xs font-bold text-red-300 bg-red-950/60 px-3.5 py-1.5 rounded-xl border border-red-800/60 shadow-inner">
            <Flame className="w-4 h-4 text-red-400 shrink-0 animate-bounce" />
            <span>Hard Rules Active: 0 Shields, No Checkpoints, 1.5x Score Multiplier!</span>
          </div>
        )}
      </div>

      {/* Level Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filteredLevels.map((lvl) => {
          const originalIdx = levels.findIndex((l) => l.name === lvl.name);
          const stats = lvl.id ? levelStats[lvl.id] : undefined;
          const isCompleted = Boolean(stats?.completed);
          const stars = stats?.stars || 0;

          return (
            <div
              key={lvl.name}
              onClick={() => {
                soundEngine.play('click');
                onSelectLevel(originalIdx);
              }}
              className="group relative flex flex-col justify-between bg-slate-900/80 hover:bg-slate-900 border-2 border-slate-800 hover:border-cyan-400/90 rounded-2xl p-5 cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-2xl hover:shadow-cyan-950/50 overflow-hidden backdrop-blur-md"
            >
              {/* Background ambient lighting */}
              <div
                className="absolute top-0 right-0 w-36 h-36 rounded-full blur-3xl opacity-15 pointer-events-none group-hover:opacity-35 transition"
                style={{ backgroundColor: lvl.badgeColor || '#06b6d4' }}
              />

              <div>
                {/* Level Tag Header */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span
                      className="px-2.5 py-1 rounded-md text-[11px] font-black text-white uppercase tracking-wider font-mono shadow-sm"
                      style={{ backgroundColor: lvl.badgeColor || '#0284c7' }}
                    >
                      {lvl.difficulty}
                    </span>
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-md font-extrabold flex items-center gap-1 border ${
                        lvl.hasBoss
                          ? 'bg-rose-950/60 text-rose-300 border-rose-800/60'
                          : lvl.mode === 'nano'
                          ? 'bg-teal-950/60 text-teal-300 border-teal-800/60'
                          : lvl.mode === 'jetpack'
                          ? 'bg-amber-950/60 text-amber-300 border-amber-800/60'
                          : lvl.mode === 'robot'
                          ? 'bg-purple-950/60 text-purple-300 border-purple-800/60'
                          : 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60'
                      }`}
                    >
                      {lvl.hasBoss ? (
                        <>
                          <Crown className="w-3.5 h-3.5 text-rose-400" />{' '}
                          {lvl.hasBoss === 'colossus'
                            ? 'Solar Colossus'
                            : lvl.hasBoss === 'void'
                            ? 'Void Emperor'
                            : 'Mecha Titan'}
                        </>
                      ) : lvl.mode === 'nano' ? (
                        <>
                          <Sparkles className="w-3.5 h-3.5 text-teal-400" /> Nano Mode
                        </>
                      ) : lvl.mode === 'jetpack' ? (
                        <>
                          <Rocket className="w-3.5 h-3.5 text-amber-400" /> Jetpack Flight
                        </>
                      ) : lvl.mode === 'robot' ? (
                        <>
                          <Zap className="w-3.5 h-3.5 text-purple-400" /> Cyber Robot
                        </>
                      ) : (
                        <>
                          <Compass className="w-3.5 h-3.5 text-emerald-400" /> Classic
                        </>
                      )}
                    </span>
                  </div>

                  {/* Star rating */}
                  <div className="flex items-center gap-1 bg-slate-950/70 px-2 py-1 rounded-lg border border-slate-800">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= stars
                            ? 'text-amber-400 fill-amber-400 drop-shadow'
                            : 'text-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Title and details */}
                <h3 className="text-lg sm:text-xl font-black text-white font-display group-hover:text-cyan-300 transition">
                  {lvl.name}
                </h3>
                <p className="text-slate-400 text-xs sm:text-sm mt-1.5 leading-relaxed line-clamp-2">
                  {lvl.hasBoss === 'colossus'
                    ? 'The Solar Colossus awaits atop the Celestial Citadel with solar flare artillery!'
                    : lvl.hasBoss === 'void'
                    ? 'The epic confrontation against the Void Emperor in deep cosmic orbit.'
                    : lvl.hasBoss === 'mecha'
                    ? 'Infiltrate the Cyber Core and dismantle the heavy-duty Mecha Titan.'
                    : lvl.mode === 'nano'
                    ? 'Shrink down into Nano Mini mode to slip through narrow hazard corridors!'
                    : lvl.mode === 'jetpack'
                    ? 'Navigate tight laser corridors and aerial spike mazes with continuous rocket flight.'
                    : lvl.portals && lvl.portals.length > 0
                    ? 'Dynamic multi-mode portal switching with mid-level transformations.'
                    : 'Classic precision platforming with moving ledges and patrol guards.'}
                </p>
              </div>

              {/* Bottom Card Footer */}
              <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-800/80 text-xs text-slate-400">
                <div className="flex items-center gap-2.5">
                  <span className="font-semibold text-slate-300">🪙 {lvl.coins.length} Coins</span>
                  {stats?.hardCompleted && (
                    <span className="px-1.5 py-0.5 rounded bg-red-950/80 text-red-400 font-extrabold border border-red-800/80 text-[10px] flex items-center gap-0.5">
                      <Flame className="w-3 h-3 text-red-400" /> HARD CLEAR
                    </span>
                  )}
                  {stats?.highScore ? (
                    <span className="text-amber-400 font-bold font-mono">
                      Best: {stats.highScore}
                    </span>
                  ) : (
                    <span className="text-slate-500 italic">Not cleared yet</span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-400 font-display group-hover:translate-x-1 transition-transform">
                  <span>Launch</span>
                  <Play className="w-3.5 h-3.5 fill-cyan-400" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* User Custom Sandbox Card */}
      <div className="bg-gradient-to-r from-cyan-950/40 via-slate-900 to-indigo-950/40 border-2 border-cyan-500/40 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 backdrop-blur-xl shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-cyan-600/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shrink-0 shadow-lg shadow-cyan-500/20">
            <Wrench className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-lg font-black text-white font-display">User Custom Level Sandbox</h4>
            <p className="text-slate-400 text-xs sm:text-sm">
              Design custom worlds, place nano/jetpack portals & springs, or playtest your creations!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={() => {
              soundEngine.play('click');
              onPlayCustomLevel();
            }}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs sm:text-sm transition shadow-lg shadow-cyan-600/30 font-display"
          >
            <Play className="w-4 h-4 fill-white" /> Play Custom
          </button>
          <button
            onClick={() => {
              soundEngine.play('click');
              onOpenLevelEditor();
            }}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs sm:text-sm transition border border-slate-700 font-display"
          >
            <Wrench className="w-4 h-4" /> Edit Level
          </button>
        </div>
      </div>
    </div>
  );
};
