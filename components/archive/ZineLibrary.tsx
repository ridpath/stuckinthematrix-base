import React, { useMemo, useState } from 'react';
import type { GameState } from '../../types';
import { ARCHIVE_MANIFEST, type ArchiveDocEntry } from '../../src/data/archive/manifest';
import { isDocUnlocked } from '../../src/data/archive/unlocks';
import {
  PHRACK_ARTICLES,
  normalizeSearchText,
  searchPhrackArticles,
  type PhrackArticle,
} from '../../src/data/archive/phrackIndex';

export type CollectionKey = ArchiveDocEntry['collection'];

interface ZineLibraryProps {
  state: GameState;
  selectedDocId: string | null;
  selectedArticleId?: string | null;
  /** The shelf is owned by ArchiveManager so switching it can clear the detail pane. */
  collection: CollectionKey;
  onSelectCollection: (collection: CollectionKey) => void;
  onSelectDoc: (docId: string) => void;
  onSelectArticle: (article: PhrackArticle) => void;
}

/**
 * The four shelves that exist in the 1.2 corpus. The manifest uses the singular
 * `TEXTFILE`; the library shows the period label `TEXTFILES`.
 */
const COLLECTIONS: Array<{ key: CollectionKey; label: string }> = [
  { key: 'PHRACK', label: 'PHRACK' },
  { key: 'LOD', label: 'LOD' },
  { key: 'PRIVATELINE', label: 'PRIVATELINE' },
  { key: 'TEXTFILE', label: 'TEXTFILES' },
];

const SEARCH_PAGE_SIZE = 80;
const DOC_RESULT_LIMIT = 40;

function basename(path: string): string {
  return path.split('/').pop() || path;
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '?? B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function issueLabel(doc: ArchiveDocEntry): string {
  if (typeof doc.issue === 'number') return `ISSUE ${doc.issue}`;
  if (typeof doc.volume === 'number') return `VOL ${doc.volume}`;
  return 'TEXT';
}

function docMatchesQuery(doc: ArchiveDocEntry, tokens: string[]): boolean {
  if (tokens.length === 0) return false;
  const haystack = normalizeSearchText(
    [
      doc.title,
      doc.path,
      doc.id,
      doc.collection,
      doc.tags.join(' '),
      typeof doc.issue === 'number' ? `issue ${doc.issue} #${doc.issue}` : '',
    ].join(' '),
  );
  return tokens.every((token) => haystack.includes(token));
}

/**
 * Win98 file-manager left pane: a full archive index search above the
 * collection tree and issue list. Every manifest document in the selected
 * collection is listed, locked or not — a locked row is still clickable so the
 * manager can explain the route instead of hiding the file entirely.
 */
const ZineLibrary: React.FC<ZineLibraryProps> = ({
  state,
  selectedDocId,
  selectedArticleId,
  collection,
  onSelectCollection,
  onSelectDoc,
  onSelectArticle,
}) => {
  const [query, setQuery] = useState('');
  const [searchLimit, setSearchLimit] = useState(SEARCH_PAGE_SIZE);
  const [docSearchLimit, setDocSearchLimit] = useState(DOC_RESULT_LIMIT);

  const docs = useMemo(() => {
    const filtered = ARCHIVE_MANIFEST.filter((doc) => doc.collection === collection);
    if (collection !== 'PHRACK') return filtered;
    // The manifest is path-sorted, which puts PHRACK-11 before PHRACK-2. The
    // Phrack shelf reads in issue order; other shelves keep manifest order.
    return [...filtered].sort(
      (a, b) => (a.issue ?? Number.MAX_SAFE_INTEGER) - (b.issue ?? Number.MAX_SAFE_INTEGER),
    );
  }, [collection]);

  const docById = useMemo(
    () => new Map(ARCHIVE_MANIFEST.map((doc) => [doc.id, doc])),
    [],
  );
  const articleCountsByDoc = useMemo(() => {
    const counts = new Map<string, number>();
    for (const article of PHRACK_ARTICLES) {
      counts.set(article.docId, (counts.get(article.docId) ?? 0) + 1);
    }
    return counts;
  }, []);

  const trimmedQuery = query.trim();
  const searching = trimmedQuery.length > 0;
  const tokens = useMemo(
    () => (searching ? normalizeSearchText(trimmedQuery).split(' ').filter(Boolean) : []),
    [searching, trimmedQuery],
  );
  const articleMatches = useMemo(
    () => (searching ? searchPhrackArticles(trimmedQuery) : []),
    [searching, trimmedQuery],
  );
  const docMatches = useMemo(
    () =>
      searching
        ? ARCHIVE_MANIFEST.filter((doc) => docMatchesQuery(doc, tokens))
        : [],
    [searching, tokens],
  );

  const updateQuery = (next: string) => {
    setQuery(next);
    setSearchLimit(SEARCH_PAGE_SIZE);
    setDocSearchLimit(DOC_RESULT_LIMIT);
  };

  return (
    <div className="flex h-full min-h-0 flex-col text-black">
      {/* Full-index search sits above both panes so 609 px keeps a usable field. */}
      <div className="shrink-0 border-b border-zinc-500 bg-[#d6d2c2] px-1 py-1">
        <div className="relative">
          <input
            data-testid="archive-search-input"
            aria-label={`Search the Archive index (${PHRACK_ARTICLES.length.toLocaleString()} Phrack articles)`}
            type="search"
            value={query}
            onChange={(event) => updateQuery(event.target.value)}
            placeholder={`Search ${PHRACK_ARTICLES.length.toLocaleString()} Phrack articles...`}
            className="w-full w98-sunken bg-white px-1.5 py-0.5 pr-5 font-mono text-[0.5625rem] text-black outline-none focus-visible:ring-2 focus-visible:ring-[#000080]"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear archive search"
              onClick={() => updateQuery('')}
              className="absolute right-0.5 top-1/2 -translate-y-1/2 px-1 font-mono text-[0.625rem] font-black text-zinc-600 hover:text-black"
            >
              ×
            </button>
          )}
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* Collection tree: hidden while searching so results use the whole
            library pane at both desktop and 609 px (QA M-10). */}
        <div className={`${searching ? 'hidden' : ''} w-[104px] shrink-0 border-r-2 border-zinc-500 bg-[#d6d2c2] py-1 overflow-y-auto`}>
          <div className="px-1.5 pb-1 text-[0.5rem] font-bold uppercase tracking-wider text-zinc-600">
            Collections
          </div>
          {COLLECTIONS.map(({ key, label }) => {
            const active = key === collection;
            const unlocked = ARCHIVE_MANIFEST.filter(
              (doc) => doc.collection === key && isDocUnlocked(doc.id, state),
            ).length;
            const total = ARCHIVE_MANIFEST.filter((doc) => doc.collection === key).length;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  if (query) updateQuery('');
                  onSelectCollection(key);
                }}
                className={`w-full flex items-center justify-between gap-1 px-1.5 py-1 text-[0.5625rem] font-mono font-bold uppercase text-left border border-transparent ${
                  active
                    ? 'bg-[#000080] text-white border-white'
                    : 'hover:bg-[#c0bca8] active:border-t-zinc-700 active:border-l-zinc-700'
                }`}
                title={`${label} (${unlocked}/${total} recovered)`}
              >
                <span>{label}</span>
                <span className={active ? 'text-cyan-200' : 'text-zinc-600'}>
                  {unlocked}/{total}
                </span>
              </button>
            );
          })}
        </div>

        {/* Issue list or search results */}
        <div className="flex-1 min-w-0 flex flex-col">
          {searching ? (
            <>
              <div className="px-2 py-1 border-b border-zinc-400 bg-[#ECE9D8] text-[0.625rem] font-bold uppercase tracking-wider text-zinc-700">
                Index · {articleMatches.length} articles · {docMatches.length} files
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto bg-white" data-testid="archive-search-results">
                {articleMatches.length === 0 && docMatches.length === 0 && (
                  <div className="p-2 text-[0.5625rem] font-mono text-zinc-500">
                    NO MATCHES FOR “{trimmedQuery}”.
                  </div>
                )}
                {articleMatches.length > 0 && (
                  <div className="border-b border-zinc-300 bg-[#ECE9D8] px-2 py-0.5 text-[0.5rem] font-bold uppercase tracking-wider text-zinc-600">
                    Phrack articles ({articleMatches.length})
                  </div>
                )}
                {articleMatches.slice(0, searchLimit).map((article) => {
                  const parent = docById.get(article.docId);
                  const unlocked = parent ? isDocUnlocked(parent.id, state) : false;
                  const selected = selectedArticleId === article.id;
                  return (
                    <button
                      key={article.id}
                      type="button"
                      data-testid="archive-article-result"
                      data-article-id={article.id}
                      data-doc-id={article.docId}
                      onClick={() => onSelectArticle(article)}
                      className={`w-full flex items-start gap-1.5 px-2 py-1 text-left border-b border-zinc-200 font-mono ${
                        selected ? 'bg-[#000080] text-white' : 'hover:bg-[#d6e4ff]'
                      } ${unlocked ? '' : 'text-zinc-500'}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-[1px] text-[0.5rem] font-black shrink-0 ${
                          unlocked
                            ? selected
                              ? 'text-cyan-200'
                              : 'text-emerald-700'
                            : 'text-zinc-400'
                        }`}
                      >
                        {unlocked ? '▣' : '▢'}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[0.75rem] font-bold leading-tight break-words">
                          {article.title}
                        </span>
                        <span
                          className={`block text-[0.625rem] leading-snug ${
                            selected ? 'text-cyan-100' : 'text-zinc-600'
                          }`}
                        >
                          PHRACK #{article.issue} · art. {article.number} · {article.author} ·{' '}
                          {article.size}
                        </span>
                        <span
                          className={`block text-[0.625rem] leading-snug ${
                            selected ? 'text-cyan-100' : 'text-zinc-500'
                          }`}
                        >
                          {article.tags.join(' · ')}
                          {!unlocked ? ' · [LOCKED]' : ''}
                        </span>
                      </span>
                    </button>
                  );
                })}
                {articleMatches.length > searchLimit && (
                  <button
                    type="button"
                    data-testid="archive-search-more"
                    onClick={() => setSearchLimit((limit) => limit + SEARCH_PAGE_SIZE)}
                    className="w-full px-2 py-1 text-left font-mono text-[0.5625rem] font-bold text-[#000080] hover:bg-[#d6e4ff]"
                  >
                    Show more ({articleMatches.length - searchLimit} remaining)
                  </button>
                )}
                {docMatches.length > 0 && (
                  <div className="border-t border-b border-zinc-300 bg-[#ECE9D8] px-2 py-0.5 text-[0.5rem] font-bold uppercase tracking-wider text-zinc-600">
                    Files &amp; issues ({docMatches.length})
                  </div>
                )}
                {docMatches.slice(0, docSearchLimit).map((doc) => {
                  const unlocked = isDocUnlocked(doc.id, state);
                  const selected = doc.id === selectedDocId && !selectedArticleId;
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      data-testid="archive-doc-result"
                      title={`${doc.path} · retrieved ${doc.provenance.retrievedAt}`}
                      onClick={() => onSelectDoc(doc.id)}
                      className={`w-full flex items-start gap-1.5 px-2 py-1 text-left border-b border-zinc-200 font-mono ${
                        selected ? 'bg-[#000080] text-white' : 'hover:bg-[#d6e4ff]'
                      } ${unlocked ? '' : 'text-zinc-500'}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-[1px] text-[0.5rem] font-black shrink-0 ${
                          unlocked
                            ? selected
                              ? 'text-cyan-200'
                              : 'text-emerald-700'
                            : 'text-zinc-400'
                        }`}
                      >
                        {unlocked ? '▣' : '▢'}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[0.75rem] font-bold truncate">
                          {basename(doc.path)}
                        </span>
                        <span
                          className={`block text-[0.625rem] ${
                            selected ? 'text-cyan-100' : 'text-zinc-600'
                          }`}
                        >
                          {doc.collection} · {issueLabel(doc)}
                          {doc.collection === 'PHRACK' && articleCountsByDoc.get(doc.id)
                            ? ` · ${articleCountsByDoc.get(doc.id)} articles`
                            : ''}
                        </span>
                        {!unlocked && (
                          <span
                            className={`block text-[0.625rem] font-bold ${
                              selected ? 'text-yellow-200' : 'text-amber-700'
                            }`}
                          >
                            [LOCKED]
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
                {docMatches.length > docSearchLimit && (
                  <button
                    type="button"
                    data-testid="archive-doc-more"
                    onClick={() => setDocSearchLimit((limit) => limit + DOC_RESULT_LIMIT)}
                    className="w-full px-2 py-1 text-left font-mono text-[0.625rem] font-bold text-[#000080] hover:bg-[#d6e4ff]"
                  >
                    Show more files ({docMatches.length - docSearchLimit} remaining)
                  </button>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="px-2 py-1 border-b border-zinc-400 bg-[#ECE9D8] text-[0.625rem] font-bold uppercase tracking-wider text-zinc-700">
                {COLLECTIONS.find((entry) => entry.key === collection)?.label} · {docs.length} files
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto bg-white">
                {docs.length === 0 && (
                  <div className="p-2 text-[0.5625rem] font-mono text-zinc-500">NO FILES ON THIS SHELF.</div>
                )}
                {docs.map((doc) => {
                  const unlocked = isDocUnlocked(doc.id, state);
                  const selected = doc.id === selectedDocId && !selectedArticleId;
                  const articleCount = articleCountsByDoc.get(doc.id) ?? 0;
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => onSelectDoc(doc.id)}
                      title={doc.path}
                      className={`w-full flex items-start gap-1.5 px-2 py-1 text-left border-b border-zinc-200 font-mono ${
                        selected ? 'bg-[#000080] text-white' : 'hover:bg-[#d6e4ff]'
                      } ${unlocked ? '' : 'text-zinc-500'}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-[1px] text-[0.5rem] font-black shrink-0 ${
                          unlocked ? (selected ? 'text-cyan-200' : 'text-emerald-700') : 'text-zinc-400'
                        }`}
                      >
                        {unlocked ? '▣' : '▢'}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[0.75rem] font-bold truncate">
                          {basename(doc.path)}
                        </span>
                        <span
                          className={`block text-[0.625rem] ${
                            selected ? 'text-cyan-100' : 'text-zinc-600'
                          }`}
                        >
                          {issueLabel(doc)} · {formatBytes(doc.byteSize)} ·{' '}
                          {typeof doc.year === 'number' ? doc.year : 'n.d.'}
                          {typeof doc.volume === 'number' && typeof doc.issue === 'number'
                            ? ` · VOL ${doc.volume}`
                            : ''}
                          {articleCount > 0 ? ` · ${articleCount} art.` : ''}
                        </span>
                        {!unlocked && (
                          <span
                            className={`block text-[0.625rem] font-bold ${
                              selected ? 'text-yellow-200' : 'text-amber-700'
                            }`}
                          >
                            [LOCKED]
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ZineLibrary;
