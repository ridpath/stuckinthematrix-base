import React, { createContext, useState, useCallback, useEffect } from 'react';
import { persistenceService } from '../services/persistenceService';

export type WindowID = 
  | 'memoryScanner' 
  | 'hexEditor' 
  | 'systemMonitor' 
  | 'exploitWorkshop' 
  | 'fuzzer' 
  | 'ircClient' 
  | 'phreakingLab' 
  | 'aiTutor' 
  | 'archive' 
  | 'scriptTerminal';

export interface WindowState {
  id: WindowID;
  title: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  isMinimized: boolean;
  isVisible: boolean;
  zIndex: number;
}

interface WindowManagerContextType {
  windows: Map<WindowID, WindowState>;
  focusWindow: (id: WindowID) => void;
  minimizeWindow: (id: WindowID) => void;
  restoreWindow: (id: WindowID) => void;
  toggleWindow: (id: WindowID) => void;
  updatePosition: (id: WindowID, x: number, y: number) => void;
  updateSize: (id: WindowID, width: number, height: number) => void;
  closeWindow: (id: WindowID) => void;
  getWindow: (id: WindowID) => WindowState | undefined;
  highestZIndex: number;
  isLoaded: boolean;
}

const defaultPositions: Record<WindowID, { x: number; y: number }> = {
  memoryScanner: { x: 50, y: 50 },
  hexEditor: { x: 100, y: 100 },
  systemMonitor: { x: 150, y: 150 },
  exploitWorkshop: { x: 200, y: 200 },
  fuzzer: { x: 250, y: 250 },
  ircClient: { x: 300, y: 300 },
  phreakingLab: { x: 350, y: 350 },
  aiTutor: { x: 400, y: 400 },
  archive: { x: 450, y: 450 },
  scriptTerminal: { x: 500, y: 500 },
};

const defaultSizes: Record<WindowID, { width: number; height: number }> = {
  memoryScanner: { width: 800, height: 600 },
  hexEditor: { width: 900, height: 650 },
  systemMonitor: { width: 700, height: 500 },
  exploitWorkshop: { width: 850, height: 700 },
  fuzzer: { width: 750, height: 550 },
  ircClient: { width: 900, height: 600 },
  phreakingLab: { width: 800, height: 650 },
  aiTutor: { width: 700, height: 500 },
  archive: { width: 1000, height: 700 },
  scriptTerminal: { width: 800, height: 500 },
};

const windowTitles: Record<WindowID, string> = {
  memoryScanner: 'Memory Scanner',
  hexEditor: 'Hex Editor',
  systemMonitor: 'System Monitor',
  exploitWorkshop: 'Exploit Workshop',
  fuzzer: 'Fuzzer',
  ircClient: 'IRC Client',
  phreakingLab: 'Phreaking Lab',
  aiTutor: 'AI Tutor',
  archive: 'Archive',
  scriptTerminal: 'Script Terminal',
};

export const WindowManagerContext = createContext<WindowManagerContextType | undefined>(undefined);

const BASE_Z_INDEX = 1000;

const createInitialWindows = (): Map<WindowID, WindowState> => {
  const initialWindows = new Map<WindowID, WindowState>();
  (Object.keys(defaultPositions) as WindowID[]).forEach((id, index) => {
    initialWindows.set(id, {
      id,
      title: windowTitles[id],
      position: defaultPositions[id],
      size: defaultSizes[id],
      isMinimized: false,
      // IRC client was previously always rendered; keep it visible by default
      // so the game-start experience matches the original behavior.
      isVisible: false,
      zIndex: BASE_Z_INDEX + index,
    });
  });
  return initialWindows;
};

export const WindowManagerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [windows, setWindows] = useState<Map<WindowID, WindowState>>(createInitialWindows);
  const [highestZIndex, setHighestZIndex] = useState(BASE_Z_INDEX + 10);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loadWindowStates = async () => {
      try {
        await persistenceService.init();
        const stored = await persistenceService.loadWindowStates();
        if (stored && stored.size > 0) {
          setWindows(stored);
        }
        setIsLoaded(true);
      } catch (e) {
        console.warn('Failed to restore window states:', e);
        setIsLoaded(true);
      }
    };

    loadWindowStates();
  }, []);

  useEffect(() => {
    if (!isLoaded) return;

    const saveWindowStates = async () => {
      try {
        await persistenceService.saveWindowStates(windows);
      } catch (e) {
        console.error('Failed to save window states:', e);
      }
    };

    const debounceTimeout = setTimeout(saveWindowStates, 500);
    return () => clearTimeout(debounceTimeout);
  }, [windows, isLoaded]);

  const focusWindow = useCallback((id: WindowID) => {
    setWindows(prev => {
      const newMap = new Map(prev);
      const window = newMap.get(id);
      if (window && typeof window === 'object') {
        const newZIndex = highestZIndex + 1;
        setHighestZIndex(newZIndex);
        newMap.set(id, { ...window, zIndex: newZIndex, isVisible: true, isMinimized: false } as WindowState);
      }
      return newMap;
    });
  }, [highestZIndex]);

  const minimizeWindow = useCallback((id: WindowID) => {
    setWindows(prev => {
      const newMap = new Map(prev);
      const window = newMap.get(id);
      if (window && typeof window === 'object') {
        newMap.set(id, { ...window, isMinimized: true } as WindowState);
      }
      return newMap;
    });
  }, []);

  const restoreWindow = useCallback((id: WindowID) => {
    setWindows(prev => {
      const newMap = new Map(prev);
      const window = newMap.get(id);
      if (window && typeof window === 'object') {
        const newZIndex = highestZIndex + 1;
        setHighestZIndex(newZIndex);
        newMap.set(id, { ...window, isMinimized: false, isVisible: true, zIndex: newZIndex } as WindowState);
      }
      return newMap;
    });
  }, [highestZIndex]);

  const toggleWindow = useCallback((id: WindowID) => {
    setWindows(prev => {
      const newMap = new Map(prev);
      const window = newMap.get(id);
      if (window && typeof window === 'object' && 'isVisible' in window && 'isMinimized' in window) {
        if (window.isVisible && !window.isMinimized) {
          newMap.set(id, { ...window, isVisible: false } as WindowState);
        } else {
          const newZIndex = highestZIndex + 1;
          setHighestZIndex(newZIndex);
          newMap.set(id, { ...window, isVisible: true, isMinimized: false, zIndex: newZIndex } as WindowState);
        }
      }
      return newMap;
    });
  }, [highestZIndex]);

  const updatePosition = useCallback((id: WindowID, x: number, y: number) => {
    setWindows(prev => {
      const newMap = new Map(prev);
      const window = newMap.get(id);
      if (window && typeof window === 'object') {
        newMap.set(id, { ...window, position: { x, y } } as WindowState);
      }
      return newMap;
    });
  }, []);

  const updateSize = useCallback((id: WindowID, width: number, height: number) => {
    setWindows(prev => {
      const newMap = new Map(prev);
      const window = newMap.get(id);
      if (window && typeof window === 'object') {
        newMap.set(id, { ...window, size: { width, height } } as WindowState);
      }
      return newMap;
    });
  }, []);

  const closeWindow = useCallback((id: WindowID) => {
    setWindows(prev => {
      const newMap = new Map(prev);
      const window = newMap.get(id);
      if (window && typeof window === 'object') {
        newMap.set(id, { ...window, isVisible: false } as WindowState);
      }
      return newMap;
    });
  }, []);

  const getWindow = useCallback((id: WindowID) => {
    return windows.get(id);
  }, [windows]);

  return (
    <WindowManagerContext.Provider
      value={{
        windows,
        focusWindow,
        minimizeWindow,
        restoreWindow,
        toggleWindow,
        updatePosition,
        updateSize,
        closeWindow,
        getWindow,
        highestZIndex,
        isLoaded,
      }}
    >
      {children}
    </WindowManagerContext.Provider>
  );
};
