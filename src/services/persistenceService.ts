import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { compress, decompress } from 'lz-string';
import { GameState } from '../../types';
import { WindowState } from '../contexts/WindowManagerContext';
import { migrateGameState } from './migrations';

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

/**
 * One save record is shared by every tab on the origin, so only one tab may
 * write it. The lease is a Web Lock held for the document lifetime (browsers
 * release it automatically on unload); a follower tab stays read-only and
 * offers a reload to take over. The localStorage lease is a fallback for
 * browsers without the Web Locks API.
 */
const WRITE_LOCK_NAME = 'matrix-breach-save-writer';
const FALLBACK_LEASE_KEY = 'matrix-breach-save-writer-v1';

class PersistenceService {
  private db: IDBPDatabase<MatrixDB> | null = null;
  private autoSaveInterval: NodeJS.Timeout | null = null;
  private autoSaveCallbacks: Array<() => Promise<void>> = [];
  private readonly tabId = `tab-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  private writeLeader = false;
  private leasePromise: Promise<boolean> | null = null;
  private releaseLeaseFn: (() => void) | null = null;
  private fallbackLeaseTimer: ReturnType<typeof setInterval> | null = null;
  private pagehideBound = false;

  /** True when this tab owns the shared save record and may write it. */
  isWriteLeader(): boolean {
    return this.writeLeader;
  }

  /**
   * Claims the single-writer lease once per document. Cached so React
   * StrictMode's double effect cannot make the same tab deny itself.
   */
  claimWriteLease(): Promise<boolean> {
    if (!this.leasePromise) this.leasePromise = this.acquireWriteLease();
    return this.leasePromise;
  }

  /** Waits for the first lease decision before a write tries to commit. */
  private async ensureWriteLeadership(): Promise<boolean> {
    if (this.writeLeader) return true;
    await this.claimWriteLease();
    return this.writeLeader;
  }

  private async acquireWriteLease(): Promise<boolean> {
    if (typeof window === 'undefined') {
      this.writeLeader = true;
      return true;
    }
    if (!this.pagehideBound) {
      this.pagehideBound = true;
      // Defer so the App's own pagehide save flush still sees writeLeader=true;
      // the browser also releases Web Locks automatically on unload.
      window.addEventListener('pagehide', () => {
        setTimeout(() => this.releaseWriteLease(), 0);
      });
    }

    const locks = (navigator as unknown as { locks?: { request?: (...args: unknown[]) => Promise<unknown> } }).locks;
    if (locks && typeof locks.request === 'function') {
      for (let attempt = 0; attempt < 4; attempt += 1) {
        const status = await new Promise<'granted' | 'denied'>((resolve) => {
          let settled = false;
          const settle = (value: 'granted' | 'denied') => {
            if (settled) return;
            settled = true;
            resolve(value);
          };
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (locks.request as any)(WRITE_LOCK_NAME, { ifAvailable: true }, async (lock: unknown) => {
            if (!lock) {
              settle('denied');
              return;
            }
            this.writeLeader = true;
            settle('granted');
            await new Promise<void>((release) => {
              this.releaseLeaseFn = release;
            });
            this.writeLeader = false;
            this.releaseLeaseFn = null;
          }).catch(() => settle('denied'));
        });
        if (status === 'granted') return true;
        // A reload can briefly overlap the outgoing document's lock release.
        await new Promise((resolve) => setTimeout(resolve, 120));
      }
      this.writeLeader = false;
      return false;
    }

    return this.acquireFallbackLease();
  }

  private writeFallbackLease(): void {
    try {
      window.localStorage.setItem(
        FALLBACK_LEASE_KEY,
        JSON.stringify({ id: this.tabId, expires: Date.now() + 5000 }),
      );
    } catch {
      /* storage blocked: this tab still plays, just cannot coordinate */
    }
  }

  private acquireFallbackLease(): boolean {
    try {
      const raw = window.localStorage.getItem(FALLBACK_LEASE_KEY);
      const owner = raw ? JSON.parse(raw) : null;
      if (owner && owner.id !== this.tabId && Number(owner.expires) > Date.now()) {
        this.writeLeader = false;
        return false;
      }
      this.writeLeader = true;
      this.writeFallbackLease();
      this.fallbackLeaseTimer = setInterval(() => {
        try {
          const currentRaw = window.localStorage.getItem(FALLBACK_LEASE_KEY);
          const current = currentRaw ? JSON.parse(currentRaw) : null;
          if (current && current.id !== this.tabId && Number(current.expires) > Date.now()) {
            this.writeLeader = false;
            return;
          }
          this.writeFallbackLease();
        } catch {
          /* ignore */
        }
      }, 2000);
      return true;
    } catch {
      this.writeLeader = true;
      return true;
    }
  }

  releaseWriteLease(): void {
    if (this.fallbackLeaseTimer !== null) {
      clearInterval(this.fallbackLeaseTimer);
      this.fallbackLeaseTimer = null;
    }
    if (typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem(FALLBACK_LEASE_KEY);
        const owner = raw ? JSON.parse(raw) : null;
        if (owner?.id === this.tabId) window.localStorage.removeItem(FALLBACK_LEASE_KEY);
      } catch {
        /* ignore */
      }
    }
    const release = this.releaseLeaseFn;
    this.releaseLeaseFn = null;
    if (release) release();
    this.writeLeader = false;
  }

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
          db.createObjectStore('autoSaves', { keyPath: 'timestamp' });
        }
      },
    });
  }

  async saveGameState(state: GameState): Promise<void> {
    // A follower tab must never overwrite the owner's progress (liveplay F22).
    if (!(await this.ensureWriteLeadership())) return;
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
      if (!decompressed) return null;
      return migrateGameState(JSON.parse(decompressed));
    } catch (e) {
      console.error('Failed to load game state:', e);
      return null;
    }
  }

  async saveWindowStates(states: Map<string, WindowState>): Promise<void> {
    if (!(await this.ensureWriteLeadership())) return;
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
    if (!(await this.ensureWriteLeadership())) return;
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
    if (!(await this.ensureWriteLeadership())) return;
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

      const gameState = migrateGameState(JSON.parse(gameStateStr));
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
        const gameState = migrateGameState(JSON.parse(gameStateStr));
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
    if (!(await this.ensureWriteLeadership())) return;
    await this.init();
    if (!this.db) return;

    await this.db.clear('gameState');
    await this.db.clear('windowStates');
    await this.db.clear('hexEditorHistory');
    await this.db.clear('autoSaves');
  }
}

export const persistenceService = new PersistenceService();
