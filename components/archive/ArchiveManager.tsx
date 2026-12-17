import React, { useEffect, useState } from 'react';
import type { GameState } from '../../types';
import { ARCHIVE_MANIFEST, type ArchiveDocEntry } from '../../src/data/archive/manifest';
import { isDocUnlocked, unlockHint } from '../../src/data/archive/unlocks';
import {
  articleForId,
  articlesForDoc,
  type PhrackArticle,
} from '../../src/data/archive/phrackIndex';
import ZineLibrary, { type CollectionKey } from './ZineLibrary';
import IssueReader from './IssueReader';

interface ArchiveManagerProps {
  state: GameState;
  onOpenDoc?: (docId: string) => void;
  onDocRead?: (docId: string) => void;
  /** A notification/deep link asking the manager to open one document. */
  openDocId?: string | null;
  /** A level History/Debrief link asking for one indexed article range. */
  openArticleId?: string | null;
  /** Changes when the same document/article is requested again. */
  openDocToken?: number;
  /** Clears the request once the document or article has been selected. */
  onDocOpenHandled?: () => void;
}

function findDoc(docId: string | null): ArchiveDocEntry | null {
  if (!docId) return null;
  return ARCHIVE_MANIFEST.find((doc) => doc.id === docId) || null;
}

/**
 * The ZINE LIBRARY tab: full index search / collection tree, issue list,
 * per-issue article contents and read pane.
 *
 * Narrow layouts stack the file list and the read pane: selecting a document
 * hides the list and gives the reader the whole dialog; a BACK TO FILES control
 * returns. Escape closes the reader first (capture phase), then the Archive
 * window's own handler closes the dialog.
 */
const ArchiveManager: React.FC<ArchiveManagerProps> = ({
  state,
  onOpenDoc,
  onDocRead,
  openDocId,
  openArticleId,
  openDocToken,
  onDocOpenHandled,
}) => {
  const [collection, setCollection] = useState<CollectionKey>('PHRACK');
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);
  const selectedDoc = findDoc(selectedDocId);
  const selectedArticleCandidate = articleForId(selectedArticleId);
  const selectedArticle =
    selectedArticleCandidate && selectedDoc && selectedArticleCandidate.docId === selectedDoc.id
      ? selectedArticleCandidate
      : null;
  const unlocked = selectedDoc ? isDocUnlocked(selectedDoc.id, state) : false;

  // Honor an external request (a "DOCUMENT RECOVERED" toast or a level
  // History/Debrief article link) both on mount and whenever the request token
  // changes. The shelf follows the request so the list highlights it. Clearing
  // the request after selection keeps the next library visit on whatever the
  // player chooses themselves.
  useEffect(() => {
    if (openArticleId) {
      const article = articleForId(openArticleId);
      if (article) {
        setCollection('PHRACK');
        setSelectedDocId(article.docId);
        setSelectedArticleId(article.id);
        onDocOpenHandled?.();
        return;
      }
    }
    if (!openDocId) return;
    const requested = findDoc(openDocId);
    if (requested) setCollection(requested.collection);
    setSelectedDocId(openDocId);
    setSelectedArticleId(null);
    onDocOpenHandled?.();
    // The callback identity is not a request signal.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openDocId, openArticleId, openDocToken]);

  // Escape closes the reader/locked route first. Capture phase runs before the
  // ArchiveWindow's bubble-phase Escape handler (which closes the dialog).
  useEffect(() => {
    if (!selectedDocId) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopImmediatePropagation();
      setSelectedDocId(null);
      setSelectedArticleId(null);
      requestAnimationFrame(() => {
        const target =
          document.querySelector<HTMLElement>('[data-testid="archive-search-input"]') ??
          document.querySelector<HTMLElement>('[data-testid="archive-window"]');
        target?.focus({ preventScroll: true });
      });
    };
    window.addEventListener('keydown', handleEscape, true);
    return () => window.removeEventListener('keydown', handleEscape, true);
  }, [selectedDocId]);

  const handleSelectCollection = (next: CollectionKey) => {
    if (next === collection && !selectedArticleId) return;
    // The detail pane belongs to the previous shelf; never leave a stale
    // reader/route on screen after switching collections (liveplay F18).
    setCollection(next);
    setSelectedDocId(null);
    setSelectedArticleId(null);
  };

  const handleSelectDoc = (docId: string) => {
    setSelectedDocId(docId);
    setSelectedArticleId(null);
    onOpenDoc?.(docId);
  };

  const handleSelectArticle = (article: PhrackArticle) => {
    setCollection('PHRACK');
    setSelectedDocId(article.docId);
    setSelectedArticleId(article.id);
    onOpenDoc?.(article.docId);
  };

  const handleCloseReader = () => {
    setSelectedDocId(null);
    setSelectedArticleId(null);
    requestAnimationFrame(() => {
      const target =
        document.querySelector<HTMLElement>('[data-testid="archive-search-input"]') ??
        document.querySelector<HTMLElement>('[data-testid="archive-window"]');
      target?.focus({ preventScroll: true });
    });
  };

  const issueArticles = selectedDoc ? articlesForDoc(selectedDoc.id) : [];

  return (
    <div className="mx-1 mb-1 flex h-[min(70vh,720px)] min-h-0 flex-col w98-sunken bg-[#ECE9D8] sm:flex-row">
      {/* File manager: search + collections + issue list. Hidden beneath sm
          once a document is selected so the reader owns the whole dialog. */}
      <div
        className={`min-h-0 min-w-0 shrink-0 border-r-2 border-zinc-500 ${
          selectedDoc
            ? 'hidden h-full w-full sm:block sm:w-[360px]'
            : 'h-full w-full sm:w-[360px]'
        }`}
      >
        <ZineLibrary
          state={state}
          selectedDocId={selectedDocId}
          selectedArticleId={selectedArticleId}
          collection={collection}
          onSelectCollection={handleSelectCollection}
          onSelectDoc={handleSelectDoc}
          onSelectArticle={handleSelectArticle}
        />
      </div>

      {/* Read pane */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-[#ECE9D8]">
        {selectedDoc && (
          <button
            type="button"
            data-testid="archive-back-to-files"
            onClick={handleCloseReader}
            className="shrink-0 border-b border-zinc-500 bg-[#d6d2c2] px-2 py-1 text-left font-mono text-[0.6875rem] font-bold text-[#000080] hover:bg-[#c0bca8] sm:hidden"
          >
            &larr; BACK TO FILES
          </button>
        )}

        {!selectedDoc && (
          <div className="flex h-full flex-col items-center justify-center gap-2 bg-[#ECE9D8] px-3 text-center font-mono">
            <div className="text-xs font-black uppercase tracking-widest text-zinc-700">
              Zine Library
            </div>
            <div className="text-[0.6875rem] text-zinc-700">
              Select a file from the issue list, or search the full article index above.
            </div>
            <div className="text-[0.625rem] text-zinc-600">
              {ARCHIVE_MANIFEST.length} files indexed · locked issues show their recovery route.
            </div>
          </div>
        )}

        {selectedDoc && !unlocked && (
          <div
            data-testid="archive-recover-panel"
            className="flex h-full flex-col items-center justify-center gap-2 bg-[#ECE9D8] px-4 text-center font-mono"
          >
            <div className="text-xs font-black uppercase tracking-widest text-red-800">
              RECOVER THIS ISSUE
            </div>
            <div className="text-[0.75rem] font-bold text-black">{selectedDoc.title}</div>
            {selectedArticle && (
              <div
                data-testid="locked-article-title"
                className="max-w-[320px] text-[0.6875rem] font-bold leading-snug text-zinc-800"
              >
                {selectedArticle.title}
              </div>
            )}
            <div className="max-w-[360px] text-[0.6875rem] leading-snug text-zinc-700">
              {unlockHint(selectedDoc.id, state)}
            </div>
            <div className="mt-1 text-[0.625rem] uppercase tracking-wider text-zinc-500">
              The file stays in the library until you recover it.
            </div>
            <button
              type="button"
              onClick={handleCloseReader}
              className="mt-2 px-2 py-1 bg-[#ECE9D8] border border-t-white border-l-white border-r-zinc-700 border-b-zinc-700 w98-raised text-[0.6875rem] font-bold text-black active:border-t-zinc-700 active:border-l-zinc-700"
            >
              BACK TO FILE LIST
            </button>
          </div>
        )}

        {selectedDoc && unlocked && (
          <div className="min-h-0 flex-1">
            <IssueReader
              key={`${selectedDoc.id}:${selectedArticle?.id ?? 'issue'}`}
              doc={selectedDoc}
              article={selectedArticle ?? undefined}
              articles={issueArticles}
              onSelectArticle={handleSelectArticle}
              onClose={handleCloseReader}
              onRead={onDocRead}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default ArchiveManager;
