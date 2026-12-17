/**
 * HiDPI backing-store management for the game canvas.
 *
 * Every level, hitbox and draw call works in a fixed LOGICAL 800x400 space.
 * Only the backing store grows with devicePixelRatio (capped at 2); each frame
 * starts with a dpr scale transform, so no gameplay coordinate ever shifts.
 */
export const LOGICAL_W = 800;
export const LOGICAL_H = 400;

export const getCanvasDpr = (): number => {
  if (typeof window === 'undefined') return 1;
  return Math.min(window.devicePixelRatio || 1, 2);
};

/** Resize the backing store when the dpr changes. Returns true if it resized. */
export const syncBackingStore = (canvas: HTMLCanvasElement, dpr: number): boolean => {
  const w = Math.round(LOGICAL_W * dpr);
  const h = Math.round(LOGICAL_H * dpr);
  if (canvas.width === w && canvas.height === h) return false;
  canvas.width = w;
  canvas.height = h;
  return true;
};

/** Reset the transform so subsequent draws use logical coordinates. */
export const beginLogicalFrame = (ctx: CanvasRenderingContext2D, dpr: number) => {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.shadowBlur = 0;
};

export const prefersReducedMotion = (): boolean => {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};
