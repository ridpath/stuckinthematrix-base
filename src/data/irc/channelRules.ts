/**
 * Visible house rules for #underground (Phase 2, Layer 1).
 *
 * Kept separate from the pinned topic and MOTD so existing channel pins are
 * untouched. Data-only: dynamic facts (current ops, modes, topic status) are
 * derived by the caller from live channel state, never hard-coded here.
 * Nothing in this module writes game state.
 */

export interface IrcChannelRule {
  number: number;
  text: string;
}

export const IRC_CHANNEL_RULES_HEADING =
  '#underground house rules — read before you post';

export const IRC_CHANNEL_RULES: IrcChannelRule[] = [
  {
    number: 1,
    text: 'The channel is not a hint system. Ask the question; do not paste the answer.',
  },
  {
    number: 2,
    text: 'No warez in main. Files belong on a board or in a DM; a filename is not a download.',
  },
  {
    number: 3,
    text: 'Links here are names, not destinations. If it ends in .invalid, it is a joke; do not go looking for the host.',
  },
  {
    number: 4,
    text: 'Lurk before you post. Old handles get no extra credit; new handles get no less respect.',
  },
  {
    number: 5,
    text: 'Report trouble with /report <nick> <reason>. Ops decide; the channel does not vote.',
  },
  {
    number: 6,
    text: 'The log remembers. Say it as if it stays.',
  },
];

/** Ready-to-print rules block (heading + six numbered rules). */
export const IRC_CHANNEL_RULES_TEXT = [
  IRC_CHANNEL_RULES_HEADING,
  ...IRC_CHANNEL_RULES.map((rule) => `${rule.number}. ${rule.text}`),
].join('\n');
