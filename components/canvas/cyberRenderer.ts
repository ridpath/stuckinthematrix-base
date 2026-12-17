import { GameState, Level } from '../../types';
import { synth } from '../../utils/audioSynth';
import { getActiveThemePalette } from '../ThemeSelector';

export interface PlasmaBolt {
  x: number;
  y: number;
  vx: number;
  life: number;
}

export interface CyberSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

interface Tower {
  x: number;
  w: number;
  h: number;
  hue: number;
  /** Deterministic lit-window matrix: one bitmask per window row. */
  windows: number[];
}

interface Monolith {
  x: number;
  w: number;
  h: number;
}

export interface CyberRendererState {
  smoothX: number;
  smoothY: number;
  prevSmoothX: number;
  facing: 1 | -1;
  bolts: PlasmaBolt[];
  sparks: CyberSpark[];
  skyline: Tower[];
  monoliths: Monolith[];
  frameCount: number;
  themePrimary: string;
  themeSecondary: string;
}

const MAX_SPARKS = 64;
const MAX_LIGHTS = 8;

/** Small deterministic PRNG (mulberry32) so the skyline never reshuffles. */
const mulberry32 = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const hexToRgb = (hex: string): [number, number, number] => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return [34, 197, 94];
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const rgba = (hex: string, a: number) => {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
};

export const createCyberRendererState = (): CyberRendererState => {
  const rand = mulberry32(0x5eed42);
  const skyline: Tower[] = Array.from({ length: 28 }, (_, i) => {
    const w = 22 + ((i * 17) % 18);
    const h = 55 + ((i * 43) % 115);
    const rows = Math.floor((h - 18) / 9);
    const cols = Math.max(1, Math.floor((w - 6) / 5));
    const windows = Array.from({ length: rows }, () => {
      let mask = 0;
      for (let c = 0; c < cols; c++) if (rand() > 0.62) mask |= 1 << c;
      return mask;
    });
    return { x: i * 32 - 20, w, h, hue: i % 3 === 0 ? 155 : i % 3 === 1 ? 185 : 290, windows };
  });
  const monoliths: Monolith[] = Array.from({ length: 12 }, (_, i) => ({
    x: i * 74 - 30 + Math.floor(rand() * 20),
    w: 46 + Math.floor(rand() * 30),
    h: 120 + Math.floor(rand() * 90),
  }));

  return {
    smoothX: 50,
    smoothY: 200,
    prevSmoothX: 50,
    facing: 1,
    bolts: [],
    sparks: [],
    skyline,
    monoliths,
    frameCount: 0,
    themePrimary: '#22c55e',
    themeSecondary: '#38bdf8',
  };
};

export const spawnPlasmaBolt = (rState: CyberRendererState) => {
  rState.bolts.push({
    x: rState.smoothX + (rState.facing === 1 ? 20 : -6),
    y: rState.smoothY + 9,
    vx: rState.facing * 13,
    life: 1.0,
  });
  synth.init();
  synth.playLaser();
};

const wrapX = (x: number, w: number) => ((x % (w + 60)) + (w + 60)) % (w + 60) - 30;

export const renderCyberBackdrop = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  gameState: GameState,
  rState: CyberRendererState,
  mousePos: { x: number; y: number }
) => {
  rState.frameCount += 1;
  const t = rState.frameCount * 0.05;
  const isScanning = gameState.activeTool === 'scanner' || gameState.espEnabled;

  // Theme tint is read from live CSS tokens, but only twice a second.
  if (rState.frameCount % 30 === 1) {
    try {
      const pal = getActiveThemePalette();
      rState.themePrimary = pal.primary;
      rState.themeSecondary = pal.secondary;
    } catch {
      /* keep previous tint */
    }
  }
  const primary = rState.themePrimary;
  const secondary = rState.themeSecondary;

  // Smoothly interpolate avatar position for 60fps fluid movement
  rState.prevSmoothX = rState.smoothX;
  const dx = gameState.playerX - rState.smoothX;
  if (Math.abs(dx) > 0.5) rState.facing = dx >= 0 ? 1 : -1;
  rState.smoothX += dx * 0.35;
  rState.smoothY += (gameState.playerY - rState.smoothY) * 0.35;

  // 1. Atmospheric sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  if (isScanning) {
    sky.addColorStop(0, 'rgba(0, 14, 6, 0.92)');
    sky.addColorStop(0.65, 'rgba(0, 26, 12, 0.88)');
    sky.addColorStop(1, 'rgba(0, 8, 4, 0.95)');
  } else {
    sky.addColorStop(0, 'rgba(3, 6, 14, 0.88)');
    sky.addColorStop(0.58, 'rgba(6, 16, 28, 0.84)');
    sky.addColorStop(1, 'rgba(2, 12, 8, 0.92)');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  const horizonY = h * 0.62;

  // 2a. FAR: cool, fogged monoliths (slowest parallax)
  ctx.fillStyle = isScanning ? 'rgba(0, 40, 16, 0.18)' : 'rgba(30, 41, 59, 0.28)';
  rState.monoliths.forEach((m) => {
    const x = wrapX(m.x - rState.smoothX * 0.025, w);
    ctx.fillRect(x, horizonY - m.h, m.w, m.h);
  });
  const fog = ctx.createLinearGradient(0, horizonY - 200, 0, horizonY);
  fog.addColorStop(0, 'rgba(6, 12, 22, 0)');
  fog.addColorStop(1, 'rgba(6, 12, 22, 0.55)');
  ctx.fillStyle = fog;
  ctx.fillRect(0, horizonY - 200, w, 200);

  // 2b. MID: server towers with deterministic window matrices
  rState.skyline.forEach((b, idx) => {
    const x = wrapX(b.x - rState.smoothX * 0.06, w);
    const top = horizonY - b.h;
    ctx.fillStyle = isScanning ? 'rgba(0, 45, 18, 0.25)' : 'rgba(8, 15, 28, 0.78)';
    ctx.fillRect(x, top, b.w, b.h);

    ctx.strokeStyle = isScanning ? rgba(primary, 0.25) : `hsla(${b.hue}, 70%, 55%, 0.2)`;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, top + 0.5, b.w - 1, b.h - 1);
    // Roof specular rim
    ctx.fillStyle = 'rgba(226, 232, 240, 0.12)';
    ctx.fillRect(x, top, b.w, 1);

    const flick = 0.55 + 0.2 * Math.sin(t * 0.6 + idx);
    ctx.fillStyle = idx % 3 === 2 ? rgba(secondary, 0.38 * flick) : rgba(primary, 0.32 * flick);
    b.windows.forEach((mask, r) => {
      const wy = top + 8 + r * 9;
      for (let c = 0; mask >> c; c++) {
        if (mask & (1 << c)) ctx.fillRect(x + 3 + c * 5, wy, 3, 2);
      }
    });
  });

  // Horizon core glow (theme tinted)
  const coreGlow = ctx.createRadialGradient(w / 2, horizonY, 10, w / 2, horizonY, 260);
  coreGlow.addColorStop(0, rgba(isScanning ? primary : secondary, 0.16));
  coreGlow.addColorStop(0.6, 'rgba(168,85,247,0.05)');
  coreGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = coreGlow;
  ctx.fillRect(0, horizonY - 180, w, 240);

  // 2c. NEAR: data-bus conduits along the horizon with travelling packets
  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.fillRect(0, horizonY - 6, w, 4);
  ctx.fillRect(0, horizonY - 14, w, 2);
  ctx.fillStyle = 'rgba(148, 163, 184, 0.18)';
  ctx.fillRect(0, horizonY - 6, w, 1);
  ctx.fillStyle = rgba(primary, 0.55);
  for (let k = 0; k < 6; k++) {
    const px = (((rState.frameCount * 2.2 + k * 140) - rState.smoothX * 0.3) % (w + 40) + (w + 40)) % (w + 40) - 20;
    ctx.fillRect(px, horizonY - 6, 10, 2);
  }

  // 3. Perspective scrolling floor grid
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, horizonY, w, h - horizonY);
  ctx.clip();
  ctx.strokeStyle = rgba(isScanning ? primary : secondary, isScanning ? 0.28 : 0.2);
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = -8; i <= 18; i++) {
    const baseX = i * 60 - ((rState.smoothX * 0.2) % 60);
    const farX = w / 2 + (baseX - w / 2) * 0.25;
    const nearX = w / 2 + (baseX - w / 2) * 2.2;
    ctx.moveTo(farX, horizonY);
    ctx.lineTo(nearX, h);
  }
  for (let row = 0; row < 8; row++) {
    const prog = (row / 8 + ((t * 0.12) % (1 / 8))) % 1;
    const y = horizonY + Math.pow(prog, 1.8) * (h - horizonY);
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();
  ctx.restore();

  // Subtle mouse light halo
  if (mousePos.x > 0 && mousePos.y > 0) {
    const mGrad = ctx.createRadialGradient(mousePos.x, mousePos.y, 0, mousePos.x, mousePos.y, 90);
    mGrad.addColorStop(0, rgba(primary, 0.08));
    mGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mGrad;
    ctx.fillRect(mousePos.x - 90, mousePos.y - 90, 180, 180);
  }
};

/** Bounded additive light pass: bolts, active hazards and the exit portal spill onto floor and platforms. */
const renderPointLights = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  gameState: GameState,
  rState: CyberRendererState,
  objectiveMet: boolean
) => {
  const lights: { x: number; y: number; r: number; color: string; a: number }[] = [];
  if (objectiveMet) lights.push({ x: 740, y: 240, r: 150, color: '#22d3ee', a: 0.22 });
  for (const b of rState.bolts) lights.push({ x: b.x + 8, y: b.y, r: 70, color: '#67e8f9', a: 0.3 * b.life });
  for (const hz of gameState.hazards) {
    lights.push({ x: hz.x + hz.width / 2, y: hz.y + hz.height, r: 90, color: '#ef4444', a: 0.14 });
  }
  if (!lights.length) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.beginPath();
  ctx.rect(0, h * 0.5, w, h * 0.5);
  ctx.clip();
  lights.slice(0, MAX_LIGHTS).forEach((l) => {
    const g = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
    g.addColorStop(0, rgba(l.color, l.a));
    g.addColorStop(1, rgba(l.color, 0));
    ctx.fillStyle = g;
    ctx.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
  });
  ctx.restore();
};

/** Y of the nearest platform top under the avatar's feet, if any. */
const groundUnder = (gameState: GameState, x: number, feetY: number): number | null => {
  let best: number | null = null;
  for (const p of gameState.platforms) {
    if (x + 9 >= p.x && x + 9 <= p.x + p.width && p.y >= feetY - 4) {
      if (best === null || p.y < best) best = p.y;
    }
  }
  return best;
};

export const renderCyberEntities = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  gameState: GameState,
  rState: CyberRendererState,
  currentLvl?: Level,
  /** Draw the 2D scanline + vignette pass (disabled when the WebGL compositor runs). */
  finishing: boolean = true
) => {
  const t = rState.frameCount * 0.08;
  const objectiveMet = currentLvl?.objective(gameState) ?? false;

  renderPointLights(ctx, w, h, gameState, rState, objectiveMet);

  // Always show destination node at X=720 so players know where to reach
  if (!objectiveMet && gameState.level <= 10) {
    const px = 720;
    const py = 190;
    ctx.save();
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.45)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(px, py, 38, 90);
    ctx.setLineDash([]);
    ctx.fillStyle = '#fecaca';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('EXIT [LOCKED]', px - 34, py - 10);
    ctx.restore();
  }

  // Update & draw Plasma Bolts fired via Spacebar
  for (let i = rState.bolts.length - 1; i >= 0; i--) {
    const b = rState.bolts[i];
    b.x += b.vx;
    b.life -= 0.02;

    ctx.save();
    ctx.shadowBlur = 14;
    ctx.shadowColor = '#22d3ee';
    ctx.fillStyle = '#a5f3fc';
    ctx.fillRect(b.x, b.y - 2, 16, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(b.x + 4, b.y - 1, 8, 2);
    ctx.restore();

    const hitHazard = gameState.hazards.find(
      (hz) => b.x >= hz.x && b.x <= hz.x + hz.width && b.y >= hz.y && b.y <= hz.y + hz.height
    );
    if (hitHazard || b.x < 0 || b.x > w || b.life <= 0) {
      if (hitHazard && rState.sparks.length < MAX_SPARKS) {
        for (let s = 0; s < 8; s++) {
          const a = (s / 8) * Math.PI * 2;
          rState.sparks.push({ x: b.x, y: b.y, vx: Math.cos(a) * 2.6, vy: Math.sin(a) * 2.6, life: 1, color: '#f43f5e' });
        }
      }
      rState.bolts.splice(i, 1);
    }
  }

  // Impact sparks: short vector streaks
  ctx.save();
  ctx.lineWidth = 1.25;
  for (let i = rState.sparks.length - 1; i >= 0; i--) {
    const sp = rState.sparks[i];
    sp.x += sp.vx;
    sp.y += sp.vy;
    sp.life -= 0.05;
    ctx.globalAlpha = Math.max(0, sp.life);
    ctx.strokeStyle = sp.color;
    ctx.beginPath();
    ctx.moveTo(sp.x - sp.vx * 1.6, sp.y - sp.vy * 1.6);
    ctx.lineTo(sp.x, sp.y);
    ctx.stroke();
    if (sp.life <= 0) {
      rState.sparks[i] = rState.sparks[rState.sparks.length - 1];
      rState.sparks.pop();
    }
  }
  ctx.restore();

  // Cyber-Runner avatar: multi-part vector rig
  const ax = rState.smoothX;
  const bob = Math.sin(t * 1.4) * 1.2;
  const ay = rState.smoothY + bob;
  const vx = rState.smoothX - rState.prevSmoothX;
  const lean = Math.max(-0.22, Math.min(0.22, vx * 0.05));
  const mainColor = gameState.isAdmin ? '#fbbf24' : objectiveMet ? '#22d3ee' : rState.themePrimary;

  // Grounded contact shadow
  const ground = groundUnder(gameState, ax, rState.smoothY + 18);
  if (ground !== null) {
    const dist = Math.max(0, ground - (rState.smoothY + 18));
    const k = Math.max(0.15, 1 - dist / 120);
    ctx.save();
    ctx.fillStyle = `rgba(0, 0, 0, ${0.55 * k})`;
    ctx.beginPath();
    ctx.ellipse(ax + 9, ground - 1, 10 * k + 3, 2.5 * k + 1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  // Shield hexagon ring if health > 100
  if (gameState.health > 100) {
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.6)';
    ctx.lineWidth = 1.5;
    const R = 18 + Math.sin(t * 2) * 1.2;
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + t * 0.15;
      const px = ax + 9 + Math.cos(a) * R;
      const py = ay + 9 + Math.sin(a) * R;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
  }

  ctx.translate(ax + 9, ay + 18);
  ctx.rotate(lean);
  // Legs (stride driven by horizontal speed)
  const stride = Math.max(-3, Math.min(3, Math.sin(rState.frameCount * 0.35) * Math.min(3, Math.abs(vx) * 1.5)));
  ctx.strokeStyle = mainColor;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-3, -6);
  ctx.lineTo(-3 + stride, 0);
  ctx.moveTo(3, -6);
  ctx.lineTo(3 - stride, 0);
  ctx.stroke();
  // Torso (coat)
  ctx.shadowBlur = 12;
  ctx.shadowColor = mainColor;
  ctx.fillStyle = mainColor;
  ctx.beginPath();
  ctx.moveTo(-6, -7);
  ctx.lineTo(6, -7);
  ctx.lineTo(4.5, -15);
  ctx.lineTo(-4.5, -15);
  ctx.closePath();
  ctx.fill();
  // Head
  ctx.beginPath();
  ctx.roundRect(-4.5, -21.5, 9, 6.5, 2);
  ctx.fill();
  // Visor
  ctx.shadowBlur = 6;
  ctx.shadowColor = '#e0f2fe';
  ctx.fillStyle = '#090d16';
  const vxo = rState.facing === 1 ? -1 : -5;
  ctx.fillRect(vxo, -20, 6, 3);
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(vxo + (rState.facing === 1 ? 2.5 : 0.5), -19.2, 3, 1.4);
  // Coat seam highlight
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.fillRect(-4.5, -15, 9, 0.8);
  ctx.restore();

  // Live "Code Vision" Memory Tag above player when Scanner or ESP is active
  if (gameState.activeTool === 'scanner' || gameState.espEnabled) {
    const tag = `0x${gameState.baseAddress.slice(0, 6)} | HP:${gameState.health} | X:${Math.round(gameState.playerX)}`;
    ctx.save();
    ctx.font = 'bold 14px monospace';
    const tw = ctx.measureText(tag).width + 14;
    const tagX = Math.max(4, Math.min(ax - tw / 2 + 9, w - tw - 4));
    const tagY = Math.max(4, ay - 42);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.95)';
    ctx.fillRect(tagX, tagY, tw, 21);
    ctx.strokeStyle = mainColor;
    ctx.lineWidth = 1;
    ctx.strokeRect(tagX + 0.5, tagY + 0.5, tw - 1, 20);
    ctx.fillStyle = '#dcfce7';
    ctx.fillText(tag, tagX + 7, tagY + 16);
    ctx.restore();
  }

  if (!finishing) return;
  // 2D fallback CRT finishing pass (the WebGL compositor replaces this)
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
  for (let sy = 0; sy < h; sy += 3) {
    ctx.fillRect(0, sy, w, 1);
  }
  const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, w * 0.7);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
};
