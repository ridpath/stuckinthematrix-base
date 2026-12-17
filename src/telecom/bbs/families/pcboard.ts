import type { BbsBehavior, BbsContext, LoginQuestion, RatioRule } from '../../../types/telecom';

/**
 * PCBoard family (Clark Development, 1983 - 15.3 September 1996).
 *
 * The documented period flow asks first name, last name, then
 * `Password (Dots will echo)?` (W2 dossier 2.2). The plan's test pins the
 * compact signature first-name -> password, so the default sequence truncates
 * the optional last-name prompt; a board-level last-name prompt can be added
 * later without changing that test. The menu prompt is `Main Board Command?`,
 * not the plan matrix's `[M]ain`.
 */
export const LOGIN_SEQUENCE: LoginQuestion[] = [
  { kind: 'first-name', text: 'Enter your first name?' },
  { kind: 'password', text: 'Password (Dots will echo)?' },
];

/** Game-design values, not canonical defaults (dossier 3.2): PWRD is per-SL. */
export const TIME_LIMIT_MINUTES = 45;
export const DOWNLOAD_ALLOWANCE_KB = 512;
export const RATIO_RULE: RatioRule = {
  requiredRatio: 2,
  minUploads: 0,
  newUserCreditBytes: 0,
};

function minutesLeft(ctx: BbsContext): number {
  return Math.max(0, ctx.session.minutesRemaining);
}

export const pcboardBehavior: BbsBehavior = {
  family: 'pcboard',

  banner: (ctx) => [
    'PCBoard (Clark Development Company)',
    `${ctx.board.name}  NODE 1`,
    `${ctx.board.baudRate} BAUD  ANSI / FULL COLOUR`,
  ],

  loginSequence: () => LOGIN_SEQUENCE.map((step) => ({ ...step })),

  loginPrompt: (ctx) => {
    const current = LOGIN_SEQUENCE.find((step) => step.kind === ctx.session.step);
    if (current) return { ...current };
    if (ctx.session.step === 'denied' || ctx.session.step === 'logged-off') {
      return { kind: 'denied', text: 'Too many password attempts - CARRIER LOST' };
    }
    return { kind: 'granted', text: `Welcome back to ${ctx.board.name}` };
  },

  menu: (ctx) => [
    `(${minutesLeft(ctx)} min. left) Main Board Command?`,
    'R Read messages  S Scan messages  D Download  U Upload  O Page sysop  G Goodbye',
    'Commands stack with a space or semicolon, e.g. R;S.',
  ],

  prompt: (ctx) => `(${minutesLeft(ctx)} min. left) Main Board Command?`,

  timeLimitMinutes: () => TIME_LIMIT_MINUTES,
  downloadAllowance: () => DOWNLOAD_ALLOWANCE_KB,
  ratioRule: () => ({ ...RATIO_RULE }),

  fileSections: (ctx) => ctx.board.fileSections,
  messageBoards: (ctx) => ctx.board.messageBoards,

  // ANSI and full colour are the PCBoard norm (@X colour codes, TheDraw art).
  palette: { fg: '#ffffff', bg: '#0000aa', accent: '#ffff55' },
};
