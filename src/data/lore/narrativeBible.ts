import type { GameState } from '../../../types';
import type { Act } from '../../types/lore';
import { DISCOVERY_BEATS } from './discoveryBeats';

/**
 * The three-act narrative bible.
 *
 * A beat is a pure predicate plus data: `advanceNarrative` evaluates the beats
 * in array order, fires at most one uncompleted beat whose `when` is true, and
 * applies its effects. Task 5.3 appends discovery beats to the same list; the
 * act-level beats below must stay at the front so the acts remain monotonic.
 *
 * Voices follow SPEC §2.5: NisargDaemon is sparse and second-person, the Agents are
 * procedural and euphemistic, and the Archivist cites the archive rather than
 * the answer.
 */
export interface NarrativeLine {
  speaker: 'NisargDaemon' | 'Agent Smith' | 'Agent Brown' | 'Agent Jones' | 'The Archivist' | 'Sysop' | 'IRC';
  channel: 'mission' | 'irc' | 'lab' | 'archive' | 'ascension';
  text: string;
}

export type LoreEffect =
  | { kind: 'set-act'; act: Act }
  | { kind: 'set-flag'; flag: string; value: boolean }
  | { kind: 'increment'; counter: string; by: number }
  | { kind: 'unlock-doc'; docId: string }
  | { kind: 'grant-intel'; intelId: string }
  | { kind: 'attention'; delta: number }
  | { kind: 'irc-beat'; beatId: string };

export interface NarrativeBeat {
  id: string;
  act: Act;
  title: string;
  when: (state: GameState) => boolean;
  effects: LoreEffect[];
  lines: NarrativeLine[];
  /** Optional state-dependent lines (used when a beat has two outcomes). */
  linesFor?: (state: GameState) => NarrativeLine[];
}

/**
 * Act-level beats. `act1-wake` belongs to the intro and is already in
 * `completedBeatIds` for a fresh save; it is kept here so the bible is complete
 * and so clearing a save's completed list cannot skip the opening voice.
 */
export const NARRATIVE_BEATS: NarrativeBeat[] = [
  {
    id: 'act1-wake',
    act: 1,
    title: 'Wake',
    when: () => true,
    effects: [{ kind: 'set-act', act: 1 }],
    lines: [
      {
        speaker: 'NisargDaemon',
        channel: 'mission',
        text: 'Wake up. The code is in the mind that sees it.',
      },
    ],
  },
  {
    id: 'act2-interdiction',
    act: 2,
    title: 'The Interdiction',
    // The reducer latches the flag; the beat is what moves the story into
    // act 2. A legacy save that already records act 2 (written before the
    // flag existed) is also eligible — but act 3 alone never is: a clean
    // player who reached the Source without ever being interdicted must not
    // hear "Your compliance has been recorded" afterwards (production-gaps
    // item 14).
    // Act II is the interdiction's story beat. It never fires once Act III
    // has begun (a late interdiction after the Source does not rewind the
    // story), and it is only eligible when an interdiction actually completed.
    when: (state) =>
      (state.lore?.act ?? 1) < 3 &&
      state.lore?.flags?.act3Source !== true &&
      !state.lore?.completedBeatIds?.includes('act3-source') &&
      (state.lore?.flags?.interdictionComplete === true || (state.lore?.act ?? 1) === 2),
    effects: [
      { kind: 'set-act', act: 2 },
      { kind: 'set-flag', flag: 'interdictionPivot', value: true },
      { kind: 'increment', counter: 'actBeats', by: 1 },
      { kind: 'attention', delta: 5 },
      { kind: 'irc-beat', beatId: 'irc-interdiction' },
    ],
    lines: [
      {
        speaker: 'Agent Smith',
        channel: 'mission',
        text: 'Anomaly contained. Your compliance has been recorded. Do not mistake the record for mercy.',
      },
      {
        speaker: 'NisargDaemon',
        channel: 'mission',
        text: 'They showed you the shape of their cage. The phone is ringing, and it is not their line.',
      },
      {
        speaker: 'Agent Brown',
        channel: 'mission',
        text: 'The exchange is still open. Trace the carrier before it leaves the simulation.',
      },
    ],
    linesFor: (state) =>
      state.lore?.flags?.interdictionOutcome === 'escaped'
        ? [
            {
              speaker: 'Agent Smith',
              channel: 'mission',
              text: 'Anomaly escaped through the exchange. The line went dead before containment closed.',
            },
            {
              speaker: 'NisargDaemon',
              channel: 'mission',
              text: 'They showed you the shape of their cage. The phone is ringing, and it is not their line.',
            },
            {
              speaker: 'Agent Brown',
              channel: 'mission',
              text: 'The exchange is still open. Trace the carrier before it leaves the simulation.',
            },
          ]
        : [
            {
              speaker: 'Agent Smith',
              channel: 'mission',
              text: 'Anomaly contained. Your compliance has been recorded. Do not mistake the record for mercy.',
            },
            {
              speaker: 'NisargDaemon',
              channel: 'mission',
              text: 'They showed you the shape of their cage. The phone is ringing, and it is not their line.',
            },
            {
              speaker: 'Agent Brown',
              channel: 'mission',
              text: 'The exchange is still open. Trace the carrier before it leaves the simulation.',
            },
          ],
  },
  {
    id: 'act3-source',
    act: 3,
    title: 'The Source',
    when: (state) => state.level >= 31 || state.lore?.flags?.networkComplete === true,
    effects: [
      { kind: 'set-act', act: 3 },
      { kind: 'set-flag', flag: 'act3Source', value: true },
      { kind: 'increment', counter: 'actBeats', by: 1 },
      { kind: 'grant-intel', intelId: 'consortium-owners' },
      { kind: 'unlock-doc', docId: 'phrack-11' },
      { kind: 'attention', delta: 10 },
      { kind: 'irc-beat', beatId: 'irc-source' },
    ],
    lines: [
      {
        speaker: 'The Archivist',
        channel: 'archive',
        text: 'The Source keeps its index in the margins; mind the ones you have not read.',
      },
      {
        speaker: 'Agent Smith',
        channel: 'mission',
        text: 'The Source is not a room, anomaly. It is an agreement. We are its terms.',
      },
      {
        speaker: 'NisargDaemon',
        channel: 'mission',
        text: 'Two systems have watched you since you first touched the old network. One corrects; one remembers. You are the line between them.',
      },
      {
        speaker: 'IRC',
        channel: 'irc',
        text: 'overfien: The old network remembers. Walk carefully.',
      },
    ],
    linesFor: (state) => {
      const flags = state.lore?.flags ?? {};
      const readAny = (state.lore?.readDocIds?.length ?? 0) > 0;
      const clean =
        !flags.firstBbsCall && !readAny && !flags.interdictionComplete;
      if (clean) {
        return [
          {
            speaker: 'The Archivist',
            channel: 'archive',
            text: 'You never called the old boards and never opened their files. The Source keeps its index in the margins all the same; the citations were written before you arrived.',
          },
          {
            speaker: 'Agent Smith',
            channel: 'mission',
            text: 'The Source is not a room, anomaly. It is an agreement. We are its terms.',
          },
          {
            speaker: 'NisargDaemon',
            channel: 'mission',
            text: 'No system watched you; there was no first call. Two orders met in you instead. One corrects; one remembers. You are the line between them.',
          },
          {
            speaker: 'IRC',
            channel: 'irc',
            text: 'overfien: The old network remembers. Walk carefully.',
          },
        ];
      }
      return [
        {
          speaker: 'The Archivist',
          channel: 'archive',
          text: readAny
            ? 'The articles you read for pleasure are citations now. The Source keeps its index in the margins; mind the ones you have not read.'
            : 'The Source keeps its index in the margins; mind the ones you have not read.',
        },
        {
          speaker: 'Agent Smith',
          channel: 'mission',
          text: 'The Source is not a room, anomaly. It is an agreement. We are its terms.',
        },
        {
          speaker: 'NisargDaemon',
          channel: 'mission',
          text: 'Two systems have watched you since you first touched the old network. One corrects; one remembers. You are the line between them.',
        },
        {
          speaker: 'IRC',
          channel: 'irc',
          text: 'overfien: The old network remembers. Walk carefully.',
        },
      ];
    },
  },
  // Task 5.3 discovery beats. Appended after the act beats: they are act-2 in
  // theme but must never move the act, and each fires at most once.
  ...DISCOVERY_BEATS,
];
