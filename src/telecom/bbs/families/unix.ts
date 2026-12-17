import type { BbsBehavior, BbsContext, LoginQuestion, RatioRule } from '../../../types/telecom';

/**
 * Custom/UNIX family (the WELL, February 1985, VAX 11/750, mt Xinu Unix,
 * PicoSpan). Literal period prompts are `login:`, `password:`, `newuser` and
 * the `Ok:` conference prompt (W2 dossier 2.6, 4.2). Commands are lowercase
 * and case-sensitive. There is no subscription time limit, no upload ratio and
 * no BBS door economy; the interface is termcap/VT100, not PC ANSI art.
 */
export const LOGIN_SEQUENCE: LoginQuestion[] = [
  { kind: 'handle', text: 'login:' },
  { kind: 'password', text: 'password:' },
  { kind: 'new-user', text: 'newuser' },
];

/**
 * 0 means "no limit" for this family. These are design values, not canonical
 * defaults (dossier 3.2): the WELL was a subscription account.
 */
export const TIME_LIMIT_MINUTES = 0;
export const DOWNLOAD_ALLOWANCE_KB = 0;
export const RATIO_RULE: RatioRule = {
  requiredRatio: 0,
  minUploads: 0,
  newUserCreditBytes: 0,
};

export const unixBehavior: BbsBehavior = {
  family: 'unix',

  banner: (ctx) => [
    `${ctx.board.name}`,
    'Unix / termcap VT100',
    `${ctx.board.baudRate} Baud`,
  ],

  loginSequence: () => LOGIN_SEQUENCE.map((step) => ({ ...step })),

  loginPrompt: (ctx) => {
    const current = LOGIN_SEQUENCE.find((step) => step.kind === ctx.session.step);
    if (current) return { ...current };
    if (ctx.session.step === 'denied' || ctx.session.step === 'logged-off') {
      return { kind: 'denied', text: 'Login incorrect' };
    }
    return { kind: 'granted', text: 'Last login: today on tty1' };
  },

  menu: () => [
    'Ok (? for help) :',
    'go/g <conf>  b  s  e  r  p  mail  chat <userid>  dir  menu  quit',
    'Ok:',
  ],

  prompt: () => 'Ok:',

  timeLimitMinutes: () => TIME_LIMIT_MINUTES,
  downloadAllowance: () => DOWNLOAD_ALLOWANCE_KB,
  ratioRule: () => ({ ...RATIO_RULE }),

  fileSections: (ctx) => ctx.board.fileSections,
  messageBoards: (ctx) => ctx.board.messageBoards,

  // VT100/termcap grey-on-black; no PC ANSI colour art.
  palette: { fg: '#d0d0d0', bg: '#101010', accent: '#909090' },
};
