/**
 * Structural validator for the generated Phrack index and network placements.
 * Run from `npm run validate` via scripts/run-validators.ts.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { ARCHIVE_MANIFEST } from '../src/data/archive/manifest';
import { PHRACK_ARTICLES, PHRACK_ISSUE_YEARS } from '../src/data/archive/phrackArticles';
import { BBS_PHRACK_ARTICLES, NUA_PHRACK_ARTICLES } from '../src/data/archive/phrackPlacements';
import { PHRACK_ARTICLE_BY_ID, articlesForDoc } from '../src/data/archive/phrackIndex';
import { BBS_DIRECTORY } from '../src/data/telecom/bbsDirectory';
import { X25_DIRECTORY } from '../src/data/telecom/x25Directory';
import { LEVEL_READING } from '../src/data/levelReading';
import { ARCHIVE_UNLOCKS } from '../src/data/archive/unlocks';

export function validatePhrackIndex(rootDir: string = process.cwd()): string[] {
  const errors: string[] = [];
  const phrackDocs = ARCHIVE_MANIFEST.filter((doc) => doc.collection === 'PHRACK');
  const docById = new Map(phrackDocs.map((doc) => [doc.id, doc]));
  const hostIds = Object.values(X25_DIRECTORY).flatMap((pad) => pad.targets.map((host) => host.id));

  if (phrackDocs.length === 0) errors.push('phrack-index: no Phrack manifest documents');
  if (PHRACK_ARTICLES.length === 0) errors.push('phrack-index: no indexed articles');

  const seen = new Set<string>();
  const lineCache = new Map<string, number>();

  for (const article of PHRACK_ARTICLES) {
    const label = `phrack-index: ${article.id}`;
    if (seen.has(article.id)) errors.push(`${label} duplicate id`);
    seen.add(article.id);
    if (!article.title.trim()) errors.push(`${label} empty title`);
    if (!article.author.trim()) errors.push(`${label} empty author`);
    if (!article.size.trim()) errors.push(`${label} empty size`);
    if (!Array.isArray(article.tags) || article.tags.length === 0) errors.push(`${label} has no tags`);
    if (!Number.isInteger(article.issue) || article.issue < 1) errors.push(`${label} invalid issue`);
    if (!Number.isInteger(article.number) || article.number < 1) errors.push(`${label} invalid number`);
    if (!Number.isInteger(article.lineStart) || article.lineStart < 1) {
      errors.push(`${label} invalid lineStart`);
    }
    if (article.lineEnd < article.lineStart) errors.push(`${label} lineEnd before lineStart`);

    const doc = docById.get(article.docId);
    if (!doc) {
      errors.push(`${label} points at unknown Phrack doc ${article.docId}`);
      continue;
    }
    if (doc.provenance.permission !== 'archival-copy') {
      errors.push(`${label} parent provenance changed to ${doc.provenance.permission}`);
    }
    if (doc.provenance.status !== 'historical') {
      errors.push(`${label} parent status changed to ${doc.provenance.status}`);
    }

    let lineCount = lineCache.get(doc.path);
    if (lineCount === undefined) {
      const raw = readFileSync(path.join(rootDir, 'public', 'docs', doc.path), 'utf8');
      lineCount = raw.split(/\r?\n/).length;
      lineCache.set(doc.path, lineCount);
    }
    if (article.lineEnd > lineCount) {
      errors.push(
        `${label} lineEnd ${article.lineEnd} exceeds ${doc.path} line count ${lineCount}`,
      );
    }
  }

  for (const doc of phrackDocs) {
    const articles = articlesForDoc(doc.id);
    if (articles.length === 0) errors.push(`phrack-index: ${doc.id} has no articles`);
    for (let i = 1; i < articles.length; i += 1) {
      const previous = articles[i - 1];
      const current = articles[i];
      if (current.lineStart <= previous.lineEnd) {
        errors.push(
          `phrack-index: ${previous.id} and ${current.id} overlap (${previous.lineEnd} >= ${current.lineStart})`,
        );
      }
    }
  }

  const placed = new Map<string, number>(PHRACK_ARTICLES.map((article) => [article.id, 0]));
  const checkShelves = (
    label: string,
    shelves: Record<string, string[]>,
    validTargets: ReadonlySet<string>,
  ) => {
    for (const [targetId, ids] of Object.entries(shelves)) {
      if (!validTargets.has(targetId)) {
        errors.push(`phrack-index: ${label} shelf references unknown target ${targetId}`);
      }
      if (ids.length === 0) errors.push(`phrack-index: ${label} target ${targetId} has no articles`);
      const local = new Set<string>();
      for (const id of ids) {
        if (!PHRACK_ARTICLE_BY_ID.has(id)) {
          errors.push(`phrack-index: ${label} ${targetId} references unknown article ${id}`);
          continue;
        }
        if (local.has(id)) {
          errors.push(`phrack-index: ${label} ${targetId} lists ${id} more than once`);
        }
        local.add(id);
        placed.set(id, (placed.get(id) ?? 0) + 1);
      }
    }
  };

  checkShelves('BBS', BBS_PHRACK_ARTICLES, new Set(Object.keys(BBS_DIRECTORY)));
  checkShelves('NUA', NUA_PHRACK_ARTICLES, new Set(hostIds));

  // Every dialable board with articles and all four NUA hosts must carry a
  // shelf so the article network is spread across the whole directory.
  for (const boardId of Object.keys(BBS_DIRECTORY)) {
    if (!BBS_PHRACK_ARTICLES[boardId]?.length) {
      errors.push(`phrack-index: BBS board ${boardId} has no Phrack shelf`);
    }
  }
  for (const hostId of hostIds) {
    if (!NUA_PHRACK_ARTICLES[hostId]?.length) {
      errors.push(`phrack-index: NUA host ${hostId} has no Phrack shelf`);
    }
  }
  for (const article of PHRACK_ARTICLES) {
    if ((placed.get(article.id) ?? 0) === 0) {
      errors.push(`phrack-index: ${article.id} has no BBS/PAD placement`);
    }
  }

  const articleTitles = new Map(PHRACK_ARTICLES.map((article) => [article.id, article]));
  for (let levelId = 1; levelId <= 45; levelId += 1) {
    const entry = LEVEL_READING[levelId];
    if (!entry || entry.history.length === 0 || entry.debrief.length === 0) {
      errors.push(`phrack-index: level ${levelId} is missing History/Debrief reading links`);
      continue;
    }
    for (const kind of ['history', 'debrief'] as const) {
      for (const ref of entry[kind]) {
        const article = articleTitles.get(ref.articleId);
        if (!article) {
          errors.push(`phrack-index: level ${levelId} ${kind} links unknown ${ref.articleId}`);
          continue;
        }
        if (
          ref.docId !== article.docId ||
          ref.issue !== article.issue ||
          ref.title !== article.title ||
          ref.author !== article.author
        ) {
          errors.push(
            `phrack-index: level ${levelId} ${kind} metadata for ${ref.articleId} drifted from the index`,
          );
        }
      }
    }
  }


  // Raw-header year checks for the issues whose index years were corrected
  // (lore F-15): the stated year must appear in the issue's own opening lines.
  const correctedYearHeaders: Record<number, number> = {
    21: 1988, 22: 1988, 28: 1989, 29: 1989, 30: 1989, 32: 1990,
    36: 1991, 40: 1992, 41: 1992, 44: 1993, 63: 2005,
  };
  for (const doc of phrackDocs) {
    if (typeof doc.issue !== 'number') continue;
    if (PHRACK_ISSUE_YEARS[doc.issue] !== doc.year) {
      errors.push(
        `phrack-index: manifest ${doc.id} year ${doc.year} disagrees with PHRACK_ISSUE_YEARS ${PHRACK_ISSUE_YEARS[doc.issue]}`,
      );
    }
    const headerYear = correctedYearHeaders[doc.issue];
    if (headerYear === undefined) continue;
    const rawLines = readFileSync(path.join(rootDir, 'public', 'docs', doc.path), 'utf8')
      .split(/\r?\n/)
      .slice(0, 140);
    if (!rawLines.some((line) => line.includes(String(headerYear)))) {
      errors.push(
        `phrack-index: ${doc.id} raw header does not contain corrected year ${headerYear}`,
      );
    }
  }

  // Issue 4's corrected bylines must still be present in the cited ranges.
  const rawArticleSlice = (articleId: string): string => {
    const article = PHRACK_ARTICLES.find((entry) => entry.id === articleId);
    if (!article) return '';
    const doc = docById.get(article.docId);
    if (!doc) return '';
    const lines = readFileSync(path.join(rootDir, 'public', 'docs', doc.path), 'utf8')
      .split(/\r?\n/)
      .slice(article.lineStart - 1, article.lineEnd);
    return lines.join('\n');
  };
  if (!rawArticleSlice('phrack-04-02').includes('Data Line')) {
    errors.push('phrack-index: phrack-04-02 byline Data Line missing from its raw range');
  }
  if (!rawArticleSlice('phrack-04-05').includes('Taran King')) {
    errors.push('phrack-index: phrack-04-05 byline Taran King missing from its raw range');
  }
  // The generated author field must match the corrected byline too, so
  // rerunning build-phrack-index.mjs cannot silently restore the old credits.
  for (const [articleId, expectedAuthor] of [
    ['phrack-04-02', 'Data Line'],
    ['phrack-04-05', 'Taran King'],
  ] as const) {
    const article = PHRACK_ARTICLES.find((entry) => entry.id === articleId);
    if (article?.author !== expectedAuthor) {
      errors.push(
        `phrack-index: ${articleId} generated author "${article?.author ?? '(missing)'}" should be "${expectedAuthor}"`,
      );
    }
  }

  // BBS unlock carriers must actually carry the document: either a board file
  // contentPath matches the manifest path, or the board's Phrack shelf holds an
  // article from that issue (lore F-22).
  const docsById = new Map(ARCHIVE_MANIFEST.map((doc) => [doc.id, doc]));
  const boardCarriesDoc = (boardId: string, docId: string): boolean => {
    const board = (BBS_DIRECTORY as Record<string, any>)[boardId];
    const doc = docsById.get(docId);
    if (!board || !doc) return false;
    const paths = (board.fileSections ?? []).flatMap((section: any) =>
      (section.files ?? []).map((file: any) => file.contentPath).filter(Boolean),
    );
    if (paths.includes(doc.path)) return true;
    return (BBS_PHRACK_ARTICLES[boardId] ?? []).some(
      (articleId) => PHRACK_ARTICLE_BY_ID.get(articleId)?.docId === docId,
    );
  };
  for (const unlock of ARCHIVE_UNLOCKS) {
    if (unlock.kind !== 'bbs') continue;
    if (!boardCarriesDoc(unlock.sourceId, unlock.docId)) {
      errors.push(
        `phrack-index: BBS unlock ${unlock.sourceId} claims to carry ${unlock.docId} but has no matching contentPath or shelf entry`,
      );
    }
  }

  return errors;
}
