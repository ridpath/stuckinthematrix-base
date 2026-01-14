import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { compress, decompress } from 'lz-string';
import { GameState } from '../../types';
import { WindowState } from '../contexts/WindowManagerContext';

interface MatrixDB extends DBSchema {
  gameState: {
    key: string;
    value: {
      id: string;
      data: string;
      timestamp: number;
    };
  };
  windowStates: {
    key: string;
    value: {
      id: string;
      data: string;
      timestamp: number;
    };
  };
  hexEditorHistory: {
    key: string;
    value: {
      id: string;
      history: Array<{
        address: string;
        oldValue: string;
        newValue: string;
        timestamp: number;
      }>;
      currentIndex: number;
      timestamp: number;
    };
  };
  autoSaves: {
    key: number;
    value: {
      timestamp: number;
      gameStateData: string;
      windowStatesData: string;
    };
  };
}

const DB_NAME = 'matrix-breach-db';
const DB_VERSION = 1;

class PersistenceService {
  private db: IDBPDatabase<MatrixDB> | null = null;
  private autoSaveInterval: NodeJS.Timeout | null = null;
  private autoSaveCallbacks: Array<() => Promise<void>> = [];

  async init(): Promise<void> {
    if (this.db) return;

    this.db = await openDB<MatrixDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('gameState')) {
          db.createObjectStore('gameState', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('windowStates')) {
          db.createObjectStore('windowStates', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('hexEditorHistory')) {
          db.createObjectStore('hexEditorHistory', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('autoSaves')) {
          const autoSaveStore = db.createObjectStore('autoSaves', { keyPath: 'timestamp' });
          autoSaveStore.createIndex('by-timestamp', 'timestamp');
        }
      },
    });
  }

  async saveGameState(state: GameState): Promise<void> {
    await this.init();
    if (!this.db) return;

    const compressed = compress(JSON.stringify(state));
    await this.db.put('gameState', {
      id: 'current',
      data: compressed,
      timestamp: Date.now(),
    });
  }

  async loadGameState(): Promise<GameState | null> {
    await this.init();
    if (!this.db) return null;

    const stored = await this.db.get('gameState', 'current');
    if (!stored) return null;

    try {
      const decompressed = decompress(stored.data);
      return decompressed ? JSON.parse(decompressed) : null;
    } catch (e) {
      console.error('Failed to load game state:', e);
      return null;
    }
  }

  async saveWindowStates(states: Map<string, WindowState>): Promise<void> {
    await this.init();
    if (!this.db) return;

    const statesObj: Record<string, WindowState> = {};
    states.forEach((state, id) => {
      statesObj[id] = state;
    });

    const compressed = compress(JSON.stringify(statesObj));
    await this.db.put('windowStates', {
      id: 'current',
      data: compressed,
      timestamp: Date.now(),
    });
  }

  async loadWindowStates(): Promise<Map<string, WindowState> | null> {
    await this.init();
    if (!this.db) return null;

    const stored = await this.db.get('windowStates', 'current');
    if (!stored) return null;

    try {
      const decompressed = decompress(stored.data);
      if (!decompressed) return null;

      const parsed = JSON.parse(decompressed);
      const windowMap = new Map<string, WindowState>();
      Object.entries(parsed).forEach(([id, state]) => {
        windowMap.set(id, state as WindowState);
      });
      return windowMap;
    } catch (e) {
      console.error('Failed to load window states:', e);
      return null;
    }
  }

  async saveHexEditorHistory(
    history: Array<{
      address: string;
      oldValue: string;
      newValue: string;
      timestamp: number;
    }>,
    currentIndex: number
  ): Promise<void> {
    await this.init();
    if (!this.db) return;

    await this.db.put('hexEditorHistory', {
      id: 'current',
      history,
      currentIndex,
      timestamp: Date.now(),
    });
  }

  async loadHexEditorHistory(): Promise<{
    history: Array<{
      address: string;
      oldValue: string;
      newValue: string;
      timestamp: number;
    }>;
    currentIndex: number;
  } | null> {
    await this.init();
    if (!this.db) return null;

    const stored = await this.db.get('hexEditorHistory', 'current');
    if (!stored) return null;

    return {
      history: stored.history,
      currentIndex: stored.currentIndex,
    };
  }

  async createAutoSave(gameState: GameState, windowStates: Map<string, WindowState>): Promise<void> {
    await this.init();
    if (!this.db) return;

    const timestamp = Date.now();
    const statesObj: Record<string, WindowState> = {};
    windowStates.forEach((state, id) => {
      statesObj[id] = state;
    });

    await this.db.put('autoSaves', {
      timestamp,
      gameStateData: compress(JSON.stringify(gameState)),
      windowStatesData: compress(JSON.stringify(statesObj)),
    });

    const allAutoSaves = await this.db.getAllKeys('autoSaves');
    if (allAutoSaves.length > 10) {
      const toDelete = allAutoSaves.slice(0, allAutoSaves.length - 10);
      for (const key of toDelete) {
        await this.db.delete('autoSaves', key);
      }
    }
  }

  async getAutoSaves(): Promise<Array<{ timestamp: number }>> {
    await this.init();
    if (!this.db) return [];

    const saves = await this.db.getAll('autoSaves');
    return saves.map(s => ({ timestamp: s.timestamp })).sort((a, b) => b.timestamp - a.timestamp);
  }

  async loadAutoSave(timestamp: number): Promise<{
    gameState: GameState;
    windowStates: Map<string, WindowState>;
  } | null> {
    await this.init();
    if (!this.db) return null;

    const save = await this.db.get('autoSaves', timestamp);
    if (!save) return null;

    try {
      const gameStateStr = decompress(save.gameStateData);
      const windowStatesStr = decompress(save.windowStatesData);

      if (!gameStateStr || !windowStatesStr) return null;

      const gameState = JSON.parse(gameStateStr);
      const windowStatesObj = JSON.parse(windowStatesStr);

      const windowStates = new Map<string, WindowState>();
      Object.entries(windowStatesObj).forEach(([id, state]) => {
        windowStates.set(id, state as WindowState);
      });

      return { gameState, windowStates };
    } catch (e) {
      console.error('Failed to load auto save:', e);
      return null;
    }
  }

  startAutoSave(intervalMs: number = 30000): void {
    if (this.autoSaveInterval) {
      clearInterval(this.autoSaveInterval);
    }

    this.autoSaveInterval = setInterval(async () => {
      for (const callback of this.autoSaveCallbacks) {
        try {
          await callback();
        } catch (e) {
          console.error('Auto-save callback failed:', e);
        }
      }
    }, intervalMs);
  }

  stopAutoSave(): void {
    if (this.autoSaveInterval) {
      clearInterval(this.autoSaveInterval);
      this.autoSaveInterval = null;
    }
  }

  registerAutoSaveCallback(callback: () => Promise<void>): void {
    this.autoSaveCallbacks.push(callback);
  }

  unregisterAutoSaveCallback(callback: () => Promise<void>): void {
    this.autoSaveCallbacks = this.autoSaveCallbacks.filter(cb => cb !== callback);
  }

  async migrateFromLocalStorage(): Promise<void> {
    await this.init();
    
    const gameStateKey = 'matrix-game-state';
    const windowStateKey = 'matrix-window-states';

    const gameStateStr = localStorage.getItem(gameStateKey);
    if (gameStateStr) {
      try {
        const gameState = JSON.parse(gameStateStr);
        await this.saveGameState(gameState);
        localStorage.removeItem(gameStateKey);
      } catch (e) {
        console.warn('Failed to migrate game state:', e);
      }
    }

    const windowStateStr = localStorage.getItem(windowStateKey);
    if (windowStateStr) {
      try {
        const windowStatesObj = JSON.parse(windowStateStr);
        const windowStates = new Map<string, WindowState>();
        Object.entries(windowStatesObj).forEach(([id, state]) => {
          windowStates.set(id, state as WindowState);
        });
        await this.saveWindowStates(windowStates);
        localStorage.removeItem(windowStateKey);
      } catch (e) {
        console.warn('Failed to migrate window states:', e);
      }
    }
  }

  async clearAllData(): Promise<void> {
    await this.init();
    if (!this.db) return;

    await this.db.clear('gameState');
    await this.db.clear('windowStates');
    await this.db.clear('hexEditorHistory');
    await this.db.clear('autoSaves');
  }
}

export const persistenceService = new PersistenceService();
