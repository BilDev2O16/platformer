import { Boss, Enemy, GameMode, Goal, Particle, Platform, PlayerCustom, Portal, Spike, Spring, ThemeColors } from '../types';

export function drawSkyAndParallax(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  worldWidth: number,
  theme: ThemeColors,
  camX: number
) {
  const time = performance.now() * 0.001;

  // 1. Sky Multi-stop Linear Gradient
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, theme.skyTop || '#0f172a');
  grad.addColorStop(0.55, theme.skyBottom || '#1e293b');
  grad.addColorStop(1, theme.platColor || '#090d16');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // 2. Theme Grid / Synthwave Horizons (for cyber / neon / hyperdrive / omega)
  if (theme.gridColor) {
    ctx.strokeStyle = theme.gridColor;
    ctx.lineWidth = 1;
    const gridOffsetY = 240;
    // Perspective horizontal grid lines
    for (let y = gridOffsetY; y < height; y += (y - gridOffsetY) * 0.35 + 8) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    // Vertical perspective lines
    const gridSpacing = 48;
    const scrollX = (camX * 0.2) % gridSpacing;
    for (let x = -gridSpacing; x < width + gridSpacing; x += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(x - scrollX, gridOffsetY);
      ctx.lineTo(x - scrollX + (x - width / 2) * 0.8, height);
      ctx.stroke();
    }
  }

  // 3. Aurora Borealis shimmering light curtains (for aurora themes)
  if (theme.skyTop.includes('022c22') || theme.platTop === '#34d399') {
    ctx.save();
    for (let layer = 0; layer < 3; layer++) {
      const aGrad = ctx.createLinearGradient(0, 20, 0, 220);
      aGrad.addColorStop(0, 'rgba(52, 211, 153, 0)');
      aGrad.addColorStop(0.5, layer === 0 ? 'rgba(52, 211, 153, 0.18)' : layer === 1 ? 'rgba(168, 85, 247, 0.14)' : 'rgba(56, 189, 248, 0.12)');
      aGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = aGrad;

      ctx.beginPath();
      ctx.moveTo(0, 60);
      for (let x = 0; x <= width + 40; x += 40) {
        const waveY = 80 + Math.sin(time * 1.5 + x * 0.008 + layer * 1.8) * 30 + Math.cos(time * 0.8 + x * 0.015) * 15;
        ctx.lineTo(x, waveY);
      }
      ctx.lineTo(width, 240);
      ctx.lineTo(0, 240);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // 4. Distant Stars & Twinkling Celestial Dust
  for (let i = 0; i < 28; i++) {
    const sx = ((i * 140 - camX * 0.04) % (worldWidth + 500) + (worldWidth + 500)) % (worldWidth + 500);
    if (sx > width + 40) continue;
    const sy = 15 + ((i * 47) % (height * 0.55));
    const twinkle = 0.3 + Math.sin(time * 3 + i) * 0.25;
    ctx.fillStyle = `rgba(255, 255, 255, ${twinkle})`;
    const size = i % 5 === 0 ? 3 : 1.8;
    ctx.fillRect(sx, sy, size, size);

    // Cross glint for larger stars
    if (i % 6 === 0) {
      ctx.fillStyle = theme.platTop || '#38bdf8';
      ctx.fillRect(sx - 1, sy, 3, 1);
      ctx.fillRect(sx, sy - 1, 1, 3);
    }
  }

  // 5. Parallax Nebulas & Clouds
  ctx.fillStyle = theme.cloudColor || 'rgba(255,255,255,0.4)';
  for (let i = 0; i < 9; i++) {
    const cx = ((i * 380 - camX * 0.15) % (worldWidth + 600)) - 100;
    const cy = 35 + (i % 4) * 32;
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.arc(cx + 28, cy - 12, 42, 0, Math.PI * 2);
    ctx.arc(cx + 62, cy, 28, 0, Math.PI * 2);
    ctx.fill();
  }

  // 6. Distant Mountain / High-Tech Skyline Layer (Back)
  ctx.fillStyle = theme.hillColor ? `${theme.hillColor}88` : 'rgba(51, 65, 85, 0.5)';
  ctx.beginPath();
  ctx.moveTo(-50, height);
  for (let i = 0; i < 28; i++) {
    const hx = i * 180 - camX * 0.22;
    const peakY = 240 + (i % 5) * 26;
    ctx.lineTo(hx, 370);
    ctx.lineTo(hx + 90, peakY);
    ctx.lineTo(hx + 180, 370);
  }
  ctx.lineTo(width + 200, height);
  ctx.fill();

  // 7. Parallax Fore-Hills with subtle crest glow (Front)
  ctx.fillStyle = theme.hillColor || '#334155';
  ctx.beginPath();
  ctx.moveTo(-100, height);
  for (let i = 0; i < 24; i++) {
    const hx = i * 240 - camX * 0.35;
    const peakY = 265 + (i % 4) * 22;
    ctx.lineTo(hx, 380);
    ctx.lineTo(hx + 120, peakY);
    ctx.lineTo(hx + 240, 380);
  }
  ctx.lineTo(worldWidth + 400, height);
  ctx.fill();

  // Subtle Crest Line
  ctx.strokeStyle = theme.glowColor || 'rgba(56, 189, 248, 0.3)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 24; i++) {
    const hx = i * 240 - camX * 0.35;
    const peakY = 265 + (i % 4) * 22;
    if (i === 0) ctx.moveTo(hx, 380);
    else ctx.lineTo(hx, 380);
    ctx.lineTo(hx + 120, peakY);
    ctx.lineTo(hx + 240, 380);
  }
  ctx.stroke();
}

export function drawPlatforms(ctx: CanvasRenderingContext2D, platforms: Platform[], theme: ThemeColors) {
  platforms.forEach((p) => {
    // 1. Platform Body Gradient
    const pGrad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
    pGrad.addColorStop(0, theme.platColor || '#1e293b');
    pGrad.addColorStop(1, '#090d16');
    ctx.fillStyle = pGrad;
    ctx.fillRect(p.x, p.y, p.w, p.h);

    // 2. Bevel Top Laser Beam Highlight
    ctx.fillStyle = theme.platTop || '#38bdf8';
    ctx.fillRect(p.x, p.y, p.w, 4);

    // 3. Soft Top Surface Glow
    if (theme.glowColor) {
      ctx.fillStyle = theme.glowColor;
      ctx.fillRect(p.x, p.y + 4, p.w, 3);
    }

    // 4. Outer Crisp Border
    ctx.strokeStyle = theme.platBorder || '#0284c7';
    ctx.lineWidth = 2;
    ctx.strokeRect(p.x, p.y, p.w, p.h);

    // 5. Tech Rivets on Wide Platforms
    if (p.w >= 80 && p.h >= 30) {
      ctx.fillStyle = theme.platBorder || '#0284c7';
      ctx.fillRect(p.x + 8, p.y + 12, 3, 3);
      ctx.fillRect(p.x + p.w - 11, p.y + 12, 3, 3);
    }
  });
}

export function drawMovingPlatforms(
  ctx: CanvasRenderingContext2D,
  movingPlatforms: Array<Platform & { vx: number; minX: number; maxX: number }>
) {
  movingPlatforms.forEach((mp) => {
    // Guideline rail
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(mp.minX, mp.y + mp.h / 2);
    ctx.lineTo(mp.maxX, mp.y + mp.h / 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Platform Body
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(mp.x, mp.y, mp.w, mp.h, 4);
    ctx.fill();

    // Top Neon Beam
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(mp.x, mp.y, mp.w, 4);

    // Side thruster lights
    ctx.fillStyle = mp.vx > 0 ? '#38bdf8' : '#f43f5e';
    ctx.fillRect(mp.x + 4, mp.y + 7, 4, 4);
    ctx.fillRect(mp.x + mp.w - 8, mp.y + 7, 4, 4);

    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(mp.x, mp.y, mp.w, mp.h);
  });
}

export function drawPortals(ctx: CanvasRenderingContext2D, portals: Portal[]) {
  const time = performance.now() * 0.005;
  portals.forEach((pt) => {
    const isJet = pt.targetMode === 'jetpack';
    const isRob = pt.targetMode === 'robot';
    const isNano = pt.targetMode === 'nano';
    const isGrav = pt.targetMode === 'gravity';
    const pCol = isGrav
      ? '#d946ef'
      : isJet
      ? '#f59e0b'
      : isRob
      ? '#c084fc'
      : isNano
      ? '#14b8a6'
      : '#4ade80';

    ctx.save();
    ctx.translate(pt.x + 16, pt.y + 24);

    // Outer rotating energy pulse
    ctx.strokeStyle = pCol;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 16 + Math.sin(time * 2) * 2, 24 + Math.cos(time * 2) * 2, isGrav ? time : 0, 0, Math.PI * 2);
    ctx.stroke();

    // In gravity portal: secondary cross-orbiting ring
    if (isGrav) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 12, -time * 1.5, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Inner swirling vortex
    ctx.fillStyle = pCol;
    ctx.globalAlpha = 0.35 + Math.sin(time * 3) * 0.15;
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 18, isGrav ? -time * 0.5 : 0, 0, Math.PI * 2);
    ctx.fill();

    // Core icon label
    ctx.globalAlpha = 1.0;
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 8px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(isGrav ? 'GRAV' : isJet ? 'FLY' : isRob ? 'BOT' : isNano ? 'NANO' : 'RUN', 0, 0);

    ctx.restore();
  });
}

export function drawSprings(ctx: CanvasRenderingContext2D, springs: Spring[]) {
  springs.forEach((sp) => {
    // Metal base
    ctx.fillStyle = '#475569';
    ctx.fillRect(sp.x, sp.y + 6, sp.w, sp.h - 6);

    // Bouncy coil/top pad
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.roundRect(sp.x + 2, sp.y, sp.w - 4, 6, 3);
    ctx.fill();

    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 1;
    ctx.strokeRect(sp.x + 2, sp.y, sp.w - 4, 6);
  });
}

export function drawSpikes(ctx: CanvasRenderingContext2D, spikes: Spike[]) {
  spikes.forEach((s) => {
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    const count = Math.max(1, Math.floor(s.w / 12));
    const step = s.w / count;
    for (let i = 0; i < count; i++) {
      ctx.moveTo(s.x + i * step, s.y + s.h);
      ctx.lineTo(s.x + i * step + step / 2, s.y);
      ctx.lineTo(s.x + (i + 1) * step, s.y + s.h);
    }
    ctx.fill();

    // Red warning tip
    ctx.fillStyle = '#ef4444';
    for (let i = 0; i < count; i++) {
      ctx.beginPath();
      ctx.moveTo(s.x + i * step + step / 2 - 2, s.y + 4);
      ctx.lineTo(s.x + i * step + step / 2, s.y);
      ctx.lineTo(s.x + i * step + step / 2 + 2, s.y + 4);
      ctx.fill();
    }
  });
}

export function drawCoins(ctx: CanvasRenderingContext2D, coins: Array<{ x: number; y: number; collected?: boolean }>) {
  const time = performance.now() * 0.005;
  coins.forEach((c) => {
    if (c.collected) return;
    const bob = Math.sin(time * 2 + c.x * 0.05) * 4;
    const scaleX = Math.abs(Math.cos(time * 3 + c.x * 0.1));

    ctx.save();
    ctx.translate(c.x, c.y + bob);
    ctx.scale(scaleX, 1);

    // Gold Outer
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();

    // Inner bright center
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();

    // Coin border
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  });
}

export function drawEnemies(ctx: CanvasRenderingContext2D, enemies: Enemy[]) {
  enemies.forEach((e) => {
    if (e.alive === false) return;
    ctx.save();

    // Enemy Cyber Slime / Droid Body
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.roundRect(e.x, e.y, e.w, e.h, 6);
    ctx.fill();

    // Top metal crest
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(e.x + 2, e.y, e.w - 4, 4);

    // Eyes
    ctx.fillStyle = '#ffffff';
    const lookOffset = e.vx > 0 ? 3 : -3;
    ctx.fillRect(e.x + 4 + lookOffset, e.y + 6, 5, 7);
    ctx.fillRect(e.x + 15 + lookOffset, e.y + 6, 5, 7);

    // Pupils
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(e.x + 5 + lookOffset, e.y + 8, 3, 5);
    ctx.fillRect(e.x + 16 + lookOffset, e.y + 8, 3, 5);

    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(e.x, e.y, e.w, e.h);

    ctx.restore();
  });
}

export function drawGoal(ctx: CanvasRenderingContext2D, goal: Goal, isLocked: boolean) {
  if (!goal || !goal.x) return;

  // Pole
  ctx.fillStyle = '#64748b';
  ctx.fillRect(goal.x, goal.y, 6, goal.h);

  // Top Light Bulb
  ctx.fillStyle = isLocked ? '#f43f5e' : '#34d399';
  ctx.beginPath();
  ctx.arc(goal.x + 3, goal.y, 6, 0, Math.PI * 2);
  ctx.fill();

  // Flag Banner
  const time = performance.now() * 0.006;
  const flutter = Math.sin(time) * 4;

  ctx.fillStyle = isLocked ? '#64748b' : '#10b981';
  ctx.beginPath();
  ctx.moveTo(goal.x + 6, goal.y + 10);
  ctx.lineTo(goal.x + 46 + flutter, goal.y + 26);
  ctx.lineTo(goal.x + 6, goal.y + 44);
  ctx.closePath();
  ctx.fill();

  // Star symbol on flag
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('★', goal.x + 14, goal.y + 30);
}

export function drawBoss(ctx: CanvasRenderingContext2D, boss: Boss) {
  if (!boss.active || boss.hp <= 0) return;

  const isVuln = boss.state === 'VULNERABLE';
  const isOmega = boss.name.includes('OMEGA') || boss.type === 'omega';
  const isVoid = boss.name.includes('VOID') || boss.type === 'void';
  const isSolar = boss.name.includes('SOLAR') || boss.name.includes('COLOSSUS') || boss.type === 'colossus';

  // 1. Boss Body Gradient
  const bGrad = ctx.createLinearGradient(boss.x, boss.y, boss.x, boss.y + boss.h);
  if (isVuln) {
    bGrad.addColorStop(0, '#38bdf8');
    bGrad.addColorStop(1, '#0284c7');
  } else if (isOmega) {
    bGrad.addColorStop(0, '#450a0a');
    bGrad.addColorStop(0.5, '#180828');
    bGrad.addColorStop(1, '#090514');
  } else if (isSolar) {
    bGrad.addColorStop(0, '#b45309');
    bGrad.addColorStop(1, '#451a03');
  } else if (isVoid) {
    bGrad.addColorStop(0, '#3b0764');
    bGrad.addColorStop(1, '#090514');
  } else {
    bGrad.addColorStop(0, '#1e293b');
    bGrad.addColorStop(1, '#0f172a');
  }
  ctx.fillStyle = bGrad;
  ctx.beginPath();
  ctx.roundRect(boss.x, boss.y, boss.w, boss.h, 12);
  ctx.fill();

  // 2. Shield / Core Glow Aura
  ctx.strokeStyle = isVuln
    ? '#38bdf8'
    : isOmega
    ? '#e11d48'
    : isSolar
    ? '#fbbf24'
    : isVoid
    ? '#fb7185'
    : '#d946ef';
  ctx.lineWidth = 3.5;
  ctx.strokeRect(boss.x, boss.y, boss.w, boss.h);

  // 3. Stompable Core Weakspot (on top)
  ctx.fillStyle = isVuln ? '#ef4444' : '#475569';
  ctx.beginPath();
  ctx.roundRect(boss.x + boss.w / 2 - 18, boss.y - 10, 36, 12, 4);
  ctx.fill();
  if (isVuln) {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIT!', boss.x + boss.w / 2, boss.y - 1);
  }

  // 4. Glowing Cyber Visor / Eyes
  ctx.fillStyle = isVuln ? '#ffffff' : isOmega ? '#ef4444' : isSolar ? '#fde047' : '#f43f5e';
  ctx.fillRect(boss.x + 14, boss.y + 20, 16, 8);
  ctx.fillRect(boss.x + boss.w - 30, boss.y + 20, 16, 8);

  // 5. Crown / Horns / Solar Wings / Omega Dark Wings
  if (isOmega) {
    // Omega Dual Scythe Energy Wings
    ctx.fillStyle = '#e11d48';
    ctx.beginPath();
    // Left Scythe Wing
    ctx.moveTo(boss.x, boss.y + 15);
    ctx.lineTo(boss.x - 26, boss.y - 16);
    ctx.lineTo(boss.x - 14, boss.y + 40);
    // Right Scythe Wing
    ctx.moveTo(boss.x + boss.w, boss.y + 15);
    ctx.lineTo(boss.x + boss.w + 26, boss.y - 16);
    ctx.lineTo(boss.x + boss.w + 14, boss.y + 40);
    ctx.fill();

    // Omega Dark Horns
    ctx.fillStyle = '#9f1239';
    ctx.beginPath();
    ctx.moveTo(boss.x + 6, boss.y);
    ctx.lineTo(boss.x - 8, boss.y - 20);
    ctx.lineTo(boss.x + 20, boss.y);
    ctx.moveTo(boss.x + boss.w - 6, boss.y);
    ctx.lineTo(boss.x + boss.w + 8, boss.y - 20);
    ctx.lineTo(boss.x + boss.w - 20, boss.y);
    ctx.fill();

    // Horn glowing golden ruby tips
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(boss.x - 9, boss.y - 22, 4, 4);
    ctx.fillRect(boss.x + boss.w + 6, boss.y - 22, 4, 4);
  } else if (isVoid) {
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.moveTo(boss.x + 8, boss.y);
    ctx.lineTo(boss.x, boss.y - 14);
    ctx.lineTo(boss.x + 18, boss.y);
    ctx.moveTo(boss.x + boss.w - 8, boss.y);
    ctx.lineTo(boss.x + boss.w, boss.y - 14);
    ctx.lineTo(boss.x + boss.w - 18, boss.y);
    ctx.fill();
  } else if (isSolar) {
    // Solar Wings
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    // Left solar wing
    ctx.moveTo(boss.x, boss.y + 10);
    ctx.lineTo(boss.x - 22, boss.y - 12);
    ctx.lineTo(boss.x - 10, boss.y + 35);
    // Right solar wing
    ctx.moveTo(boss.x + boss.w, boss.y + 10);
    ctx.lineTo(boss.x + boss.w + 22, boss.y - 12);
    ctx.lineTo(boss.x + boss.w + 10, boss.y + 35);
    ctx.fill();

    // Solar Horns
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(boss.x + 6, boss.y);
    ctx.lineTo(boss.x - 4, boss.y - 16);
    ctx.lineTo(boss.x + 18, boss.y);
    ctx.moveTo(boss.x + boss.w - 6, boss.y);
    ctx.lineTo(boss.x + boss.w + 4, boss.y - 16);
    ctx.lineTo(boss.x + boss.w - 18, boss.y);
    ctx.fill();
  }

  // 6. Projectiles / Plasma Orbs
  boss.projectiles.forEach((p) => {
    ctx.fillStyle = p.color || (isOmega ? '#e11d48' : isSolar ? '#f59e0b' : isVoid ? '#fb7185' : '#d946ef');
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r / 2, 0, Math.PI * 2);
    ctx.fill();
  });
}

export function drawPlayer(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  facing: number,
  squash: number,
  custom: PlayerCustom,
  mode: GameMode,
  isThrusting: boolean,
  gravityDir: number = 1
) {
  ctx.save();
  ctx.translate(px, py);

  // If inverted gravity, flip vertically
  if (gravityDir === -1) {
    ctx.scale(1, -1);
  }

  // 0. Energy Aura (underneath body)
  if (custom.aura && custom.aura !== 'none') {
    drawAura(ctx, custom.aura, mode);
  }

  if (mode === 'nano') {
    // --- NANO RUNNER (POCKET SIZE!) ---
    ctx.scale(facing * 0.65 * (2 - squash), 0.65 * squash);

    // Nano Body
    ctx.fillStyle = custom.bodyColor;
    ctx.beginPath();
    ctx.roundRect(-14, -36, 28, 36, 8);
    ctx.fill();

    // Nano Core Visor / Expression
    drawFaceExpression(ctx, custom, facing, true);

    // Glowing Nano Matrix Trim
    ctx.strokeStyle = custom.accentColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(-12, -34, 24, 32);

    // Nano Agility Antenna Ears
    ctx.fillStyle = custom.accentColor;
    ctx.beginPath();
    ctx.moveTo(-10, -36);
    ctx.lineTo(-14, -44);
    ctx.lineTo(-6, -37);
    ctx.moveTo(10, -36);
    ctx.lineTo(14, -44);
    ctx.lineTo(6, -37);
    ctx.fill();

    drawHeadgear(ctx, custom, facing);
  } else if (mode === 'gravity') {
    // --- QUANTUM GRAVITY RUNNER ---
    ctx.scale(facing * (2 - squash), squash);

    // Gravity Suit Body
    ctx.fillStyle = custom.bodyColor;
    ctx.beginPath();
    ctx.roundRect(-14, -36, 28, 36, 6);
    ctx.fill();

    // Outer Quantum Gravitational Flux Rings
    const gTime = performance.now() * 0.005;
    ctx.strokeStyle = custom.accentColor || '#d946ef';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, -18, 20 + Math.sin(gTime * 3) * 2, 8 + Math.cos(gTime * 3) * 2, gTime, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, -18, 16, 12, -gTime * 1.5, 0, Math.PI * 2);
    ctx.stroke();

    // Chest Gravitational Core Crystal
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, -18, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = custom.accentColor || '#d946ef';
    ctx.beginPath();
    ctx.arc(0, -18, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Magnetic Anti-Gravity Boot Plates
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(-12, -4, 8, 4);
    ctx.fillRect(4, -4, 8, 4);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-10, -2, 4, 2);
    ctx.fillRect(6, -2, 4, 2);

    // Visor Expression
    drawFaceExpression(ctx, custom, facing, true);

    drawHeadgear(ctx, custom, facing);
  } else if (mode === 'jetpack') {
    // --- JETPACK PILOT ---
    ctx.scale(facing * (2 - squash), squash);

    // Body
    ctx.fillStyle = custom.bodyColor;
    ctx.beginPath();
    ctx.roundRect(-14, -36, 28, 36, 6);
    ctx.fill();

    // Twin Rocket Pack mounted on Back
    ctx.fillStyle = '#334155';
    ctx.fillRect(-18 * facing - 4, -32, 9, 26);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-18 * facing - 2, -28, 5, 18);

    // Jetpack Twin Exhaust Thruster Flames
    if (isThrusting) {
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(-18 * facing - 4, -6);
      ctx.lineTo(-18 * facing, 14 + Math.random() * 8);
      ctx.lineTo(-18 * facing + 4, -6);
      ctx.fill();

      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(-18 * facing - 2, -6);
      ctx.lineTo(-18 * facing, 8 + Math.random() * 4);
      ctx.lineTo(-18 * facing + 2, -6);
      ctx.fill();
    }

    // Face / Expression
    drawFaceExpression(ctx, custom, facing, false);

    drawHeadgear(ctx, custom, facing);
  } else if (mode === 'robot') {
    // --- CYBER ROBOT ---
    ctx.scale(facing * (2 - squash), squash);

    ctx.fillStyle = custom.bodyColor;
    ctx.beginPath();
    ctx.roundRect(-14, -36, 28, 36, 4);
    ctx.fill();

    ctx.strokeStyle = custom.accentColor;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-12, -34, 24, 32);

    // Cyber Visor / Expression
    drawFaceExpression(ctx, custom, facing, true);

    // Feet Pads
    ctx.fillStyle = '#64748b';
    ctx.fillRect(-12, -4, 8, 4);
    ctx.fillRect(4, -4, 8, 4);

    // Rocket Burst
    if (isThrusting) {
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.lineTo(-8, 12 + Math.random() * 6);
      ctx.lineTo(-4, 0);
      ctx.moveTo(4, 0);
      ctx.lineTo(8, 12 + Math.random() * 6);
      ctx.lineTo(12, 0);
      ctx.fill();
    }

    drawHeadgear(ctx, custom, facing);
  } else {
    // --- CLASSIC RUNNER ---
    ctx.scale(facing * (2 - squash), squash);

    ctx.fillStyle = custom.bodyColor;
    ctx.beginPath();
    ctx.roundRect(-14, -36, 28, 36, 7);
    ctx.fill();

    // Eyes / Expression
    drawFaceExpression(ctx, custom, facing, false);

    drawHeadgear(ctx, custom, facing);
  }

  ctx.restore();
}

function drawAura(ctx: CanvasRenderingContext2D, aura: string, mode: GameMode) {
  const time = performance.now() * 0.004;
  const radius = mode === 'nano' ? 22 : 32;
  const centerY = mode === 'nano' ? -18 : -20;

  ctx.save();
  if (aura === 'plasma') {
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.5 + Math.sin(time * 3) * 0.25;
    ctx.beginPath();
    ctx.ellipse(0, centerY, radius + Math.sin(time * 4) * 3, radius + Math.cos(time * 4) * 3, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (aura === 'solar') {
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3.5;
    ctx.globalAlpha = 0.6 + Math.sin(time * 4) * 0.2;
    ctx.beginPath();
    ctx.ellipse(0, centerY, radius + 2, radius + 2, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Solar rays
    for (let i = 0; i < 6; i++) {
      const angle = time * 2 + (i * Math.PI) / 3;
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(Math.cos(angle) * (radius + 4), centerY + Math.sin(angle) * (radius + 4), 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (aura === 'cosmic') {
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 2.5;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.ellipse(0, centerY, radius + 4, radius - 4, time, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#f43f5e';
    ctx.beginPath();
    ctx.ellipse(0, centerY, radius - 4, radius + 4, -time, 0, Math.PI * 2);
    ctx.stroke();
  } else if (aura === 'glitch') {
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.7;
    const glitchOffset = Math.sin(time * 10) * 4;
    ctx.strokeRect(-radius / 2 + glitchOffset, centerY - radius / 2, radius, radius);
  } else if (aura === 'gold') {
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.arc(0, centerY, radius + Math.sin(time * 2) * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.globalAlpha = 0.2;
    ctx.fill();
  }
  ctx.restore();
}

function drawFaceExpression(
  ctx: CanvasRenderingContext2D,
  custom: PlayerCustom,
  facing: number,
  isVisorMode: boolean
) {
  const exp = custom.expression || 'normal';

  if (isVisorMode) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-10, -28, 20, 10);
    const visorCol =
      exp === 'laser' || exp === 'fierce'
        ? '#ef4444'
        : exp === 'happy'
        ? '#22c55e'
        : exp === 'cool'
        ? '#38bdf8'
        : custom.accentColor || '#38bdf8';

    ctx.fillStyle = visorCol;
    if (exp === 'fierce') {
      ctx.beginPath();
      ctx.moveTo(-8, -26);
      ctx.lineTo(8, -23);
      ctx.lineTo(8, -27);
      ctx.lineTo(-8, -24);
      ctx.fill();
    } else if (exp === 'laser') {
      ctx.fillRect(-8, -25, 16, 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-2, -26, 4, 6);
    } else if (exp === 'happy') {
      ctx.beginPath();
      ctx.arc(-3, -24, 3, 0, Math.PI);
      ctx.arc(3, -24, 3, 0, Math.PI);
      ctx.fill();
    } else {
      ctx.fillRect(-8 + (facing > 0 ? 2 : -2), -26, 12, 6);
    }
    return;
  }

  // Classic Eyes & Expressions
  if (exp === 'cool') {
    // Cyber Sunglasses / Shades
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-8, -27, 16, 6);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-6, -26, 5, 2);
    ctx.fillRect(1, -26, 5, 2);
  } else if (exp === 'fierce') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-7, -23);
    ctx.lineTo(-1, -27);
    ctx.lineTo(-1, -20);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(7, -23);
    ctx.lineTo(1, -27);
    ctx.lineTo(1, -20);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-4, -24, 3, 3);
    ctx.fillRect(2, -24, 3, 3);
  } else if (exp === 'happy') {
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-4, -24, 3, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(4, -24, 3, Math.PI, 0);
    ctx.stroke();
  } else if (exp === 'laser') {
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-6, -26, 6, 6);
    ctx.fillRect(2, -26, 6, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-4, -25, 2, 4);
    ctx.fillRect(4, -25, 2, 4);
  } else {
    // Normal / Standard
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(2, -28, 6, 8);
    ctx.fillRect(-6, -28, 6, 8);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(4, -26, 3, 5);
    ctx.fillRect(-4, -26, 3, 5);
  }
}

function drawHeadgear(ctx: CanvasRenderingContext2D, custom: PlayerCustom, facing: number) {
  const hat = custom.hat;
  if (!hat || hat === 'none') return;

  if (hat === 'band') {
    ctx.fillStyle = custom.accentColor;
    ctx.fillRect(-14, -34, 28, 4);
    ctx.fillRect(-16 * facing, -32, 6, 3);
  } else if (hat === 'ninja') {
    // Stealth Ninja Mask + Forehead Plate
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-14, -20, 28, 14);
    ctx.fillStyle = custom.accentColor;
    ctx.fillRect(-14, -34, 28, 4);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-4, -35, 8, 6);
  } else if (hat === 'crown') {
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(-12, -36);
    ctx.lineTo(-12, -44);
    ctx.lineTo(-6, -39);
    ctx.lineTo(0, -46);
    ctx.lineTo(6, -39);
    ctx.lineTo(12, -44);
    ctx.lineTo(12, -36);
    ctx.fill();
    // Crown ruby
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(0, -40, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (hat === 'flame_crown') {
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(-12, -36);
    ctx.lineTo(-14, -48);
    ctx.lineTo(-6, -40);
    ctx.lineTo(0, -50);
    ctx.lineTo(6, -40);
    ctx.lineTo(14, -48);
    ctx.lineTo(12, -36);
    ctx.fill();
  } else if (hat === 'cap') {
    ctx.fillStyle = custom.accentColor;
    ctx.beginPath();
    ctx.arc(0, -36, 12, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(0, -38, 16, 4);
  } else if (hat === 'horns') {
    ctx.fillStyle = custom.accentColor;
    ctx.beginPath();
    ctx.moveTo(-10, -36);
    ctx.lineTo(-14, -46);
    ctx.lineTo(-6, -38);
    ctx.moveTo(10, -36);
    ctx.lineTo(14, -46);
    ctx.lineTo(6, -38);
    ctx.fill();
  } else if (hat === 'antenna') {
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-1.5, -44, 3, 8);
    ctx.fillStyle = custom.accentColor;
    ctx.beginPath();
    ctx.arc(0, -46, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (hat === 'halo') {
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, -44, 12, 4, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (hat === 'viking') {
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.arc(0, -36, 13, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(-12, -36);
    ctx.lineTo(-18, -46);
    ctx.lineTo(-8, -40);
    ctx.moveTo(12, -36);
    ctx.lineTo(18, -46);
    ctx.lineTo(8, -40);
    ctx.fill();
  } else if (hat === 'samurai') {
    // Samurai Kabuto Helmet with Crest
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(0, -36, 14, Math.PI, 0);
    ctx.fill();
    // Gold Crest Horns
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(-2, -38);
    ctx.lineTo(-16, -48);
    ctx.lineTo(-6, -42);
    ctx.lineTo(0, -47);
    ctx.lineTo(6, -42);
    ctx.lineTo(16, -48);
    ctx.lineTo(2, -38);
    ctx.fill();
  } else if (hat === 'cybervisor') {
    // Glowing Cyber Visor Mask
    ctx.fillStyle = custom.accentColor || '#38bdf8';
    ctx.fillRect(-14, -30, 28, 7);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-6, -29, 12, 2);
  } else if (hat === 'spacehelmet') {
    // Glass Astronaut Dome
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.beginPath();
    ctx.arc(0, -26, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (hat === 'tophat') {
    // Gentleman Top Hat
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-16, -36, 32, 4);
    ctx.fillRect(-10, -52, 20, 16);
    ctx.fillStyle = custom.accentColor;
    ctx.fillRect(-10, -40, 20, 4);
  } else if (hat === 'wizard') {
    // Arcane Wizard Hat
    ctx.fillStyle = '#4338ca';
    ctx.fillRect(-16, -36, 32, 4);
    ctx.beginPath();
    ctx.moveTo(-12, -36);
    ctx.lineTo(0, -56);
    ctx.lineTo(12, -36);
    ctx.fill();
    // Golden Star on Wizard Hat
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(0, -44, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (hat === 'cat') {
    // Cyber Neko Ears
    ctx.fillStyle = custom.accentColor;
    ctx.beginPath();
    ctx.moveTo(-12, -36);
    ctx.lineTo(-15, -46);
    ctx.lineTo(-6, -38);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(12, -36);
    ctx.lineTo(15, -46);
    ctx.lineTo(6, -38);
    ctx.fill();
    // Inner ear pink
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.moveTo(-11, -37);
    ctx.lineTo(-13, -43);
    ctx.lineTo(-8, -38);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(11, -37);
    ctx.lineTo(13, -43);
    ctx.lineTo(8, -38);
    ctx.fill();
  }
}

export function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]) {
  particles.forEach((p) => {
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, p.size, p.size);
  });
  ctx.globalAlpha = 1.0;
}

export interface FloatingText {
  id: string;
  text: string;
  x: number;
  y: number;
  color: string;
  alpha: number;
  scale: number;
  vy: number;
}

export function drawFloatingTexts(ctx: CanvasRenderingContext2D, texts: FloatingText[]) {
  texts.forEach((ft) => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, ft.alpha));
    ctx.translate(ft.x, ft.y);
    ctx.scale(ft.scale, ft.scale);

    // Glowing drop shadow outline
    ctx.font = '900 13px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 3.5;
    ctx.strokeText(ft.text, 0, 0);

    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, 0, 0);
    ctx.restore();
  });
  ctx.globalAlpha = 1.0;
}

export function drawSpeedLines(ctx: CanvasRenderingContext2D, width: number, height: number, speedRatio: number, facing: number) {
  if (speedRatio < 0.8) return;
  const time = performance.now() * 0.003;
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 12; i++) {
    const y = ((i * 38 + time * 120) % height);
    const len = 40 + (i % 4) * 30;
    const startX = facing > 0 ? 0 : width;
    const endX = facing > 0 ? len : width - len;
    ctx.beginPath();
    ctx.moveTo(startX, y);
    ctx.lineTo(endX, y);
    ctx.stroke();
  }
  ctx.restore();
}
