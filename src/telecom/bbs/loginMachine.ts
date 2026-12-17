import type {
  BbsBoard,
  BbsFamily,
  BbsSession,
  LoginQuestion,
} from '../../types/telecom';
import {
  LOGIN_SEQUENCE as RBBS_LOGIN_SEQUENCE,
  TIME_LIMIT_MINUTES as RBBS_TIME_LIMIT_MINUTES,
  DOWNLOAD_ALLOWANCE_KB as RBBS_DOWNLOAD_ALLOWANCE,
} from './families/rbbs';
import {
  LOGIN_SEQUENCE as PCBOARD_LOGIN_SEQUENCE,
  TIME_LIMIT_MINUTES as PCBOARD_TIME_LIMIT_MINUTES,
  DOWNLOAD_ALLOWANCE_KB as PCBOARD_DOWNLOAD_ALLOWANCE,
} from './families/pcboard';
import {
  LOGIN_SEQUENCE as WWIV_LOGIN_SEQUENCE,
  TIME_LIMIT_MINUTES as WWIV_TIME_LIMIT_MINUTES,
  DOWNLOAD_ALLOWANCE_KB as WWIV_DOWNLOAD_ALLOWANCE,
} from './families/wwiv';
import {
  LOGIN_SEQUENCE as WILDCAT_LOGIN_SEQUENCE,
  TIME_LIMIT_MINUTES as WILDCAT_TIME_LIMIT_MINUTES,
  DOWNLOAD_ALLOWANCE_KB as WILDCAT_DOWNLOAD_ALLOWANCE,
} from './families/wildcat';
import {
  LOGIN_SEQUENCE as RENEGADE_LOGIN_SEQUENCE,
  TIME_LIMIT_MINUTES as RENEGADE_TIME_LIMIT_MINUTES,
  DOWNLOAD_ALLOWANCE_KB as RENEGADE_DOWNLOAD_ALLOWANCE,
} from './families/renegade';
import {
  LOGIN_SEQUENCE as UNIX_LOGIN_SEQUENCE,
  TIME_LIMIT_MINUTES as UNIX_TIME_LIMIT_MINUTES,
  DOWNLOAD_ALLOWANCE_KB as UNIX_DOWNLOAD_ALLOWANCE,
} from './families/unix';
import {
  LOGIN_SEQUENCE as EIGHTBIT_LOGIN_SEQUENCE,
  TIME_LIMIT_MINUTES as EIGHTBIT_TIME_LIMIT_MINUTES,
  DOWNLOAD_ALLOWANCE_KB as EIGHTBIT_DOWNLOAD_ALLOWANCE,
} from './families/eightbit';

/**
 * Pure login state machine for the seven BBS families.
 *
 * The ordered prompt tables live with the family modules; this machine reads
 * the same tables so the behavior modules and the reducer can never drift.
 * Each table describes a *new caller*: the families whose registration flow
 * differs for returning users still use the same deterministic sequence here
 * (the session UI can skip ahead later).
 */

export const MAX_LOGIN_ATTEMPTS = 3;
export const MIN_PASSWORD_LENGTH = 3;

export const LOGIN_FLOWS: Record<BbsFamily, LoginQuestion[]> = {
  rbbs: RBBS_LOGIN_SEQUENCE,
  pcboard: PCBOARD_LOGIN_SEQUENCE,
  wwiv: WWIV_LOGIN_SEQUENCE,
  wildcat: WILDCAT_LOGIN_SEQUENCE,
  renegade: RENEGADE_LOGIN_SEQUENCE,
  unix: UNIX_LOGIN_SEQUENCE,
  // Both 8-bit anchors (GBBS and PDP-8) use the same prompt kinds; the
  // behavior module selects the board-specific prompt text.
  eightbit: EIGHTBIT_LOGIN_SEQUENCE,
};

/**
 * Time and download counters initialized when a session reaches the menu.
 * These mirror the behavior `timeLimitMinutes`/`downloadAllowance` design
 * values (dossier 3.2): period packages configured them per security level,
 * so they are reconstruction, not canonical defaults.
 */
export interface BbsDesignLimits {
  timeLimitMinutes: number;
  downloadAllowance: number;
}

export const BBS_DESIGN_LIMITS: Record<BbsFamily, BbsDesignLimits> = {
  rbbs: { timeLimitMinutes: RBBS_TIME_LIMIT_MINUTES, downloadAllowance: RBBS_DOWNLOAD_ALLOWANCE },
  pcboard: {
    timeLimitMinutes: PCBOARD_TIME_LIMIT_MINUTES,
    downloadAllowance: PCBOARD_DOWNLOAD_ALLOWANCE,
  },
  wwiv: { timeLimitMinutes: WWIV_TIME_LIMIT_MINUTES, downloadAllowance: WWIV_DOWNLOAD_ALLOWANCE },
  wildcat: {
    timeLimitMinutes: WILDCAT_TIME_LIMIT_MINUTES,
    downloadAllowance: WILDCAT_DOWNLOAD_ALLOWANCE,
  },
  renegade: {
    timeLimitMinutes: RENEGADE_TIME_LIMIT_MINUTES,
    downloadAllowance: RENEGADE_DOWNLOAD_ALLOWANCE,
  },
  unix: { timeLimitMinutes: UNIX_TIME_LIMIT_MINUTES, downloadAllowance: UNIX_DOWNLOAD_ALLOWANCE },
  eightbit: {
    timeLimitMinutes: EIGHTBIT_TIME_LIMIT_MINUTES,
    downloadAllowance: EIGHTBIT_DOWNLOAD_ALLOWANCE,
  },
};

/** The new-caller prompt sequence for a family (fresh copies, safe to mutate). */
export function loginSequenceFor(family: BbsFamily): LoginQuestion[] {
  const sequence = LOGIN_FLOWS[family];
  if (!sequence) {
    throw new Error(
      `Unknown BBS family: "${family}". Known families: ${Object.keys(LOGIN_FLOWS).join(', ')}`,
    );
  }
  return sequence.map((step) => ({ ...step }));
}

const AFFIRMATIVE = new Set(['y', 'yes', 'new', 'register', 'r', 'newuser']);
const NEGATIVE = new Set(['n', 'no']);

/** Digits/formatting are stripped before the 7-10 digit phone check. */
function phoneDigits(input: string): string {
  return input.replace(/\D/g, '');
}

/**
 * Reduces one line of caller input into a new session. Pure: the input session
 * and its queuedFiles array are never mutated.
 *
 * Rules (Task 2.2 context):
 * - empty input keeps the current step (the plan test relies on this);
 * - a non-empty name/handle input sets `handle` and advances one prompt;
 * - a password of >= 3 chars advances; shorter/empty input increments
 *   `attempts`, and the third failure sets `denied`;
 * - a phone prompt accepts 7-10 digits (punctuation ignored); malformed input
 *   increments `attempts` and stays;
 * - `new-user` accepts y/yes/new/register/r/newuser; n/no logs off. RBBS also
 *   maps d/disconnect to logged-off and c/change back to first-name (clearing
 *   the name). Renegade's new-user prompt asks for a handle, so every other
 *   non-empty answer is stored as the handle; only quit/abort logs off;
 * - the end of the sequence sets `menu` and initializes the time/download
 *   counters from the family's design limits.
 */
export function reduceLogin(session: BbsSession, input: string, board: BbsBoard): BbsSession {
  const next: BbsSession = { ...session, queuedFiles: [...session.queuedFiles] };
  const sequence = loginSequenceFor(board.family);
  const index = sequence.findIndex((step) => step.kind === session.step);

  // Already past the login prompts (menu/files/denied/logged-off): no-op.
  if (index === -1) return next;

  const prompt = sequence[index];
  const text = input.trim();

  const advance = () => {
    const following = sequence[index + 1];
    if (following) {
      next.step = following.kind;
      return;
    }
    const limits = BBS_DESIGN_LIMITS[board.family];
    next.step = 'menu';
    next.minutesRemaining = limits.timeLimitMinutes;
    next.downloadsRemaining = limits.downloadAllowance;
  };

  const fail = () => {
    next.attempts += 1;
    if (next.attempts >= MAX_LOGIN_ATTEMPTS) next.step = 'denied';
  };

  switch (prompt.kind) {
    case 'first-name':
    case 'last-name':
    case 'handle':
      if (text.length === 0) return next;
      next.handle =
        prompt.kind === 'last-name' && next.handle.length > 0
          ? `${next.handle} ${text}`
          : text;
      advance();
      return next;

    case 'password':
      if (text.length >= MIN_PASSWORD_LENGTH) advance();
      else fail();
      return next;

    case 'phone': {
      const digits = phoneDigits(text);
      if (digits.length >= 7 && digits.length <= 10) advance();
      else fail();
      return next;
    }

    case 'new-user': {
      if (text.length === 0) return next;
      const answer = text.toLowerCase();

      // Renegade's new-user prompt is `Enter your New Handle`: every non-empty
      // answer is a handle, even `new`/`register`/`n`/`no`. Only an explicit
      // quit/abort abandons the call.
      if (board.family === 'renegade') {
        if (answer === 'quit' || answer === 'abort') {
          next.step = 'logged-off';
          return next;
        }
        next.handle = text;
        advance();
        return next;
      }

      // RBBS's `<R>egister?` prompt also offers <C>hange and <D>isconnect;
      // neither is a failed yes/no answer.
      if (board.family === 'rbbs') {
        if (answer === 'd' || answer === 'disconnect') {
          next.step = 'logged-off';
          return next;
        }
        if (answer === 'c' || answer === 'change') {
          next.step = 'first-name';
          next.handle = '';
          return next;
        }
      }

      if (AFFIRMATIVE.has(answer)) {
        advance();
        return next;
      }
      if (NEGATIVE.has(answer)) {
        next.step = 'logged-off';
        return next;
      }
      fail();
      return next;
    }

    default:
      return next;
  }
}
