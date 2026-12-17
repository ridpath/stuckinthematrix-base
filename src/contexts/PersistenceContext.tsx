import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { persistenceService } from '../services/persistenceService';
import { GameState } from '../../types';
import { WindowState } from './WindowManagerContext';

interface PersistenceContextType {
  isInitialized: boolean;
  /** True when this tab owns the shared save record (single-writer lease). */
  isWriteLeader: boolean;
  saveGameState: (state: GameState) => Promise<void>;
  loadGameState: () => Promise<GameState | null>;
  saveWindowStates: (states: Map<string, WindowState>) => Promise<void>;
  loadWindowStates: () => Promise<Map<string, WindowState> | null>;
  saveHexEditorHistory: (
    history: Array<{
      address: string;
      oldValue: string;
      newValue: string;
      timestamp: number;
    }>,
    currentIndex: number
  ) => Promise<void>;
  loadHexEditorHistory: () => Promise<{
    history: Array<{
      address: string;
      oldValue: string;
      newValue: string;
      timestamp: number;
    }>;
    currentIndex: number;
  } | null>;
  createAutoSave: (gameState: GameState, windowStates: Map<string, WindowState>) => Promise<void>;
  getAutoSaves: () => Promise<Array<{ timestamp: number }>>;
  loadAutoSave: (timestamp: number) => Promise<{
    gameState: GameState;
    windowStates: Map<string, WindowState>;
  } | null>;
  clearAllData: () => Promise<void>;
  lastAutoSave: number | null;
  registerAutoSaveCallback: (callback: () => Promise<void>) => void;
  unregisterAutoSaveCallback: (callback: () => Promise<void>) => void;
  startAutoSave: (interval: number) => void;
  stopAutoSave: () => void;
}

const PersistenceContext = createContext<PersistenceContextType | undefined>(undefined);

export const PersistenceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isWriteLeader, setIsWriteLeader] = useState(false);
  const [lastAutoSave, setLastAutoSave] = useState<number | null>(null);

  useEffect(() => {
    const initPersistence = async () => {
      try {
        await persistenceService.init();
        // Claim the shared-save lease before any write (migration included).
        await persistenceService.claimWriteLease();
        setIsWriteLeader(persistenceService.isWriteLeader());
        await persistenceService.migrateFromLocalStorage();
        setIsInitialized(true);
      } catch (e) {
        console.error('Failed to initialize persistence:', e);
      }
    };

    initPersistence();

    return () => {
      persistenceService.stopAutoSave();
    };
  }, []);

  const saveGameState = useCallback(async (state: GameState) => {
    await persistenceService.saveGameState(state);
  }, []);

  const loadGameState = useCallback(async () => {
    return await persistenceService.loadGameState();
  }, []);

  const saveWindowStates = useCallback(async (states: Map<string, WindowState>) => {
    await persistenceService.saveWindowStates(states);
  }, []);

  const loadWindowStates = useCallback(async () => {
    return await persistenceService.loadWindowStates();
  }, []);

  const saveHexEditorHistory = useCallback(
    async (
      history: Array<{
        address: string;
        oldValue: string;
        newValue: string;
        timestamp: number;
      }>,
      currentIndex: number
    ) => {
      await persistenceService.saveHexEditorHistory(history, currentIndex);
    },
    []
  );

  const loadHexEditorHistory = useCallback(async () => {
    return await persistenceService.loadHexEditorHistory();
  }, []);

  const createAutoSave = useCallback(async (gameState: GameState, windowStates: Map<string, WindowState>) => {
    await persistenceService.createAutoSave(gameState, windowStates);
    setLastAutoSave(Date.now());
  }, []);

  const getAutoSaves = useCallback(async () => {
    return await persistenceService.getAutoSaves();
  }, []);

  const loadAutoSave = useCallback(async (timestamp: number) => {
    return await persistenceService.loadAutoSave(timestamp);
  }, []);

  const clearAllData = useCallback(async () => {
    await persistenceService.clearAllData();
    setLastAutoSave(null);
  }, []);

  const registerAutoSaveCallback = useCallback((callback: () => Promise<void>) => {
    persistenceService.registerAutoSaveCallback(callback);
  }, []);

  const unregisterAutoSaveCallback = useCallback((callback: () => Promise<void>) => {
    persistenceService.unregisterAutoSaveCallback(callback);
  }, []);

  const startAutoSave = useCallback((interval: number) => {
    persistenceService.startAutoSave(interval);
  }, []);

  const stopAutoSave = useCallback(() => {
    persistenceService.stopAutoSave();
  }, []);

  return (
    <PersistenceContext.Provider
      value={{
        isInitialized,
        isWriteLeader,
        saveGameState,
        loadGameState,
        saveWindowStates,
        loadWindowStates,
        saveHexEditorHistory,
        loadHexEditorHistory,
        createAutoSave,
        getAutoSaves,
        loadAutoSave,
        clearAllData,
        lastAutoSave,
        registerAutoSaveCallback,
        unregisterAutoSaveCallback,
        startAutoSave,
        stopAutoSave,
      }}
    >
      {children}
    </PersistenceContext.Provider>
  );
};

export const usePersistence = () => {
  const context = useContext(PersistenceContext);
  if (!context) {
    throw new Error('usePersistence must be used within PersistenceProvider');
  }
  return context;
};
