import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Coins,
  Heart,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import {
  Boss,
  Coin,
  Enemy,
  GameMode,
  Goal,
  LevelData,
  Particle,
  Platform,
  PlayerCustom,
  Portal,
  Spike,
  Spring,
} from '../types';
import { soundEngine } from '../utils/audio';
import {
  drawBoss,
  drawCoins,
  drawEnemies,
  drawFloatingTexts,
  drawGoal,
  drawMovingPlatforms,
  drawParticles,
  drawPlatforms,
  drawPlayer,
  drawPortals,
  drawSkyAndParallax,
  drawSpeedLines,
  drawSpikes,
  drawSprings,
  FloatingText,
} from '../utils/renderer';

interface GameCanvasProps {
  level: LevelData;
  playerCustom: PlayerCustom;
  isHardMode?: boolean;
  isCustomPlaytest?: boolean;
  onNextLevel?: () => void;
  onExit: () => void;
  onLevelComplete?: (stats: {
    levelId: string;
    score: number;
    coins: number;
    timeSec: number;
    stars: number;
    isHardMode?: boolean;
  }) => void;
  onEnemyStomp?: () => void;
  onNanoTransform?: () => void;
  onCustomPlayed?: () => void;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  level,
  playerCustom,
  isHardMode = false,
  isCustomPlaytest = false,
  onNextLevel,
  onExit,
  onLevelComplete,
  onEnemyStomp,
  onNanoTransform,
  onCustomPlayed,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [gameState, setGameState] = useState<'PLAY' | 'PAUSED' | 'GAMEOVER' | 'WIN'>('PLAY');
  const [score, setScore] = useState(0);
  const [collectedCoinsCount, setCollectedCoinsCount] = useState(0);
  const [activeGamemode, setActiveGamemode] = useState<GameMode>(level.mode || playerCustom.mode);
  const [shields, setShields] = useState(2);
  const [isMuted, setIsMuted] = useState(soundEngine.getMuted());
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [checkpointActive, setCheckpointActive] = useState(false);

  // Mutable Game Refs
  const gameRef = useRef({
    gameState: 'PLAY' as 'PLAY' | 'PAUSED' | 'GAMEOVER' | 'WIN',
    score: 0,
    coinsCollected: 0,
    startTime: Date.now(),
    elapsedTime: 0,
    activeMode: level.mode || playerCustom.mode,
    cameraX: 0,
    shake: 0,
    shields: 2,
    invulnerableTimer: 0,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    checkpoint: { x: 60, y: 300, reached: false },
    floatingTexts: [] as FloatingText[],
    player: {
      x: 60,
      y: 300,
      w: 28,
      h: 36,
      vx: 0,
      vy: 0,
      speed: 4.8,
      jumpForce: -12.2,
      grounded: false,
      facing: 1,
      squash: 1,
      robotFuel: 0,
      nanoAirJump: true,
      gravityDir: 1 as 1 | -1,
      isThrusting: false,
    },
    boss: {
      x: level.hasBoss === 'colossus' ? 3300 : level.hasBoss === 'void' ? 3200 : 3150,
      y: 180,
      w: level.hasBoss === 'colossus' ? 84 : level.hasBoss === 'void' ? 76 : 64,
      h: level.hasBoss === 'colossus' ? 72 : level.hasBoss === 'void' ? 68 : 56,
      vx: 2.2,
      vy: 0,
      hp: level.hasBoss === 'colossus' ? 5 : level.hasBoss === 'void' ? 4 : 3,
      maxHp: level.hasBoss === 'colossus' ? 5 : level.hasBoss === 'void' ? 4 : 3,
      name: level.hasBoss === 'colossus' ? 'SOLAR COLOSSUS' : level.hasBoss === 'void' ? 'VOID EMPEROR' : 'MECHA TITAN',
      type: (level.hasBoss || 'mecha') as 'mecha' | 'void' | 'colossus',
      active: false,
      state: 'HOVER' as 'HOVER' | 'VULNERABLE',
      timer: 0,
      attackTimer: 0,
      projectiles: [] as Array<{ x: number; y: number; vx: number; vy: number; r: number; color?: string }>,
    },
    platforms: [] as Platform[],
    movingPlatforms: [] as Array<Platform & { vx: number; minX: number; maxX: number }>,
    portals: [] as Portal[],
    springs: [] as Spring[],
    spikes: [] as Spike[],
    enemies: [] as Enemy[],
    coins: [] as Array<{ x: number; y: number; collected?: boolean }>,
    goal: { x: 0, y: 0, w: 0, h: 0 } as Goal,
    particles: [] as Particle[],
    keys: {} as Record<string, boolean>,
  });

  // Touch control state
  const [touchControls, setTouchControls] = useState({ left: false, right: false, action: false });

  // Update Player dimensions according to gamemode
  const applyPlayerMode = (mode: GameMode) => {
    const g = gameRef.current;
    g.activeMode = mode;
    setActiveGamemode(mode);

    if (mode === 'nano') {
      g.player.w = 16;
      g.player.h = 22;
      g.player.speed = 5.0;
      g.player.jumpForce = -11.6;
    } else if (mode === 'robot') {
      g.player.w = 28;
      g.player.h = 36;
      g.player.speed = 4.6;
      g.player.jumpForce = -7.5;
    } else if (mode === 'jetpack') {
      g.player.w = 28;
      g.player.h = 36;
      g.player.speed = 4.8;
      g.player.jumpForce = -6.5;
    } else if (mode === 'gravity') {
      g.player.w = 28;
      g.player.h = 36;
      g.player.speed = 5.0;
      g.player.jumpForce = 0; // jump toggles inverted gravity!
    } else {
      g.player.w = 28;
      g.player.h = 36;
      g.player.speed = 4.8;
      g.player.jumpForce = -12.2;
    }
  };

  // Initialize and Reset Level
  const initLevel = (fromCheckpoint = false) => {
    const g = gameRef.current;
    g.gameState = 'PLAY';
    const actualFromCheckpoint = !isHardMode && fromCheckpoint;
    if (!actualFromCheckpoint) {
      g.score = 0;
      g.coinsCollected = 0;
      g.startTime = Date.now();
      g.elapsedTime = 0;
      g.checkpoint = { x: 60, y: 300, reached: false };
      setCheckpointActive(false);
    }
    g.cameraX = 0;
    g.shake = 0;
    const initialShields = isHardMode ? 0 : 2;
    g.shields = initialShields;
    g.invulnerableTimer = 60; // 1s grace on spawn
    setShields(initialShields);

    const startX = actualFromCheckpoint && g.checkpoint.reached ? g.checkpoint.x : 60;
    const startY = actualFromCheckpoint && g.checkpoint.reached ? g.checkpoint.y : 300;

    g.player = {
      x: startX,
      y: startY,
      w: 28,
      h: 36,
      vx: 0,
      vy: 0,
      speed: 4.8,
      jumpForce: -12.2,
      grounded: false,
      facing: 1,
      squash: 1,
      robotFuel: 0,
      nanoAirJump: true,
      isThrusting: false,
    };

    applyPlayerMode(level.mode || playerCustom.mode);

    g.platforms = JSON.parse(JSON.stringify(level.platforms));
    g.movingPlatforms = JSON.parse(JSON.stringify(level.movingPlatforms || []));
    g.portals = JSON.parse(JSON.stringify(level.portals || []));
    g.springs = JSON.parse(JSON.stringify(level.springs || []));
    g.spikes = JSON.parse(JSON.stringify(level.spikes || []));
    g.enemies = JSON.parse(JSON.stringify(level.enemies || [])).map((e: Enemy) => ({
      ...e,
      alive: true,
      vx: isHardMode ? (e.vx > 0 ? 2.5 : -2.5) : e.vx,
    }));
    g.coins = level.coins.map((c) => ({ ...c, collected: false }));
    g.goal = JSON.parse(JSON.stringify(level.goal));
    g.particles = [];

    if (level.hasBoss) {
      const hpBonus = isHardMode ? 1 : 0;
      const baseHp = level.hasBoss === 'omega' ? 6 : level.hasBoss === 'colossus' ? 5 : level.hasBoss === 'void' ? 4 : 3;
      g.boss = {
        x: level.hasBoss === 'omega' ? 3500 : level.hasBoss === 'colossus' ? 3300 : level.hasBoss === 'void' ? 3200 : 3150,
        y: 180,
        w: level.hasBoss === 'omega' ? 92 : level.hasBoss === 'colossus' ? 84 : level.hasBoss === 'void' ? 76 : 64,
        h: level.hasBoss === 'omega' ? 78 : level.hasBoss === 'colossus' ? 72 : level.hasBoss === 'void' ? 68 : 56,
        vx: isHardMode ? 3.0 : 2.4,
        vy: 0,
        hp: baseHp + hpBonus,
        maxHp: baseHp + hpBonus,
        name: level.hasBoss === 'omega' ? 'OMEGA OVERLORD' : level.hasBoss === 'colossus' ? 'SOLAR COLOSSUS' : level.hasBoss === 'void' ? 'VOID EMPEROR' : 'MECHA TITAN',
        type: (level.hasBoss || 'mecha') as 'mecha' | 'void' | 'colossus' | 'omega',
        active: false,
        state: 'HOVER',
        timer: 0,
        attackTimer: 0,
        projectiles: [],
      };
    } else {
      g.boss.active = false;
      g.boss.hp = 0;
    }

    setGameState('PLAY');
    if (!actualFromCheckpoint) {
      setScore(0);
      setCollectedCoinsCount(0);
    }
  };

  useEffect(() => {
    initLevel(false);
    if (isCustomPlaytest && onCustomPlayed) {
      onCustomPlayed();
    }
  }, [level, isHardMode]);

  // Particle helper
  const spawnParticles = (x: number, y: number, count: number, color: string) => {
    const g = gameRef.current;
    for (let i = 0; i < count; i++) {
      g.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.8) * 6,
        size: Math.random() * 4 + 2,
        color,
        alpha: 1,
        decay: Math.random() * 0.03 + 0.02,
      });
    }
  };

  // Floating Combat & Collectible Text helper
  const addFloatingText = (text: string, x: number, y: number, color: string) => {
    const g = gameRef.current;
    g.floatingTexts.push({
      id: Math.random().toString(),
      text,
      x,
      y,
      color,
      alpha: 1.0,
      scale: 1.25,
      vy: -1.4,
    });
    if (g.floatingTexts.length > 16) g.floatingTexts.shift();
  };

  // Damage or Kill Player (with Shield Protection)
  const damagePlayer = (instantDeath = false) => {
    const g = gameRef.current;
    if (g.gameState !== 'PLAY') return;

    if (!instantDeath && g.invulnerableTimer > 0) return;

    if (!instantDeath && !isHardMode && g.shields > 1) {
      // Absorb hit with Energy Shield!
      g.shields -= 1;
      setShields(g.shields);
      g.invulnerableTimer = 90; // 1.5s invulnerability
      g.player.vy = -7.5 * g.player.gravityDir; // safety knockup
      soundEngine.play('hurt');
      spawnParticles(g.player.x + g.player.w / 2, g.player.y + g.player.h / 2, 18, '#38bdf8');
      addFloatingText('SHIELD BROKEN!', g.player.x + g.player.w / 2, g.player.y - 14, '#38bdf8');
      g.shake = 6;
      return;
    }

    // Lethal hit or shields depleted
    g.shields = 0;
    setShields(0);
    g.gameState = 'GAMEOVER';
    soundEngine.play('hurt');
    spawnParticles(g.player.x + g.player.w / 2, g.player.y + g.player.h / 2, 25, '#ef4444');
    addFloatingText('FATAL IMPACT', g.player.x + g.player.w / 2, g.player.y - 14, '#ef4444');
    g.shake = 10;
    setGameState('GAMEOVER');
  };

  // Keyboard and Input Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const g = gameRef.current;
      g.keys[e.code] = true;

      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }

      if (e.code === 'KeyR') {
        initLevel(checkpointActive);
      }

      if (e.code === 'Escape') {
        if (g.gameState === 'PLAY') {
          g.gameState = 'PAUSED';
          setGameState('PAUSED');
        } else if (g.gameState === 'PAUSED') {
          g.gameState = 'PLAY';
          setGameState('PLAY');
        }
      }

      if ((e.code === 'Space' || e.code === 'Enter') && g.gameState === 'WIN') {
        if (onNextLevel && !isCustomPlaytest) {
          onNextLevel();
        } else {
          onExit();
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      gameRef.current.keys[e.code] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [onNextLevel, isCustomPlaytest, onExit, checkpointActive]);

  // Main 60 FPS Physics & Render Loop
  useEffect(() => {
    let animationFrameId: number;

    const loop = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const g = gameRef.current;
      const WORLD = {
        width: level.worldWidth,
        height: 450,
        gravity: 0.54, // slightly softer gravity for buttery smooth jumps
        friction: 0.84,
      };

      // 1. UPDATE PHYSICS (if in PLAY)
      if (g.gameState === 'PLAY') {
        g.elapsedTime = Math.floor((Date.now() - g.startTime) / 1000);
        setElapsedTime(g.elapsedTime);

        if (g.invulnerableTimer > 0) {
          g.invulnerableTimer--;
        }

        // Checkpoint trigger at midpoint
        if (!g.checkpoint.reached && g.player.x > level.worldWidth * 0.45) {
          g.checkpoint = { x: g.player.x, y: Math.min(g.player.y, 350), reached: true };
          setCheckpointActive(true);
          soundEngine.play('powerup');
          spawnParticles(g.player.x, g.player.y, 16, '#22c55e');
        }

        // Update Moving Platforms
        g.movingPlatforms.forEach((mp) => {
          mp.x += mp.vx;
          if (mp.vx > 0 && mp.x + mp.w >= mp.maxX) {
            mp.x = mp.maxX - mp.w;
            mp.vx *= -1;
          } else if (mp.vx < 0 && mp.x <= mp.minX) {
            mp.x = mp.minX;
            mp.vx *= -1;
          }
        });

        // Horizontal Movement
        const isLeft = g.keys['ArrowLeft'] || g.keys['KeyA'] || touchControls.left;
        const isRight = g.keys['ArrowRight'] || g.keys['KeyD'] || touchControls.right;

        if (isLeft) {
          g.player.vx = -g.player.speed;
          g.player.facing = -1;
          if (playerCustom.trail !== 'none' && Math.random() < 0.3) {
            const trailCol =
              playerCustom.trail === 'fire'
                ? '#f97316'
                : playerCustom.trail === 'cyan'
                ? '#38bdf8'
                : playerCustom.trail === 'rainbow'
                ? `hsl(${(Date.now() / 5) % 360}, 100%, 50%)`
                : playerCustom.accentColor;
            spawnParticles(g.player.x + g.player.w / 2, g.player.y + g.player.h - 4, 1, trailCol);
          }
        } else if (isRight) {
          g.player.vx = g.player.speed;
          g.player.facing = 1;
          if (playerCustom.trail !== 'none' && Math.random() < 0.3) {
            const trailCol =
              playerCustom.trail === 'fire'
                ? '#f97316'
                : playerCustom.trail === 'cyan'
                ? '#38bdf8'
                : playerCustom.trail === 'rainbow'
                ? `hsl(${(Date.now() / 5) % 360}, 100%, 50%)`
                : playerCustom.accentColor;
            spawnParticles(g.player.x + g.player.w / 2, g.player.y + g.player.h - 4, 1, trailCol);
          }
        } else {
          g.player.vx *= WORLD.friction;
        }

        // Jump & Flight Controls with Coyote Time & Jump Buffering
        const jumpPressed =
          g.keys['Space'] || g.keys['ArrowUp'] || g.keys['KeyW'] || touchControls.action;

        if (jumpPressed) {
          g.jumpBufferTimer = 6;
        } else if (g.jumpBufferTimer > 0) {
          g.jumpBufferTimer--;
        }

        if (g.player.grounded) {
          g.coyoteTimer = 8;
          g.player.nanoAirJump = true;
        } else if (g.coyoteTimer > 0) {
          g.coyoteTimer--;
        }

        if (g.activeMode === 'jetpack') {
          // --- JETPACK FLIGHT MODE ---
          if (jumpPressed) {
            g.player.vy = Math.max(g.player.vy - 0.75, -6.5);
            g.player.isThrusting = true;
            g.player.grounded = false;
            if (Math.random() < 0.3) soundEngine.play('jetpack');

            spawnParticles(g.player.x + 4, g.player.y + g.player.h, 2, '#f97316');
            spawnParticles(g.player.x + g.player.w - 4, g.player.y + g.player.h, 2, '#38bdf8');
          } else {
            g.player.isThrusting = false;
          }
          g.player.vy = Math.min(g.player.vy + 0.38, 6.0);
        } else if (g.activeMode === 'gravity') {
          // --- QUANTUM GRAVITY MODE ---
          g.player.isThrusting = false;
          if (g.jumpBufferTimer > 0 && (g.coyoteTimer > 0 || g.player.grounded)) {
            g.player.gravityDir = g.player.gravityDir === 1 ? -1 : 1;
            g.player.vy = g.player.gravityDir * 3.8;
            g.player.grounded = false;
            g.coyoteTimer = 0;
            g.jumpBufferTimer = 0;
            g.player.squash = 1.45;
            soundEngine.play('gravityFlip');
            spawnParticles(g.player.x + g.player.w / 2, g.player.y + g.player.h / 2, 14, '#d946ef');
            addFloatingText('GRAVITY FLIP!', g.player.x + g.player.w / 2, g.player.y - 12, '#d946ef');
          }
          g.player.vy += WORLD.gravity * g.player.gravityDir;
        } else if (g.activeMode === 'robot') {
          // --- CYBER ROBOT MODE ---
          if (g.jumpBufferTimer > 0 && g.coyoteTimer > 0) {
            g.player.vy = -7.5;
            g.player.grounded = false;
            g.coyoteTimer = 0;
            g.jumpBufferTimer = 0;
            g.player.robotFuel = 22;
            g.player.squash = 1.4;
            soundEngine.play('jump');
            spawnParticles(g.player.x + g.player.w / 2, g.player.y + g.player.h, 6, '#38bdf8');
          }
          if (jumpPressed && g.player.robotFuel > 0 && g.player.vy < 3.5) {
            g.player.vy -= 0.65;
            g.player.robotFuel--;
            g.player.isThrusting = true;
            if (g.player.robotFuel % 4 === 0) soundEngine.play('jetpack');
            spawnParticles(g.player.x + 6, g.player.y + g.player.h, 2, '#f97316');
          } else {
            g.player.isThrusting = false;
          }
          g.player.vy += WORLD.gravity;
        } else if (g.activeMode === 'nano') {
          // --- NANO RUNNER MODE (AGILE & COMPACT) ---
          g.player.isThrusting = false;
          if (g.jumpBufferTimer > 0 && g.coyoteTimer > 0) {
            g.player.vy = g.player.jumpForce;
            g.player.grounded = false;
            g.coyoteTimer = 0;
            g.jumpBufferTimer = 0;
            g.player.squash = 1.4;
            soundEngine.play('jump');
            spawnParticles(g.player.x + g.player.w / 2, g.player.y + g.player.h, 6, '#14b8a6');
          } else if (jumpPressed && !g.player.grounded && g.player.nanoAirJump && g.player.vy > -2) {
            // Nano Flutter Air Boost
            g.player.vy = -9.0;
            g.player.nanoAirJump = false;
            g.player.squash = 1.3;
            soundEngine.play('powerup');
            spawnParticles(g.player.x + g.player.w / 2, g.player.y + g.player.h, 10, '#2dd4bf');
            addFloatingText('NANO BOOST!', g.player.x + g.player.w / 2, g.player.y - 12, '#2dd4bf');
          }
          g.player.vy += WORLD.gravity;
        } else {
          // --- CLASSIC RUNNER MODE ---
          g.player.isThrusting = false;
          if (g.jumpBufferTimer > 0 && g.coyoteTimer > 0) {
            g.player.vy = g.player.jumpForce;
            g.player.grounded = false;
            g.coyoteTimer = 0;
            g.jumpBufferTimer = 0;
            g.player.squash = 1.35;
            soundEngine.play('jump');
            spawnParticles(g.player.x + g.player.w / 2, g.player.y + g.player.h, 6, '#e2e8f0');
          }
          g.player.vy += WORLD.gravity;
        }

        // Horizontal Collision
        g.player.x += g.player.vx;
        const allSolids: Platform[] = [...g.platforms, ...g.movingPlatforms];

        for (const p of allSolids) {
          if (
            g.player.x < p.x + p.w &&
            g.player.x + g.player.w > p.x &&
            g.player.y < p.y + p.h &&
            g.player.y + g.player.h > p.y
          ) {
            if (g.player.vx > 0) g.player.x = p.x - g.player.w;
            else if (g.player.vx < 0) g.player.x = p.x + p.w;
            g.player.vx = 0;
          }
        }

        // Vertical Collision (Supporting Ceiling & Floor Physics)
        g.player.y += g.player.vy;
        const wasGrounded = g.player.grounded;
        g.player.grounded = false;

        for (const p of allSolids) {
          if (
            g.player.x < p.x + p.w &&
            g.player.x + g.player.w > p.x &&
            g.player.y < p.y + p.h &&
            g.player.y + g.player.h > p.y
          ) {
            if (g.player.gravityDir === -1) {
              // Upside-down Ceiling Landing
              if (g.player.vy < 0) {
                g.player.y = p.y + p.h;
                g.player.vy = 0;
                g.player.grounded = true;
                if (!wasGrounded) g.player.squash = 0.75;
                if ('vx' in p && typeof (p as { vx: number }).vx === 'number') {
                  g.player.x += (p as { vx: number }).vx;
                }
              } else if (g.player.vy > 0) {
                g.player.y = p.y - g.player.h;
                g.player.vy = 0;
              }
            } else {
              // Normal Floor Landing
              if (g.player.vy > 0) {
                g.player.y = p.y - g.player.h;
                g.player.vy = 0;
                g.player.grounded = true;
                if (!wasGrounded) g.player.squash = 0.75;
                if ('vx' in p && typeof (p as { vx: number }).vx === 'number') {
                  g.player.x += (p as { vx: number }).vx;
                }
              } else if (g.player.vy < 0) {
                g.player.y = p.y + p.h;
                g.player.vy = 0;
              }
            }
          }
        }

        // Gamemode Portals
        g.portals.forEach((pt) => {
          if (
            g.player.x < pt.x + 32 &&
            g.player.x + g.player.w > pt.x &&
            g.player.y < pt.y + 48 &&
            g.player.y + g.player.h > pt.y
          ) {
            if (g.activeMode !== pt.targetMode) {
              applyPlayerMode(pt.targetMode);
              soundEngine.play('portal');
              const pCol =
                pt.targetMode === 'gravity'
                  ? '#d946ef'
                  : pt.targetMode === 'jetpack'
                  ? '#f59e0b'
                  : pt.targetMode === 'robot'
                  ? '#c084fc'
                  : pt.targetMode === 'nano'
                  ? '#14b8a6'
                  : '#4ade80';
              spawnParticles(pt.x + 16, pt.y + 24, 25, pCol);
              addFloatingText(`${pt.targetMode.toUpperCase()} SHIFT!`, pt.x + 16, pt.y - 14, pCol);
              if (pt.targetMode === 'nano' && onNanoTransform) {
                onNanoTransform();
              }
            }
          }
        });

        // Springs
        g.springs.forEach((sp) => {
          if (
            g.player.x < sp.x + sp.w &&
            g.player.x + g.player.w > sp.x &&
            g.player.y < sp.y + sp.h &&
            g.player.y + g.player.h > sp.y
          ) {
            const hitSpring =
              g.player.gravityDir === -1
                ? g.player.vy < 0 && g.player.y <= sp.y + sp.h + 14
                : g.player.vy > 0 && g.player.y + g.player.h - g.player.vy <= sp.y + 14;

            if (hitSpring) {
              if (g.player.gravityDir === -1) {
                g.player.y = sp.y + sp.h;
                g.player.vy = -sp.force;
              } else {
                g.player.y = sp.y - g.player.h;
                g.player.vy = sp.force;
              }
              g.player.grounded = false;
              g.player.squash = 1.55;
              soundEngine.play('spring');
              spawnParticles(sp.x + sp.w / 2, sp.y, 14, '#f59e0b');
              addFloatingText('BOUNCE!', sp.x + sp.w / 2, sp.y - 12, '#f59e0b');
            }
          }
        });

        // Squash Recovery
        g.player.squash += (1 - g.player.squash) * 0.15;

        // Spikes Hazard (with 4px forgiveness inset)
        for (const s of g.spikes) {
          const inset = 4;
          if (
            g.player.x < s.x + s.w - inset &&
            g.player.x + g.player.w > s.x + inset &&
            g.player.y < s.y + s.h &&
            g.player.y + g.player.h > s.y + inset
          ) {
            damagePlayer(false);
          }
        }

        // Pit Fall Check (instant kill on bottomless pit)
        if (g.player.y > canvas.height + 80) {
          damagePlayer(true);
        }

        // Enemies Update & Stomp Logic
        g.enemies.forEach((enemy) => {
          if (!enemy.alive) return;
          enemy.x += enemy.vx;
          if (enemy.x <= enemy.minX || enemy.x + enemy.w >= enemy.maxX) {
            enemy.vx *= -1;
          }

          if (
            g.player.x < enemy.x + enemy.w &&
            g.player.x + g.player.w > enemy.x &&
            g.player.y < enemy.y + enemy.h &&
            g.player.y + g.player.h > enemy.y
          ) {
            if (g.player.vy > 0 && g.player.y + g.player.h - g.player.vy <= enemy.y + 14) {
              enemy.alive = false;
              g.player.vy = g.activeMode === 'jetpack' ? -6 : g.activeMode === 'nano' ? -8.5 : -10;
              g.score += 200;
              setScore(g.score);
              soundEngine.play('stomp');
              spawnParticles(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, 14, '#f87171');
              addFloatingText('+200 STOMP!', enemy.x + enemy.w / 2, enemy.y - 12, '#f43f5e');
              if (onEnemyStomp) onEnemyStomp();
            } else {
              damagePlayer(false);
            }
          }
        });

        // Boss Logic (Level 5 Mecha, Level 10 Void, Level 15 Solar Colossus, Level 20 Omega Overlord)
        if (level.hasBoss && !isCustomPlaytest) {
          const arenaTrigger = level.hasBoss === 'omega' ? 2400 : level.hasBoss === 'colossus' ? 2300 : level.hasBoss === 'void' ? 2400 : 2650;
          if (g.player.x > arenaTrigger && !g.boss.active && g.boss.hp > 0) {
            g.boss.active = true;
            soundEngine.play('bossShoot');
          }

          if (g.boss.active && g.boss.hp > 0) {
            g.boss.timer++;

            if (g.boss.state === 'HOVER') {
              g.boss.x += g.boss.vx;
              const minBX = level.hasBoss === 'omega' ? 2600 : level.hasBoss === 'colossus' ? 2500 : level.hasBoss === 'void' ? 2600 : 2800;
              const maxBX = level.hasBoss === 'omega' ? 4100 : level.hasBoss === 'colossus' ? 3700 : level.hasBoss === 'void' ? 3600 : 3500;
              if (g.boss.x < minBX || g.boss.x > maxBX) g.boss.vx *= -1;

              g.boss.y = 180 + Math.sin(g.boss.timer * 0.05) * 45;

              g.boss.attackTimer++;
              const shootRate = level.hasBoss === 'omega' ? 45 : level.hasBoss === 'colossus' ? 55 : level.hasBoss === 'void' ? 65 : 85;
              if (g.boss.attackTimer > shootRate) {
                g.boss.attackTimer = 0;
                soundEngine.play('bossShoot');
                const angle = Math.atan2(g.player.y + 10 - g.boss.y, g.player.x + 10 - g.boss.x);
                const spd = level.hasBoss === 'omega' ? 5.8 : level.hasBoss === 'colossus' ? 5.2 : level.hasBoss === 'void' ? 4.8 : 4.2;
                g.boss.projectiles.push({
                  x: g.boss.x + g.boss.w / 2,
                  y: g.boss.y + g.boss.h / 2,
                  vx: Math.cos(angle) * spd,
                  vy: Math.sin(angle) * spd,
                  r: level.hasBoss === 'omega' ? 12 : level.hasBoss === 'colossus' ? 10 : 8,
                  color: level.hasBoss === 'omega' ? '#e11d48' : level.hasBoss === 'colossus' ? '#f59e0b' : undefined,
                });
              }

              const hoverDuration = level.hasBoss === 'omega' ? 240 : level.hasBoss === 'colossus' ? 260 : 300;
              if (g.boss.timer > hoverDuration) {
                g.boss.state = 'VULNERABLE';
                g.boss.timer = 0;
              }
            } else if (g.boss.state === 'VULNERABLE') {
              g.boss.y = 310;
              if (g.boss.timer > 180) {
                g.boss.state = 'HOVER';
                g.boss.timer = 0;
              }
            }

            // Projectiles
            g.boss.projectiles.forEach((proj, pIdx) => {
              proj.x += proj.vx;
              proj.y += proj.vy;
              const dist = Math.hypot(g.player.x + g.player.w / 2 - proj.x, g.player.y + g.player.h / 2 - proj.y);
              if (dist < proj.r + g.player.w / 2) {
                if (g.invulnerableTimer <= 0) {
                  damagePlayer(false);
                }
              }
              if (proj.x < 2200 || proj.x > 4200 || proj.y > 450 || proj.y < 0) {
                g.boss.projectiles.splice(pIdx, 1);
              }
            });

            // Stomp on Boss Core with 25 grace frames of invincibility
            if (
              g.player.x < g.boss.x + g.boss.w &&
              g.player.x + g.player.w > g.boss.x &&
              g.player.y < g.boss.y + g.boss.h &&
              g.player.y + g.player.h > g.boss.y
            ) {
              if (g.boss.state === 'VULNERABLE' && g.player.vy > 0 && g.player.y + g.player.h - g.player.vy <= g.boss.y + 26) {
                g.boss.hp--;
                g.score += isHardMode ? 2500 : 1500;
                setScore(g.score);
                g.player.vy = -13;
                g.invulnerableTimer = 25; // 25 full frames of grace invulnerability after damaging the boss
                soundEngine.play('bossHit');
                spawnParticles(g.boss.x + g.boss.w / 2, g.boss.y + g.boss.h / 2, 35, '#fb7185');
                addFloatingText('CRITICAL HIT! -1 HP', g.boss.x + g.boss.w / 2, g.boss.y - 16, '#ef4444');
                g.shake = 8;

                // Clear nearby projectiles on successful boss stomp
                g.boss.projectiles = g.boss.projectiles.filter(
                  (p) => Math.hypot(p.x - (g.boss.x + g.boss.w / 2), p.y - (g.boss.y + g.boss.h / 2)) > 150
                );

                if (g.boss.hp <= 0) {
                  g.boss.active = false;
                  spawnParticles(g.boss.x + g.boss.w / 2, g.boss.y + g.boss.h / 2, 70, '#fbbf24');
                  addFloatingText('BOSS OVERTHROWN!', g.boss.x + g.boss.w / 2, g.boss.y - 20, '#fbbf24');
                } else {
                  g.boss.state = 'HOVER';
                  g.boss.timer = 0;
                  g.boss.attackTimer = -20;
                }
              } else {
                if (g.invulnerableTimer <= 0) {
                  damagePlayer(false);
                }
              }
            }
          }
        }

        // Coins Pickup
        g.coins.forEach((c) => {
          if (c.collected) return;
          const dist = Math.hypot(g.player.x + g.player.w / 2 - c.x, g.player.y + g.player.h / 2 - c.y);
          if (dist < 8 + g.player.w / 2) {
            c.collected = true;
            g.score += 100;
            g.coinsCollected++;
            setScore(g.score);
            setCollectedCoinsCount(g.coinsCollected);
            soundEngine.play('coin');
            spawnParticles(c.x, c.y, 8, '#fbbf24');
            addFloatingText('+100', c.x, c.y - 12, '#fbbf24');
          }
        });

        // Goal Reach
        if (
          g.player.x < g.goal.x + g.goal.w &&
          g.player.x + g.player.w > g.goal.x &&
          g.player.y < g.goal.y + g.goal.h &&
          g.player.y + g.player.h > g.goal.y
        ) {
          const bossDefeated = !level.hasBoss || g.boss.hp <= 0 || isCustomPlaytest;
          if (bossDefeated) {
            g.gameState = 'WIN';
            setGameState('WIN');
            soundEngine.play('win');
            spawnParticles(g.goal.x + 10, g.goal.y + 20, 40, '#34d399');

            // Calculate stars (3 stars = all coins + under 45s)
            const totalCoins = level.coins.length;
            const gotAllCoins = totalCoins === 0 || g.coinsCollected >= totalCoins;
            const speedBonus = g.elapsedTime <= 45;
            let stars = 1;
            if (gotAllCoins) stars++;
            if (speedBonus) stars++;

            if (onLevelComplete && level.id) {
              onLevelComplete({
                levelId: level.id,
                score: g.score,
                coins: g.coinsCollected,
                timeSec: g.elapsedTime,
                stars,
              });
            }
          }
        }

        // Update Particles
        g.particles.forEach((p, idx) => {
          p.x += p.vx;
          p.y += p.vy;
          p.alpha -= p.decay;
          if (p.alpha <= 0) g.particles.splice(idx, 1);
        });

        // Update Floating Combat Texts
        for (let i = g.floatingTexts.length - 1; i >= 0; i--) {
          const ft = g.floatingTexts[i];
          ft.y += ft.vy;
          ft.alpha -= 0.024;
          ft.scale = Math.max(0.85, ft.scale - 0.008);
          if (ft.alpha <= 0) {
            g.floatingTexts.splice(i, 1);
          }
        }

        // Camera Tracking
        let targetCamX = g.player.x - canvas.width / 3;
        if (level.hasBoss && g.player.x > 2300 && !isCustomPlaytest) {
          targetCamX = 2800;
        }
        g.cameraX += (targetCamX - g.cameraX) * 0.1;
        g.cameraX = Math.max(0, Math.min(g.cameraX, WORLD.width - canvas.width));

        // Screen Shake Damping
        if (g.shake > 0) g.shake *= 0.9;
        if (g.shake < 0.1) g.shake = 0;
      }

      // 2. RENDER STAGE
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      if (g.shake > 0) {
        ctx.translate((Math.random() - 0.5) * g.shake, (Math.random() - 0.5) * g.shake);
      }

      // Parallax Sky & Background
      drawSkyAndParallax(ctx, canvas.width, canvas.height, level.worldWidth, level.theme, g.cameraX);

      // Speed lines at high horizontal sprint velocity
      drawSpeedLines(ctx, canvas.width, canvas.height, Math.abs(g.player.vx) / g.player.speed, g.player.facing);

      // World Matrix
      ctx.save();
      ctx.translate(-g.cameraX, 0);

      drawPlatforms(ctx, g.platforms, level.theme);
      drawMovingPlatforms(ctx, g.movingPlatforms);
      drawPortals(ctx, g.portals);
      drawSprings(ctx, g.springs);
      drawSpikes(ctx, g.spikes);
      drawCoins(ctx, g.coins);
      drawEnemies(ctx, g.enemies);
      drawGoal(ctx, g.goal, Boolean(level.hasBoss && g.boss.hp > 0 && !isCustomPlaytest));

      if (level.hasBoss && !isCustomPlaytest) {
        drawBoss(ctx, g.boss);
      }

      if (g.gameState !== 'GAMEOVER') {
        const isBlinking = g.invulnerableTimer > 0 && Math.floor(g.invulnerableTimer / 4) % 2 === 0;
        if (!isBlinking) {
          drawPlayer(
            ctx,
            g.player.x + g.player.w / 2,
            g.player.y + g.player.h,
            g.player.facing,
            g.player.squash,
            playerCustom,
            g.activeMode,
            g.player.isThrusting,
            g.player.gravityDir
          );
        }
      }

      drawParticles(ctx, g.particles);
      drawFloatingTexts(ctx, g.floatingTexts);

      ctx.restore(); // Restore World Matrix
      ctx.restore(); // Restore Camera Shake

      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [level, playerCustom, isCustomPlaytest, touchControls, onLevelComplete, onEnemyStomp, onNanoTransform]);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const toggleSound = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    soundEngine.setMuted(nextMuted);
  };

  return (
    <div
      ref={containerRef}
      id="game-viewport-container"
      className="relative flex flex-col items-center justify-center w-full max-w-5xl mx-auto rounded-2xl overflow-hidden bg-slate-950 border-2 border-slate-800 shadow-2xl shadow-cyan-950/40 p-2 sm:p-4"
    >
      {/* Top Header Controls */}
      <div className="w-full flex items-center justify-between px-2 sm:px-4 py-2 bg-slate-900/90 backdrop-blur border border-slate-800 rounded-xl mb-2 text-xs sm:text-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={onExit}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold transition border border-slate-700"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Back</span>
          </button>
          <div>
            <span className="font-extrabold text-cyan-400 mr-2 tracking-wide font-display">
              {level.name}
            </span>
            <span
              className="px-2 py-0.5 rounded text-[10px] font-bold text-white uppercase tracking-wider"
              style={{ backgroundColor: level.badgeColor || '#0284c7' }}
            >
              {level.difficulty}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Energy Shield / Life Total Indicator */}
          <div className="flex items-center gap-1 bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-700">
            <span className="text-[11px] text-slate-400 font-semibold hidden sm:inline mr-1">SHIELD:</span>
            {[1, 2].map((i) => (
              <Shield
                key={i}
                className={`w-4 h-4 transition-colors ${
                  shields >= i ? 'text-cyan-400 fill-cyan-400' : 'text-slate-600'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-amber-400 font-bold bg-amber-950/40 px-2.5 py-1 rounded-lg border border-amber-800/40">
            <Coins className="w-4 h-4" />
            <span>{collectedCoinsCount}</span>
          </div>
          <div className="flex items-center gap-1.5 text-cyan-400 font-bold bg-cyan-950/40 px-2.5 py-1 rounded-lg border border-cyan-800/40">
            <Sparkles className="w-4 h-4" />
            <span>★ {score}</span>
          </div>
          <button
            onClick={toggleSound}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>
          <button
            onClick={toggleFullscreen}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition hidden sm:block"
            title="Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Canvas Area */}
      <div className="relative w-full aspect-[16/9] max-h-[500px] rounded-xl overflow-hidden border border-slate-800 shadow-inner bg-slate-950 flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={800}
          height={450}
          className="w-full h-full object-contain"
        />

        {/* In-Game Active Mode HUD Pill */}
        <div className="absolute top-3 left-3 flex items-center gap-2 pointer-events-none">
          <div
            className={`px-3 py-1 rounded-full text-xs font-extrabold flex items-center gap-1.5 shadow-lg border backdrop-blur-md ${
              activeGamemode === 'gravity'
                ? 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/50 shadow-fuchsia-500/10'
                : activeGamemode === 'jetpack'
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-amber-500/10'
                : activeGamemode === 'robot'
                ? 'bg-purple-500/20 text-purple-300 border-purple-500/50 shadow-purple-500/10'
                : activeGamemode === 'nano'
                ? 'bg-teal-500/20 text-teal-300 border-teal-500/50 shadow-teal-500/10'
                : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-emerald-500/10'
            }`}
          >
            <span className="animate-pulse">●</span>
            <span>
              {activeGamemode === 'gravity'
                ? '🌌 QUANTUM GRAVITY'
                : activeGamemode === 'jetpack'
                ? '🚀 JETPACK FLIGHT'
                : activeGamemode === 'robot'
                ? '🤖 CYBER ROBOT'
                : activeGamemode === 'nano'
                ? '✨ NANO RUNNER'
                : '🚶 CLASSIC RUNNER'}
            </span>
          </div>

          {checkpointActive && (
            <div className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 backdrop-blur-md">
              🚩 Checkpoint Saved
            </div>
          )}
        </div>

        {/* In-Game Boss Health Bar Overlay */}
        {level.hasBoss && !isCustomPlaytest && gameRef.current.boss.active && gameRef.current.boss.hp > 0 && (
          <div className="absolute top-3 inset-x-0 mx-auto w-64 sm:w-80 bg-slate-950/90 border border-slate-700 rounded-xl p-2.5 backdrop-blur-md shadow-2xl text-center pointer-events-none">
            <div className="flex justify-between items-center text-xs font-bold mb-1">
              <span className="text-amber-400 font-display">{gameRef.current.boss.name}</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                  gameRef.current.boss.state === 'VULNERABLE'
                    ? 'bg-rose-600 text-white animate-bounce'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {gameRef.current.boss.state === 'VULNERABLE' ? '⚡ STOMP CORE!' : '🛡️ SHIELDED'}
              </span>
            </div>
            <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden border border-slate-700">
              <div
                className={`h-full transition-all duration-200 ${
                  gameRef.current.boss.state === 'VULNERABLE' ? 'bg-cyan-400' : 'bg-amber-500'
                }`}
                style={{
                  width: `${(gameRef.current.boss.hp / gameRef.current.boss.maxHp) * 100}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* PAUSE OVERLAY */}
        {gameState === 'PAUSED' && (
          <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-center p-6 z-20">
            <h2 className="text-3xl font-black text-white font-display mb-2">GAME PAUSED</h2>
            <p className="text-slate-400 text-sm mb-6">Take a breather, Pilot!</p>
            <div className="flex flex-col gap-3 w-48">
              <button
                onClick={() => {
                  gameRef.current.gameState = 'PLAY';
                  setGameState('PLAY');
                }}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold transition shadow-lg shadow-cyan-600/30"
              >
                <Play className="w-4 h-4" /> Resume
              </button>
              <button
                onClick={() => initLevel(false)}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold transition border border-slate-700"
              >
                <RotateCcw className="w-4 h-4" /> Restart (R)
              </button>
              <button
                onClick={onExit}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold transition border border-slate-800"
              >
                <ArrowLeft className="w-4 h-4" /> Exit
              </button>
            </div>
          </div>
        )}

        {/* GAME OVER MODAL */}
        {gameState === 'GAMEOVER' && (
          <div className="absolute inset-0 bg-rose-950/85 backdrop-blur-md flex flex-col items-center justify-center p-6 z-20 animate-in fade-in zoom-in duration-200">
            <div className="w-16 h-16 rounded-2xl bg-rose-900/60 border border-rose-500/50 flex items-center justify-center text-rose-300 mb-3 shadow-lg shadow-rose-900/50">
              <RotateCcw className="w-8 h-8" />
            </div>
            <h2 className="text-3xl font-black text-white font-display mb-1 tracking-wide">MISSION FAILED</h2>
            <p className="text-rose-200 text-sm mb-6">Take another shot — victory awaits!</p>
            <div className="flex items-center gap-3">
              {checkpointActive && (
                <button
                  onClick={() => initLevel(true)}
                  className="flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition shadow-lg shadow-emerald-600/40 text-sm font-display"
                >
                  <RotateCcw className="w-4 h-4" /> Resume at Checkpoint
                </button>
              )}
              <button
                onClick={() => initLevel(false)}
                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold transition shadow-lg shadow-rose-600/40 text-sm"
              >
                <RotateCcw className="w-4 h-4" /> Restart Level (R)
              </button>
              <button
                onClick={onExit}
                className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold transition border border-slate-700 text-sm"
              >
                Level Select
              </button>
            </div>
          </div>
        )}

        {/* WIN / STAGE CLEARED MODAL */}
        {gameState === 'WIN' && (
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 z-20 animate-in fade-in zoom-in duration-200">
            <div className="w-16 h-16 rounded-2xl bg-emerald-900/60 border border-emerald-500/50 flex items-center justify-center text-emerald-300 mb-3 shadow-lg shadow-emerald-900/50">
              <Sparkles className="w-8 h-8" />
            </div>
            <h2 className="text-3xl font-black text-white font-display mb-1 tracking-wide">
              {isCustomPlaytest ? 'CUSTOM LEVEL CLEARED!' : 'STAGE CLEARED!'}
            </h2>
            <p className="text-emerald-300 text-sm mb-4">
              {level.hasBoss
                ? `${
                    level.hasBoss === 'omega'
                      ? 'Omega Overlord'
                      : level.hasBoss === 'colossus'
                      ? 'Solar Colossus'
                      : level.hasBoss === 'void'
                      ? 'Void Emperor'
                      : 'Mecha Titan'
                  } Overthrown!`
                : 'Flawless run, Pilot!'}
            </p>

            <div className="grid grid-cols-3 gap-3 bg-slate-900/80 p-3 rounded-xl border border-slate-800 mb-6 text-center text-xs">
              <div>
                <span className="text-slate-400 block mb-0.5">Score</span>
                <span className="text-amber-400 font-extrabold text-base">{score}</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Coins</span>
                <span className="text-amber-300 font-extrabold text-base">
                  {collectedCoinsCount} / {level.coins.length}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Time</span>
                <span className="text-cyan-400 font-extrabold text-base">{elapsedTime}s</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {onNextLevel && !isCustomPlaytest ? (
                <button
                  onClick={onNextLevel}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition shadow-lg shadow-emerald-600/40 text-sm font-display"
                >
                  Next Level <ArrowLeft className="w-4 h-4 rotate-180" />
                </button>
              ) : (
                <button
                  onClick={onExit}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold transition shadow-lg shadow-cyan-600/40 text-sm"
                >
                  Level Select
                </button>
              )}
              <button
                onClick={() => initLevel(false)}
                className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold transition border border-slate-700 text-sm"
              >
                Replay (R)
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Virtual Mobile & On-Screen Touch Controls */}
      <div className="w-full flex items-center justify-between mt-3 px-2 sm:px-4 py-2 bg-slate-900/60 rounded-xl border border-slate-800 text-slate-400 text-xs">
        {/* Left Directional Virtual Controls */}
        <div className="flex items-center gap-2">
          <button
            onPointerDown={() => setTouchControls((t) => ({ ...t, left: true }))}
            onPointerUp={() => setTouchControls((t) => ({ ...t, left: false }))}
            onPointerLeave={() => setTouchControls((t) => ({ ...t, left: false }))}
            className="w-12 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 active:bg-cyan-600 active:text-white border border-slate-700 flex items-center justify-center font-bold text-base transition select-none touch-none"
            aria-label="Move Left"
          >
            ◀ A
          </button>
          <button
            onPointerDown={() => setTouchControls((t) => ({ ...t, right: true }))}
            onPointerUp={() => setTouchControls((t) => ({ ...t, right: false }))}
            onPointerLeave={() => setTouchControls((t) => ({ ...t, right: false }))}
            className="w-12 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 active:bg-cyan-600 active:text-white border border-slate-700 flex items-center justify-center font-bold text-base transition select-none touch-none"
            aria-label="Move Right"
          >
            D ▶
          </button>
        </div>

        {/* Center Keyboard Shortcuts Guide */}
        <div className="hidden md:flex items-center gap-4 text-[11px] text-slate-400">
          <span>
            Move: <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-slate-200">A</kbd> / <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-slate-200">D</kbd>
          </span>
          <span>
            Jump / Action: <kbd className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-slate-200">Space / W</kbd>
          </span>
          <span>
            Restart: <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-slate-200">R</kbd>
          </span>
          <span>
            Pause: <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-slate-200">Esc</kbd>
          </span>
        </div>

        {/* Right Action / Jump / Fly Button */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (gameState === 'PLAY') {
                gameRef.current.gameState = 'PAUSED';
                setGameState('PAUSED');
              } else if (gameState === 'PAUSED') {
                gameRef.current.gameState = 'PLAY';
                setGameState('PLAY');
              }
            }}
            className="w-10 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center justify-center text-slate-300 font-bold transition"
            title="Pause"
          >
            <Pause className="w-4 h-4" />
          </button>

          <button
            onPointerDown={() => setTouchControls((t) => ({ ...t, action: true }))}
            onPointerUp={() => setTouchControls((t) => ({ ...t, action: false }))}
            onPointerLeave={() => setTouchControls((t) => ({ ...t, action: false }))}
            className={`h-11 px-5 rounded-xl border flex items-center justify-center font-extrabold text-xs tracking-wider transition select-none touch-none shadow-lg ${
              activeGamemode === 'jetpack'
                ? 'bg-amber-600 active:bg-amber-500 text-white border-amber-400 shadow-amber-600/30'
                : activeGamemode === 'robot'
                ? 'bg-purple-600 active:bg-purple-500 text-white border-purple-400 shadow-purple-600/30'
                : activeGamemode === 'nano'
                ? 'bg-teal-600 active:bg-teal-500 text-white border-teal-400 shadow-teal-600/30'
                : 'bg-cyan-600 active:bg-cyan-500 text-white border-cyan-400 shadow-cyan-600/30'
            }`}
            aria-label="Jump or Fly"
          >
            {activeGamemode === 'jetpack'
              ? '🚀 FLY'
              : activeGamemode === 'robot'
              ? '🤖 ROCKET JUMP'
              : activeGamemode === 'nano'
              ? '✨ NANO LEAP'
              : '⬆ JUMP'}
          </button>
        </div>
      </div>
    </div>
  );
};
