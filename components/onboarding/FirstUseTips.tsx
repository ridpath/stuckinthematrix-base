import React, { useCallback, useEffect, useRef, useState } from 'react';
import { markTipSeen, readSeenTips, TIPS_RESET_EVENT } from './onboardingStorage';

/** The slice of game state the onboarding layer reads. It never writes state. */
export interface OnboardingGameView {
  level: number;
  isArchiveOpen?: boolean;
  phreakingActive?: boolean;
  agentInterdictionActive?: boolean;
  agentInterdictionCompleted?: boolean;
  watchdogHeat?: number;
  lore?: {
    act?: number;
    lastCall?: unknown;
    postGame?: { hubEntered?: boolean };
  };
}

type TipId = 'archive' | 'irc' | 'payphone' | 'lab' | 'bbs' | 'heat' | 'hub';

interface TipDef {
  title: string;
  body: string;
  /** The tip waits in the queue until its context is on screen. */
  relevant: (gs: OnboardingGameView) => boolean;
}

const payphoneAvailable = (gs: OnboardingGameView) =>
  !gs.agentInterdictionActive && !gs.phreakingActive && (!!gs.agentInterdictionCompleted || (gs.lore?.act ?? 0) >= 2);

const TIPS: Record<TipId, TipDef> = {
  archive: {
    title: 'THE ARCHIVES',
    body: 'Crack the archived binaries (each puzzle names the RAM flag to patch) or browse the Zine Library of real articles; briefing and tutor links open here. Every second the Archive stays open adds to a trace. After a minute, an Agent interdiction cuts in. Close it to let the trace cool.',
    relevant: (gs) => !!gs.isArchiveOpen,
  },
  irc: {
    title: 'IRC',
    body: 'Watch the channels for tips and contacts. Document links open in the Archive. Drag the title bar to move the window, or minimise it to a bar.',
    relevant: () => true,
  },
  payphone: {
    title: 'ANALOG LINE OPEN',
    body: 'The PAYPHONE / ANALOG LINE button in the header now opens the Phreaking Lab any time.',
    relevant: payphoneAvailable,
  },
  lab: {
    title: 'PHREAKING LAB',
    body: 'Pick a box on the right (beige, silver, blue, red); each works the phone network a different way. The tool rail holds the wardialer and line analyzer. Field objectives on the left track what\u2019s left to do.',
    relevant: (gs) => !!gs.phreakingActive,
  },
  bbs: {
    title: 'YOU\u2019RE ON A BOARD',
    body: 'Press the bracketed hotkeys to move around. The file area holds downloads. Monitored lines and big downloads raise watchdog heat, and the sysop notices what you do on their board.',
    relevant: (gs) => !!gs.phreakingActive,
  },
  heat: {
    title: 'WATCHDOG HEAT',
    body: 'Heat (0\u2013100%) is how much attention the phone company\u2019s watchdog is paying to you. Risky moves raise it: wardialing exchanges, monitored lines, big downloads, sysop break-ins, emergency or high-value calls. It does not cool down by itself; only specific actions lower or clear it. Some jobs need it low, one needs it at 0%. X.25 sessions freeze it.',
    relevant: () => true,
  },
  hub: {
    title: 'THE OLD NETWORK',
    body: 'Every door here is optional. Take any, several or none; nothing here replays a level or wakes an Agent.',
    relevant: () => true,
  },
};

interface FirstUseTipsProps {
  gameState: OnboardingGameView;
  enabled: boolean;
  /** Tour running, Field Manual open, or a hard overlay (intro, briefing, BSOD...). */
  blocked: boolean;
}

export const FirstUseTips: React.FC<FirstUseTipsProps> = ({ gameState, enabled, blocked }) => {
  const [queue, setQueue] = useState<TipId[]>([]);
  const seenRef = useRef<Set<string>>(new Set(readSeenTips()));

  const enqueue = useCallback((id: TipId) => {
    if (seenRef.current.has(id)) return;
    setQueue((q) => (q.includes(id) ? q : [...q, id]));
  }, []);

  useEffect(() => {
    const onReset = () => {
      seenRef.current = new Set();
      setQueue([]);
    };
    window.addEventListener(TIPS_RESET_EVENT, onReset);
    return () => window.removeEventListener(TIPS_RESET_EVENT, onReset);
  }, []);

  // Presence triggers: the surface is open (or the header line exists).
  useEffect(() => {
    if (!enabled) return;
    if (gameState.isArchiveOpen) enqueue('archive');
    if (gameState.phreakingActive) enqueue('lab');
    if (payphoneAvailable(gameState)) enqueue('payphone');
  }, [enabled, enqueue, gameState]);

  // Change triggers: compared against the value at mount, so a resumed save
  // does not fire them until the thing actually happens in this session.
  const heat = gameState.watchdogHeat ?? 0;
  const prevHeatRef = useRef(heat);
  useEffect(() => {
    if (enabled && heat > prevHeatRef.current) enqueue('heat');
    prevHeatRef.current = heat;
  }, [enabled, enqueue, heat]);

  // bbs:login records the call in lore.lastCall; a new value means a fresh login.
  let lastCallKey: string | null = null;
  try {
    lastCallKey = gameState.lore?.lastCall == null ? null : JSON.stringify(gameState.lore.lastCall);
  } catch {
    lastCallKey = null;
  }
  const prevCallRef = useRef(lastCallKey);
  useEffect(() => {
    if (enabled && lastCallKey !== null && lastCallKey !== prevCallRef.current) enqueue('bbs');
    prevCallRef.current = lastCallKey;
  }, [enabled, enqueue, lastCallKey]);

  const hubEntered = !!gameState.lore?.postGame?.hubEntered;
  const prevHubRef = useRef(hubEntered);
  useEffect(() => {
    if (enabled && hubEntered && !prevHubRef.current) enqueue('hub');
    prevHubRef.current = hubEntered;
  }, [enabled, enqueue, hubEntered]);

  // IRC has no game-state signal for focus; listen for real focus inside it.
  useEffect(() => {
    if (!enabled) return;
    const onFocus = (e: FocusEvent) => {
      const t = e.target as Element | null;
      if (t?.closest?.('[data-irc-window]')) enqueue('irc');
    };
    document.addEventListener('focusin', onFocus);
    return () => document.removeEventListener('focusin', onFocus);
  }, [enabled, enqueue]);

  const current = !enabled || blocked ? undefined : queue.find((id) => TIPS[id].relevant(gameState));
  const tip = current ? TIPS[current] : null;

  const dismiss = () => {
    if (!current) return;
    markTipSeen(current);
    seenRef.current.add(current);
    setQueue((q) => q.filter((id) => id !== current));
  };

  return (
    <div aria-live="polite" className="mb-onboard-live">
      {tip && current && (
        <section
          aria-labelledby={`mb-tip-${current}`}
          data-testid="first-use-tip"
          data-tip-id={current}
          className="mb-onboard-dock mb-onboard-panel mb-onboard-tip"
        >
          <div className="mb-onboard-meta">
            <span>FIRST CONTACT</span>
          </div>
          <h2 id={`mb-tip-${current}`} className="mb-onboard-title">{tip.title}</h2>
          <p className="mb-onboard-body">{tip.body}</p>
          <div className="mb-onboard-actions">
            <span className="flex-1" />
            <button type="button" data-testid="first-use-tip-dismiss" className="mb-onboard-btn mb-onboard-btn-primary" onClick={dismiss}>
              Got it
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
