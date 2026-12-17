import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { ArchiveDocEntry } from '../../src/data/archive/manifest';
import { EDITORIAL_NOTES, type EditorialNote } from '../../src/data/archive/editorialNotes';
import type { PhrackArticle } from '../../src/data/archive/phrackIndex';
import {
  cleanArchiveLines,
  hasRedactableAddress as hasRedactableData,
  splitArchiveText,
} from '../../utils/archiveText';

interface IssueReaderProps {
  doc: ArchiveDocEntry;
  article?: PhrackArticle;
  articles?: PhrackArticle[];
  onSelectArticle?: (article: PhrackArticle) => void;
  onClose: () => void;
  onRead?: (docId: string) => void;
}

const PAGE_SIZE = 40;

type LoadState = 'loading' | 'ready' | 'error';

function issueSuffix(doc: ArchiveDocEntry): string {
  if (typeof doc.issue === 'number') return ` #${doc.issue}`;
  if (typeof doc.volume === 'number') return ` VOL ${doc.volume}`;
  return '';
}

function editorialFor(doc: ArchiveDocEntry): EditorialNote {
  return (
    EDITORIAL_NOTES[doc.id] ||
    EDITORIAL_NOTES[doc.collection] ||
    EDITORIAL_NOTES.OTHER || {
      title: 'No editorial note yet',
      note: 'This document has not been annotated.',
      source: 'Editorial note — Matrix Breach Archive',
    }
  );
}

/**
 * Fixed-width read pane for one archive document or one indexed article range.
 *
 * The fetched bytes go through `cleanArchiveLines` — the only allowed path from
 * raw archive text to the screen. Raw lines are split once per document, so
 * whole-issue mode covers every line (no 10k truncation) and page turns clean
 * only the 40 displayed lines. Space advances, Q closes. While a document is
 * loading the source header is withheld, so keyboard paging can never race
 * the fetch.
 */
const IssueReader: React.FC<IssueReaderProps> = ({
  doc,
  article,
  articles,
  onSelectArticle,
  onClose,
  onRead,
}) => {
  const [state, setState] = useState<LoadState>('loading');
  const [allLines, setAllLines] = useState<string[]>([]);
  const [redacted, setRedacted] = useState(false);
  const [page, setPage] = useState(0);
  const [error, setError] = useState('');
  const [reloadToken, setReloadToken] = useState(0);
  const [wrapLines, setWrapLines] = useState(true);
  const [jumpValue, setJumpValue] = useState('');

  // Call the read callback once per opened document/article, even under
  // StrictMode's double effect run (and even if the parent re-renders with a
  // new callback identity). Parent-issue dedupe lives in the lore reducer.
  const onReadRef = useRef(onRead);
  onReadRef.current = onRead;
  const reportedRef = useRef<string | null>(null);

  // Keyboard paging is installed once. Keeping these in refs means the parent's
  // frequent game-tick re-renders (and the fresh `onClose` closure they create)
  // never detach the listener in the middle of a key press.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const stateRef = useRef<LoadState>('loading');
  const totalPagesRef = useRef(1);
  const readerRef = useRef<HTMLDivElement | null>(null);
  const readAreaRef = useRef<HTMLDivElement | null>(null);
  // A Space press can arrive while the issue is still loading (the header is
  // painted before the fetch resolves). Remember it and page once, when the
  // text is ready, instead of silently dropping the keystroke.
  const pendingPageRef = useRef(false);

  // The read pane owns the Space/Q keyboard contract. Focus it when a document
  // or article opens so the first Space pages the text instead of re-activating
  // the row that launched the reader.
  useEffect(() => {
    pendingPageRef.current = false;
    readerRef.current?.focus({ preventScroll: true });
  }, [doc.id, article?.id]);

  useEffect(() => {
    let cancelled = false;
    setState('loading');
    setAllLines([]);
    setRedacted(false);
    setPage(0);
    setJumpValue('');
    setError('');

    fetch(`/docs/${doc.path}`)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.text();
      })
      .then((raw) => {
        if (cancelled) return;
        // Normalize/split once. Cleaning happens per displayed 40-line page so
        // huge issues (Phrack 71 has ~290k lines) stay complete and fast.
        setAllLines(splitArchiveText(raw));
        setRedacted(hasRedactableData(raw));
        setState('ready');
        if (reportedRef.current !== doc.id) {
          reportedRef.current = doc.id;
          onReadRef.current?.(doc.id);
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'unknown error');
        setState('error');
      });

    return () => {
      cancelled = true;
    };
  }, [doc.id, doc.path, article?.id, reloadToken]);

  const totalPages = article
    ? Math.max(1, Math.ceil((article.lineEnd - article.lineStart + 1) / PAGE_SIZE))
    : Math.max(1, Math.ceil(allLines.length / PAGE_SIZE));
  stateRef.current = state;
  totalPagesRef.current = totalPages;

  const pageLines = useMemo(() => {
    if (state !== 'ready' || allLines.length === 0) return [];
    const start = article
      ? article.lineStart - 1 + page * PAGE_SIZE
      : page * PAGE_SIZE;
    const end = article
      ? Math.min(article.lineEnd - 1, start + PAGE_SIZE - 1)
      : Math.min(allLines.length - 1, start + PAGE_SIZE - 1);
    if (start < 0 || start >= allLines.length || end < start) return [];
    return cleanArchiveLines(allLines.slice(start, end + 1), { maxCols: 120 });
  }, [article, page, allLines, state]);

  // Page turns and document changes always restart at the top of the read area;
  // the previous scroll offset must never skip the first lines of the new page.
  useEffect(() => {
    if (readAreaRef.current) readAreaRef.current.scrollTop = 0;
  }, [page, doc.id, article?.id]);

  // Apply a Space pressed during the load exactly once, as soon as the issue
  // has pages. This keeps the keyboard contract deterministic for a fast
  // reader (and for automated keyboard tests) instead of racing the fetch.
  useEffect(() => {
    if (state !== 'ready' || !pendingPageRef.current) return;
    pendingPageRef.current = false;
    const lastPage = Math.max(0, totalPages - 1);
    setPage((current) => (current < lastPage ? current + 1 : current));
  }, [state, totalPages]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTextEntry =
        target !== null &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isTextEntry) return;

      if (event.key === ' ' || event.code === 'Space') {
        // A focused button or link owns Space: let the browser activate it
        // rather than paging the document underneath. Before this guard the
        // window listener swallowed the button's native Space activation.
        if (target && target.closest('button, a, [role="button"], summary')) return;
        event.preventDefault();
        event.stopPropagation();
        if (stateRef.current === 'ready') {
          const lastPage = Math.max(0, totalPagesRef.current - 1);
          setPage((current) => (current < lastPage ? current + 1 : current));
        } else if (stateRef.current === 'loading') {
          pendingPageRef.current = true;
        }
      } else if (event.key === 'q' || event.key === 'Q') {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const note = editorialFor(doc);
  const status = doc.provenance.status.toUpperCase();
  const isRedacted = state === 'ready' && redacted;
  const title = article ? article.title : doc.title;

  const applyJump = () => {
    const requested = Number.parseInt(jumpValue, 10);
    if (Number.isFinite(requested)) {
      setPage(Math.max(0, Math.min(totalPages - 1, requested - 1)));
    }
    setJumpValue('');
  };

  return (
    <div
      ref={readerRef}
      data-testid="issue-reader"
      data-article-id={article?.id}
      role="region"
      aria-label={`Document text: ${title}`}
      tabIndex={0}
      className="relative flex h-full min-h-0 min-w-0 flex-col bg-[#ECE9D8] text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#000080]"
    >
      {/* Header: source and provenance */}
      <div className="shrink-0 border-b border-zinc-500 bg-[#d6d2c2] px-2 py-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[0.6875rem]">
          <span className="font-bold">
            SOURCE: {doc.collection}
            {issueSuffix(doc)}
            {article ? ` · ART ${article.number}` : ''}
          </span>
          <span className="text-zinc-500">·</span>
          <span className="px-1 py-[1px] bg-[#000080] text-white font-bold tracking-wide">
            {status}
          </span>
          {isRedacted && (
            <span className="px-1 py-[1px] bg-amber-700 text-white font-bold tracking-wide">
              REDACTED
            </span>
          )}
          <span className="text-[0.625rem] font-mono text-zinc-700">
            {article ? `lines ${article.lineStart}–${article.lineEnd}` : `${allLines.length.toLocaleString()} lines`}
          </span>
          {typeof doc.year === 'number' && (
            <span className="text-[0.625rem] font-mono text-zinc-700">{doc.year}</span>
          )}
          <span className="text-[0.625rem] font-mono text-zinc-700">
            retrieved {doc.provenance.retrievedAt}
          </span>
        </div>
        <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2 gap-y-0">
          <span className="text-[0.8125rem] font-bold break-words">{title}</span>
          {article && (
            <span data-testid="article-source-meta" className="text-[0.6875rem] font-mono text-zinc-700">
              by {article.author} · lines {article.lineStart}–{article.lineEnd}
            </span>
          )}
        </div>
      </div>

      {/* Editorial note: title and CAUTION stay visible; the long note body is
          collapsible so it cannot collapse the read pane (QA M-07). */}
      <div className="shrink-0 border-b border-zinc-400 bg-[#FFFFE1] px-2 py-1">
        <details className="text-[0.625rem] leading-snug">
          <summary className="cursor-pointer select-none font-black uppercase tracking-wider text-[#000080]">
            Editorial note: {note.title}
          </summary>
          <p className="mt-0.5 text-black">{note.note}</p>
          <div className="mt-0.5 text-[0.5625rem] font-mono text-zinc-600">{note.source}</div>
        </details>
        {note.caution && (
          <div
            data-testid="editorial-caution"
            className="mt-1 border-l-2 border-amber-600 pl-1.5 text-[0.625rem] font-semibold leading-snug text-amber-900"
          >
            CAUTION: {note.caution}
          </div>
        )}
      </div>

      {/* Per-issue article contents: stays in-flow only as a summary; the open
          list overlays the read area instead of squeezing it to a sliver. */}
      {articles && articles.length > 0 && (
        <details
          data-testid="issue-articles"
          className="relative z-20 shrink-0 border-b border-zinc-400 bg-[#ECE9D8] px-2 py-0.5 font-mono text-[0.625rem]"
        >
          <summary className="cursor-pointer select-none font-black uppercase tracking-wider text-[#000080]">
            CONTENTS · {articles.length} indexed articles
            {article ? ` · reading #${String(article.number).padStart(2, '0')}` : ''}
          </summary>
          <div className="absolute left-0 right-0 top-full z-30 max-h-[min(52vh,300px)] overflow-y-auto border border-zinc-500 bg-white shadow-[4px_4px_0_rgba(0,0,0,0.35)] custom-scrollbar">
            {articles.map((entry) => {
              const active = entry.id === article?.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  data-testid="issue-article-link"
                  data-article-id={entry.id}
                  onClick={() => onSelectArticle?.(entry)}
                  className={`flex w-full items-baseline gap-1.5 px-2 py-1 text-left font-mono text-[0.625rem] leading-snug ${
                    active ? 'bg-[#000080] text-white' : 'hover:bg-[#d6e4ff]'
                  }`}
                >
                  <span className="shrink-0 font-bold">
                    #{String(entry.number).padStart(2, '0')}
                  </span>
                  <span className="min-w-0 flex-1 break-words">
                    {entry.title}
                    <span className={active ? 'text-cyan-100' : 'text-zinc-500'}>
                      {' '}
                      — {entry.author}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </details>
      )}

      {/* Read area */}
      <div
        ref={readAreaRef}
        data-testid="reader-scroll"
        className="w98-sunken min-h-0 min-w-0 flex-1 overflow-auto bg-white px-3 py-2 text-black"
      >
        {state === 'loading' && (
          <div className="font-mono text-xs text-zinc-600">
            READING {doc.path}
            {article ? ` (article ${article.number}, lines ${article.lineStart}–${article.lineEnd})` : ''} ...
          </div>
        )}
        {state === 'error' && (
          <div className="font-mono text-xs text-red-700">
            <div className="font-black">ARCHIVE READ ERROR</div>
            <div>{doc.path}: {error}</div>
            <button
              type="button"
              data-testid="reader-retry"
              onClick={() => setReloadToken((value) => value + 1)}
              className="mt-2 border border-zinc-600 bg-[#ECE9D8] px-2 py-1 text-[0.6875rem] font-bold text-black active:border-t-zinc-700"
            >
              RETRY
            </button>
          </div>
        )}
        {state === 'ready' && (
          <pre
            data-testid="reader-text"
            className={`m-0 font-mono text-[12px] leading-[1.55] text-black ${
              wrapLines ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'
            }`}
          >
            {pageLines.join('\n')}
          </pre>
        )}
      </div>

      {/* Footer: paging */}
      <div className="shrink-0 border-t border-zinc-500 bg-[#ECE9D8] px-2 py-1 flex flex-wrap items-center justify-between gap-2 font-mono text-[0.6875rem]">
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={page === 0 || state !== 'ready'}
            onClick={() => setPage((current) => Math.max(0, current - 1))}
            className="px-1.5 py-0.5 bg-[#ECE9D8] border border-t-white border-l-white border-r-zinc-700 border-b-zinc-700 w98-raised font-bold text-black disabled:opacity-40 disabled:cursor-default"
          >
            &lt; PREV
          </button>
          <button
            type="button"
            disabled={page >= totalPages - 1 || state !== 'ready'}
            onClick={() => setPage((current) => Math.min(totalPages - 1, current + 1))}
            className="px-1.5 py-0.5 bg-[#ECE9D8] border border-t-white border-l-white border-r-zinc-700 border-b-zinc-700 w98-raised font-bold text-black disabled:opacity-40 disabled:cursor-default"
          >
            NEXT &gt;
          </button>
          <button
            type="button"
            data-testid="reader-wrap-toggle"
            aria-pressed={wrapLines}
            onClick={() => setWrapLines((value) => !value)}
            className="px-1.5 py-0.5 bg-[#ECE9D8] border border-t-white border-l-white border-r-zinc-700 border-b-zinc-700 w98-raised font-bold text-black"
          >
            WRAP: {wrapLines ? 'ON' : 'OFF'}
          </button>
        </div>
        <div className="flex items-center gap-1 font-bold">
          <span>Page {page + 1}/{totalPages}</span>
          {totalPages > 20 && (
            <span className="flex items-center gap-1 font-normal">
              <input
                type="text"
                inputMode="numeric"
                aria-label="Jump to page"
                data-testid="reader-page-jump"
                value={jumpValue}
                onChange={(event) => setJumpValue(event.target.value.replace(/[^0-9]/g, ''))}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    applyJump();
                  }
                }}
                placeholder="page"
                className="w-12 w98-sunken bg-white px-1 text-[0.625rem] text-black"
              />
              <button
                type="button"
                onClick={applyJump}
                className="border border-zinc-600 bg-[#ECE9D8] px-1 text-[0.625rem] font-bold text-black"
              >
                GO
              </button>
            </span>
          )}
        </div>
        <div className="text-zinc-600">SPACE NEXT · Q CLOSE</div>
      </div>
    </div>
  );
};

export default IssueReader;
