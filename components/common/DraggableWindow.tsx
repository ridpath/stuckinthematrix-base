import React, { useEffect, useRef, useState } from 'react';
import { Rnd } from 'react-rnd';
import { useWindowManager } from '../../src/hooks/useWindowManager';
import { WindowID } from '../../src/contexts/WindowManagerContext';

interface DraggableWindowProps {
  id: WindowID;
  children: React.ReactNode;
  minWidth?: number;
  minHeight?: number;
  maxWidth?: string;
  maxHeight?: string;
  className?: string;
}

export const DraggableWindow: React.FC<DraggableWindowProps> = ({
  id,
  children,
  minWidth = 400,
  minHeight = 300,
  maxWidth = '80vw',
  maxHeight = '80vh',
  className = '',
}) => {
  const {
    getWindow,
    focusWindow,
    minimizeWindow,
    closeWindow,
    updatePosition,
    updateSize,
  } = useWindowManager();

  const win = getWindow(id);
  const rndRef = useRef<Rnd>(null);
  const [viewport, setViewport] = useState(() => ({
    width: typeof globalThis.window !== 'undefined' ? globalThis.window.innerWidth : 1280,
    height: typeof globalThis.window !== 'undefined' ? globalThis.window.innerHeight : 800,
  }));

  useEffect(() => {
    const onResize = () => setViewport({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Keep floating windows inside the viewport at every supported width
  // (QA M-15: fixed 600/700 px minimums overflowed 609 px and hid controls).
  const margin = 8;
  const maxWidthPx = Math.max(260, viewport.width - margin * 2);
  const maxHeightPx = Math.max(220, viewport.height - margin * 2);
  const effectiveMinWidth = Math.min(minWidth, maxWidthPx);
  const effectiveMinHeight = Math.min(minHeight, maxHeightPx);
  const clampedWidth = win ? Math.min(win.size.width, maxWidthPx) : maxWidthPx;
  const clampedHeight = win ? Math.min(win.size.height, maxHeightPx) : maxHeightPx;
  const clampedX = win
    ? Math.max(0, Math.min(win.position.x, Math.max(0, viewport.width - clampedWidth)))
    : 0;
  const clampedY = win
    ? Math.max(0, Math.min(win.position.y, Math.max(0, viewport.height - Math.min(clampedHeight, 120))))
    : 0;

  useEffect(() => {
    if (!win) return;
    if (
      clampedWidth !== win.size.width ||
      clampedHeight !== win.size.height ||
      clampedX !== win.position.x ||
      clampedY !== win.position.y
    ) {
      updateSize(id, clampedWidth, clampedHeight);
      updatePosition(id, clampedX, clampedY);
    }
    if (rndRef.current) {
      rndRef.current.updateSize({ width: clampedWidth, height: clampedHeight });
      rndRef.current.updatePosition({ x: clampedX, y: clampedY });
    }
  }, [
    id,
    win?.isMinimized,
    win?.isVisible,
    win?.size.width,
    win?.size.height,
    win?.position.x,
    win?.position.y,
    clampedWidth,
    clampedHeight,
    clampedX,
    clampedY,
  ]);

  if (!win || !win.isVisible || win.isMinimized) {
    return null;
  }

  const handleDragStop = (_e: any, data: { x: number; y: number }) => {
    updatePosition(id, data.x, data.y);
  };

  const handleResizeStop = (
    _e: any,
    _direction: any,
    ref: HTMLElement,
    _delta: any,
    position: { x: number; y: number }
  ) => {
    updateSize(id, parseInt(ref.style.width), parseInt(ref.style.height));
    updatePosition(id, position.x, position.y);
  };

  return (
    <Rnd
      ref={rndRef}
      default={{
        x: clampedX,
        y: clampedY,
        width: clampedWidth,
        height: clampedHeight,
      }}
      minWidth={effectiveMinWidth}
      minHeight={effectiveMinHeight}
      maxWidth={`${maxWidthPx}px`}
      maxHeight={`${maxHeightPx}px`}
      bounds="parent"
      dragHandleClassName="window-drag-handle"
      onDragStop={handleDragStop}
      onResizeStop={handleResizeStop}
      style={{
        zIndex: win.zIndex,
      }}
      enableResizing={{
        top: true,
        right: true,
        bottom: true,
        left: true,
        topRight: true,
        bottomRight: true,
        bottomLeft: true,
        topLeft: true,
      }}
    >
      <div
        data-testid={`draggable-window-${id}`}
        className={`relative flex flex-col h-full bg-[var(--cx-panel)] border border-[var(--cx-primary)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),inset_0_0_0_1px_rgba(0,0,0,0.55),0_12px_32px_rgba(0,0,0,0.65),0_0_14px_var(--cx-primary-glow)] ${className}`}
        onClick={() => focusWindow(id)}
      >
        <div className="window-drag-handle relative flex items-center justify-between gap-3 px-2.5 py-1.5 bg-[var(--cx-chassis)] border-b border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi)] cursor-move select-none">
          <span className="flex min-w-0 items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--cx-primary)]">
            <span aria-hidden="true" className="pointer-events-none h-1.5 w-1.5 shrink-0 bg-[var(--cx-primary)] shadow-[0_0_4px_var(--cx-primary-glow)]" />
            <span className="truncate">{win.title}</span>
          </span>
          <div className="flex shrink-0 gap-1">
            <button
              onClick={(e) => {
                e.stopPropagation();
                minimizeWindow(id);
              }}
              className="w-6 h-6 flex items-center justify-center bg-[var(--cx-well)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_0_rgba(0,0,0,0.6)] font-mono text-[11px] font-bold leading-none text-[var(--cx-text)] hover:border-[var(--cx-warn)] hover:text-[var(--cx-warn)] active:translate-y-px active:shadow-[inset_0_1px_2px_rgba(0,0,0,0.7)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[var(--cx-primary)] transition-colors"
              title="Minimize"
            >
              −
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                closeWindow(id);
              }}
              className="w-6 h-6 flex items-center justify-center bg-[var(--cx-well)] border border-[var(--cx-hairline)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_1px_0_rgba(0,0,0,0.6)] font-mono text-[13px] font-bold leading-none text-[var(--cx-text)] hover:border-[var(--cx-danger)] hover:text-[var(--cx-danger)] active:translate-y-px active:shadow-[inset_0_1px_2px_rgba(0,0,0,0.7)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[var(--cx-primary)] transition-colors"
              title="Close"
            >
              ×
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-hidden">
          {children}
        </div>
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0.5 right-0.5 h-2.5 w-2.5 text-[var(--cx-primary-dim)]"
          viewBox="0 0 10 10"
        >
          <path d="M9 3L3 9M9 6L6 9" stroke="currentColor" strokeWidth="1" fill="none" />
        </svg>
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0.5 left-0.5 h-2.5 w-2.5 text-[var(--cx-primary-dim)]"
          viewBox="0 0 10 10"
        >
          <path d="M1 3L7 9M1 6L4 9" stroke="currentColor" strokeWidth="1" fill="none" />
        </svg>
      </div>
    </Rnd>
  );
};
