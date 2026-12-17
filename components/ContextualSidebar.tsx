import React, { useMemo, useState } from 'react';
import { GameState, Level } from '../types';
import { SIDE_QUESTS } from '../sideQuests';
import { CODEX_ENTRIES } from '../constants';
import { synth } from '../utils/audioSynth';

interface ContextualSidebarProps {
  gameState: GameState;
  currentLevel: Level;
}

// Archive mode has its own Win98 "PE Explorer" sidebar. It must live in a SEPARATE
// component: ContextualSidebar keeps useMemo hooks further down its body, so an early
// return inside it rendered fewer hooks than the main branch and React threw
// "Rendered fewer hooks than expected" the instant the Archives window opened.
const ArchiveSidebar: React.FC<{ gameState: GameState }> = ({ gameState }) => {
  const quest = SIDE_QUESTS[gameState.sideQuestIndex] || SIDE_QUESTS[0];

  return (
      <aside className="w-full md:w-64 lg:w-80 flex flex-col bg-[#ECE9D8] border-2 border-white shadow-xl relative overflow-hidden shrink-0 text-black font-sans">
        <div className="bg-gradient-to-r from-[#000080] to-[#1084d0] p-1.5 flex items-center justify-between">
          <span className="text-white font-bold text-sm pl-2">PE Explorer - [Analyzed]</span>
          <div className="flex gap-0.5 pr-1">
            <div className="w-3.5 h-3.5 bg-[#ECE9D8] border border-black" />
            <div className="w-3.5 h-3.5 bg-[#ECE9D8] border border-black" />
          </div>
        </div>

        <div className="p-3 flex-1 flex flex-col gap-3 overflow-y-auto custom-scrollbar">
          <div className="border border-zinc-500 bg-white p-2.5">
            <div className="text-xs font-bold text-zinc-500 mb-1.5">BINARY INFORMATION</div>
            <div className="grid grid-cols-2 gap-y-1.5 text-xs font-mono">
              <span>Name:</span><span className="text-blue-800 font-bold">{quest.filename}</span>
              <span>Size:</span><span>14.5 KB</span>
              <span>Arch:</span><span>x86 (32-bit)</span>
              <span>Base:</span><span className="text-red-700">0x900000</span>
            </div>
          </div>

          <div className="border border-zinc-500 bg-white p-2.5 flex-1">
            <div className="text-xs font-bold text-zinc-500 mb-2 border-b pb-1.5">LEARNING MODULE</div>
            <h3 className="font-bold text-sm mb-2 text-blue-900">{quest.title}</h3>
            <p className="text-xs leading-relaxed mb-3 text-zinc-800">{quest.description}</p>

            <div className="bg-[#FFFFE1] border border-zinc-400 p-2 text-xs font-mono text-black space-y-1.5">
              <div className="font-bold">Memory Targets:</div>
              {quest.memoryLayout.map((m) => (
                <div key={m.key}>
                  • {m.label}: <span className="text-blue-800">0x{m.offset.toString(16).toUpperCase()}</span> ({m.type})
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-[#ECE9D8] border-t border-white p-1.5 text-xs text-zinc-700 font-mono">
          Archive Mode Active • {gameState.lena151ChallengesCompleted || 0}/40 Cracked
        </div>
      </aside>
  );
};

const ContextualSidebar: React.FC<ContextualSidebarProps> = ({ gameState, currentLevel }) => {
  const [sidebarTab, setSidebarTab] = useState<'ops' | 'grimoire'>('ops');

  const renderStackVisualizer = () => {
    const bufferSize = 16;
    const currentLen = gameState.payload.length;
    const overflow = Math.max(0, currentLen - bufferSize);
    const fillPercent = Math.min(100, (currentLen / bufferSize) * 100);

    if (currentLen === bufferSize + 1) synth.playGlitch();

    return (
      <div className="mt-4 space-y-2 font-mono">
        <div className="text-xs text-[var(--cx-text-muted)] uppercase font-bold tabular-nums flex justify-between">
          <span>Stack Frame</span>
          <span>ESP: {gameState.esp}</span>
        </div>

        <div
          className={`border h-12 flex items-center justify-center transition-all duration-300 relative overflow-hidden ${
            overflow > 0 ? 'border-red-500 bg-red-900/20 shadow-[0_0_15px_rgba(239,68,68,0.4)]' : 'border-zinc-700 bg-zinc-900/50'
          }`}
        >
          <div className="z-10 text-center">
            <div className="text-xs text-[var(--cx-text-muted)] uppercase">Return Address (EIP)</div>
            <div className={`text-xs font-black ${overflow > 0 ? 'text-red-400' : 'text-zinc-400'}`}>
              {overflow > 0 ? 'OVERWRITTEN' : `0x${gameState.eip.replace(/^0x/i, '')}`}
            </div>
          </div>
          {overflow > 0 && (
            <div
              className="absolute bottom-0 left-0 w-full bg-red-600/30 transition-all duration-100"
              style={{ height: `${Math.min(100, overflow * 5)}%` }}
            />
          )}
        </div>

        <div className="relative border border-[var(--cx-hairline)] h-28 bg-[var(--cx-void)] flex flex-col justify-end">
          <div className="absolute top-0 right-1 text-xs text-[var(--cx-text-muted)]">High Mem</div>
          <div className="absolute bottom-0 right-1 text-xs text-[var(--cx-text-muted)]">Low Mem</div>
          <div
            className={`w-full transition-all duration-100 border-t-2 ${
              currentLen > bufferSize ? 'bg-red-500/20 border-red-500' : 'bg-green-500/20 border-green-500'
            }`}
            style={{ height: `${fillPercent}%` }}
          />
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-xs text-zinc-300 font-bold tracking-wider">
              BUFFER [{currentLen}/{bufferSize}]
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderPointerVisualizer = () => {
    const isStatic = currentLevel.id === 3;
    return (
      <div className="mt-4 space-y-3 font-mono">
        <div
          className={`w-full p-2 border ${
            isStatic ? 'border-green-500 bg-green-900/10' : 'border-purple-500 bg-purple-900/10'
          } rounded`}
        >
          <div className="text-sm uppercase font-bold text-[var(--cx-text-muted)] mb-1">
            {isStatic ? 'Static Base (Global)' : 'Dynamic Base (Heap)'}
          </div>
          <div className={`text-xs font-black ${isStatic ? 'text-green-400' : 'text-purple-400'}`}>
            {isStatic ? '0x00400000' : `0x${gameState.baseAddress}`}
          </div>
        </div>
        <div className="text-center">
          <span className="bg-zinc-800 text-zinc-300 text-xs px-2 py-0.5 rounded-full border border-zinc-700">
            + Offset {currentLevel.memoryLayout[1]?.offset ?? '0x10'}
          </span>
        </div>
        <div className="w-full p-2 border border-blue-500 bg-blue-900/10 rounded">
          <div className="text-sm uppercase font-bold text-[var(--cx-text-muted)] mb-1">Target Value</div>
          <div className="text-xl font-black text-blue-400">{gameState.ammo || gameState.health}</div>
        </div>
      </div>
    );
  };

  const renderLogicVisualizer = () => {
    const flag = gameState.isAdmin || gameState.doorLocked === false || gameState.isNopEnabled;
    return (
      <div className="mt-5 flex flex-col items-center justify-center">
        <div
          className={`w-20 h-20 rounded-full border-4 flex items-center justify-center transition-all duration-500 ${
            flag ? 'border-green-500 shadow-[0_0_25px_rgba(34,197,94,0.4)]' : 'border-red-900 opacity-60'
          }`}
        >
          <div className={`text-4xl font-black ${flag ? 'text-green-400' : 'text-red-800'}`}>{flag ? '1' : '0'}</div>
        </div>
      </div>
    );
  };

  const activeVisualizer = useMemo(() => {
    const id = currentLevel.id;
    if ([9, 31, 32, 33].includes(id)) return renderStackVisualizer();
    if ([3, 28, 19].includes(id)) return renderPointerVisualizer();
    if ([4, 6, 7, 11, 13, 26, 44].includes(id)) return renderLogicVisualizer();
    return (
      <div className="mt-6">
        <div className="flex justify-between items-end mb-2">
          <span className="text-sm uppercase font-bold text-[var(--cx-text-muted)]">Signal Integrity</span>
          <span className="text-2xl font-black text-white">{gameState.health}</span>
        </div>
        <div className="h-3 w-full bg-[var(--cx-void)] rounded-sm overflow-hidden border border-[var(--cx-hairline)]">
          <div
            className="h-full bg-gradient-to-r from-green-500 to-cyan-400 transition-all duration-300 shadow-[0_0_8px_rgba(34,197,94,0.5)]"
            style={{ width: `${Math.min(100, (gameState.health / 1000) * 100)}%` }}
          />
        </div>
      </div>
    );
  }, [currentLevel, gameState]);

  const unlockedEntries = useMemo(
    () => CODEX_ENTRIES.filter((e) => gameState.unlockedCodex.includes(e.id)),
    [gameState.unlockedCodex]
  );

  // -- ARCHIVE MODE VISUALIZER (SIDE QUESTS) --
  // Placed AFTER every hook on purpose; see the note above ArchiveSidebar.
  if (gameState.isArchiveOpen) return <ArchiveSidebar gameState={gameState} />;

  return (
    <aside className="w-full md:w-64 lg:w-80 flex flex-col bg-[var(--cx-panel)] border border-[var(--cx-hairline)] rounded-sm p-4 shadow-[inset_0_1px_0_var(--cx-bevel-hi),0_10px_24px_rgba(0,0,0,0.5)] relative overflow-hidden shrink-0">
      <div className="absolute top-0 right-1 p-2 opacity-15 text-[3.75rem] font-black text-[var(--cx-text-muted)] leading-none select-none pointer-events-none">
        {gameState.level.toString().padStart(2, '0')}
      </div>

      {/* Clickable Tab Switcher */}
      <div className="flex mb-4 border-b border-[var(--cx-hairline)] relative z-10">
        <button
          type="button"
          onClick={() => setSidebarTab('ops')}
          className={`flex-1 pb-2 border-b-2 text-xs font-black uppercase tracking-[0.14em] transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-[var(--cx-primary)] ${
            sidebarTab === 'ops' ? 'border-[var(--cx-primary)] text-[var(--cx-primary)]' : 'border-transparent text-[var(--cx-text-muted)] hover:text-[var(--cx-text)]'
          }`}
        >
          Live Ops
        </button>
        <button
          type="button"
          onClick={() => setSidebarTab('grimoire')}
          className={`flex-1 pb-2 border-b-2 text-xs font-black uppercase tracking-[0.14em] tabular-nums relative transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-[var(--cx-primary)] ${
            sidebarTab === 'grimoire'
              ? 'border-purple-400 text-purple-300'
              : 'border-transparent text-[var(--cx-text-muted)] hover:text-[var(--cx-text)]'
          }`}
        >
          Codex ({unlockedEntries.length})
          {unlockedEntries.length > 0 && sidebarTab !== 'grimoire' && (
            <span className="absolute top-0.5 right-3 w-1.5 h-1.5 bg-purple-500 rounded-full animate-pulse" />
          )}
        </button>
      </div>

      {sidebarTab === 'ops' ? (
        <div className="space-y-4 relative z-10 flex-1 flex flex-col overflow-y-auto custom-scrollbar pr-1">
          <div>
            <div className="text-xs text-[var(--cx-text-muted)] uppercase font-bold tracking-[0.14em] mb-1">Current Objective</div>
            <div className="text-base text-[var(--cx-text)] font-bold leading-relaxed border-l-2 border-[var(--cx-primary)] pl-2.5">
              {currentLevel.title}
            </div>
          </div>

          <div className="p-3 bg-[var(--cx-well)] rounded-sm border border-[var(--cx-hairline)] shadow-[inset_0_1px_3px_rgba(0,0,0,0.6)]">
            <div className="text-xs text-cyan-300 uppercase font-bold tracking-[0.14em] mb-1">Tactical Insight</div>
            <div className="text-sm text-zinc-200 leading-relaxed">{currentLevel.hint}</div>
          </div>

          <div className="flex-1 bg-[var(--cx-well)] border border-[var(--cx-hairline)] rounded-sm p-4 relative min-h-[180px] shadow-[inset_0_1px_3px_rgba(0,0,0,0.6)]">
            <div className="absolute top-1.5 left-2 text-xs text-[var(--cx-text-muted)] uppercase tracking-widest">
              Live_Monitor.sys
            </div>
            {activeVisualizer}
          </div>

          {currentLevel.memoryLayout.length > 0 && (
            <div
              data-testid="sidebar-memory-layout"
              className="rounded-sm border border-[var(--cx-hairline)] bg-[var(--cx-well)] p-2.5 font-mono text-[11px] tabular-nums"
            >
              <div className="mb-1 text-[10px] uppercase tracking-widest text-[var(--cx-text-muted)]">
                Live Memory
              </div>
              <div className="space-y-1">
                {currentLevel.memoryLayout.map((field) => {
                  const value = gameState[field.key as keyof GameState];
                  const displayed = Array.isArray(value)
                    ? `[${value.length}]`
                    : typeof value === 'number'
                      ? String(Math.round(value * 1000) / 1000)
                      : typeof value === 'boolean'
                        ? value ? 'true' : 'false'
                        : String(value ?? '—');
                  return (
                    <div key={field.key} className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-green-300" title={field.label}>{field.label}</span>
                      <span className="shrink-0 text-white" title={field.key}>{displayed}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2.5 pr-1 relative z-10">
          {unlockedEntries.length === 0 ? (
            <div className="text-xs text-[var(--cx-text-muted)] italic text-center mt-8 px-2">
              No Codex entries unlocked yet. Advance levels or inspect pulsing purple 0xFE bytes in the Hex Editor!
            </div>
          ) : (
            unlockedEntries.map((entry) => (
              <div key={entry.id} className="bg-purple-950/20 border border-purple-700/50 p-2.5 rounded-sm shadow-[inset_0_1px_0_var(--cx-bevel-hi)]">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold text-purple-300">{entry.title}</span>
                  <span className="text-xs px-1.5 py-0.5 rounded bg-purple-900/50 text-purple-200">{entry.category}</span>
                </div>
                <p className="text-sm text-zinc-200 leading-relaxed">{entry.content}</p>
              </div>
            ))
          )}
        </div>
      )}
    </aside>
  );
};

export default ContextualSidebar;