import React, { useEffect, useRef } from 'react';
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

  const window = getWindow(id);
  const rndRef = useRef<Rnd>(null);

  useEffect(() => {
    if (window && rndRef.current) {
      rndRef.current.updatePosition(window.position);
      rndRef.current.updateSize(window.size);
    }
  }, [window?.isMinimized]);

  if (!window || !window.isVisible || window.isMinimized) {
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
        x: window.position.x,
        y: window.position.y,
        width: window.size.width,
        height: window.size.height,
      }}
      minWidth={minWidth}
      minHeight={minHeight}
      maxWidth={maxWidth}
      maxHeight={maxHeight}
      bounds="parent"
      dragHandleClassName="window-drag-handle"
      onDragStop={handleDragStop}
      onResizeStop={handleResizeStop}
      style={{
        zIndex: window.zIndex,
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
        className={`flex flex-col h-full bg-black border-2 border-green-500 shadow-[0_0_20px_rgba(0,255,65,0.5)] ${className}`}
        onClick={() => focusWindow(id)}
      >
        <div className="window-drag-handle flex items-center justify-between px-3 py-2 bg-green-950 border-b border-green-500 cursor-move select-none">
          <span className="font-mono text-green-400 text-sm tracking-wider">
            {window.title}
          </span>
          <div className="flex gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                minimizeWindow(id);
              }}
              className="w-6 h-6 flex items-center justify-center bg-yellow-600 hover:bg-yellow-500 text-black font-bold rounded transition-colors"
              title="Minimize"
            >
              −
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                closeWindow(id);
              }}
              className="w-6 h-6 flex items-center justify-center bg-red-600 hover:bg-red-500 text-white font-bold rounded transition-colors"
              title="Close"
            >
              ×
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-hidden">
          {children}
        </div>
      </div>
    </Rnd>
  );
};
