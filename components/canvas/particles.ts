/**
 * Bounded particle / shockwave / floating-text systems for GameCanvas.
 *
 * Replaces the inline `forEach` + `splice()` loops (which skipped the element
 * after every removal) with reverse iteration + swap-pop removal and hard caps.
 * Emoji glyphs are never rendered: pictographic chars become geometric sparks,
 * short hex/ASCII chars render as crisp byte motes.
 */

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  char?: string;
  size?: number;
  glow?: number;
}

export interface Ripple {
  x: number;
  y: number;
  r: number;
  strength: number;
}

export interface FloatingText {
  x: number;
  y: number;
  text: string;
  life: number;
  color: string;
  vy: number;
}

export const MAX_PARTICLES = 120;
export const MAX_RIPPLES = 12;
export const MAX_FLOATING_TEXTS = 24;

const PICTOGRAPHIC = /\p{Extended_Pictographic}/u;

/** Drop the oldest entries once a pool exceeds its cap (pushes happen elsewhere). */
const enforceCap = <T>(arr: T[], cap: number) => {
  if (arr.length > cap) arr.splice(0, arr.length - cap);
};

const removeAt = <T>(arr: T[], i: number) => {
  const last = arr.length - 1;
  if (i !== last) arr[i] = arr[last];
  arr.pop();
};

const drawSpark = (ctx: CanvasRenderingContext2D, p: Particle) => {
  // Crisp geometric spark oriented along velocity: a short streak + diamond head.
  const speed = Math.hypot(p.vx, p.vy) || 1;
  const ux = p.vx / speed;
  const uy = p.vy / speed;
  const len = Math.min(9, 3 + speed * 1.4);
  ctx.strokeStyle = p.color;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(p.x - ux * len, p.y - uy * len);
  ctx.lineTo(p.x, p.y);
  ctx.stroke();
  const s = 2;
  ctx.beginPath();
  ctx.moveTo(p.x, p.y - s);
  ctx.lineTo(p.x + s, p.y);
  ctx.lineTo(p.x, p.y + s);
  ctx.lineTo(p.x - s, p.y);
  ctx.closePath();
  ctx.fill();
};

export const stepParticles = (ctx: CanvasRenderingContext2D, arr: Particle[], reducedMotion: boolean) => {
  if (reducedMotion) {
    arr.length = 0;
    return;
  }
  enforceCap(arr, MAX_PARTICLES);
  ctx.save();
  for (let i = arr.length - 1; i >= 0; i--) {
    const p = arr[i];
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctx.fillStyle = p.color;
    if (p.glow) {
      ctx.shadowBlur = Math.min(p.glow, 10);
      ctx.shadowColor = p.color;
    } else {
      ctx.shadowBlur = 0;
    }
    const ch = p.char;
    if (ch && ch.length <= 4 && !PICTOGRAPHIC.test(ch) && ch !== '•') {
      // Hex-byte mote, e.g. "90", "01", "0x".
      ctx.font = `bold ${Math.max(10, Math.min(14, p.size || 10))}px monospace`;
      ctx.fillText(ch, p.x, p.y);
    } else {
      drawSpark(ctx, p);
    }

    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.1;
    p.life -= 0.015;
    if (p.life <= 0) removeAt(arr, i);
  }
  ctx.restore();
};

/** Vector shockwave rings (previously pushed but never drawn, so the array grew forever). */
export const stepRipples = (ctx: CanvasRenderingContext2D, arr: Ripple[], reducedMotion: boolean) => {
  if (reducedMotion) {
    arr.length = 0;
    return;
  }
  enforceCap(arr, MAX_RIPPLES);
  ctx.save();
  for (let i = arr.length - 1; i >= 0; i--) {
    const rp = arr[i];
    const cx = rp.x + 9;
    const cy = rp.y + 9;
    ctx.globalAlpha = Math.max(0, rp.strength) * 0.8;
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, rp.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = Math.max(0, rp.strength) * 0.4;
    ctx.beginPath();
    ctx.arc(cx, cy, rp.r * 0.62, 0, Math.PI * 2);
    ctx.stroke();
    // Four vector ticks on the ring
    ctx.globalAlpha = Math.max(0, rp.strength) * 0.9;
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2 + rp.r * 0.02;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (rp.r - 4), cy + Math.sin(a) * (rp.r - 4));
      ctx.lineTo(cx + Math.cos(a) * (rp.r + 4), cy + Math.sin(a) * (rp.r + 4));
      ctx.stroke();
    }
    rp.r += 2.4;
    rp.strength -= 0.035;
    if (rp.strength <= 0) removeAt(arr, i);
  }
  ctx.restore();
};

export const stepFloatingTexts = (ctx: CanvasRenderingContext2D, arr: FloatingText[], reducedMotion: boolean) => {
  enforceCap(arr, MAX_FLOATING_TEXTS);
  ctx.save();
  ctx.font = 'bold 11px monospace';
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
  // Iterate oldest-first so newer texts paint on top; removal is deferred.
  let write = 0;
  for (let i = 0; i < arr.length; i++) {
    const ft = arr[i];
    ctx.globalAlpha = Math.max(0, Math.min(1, ft.life));
    ctx.shadowBlur = reducedMotion ? 0 : 8 * Math.max(0, ft.life);
    ctx.shadowColor = ft.color;
    ctx.fillStyle = ft.color;
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillText(ft.text, ft.x, ft.y);
    if (!reducedMotion) ft.y += ft.vy;
    ft.life -= 0.02;
    if (ft.life > 0) arr[write++] = ft;
  }
  arr.length = write;
  ctx.restore();
};
