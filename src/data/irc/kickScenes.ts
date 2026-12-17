/**
 * Causal kick scenes for the IRC simulator.
 *
 * Each scene pairs an on-screen cause (prelude), an op warning and the canonical
 * kick reason so every automatic kick has a visible, matching explanation.
 * Speakers are restricted to the two channel ops and the four kickable bots in
 * `ircScheduler.ts`; `KICK_REASONS` strings are mirrored verbatim via
 * `KickReason` so legacy tests and rants keep working.
 *
 * `warez-link` uses only an inert `.invalid` FTP URL and must never be fetched.
 * The `language` scene is explicit and is skipped by the runtime when the
 * explicit content filter is on (`filterSafeAlternative` supplies a safe scene).
 * Rant strings are copied verbatim from the existing `RANT_LINES` entries.
 */

export type KickSceneId =
  | 'warez-link'
  | 'flooding'
  | 'take-it-to-dm'
  | 'language'
  | 'repeat-offender';

/** The four kickable bot nicks from `DRUNK_NAMES` in `ircScheduler.ts`. */
export type KickBotNick = 'Script_Kiddie' | 'Warez_Dood' | 'king_virus' | 'Dual_Core';

/** Existing channel ops that can deliver warnings. */
export type KickOpNick = 'Overfien' | 'Vulgar';

/** Speakers allowed in a scene: online ops or the victim bot nicks. */
export type KickSpeaker = KickOpNick | KickBotNick;

/** Canonical kick reasons, matching `KICK_REASONS` in `ircScheduler.ts`. */
export type KickReason =
  | 'flooding'
  | 'take it to a DM'
  | 'no warez in the main channel'
  | 'language'
  | 'you know exactly why';

export interface KickPreludeLine {
  from: KickSpeaker;
  text: string;
  kind?: 'say' | 'action';
}

export interface KickWarning {
  from: KickOpNick;
  text: string;
}

export interface KickScene {
  id: KickSceneId;
  victim: KickBotNick;
  prelude: readonly KickPreludeLine[];
  warning?: KickWarning;
  reason: KickReason;
  rant?: string;
  explicit: boolean;
  filterSafe: boolean;
  /** Filter-safe scene to choose instead when `explicit` is true and the filter is on. */
  filterSafeAlternative?: KickSceneId;
}

export const KICK_SCENES: readonly KickScene[] = [
  {
    id: 'warez-link',
    victim: 'Warez_Dood',
    prelude: [
      {
        from: 'Warez_Dood',
        text: 'fresh 0day drop — ftp://ftp.pirate80.invalid/pub/0day/PIRATE80.ZIP — 10:1, no leech, trust me',
        kind: 'say',
      },
    ],
    warning: {
      from: 'Overfien',
      text: 'No warez in the main channel. Take it to a board or a DM.',
    },
    reason: 'no warez in the main channel',
    rant: 'fine, kick me. the ops in here are on a power trip and everyone damn well knows it',
    explicit: false,
    filterSafe: true,
  },
  {
    id: 'flooding',
    victim: 'Script_Kiddie',
    prelude: [
      { from: 'Script_Kiddie', text: 'test', kind: 'say' },
      { from: 'Script_Kiddie', text: 'is this thing on', kind: 'say' },
      { from: 'Script_Kiddie', text: 'hello??', kind: 'say' },
      { from: 'Script_Kiddie', text: 'lol', kind: 'say' },
    ],
    warning: {
      from: 'Overfien',
      text: 'Slow down. That is flooding.',
    },
    reason: 'flooding',
    rant: '*hic* unbelievable. i ask one bloody question and get kicked by a guy who has not solved a level since tuesday',
    explicit: false,
    filterSafe: true,
  },
  {
    id: 'take-it-to-dm',
    victim: 'Script_Kiddie',
    prelude: [
      {
        from: 'Script_Kiddie',
        text: 'Warez_Dood you still owe me that archive from last week',
        kind: 'say',
      },
      {
        from: 'Warez_Dood',
        text: 'i told you, after the meet. stop pinging me every five minutes',
        kind: 'say',
      },
      {
        from: 'Dual_Core',
        text: 'uh oh, the trading post is open again',
        kind: 'say',
      },
      {
        from: 'king_virus',
        text: 'take it to email already, some of us are reading',
        kind: 'say',
      },
    ],
    warning: {
      from: 'Vulgar',
      text: 'Take it to a DM. Nobody wants the whole channel in your deal.',
    },
    reason: 'take it to a DM',
    rant: 'screw this channel and screw the ops. *hic* i will take it somewhere people actually answer questions',
    explicit: false,
    filterSafe: true,
  },
  {
    id: 'language',
    victim: 'king_virus',
    prelude: [
      {
        from: 'king_virus',
        text: 'you ops are a bunch of power-tripping assholes, this channel is dead anyway',
        kind: 'say',
      },
    ],
    warning: {
      from: 'Overfien',
      text: 'Language. Not here.',
    },
    reason: 'language',
    rant: 'who the hell made you lot op anyway. *hic* seriously. who.',
    explicit: true,
    filterSafe: false,
    filterSafeAlternative: 'flooding',
  },
  {
    id: 'repeat-offender',
    victim: 'Script_Kiddie',
    prelude: [],
    warning: {
      from: 'Vulgar',
      text: 'We have already had this conversation.',
    },
    reason: 'you know exactly why',
    rant: 'you are gatekeeping nothing. this place has been dead for years and you know it',
    explicit: false,
    filterSafe: true,
  },
];
