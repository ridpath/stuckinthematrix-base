
import React, { useEffect, useRef, useState } from 'react';
import { GameState } from '../types';

interface ThemeSelectorProps {
  gameState: GameState;
  onThemeChange: (theme: 'matrix' | 'phosphor' | 'kernel_gold' | 'midnight') => void;
}

export interface ThemePalette {
  primary: string;
  primaryDim: string;
  secondary: string;
  panel: string;
  well: string;
  text: string;
  textMuted: string;
}

const THEMES = [
  { 
    id: 'matrix', 
    name: 'Matrix Green', 
    colors: { primary: '#00ff00', bg: '#0a0a0a' },
    description: 'Classic green-on-black terminal aesthetic'
  },
  { 
    id: 'midnight', 
    name: 'Midnight Blue', 
    colors: { primary: '#60a5fa', bg: '#0c1323' },
    description: 'Dark blue cyberpunk theme'
  },
  { 
    id: 'phosphor', 
    name: 'Phosphor Green', 
    colors: { primary: '#33ff33', bg: '#001100' },
    description: 'Vintage CRT phosphor glow - Unlock at Level 11'
  },
  { 
    id: 'kernel_gold', 
    name: 'Kernel Gold', 
    colors: { primary: '#fbbf24', bg: '#1a0f00' },
    description: 'Ring 0 privilege mode - Unlock at Level 37'
  }
];

const THEME_PALETTE_FALLBACK: Record<string, ThemePalette> = {
  matrix: { primary: '#22c55e', primaryDim: '#15803d', secondary: '#38bdf8', panel: '#0d130f', well: '#050806', text: '#d4d4d8', textMuted: '#a1a1aa' },
  midnight: { primary: '#60a5fa', primaryDim: '#2563eb', secondary: '#c4b5fd', panel: '#0c1626', well: '#060d1a', text: '#dbeafe', textMuted: '#a3b4cf' },
  phosphor: { primary: '#33ff33', primaryDim: '#1fa51f', secondary: '#a3e635', panel: '#04170a', well: '#010b04', text: '#d1fadf', textMuted: '#9fc7aa' },
  kernel_gold: { primary: '#fbbf24', primaryDim: '#b45309', secondary: '#fb923c', panel: '#1c1205', well: '#100a02', text: '#fef3c7', textMuted: '#c9b68a' },
};

/** Live theme palette for canvas renderers: reads the --cx-* tokens from the themed root. */
export function getActiveThemePalette(): ThemePalette {
  const fallbackKey = typeof document !== 'undefined'
    ? document.documentElement.getAttribute('data-theme') || 'matrix'
    : 'matrix';
  const fallback = THEME_PALETTE_FALLBACK[fallbackKey] ?? THEME_PALETTE_FALLBACK.matrix;
  if (typeof document === 'undefined') return fallback;
  const el = document.querySelector('[data-theme]') ?? document.documentElement;
  const cs = getComputedStyle(el);
  const read = (name: string, fb: string) => cs.getPropertyValue(name).trim() || fb;
  return {
    primary: read('--cx-primary', fallback.primary),
    primaryDim: read('--cx-primary-dim', fallback.primaryDim),
    secondary: read('--cx-secondary', fallback.secondary),
    panel: read('--cx-panel', fallback.panel),
    well: read('--cx-well', fallback.well),
    text: read('--cx-text', fallback.text),
    textMuted: read('--cx-text-muted', fallback.textMuted),
  };
}

export const ThemeSelector: React.FC<ThemeSelectorProps> = ({ gameState, onThemeChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const unlockedThemes = gameState.unlockedThemes || ['matrix', 'midnight'];
  const activeTheme = gameState.activeTheme || 'matrix';
  const currentTheme = THEMES.find(t => t.id === activeTheme) || THEMES[0];

  // Escape and outside clicks dismiss the menu (QA N-15).
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setIsOpen(false);
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [isOpen]);

  return (
    <div ref={rootRef} className="relative z-[100]">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="px-3 py-1.5 bg-zinc-900/80 border border-zinc-700 rounded text-zinc-300 font-mono text-xs hover:bg-zinc-800 transition-all flex items-center gap-2 whitespace-nowrap"
      >
        <div 
          className="w-3 h-3 rounded-full" 
          style={{ backgroundColor: currentTheme.colors.primary }}
        ></div>
        <span>{currentTheme.name}</span>
        <span className="text-[var(--cx-text-muted)]">{isOpen ? '▼' : '▲'}</span>
      </button>

      {isOpen && (
        <div className="fixed left-1/2 top-20 -translate-x-1/2 w-[min(20rem,calc(100vw-1rem))] bg-zinc-950/95 border border-zinc-800 rounded shadow-2xl overflow-hidden z-[260]">
          <div className="p-2 bg-zinc-900 border-b border-zinc-800 text-zinc-400 font-mono text-[0.625rem] font-bold uppercase tracking-wider">
            UI Theme Selector
          </div>
          <div className="max-h-96 overflow-y-auto">
            {THEMES.map((theme) => {
              const isUnlocked = unlockedThemes.includes(theme.id);
              const isActive = activeTheme === theme.id;
              
              return (
                <button
                  key={theme.id}
                  disabled={!isUnlocked}
                  onClick={() => {
                    if (isUnlocked) {
                      onThemeChange(theme.id as any);
                      setIsOpen(false);
                    }
                  }}
                  className={`w-full p-3 text-left font-mono text-xs transition-all border-b border-zinc-900 ${
                    isActive ? 'bg-zinc-800 border-l-4 border-l-green-500' :
                    isUnlocked ? 'hover:bg-zinc-900/50' : 
                    'opacity-40 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div 
                      className={`w-8 h-8 rounded border-2 flex items-center justify-center ${
                        isActive ? 'border-white' : 'border-zinc-700'
                      }`}
                      style={{ backgroundColor: theme.colors.bg }}
                    >
                      <div 
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: theme.colors.primary }}
                      ></div>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-zinc-200 font-bold">{theme.name}</span>
                        {!isUnlocked && (
                          <span className="text-[0.5625rem] bg-red-900/30 text-red-400 px-2 py-0.5 rounded border border-red-900">
                            LOCKED
                          </span>
                        )}
                        {isActive && (
                          <span className="text-[0.5625rem] bg-green-900/30 text-green-400 px-2 py-0.5 rounded border border-green-900">
                            ACTIVE
                          </span>
                        )}
                      </div>
                      <p className="text-zinc-500 text-[0.625rem] mt-1">{theme.description}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
