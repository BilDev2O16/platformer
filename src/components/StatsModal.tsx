import React from 'react';
import {
  CheckCircle,
  Coins,
  Crown,
  Flame,
  Rocket,
  ShieldCheck,
  Star,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { LevelData, LevelStats } from '../types';

interface StatsModalProps {
  levels: LevelData[];
  levelStats: Record<string, LevelStats>;
  onClose: () => void;
  onOpenAchievements?: () => void;
}

export const StatsModal: React.FC<StatsModalProps> = ({
  levels,
  levelStats,
  onClose,
  onOpenAchievements,
}) => {
  const statsList = Object.values(levelStats) as LevelStats[];
  const completedCount = statsList.filter((s) => s.completed).length;
  const totalStars = statsList.reduce((sum, s) => sum + (s.stars || 0), 0);
  const totalScore = statsList.reduce((sum, s) => sum + (s.highScore || 0), 0);
  const totalCoinsCollected = statsList.reduce((sum, s) => sum + (s.coinsCollected || 0), 0);

  const mechaDefeated = levelStats['lvl-5']?.completed;
  const voidDefeated = levelStats['lvl-10']?.completed;
  const solarDefeated = levelStats['lvl-15']?.completed;

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col gap-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-6 h-6 text-amber-400" />
            <h3 className="text-xl font-extrabold text-white font-display">PILOT CAREER & TROPHIES</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Big Highlights Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800">
            <span className="text-slate-400 text-xs block mb-1">Cleared</span>
            <span className="text-cyan-400 font-extrabold text-xl font-display">
              {completedCount} / {levels.length}
            </span>
          </div>
          <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800">
            <span className="text-slate-400 text-xs block mb-1">Total Stars</span>
            <span className="text-amber-400 font-extrabold text-xl font-display flex items-center justify-center gap-1">
              <Star className="w-4 h-4 fill-amber-400" /> {totalStars} / {levels.length * 3}
            </span>
          </div>
          <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800">
            <span className="text-slate-400 text-xs block mb-1">Total Score</span>
            <span className="text-emerald-400 font-extrabold text-xl font-display">
              {totalScore}
            </span>
          </div>
          <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800">
            <span className="text-slate-400 text-xs block mb-1">Coins</span>
            <span className="text-amber-300 font-extrabold text-xl font-display">
              {totalCoinsCollected}
            </span>
          </div>
        </div>

        {/* Boss Defeat Badges */}
        <div>
          <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider mb-2">
            Boss Battle Badges
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div
              className={`p-3 rounded-xl border flex items-center gap-2.5 transition ${
                mechaDefeated
                  ? 'bg-purple-950/40 border-purple-500/60 text-purple-200'
                  : 'bg-slate-950/40 border-slate-800 text-slate-500 opacity-60'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                  mechaDefeated ? 'bg-purple-600/30 text-purple-300' : 'bg-slate-800 text-slate-600'
                }`}
              >
                <Zap className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="font-bold text-xs block font-display truncate">Mecha Titan</span>
                <span className="text-[10px]">
                  {mechaDefeated ? 'Lvl 5 Defeated' : 'Locked (Lvl 5)'}
                </span>
              </div>
            </div>

            <div
              className={`p-3 rounded-xl border flex items-center gap-2.5 transition ${
                voidDefeated
                  ? 'bg-rose-950/40 border-rose-500/60 text-rose-200'
                  : 'bg-slate-950/40 border-slate-800 text-slate-500 opacity-60'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                  voidDefeated ? 'bg-rose-600/30 text-rose-300' : 'bg-slate-800 text-slate-600'
                }`}
              >
                <Crown className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="font-bold text-xs block font-display truncate">Void Emperor</span>
                <span className="text-[10px]">
                  {voidDefeated ? 'Lvl 10 Defeated' : 'Locked (Lvl 10)'}
                </span>
              </div>
            </div>

            <div
              className={`p-3 rounded-xl border flex items-center gap-2.5 transition ${
                solarDefeated
                  ? 'bg-amber-950/40 border-amber-500/60 text-amber-200'
                  : 'bg-slate-950/40 border-slate-800 text-slate-500 opacity-60'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                  solarDefeated ? 'bg-amber-600/30 text-amber-300' : 'bg-slate-800 text-slate-600'
                }`}
              >
                <Flame className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="font-bold text-xs block font-display truncate">Solar Colossus</span>
                <span className="text-[10px]">
                  {solarDefeated ? 'Lvl 15 Defeated' : 'Locked (Lvl 15)'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Level Clear Table */}
        <div className="bg-slate-950/60 rounded-xl border border-slate-800 p-3 max-h-48 overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-slate-400 border-b border-slate-800">
                <th className="pb-2">Level</th>
                <th className="pb-2">Status</th>
                <th className="pb-2">Stars</th>
                <th className="pb-2 text-right">Best Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900">
              {levels.map((lvl) => {
                const s = lvl.id ? levelStats[lvl.id] : undefined;
                return (
                  <tr key={lvl.name} className="text-slate-300">
                    <td className="py-2 font-semibold text-white">{lvl.name}</td>
                    <td className="py-2">
                      {s?.completed ? (
                        <span className="text-emerald-400 font-bold flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" /> Done
                        </span>
                      ) : (
                        <span className="text-slate-600">Pending</span>
                      )}
                    </td>
                    <td className="py-2">
                      <div className="flex gap-0.5">
                        {[1, 2, 3].map((star) => (
                          <Star
                            key={star}
                            className={`w-3 h-3 ${
                              star <= (s?.stars || 0)
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-slate-700'
                            }`}
                          />
                        ))}
                      </div>
                    </td>
                    <td className="py-2 text-right font-mono text-cyan-300 font-bold">
                      {s?.highScore || 0}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex items-center gap-3">
          {onOpenAchievements && (
            <button
              onClick={() => {
                onClose();
                onOpenAchievements();
              }}
              className="flex-1 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs sm:text-sm transition flex items-center justify-center gap-2 shadow-lg shadow-amber-600/30"
            >
              <Trophy className="w-4 h-4" /> View Achievements
            </button>
          )}
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs sm:text-sm transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
