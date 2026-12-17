import React from 'react';
import { useWindowManager } from '../../src/hooks/useWindowManager';
import { TaskbarIcon } from './TaskbarIcon';
import { WindowID, WindowState } from '../../src/contexts/WindowManagerContext';

interface TaskbarProps {
  cpuUsage?: number;
  memoryUsage?: number;
}

export const Taskbar: React.FC<TaskbarProps> = ({ cpuUsage = 0, memoryUsage = 0 }) => {
  const { windows, restoreWindow } = useWindowManager();

  const minimizedWindows = Array.from(windows.values()).filter(
    (window): window is WindowState => {
      if (!window) return false;
      const w = window as WindowState;
      return w.isMinimized === true && w.isVisible === true;
    }
  );

  const getMiniVisualization = (id: WindowID) => {
    switch (id) {
      case 'systemMonitor':
        return (
          <div className="flex items-end gap-0.5 h-full">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="w-1 bg-[var(--cx-primary)]"
                style={{
                  height: `${40 + 55 * Math.abs(Math.sin((i + 1) * 1.3))}%`,
                  opacity: 0.6 + 0.4 * Math.abs(Math.cos((i + 1) * 0.9)),
                }}
              />
            ))}
          </div>
        );
      case 'memoryScanner':
        return (
          <div className="text-[var(--cx-primary)] font-mono text-xs tabular-nums font-bold">
            SCAN
          </div>
        );
      case 'phreakingLab':
        return (
          <div className="flex items-center gap-1">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="w-1 h-1 rounded-full bg-[var(--cx-primary)]"
                style={{
                  opacity: 0.3 + (i * 0.2),
                }}
              />
            ))}
          </div>
        );
      case 'hexEditor':
        return (
          <div className="text-[var(--cx-primary)] font-mono text-xs tabular-nums">
            0x...
          </div>
        );
      case 'ircClient':
        return (
          <div className="text-[var(--cx-primary)] font-mono text-xs tabular-nums">
            IRC
          </div>
        );
      case 'exploitWorkshop':
        return (
          <div className="text-[var(--cx-primary)] font-mono text-xs tabular-nums">
            EXP
          </div>
        );
      case 'fuzzer':
        return (
          <div className="text-[var(--cx-primary)] font-mono text-xs tabular-nums">
            FUZ
          </div>
        );
      case 'aiTutor':
        return (
          <div className="text-[var(--cx-primary)] font-mono text-xs tabular-nums">
            AI
          </div>
        );
      case 'archive':
        return (
          <div className="text-[var(--cx-primary)] font-mono text-xs tabular-nums">
            ARC
          </div>
        );
      case 'scriptTerminal':
        return (
          <div className="text-[var(--cx-primary)] font-mono text-xs tabular-nums">
            $&gt;
          </div>
        );
      default:
        return null;
    }
  };

  if (minimizedWindows.length === 0) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[1500] bg-[var(--cx-void)] border-t border-[var(--cx-primary-dim)] shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_-6px_18px_rgba(0,0,0,0.6)]">
      <div className="flex items-center gap-2 px-4 py-1.5 overflow-x-auto custom-scrollbar">
        <div className="text-[var(--cx-text-muted)] font-mono text-[11px] font-bold uppercase tracking-[0.2em] mr-2 flex-shrink-0">
          WINDOWS:
        </div>
        {minimizedWindows.map((window) => (
          <TaskbarIcon
            key={window.id}
            id={window.id}
            title={window.title}
            onClick={() => restoreWindow(window.id)}
            miniVisualization={getMiniVisualization(window.id)}
          />
        ))}
      </div>
    </div>
  );
};
