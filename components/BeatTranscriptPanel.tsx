import React, { useEffect, useRef } from 'react';
import type { NarrativeBeat } from '../src/services/narrativeEngine';

/**
 * The scene panel for a completed narrative beat (production-gaps item 1).
 *
 * Every line of the beat is shown with its speaker and channel; beats queue in
 * App and are surfaced one at a time. The panel is keyboard-operable: the
 * CONTINUE button is focused on mount (Enter/Space activate it), and Escape
 * advances too. It is deliberately static — no animation — so it stays calm
 * under `prefers-reduced-motion`. It is non-modal: the game remains
 * interactive behind it, so it does not claim `aria-modal`.
 */
interface BeatTranscriptPanelProps {
  beat: NarrativeBeat;
  onContinue: () => void;
}

const BeatTranscriptPanel: React.FC<BeatTranscriptPanelProps> = ({ beat, onContinue }) => {
  const continueRef = useRef<HTMLButtonElement>(null);

  // Focus moves into the dialog when a beat arrives so Enter/Space work at
  // once — but never from an active form field: a beat that completes while
  // the player is typing (e.g. the first-BBS-call discovery beat firing as a
  // login form opens) must not steal the input's focus. When the app is idle
  // the CONTINUE button is focused on mount.
  useEffect(() => {
    const active = typeof document !== 'undefined' ? document.activeElement : null;
    const typing =
      active instanceof HTMLElement &&
      (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT');
    if (!typing) continueRef.current?.focus();
  }, [beat.id]);

  // Escape advances the scene, swallowed in capture so no app-level shortcut
  // sees it. Enter/Space are the CONTINUE button's native activation, so they
  // are not intercepted here (a capture-phase preventDefault would suppress
  // the click).
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      onContinue();
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onContinue]);

  return (
    <div
      role="dialog"
      aria-label={`Narrative scene: ${beat.title}`}
      data-testid="beat-transcript-panel"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[190] flex justify-center p-3"
    >
      <div className="pointer-events-auto w-full max-w-3xl border-2 border-green-700/70 bg-black/95 p-4 font-mono text-sm text-green-200 shadow-[0_0_40px_rgba(0,255,65,0.15)]">
        <div className="mb-3 flex items-baseline justify-between gap-2 border-b border-green-900/70 pb-2">
          <h2 className="text-[0.6875rem] font-black uppercase tracking-[0.25em] text-green-400">
            {beat.title}
          </h2>
          <span className="text-[0.625rem] uppercase tracking-widest text-zinc-500">
            Scene transcript
          </span>
        </div>
        <ul className="custom-scrollbar max-h-[45vh] space-y-2 overflow-y-auto" aria-live="polite">
          {beat.lines.map((line, index) => (
            <li key={`${beat.id}-${index}`} className="border-l-2 border-green-800 pl-3 leading-snug">
              <span className="text-amber-300">{line.speaker}</span>
              <span className="text-zinc-500"> [{line.channel}]</span>
              <span className="block whitespace-pre-wrap break-words text-green-100">
                {line.text}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-end">
          <button
            ref={continueRef}
            type="button"
            onClick={onContinue}
            className="border border-green-600 bg-green-950/60 px-4 py-1.5 text-[0.6875rem] font-black uppercase tracking-[0.2em] text-green-200 hover:bg-green-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-300"
          >
            CONTINUE [ENTER]
          </button>
        </div>
      </div>
    </div>
  );
};

export default BeatTranscriptPanel;
