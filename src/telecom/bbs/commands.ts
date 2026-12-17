import type { BbsFamily } from '../../types/telecom';

/**
 * The family command table (production-gaps item 16). The session used to
 * parse only 1-5, M and the hidden /who /chat /elite while the RBBS menu
 * advertised A/B/F and the PCBoard menu advertised R/S/D — decorative text
 * over commands that did nothing. Every advertised alias now resolves to a
 * real action. Pure so it tests without a browser.
 */
export type BbsCommandAction =
  | 'files'
  | 'messages'
  | 'users'
  | 'logoff'
  | 'doors'
  | 'menu'
  | 'who'
  | 'chat'
  | 'elite'
  | 'sysop'
  | 'upload'
  | 'auto-message'
  | null;

const SHARED: Record<string, BbsCommandAction> = {
  '1': 'files',
  '2': 'messages',
  '3': 'users',
  '4': 'logoff',
  '5': 'doors',
  M: 'menu',
  '/WHO': 'who',
  '/CHAT': 'chat',
  '/ELITE': 'elite',
};

const FAMILY_COMMANDS: Record<BbsFamily, Record<string, BbsCommandAction>> = {
  // RBBS-PC menu: 'A Auto-message  B Bulletins  F Files  M Messages
  // O Operator paging  Q Quit'.
  rbbs: {
    A: 'auto-message',
    B: 'messages',
    F: 'files',
    M: 'messages',
    O: 'sysop',
    Q: 'logoff',
  },
  // PCBoard menu: 'R Read messages  S Scan messages  D Download  U Upload
  // O Page sysop  G Goodbye'.
  pcboard: {
    R: 'messages',
    S: 'messages',
    D: 'files',
    U: 'upload',
    O: 'sysop',
    G: 'logoff',
  },
  // WWIV menu: 'A Auto-message  E E-mail  F Feedback  N New-scan  P Post
  // T Transfer  C Page sysop  O Log off'.
  wwiv: {
    A: 'auto-message',
    E: 'messages',
    F: 'messages',
    N: 'messages',
    P: 'messages',
    T: 'files',
    C: 'sysop',
    O: 'logoff',
  },
  // Wildcat menu: 'M Message Menu  F File Menu  C Chat with Sysop  G Goodbye'.
  wildcat: {
    M: 'messages',
    F: 'files',
    C: 'chat',
    G: 'logoff',
  },
  // Renegade menu: 'M Message Menu  F File Menu  D Doors  C Chat  Q Quit'.
  renegade: {
    M: 'messages',
    F: 'files',
    D: 'doors',
    C: 'chat',
    Q: 'logoff',
  },
  // UNIX BBS prompt: 'go/g <conf>  b  s  e  r  p  mail  chat <userid>
  // dir  menu  quit'. Each advertised token resolves (QA M-06).
  unix: {
    GO: 'doors',
    G: 'doors',
    B: 'messages',
    S: 'messages',
    E: 'messages',
    R: 'messages',
    P: 'messages',
    MAIL: 'messages',
    CHAT: 'chat',
    DIR: 'files',
    MENU: 'menu',
    QUIT: 'logoff',
  },
  // 8-bit / GBBS menu: 'F FILES  M MESSAGES  N NEW USER  G GOODBYE'.
  eightbit: {
    F: 'files',
    M: 'messages',
    N: 'users',
    G: 'logoff',
  },
};

/** Resolves a session command input to an action, or null when unknown. */
export function resolveBbsCommand(input: string, family: BbsFamily): BbsCommandAction {
  const normalized = input.trim().toUpperCase();
  if (!normalized) return null;
  // Family commands take precedence: RBBS's menu advertises M as Messages,
  // which overrides the generic M menu shortcut on that family only.
  return FAMILY_COMMANDS[family][normalized] ?? SHARED[normalized] ?? null;
}
