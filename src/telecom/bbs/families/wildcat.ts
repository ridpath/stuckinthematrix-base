import type { BbsBehavior, BbsContext, LoginQuestion, RatioRule } from '../../../types/telecom';

/**
 * Wildcat! family (Mustang Software; shipped March 1987, v3 1991).
 *
 * Login scripts wait on first name, last name and password (W2 dossier 2.4,
 * 4.2). Menus are plain `.BBS` text or colour `.SCR` ANSI screens; expert
 * callers get `MAIN MENU:` and non-expert sessions `Command >>?`. The 60-minute
 * limit is the documented absolute maximum; the first-call default was 30.
 */
export const LOGIN_SEQUENCE: LoginQuestion[] = [
  { kind: 'first-name', text: 'What is your first name' },
  { kind: 'last-name', text: 'What is your last name' },
  { kind: 'password', text: 'Password?' },
];

/** Game-design values, not canonical defaults (dossier 3.2): per-SL files/KB/ratio. */
export const TIME_LIMIT_MINUTES = 60;
export const DOWNLOAD_ALLOWANCE_KB = 512;
export const RATIO_RULE: RatioRule = {
  requiredRatio: 1,
  minUploads: 0,
  newUserCreditBytes: 0,
};

export const wildcatBehavior: BbsBehavior = {
  family: 'wildcat',

  banner: (ctx) => [
    'Wildcat! BBS (Mustang Software)',
    `${ctx.board.name}  NODE 1`,
    `${ctx.board.baudRate} Baud  ANSI / .SCR`,
  ],

  loginSequence: () => LOGIN_SEQUENCE.map((step) => ({ ...step })),

  loginPrompt: (ctx) => {
    const current = LOGIN_SEQUENCE.find((step) => step.kind === ctx.session.step);
    if (current) return { ...current };
    if (ctx.session.step === 'denied' || ctx.session.step === 'logged-off') {
      return { kind: 'denied', text: 'BADNAMES.LST match - CARRIER LOST' };
    }
    return { kind: 'granted', text: `Welcome to ${ctx.board.name}` };
  },

  menu: () => [
    'MAIN MENU:',
    'M Message Menu   F File Menu   C Chat with Sysop   G Goodbye',
    'Command >>?',
  ],

  prompt: () => 'MAIN MENU:',

  timeLimitMinutes: () => TIME_LIMIT_MINUTES,
  downloadAllowance: () => DOWNLOAD_ALLOWANCE_KB,
  ratioRule: () => ({ ...RATIO_RULE }),

  fileSections: (ctx) => ctx.board.fileSections,
  messageBoards: (ctx) => ctx.board.messageBoards,

  // .BBS plain text by default; .SCR ANSI screens use amber-on-black.
  palette: { fg: '#ffff55', bg: '#000000', accent: '#ff5555' },
};
