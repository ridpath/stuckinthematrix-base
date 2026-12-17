import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { TOUR_STEPS, TourStep } from './tourSteps';

interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

const PAD = 6;
const GAP = 12;
const EDGE = 8;
/** Keep the callout clear of the taskbar and the held-line indicator. */
const BOTTOM_RESERVE = 60;
const MISSING_FRAMES_BEFORE_SKIP = 20;

function isShown(el: Element): boolean {
  const r = el.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return false;
  const style = window.getComputedStyle(el);
  if (style.visibility === 'hidden' || style.display === 'none') return false;
  return r.bottom > 0 && r.right > 0 && r.top < window.innerHeight && r.left < window.innerWidth;
}

/** Union of the step's visible targets, clamped to the viewport and padded. */
function measureStep(step: TourStep): Rect | null {
  let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
  for (const selector of step.targets) {
    const el = document.querySelector(selector);
    if (!el || !isShown(el)) continue;
    const box = el.getBoundingClientRect();
    l = Math.min(l, box.left);
    t = Math.min(t, box.top);
    r = Math.max(r, box.right);
    b = Math.max(b, box.bottom);
  }
  if (!Number.isFinite(l)) return null;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const left = Math.max(2, l - PAD);
  const top = Math.max(2, t - PAD);
  const right = Math.min(vw - 2, r + PAD);
  const bottom = Math.min(vh - 2, b + PAD);
  return { left: Math.round(left), top: Math.round(top), width: Math.round(right - left), height: Math.round(bottom - top) };
}

function sameRect(a: Rect | null, b: Rect | null): boolean {
  if (!a || !b) return a === b;
  return a.left === b.left && a.top === b.top && a.width === b.width && a.height === b.height;
}

/** Below, above, right, left of the target; otherwise dock away from it. */
function placeCallout(target: Rect | null, w: number, h: number): { left: number; top: number } {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const maxTop = Math.max(EDGE, vh - BOTTOM_RESERVE - h);
  const clampX = (x: number) => Math.min(Math.max(EDGE, x), Math.max(EDGE, vw - EDGE - w));
  const clampY = (y: number) => Math.min(Math.max(EDGE, y), maxTop);
  if (!target) return { left: clampX((vw - w) / 2), top: clampY((vh - h) / 2) };

  const cx = target.left + target.width / 2;
  const cy = target.top + target.height / 2;
  const below = target.top + target.height + GAP;
  if (below + h <= vh - BOTTOM_RESERVE) return { left: clampX(cx - w / 2), top: below };
  const above = target.top - GAP - h;
  if (above >= EDGE) return { left: clampX(cx - w / 2), top: above };
  const right = target.left + target.width + GAP;
  if (right + w <= vw - EDGE) return { left: right, top: clampY(cy - h / 2) };
  const left = target.left - GAP - w;
  if (left >= EDGE) return { left, top: clampY(cy - h / 2) };
  // Huge target or narrow screen: dock to the edge furthest from its centre.
  return { left: clampX((vw - w) / 2), top: cy < vh / 2 ? maxTop : EDGE };
}

interface GameTourProps {
  active: boolean;
  /** True while any overlay the tour must never sit above is open. */
  paused: boolean;
  onFinish: () => void;
}

export const GameTour: React.FC<GameTourProps> = ({ active, paused, onFinish }) => {
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);
  const [calloutH, setCalloutH] = useState(220);
  const directionRef = useRef<1 | -1>(1);
  const calloutRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const restoreFocusRef = useRef<Element | null>(null);
  const visible = active && !paused;
  const step = TOUR_STEPS[index];
  const last = index === TOUR_STEPS.length - 1;

  const finish = useCallback(() => {
    const restore = restoreFocusRef.current;
    restoreFocusRef.current = null;
    onFinish();
    if (restore instanceof HTMLElement && restore.isConnected) restore.focus({ preventScroll: true });
  }, [onFinish]);

  const go = useCallback((dir: 1 | -1) => {
    directionRef.current = dir;
    setIndex((i) => {
      const next = i + dir;
      if (next >= TOUR_STEPS.length) {
        // Finishing happens outside the state updater.
        queueMicrotask(finish);
        return i;
      }
      return Math.max(0, next);
    });
  }, [finish]);

  // A new run always starts at the first stop.
  useEffect(() => {
    if (active) {
      setIndex(0);
      directionRef.current = 1;
      restoreFocusRef.current = document.activeElement;
    }
  }, [active]);

  // Track the target every frame: windows can be dragged, resized or scrolled.
  useEffect(() => {
    if (!visible || !step) return;
    let raf = 0;
    let missing = 0;
    const tick = () => {
      const next = measureStep(step);
      if (!next && !step.centerIfMissing) {
        missing += 1;
        if (missing >= MISSING_FRAMES_BEFORE_SKIP) {
          // Nothing to point at (closed, hidden, narrow layout): skip the stop,
          // stepping back past it to the first stop if needed.
          if (directionRef.current === -1 && index === 0) directionRef.current = 1;
          go(directionRef.current);
          return;
        }
      } else {
        missing = 0;
      }
      setRect((prev) => (sameRect(prev, next) ? prev : next));
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [visible, step, index, go]);

  // Move focus to the stop's heading so each step change is announced.
  useEffect(() => {
    if (visible) headingRef.current?.focus({ preventScroll: true });
  }, [visible, index]);

  useLayoutEffect(() => {
    const h = calloutRef.current?.offsetHeight;
    if (h && h !== calloutH) setCalloutH(h);
  });

  // Try-it: a real click (or keyboard activation) on the target advances.
  useEffect(() => {
    if (!visible || !step?.advanceOnClick) return;
    const els = step.targets.flatMap((s) => Array.from(document.querySelectorAll(s)));
    const onClick = () => window.setTimeout(() => go(1), 0);
    els.forEach((el) => el.addEventListener('click', onClick));
    return () => els.forEach((el) => el.removeEventListener('click', onClick));
  }, [visible, step, go]);

  // The game moves and fires on window-level Arrow/Space listeners. While the
  // tour is up, swallow those keys in the capture phase wherever focus is
  // (callout, page body, or a page control) so navigating the tour never moves
  // the avatar. Text fields keep their normal typing/arrow behaviour, and
  // Enter/Space on a focused button/link still activates that control.
  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const key = e.key;
      const handled = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Spacebar', 'Enter', 'Escape'];
      if (!handled.includes(key)) return;
      const inField = !!(target && target.closest('input, textarea, select, [contenteditable="true"]'));
      if (inField) return;
      e.stopImmediatePropagation();
      const onButton = !!(target && target.closest('button, a[href]'));
      // Let Enter/Space activate whichever button or link has focus.
      if (onButton && (key === 'Enter' || key === ' ' || key === 'Spacebar')) return;
      e.preventDefault();
      if (key === 'Escape') finish();
      else if (key === 'ArrowRight' || key === 'Enter') go(1);
      else if (key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [visible, go, finish]);

  if (!visible || !step) return null;

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const width = Math.min(360, vw - EDGE * 2);
  const pos = placeCallout(rect, width, calloutH);
  const titleId = `mb-tour-title-${step.id}`;
  const bodyId = `mb-tour-body-${step.id}`;

  return (
    <>
      <div aria-hidden="true" className="mb-tour-backdrop" data-testid="tour-backdrop">
        {rect ? (
          <div
            className="mb-tour-spotlight"
            style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height }}
          >
            <span className="mb-tour-tick mb-tour-tick-tl" />
            <span className="mb-tour-tick mb-tour-tick-tr" />
            <span className="mb-tour-tick mb-tour-tick-bl" />
            <span className="mb-tour-tick mb-tour-tick-br" />
          </div>
        ) : (
          <div className="mb-tour-dim-full" />
        )}
      </div>
      <div
        ref={calloutRef}
        role="dialog"
        aria-modal="false"
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        data-testid="tour-callout"
        data-tour-step={step.id}
        className="mb-tour-callout mb-onboard-panel"
        style={{ left: pos.left, top: pos.top, width }}
      >
        <div className="mb-onboard-meta">
          <span>FIELD TOUR</span>
          <span className="tabular-nums">{index + 1} / {TOUR_STEPS.length}</span>
        </div>
        <h2 id={titleId} ref={headingRef} tabIndex={-1} className="mb-onboard-title">
          {step.title}
        </h2>
        <p id={bodyId} className="mb-onboard-body">{step.body}</p>
        {step.operator && (
          <p className="mb-onboard-operator">
            <span className="mb-onboard-speaker">OPERATOR</span> {step.operator}
          </p>
        )}
        {step.tryIt && <p className="mb-onboard-tryit">{step.tryIt}</p>}
        <div aria-hidden="true" className="mb-tour-pips">
          {TOUR_STEPS.map((s, i) => (
            <span key={s.id} className={i === index ? 'is-on' : i < index ? 'is-done' : ''} />
          ))}
        </div>
        <div className="mb-onboard-actions">
          <button type="button" data-testid="tour-skip" className="mb-onboard-btn mb-onboard-btn-quiet" onClick={finish}>
            Skip tour
          </button>
          <span className="flex-1" />
          <button
            type="button"
            data-testid="tour-back"
            className="mb-onboard-btn"
            onClick={() => go(-1)}
            disabled={index === 0}
          >
            Back
          </button>
          <button type="button" data-testid="tour-next" className="mb-onboard-btn mb-onboard-btn-primary" onClick={() => go(1)}>
            {last ? 'Finish' : 'Next'}
          </button>
        </div>
      </div>
    </>
  );
};

interface TourOfferProps {
  onStart: () => void;
  onLater: () => void;
  onNever: () => void;
}

/** Non-modal: the game stays fully usable while it is up, and it never takes focus. */
export const TourOffer: React.FC<TourOfferProps> = ({ onStart, onLater, onNever }) => (
  <section aria-labelledby="mb-tour-offer-title" data-testid="tour-offer" className="mb-onboard-dock mb-onboard-panel">
    <div className="mb-onboard-meta">
      <span>INCOMING</span>
    </div>
    <h2 id="mb-tour-offer-title" className="mb-onboard-title">FIRST TIME ON THE WIRE?</h2>
    <p className="mb-onboard-body">A 90-second walkthrough of your tools and what they’re for.</p>
    <div className="mb-onboard-actions flex-wrap">
      <button type="button" data-testid="tour-offer-start" className="mb-onboard-btn mb-onboard-btn-primary" onClick={onStart}>
        Start tour
      </button>
      <button type="button" data-testid="tour-offer-later" className="mb-onboard-btn" onClick={onLater}>
        Not now
      </button>
      <button type="button" data-testid="tour-offer-never" className="mb-onboard-btn mb-onboard-btn-quiet" onClick={onNever}>
        Don’t ask again
      </button>
    </div>
  </section>
);
