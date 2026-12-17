import type { BbsBehavior, BbsContext, LoginQuestion, RatioRule } from '../../../types/telecom';

/**
 * 8-Bit BBS family (composite: GBBS/GBBS Pro on Apple II, C-Net, Color 64,
 * Image BBS; 300-2400 baud).
 *
 * The dossier requires one anchor per *board*, never a blend. The two boards in
 * the directory exercise different anchors:
 * - The Stronghold (software "8-Bit BBS", Apple //e) -> GBBS: `Account Number`,
 *   `-->` for the password, `NEW`, and `Enter your real full name [20 chars max]`
 *   during registration (dossier 2.6).
 * - 8BBS (software "Custom (8-bit; undocumented reconstruction)") -> the
 *   custom `Function:` interface. The corpus does not attest 8BBS hardware,
 *   software, or login wording; every prompt here is a labelled reconstruction
 *   and must not reuse GBBS strings.
 *
 * The first-name registration step is appended so this composite family has its
 * own new-caller signature; both anchors use the same four prompt kinds, which
 * lets one reducer flow drive either board.
 */
export const LOGIN_SEQUENCE: LoginQuestion[] = [
  { kind: 'handle', text: 'Account Number' },
  { kind: 'password', text: '-->' },
  { kind: 'new-user', text: 'New users type "NEW"' },
  { kind: 'first-name', text: 'Enter your real full name [20 chars max]' },
];

const PDP8_LOGIN_SEQUENCE: LoginQuestion[] = [
  { kind: 'handle', text: 'Function:' },
  { kind: 'password', text: 'Password:' }, // reconstruction: the archive omits the wording
  { kind: 'new-user', text: 'NEW USER?' }, // reconstruction
  { kind: 'first-name', text: 'Name:' }, // reconstruction; never a GBBS prompt
];

/** 8BBS uses the distinct custom anchor; every other current 8-bit entry uses GBBS. */
function is8BBSCustomAnchor(board: { name: string; software: string }): boolean {
  return board.name === '8BBS' || /OS\/8|PDP-8/i.test(board.software);
}

function sequenceFor(board: { name: string; software: string }): LoginQuestion[] {
  return is8BBSCustomAnchor(board) ? PDP8_LOGIN_SEQUENCE : LOGIN_SEQUENCE;
}

/** Game-design values, not canonical defaults (dossier 3.2): GBBS used `TM` minutes. */
export const TIME_LIMIT_MINUTES = 15;
export const DOWNLOAD_ALLOWANCE_KB = 512;
export const RATIO_RULE: RatioRule = {
  requiredRatio: 1,
  minUploads: 0,
  newUserCreditBytes: 0,
};

export const eightbitBehavior: BbsBehavior = {
  family: 'eightbit',

  banner: (ctx) =>
    is8BBSCustomAnchor(ctx.board)
      ? [
          `WELCOME TO ${ctx.board.name.toUpperCase()}`,
          `CUSTOM 8-BIT BBS (RECONSTRUCTION)  ${ctx.board.baudRate} BAUD`,
          'ASCII TERMINAL',
        ]
      : [
          `WELCOME TO ${ctx.board.name.toUpperCase()}`,
          `8-BIT BBS  ${ctx.board.baudRate} BAUD`,
          'ASCII / PETSCII',
          'NEW USERS TYPE "NEW"',
        ],

  loginSequence: (ctx) => sequenceFor(ctx.board).map((step) => ({ ...step })),

  loginPrompt: (ctx) => {
    const current = sequenceFor(ctx.board).find((step) => step.kind === ctx.session.step);
    if (current) return { ...current };
    if (ctx.session.step === 'denied' || ctx.session.step === 'logged-off') {
      return { kind: 'denied', text: 'TOO MANY TRIES - CARRIER LOST' };
    }
    return { kind: 'granted', text: `WELCOME, ${ctx.session.handle || 'CALLER'}` };
  },

  menu: (ctx) =>
    is8BBSCustomAnchor(ctx.board)
      ? [
          'Function:',
          'Message: What message to retrieve 1/4496?',
          'Function:',
        ]
      : [
          'Function:',
          'F FILES   M MESSAGES   N NEW USER   G GOODBYE',
          'Function:',
        ],

  prompt: () => 'Function:',

  timeLimitMinutes: () => TIME_LIMIT_MINUTES,
  downloadAllowance: () => DOWNLOAD_ALLOWANCE_KB,
  ratioRule: () => ({ ...RATIO_RULE }),

  fileSections: (ctx) => ctx.board.fileSections,
  messageBoards: (ctx) => ctx.board.messageBoards,

  // ASCII/PETSCII first, uppercase; no PC ANSI colour bars.
  palette: { fg: '#bbbbbb', bg: '#000000', accent: '#55aaff' },
};
