import React from 'react';
import {
  Compass,
  Crown,
  Flame,
  Gamepad2,
  Keyboard,
  Rocket,
  Smartphone,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';

interface ControlsModalProps {
  onClose: () => void;
}

export const ControlsModal: React.FC<ControlsModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col gap-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <Gamepad2 className="w-6 h-6 text-cyan-400" />
            <h3 className="text-xl font-extrabold text-white font-display">HOW TO PLAY & CONTROLS</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Input Methods */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
            <h4 className="text-sm font-bold text-cyan-400 font-mono mb-2 flex items-center gap-2">
              <Keyboard className="w-4 h-4" /> Keyboard Controls
            </h4>
            <ul className="text-xs text-slate-300 space-y-2">
              <li className="flex justify-between">
                <span>Move Left / Right:</span>
                <span className="font-mono text-cyan-300 font-bold">A / D or ◀ / ▶</span>
              </li>
              <li className="flex justify-between">
                <span>Jump / Fly / Rocket:</span>
                <span className="font-mono text-cyan-300 font-bold">Space / W / ▲</span>
              </li>
              <li className="flex justify-between">
                <span>Quick Restart:</span>
                <span className="font-mono text-cyan-300 font-bold">R</span>
              </li>
              <li className="flex justify-between">
                <span>Pause / Resume:</span>
                <span className="font-mono text-cyan-300 font-bold">Esc</span>
              </li>
            </ul>
          </div>

          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
            <h4 className="text-sm font-bold text-emerald-400 font-mono mb-2 flex items-center gap-2">
              <Smartphone className="w-4 h-4" /> Mobile Touch Controls
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Virtual touchscreen directional buttons (<strong>◀ A</strong> and <strong>D ▶</strong>) and a responsive Action <strong>Jump / Fly / Boost</strong> button appear automatically on the game canvas.
            </p>
          </div>
        </div>

        {/* Gamemode Mechanics Breakdown */}
        <div>
          <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider mb-2.5">
            4 Combat Gamemodes
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-emerald-950/30 border border-emerald-800/40 p-3.5 rounded-xl">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm mb-1 font-display">
                <Compass className="w-4 h-4" /> Classic Runner
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Standard platforming. Press jump to leap over spikes and stomp patrolling enemies from above.
              </p>
            </div>

            <div className="bg-teal-950/30 border border-teal-800/40 p-3.5 rounded-xl">
              <div className="flex items-center gap-2 text-teal-400 font-bold text-sm mb-1 font-display">
                <Sparkles className="w-4 h-4" /> Nano Pocket Mode
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Shrinks to 65% scale with nimble air-flutter jumps to navigate narrow spike corridors.
              </p>
            </div>

            <div className="bg-purple-950/30 border border-purple-800/40 p-3.5 rounded-xl">
              <div className="flex items-center gap-2 text-purple-400 font-bold text-sm mb-1 font-display">
                <Zap className="w-4 h-4" /> Cyber Robot
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Hold jump to ignite high-altitude vertical rocket thrusters and floating hover bursts.
              </p>
            </div>

            <div className="bg-amber-950/30 border border-amber-800/40 p-3.5 rounded-xl">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm mb-1 font-display">
                <Rocket className="w-4 h-4" /> Jetpack Aviator
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Continuous free flight! Hold Jump/W to freely soar and navigate aerial spike gauntlets.
              </p>
            </div>
          </div>
        </div>

        {/* Boss Battles & Hard Mode */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-rose-950/30 p-3.5 rounded-xl border border-rose-800/40 flex flex-col gap-1">
            <h4 className="text-xs font-bold text-rose-400 font-display flex items-center gap-1.5 uppercase">
              <Crown className="w-4 h-4" /> 3 Boss Titan Battles
            </h4>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              Dodge homing plasma projectiles until the boss core overheats (glowing cyan), then <strong>stomp the core weakspot</strong> to deal critical damage!
            </p>
          </div>

          <div className="bg-amber-950/30 p-3.5 rounded-xl border border-amber-800/40 flex flex-col gap-1">
            <h4 className="text-xs font-bold text-amber-400 font-display flex items-center gap-1.5 uppercase">
              <Flame className="w-4 h-4" /> Hardcore Mode
            </h4>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              Toggle in Level Select for ruthless permadeath: 0 shields, disabled checkpoints, and a 1.5x score multiplier!
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-sm transition shadow-lg shadow-cyan-600/30 font-display"
        >
          Got It, Let's Play!
        </button>
      </div>
    </div>
  );
};
