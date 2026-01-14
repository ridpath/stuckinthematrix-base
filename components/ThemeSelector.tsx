
import React, { useState } from 'react';
import { GameState } from '../types';

interface ThemeSelectorProps {
  gameState: GameState;
  onThemeChange: (theme: 'matrix' | 'phosphor' | 'kernel_gold' | 'midnight') => void;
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

export const ThemeSelector: React.FC<ThemeSelectorProps> = ({ gameState, onThemeChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const unlockedThemes = gameState.unlockedThemes || ['matrix', 'midnight'];
  const activeTheme = gameState.activeTheme || 'matrix';
  const currentTheme = THEMES.find(t => t.id === activeTheme) || THEMES[0];

  return (
    <div className="fixed top-4 right-4 z-[100]">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="px-4 py-2 bg-zinc-900/80 border border-zinc-700 rounded text-zinc-300 font-mono text-xs hover:bg-zinc-800 transition-all backdrop-blur-sm flex items-center gap-2"
      >
        <div 
          className="w-3 h-3 rounded-full" 
          style={{ backgroundColor: currentTheme.colors.primary }}
        ></div>
        <span>{currentTheme.name}</span>
        <span className="text-zinc-600">{isOpen ? '▲' : '▼'}</span>
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-zinc-950/95 border border-zinc-800 rounded shadow-2xl overflow-hidden backdrop-blur-sm">
          <div className="p-2 bg-zinc-900 border-b border-zinc-800 text-zinc-400 font-mono text-[10px] font-bold uppercase tracking-wider">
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
                          <span className="text-[9px] bg-red-900/30 text-red-400 px-2 py-0.5 rounded border border-red-900">
                            LOCKED
                          </span>
                        )}
                        {isActive && (
                          <span className="text-[9px] bg-green-900/30 text-green-400 px-2 py-0.5 rounded border border-green-900">
                            ACTIVE
                          </span>
                        )}
                      </div>
                      <p className="text-zinc-500 text-[10px] mt-1">{theme.description}</p>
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
