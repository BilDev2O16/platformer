import React, { useEffect, useRef } from 'react';
import {
  Award,
  ChevronRight,
  Compass,
  Crown,
  Flame,
  Gamepad2,
  HelpCircle,
  Layers,
  Palette,
  Play,
  Rocket,
  Shield,
  ShieldAlert,
  Sparkles,
  Star,
  Trophy,
  Wrench,
  Zap,
} from 'lucide-react';
import { LevelStats, PlayerCustom } from '../types';
import { soundEngine } from '../utils/audio';
import { drawPlayer } from '../utils/renderer';

interface MainMenuProps {
  playerCustom: PlayerCustom;
  unlockedAchievementsCount?: number;
  totalAchievementsCount?: number;
  levelStats?: Record<string, LevelStats>;
  onPlayCampaign: () => void;
  onOpenCustomize: () => void;
  onOpenEditor: () => void;
  onOpenControls: () => void;
  onOpenStats: () => void;
  onOpenAchievements: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  playerCustom,
  unlockedAchievementsCount = 0,
  totalAchievementsCount = 16,
  levelStats = {},
  onPlayCampaign,
  onOpenCustomize,
  onOpenEditor,
  onOpenControls,
  onOpenStats,
  onOpenAchievements,
}) => {
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Compute stats summary
  const statsList = Object.values(levelStats) as LevelStats[];
  const completedLevelsCount = statsList.filter((s) => s.completed).length;
  const totalStarsCount = statsList.reduce((sum, s) => sum + (s.stars || 0), 0);
  const totalCoinsCount = statsList.reduce((sum, s) => sum + (s.coinsCollected || 0), 0);
  const bossesVanquished = ['lvl-5', 'lvl-10', 'lvl-15'].filter(
    (id) => levelStats[id]?.completed
  ).length;

  // Live Avatar Hologram Animation in the Main Menu
  useEffect(() => {
    let animId: number;

    const render = () => {
      const canvas = previewCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const time = performance.now() * 0.003;
      const squash = 1 + Math.sin(time * 3) * 0.05;
      const isThrusting =
        playerCustom.mode === 'jetpack' ||
        (playerCustom.mode === 'robot' && Math.sin(time * 4) > 0);

      // Draw futuristic pedestal
      const centerX = canvas.width / 2;
      const groundY = canvas.height - 24;

      // Pedestal glow
      ctx.save();
      ctx.shadowColor = playerCustom.accentColor || '#38bdf8';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(centerX - 45, groundY, 90, 12, 6);
      ctx.fill();
      ctx.strokeStyle = playerCustom.accentColor || '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Top glowing laser strip
      ctx.fillStyle = playerCustom.accentColor || '#38bdf8';
      ctx.fillRect(centerX - 35, groundY, 70, 2);
      ctx.restore();

      // Draw character
      drawPlayer(
        ctx,
        centerX,
        groundY,
        1,
        squash,
        playerCustom,
        playerCustom.mode || 'classic',
        isThrusting
      );

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [playerCustom]);

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col items-center justify-center p-3 sm:p-6 gap-6 animate-in fade-in duration-300">
      {/* Top Ambient Glow / Header Banner */}
      <div className="relative w-full text-center pt-2 pb-1">
        {/* Glow ambient background orbs */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 sm:w-[500px] h-36 bg-cyan-500/15 blur-3xl -z-10 rounded-full pointer-events-none" />
        <div className="absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 w-64 h-32 bg-purple-500/15 blur-3xl -z-10 rounded-full pointer-events-none" />

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-cyan-500/30 text-cyan-300 text-xs font-mono font-bold tracking-wider shadow-lg shadow-cyan-950/50 mb-3 backdrop-blur-md">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
          </span>
          <span>15 HANDCRAFTED WORLDS &bull; 4 COMBAT MODES &bull; 3 BOSS TITANS</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-black text-white font-display tracking-wider drop-shadow-2xl">
          PLATFORMER{' '}
          <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-amber-400 bg-clip-text text-transparent">
            STUDIO
          </span>
        </h1>

        <p className="text-slate-300 text-xs sm:text-base max-w-2xl mx-auto mt-2 leading-relaxed font-medium">
          Master agile <strong>Nano Runner</strong> flutter leaps, continuous <strong>Jetpack Flight</strong>, high-altitude <strong>Cyber Robot</strong> propulsion, and defeat <strong>3 Grand Boss Titans</strong>!
        </p>
      </div>

      {/* Hero Quick Progress Bar & Live Avatar Hologram Hub */}
      <div className="w-full max-w-5xl bg-gradient-to-r from-slate-900/90 via-slate-900/95 to-slate-900/90 rounded-2xl border border-slate-800 p-4 sm:p-5 shadow-2xl backdrop-blur-xl flex flex-col md:flex-row items-center justify-between gap-5 relative overflow-hidden">
        {/* Background circuit grid */}
        <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none" />

        {/* Left: Avatar Hologram Preview + Gear Info */}
        <div className="flex items-center gap-4 z-10 w-full md:w-auto">
          <div className="relative w-24 h-24 sm:w-28 sm:h-28 bg-slate-950/80 rounded-2xl border border-slate-800/90 flex items-center justify-center shrink-0 shadow-inner overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/10 to-transparent pointer-events-none" />
            <canvas
              ref={previewCanvasRef}
              width={112}
              height={112}
              className="w-full h-full object-contain"
            />
            <button
              onClick={() => {
                soundEngine.play('click');
                onOpenCustomize();
              }}
              className="absolute bottom-1 right-1 p-1 rounded-lg bg-cyan-600/90 hover:bg-cyan-500 text-white text-[10px] shadow transition"
              title="Quick Customize Gear"
            >
              <Palette className="w-3 h-3" />
            </button>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
                PILOT STATUS
              </span>
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-800/50">
                {playerCustom.mode || 'CLASSIC'}
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-black text-white font-display">
              {playerCustom.hat && playerCustom.hat !== 'none'
                ? `${playerCustom.hat.toUpperCase()} RUNNER`
                : 'AGILE RUNNER'}
            </h3>
            <p className="text-slate-400 text-xs mt-0.5">
              Trail:{' '}
              <span className="text-slate-200 capitalize font-medium">
                {playerCustom.trail || 'Cyan Pulse'}
              </span>{' '}
              &bull; Aura:{' '}
              <span className="text-slate-200 capitalize font-medium">
                {playerCustom.aura || 'None'}
              </span>
            </p>

            <button
              onClick={() => {
                soundEngine.play('click');
                onOpenCustomize();
              }}
              className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-cyan-400 hover:text-cyan-300 font-display transition"
            >
              <Palette className="w-3.5 h-3.5" /> Customize Skin & Wardrobe &rarr;
            </button>
          </div>
        </div>

        {/* Right: Quick Campaign Stats & Launch Action */}
        <div className="flex flex-wrap items-center justify-between md:justify-end gap-3 z-10 w-full md:w-auto border-t md:border-t-0 pt-3 md:pt-0 border-slate-800">
          <div className="flex items-center gap-2.5 sm:gap-3 bg-slate-950/80 p-2.5 rounded-xl border border-slate-800">
            <div className="text-center px-2">
              <span className="text-[10px] font-mono text-slate-400 block uppercase">Worlds</span>
              <span className="text-sm sm:text-base font-black text-cyan-400 font-display">
                {completedLevelsCount} / 15
              </span>
            </div>
            <div className="w-[1px] h-6 bg-slate-800" />
            <div className="text-center px-2">
              <span className="text-[10px] font-mono text-slate-400 block uppercase">Stars</span>
              <span className="text-sm sm:text-base font-black text-amber-400 font-display flex items-center justify-center gap-0.5">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {totalStarsCount}
              </span>
            </div>
            <div className="w-[1px] h-6 bg-slate-800" />
            <div className="text-center px-2">
              <span className="text-[10px] font-mono text-slate-400 block uppercase">Bosses</span>
              <span className="text-sm sm:text-base font-black text-rose-400 font-display">
                {bossesVanquished} / 3
              </span>
            </div>
          </div>

          <button
            onClick={() => {
              soundEngine.play('powerup');
              onPlayCampaign();
            }}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 text-white font-extrabold text-sm shadow-xl shadow-cyan-600/30 hover:scale-[1.02] transition font-display"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>PLAY CAMPAIGN</span>
          </button>
        </div>
      </div>

      {/* Main 3 Action Hub Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 w-full max-w-5xl">
        {/* Card 1: 15 Campaign Worlds */}
        <div
          onClick={() => {
            soundEngine.play('click');
            onPlayCampaign();
          }}
          className="group relative bg-gradient-to-b from-cyan-950/30 via-slate-900/90 to-slate-900 border-2 border-slate-800 hover:border-cyan-400 rounded-2xl p-5 sm:p-6 cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-2xl hover:shadow-cyan-950/60 flex flex-col justify-between overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-28 h-28 bg-cyan-500/10 rounded-full blur-2xl group-hover:bg-cyan-500/20 transition" />

          <div>
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-cyan-600/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 mb-4 shadow-lg shadow-cyan-600/20 group-hover:scale-110 transition-transform">
              <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-cyan-400" />
            </div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-lg sm:text-xl font-black text-white font-display group-hover:text-cyan-300 transition">
                15 WORLDS CAMPAIGN
              </h3>
            </div>
            <p className="text-slate-400 text-xs sm:text-sm mt-1.5 leading-relaxed">
              Journey from Meadow Breeze to Volcanic Forge, Cyber Metropolis, Void Orbit, and the Solar Colossus finale.
            </p>
          </div>

          <div className="mt-5 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-bold text-cyan-400 font-display">
            <span>Explore All 15 Worlds</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Card 2: Character & Gear Studio */}
        <div
          onClick={() => {
            soundEngine.play('click');
            onOpenCustomize();
          }}
          className="group relative bg-gradient-to-b from-purple-950/30 via-slate-900/90 to-slate-900 border-2 border-slate-800 hover:border-purple-400 rounded-2xl p-5 sm:p-6 cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-2xl hover:shadow-purple-950/60 flex flex-col justify-between overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-28 h-28 bg-purple-500/10 rounded-full blur-2xl group-hover:bg-purple-500/20 transition" />

          <div>
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-purple-600/20 border border-purple-500/40 flex items-center justify-center text-purple-400 mb-4 shadow-lg shadow-purple-600/20 group-hover:scale-110 transition-transform">
              <Palette className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-lg sm:text-xl font-black text-white font-display group-hover:text-purple-300 transition">
                CHARACTER STUDIO
              </h3>
            </div>
            <p className="text-slate-400 text-xs sm:text-sm mt-1.5 leading-relaxed">
              Customize armor colorways, 17 headgears, particle dash trails, facial visors, and orbital energy auras.
            </p>
          </div>

          <div className="mt-5 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-bold text-purple-400 font-display">
            <span>Open Wardrobe & Gear</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Card 3: Level Creator Sandbox */}
        <div
          onClick={() => {
            soundEngine.play('click');
            onOpenEditor();
          }}
          className="group relative bg-gradient-to-b from-emerald-950/30 via-slate-900/90 to-slate-900 border-2 border-slate-800 hover:border-emerald-400 rounded-2xl p-5 sm:p-6 cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-2xl hover:shadow-emerald-950/60 flex flex-col justify-between overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-28 h-28 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition" />

          <div>
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mb-4 shadow-lg shadow-emerald-600/20 group-hover:scale-110 transition-transform">
              <Wrench className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-lg sm:text-xl font-black text-white font-display group-hover:text-emerald-300 transition">
                LEVEL CREATOR
              </h3>
            </div>
            <p className="text-slate-400 text-xs sm:text-sm mt-1.5 leading-relaxed">
              Design custom platformer maps with nano portals, jetpacks, moving platforms, springs, and exportable JSON.
            </p>
          </div>

          <div className="mt-5 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-bold text-emerald-400 font-display">
            <span>Launch Sandbox Studio</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>

      {/* Hall of Achievements Banner */}
      <div
        onClick={() => {
          soundEngine.play('click');
          onOpenAchievements();
        }}
        className="w-full max-w-5xl bg-gradient-to-r from-amber-950/30 via-slate-900 to-amber-950/30 border-2 border-amber-500/40 hover:border-amber-400 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 cursor-pointer transition hover:shadow-xl hover:shadow-amber-950/30 group"
      >
        <div className="flex items-center gap-3.5 w-full sm:w-auto">
          <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0 shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-base sm:text-lg font-bold text-white font-display">HALL OF ACHIEVEMENTS</h4>
              <span className="text-[10px] font-mono font-bold text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded-full border border-amber-500/40">
                {unlockedAchievementsCount} / {totalAchievementsCount} Unlocked
              </span>
            </div>
            <p className="text-slate-400 text-xs mt-0.5">
              Unlock trophies for boss defeats, speed runs, coin hoarding, and secret transformation milestones!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400 font-display shrink-0">
          <span>View Trophy Vault</span>
          <Trophy className="w-4 h-4 group-hover:rotate-12 transition-transform" />
        </div>
      </div>

      {/* Combat Gamemodes Showcase Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full max-w-5xl">
        <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-teal-600/20 border border-teal-500/30 flex items-center justify-center text-teal-400 shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-xs text-white block font-display">Nano Pocket Mode</span>
            <span className="text-[10px] text-slate-400">Micro 65% size & air dash</span>
          </div>
        </div>

        <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-600/20 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
            <Rocket className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-xs text-white block font-display">Jetpack Aviator</span>
            <span className="text-[10px] text-slate-400">Hold Jump for rocket boost</span>
          </div>
        </div>

        <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-xs text-white block font-display">Cyber Robot</span>
            <span className="text-[10px] text-slate-400">High vertical rocket leaps</span>
          </div>
        </div>

        <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-rose-600/20 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
            <Crown className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-xs text-white block font-display">3 Epic Bosses</span>
            <span className="text-[10px] text-slate-400">Mecha, Void & Solar Colossus</span>
          </div>
        </div>
      </div>
    </div>
  );
};
