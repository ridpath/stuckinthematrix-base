import React, { useEffect, useRef, useState } from 'react';
import { MANUAL_GLOSSARY, MANUAL_SYSTEMS, MANUAL_TOOLS, ManualEntry } from './fieldManualContent';
import { requestFieldManual, resetSeenTips } from './onboardingStorage';

type ManualTab = 'tools' | 'systems' | 'glossary';

const TABS: { id: ManualTab; label: string; entries: ManualEntry[] }[] = [
  { id: 'tools', label: 'Tools', entries: MANUAL_TOOLS },
  { id: 'systems', label: 'Systems', entries: MANUAL_SYSTEMS },
  { id: 'glossary', label: 'Glossary', entries: MANUAL_GLOSSARY },
];

/** Header control. It only dispatches an event, so App keeps no new state. */
export const FieldManualButton: React.FC = () => (
  <button
    type="button"
    data-testid="field-manual-open"
    aria-label="Open Field Manual"
    title="Field Manual"
    onClick={requestFieldManual}
    className="mb-manual-trigger text-xs font-bold px-2 py-1 rounded border border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-zinc-200 transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-green-300"
  >
    ?
  </button>
);

const FOCUSABLE = 'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

interface FieldManualProps {
  open: boolean;
  onClose: () => void;
  onReplayTour: () => void;
}

export const FieldManual: React.FC<FieldManualProps> = ({ open, onClose, onReplayTour }) => {
  const [tab, setTab] = useState<ManualTab>('tools');
  const [tipsCleared, setTipsCleared] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreRef = useRef<Element | null>(null);

  useEffect(() => {
    if (!open) return;
    restoreRef.current = document.activeElement;
    setTipsCleared(false);
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      const restore = restoreRef.current;
      if (restore instanceof HTMLElement && restore.isConnected) restore.focus({ preventScroll: true });
    };
  }, [open]);

  // Capture phase: the game listens for Arrow/Space on window, so every key
  // pressed while the manual is open stops here. Default actions (Tab focus
  // moves, button activation) still happen; Tab is trapped inside the dialog.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      const dialog = dialogRef.current;
      if (!dialog) return;
      e.stopImmediatePropagation();
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab') {
        const items = Array.from(dialog.querySelectorAll(FOCUSABLE)) as HTMLElement[];
        if (items.length === 0) return;
        const first = items[0];
        const lastItem = items[items.length - 1];
        const active = document.activeElement;
        if (e.shiftKey && (active === first || !dialog.contains(active))) {
          e.preventDefault();
          lastItem.focus();
        } else if (!e.shiftKey && (active === lastItem || !dialog.contains(active))) {
          e.preventDefault();
          first.focus();
        }
        return;
      }
      const onTab = (document.activeElement as HTMLElement | null)?.getAttribute('role') === 'tab';
      if (onTab && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        e.preventDefault();
        const i = TABS.findIndex((t) => t.id === tab);
        const next = TABS[(i + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length];
        setTab(next.id);
        dialog.querySelector<HTMLElement>(`#mb-manual-tab-${next.id}`)?.focus();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, onClose, tab]);

  if (!open) return null;
  const active = TABS.find((t) => t.id === tab) ?? TABS[0];

  return (
    <div className="mb-manual-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mb-manual-title"
        data-testid="field-manual"
        className="mb-manual mb-onboard-panel"
      >
        <header className="mb-manual-header">
          <div>
            <div className="mb-onboard-meta"><span>REFERENCE</span></div>
            <h2 id="mb-manual-title" className="mb-onboard-title">FIELD MANUAL</h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            data-testid="field-manual-close"
            aria-label="Close Field Manual"
            className="mb-onboard-btn"
            onClick={onClose}
          >
            Close
          </button>
        </header>

        <div role="tablist" aria-label="Field Manual sections" className="mb-manual-tabs">
          {TABS.map((t) => (
            <button
              key={t.id}
              id={`mb-manual-tab-${t.id}`}
              type="button"
              role="tab"
              data-testid={`field-manual-tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls="mb-manual-panel"
              tabIndex={tab === t.id ? 0 : -1}
              className="mb-manual-tab"
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div
          id="mb-manual-panel"
          role="tabpanel"
          aria-labelledby={`mb-manual-tab-${active.id}`}
          tabIndex={0}
          className="mb-manual-body"
        >
          <dl className="mb-manual-list">
            {active.entries.map((entry) => (
              <div key={entry.term} className="mb-manual-entry">
                <dt>{entry.term}</dt>
                <dd>{entry.body}</dd>
              </div>
            ))}
          </dl>
        </div>

        <footer className="mb-onboard-actions mb-manual-footer">
          <button type="button" data-testid="field-manual-replay" className="mb-onboard-btn mb-onboard-btn-primary" onClick={onReplayTour}>
            Replay tour
          </button>
          <button
            type="button"
            data-testid="field-manual-reset-tips"
            className="mb-onboard-btn"
            onClick={() => {
              resetSeenTips();
              setTipsCleared(true);
            }}
          >
            Reset tips
          </button>
          <span role="status" className="mb-manual-status">{tipsCleared ? 'First-use tips will show again.' : ''}</span>
        </footer>
      </div>
    </div>
  );
};
