import React, { useEffect, useRef, useState } from 'react';
import { CURRICULUM } from '../../levels';

/**
 * Manual-QA panel, rendered only for `?dev=1`. It is intentionally tiny and
 * fixed above the game chrome; every control delegates to the `window.test*`
 * hooks exposed by App.tsx so the panel and the Playwright suite drive the same
 * code paths.
 */

interface DevHooks {
  testSetLore?: (partial: Record<string, unknown>) => void;
  testSetGameState?: (updates: Record<string, unknown>) => void;
  testSetLevel?: (level: number) => void;
  testGoToLevel?: (level: number) => void;
  testOpenDevSurface?: (surface: 'lab' | 'archive') => void;
  testLoreEvent?: (event: Record<string, unknown>) => void;
  testUnlockAllDocs?: () => void;
  testAdvanceNarrative?: () => { beatId: string | null; lines: unknown[] } | undefined;
}

function devHooks(): DevHooks {
  return window as unknown as DevHooks;
}

const buttonClass =
  'px-1.5 py-0.5 border border-green-800 text-green-400 hover:bg-green-900/40 hover:border-green-500 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:border-green-800 transition-colors uppercase tracking-wide';

export const DevPanel: React.FC<{ currentLevel?: number }> = ({ currentLevel = 1 }) => {
  const [handle, setHandle] = useState('neo');
  const [level, setLevel] = useState<number>(() => Math.max(1, Math.min(CURRICULUM.length, currentLevel)));
  const [lastBeat, setLastBeat] = useState<string>('—');
  // Narrow QA sessions (889 px) had the full panel sitting over the FUZZER
  // tab (liveplay F14). Start collapsed there; the header reopens it.
  const [collapsed, setCollapsed] = useState<boolean>(
    () => typeof window !== 'undefined' && window.innerWidth < 1024,
  );
  const userToggledRef = useRef(false);

  // A session that starts wide and is resized narrow should collapse too;
  // an explicit open stays open.
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth < 1024 && !userToggledRef.current) setCollapsed(true);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    setLevel(Math.max(1, Math.min(CURRICULUM.length, currentLevel)));
  }, [currentLevel]);

  const chooseHandle = () => {
    devHooks().testLoreEvent?.({ type: 'bbs:handle-chosen', handle });
  };

  const advanceNarrative = () => {
    const result = devHooks().testAdvanceNarrative?.();
    setLastBeat(result ? String(result.beatId) : 'no hook');
  };

  const jumpToLevel = (rawLevel: number) => {
    const next = Math.max(1, Math.min(CURRICULUM.length, Math.round(rawLevel) || 1));
    setLevel(next);
    const hooks = devHooks();
    if (hooks.testGoToLevel) hooks.testGoToLevel(next);
    else hooks.testSetLevel?.(next);
  };

  const openSurface = (surface: 'lab' | 'archive') => {
    const hooks = devHooks();
    if (hooks.testOpenDevSurface) {
      hooks.testOpenDevSurface(surface);
      return;
    }
    hooks.testSetGameState?.(surface === 'lab' ? { phreakingActive: true } : { isArchiveOpen: true });
  };

  return (
    <div
      data-testid="dev-panel"
      className="fixed top-2 right-2 z-[310] w-64 max-h-[90vh] overflow-y-auto bg-black/95 border border-green-700/80 rounded shadow-[0_0_20px_rgba(34,197,94,0.25)] p-2 font-mono text-[10px] text-green-300 space-y-2"
    >
      <div className="flex items-center justify-between border-b border-green-900 pb-1">
        <button
          type="button"
          data-testid="dev-panel-toggle"
          aria-expanded={!collapsed}
          onClick={() => {
            userToggledRef.current = true;
            setCollapsed((value) => !value);
          }}
          title={collapsed ? 'Open dev hooks' : 'Collapse dev hooks'}
          className="font-black uppercase tracking-widest text-green-400 hover:text-green-200"
        >
          Dev Hooks {collapsed ? '▸' : '▾'}
        </button>
        <span className="text-green-700">?dev=1</span>
      </div>

      {!collapsed && (<>
      <div className="space-y-1">
        <div className="text-green-600 uppercase tracking-wider">Level</div>
        <div className="flex gap-1">
          <button
            type="button"
            aria-label="Previous level"
            title="Previous level"
            className={buttonClass}
            disabled={level <= 1}
            onClick={() => jumpToLevel(level - 1)}
          >
            ◀
          </button>
          <select
            aria-label="Level"
            data-testid="dev-level-select"
            value={level}
            onChange={(event) => setLevel(Number(event.target.value))}
            className="min-w-0 flex-1 bg-black border border-green-900 px-1 py-0.5 text-green-300 outline-none focus:border-green-500"
          >
            {CURRICULUM.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.id} — {entry.title}
              </option>
            ))}
          </select>
          <button
            type="button"
            aria-label="Next level"
            title="Next level"
            className={buttonClass}
            disabled={level >= CURRICULUM.length}
            onClick={() => jumpToLevel(level + 1)}
          >
            ▶
          </button>
        </div>
        <button
          type="button"
          data-testid="dev-level-go"
          className={`${buttonClass} w-full`}
          onClick={() => jumpToLevel(level)}
        >
          Go to level
        </button>
      </div>

      <div className="space-y-1">
        <div className="text-green-600 uppercase tracking-wider">Act</div>
        <div className="flex gap-1">
          {[1, 2, 3].map((act) => (
            <button
              key={act}
              type="button"
              className={buttonClass}
              onClick={() => devHooks().testSetLore?.({ act })}
            >
              Act {act === 1 ? 'I' : act === 2 ? 'II' : 'III'}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1">
        <div className="text-green-600 uppercase tracking-wider">Attention</div>
        <div className="flex gap-1">
          {[0, 25, 50, 75].map((attention) => (
            <button
              key={attention}
              type="button"
              className={buttonClass}
              onClick={() => devHooks().testSetGameState?.({ attention })}
            >
              Attention {attention}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1">
        <div className="text-green-600 uppercase tracking-wider">Handle</div>
        <div className="flex gap-1">
          <input
            aria-label="Handle"
            value={handle}
            onChange={(event) => setHandle(event.target.value)}
            className="min-w-0 flex-1 bg-black border border-green-900 px-1 py-0.5 text-green-300 outline-none focus:border-green-500"
            maxLength={16}
          />
          <button type="button" className={buttonClass} onClick={chooseHandle}>
            Set handle
          </button>
        </div>
      </div>

      <div className="space-y-1">
        <div className="text-green-600 uppercase tracking-wider">Archive / Telecom</div>
        <div className="flex flex-wrap gap-1">
          <button type="button" className={buttonClass} onClick={() => devHooks().testUnlockAllDocs?.()}>
            Unlock all docs
          </button>
          <button
            type="button"
            className={buttonClass}
            onClick={() => openSurface('archive')}
          >
            Open Archive
          </button>
          <button
            type="button"
            className={buttonClass}
            onClick={() => openSurface('lab')}
          >
            Open Phreaking Lab
          </button>
        </div>
      </div>

      <div className="space-y-1">
        <div className="text-green-600 uppercase tracking-wider">Narrative</div>
        <div className="flex items-center gap-1">
          <button type="button" className={buttonClass} onClick={advanceNarrative}>
            Advance narrative
          </button>
          <span className="text-green-600 truncate">beat: {lastBeat}</span>
        </div>
      </div>
      </>)}
    </div>
  );
};

export default DevPanel;
