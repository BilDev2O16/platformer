import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Coins,
  Compass,
  Crown,
  Flame,
  Footprints,
  Gauge,
  Lock,
  Minimize2,
  Palette,
  Rocket,
  ShieldAlert,
  Sparkles,
  Star,
  Trophy,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { Achievement } from '../types';
import { soundEngine } from '../utils/audio';

interface AchievementsModalProps {
  achievements: Achievement[];
  onClose: () => void;
}

export const AchievementsModal: React.FC<AchievementsModalProps> = ({
  achievements,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'campaign' | 'boss' | 'mastery' | 'creative'>('all');

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const totalCount = achievements.length;
  const percentComplete = Math.round((unlockedCount / totalCount) * 100);

  const filteredAchievements = achievements.filter((a) => {
    if (activeTab === 'all') return true;
    return a.category === activeTab;
  });

  const renderIcon = (iconName: string, unlocked: boolean) => {
    const iconClass = `w-6 h-6 ${unlocked ? 'text-amber-400' : 'text-slate-600'}`;
    switch (iconName) {
      case 'Compass':
        return <Compass className={iconClass} />;
      case 'Zap':
        return <Zap className={iconClass} />;
      case 'Rocket':
        return <Rocket className={iconClass} />;
      case 'Sparkles':
        return <Sparkles className={iconClass} />;
      case 'Trophy':
        return <Trophy className={iconClass} />;
      case 'ShieldAlert':
        return <ShieldAlert className={iconClass} />;
      case 'Crown':
        return <Crown className={iconClass} />;
      case 'Flame':
        return <Flame className={iconClass} />;
      case 'Star':
        return <Star className={iconClass} />;
      case 'Coins':
        return <Coins className={iconClass} />;
      case 'Gauge':
        return <Gauge className={iconClass} />;
      case 'Footprints':
        return <Footprints className={iconClass} />;
      case 'Palette':
        return <Palette className={iconClass} />;
      case 'Wrench':
        return <Wrench className={iconClass} />;
      case 'Minimize2':
        return <Minimize2 className={iconClass} />;
      default:
        return <Award className={iconClass} />;
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col gap-5 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/20 border border-amber-500/30 text-amber-400">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-black text-white font-display">HALL OF ACHIEVEMENTS</h3>
              <p className="text-slate-400 text-xs">Unlock prestigious trophies and badges</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Global Progress Bar */}
        <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 flex flex-col gap-2">
          <div className="flex justify-between items-center text-xs font-bold">
            <span className="text-slate-300 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-400" /> Overall Trophies Unlocked
            </span>
            <span className="text-amber-400 font-mono">
              {unlockedCount} / {totalCount} ({percentComplete}%)
            </span>
          </div>
          <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden border border-slate-700">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-500 shadow-md shadow-amber-500/30"
              style={{ width: `${percentComplete}%` }}
            />
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-1.5 bg-slate-950/80 p-1.5 rounded-xl border border-slate-800 text-xs">
          {[
            { id: 'all', label: `All (${totalCount})` },
            { id: 'campaign', label: 'Campaign' },
            { id: 'boss', label: 'Bosses' },
            { id: 'mastery', label: 'Mastery' },
            { id: 'creative', label: 'Creative' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                soundEngine.play('click');
                setActiveTab(tab.id as typeof activeTab);
              }}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                activeTab === tab.id
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Achievements Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-96 overflow-y-auto pr-1">
          {filteredAchievements.map((ach) => {
            return (
              <div
                key={ach.id}
                className={`p-3.5 rounded-xl border flex gap-3 transition relative overflow-hidden ${
                  ach.unlocked
                    ? 'bg-amber-950/20 border-amber-500/40 shadow-lg shadow-amber-950/20'
                    : 'bg-slate-950/50 border-slate-800/80 opacity-75'
                }`}
              >
                {/* Icon Box */}
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border ${
                    ach.unlocked
                      ? 'bg-amber-500/20 border-amber-500/40'
                      : 'bg-slate-800/60 border-slate-700 text-slate-600'
                  }`}
                >
                  {ach.unlocked ? renderIcon(ach.icon, true) : <Lock className="w-5 h-5 text-slate-500" />}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1 mb-0.5">
                    <span
                      className={`font-extrabold text-xs sm:text-sm font-display truncate ${
                        ach.unlocked ? 'text-amber-300' : 'text-slate-300'
                      }`}
                    >
                      {ach.title}
                    </span>
                    {ach.unlocked && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    )}
                  </div>
                  <p className="text-slate-400 text-[11px] leading-relaxed line-clamp-2">
                    {ach.description}
                  </p>

                  {/* Progress bar if present */}
                  {ach.progress && !ach.unlocked && (
                    <div className="mt-2">
                      <div className="flex justify-between text-[10px] text-slate-400 font-mono mb-0.5">
                        <span>Progress</span>
                        <span>
                          {ach.progress.current} / {ach.progress.max}
                        </span>
                      </div>
                      <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-cyan-400"
                          style={{
                            width: `${Math.min(100, (ach.progress.current / ach.progress.max) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {ach.unlocked && ach.unlockedAt && (
                    <span className="text-[10px] text-amber-400/80 font-mono mt-1 block">
                      ★ Unlocked
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm transition border border-slate-700"
        >
          Back to Game
        </button>
      </div>
    </div>
  );
};
