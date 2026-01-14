import React from 'react';
import { useWindowManager } from '../../src/hooks/useWindowManager';
import { TaskbarIcon } from './TaskbarIcon';
import { WindowID } from '../../src/contexts/WindowManagerContext';

interface TaskbarProps {
  cpuUsage?: number;
  memoryUsage?: number;
}

export const Taskbar: React.FC<TaskbarProps> = ({ cpuUsage = 0, memoryUsage = 0 }) => {
  const { windows, restoreWindow } = useWindowManager();

  const minimizedWindows = Array.from(windows.values()).filter(
    (window): window is import('../../src/contexts/WindowManagerContext').WindowState => 
      window !== undefined && 'isMinimized' in window && 'isVisible' in window && window.isMinimized && window.isVisible
  );

  const getMiniVisualization = (id: WindowID) => {
    switch (id) {
      case 'systemMonitor':
        return (
          <div className="flex items-end gap-0.5 h-full">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="w-1 bg-green-500"
                style={{
                  height: `${Math.random() * 100}%`,
                  opacity: 0.6 + Math.random() * 0.4,
                }}
              />
            ))}
          </div>
        );
      case 'memoryScanner':
        return (
          <div className="text-green-400 font-mono text-xs font-bold">
            SCAN
          </div>
        );
      case 'phreakingLab':
        return (
          <div className="flex items-center gap-1">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="w-1 h-1 rounded-full bg-green-500"
                style={{
                  opacity: 0.3 + (i * 0.2),
                }}
              />
            ))}
          </div>
        );
      case 'hexEditor':
        return (
          <div className="text-green-400 font-mono text-xs">
            0x...
          </div>
        );
      case 'ircClient':
        return (
          <div className="text-green-400 font-mono text-xs">
            IRC
          </div>
        );
      case 'exploitWorkshop':
        return (
          <div className="text-green-400 font-mono text-xs">
            EXP
          </div>
        );
      case 'fuzzer':
        return (
          <div className="text-green-400 font-mono text-xs">
            FUZ
          </div>
        );
      case 'aiTutor':
        return (
          <div className="text-green-400 font-mono text-xs">
            AI
          </div>
        );
      case 'archive':
        return (
          <div className="text-green-400 font-mono text-xs">
            ARC
          </div>
        );
      case 'scriptTerminal':
        return (
          <div className="text-green-400 font-mono text-xs">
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
    <div className="fixed bottom-0 left-0 right-0 z-[1500] bg-black border-t-2 border-green-500 shadow-[0_-4px_20px_rgba(0,255,65,0.3)]">
      <div className="flex items-center gap-2 px-4 py-2 overflow-x-auto">
        <div className="text-green-400 font-mono text-xs mr-2 flex-shrink-0">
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
