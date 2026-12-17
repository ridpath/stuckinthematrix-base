import React, { useCallback, useEffect, useRef } from 'react';
import {
  FURTHER_READING,
  FURTHER_READING_DISCLAIMER,
  FURTHER_READING_TITLE,
} from '../src/data/irc/furtherReading';

interface IrcFurtherReadingProps {
  onClose: () => void;
}

/**
 * Out-of-character `/further` reading shelf.
 *
 * Static, allowlisted, present-day external sites rendered inside a contained
 * terminal-style dialog. This is the ONLY place the IRC simulator renders
 * external anchors; channel lines stay inert plain text. Nothing is fetched,
 * previewed, embedded or opened automatically.
 */
const IrcFurtherReading: React.FC<IrcFurtherReadingProps> = ({ onClose }) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Defer initial focus one tick so the Enter keypress that opened the shelf
    // cannot activate the newly mounted close button in the same event.
    const id = window.setTimeout(() => closeRef.current?.focus(), 0);
    return () => window.clearTimeout(id);
  }, []);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;
      const root = dialogRef.current;
      if (!root) return;
      const nodes = root.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      const focusable: HTMLElement[] = [];
      for (let i = 0; i < nodes.length; i += 1) {
        const el = nodes.item(i) as HTMLElement | null;
        if (el && el.getClientRects().length > 0) focusable.push(el);
      }
      if (focusable.length === 0) {
        event.preventDefault();
        root.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (!active || !root.contains(active)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    },
    [onClose],
  );

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown, true);
    return () => document.removeEventListener('keydown', handleKeyDown, true);
  }, [handleKeyDown]);

  return (
    <div
      data-irc-further-backdrop=""
      className="fixed inset-0 z-[320] flex items-center justify-center bg-black/80 p-2 sm:p-4 font-mono"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="irc-further-title"
        aria-describedby="irc-further-disclaimer"
        data-testid="irc-further-dialog"
        tabIndex={-1}
        className="flex max-h-full w-full max-w-3xl flex-col overflow-hidden border-2 border-cyan-700 bg-black text-zinc-200 shadow-2xl"
      >
        <div className="flex shrink-0 items-start justify-between gap-2 border-b border-cyan-900 bg-cyan-950/40 px-3 py-2">
          <div className="min-w-0">
            <h2
              id="irc-further-title"
              className="break-words text-xs font-bold tracking-wide text-cyan-300 sm:text-sm"
            >
              {FURTHER_READING_TITLE}
            </h2>
            <p
              id="irc-further-disclaimer"
              className="mt-1 break-words text-[0.6875rem] leading-snug text-yellow-200"
            >
              {FURTHER_READING_DISCLAIMER}
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            data-testid="irc-further-close"
            onClick={onClose}
            aria-label="Close further reading shelf"
            className="shrink-0 border border-cyan-700 px-2 py-0.5 text-[0.6875rem] leading-tight text-cyan-200 hover:bg-cyan-900 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-cyan-300"
          >
            [ESC] CLOSE
          </button>
        </div>
        <div
          data-testid="irc-further-list"
          className="custom-scrollbar min-h-0 flex-1 space-y-2 overflow-y-auto overflow-x-hidden p-2 sm:p-3"
        >
          <div className="break-words text-[0.5625rem] text-zinc-400">
            {FURTHER_READING.length} curated entries · static allowlist · opens in a new tab · no previews or fetches
          </div>
          <ul className="space-y-2">
            {FURTHER_READING.map((entry) => (
              <li
                key={entry.id}
                data-irc-further-entry={entry.id}
                className="border border-zinc-800 bg-zinc-950/60 p-2"
              >
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <a
                    href={entry.url}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    referrerPolicy="no-referrer"
                    data-irc-further-link={entry.id}
                    className="break-words text-xs text-cyan-300 underline hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-cyan-300 sm:text-sm"
                  >
                    {entry.title}
                  </a>
                  <span className="border border-zinc-700 px-1 text-[0.5625rem] leading-tight text-zinc-300">
                    {entry.category}
                  </span>
                </div>
                <div className="mt-1 break-words text-[0.625rem] leading-tight text-zinc-400">
                  <span className="text-zinc-200" data-irc-further-host={entry.host}>
                    {entry.host}
                  </span>
                  <span className="text-zinc-600"> · </span>
                  <span>{entry.publisher}</span>
                </div>
                <p className="mt-1 break-words text-[0.6875rem] leading-snug text-zinc-300">{entry.why}</p>
                <div className="mt-1 text-[0.5625rem] leading-tight text-zinc-400">
                  last reviewed {entry.lastReviewed}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default IrcFurtherReading;
