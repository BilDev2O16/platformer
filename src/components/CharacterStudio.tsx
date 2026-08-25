import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Crown,
  Eye,
  Flame,
  Palette,
  RotateCcw,
  Save,
  Shirt,
  Sparkles,
  Zap,
  Smile,
  Sun,
  Shield,
  Rocket,
  Compass,
} from 'lucide-react';
import { AuraType, ExpressionType, GameMode, HatType, PlayerCustom, TrailType } from '../types';
import { soundEngine } from '../utils/audio';
import { drawPlayer } from '../utils/renderer';

interface CharacterStudioProps {
  playerCustom: PlayerCustom;
  onSave: (custom: PlayerCustom) => void;
  onBack: () => void;
}

const BODY_COLORS = [
  '#3b82f6', // Cyber Blue
  '#06b6d4', // Neon Cyan
  '#10b981', // Emerald Mint
  '#22c55e', // Hyper Green
  '#84cc16', // Toxic Lime
  '#f59e0b', // Amber Gold
  '#ea580c', // Solar Orange
  '#ef4444', // Crimson Red
  '#f43f5e', // Rose Flare
  '#ec4899', // Hyper Pink
  '#d946ef', // Neon Magenta
  '#8b5cf6', // Cosmic Violet
  '#6366f1', // Indigo Pulse
  '#f8fafc', // Platinum White
  '#64748b', // Titanium Slate
  '#1e293b', // Stealth Onyx
];

const ACCENT_COLORS = [
  '#f43f5e', // Rose Neon
  '#38bdf8', // Sky Cyan
  '#fbbf24', // Sun Gold
  '#4ade80', // Mint Light
  '#c084fc', // Lilac
  '#fb923c', // Solar Orange
  '#f472b6', // Cotton Pink
  '#2dd4bf', // Teal Glow
  '#ffffff', // Pure White
  '#94a3b8', // Silver
  '#0f172a', // Obsidian
  '#a855f7', // Mystic Purple
];

const HATS: Array<{ id: HatType; name: string; icon: string; desc: string }> = [
  { id: 'band', name: 'Ninja Band', icon: '🥷', desc: 'Sleek runner headband' },
  { id: 'ninja', name: 'Stealth Mask', icon: '👤', desc: 'Covert assassin armor' },
  { id: 'crown', name: 'Royal Crown', icon: '👑', desc: 'Regal golden diadem' },
  { id: 'flame_crown', name: 'Solar Tiara', icon: '🔥', desc: 'Burning coronal flare' },
  { id: 'samurai', name: 'Samurai Helm', icon: '⚔️', desc: 'Kabuto crest of honor' },
  { id: 'cybervisor', name: 'Cyber Visor', icon: '🕶️', desc: 'High-tech optics HUD' },
  { id: 'cap', name: 'Runner Cap', icon: '🧢', desc: 'Aerodynamic sport cap' },
  { id: 'horns', name: 'Cyber Horns', icon: '😈', desc: 'Mecha plasma spikes' },
  { id: 'antenna', name: 'Robot Antenna', icon: '📡', desc: 'Telemetry uplink' },
  { id: 'goggles', name: 'Flight Goggles', icon: '🥽', desc: 'Aviator jetpack gear' },
  { id: 'halo', name: 'Holy Halo', icon: '😇', desc: 'Radiant angel ring' },
  { id: 'viking', name: 'Viking Horns', icon: '🛡️', desc: 'Ancient warrior guard' },
  { id: 'spacehelmet', name: 'Astro Bubble', icon: '👨‍🚀', desc: 'Deep space bubble helmet' },
  { id: 'tophat', name: 'Gentleman Top', icon: '🎩', desc: 'Distinguished top hat' },
  { id: 'wizard', name: 'Arcane Mage', icon: '🧙', desc: 'Starlight wizard cone' },
  { id: 'cat', name: 'Cyber Neko', icon: '🐱', desc: 'Futuristic cat ears' },
  { id: 'none', name: 'None', icon: '❌', desc: 'Minimalist head' },
];

const TRAILS: Array<{ id: TrailType; name: string; icon: string; desc: string }> = [
  { id: 'sparkle', name: 'Sparkles', icon: '✨', desc: 'Glittering starlight' },
  { id: 'fire', name: 'Inferno Flame', icon: '🔥', desc: 'Blazing scorch trail' },
  { id: 'cyan', name: 'Cyber Lightning', icon: '⚡', desc: 'High-voltage electric' },
  { id: 'rainbow', name: 'Rainbow Spectrum', icon: '🌈', desc: 'Chromatic prism wash' },
  { id: 'matrix', name: 'Digital Matrix', icon: '💻', desc: 'Streaming green code' },
  { id: 'stardust', name: 'Golden Stardust', icon: '🌟', desc: 'Shining nebula particles' },
  { id: 'shadow', name: 'Void Shadow', icon: '🌑', desc: 'Dark matter smoke' },
  { id: 'bubble', name: 'Aqua Bubbles', icon: '🫧', desc: 'Hydro aerated bubbles' },
  { id: 'laser', name: 'Laser Pulse', icon: '🔴', desc: 'Crimson particle bursts' },
  { id: 'none', name: 'Disabled', icon: '🚫', desc: 'No trailing particles' },
];

const EXPRESSIONS: Array<{ id: ExpressionType; name: string; icon: string; desc: string }> = [
  { id: 'normal', name: 'Focused', icon: '😐', desc: 'Standard sharp runner focus' },
  { id: 'cool', name: 'Cyber Shades', icon: '😎', desc: 'Sleek neon sunglasses' },
  { id: 'fierce', name: 'Fierce Battler', icon: '😠', desc: 'Determined combat intensity' },
  { id: 'happy', name: 'Cheerful', icon: '😄', desc: 'Joyful agile smile' },
  { id: 'laser', name: 'Laser Visor', icon: '🚨', desc: 'Glowing twin laser core' },
  { id: 'cyber', name: 'Cyber Grid', icon: '🤖', desc: 'Multi-spectrum optical HUD' },
];

const AURAS: Array<{ id: AuraType; name: string; icon: string; desc: string }> = [
  { id: 'none', name: 'No Aura', icon: '🚫', desc: 'Clean standard silhouette' },
  { id: 'plasma', name: 'Plasma Shield', icon: '🛡️', desc: 'Pulsing cyan energy bubble' },
  { id: 'solar', name: 'Solar Flares', icon: '☀️', desc: 'Orbiting coronal solar beads' },
  { id: 'cosmic', name: 'Cosmic Nebula', icon: '🌌', desc: 'Dual-ring orbiting galaxy' },
  { id: 'glitch', name: 'Glitch Matrix', icon: '🟩', desc: 'Cybernetic digital shift' },
  { id: 'gold', name: 'Divine Gold', icon: '⭐', desc: 'Radiant golden ascension' },
];

const PRESETS: Array<{ name: string; custom: PlayerCustom }> = [
  {
    name: 'Cyber Ninja',
    custom: {
      mode: 'classic',
      bodyColor: '#1e293b',
      accentColor: '#f43f5e',
      hat: 'ninja',
      trail: 'shadow',
      expression: 'fierce',
      aura: 'glitch',
    },
  },
  {
    name: 'Solar Champion',
    custom: {
      mode: 'jetpack',
      bodyColor: '#ea580c',
      accentColor: '#fbbf24',
      hat: 'flame_crown',
      trail: 'fire',
      expression: 'fierce',
      aura: 'solar',
    },
  },
  {
    name: 'Quantum Nano',
    custom: {
      mode: 'nano',
      bodyColor: '#06b6d4',
      accentColor: '#2dd4bf',
      hat: 'cap',
      trail: 'sparkle',
      expression: 'happy',
      aura: 'plasma',
    },
  },
  {
    name: 'Neon Samurai',
    custom: {
      mode: 'classic',
      bodyColor: '#3b82f6',
      accentColor: '#fbbf24',
      hat: 'samurai',
      trail: 'cyan',
      expression: 'cool',
      aura: 'plasma',
    },
  },
  {
    name: 'Astronaut Voyager',
    custom: {
      mode: 'jetpack',
      bodyColor: '#f8fafc',
      accentColor: '#38bdf8',
      hat: 'spacehelmet',
      trail: 'stardust',
      expression: 'normal',
      aura: 'cosmic',
    },
  },
  {
    name: 'Arcane Mage',
    custom: {
      mode: 'robot',
      bodyColor: '#8b5cf6',
      accentColor: '#fbbf24',
      hat: 'wizard',
      trail: 'rainbow',
      expression: 'cool',
      aura: 'cosmic',
    },
  },
  {
    name: 'Cyber Neko',
    custom: {
      mode: 'nano',
      bodyColor: '#ec4899',
      accentColor: '#f472b6',
      hat: 'cat',
      trail: 'bubble',
      expression: 'happy',
      aura: 'plasma',
    },
  },
  {
    name: 'Golden Deity',
    custom: {
      mode: 'classic',
      bodyColor: '#f59e0b',
      accentColor: '#ffffff',
      hat: 'crown',
      trail: 'stardust',
      expression: 'cool',
      aura: 'gold',
    },
  },
];

export const CharacterStudio: React.FC<CharacterStudioProps> = ({
  playerCustom,
  onSave,
  onBack,
}) => {
  const [custom, setCustom] = useState<PlayerCustom>({
    expression: 'normal',
    aura: 'none',
    ...playerCustom,
  });
  const [activeTab, setActiveTab] = useState<'form' | 'colors' | 'headgear' | 'expression' | 'aura' | 'trail'>('form');
  const [testAnim, setTestAnim] = useState<'idle' | 'run' | 'jump'>('idle');
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Live Canvas Rendering for Preview
  useEffect(() => {
    let animId: number;

    const render = () => {
      const canvas = previewCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const time = performance.now() * 0.003;
      let squash = 1;
      let facing = 1;
      let isThrusting = false;

      if (testAnim === 'idle') {
        squash = 1 + Math.sin(time * 2) * 0.04;
        isThrusting = custom.mode === 'jetpack' || (custom.mode === 'robot' && Math.sin(time * 4) > 0);
      } else if (testAnim === 'run') {
        squash = 1 + Math.sin(time * 8) * 0.12;
        facing = Math.sin(time * 2) > 0 ? 1 : -1;
      } else if (testAnim === 'jump') {
        squash = 1.25;
        isThrusting = true;
      }

      // Draw pedestal platform with neon glow
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(canvas.width / 2 - 65, canvas.height - 28, 130, 16, 8);
      ctx.fill();
      ctx.strokeStyle = custom.accentColor || '#38bdf8';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Pedestal top line
      ctx.fillStyle = custom.accentColor || '#38bdf8';
      ctx.fillRect(canvas.width / 2 - 50, canvas.height - 28, 100, 2);

      // Draw character
      drawPlayer(
        ctx,
        canvas.width / 2,
        canvas.height - 28,
        facing,
        squash,
        custom,
        custom.mode,
        isThrusting
      );

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [custom, testAnim]);

  const handleSave = () => {
    soundEngine.play('powerup');
    onSave(custom);
  };

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-6 p-4 sm:p-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900/80 p-5 rounded-2xl border border-slate-800 backdrop-blur-md">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-display flex items-center gap-3">
            <Palette className="w-7 h-7 text-cyan-400" />
            CHARACTER & GEAR STUDIO
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Personalize your runner's form, gear, facial expressions, auras, and particle trails
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs sm:text-sm transition border border-slate-700"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs sm:text-sm transition shadow-lg shadow-cyan-600/30"
          >
            <Save className="w-4 h-4" /> Save Gear
          </button>
        </div>
      </div>

      {/* Main Studio Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Interactive Character Preview */}
        <div className="lg:col-span-5 flex flex-col items-center justify-between bg-slate-900/70 border-2 border-slate-800 rounded-2xl p-6 backdrop-blur-md relative overflow-hidden">
          <div className="w-full flex items-center justify-between">
            <div className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
              <Eye className="w-4 h-4" /> Live Hologram
            </div>
            <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-cyan-950/80 text-cyan-300 border border-cyan-800/50 uppercase">
              {custom.mode.toUpperCase()}
            </span>
          </div>

          <div className="relative w-64 h-72 bg-slate-950/90 rounded-2xl border border-slate-800 flex items-center justify-center shadow-inner overflow-hidden my-4">
            {/* Background Grid Accent */}
            <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px] opacity-20 pointer-events-none" />
            <canvas ref={previewCanvasRef} width={240} height={260} className="w-full h-full object-contain" />
          </div>

          {/* Animation Test Controls */}
          <div className="w-full flex flex-col gap-2">
            <div className="flex items-center justify-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800">
              <button
                onClick={() => {
                  soundEngine.play('click');
                  setTestAnim('idle');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex-1 ${
                  testAnim === 'idle' ? 'bg-cyan-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                Idle
              </button>
              <button
                onClick={() => {
                  soundEngine.play('click');
                  setTestAnim('run');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex-1 ${
                  testAnim === 'run' ? 'bg-cyan-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                Run
              </button>
              <button
                onClick={() => {
                  soundEngine.play('click');
                  setTestAnim('jump');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex-1 ${
                  testAnim === 'jump' ? 'bg-cyan-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                Jump / Fly
              </button>
            </div>

            {/* Quick Wardrobe Presets */}
            <div className="w-full mt-2 pt-3 border-t border-slate-800">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2 font-mono">
                ★ Wardrobe Presets
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => {
                      soundEngine.play('click');
                      setCustom({ ...preset.custom });
                    }}
                    className="px-2 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold border border-slate-700 transition truncate text-center"
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Customization Controls with Category Tabs */}
        <div className="lg:col-span-7 flex flex-col gap-4 bg-slate-900/70 border border-slate-800 rounded-2xl p-6 backdrop-blur-md">
          {/* Category Tabs */}
          <div className="flex flex-wrap gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800">
            {[
              { id: 'form', name: 'Base Form', icon: '🚶' },
              { id: 'colors', name: 'Armor Colors', icon: '🎨' },
              { id: 'headgear', name: 'Headgear', icon: '👑' },
              { id: 'expression', name: 'Eyes & Visor', icon: '😎' },
              { id: 'aura', name: 'Energy Aura', icon: '✨' },
              { id: 'trail', name: 'Dash Trail', icon: '⚡' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  soundEngine.play('click');
                  setActiveTab(tab.id as any);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                  activeTab === tab.id
                    ? 'bg-cyan-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.name}</span>
              </button>
            ))}
          </div>

          {/* Tab 1: Base Form Mode */}
          {activeTab === 'form' && (
            <div className="flex flex-col gap-3 animate-in fade-in duration-200">
              <label className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block">
                Choose Base Combat Form
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    id: 'classic' as GameMode,
                    name: 'Classic Runner',
                    desc: 'Standard responsive agility & double jumps',
                    icon: '🚶',
                  },
                  {
                    id: 'nano' as GameMode,
                    name: 'Nano Pocket Mini',
                    desc: 'Mini 65% size, air flutter jump, fits narrow corridors',
                    icon: '✨',
                  },
                  {
                    id: 'robot' as GameMode,
                    name: 'Cyber Robot',
                    desc: 'Hold jump for sustained rocket propulsion & high launch',
                    icon: '🤖',
                  },
                  {
                    id: 'jetpack' as GameMode,
                    name: 'Jetpack Aviator',
                    desc: 'Continuous rocket flight with fuel boost & hover',
                    icon: '🚀',
                  },
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => {
                      soundEngine.play('click');
                      setCustom((c) => ({ ...c, mode: m.id }));
                    }}
                    className={`p-3.5 rounded-xl border text-left transition flex items-start gap-3 ${
                      custom.mode === m.id
                        ? 'bg-cyan-950/70 border-cyan-400 text-white shadow-lg shadow-cyan-950/60'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <span className="text-3xl shrink-0 mt-0.5">{m.icon}</span>
                    <div>
                      <span className="font-bold text-sm block text-white">{m.name}</span>
                      <span className="text-xs text-slate-400 leading-snug">{m.desc}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tab 2: Armor & Accent Colors */}
          {activeTab === 'colors' && (
            <div className="flex flex-col gap-5 animate-in fade-in duration-200">
              {/* Body Armor Color */}
              <div>
                <label className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block mb-2">
                  Body Armor Palette (16 Colors)
                </label>
                <div className="grid grid-cols-8 gap-2">
                  {BODY_COLORS.map((col) => (
                    <button
                      key={col}
                      onClick={() => {
                        soundEngine.play('click');
                        setCustom((c) => ({ ...c, bodyColor: col }));
                      }}
                      style={{ backgroundColor: col }}
                      className={`h-9 rounded-xl transition-all flex items-center justify-center border border-white/10 ${
                        custom.bodyColor === col
                          ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-slate-950 shadow-lg'
                          : 'hover:scale-105 opacity-85 hover:opacity-100'
                      }`}
                    >
                      {custom.bodyColor === col && <Check className="w-4 h-4 text-white drop-shadow" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Accent Color */}
              <div>
                <label className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block mb-2">
                  Accent Trim & Band Palette (12 Colors)
                </label>
                <div className="grid grid-cols-6 gap-2">
                  {ACCENT_COLORS.map((col) => (
                    <button
                      key={col}
                      onClick={() => {
                        soundEngine.play('click');
                        setCustom((c) => ({ ...c, accentColor: col }));
                      }}
                      style={{ backgroundColor: col }}
                      className={`h-9 rounded-xl transition-all flex items-center justify-center border border-white/10 ${
                        custom.accentColor === col
                          ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-slate-950 shadow-lg'
                          : 'hover:scale-105 opacity-85 hover:opacity-100'
                      }`}
                    >
                      {custom.accentColor === col && <Check className="w-4 h-4 text-white drop-shadow" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Headgear & Accessories */}
          {activeTab === 'headgear' && (
            <div className="flex flex-col gap-2 animate-in fade-in duration-200">
              <label className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Equip Headgear & Helmets ({HATS.length})
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[340px] overflow-y-auto pr-1">
                {HATS.map((hat) => (
                  <button
                    key={hat.id}
                    onClick={() => {
                      soundEngine.play('click');
                      setCustom((c) => ({ ...c, hat: hat.id }));
                    }}
                    className={`p-2.5 rounded-xl border text-left transition flex items-center gap-2.5 ${
                      custom.hat === hat.id
                        ? 'bg-cyan-950/80 border-cyan-400 text-white shadow-md'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <span className="text-2xl shrink-0">{hat.icon}</span>
                    <div className="overflow-hidden">
                      <span className="font-bold text-xs block text-slate-200 truncate">{hat.name}</span>
                      <span className="text-[10px] text-slate-500 truncate block">{hat.desc}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tab 4: Facial Expressions & Visors */}
          {activeTab === 'expression' && (
            <div className="flex flex-col gap-2 animate-in fade-in duration-200">
              <label className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Facial Expressions & Visor Modes ({EXPRESSIONS.length})
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {EXPRESSIONS.map((exp) => (
                  <button
                    key={exp.id}
                    onClick={() => {
                      soundEngine.play('click');
                      setCustom((c) => ({ ...c, expression: exp.id }));
                    }}
                    className={`p-3 rounded-xl border text-left transition flex items-center gap-3 ${
                      custom.expression === exp.id || (!custom.expression && exp.id === 'normal')
                        ? 'bg-cyan-950/80 border-cyan-400 text-white shadow-md'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <span className="text-3xl shrink-0">{exp.icon}</span>
                    <div>
                      <span className="font-bold text-sm block text-white">{exp.name}</span>
                      <span className="text-xs text-slate-400">{exp.desc}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tab 5: Energy Aura */}
          {activeTab === 'aura' && (
            <div className="flex flex-col gap-2 animate-in fade-in duration-200">
              <label className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Energy Aura FX ({AURAS.length})
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {AURAS.map((aur) => (
                  <button
                    key={aur.id}
                    onClick={() => {
                      soundEngine.play('click');
                      setCustom((c) => ({ ...c, aura: aur.id }));
                    }}
                    className={`p-3 rounded-xl border text-left transition flex items-center gap-3 ${
                      custom.aura === aur.id || (!custom.aura && aur.id === 'none')
                        ? 'bg-cyan-950/80 border-cyan-400 text-white shadow-md'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <span className="text-3xl shrink-0">{aur.icon}</span>
                    <div>
                      <span className="font-bold text-sm block text-white">{aur.name}</span>
                      <span className="text-xs text-slate-400">{aur.desc}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tab 6: Particle Dash Trail */}
          {activeTab === 'trail' && (
            <div className="flex flex-col gap-2 animate-in fade-in duration-200">
              <label className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Particle Dash Trail FX ({TRAILS.length})
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[340px] overflow-y-auto pr-1">
                {TRAILS.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      soundEngine.play('click');
                      setCustom((c) => ({ ...c, trail: t.id }));
                    }}
                    className={`p-2.5 rounded-xl border text-left transition flex items-center gap-2.5 ${
                      custom.trail === t.id
                        ? 'bg-cyan-950/80 border-cyan-400 text-white shadow-md'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <span className="text-2xl shrink-0">{t.icon}</span>
                    <div>
                      <span className="font-bold text-xs block text-slate-200">{t.name}</span>
                      <span className="text-[10px] text-slate-500">{t.desc}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
