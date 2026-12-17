import type { GameState } from '../../../types';
import type { NarrativeBeat } from './narrativeBible';

/**
 * Task 5.3 — discovery beats.
 *
 * One beat per discovery transition the lore bus already emits. Each beat is
 * gated only by state the reducer has already committed, fires at most once
 * (`completedBeatIds`), and latches a stable `beatFirst*` flag for the later
 * IRC and post-game tasks.
 *
 * These beats are named `act2-*` because they belong to the act-2 arc, but they
 * must never `set-act`: a discovery beat that raised the act would make
 * `act2-interdiction` eligible and steal the next `advanceNarrative` call from
 * the next discovery beat. They are appended after the act beats in
 * `NARRATIVE_BEATS`, so the acts stay monotonic and discovery order is free.
 *
 * `x25:pad-connected` has no dedicated reducer flag, so its beat keys on the
 * pad-shaped `lastCall` the reducer records: a pad call is the only writer that
 * leaves `hostId` unset. `x25:nua-connected` always records `hostId`, so it
 * cannot make the pad beat eligible.
 */
function padConnected(state: GameState): boolean {
  const lastCall = state.lore.lastCall;
  return (
    lastCall !== null &&
    lastCall.hostId === undefined &&
    state.lore.discoveredHostIds.includes(lastCall.number)
  );
}

export const DISCOVERY_BEATS: NarrativeBeat[] = [
  {
    id: 'act2-first-bbs',
    act: 2,
    title: 'First Call',
    when: (state) => state.lore.flags.firstBbsCall === true,
    effects: [{ kind: 'set-flag', flag: 'beatFirstBbs', value: true }],
    lines: [
      {
        speaker: 'NisargDaemon',
        channel: 'mission',
        text: 'You called a number that was waiting for you. The board will ask who you are; answer with a name that is not theirs.',
      },
      {
        speaker: 'Sysop',
        channel: 'lab',
        text: 'NEW USER. Pick a handle, two to sixteen characters. It follows you onto every board you touch.',
      },
    ],
  },
  {
    id: 'act2-first-handle',
    act: 2,
    title: 'The Handle',
    when: (state) => state.lore.handle !== null,
    effects: [{ kind: 'set-flag', flag: 'beatFirstHandle', value: true }],
    lines: [
      {
        speaker: 'The Archivist',
        channel: 'archive',
        text: 'A handle is a citation you write yourself. Choose one you can defend when the index is read back.',
      },
      {
        speaker: 'Agent Brown',
        channel: 'mission',
        text: 'The label is noted. Identity is a courtesy we extend to anomalies, not a right.',
      },
    ],
  },
  {
    id: 'act2-first-pad',
    act: 2,
    title: 'The PAD',
    when: padConnected,
    effects: [{ kind: 'set-flag', flag: 'beatFirstPad', value: true }],
    lines: [
      {
        speaker: 'NisargDaemon',
        channel: 'mission',
        text: 'A PAD is a payphone for machines. You are not dialing a number; you are asking the network who it trusts.',
      },
      {
        speaker: 'The Archivist',
        channel: 'archive',
        text: 'The exchange remembers every call, even the ones that never completed. Keep the number; the schedule is the map.',
      },
    ],
  },
  {
    id: 'act2-first-nua',
    act: 2,
    title: 'The Backbone',
    when: (state) => state.lore.flags.firstNua === true,
    effects: [{ kind: 'set-flag', flag: 'beatFirstNua', value: true }],
    lines: [
      {
        speaker: 'NisargDaemon',
        channel: 'mission',
        text: 'The backbone is older than any board you called. X.25 does not carry voices; it carries permission. Follow the NUA where the permission points.',
      },
      {
        speaker: 'The Archivist',
        channel: 'archive',
        text: 'The prefix appears in the archive margin, beside a host that never answered. Preservation is not proof; read the maps.',
      },
    ],
  },
  {
    id: 'act2-first-gov-probe',
    act: 2,
    title: 'Noticed',
    when: (state) => state.lore.flags.firstGovProbe === true,
    effects: [{ kind: 'set-flag', flag: 'beatFirstGovProbe', value: true }],
    lines: [
      {
        speaker: 'Agent Smith',
        channel: 'mission',
        text: 'A probe is a question, anomaly. Ours are phrased as compliance. You have raised your hand in a room we designed.',
      },
      {
        speaker: 'Agent Brown',
        channel: 'mission',
        text: 'Attention is not punishment. It is a record, and the record is now open.',
      },
      {
        speaker: 'NisargDaemon',
        channel: 'mission',
        text: 'They noticed. What will you do with the attention?',
      },
    ],
  },
  {
    id: 'act2-first-gov-disclosure',
    act: 2,
    title: 'Disclosure',
    when: (state) => (state.lore.counters.disclosures ?? 0) > 0,
    effects: [{ kind: 'set-flag', flag: 'beatFirstGovDisclosure', value: true }],
    lines: [
      {
        speaker: 'The Archivist',
        channel: 'archive',
        text: 'A restricted file is only restricted until it is read. Keep the copy; the original may not survive.',
      },
      {
        speaker: 'Agent Jones',
        channel: 'mission',
        text: 'Disclosure is the word we use for records that have outlived their correction.',
      },
    ],
  },
  {
    id: 'act2-first-phreak-escape',
    act: 2,
    title: 'The Analog Line',
    when: (state) =>
      state.lore.flags.firstPhreakLine === true &&
      !state.lore.postGame?.unlocked &&
      (state.lore.act ?? 1) <= 2,
    effects: [{ kind: 'set-flag', flag: 'beatFirstPhreakEscape', value: true }],
    lines: [
      {
        speaker: 'NisargDaemon',
        channel: 'mission',
        text: 'You left through the analog line. The simulation does not know which side of the handshake you are on.',
      },
      {
        speaker: 'Agent Smith',
        channel: 'mission',
        text: 'The bypass is logged. The line is not yours; the record is.',
      },
    ],
  },
];
