import type { BbsBehavior, BbsContext, LoginQuestion, RatioRule } from '../../../types/telecom';

/**
 * RBBS-PC family (Lane/Jordan/Mack/Goosens, CPC09 May 1983 - 17.4 June 1992).
 *
 * Login is the documented two-step name, registration decision and password
 * (W2 dossier 2.1, prompts table 4.2). The menu is a letter-command prompt,
 * not the numbered list in the plan matrix; ANSI shipped off by default.
 */
export const LOGIN_SEQUENCE: LoginQuestion[] = [
  { kind: 'first-name', text: 'What is your FIRST Name?' },
  { kind: 'last-name', text: 'What is your LAST Name?' },
  {
    kind: 'new-user',
    text: "<C>hange name/address, <D>isconnect (don't register), <R>egister?",
  },
  { kind: 'password', text: "Enter PASSWORD you'll use to logon again?" },
];

/** Game-design values, not canonical defaults (dossier 3.2): per-SL configurable. */
export const TIME_LIMIT_MINUTES = 30;
export const DOWNLOAD_ALLOWANCE_KB = 512;
export const RATIO_RULE: RatioRule = {
  requiredRatio: 1,
  minUploads: 0,
  newUserCreditBytes: 0,
};

const MENU_COMMAND = 'MAIN command <?,A,B,C,D,E,F,H,I,K,O,P,Q,R,S,T,U,V,W,X>?';

export const rbbsBehavior: BbsBehavior = {
  family: 'rbbs',

  banner: (ctx) => [
    'WELCOME TO RBBS-PC',
    `${ctx.board.name.toUpperCase()}  NODE 1`,
    'RBBS-PC VERSION CPC17.2A',
    `OPERATING AT ${ctx.board.baudRate} BAUD,N,8,1`,
  ],

  loginSequence: () => LOGIN_SEQUENCE.map((step) => ({ ...step })),

  loginPrompt: (ctx) => {
    const current = LOGIN_SEQUENCE.find((step) => step.kind === ctx.session.step);
    if (current) return { ...current };
    if (ctx.session.step === 'denied' || ctx.session.step === 'logged-off') {
      return { kind: 'denied', text: 'Too many invalid logons - CARRIER LOST' };
    }
    return { kind: 'granted', text: 'Granted access level 9' };
  },

  menu: () => [
    MENU_COMMAND,
    'A Auto-message  B Bulletins  F Files  M Messages  O Operator paging  Q Quit',
    'FILE command <?,D,G,H,L,N,P,Q,S,U,V,X>?',
  ],

  prompt: () => MENU_COMMAND,

  timeLimitMinutes: () => TIME_LIMIT_MINUTES,
  downloadAllowance: () => DOWNLOAD_ALLOWANCE_KB,
  ratioRule: () => ({ ...RATIO_RULE }),

  fileSections: (ctx) => ctx.board.fileSections,
  messageBoards: (ctx) => ctx.board.messageBoards,

  // Plain ASCII default (ANSI parameter 16 shipped NO); green-phosphor tones.
  palette: { fg: '#c0c0c0', bg: '#000000', accent: '#00aa00' },
};
