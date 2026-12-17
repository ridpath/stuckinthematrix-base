import type { BbsBoard, BbsContext, BbsFile, BbsSession, RatioRule } from '../../types/telecom';
import { hydrateGameState } from '../../state/defaults';
import { getBehavior } from './registry';

/**
 * Ratio, allowance and session-time rules for the BBS transfer economy.
 *
 * Every period package configured time limits, download allowances and ratios
 * per security level; the seven family values in `families/*` are
 * representative game design, not canonical defaults.
 *
 * The pinned `canDownload(session, file, board)` signature carries no
 * GameState, so family ratio rules are evaluated against a default state.
 * All seven family rules are static design values today; if a future family
 * reads `ctx.state`, the session UI must pass the live state instead.
 */
const RULE_STATE = hydrateGameState({});

export interface DownloadCheck {
  allowed: boolean;
  reason?: string;
}

const SIZE_PATTERN = /^\s*(\d+(?:\.\d+)?|\.\d+)\s*([KMGT]?)B?\s*$/i;

/**
 * Parses the directory's display sizes into bytes: `"95K"` is 95 * 1024 and a
 * bare number (`"200"`) is bytes. Decimal `M` sizes ("1.8M") round to the
 * nearest byte. An unparseable size returns 0.
 */
export function parseFileSize(size: string): number {
  const match = SIZE_PATTERN.exec(size);
  if (!match) return 0;

  const value = Number.parseFloat(match[1]);
  if (!Number.isFinite(value) || value < 0) return 0;

  const unit = match[2].toUpperCase();
  const multiplier =
    unit === 'K'
      ? 1024
      : unit === 'M'
        ? 1024 ** 2
        : unit === 'G'
          ? 1024 ** 3
          : unit === 'T'
            ? 1024 ** 4
            : 1;

  return Math.round(value * multiplier);
}

function ratioRuleFor(session: BbsSession, board: BbsBoard): RatioRule {
  const behavior = getBehavior(board.family);
  const ctx: BbsContext = { board, session, state: RULE_STATE };
  return behavior.ratioRule(ctx);
}

/**
 * Checks the daily allowance, then the upload ratio plus new-user credit, then
 * the minimum-upload gate. `requiredRatio` is downloaded KB per uploaded KB,
 * so the byte allowance is `uploadedBytes * requiredRatio + newUserCreditBytes`.
 */
export function canDownload(session: BbsSession, file: BbsFile, board: BbsBoard): DownloadCheck {
  if (session.downloadsRemaining <= 0) {
    return {
      allowed: false,
      reason: 'Daily download allowance exhausted: 0 downloads remaining until tomorrow.',
    };
  }

  const rule = ratioRuleFor(session, board);
  const fileBytes = parseFileSize(file.size);
  const newUserCredit = rule.newUserCreditBytes ?? 0;
  const allowedBytes = session.uploadedBytes * rule.requiredRatio + newUserCredit;
  const requestedBytes = session.downloadedBytes + fileBytes;

  if (requestedBytes > allowedBytes) {
    let reason: string;
    const isNewUser = session.uploadedBytes <= 0 && (session.uploadCount ?? 0) === 0;
    if (isNewUser) {
      reason =
        newUserCredit > 0
          ? `Download denied by the board ratio: the new user credit (${newUserCredit} bytes) does not cover the ${fileBytes}-byte file. Upload files first to earn more download credit.`
          : 'Download denied by the board ratio: a new user has no upload credit (0 bytes uploaded). Upload files first to earn download credit.';
    } else {
      reason = `Download denied by the board ratio: ${requestedBytes} bytes requested (${session.downloadedBytes} already downloaded + ${fileBytes}-byte file) exceeds the ${allowedBytes}-byte allowance at ${rule.requiredRatio}:1.`;
    }
    return { allowed: false, reason };
  }

  const uploadCount = session.uploadCount ?? 0;
  if (uploadCount < rule.minUploads) {
    return {
      allowed: false,
      reason: `Upload requirement not met: this board requires at least ${rule.minUploads} upload(s) before downloading (you have ${uploadCount}).`,
    };
  }

  return { allowed: true };
}

/** Queues a file name once; always returns a new session with a fresh queue. */
export function queueFile(session: BbsSession, file: BbsFile): BbsSession {
  const queuedFiles = session.queuedFiles.includes(file.name)
    ? [...session.queuedFiles]
    : [...session.queuedFiles, file.name];
  return { ...session, queuedFiles };
}

/**
 * Completes a transfer: removes the file from the queue, banks its bytes and
 * spends one download from the daily allowance. Pure; the caller is
 * responsible for emitting `bbs:file-downloaded` with the board faction.
 */
export function completeDownload(
  session: BbsSession,
  file: BbsFile,
  board: BbsBoard,
): BbsSession {
  // `board` is part of the pinned signature so the UI has one shape for the
  // check/complete pair; the accounting itself is per-file and per-session.
  void board;
  return {
    ...session,
    queuedFiles: session.queuedFiles.filter((name) => name !== file.name),
    downloadedBytes: session.downloadedBytes + parseFileSize(file.size),
    downloadsRemaining: session.downloadsRemaining - 1,
  };
}

const TERMINAL_STEPS: ReadonlySet<BbsSession['step']> = new Set(['logged-off', 'denied']);

/** Returns a shallow copy with an independent queue. */
function copySession(session: BbsSession): BbsSession {
  return { ...session, queuedFiles: [...session.queuedFiles] };
}

/**
 * Consumes session time only while the session panel is visible. At zero the
 * session is forced to `logged-off`; the UI shows CARRIER LOST / TIME EXPIRED.
 * Never mutates the input session.
 */
export function tickSession(
  session: BbsSession,
  elapsedSeconds: number,
  visible: boolean,
): BbsSession {
  if (!visible || !Number.isFinite(elapsedSeconds) || elapsedSeconds <= 0) {
    return copySession(session);
  }
  if (TERMINAL_STEPS.has(session.step)) return copySession(session);

  const minutesRemaining = session.minutesRemaining - elapsedSeconds / 60;
  if (minutesRemaining > 0) {
    return { ...copySession(session), minutesRemaining };
  }
  return { ...copySession(session), minutesRemaining: 0, step: 'logged-off' };
}
