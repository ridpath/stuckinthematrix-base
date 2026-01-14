import { useState, useCallback, useEffect, useRef } from 'react';
import { persistenceService } from '../services/persistenceService';

export interface HexEdit {
  address: string;
  oldValue: string;
  newValue: string;
  timestamp: number;
}

const MAX_HISTORY = 100;

export const useHexEditorHistory = () => {
  const [history, setHistory] = useState<HexEdit[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isLoaded, setIsLoaded] = useState(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        await persistenceService.init();
        const stored = await persistenceService.loadHexEditorHistory();
        if (stored) {
          setHistory(stored.history);
          setCurrentIndex(stored.currentIndex);
        }
        setIsLoaded(true);
      } catch (e) {
        console.warn('Failed to load hex editor history:', e);
        setIsLoaded(true);
      }
    };

    loadHistory();
  }, []);

  useEffect(() => {
    if (!isLoaded) return;

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(async () => {
      try {
        await persistenceService.saveHexEditorHistory(history, currentIndex);
      } catch (e) {
        console.error('Failed to save hex editor history:', e);
      }
    }, 500);

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [history, currentIndex, isLoaded]);

  const addEdit = useCallback((address: string, oldValue: string, newValue: string) => {
    setHistory(prev => {
      const newHistory = prev.slice(0, currentIndex + 1);
      newHistory.push({
        address,
        oldValue,
        newValue,
        timestamp: Date.now(),
      });
      
      if (newHistory.length > MAX_HISTORY) {
        return newHistory.slice(newHistory.length - MAX_HISTORY);
      }
      return newHistory;
    });
    setCurrentIndex(prev => {
      const newIndex = prev + 1;
      return newIndex >= MAX_HISTORY ? MAX_HISTORY - 1 : newIndex;
    });
  }, [currentIndex]);

  const undo = useCallback((): HexEdit | null => {
    if (currentIndex < 0) return null;
    
    const edit = history[currentIndex];
    setCurrentIndex(prev => prev - 1);
    return edit;
  }, [currentIndex, history]);

  const redo = useCallback((): HexEdit | null => {
    if (currentIndex >= history.length - 1) return null;
    
    const edit = history[currentIndex + 1];
    setCurrentIndex(prev => prev + 1);
    return edit;
  }, [currentIndex, history]);

  const canUndo = currentIndex >= 0;
  const canRedo = currentIndex < history.length - 1;

  const clearHistory = useCallback(() => {
    setHistory([]);
    setCurrentIndex(-1);
  }, []);

  const getHistoryStats = useCallback(() => {
    return {
      totalEdits: history.length,
      currentPosition: currentIndex + 1,
      canUndo,
      canRedo,
    };
  }, [history.length, currentIndex, canUndo, canRedo]);

  return {
    addEdit,
    undo,
    redo,
    canUndo,
    canRedo,
    clearHistory,
    getHistoryStats,
    history,
    isLoaded,
  };
};
