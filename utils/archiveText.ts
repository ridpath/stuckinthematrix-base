/**
 * Shared cleaning for scanned archive material (Phrack, LOD, Private Line and the
 * rest of the BBS file library) before it is shown in-game.
 *
 * Every reader must go through this: the X.25 PAD, BBS file listings and, once the
 * side quests start serving the zine archive, the Archives reader too. Keeping it in
 * one place means a new reader can never accidentally display a document uncleaned.
 *
 * SPEC §5.6: e-mails become `[email removed]`; phone numbers become
 * `[number removed]` unless they are on the documented historical allowlist, in
 * which case the number is kept and the line is annotated with the do-not-dial
 * marker. Nothing else is rewritten.
 */

// Addresses that appear in the original zines are redacted before display.
const EMAIL = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;

// One phone matcher, longest form first so a ten-digit number can never be
// partially re-matched as a local number:
//   1. formatted ten-digit NANP: 314-432-0756, (314) 432-0756, +1 314 432 0756,
//      and the slash forms (202/452-1600) that appear throughout the corpus;
//   2. compact ten-digit numbers, optionally with a +1 country code;
//   3. formatted seven-digit local numbers (760-7760, 440-1212).
// Area code and exchange start 2-9, which keeps dates and versions out.
// Seven-digit locals are intentionally in scope: over-redaction is the safer
// failure mode for the ethics constraint. A bare seven-digit digit run is not
// matched, because it is indistinguishable from an offset or an ID.
const PHONE =
  /(?<!\w)(?:\+?1[\s.\/-]?)?(?:\([2-9]\d{2}\)[\s.\/-]?|[2-9]\d{2}[\s.\/-])[2-9]\d{2}[\s.\/-]\d{4}(?!\w)|(?<!\w)(?:\+?1)?[2-9]\d{2}[2-9]\d{2}\d{4}(?!\w)|(?<!\w)[2-9]\d{2}[\s.\/-]\d{4}(?!\w)/g;

export const HISTORICAL_NUMBER_MARKER = '[historical number — do not dial]';

/**
 * Documented historical BBS/test numbers. These are the only phones the cleaner
 * preserves. They are kept because the zines are the historical record and the
 * reader should see what was printed; the marker makes clear the line is dead.
 *
 * 314-432-0756  The Metal Shop, named in Phrack 1 and 20.
 * 516-938-6722  PDSLO / House of Files, Long Island, 1991-1992.
 * 201-957-1976  The Underground, named in Phrack 7.
 * 415-494-3716  8BBS, named in Phrack 10 (the number itself is unverified).
 */
export const HISTORICAL_PHONE_ALLOWLIST: readonly string[] = [
  '3144320756',
  '5169386722',
  '2019571976',
  '4154943716',
];

const ALLOWED_NUMBERS = new Set(HISTORICAL_PHONE_ALLOWLIST);

export interface ArchiveReadOptions {
  maxLines?: number;
  maxCols?: number;
  /** Redact phone numbers (default true). Emails are always redacted. */
  redactPhones?: boolean;
}

function digitsOnly(match: string): string {
  const digits = match.replace(/\D/g, '');
  // A +1 country code is notation, not part of the ten-digit number.
  return digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits;
}

function isAllowlisted(match: string): boolean {
  return ALLOWED_NUMBERS.has(digitsOnly(match));
}

interface PhoneCleanResult {
  line: string;
  keptHistorical: boolean;
}

function cleanPhonesInLine(line: string): PhoneCleanResult {
  let keptHistorical = false;

  const cleaned = line.replace(PHONE, (match) => {
    if (isAllowlisted(match)) {
      keptHistorical = true;
      return match;
    }
    return '[number removed]';
  });

  return { line: cleaned, keptHistorical };
}

function cleanArchiveLine(rawLine: string, maxCols: number, redactPhones: boolean): string {
  const result = redactPhones ? cleanPhonesInLine(rawLine) : { line: rawLine, keptHistorical: false };
  const truncated = result.line.substring(0, maxCols);
  // The do-not-dial warning is appended after truncation: a long line must
  // never lose it off the right edge of the page.
  return result.keptHistorical ? `${truncated} ${HISTORICAL_NUMBER_MARKER}` : truncated;
}

/**
 * Normalises line endings/tabs and splits raw archive text into lines once.
 * Large issues (e.g. Phrack 71 at ~290k lines) should share this array and
 * clean only the 40-line page being displayed instead of re-normalising and
 * re-splitting the whole document on every page turn.
 */
export function splitArchiveText(raw: string): string[] {
  return raw.replace(/\r\n?/g, '\n').replace(/\t/g, '    ').split('\n');
}

/**
 * Cleans a slice of already-normalised raw lines: email/number redaction and
 * column truncation. Line ranges/indices stay identical to the source file.
 */
export function cleanArchiveLines(
  rawLines: readonly string[],
  options: ArchiveReadOptions = {},
): string[] {
  const { maxLines, maxCols = 120, redactPhones = true } = options;
  const limited = maxLines === undefined ? rawLines : rawLines.slice(0, maxLines);
  return limited.map((line) =>
    cleanArchiveLine(line.replace(EMAIL, '[email removed]'), maxCols, redactPhones),
  );
}

/**
 * Returns the document as wrapped-free lines, address/number-redacted and
 * truncated to the reader's page size.
 */
export function cleanArchiveText(raw: string, options: ArchiveReadOptions = {}): string[] {
  const { maxLines = 500 } = options;
  return cleanArchiveLines(splitArchiveText(raw), { ...options, maxLines });
}

/**
 * Cleans one 1-based inclusive raw-file line range. Used by the article
 * readers so an indexed article can be shown without cleaning (or holding in
 * memory) the hundreds of thousands of lines in a full issue.
 */
export function cleanArchiveTextRange(
  raw: string,
  lineStart: number,
  lineEnd: number,
  options: ArchiveReadOptions = {},
): string[] {
  const { maxLines, maxCols = 120, redactPhones = true } = options;
  const lines = splitArchiveText(raw);
  const start = Math.max(1, Math.floor(lineStart));
  const end = Math.max(start, Math.floor(lineEnd));
  return cleanArchiveLines(lines.slice(start - 1, end), { maxLines, maxCols, redactPhones });
}

/**
 * True when the text contains something the cleaner would actually remove.
 * An allowlisted historical number is annotated, not removed, so it does not
 * light the reader's REDACTED badge on its own.
 */
export function hasRedactableData(text: string): boolean {
  if ((text.match(EMAIL) ?? []).length > 0) return true;

  const phones = text.match(PHONE) ?? [];
  return phones.some((phone) => !isAllowlisted(phone));
}

/**
 * Backwards-compatible name used by the IssueReader. It now covers phone
 * numbers as well as e-mail addresses, because the reader's badge must show
 * whenever the cleaner removed either.
 */
export function hasRedactableAddress(text: string): boolean {
  return hasRedactableData(text);
}
