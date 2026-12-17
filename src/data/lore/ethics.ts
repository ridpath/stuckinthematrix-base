/**
 * Task 5.5 — the ethics layer.
 *
 * `ETHICS_DISCLAIMER` is the first-run warning the game shows before a player
 * enters the old network. It is intentionally explicit about what the period
 * material contains and what is simulation: the techniques are grounded in
 * history but simplified and adapted for play, some in-game lines and reactions
 * are fictional, and every number shown is simulated or invented and must never
 * be dialled.
 *
 * `sanitizeDisplayText` is display-only. It strips terminal escapes and
 * invisible direction overrides from strings the player typed (handles,
 * topics) before they are rendered. It must never be applied to archived
 * documents: `utils/archiveText.ts` is the only path from archive bytes to
 * display text.
 */

export const ETHICS_DISCLAIMER =
  'This game is historical fiction about a real scene. It depicts historical hacking, phone phreaking, drug references and period offensive language. The phreaking techniques are grounded in history but simplified and adapted for play; some in-game lines, operator scripts and reactions are fictional. All numbers are simulated, even the historical ones. Never dial them. Phone numbers, boards and systems are historical reconstructions or inventions. The archived documents are period material, shown as they were written, not as instructions.';

/** ANSI CSI sequences, e.g. ESC [ 31 m. */
const ANSI_CSI = /\u001B\[[0-?]*[ -/]*[@-~]/g;
/** ANSI OSC sequences, e.g. ESC ] 0 ; title BEL. */
const ANSI_OSC = /\u001B\][^\u0007]*(?:\u0007|\u001B\\)/g;
/** C0 controls except tab and newline, plus DEL and C1 controls. */
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g;
/** Zero-width and bidi override characters. */
const INVISIBLE =
  /[​-‏‪-‮⁠-⁤⁦-⁩﻿]/g;

/**
 * Removes display controls from player-controlled text. Words and line breaks
 * are preserved; the function is not a replacement for the archive cleaner.
 */
export function sanitizeDisplayText(text: string): string {
  if (!text) return '';
  return text
    .replace(ANSI_OSC, '')
    .replace(ANSI_CSI, '')
    .replace(CONTROL, '')
    .replace(INVISIBLE, '');
}
