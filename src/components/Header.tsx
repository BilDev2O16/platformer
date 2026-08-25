import React from 'react';
import {
  Award,
  Compass,
  Crown,
  Gamepad2,
  HelpCircle,
  Palette,
  Play,
  Rocket,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  Wrench,
  Zap,
} from 'lucide-react';
import { soundEngine } from '../utils/audio';

interface HeaderProps {
  currentView: 'menu' | 'select' | 'game' | 'customize' | 'editor';
  onNavigate: (view: 'menu' | 'select' | 'customize' | 'editor') => void;
  onOpenControls: () => void;
  onOpenStats: () => void;
  onOpenAchievements: () => void;
  unlockedAchievementsCount?: number;
  isMuted: boolean;
  onToggleSound: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  onOpenControls,
  onOpenStats,
  onOpenAchievements,
  unlockedAchievementsCount = 0,
  isMuted,
  onToggleSound,
}) => {
  return (
    <header className="w-full bg-slate-900/90 border-b border-slate-800/90 backdrop-blur-xl sticky top-0 z-40 px-3 sm:px-8 py-2.5 flex items-center justify-between shadow-xl">
      {/* Brand Logo & Title */}
      <div
        onClick={() => {
          soundEngine.play('click');
          onNavigate('menu');
        }}
        className="flex items-center gap-3 cursor-pointer select-none group"
      >
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 via-purple-500 to-amber-500 p-0.5 shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform duration-200">
          <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center text-cyan-400">
            <Rocket className="w-5 h-5 text-cyan-400 group-hover:rotate-12 transition-transform duration-300" />
          </div>
        </div>
        <div>
          <h1 className="text-base sm:text-lg font-black tracking-wider text-white font-display flex items-center gap-1.5 leading-none">
            PLATFORMER <span className="text-cyan-400">STUDIO</span>
          </h1>
          <span className="text-[10px] font-mono text-slate-400 tracking-wider uppercase block mt-0.5">
            15 Worlds &bull; Nano &bull; 3 Bosses
          </span>
        </div>
      </div>

      {/* Center Navigation Pills */}
      <nav className="hidden md:flex items-center gap-1.5 bg-slate-950/80 p-1.5 rounded-xl border border-slate-800 shadow-inner">
        <button
          onClick={() => {
            soundEngine.play('click');
            onNavigate('menu');
          }}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition font-display ${
            currentView === 'menu'
              ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          Home
        </button>
        <button
          onClick={() => {
            soundEngine.play('click');
            onNavigate('select');
          }}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 font-display ${
            currentView === 'select' || currentView === 'game'
              ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Trophy className="w-3.5 h-3.5" /> 15 Levels
        </button>
        <button
          onClick={() => {
            soundEngine.play('click');
            onNavigate('customize');
          }}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 font-display ${
            currentView === 'customize'
              ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Palette className="w-3.5 h-3.5" /> Character Studio
        </button>
        <button
          onClick={() => {
            soundEngine.play('click');
            onNavigate('editor');
          }}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 font-display ${
            currentView === 'editor'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Wrench className="w-3.5 h-3.5" /> Level Creator
        </button>
      </nav>

      {/* Right Utilities & Action Buttons */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          onClick={() => {
            soundEngine.play('click');
            onOpenAchievements();
          }}
          className="relative p-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-300 transition border border-slate-700/80 flex items-center gap-1.5"
          title="Achievements & Trophies"
        >
          <Award className="w-4 h-4 text-amber-400" />
          {unlockedAchievementsCount > 0 && (
            <span className="text-[10px] font-bold text-amber-300 bg-amber-950/90 px-1.5 py-0.2 rounded-full border border-amber-500/40">
              {unlockedAchievementsCount}
            </span>
          )}
        </button>

        <button
          onClick={() => {
            soundEngine.play('click');
            onOpenStats();
          }}
          className="p-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-300 transition border border-slate-700/80"
          title="Pilot Career & Records"
        >
          <Trophy className="w-4 h-4 text-cyan-400" />
        </button>

        <button
          onClick={() => {
            soundEngine.play('click');
            onOpenControls();
          }}
          className="p-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-300 transition border border-slate-700/80"
          title="How to Play & Controls"
        >
          <HelpCircle className="w-4 h-4 text-cyan-400" />
        </button>

        <button
          onClick={() => {
            onToggleSound();
          }}
          className="p-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-300 transition border border-slate-700/80"
          title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
        >
          {isMuted ? (
            <VolumeX className="w-4 h-4 text-rose-400" />
          ) : (
            <Volume2 className="w-4 h-4 text-emerald-400" />
          )}
        </button>
      </div>
    </header>
  );
};
