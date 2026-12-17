import type { BbsBehavior, BbsContext, LoginQuestion, RatioRule } from '../../../types/telecom';

/**
 * Renegade family (Cott Lang, June 1991; Telegard 2.5g / WWIV lineage).
 *
 * Documented logon order is `Enter Name or User #`, `Enter Password`,
 * `Enter Phone Number`, then the new-user questionnaire and
 * `Enter your New Handle` (W2 dossier 2.5). The phone step is kept here, so
 * the new-caller signature is handle -> password -> phone -> new-user. Menus
 * are editable `MAIN.MNU` files; the exact stock prompt is not sourced, so
 * `Main Menu m: ` is a reconstruction of the Synchronet Renegade emulation,
 * not period text. Renegade cannot exist before 1991.
 */
export const LOGIN_SEQUENCE: LoginQuestion[] = [
  { kind: 'handle', text: 'Enter Name or User #' },
  { kind: 'password', text: 'Enter Password' },
  { kind: 'phone', text: 'Enter Phone Number' },
  { kind: 'new-user', text: 'Enter your New Handle' },
];

/** Game-design values, not canonical defaults (dossier 3.2): per-SL 6-N..6-T. */
export const TIME_LIMIT_MINUTES = 45;
export const DOWNLOAD_ALLOWANCE_KB = 512;
export const RATIO_RULE: RatioRule = {
  requiredRatio: 2,
  minUploads: 0,
  newUserCreditBytes: 0,
};

export const renegadeBehavior: BbsBehavior = {
  family: 'renegade',

  banner: (ctx) => [
    'Renegade BBS  (C) 1991 Cott Lang',
    `${ctx.board.name}  NODE 1`,
    `${ctx.board.baudRate} Baud  ANSI / MCI`,
  ],

  loginSequence: () => LOGIN_SEQUENCE.map((step) => ({ ...step })),

  loginPrompt: (ctx) => {
    const current = LOGIN_SEQUENCE.find((step) => step.kind === ctx.session.step);
    if (current) return { ...current };
    if (ctx.session.step === 'denied' || ctx.session.step === 'logged-off') {
      return { kind: 'denied', text: "Sorry, can't use that name. - CARRIER LOST" };
    }
    return { kind: 'granted', text: 'Validated' };
  },

  menu: () => [
    'Main Menu m: ',
    'M Message Menu   F File Menu   D Doors   C Chat   Q Quit',
    'Time Left: [?]  (?=Help)',
  ],

  prompt: () => 'Main Menu m: ',

  timeLimitMinutes: () => TIME_LIMIT_MINUTES,
  downloadAllowance: () => DOWNLOAD_ALLOWANCE_KB,
  ratioRule: () => ({ ...RATIO_RULE }),

  fileSections: (ctx) => ctx.board.fileSections,
  messageBoards: (ctx) => ctx.board.messageBoards,

  // ANSI/MCI (% colour codes, PRELOGON screens): green-on-black elite look.
  palette: { fg: '#55ff55', bg: '#000000', accent: '#ff55ff' },
};
