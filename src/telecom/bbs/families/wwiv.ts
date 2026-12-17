import type { BbsBehavior, BbsContext, LoginQuestion, RatioRule } from '../../../types/telecom';

/**
 * WWIV family (Wayne Bell, early 1984; WWIVnet 1987).
 *
 * Documented prompts are `NN:` (name or number), `NEW` for registration,
 * `PW:`/`password:`, and `PH:` for the phone digits (W2 dossier 2.3, 4.2).
 * The main prompt is the current sub-board plus a countdown:
 * `[1] [General] :` under `T - hh:mm:ss`. There is no `(N)ext` command in
 * WWIV; the plan matrix's `(N)ext` was reconstruction.
 */
export const LOGIN_SEQUENCE: LoginQuestion[] = [
  { kind: 'handle', text: 'NN:' },
  { kind: 'password', text: 'PW:' },
  { kind: 'phone', text: 'PH:' },
];

/** Game-design values, not canonical defaults (dossier 3.2): per-SL time/ratio. */
export const TIME_LIMIT_MINUTES = 30;
export const DOWNLOAD_ALLOWANCE_KB = 512;
export const RATIO_RULE: RatioRule = {
  requiredRatio: 0.5, // one download per two uploaded KB
  minUploads: 0,
  newUserCreditBytes: 0,
};

const SUB_BOARD_PROMPT = '[1] [General] :';

function countdown(ctx: BbsContext): string {
  const totalSeconds = Math.max(0, Math.round(ctx.session.minutesRemaining * 60));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

export const wwivBehavior: BbsBehavior = {
  family: 'wwiv',

  banner: (ctx) => [
    'WWIV Bulletin Board System',
    `${ctx.board.name}  Node 1`,
    `${ctx.board.baudRate} Baud  WWIVnet 1@1`,
  ],

  loginSequence: () => LOGIN_SEQUENCE.map((step) => ({ ...step })),

  loginPrompt: (ctx) => {
    const current = LOGIN_SEQUENCE.find((step) => step.kind === ctx.session.step);
    if (current) return { ...current };
    if (ctx.session.step === 'denied' || ctx.session.step === 'logged-off') {
      return { kind: 'denied', text: 'Three attempts used - CARRIER LOST' };
    }
    return { kind: 'granted', text: 'You are caller 4874  Validation pending' };
  },

  menu: (ctx) => [
    `T - ${countdown(ctx)}`,
    SUB_BOARD_PROMPT,
    'A Auto-message  E E-mail  F Feedback  N New-scan  P Post  T Transfer  C Page sysop  O Log off',
  ],

  prompt: () => SUB_BOARD_PROMPT,

  timeLimitMinutes: () => TIME_LIMIT_MINUTES,
  downloadAllowance: () => DOWNLOAD_ALLOWANCE_KB,
  ratioRule: () => ({ ...RATIO_RULE }),

  fileSections: (ctx) => ctx.board.fileSections,
  messageBoards: (ctx) => ctx.board.messageBoards,

  // ANSI is a per-user (`okansi`) option; cyan-on-black fits the default look.
  palette: { fg: '#55ffff', bg: '#000000', accent: '#ffffff' },
};
