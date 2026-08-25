import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Coins,
  Compass,
  Copy,
  Download,
  Eraser,
  Eye,
  Flag,
  Flame,
  Layers,
  Move,
  Play,
  Plus,
  Rocket,
  RotateCcw,
  Save,
  ShieldAlert,
  Sparkles,
  Upload,
  Wrench,
  Zap,
} from 'lucide-react';
import { THEMES } from '../data/levels';
import {
  Coin,
  EditorTool,
  Enemy,
  Goal,
  LevelData,
  MovingPlatform,
  Platform,
  Portal,
  Spike,
  Spring,
} from '../types';
import { soundEngine } from '../utils/audio';
import {
  drawCoins,
  drawEnemies,
  drawGoal,
  drawMovingPlatforms,
  drawPlatforms,
  drawPortals,
  drawSkyAndParallax,
  drawSpikes,
  drawSprings,
} from '../utils/renderer';

interface LevelEditorProps {
  customLevel: LevelData;
  onSaveLevel: (level: LevelData) => void;
  onPlaytest: (level: LevelData) => void;
  onExit: () => void;
}

export const LevelEditor: React.FC<LevelEditorProps> = ({
  customLevel,
  onSaveLevel,
  onPlaytest,
  onExit,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [currentTool, setCurrentTool] = useState<EditorTool>('plat');
  const [level, setLevel] = useState<LevelData>(() => JSON.parse(JSON.stringify(customLevel)));
  const [camX, setCamX] = useState(0);
  const [showJsonModal, setShowJsonModal] = useState(false);
  const [jsonText, setJsonText] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);

  const isDrawingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const mouseWorldRef = useRef({ x: 0, y: 0 });

  const snap = (val: number, size = 20) => Math.floor(val / size) * size;

  // Render loop for Editor Canvas
  useEffect(() => {
    let animId: number;

    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Sky and Parallax
      drawSkyAndParallax(ctx, canvas.width, canvas.height, level.worldWidth, level.theme, camX);

      ctx.save();
      ctx.translate(-camX, 0);

      // Grid Overlay
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < level.worldWidth; gx += 20) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, canvas.height);
        ctx.stroke();
      }
      for (let gy = 0; gy < canvas.height; gy += 20) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(level.worldWidth, gy);
        ctx.stroke();
      }

      // Draw Elements
      drawPlatforms(ctx, level.platforms, level.theme);
      drawMovingPlatforms(ctx, level.movingPlatforms || []);
      drawPortals(ctx, level.portals || []);
      drawSprings(ctx, level.springs || []);
      drawSpikes(ctx, level.spikes || []);
      drawCoins(ctx, level.coins);
      drawEnemies(ctx, level.enemies || []);
      drawGoal(ctx, level.goal, false);

      // Preview Drag Box
      if (isDrawingRef.current) {
        const x2 = snap(mouseWorldRef.current.x);
        const y2 = snap(mouseWorldRef.current.y);
        const x = Math.min(dragStartRef.current.x, x2);
        const y = Math.min(dragStartRef.current.y, y2);
        const w = Math.max(Math.abs(x2 - dragStartRef.current.x), 20);
        const h = Math.max(Math.abs(y2 - dragStartRef.current.y), 20);

        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(x, y, w, h);
        ctx.setLineDash([]);
      }

      ctx.restore();

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [level, camX]);

  // Mouse Handlers for placement & erasing
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const mx = (e.clientX - rect.left) * scaleX + camX;
    const my = (e.clientY - rect.top) * scaleY;

    if (e.button === 2 || currentTool === 'erase') {
      eraseAt(mx, my);
      return;
    }

    isDrawingRef.current = true;
    dragStartRef.current = { x: snap(mx), y: snap(my) };

    const sx = snap(mx);
    const sy = snap(my);

    if (currentTool === 'coin') {
      soundEngine.play('coin');
      setLevel((prev) => ({
        ...prev,
        coins: [...prev.coins, { x: sx + 10, y: sy + 10 }],
      }));
    } else if (currentTool === 'spring') {
      soundEngine.play('spring');
      setLevel((prev) => ({
        ...prev,
        springs: [...(prev.springs || []), { x: sx, y: sy, w: 32, h: 14, force: -16 }],
      }));
    } else if (currentTool.startsWith('portal-')) {
      const mode = currentTool.split('-')[1] as 'classic' | 'robot' | 'jetpack' | 'nano' | 'gravity';
      soundEngine.play('portal');
      setLevel((prev) => ({
        ...prev,
        portals: [...(prev.portals || []), { x: sx, y: sy, targetMode: mode }],
      }));
    } else if (currentTool === 'enemy') {
      soundEngine.play('stomp');
      setLevel((prev) => ({
        ...prev,
        enemies: [
          ...(prev.enemies || []),
          { x: sx, y: sy, w: 26, h: 24, vx: 1.8, minX: sx - 80, maxX: sx + 80, alive: true },
        ],
      }));
    } else if (currentTool === 'goal') {
      soundEngine.play('win');
      setLevel((prev) => ({
        ...prev,
        goal: { x: sx, y: sy, w: 20, h: 160 },
      }));
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    mouseWorldRef.current = {
      x: (e.clientX - rect.left) * scaleX + camX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handleMouseUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;

    const x2 = snap(mouseWorldRef.current.x);
    const y2 = snap(mouseWorldRef.current.y);
    const x = Math.min(dragStartRef.current.x, x2);
    const y = Math.min(dragStartRef.current.y, y2);
    const w = Math.max(Math.abs(x2 - dragStartRef.current.x), 20);
    const h = Math.max(Math.abs(y2 - dragStartRef.current.y), 20);

    if (currentTool === 'plat') {
      soundEngine.play('click');
      setLevel((prev) => ({
        ...prev,
        platforms: [...prev.platforms, { x, y, w, h }],
      }));
    } else if (currentTool === 'movePlat') {
      soundEngine.play('click');
      setLevel((prev) => ({
        ...prev,
        movingPlatforms: [
          ...(prev.movingPlatforms || []),
          { x, y, w: Math.max(w, 60), h: 18, vx: 2, minX: x - 100, maxX: x + 100 },
        ],
      }));
    } else if (currentTool === 'spike') {
      soundEngine.play('hurt');
      setLevel((prev) => ({
        ...prev,
        spikes: [...(prev.spikes || []), { x, y, w: Math.max(w, 20), h: 20 }],
      }));
    }
  };

  const eraseAt = (mx: number, my: number) => {
    soundEngine.play('click');
    setLevel((prev) => ({
      ...prev,
      platforms: prev.platforms.filter((p) => !(mx >= p.x && mx <= p.x + p.w && my >= p.y && my <= p.y + p.h)),
      movingPlatforms: (prev.movingPlatforms || []).filter(
        (p) => !(mx >= p.x && mx <= p.x + p.w && my >= p.y && my <= p.y + p.h)
      ),
      portals: (prev.portals || []).filter(
        (pt) => !(mx >= pt.x && mx <= pt.x + 32 && my >= pt.y && my <= pt.y + 48)
      ),
      springs: (prev.springs || []).filter(
        (sp) => !(mx >= sp.x && mx <= sp.x + sp.w && my >= sp.y && my <= sp.y + sp.h)
      ),
      spikes: (prev.spikes || []).filter(
        (s) => !(mx >= s.x && mx <= s.x + s.w && my >= s.y && my <= s.y + s.h)
      ),
      enemies: (prev.enemies || []).filter(
        (e) => !(mx >= e.x && mx <= e.x + e.w && my >= e.y && my <= e.y + e.h)
      ),
      coins: prev.coins.filter((c) => Math.hypot(mx - c.x, my - c.y) > 22),
    }));
  };

  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear all objects from your custom level?')) {
      setLevel((prev) => ({
        ...prev,
        platforms: [{ x: 0, y: 380, w: 2400, h: 70 }],
        movingPlatforms: [],
        portals: [],
        springs: [],
        spikes: [],
        enemies: [],
        coins: [],
        goal: { x: 2200, y: 220, w: 20, h: 160 },
      }));
    }
  };

  const handleSave = () => {
    soundEngine.play('powerup');
    onSaveLevel(level);
  };

  const handleExportJson = () => {
    setJsonText(JSON.stringify(level, null, 2));
    setShowJsonModal(true);
  };

  const handleImportJson = () => {
    try {
      const parsed = JSON.parse(jsonText);
      if (parsed.platforms && parsed.coins) {
        setLevel(parsed);
        setShowJsonModal(false);
        soundEngine.play('powerup');
      } else {
        alert('Invalid level JSON structure');
      }
    } catch {
      alert('Error parsing JSON text');
    }
  };

  const tools: Array<{ id: EditorTool; label: string; icon: string }> = [
    { id: 'plat', label: 'Solid', icon: '🟩' },
    { id: 'movePlat', label: 'Moving', icon: '🟦' },
    { id: 'spring', label: 'Spring', icon: '🟨' },
    { id: 'spike', label: 'Spike', icon: '🔻' },
    { id: 'coin', label: 'Coin', icon: '🪙' },
    { id: 'enemy', label: 'Enemy', icon: '👾' },
    { id: 'portal-classic', label: 'Classic Port', icon: '🌀' },
    { id: 'portal-nano', label: 'Nano Port', icon: '✨' },
    { id: 'portal-robot', label: 'Robot Port', icon: '🤖' },
    { id: 'portal-jetpack', label: 'Jetpack Port', icon: '🚀' },
    { id: 'portal-gravity', label: 'Gravity Port', icon: '🌌' },
    { id: 'goal', label: 'Goal Flag', icon: '🚩' },
    { id: 'erase', label: 'Eraser', icon: '🧹' },
  ];

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-4 p-3 sm:p-5 animate-in fade-in duration-300">
      {/* Editor Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 p-4 rounded-2xl border border-slate-800 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            onClick={onExit}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold transition border border-slate-700 text-xs sm:text-sm"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <div className="flex items-center gap-2">
            <Wrench className="w-5 h-5 text-cyan-400" />
            <input
              type="text"
              value={level.name}
              onChange={(e) => setLevel((l) => ({ ...l, name: e.target.value }))}
              className="bg-slate-950 px-3 py-1 rounded-lg border border-slate-800 font-bold text-white text-sm font-display focus:outline-none focus:border-cyan-500 w-48 sm:w-60"
            />
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportJson}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition border border-slate-700 flex items-center gap-1"
            title="Import / Export JSON"
          >
            <Download className="w-4 h-4" /> JSON
          </button>
          <button
            onClick={handleClear}
            className="p-2 rounded-lg bg-rose-950/60 hover:bg-rose-900 text-rose-300 font-bold text-xs transition border border-rose-800/50 flex items-center gap-1"
            title="Clear Level"
          >
            <RotateCcw className="w-4 h-4" /> Clear
          </button>
          <button
            onClick={() => {
              handleSave();
              onPlaytest(level);
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm transition shadow-lg shadow-emerald-600/30 font-display"
          >
            <Play className="w-4 h-4" /> Playtest
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs sm:text-sm transition shadow-lg shadow-cyan-600/30"
          >
            <Save className="w-4 h-4" /> Save
          </button>
        </div>
      </div>

      {/* Editor Tool Palette */}
      <div className="flex flex-wrap items-center gap-1.5 bg-slate-900/80 p-2 rounded-xl border border-slate-800">
        <span className="text-[11px] font-mono font-bold text-slate-400 px-2 uppercase tracking-wider">
          Tools:
        </span>
        {tools.map((t) => (
          <button
            key={t.id}
            onClick={() => {
              soundEngine.play('click');
              setCurrentTool(t.id);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              currentTool === t.id
                ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
                : 'bg-slate-950/80 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            <span>{t.icon}</span>
            <span>{t.label}</span>
          </button>
        ))}

        {/* Theme Picker Dropdown */}
        <div className="ml-auto flex items-center gap-2">
          <span className="text-[11px] font-mono text-slate-400">Theme:</span>
          <select
            value={
              Object.keys(THEMES).find((k) => THEMES[k].platTop === level.theme.platTop) || 'neon'
            }
            onChange={(e) => {
              const selectedTheme = THEMES[e.target.value] || THEMES.neon;
              setLevel((l) => ({ ...l, theme: selectedTheme }));
            }}
            className="bg-slate-950 text-white text-xs px-2.5 py-1 rounded-lg border border-slate-800 outline-none"
          >
            {Object.keys(THEMES).map((themeKey) => (
              <option key={themeKey} value={themeKey}>
                {themeKey.toUpperCase()}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Canvas Workspace */}
      <div className="relative w-full aspect-[16/9] max-h-[500px] rounded-xl overflow-hidden border-2 border-slate-800 shadow-inner bg-slate-950 flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={800}
          height={450}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onContextMenu={(e) => e.preventDefault()}
          className="w-full h-full object-contain cursor-crosshair"
        />

        {/* On-Canvas Pan Controls Overlay */}
        <div className="absolute bottom-3 inset-x-0 mx-auto flex items-center justify-center gap-3 pointer-events-auto">
          <button
            onClick={() => setCamX((c) => Math.max(0, c - 300))}
            className="px-3 py-1.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 text-slate-200 text-xs font-bold border border-slate-700 shadow-lg backdrop-blur flex items-center gap-1"
          >
            ◀ Pan Left
          </button>
          <span className="text-[11px] font-mono text-cyan-400 bg-slate-950/80 px-2 py-1 rounded border border-slate-800">
            X: {camX}px / {level.worldWidth}px
          </span>
          <button
            onClick={() => setCamX((c) => Math.min(level.worldWidth - 800, c + 300))}
            className="px-3 py-1.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 text-slate-200 text-xs font-bold border border-slate-700 shadow-lg backdrop-blur flex items-center gap-1"
          >
            Pan Right ▶
          </button>
        </div>
      </div>

      {/* Editor Instructions Hint */}
      <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-400 bg-slate-900/60 px-4 py-2.5 rounded-xl border border-slate-800/80">
        <div>
          <span>
            <strong className="text-slate-200">Left Click / Drag:</strong> Place Selected Object
          </span>
          <span className="mx-2">•</span>
          <span>
            <strong className="text-slate-200">Right Click:</strong> Erase Object
          </span>
        </div>
        <div>
          <span>Platforms: {level.platforms.length}</span>
          <span className="mx-2">•</span>
          <span>Coins: {level.coins.length}</span>
          <span className="mx-2">•</span>
          <span>Portals: {level.portals?.length || 0}</span>
        </div>
      </div>

      {/* JSON Import/Export Modal */}
      {showJsonModal && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col gap-4">
            <h3 className="text-xl font-bold text-white font-display">Level Data JSON Code</h3>
            <p className="text-xs text-slate-400">
              Copy this JSON to share your level or paste custom JSON below to load:
            </p>
            <textarea
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              className="w-full h-48 bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-xs text-cyan-300 focus:outline-none focus:border-cyan-500"
            />
            <div className="flex items-center justify-between">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(jsonText);
                  setCopySuccess(true);
                  setTimeout(() => setCopySuccess(false), 2000);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition"
              >
                <Copy className="w-3.5 h-3.5" />
                {copySuccess ? 'Copied!' : 'Copy Code'}
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowJsonModal(false)}
                  className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition"
                >
                  Close
                </button>
                <button
                  onClick={handleImportJson}
                  className="px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition shadow-md shadow-cyan-600/30"
                >
                  Load & Apply
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
