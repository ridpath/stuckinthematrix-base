import type { BbsFile, BbsFileSection, X25File } from '../../types/telecom';
import {
  PHRACK_ARTICLES,
  PHRACK_ISSUE_YEARS,
  type PhrackArticle,
} from './phrackArticles';
import { BBS_PHRACK_ARTICLES, NUA_PHRACK_ARTICLES } from './phrackPlacements';

export { PHRACK_ARTICLES, PHRACK_ISSUE_YEARS };
export type { PhrackArticle };

/** Lookup maps are built once when the lazy network/archive chunks load. */
export const PHRACK_ARTICLE_BY_ID: ReadonlyMap<string, PhrackArticle> = new Map(
  PHRACK_ARTICLES.map((article) => [article.id, article]),
);

export const PHRACK_ARTICLES_BY_DOC: ReadonlyMap<string, PhrackArticle[]> = (() => {
  const byDoc = new Map<string, PhrackArticle[]>();
  for (const article of PHRACK_ARTICLES) {
    const list = byDoc.get(article.docId);
    if (list) list.push(article);
    else byDoc.set(article.docId, [article]);
  }
  return byDoc;
})();

export function articleForId(articleId: string | null | undefined): PhrackArticle | null {
  if (!articleId) return null;
  return PHRACK_ARTICLE_BY_ID.get(articleId) ?? null;
}

export function articlesForDoc(docId: string | null | undefined): PhrackArticle[] {
  if (!docId) return [];
  return PHRACK_ARTICLES_BY_DOC.get(docId) ?? [];
}

/** Raw path of a Phrack issue within public/docs. */
export function phrackDocPath(issue: number): string {
  return issue === 10 ? 'PHRACK/PHRACK10.txt' : `PHRACK/PHRACK-${issue}.txt`;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function articleFileName(article: PhrackArticle): string {
  return `phrack_${pad2(article.issue)}_${pad2(article.number)}.txt`;
}

function articleDesc(article: PhrackArticle): string {
  return `Phrack #${article.issue}.${pad2(article.number)} — ${article.title}`;
}

function articleYear(article: PhrackArticle): number | null {
  return PHRACK_ISSUE_YEARS[article.issue] ?? null;
}

export function bbsPhrackFile(article: PhrackArticle): BbsFile {
  const year = articleYear(article);
  return {
    name: articleFileName(article),
    size: article.size,
    uploader: article.author,
    date: year ? String(year) : 'ARCHIVE',
    desc: articleDesc(article),
    contentPath: phrackDocPath(article.issue),
    articleId: article.id,
    docId: article.docId,
    issue: article.issue,
    collection: 'PHRACK',
    lineStart: article.lineStart,
    lineEnd: article.lineEnd,
  };
}

/** Build the article files mirrored on one BBS board, in issue/article order. */
export function bbsPhrackFiles(boardId: string): BbsFile[] {
  return (BBS_PHRACK_ARTICLES[boardId] ?? [])
    .map((id) => PHRACK_ARTICLE_BY_ID.get(id))
    .filter((article): article is PhrackArticle => !!article)
    .map(bbsPhrackFile);
}

export function phrackBbsFileSection(boardId: string): BbsFileSection | null {
  const files = bbsPhrackFiles(boardId);
  if (files.length === 0) return null;
  return {
    name: 'Phrack Article Archive',
    description: `${files.length} indexed Phrack articles mirrored here; open one to read its issue text.`,
    files,
  };
}

/** Build the article files served by one X.25 host, in issue/article order. */
export function x25PhrackFiles(hostId: string): X25File[] {
  return (NUA_PHRACK_ARTICLES[hostId] ?? [])
    .map((id) => PHRACK_ARTICLE_BY_ID.get(id))
    .filter((article): article is PhrackArticle => !!article)
    .map((article) => {
      const year = articleYear(article);
      return {
        name: articleFileName(article),
        size: article.size,
        date: year ? `01-JAN-${year}` : 'ARCHIVE',
        content: [],
        contentPath: phrackDocPath(article.issue),
        desc: articleDesc(article),
        articleId: article.id,
        docId: article.docId,
        issue: article.issue,
        collection: 'PHRACK',
        lineStart: article.lineStart,
        lineEnd: article.lineEnd,
      };
    });
}

export function placementsForArticle(
  articleId: string,
): { kind: 'bbs' | 'nua'; id: string }[] {
  const result: { kind: 'bbs' | 'nua'; id: string }[] = [];
  for (const [id, ids] of Object.entries(BBS_PHRACK_ARTICLES)) {
    if (ids.includes(articleId)) result.push({ kind: 'bbs', id });
  }
  for (const [id, ids] of Object.entries(NUA_PHRACK_ARTICLES)) {
    if (ids.includes(articleId)) result.push({ kind: 'nua', id });
  }
  return result;
}

export function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9#./_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * All tokens must appear somewhere in the article's searchable metadata.
 * Exact issue queries (`issue 9`, `phrack #9`, `#9`) resolve to that issue's
 * articles instead of matching article number 9 on every other issue (QA N-17).
 * Remaining matches are ranked so title hits come before issue/id noise.
 */
export function searchPhrackArticles(query: string): PhrackArticle[] {
  const phrase = normalizeSearchText(query);
  if (!phrase) return [];
  const tokens = phrase.split(' ').filter(Boolean);
  if (tokens.length === 0) return [];

  const issueOnly = phrase.match(
    /^(?:(?:phrack\s+)?issue\s*#?|phrack\s*#?|#)(\d{1,3})$/,
  );
  if (issueOnly) {
    const issue = Number.parseInt(issueOnly[1], 10);
    return PHRACK_ARTICLES.filter((article) => article.issue === issue).sort(
      (a, b) => a.number - b.number,
    );
  }

  const scored: { article: PhrackArticle; score: number }[] = [];
  for (const article of PHRACK_ARTICLES) {
    const title = normalizeSearchText(article.title);
    const haystack = normalizeSearchText(
      [
        article.title,
        article.author,
        article.tags.join(' '),
        `phrack issue ${article.issue}`,
        `phrack #${article.issue}`,
        `issue ${article.issue}`,
        `article ${article.number}`,
        `${article.issue}.${article.number}`,
        article.id,
        article.docId,
      ].join(' '),
    );
    if (!tokens.every((token) => haystack.includes(token))) continue;
    const titleHits = tokens.filter((token) => title.includes(token)).length;
    let score = title.includes(phrase) ? 1000 : titleHits * 50;
    if (normalizeSearchText(article.author).includes(phrase)) score += 30;
    if (article.tags.some((tag) => normalizeSearchText(tag).includes(phrase))) score += 20;
    if (article.title.toLowerCase().includes(phrase)) score += 100;
    scored.push({ article, score });
  }
  return scored
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.article.issue - b.article.issue ||
        a.article.number - b.article.number,
    )
    .map((entry) => entry.article);
}
