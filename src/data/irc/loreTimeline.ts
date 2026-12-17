import type { GameState } from '../../../types';
import { applyLoreEvent } from '../../services/loreReducer';

/**
 * The deterministic #underground operator arc (SPEC §2.6).
 *
 * The old client rolled `+o`/`-o`/`+v`/`-v` at random. The arc is now data:
 * six beats, each gated by a lore transition and each fired at most once.
 * `seenBeatIds` is the progress marker, because `lore.irc.beatId` is shared
 * with the act beats (`irc-interdiction`, `irc-source`) that Task 5.1 writes.
 *
 * Nothing here may roll dice: the same save must always produce the same next
 * beat. The channel's random chatter stays random; the operators do not.
 */

export interface IrcTimelineEvent {
  kind: 'mode' | 'message' | 'join' | 'part' | 'topic';
  /** The affected/ speaking nick. Omitted for an anonymous channel notice. */
  who?: string;
  /** The operator performing a mode change or topic change. */
  by?: string;
  /** Message text, part/quit reason, or the new topic. */
  text?: string;
  mode?: 'op' | 'voice';
  giving?: boolean;
  reason?: string;
}

export interface IrcTimelineBeat {
  id: string;
  when: (state: GameState) => boolean;
  events: IrcTimelineEvent[];
}

const docsRead = (state: GameState): number => state.lore.counters.docsRead ?? 0;

export const IRC_TIMELINE_BEATS: IrcTimelineBeat[] = [
  {
    id: 'irc-argue',
    when: (state) => state.lore.flags.firstBbsCall === true,
    events: [
      {
        kind: 'message',
        who: 'jduck',
        text: 'You actually called a board? Not just another pastebin?',
      },
      {
        kind: 'message',
        who: 'elfmaster',
        text: 'The boards are where the knowledge lives. The zines are the part somebody bothered to type up.',
      },
      {
        kind: 'message',
        who: 'Vulgar',
        text: 'Zines matter. The people who wrote them did the work before it was fashionable.',
      },
      {
        kind: 'message',
        who: 'jduck',
        text: 'Half of them are typos and the other half are citations nobody checked.',
      },
      {
        kind: 'message',
        who: 'elfmaster',
        text: 'Stolen is a strong word for a citation you did not read.',
      },
      {
        kind: 'message',
        who: 'Overfien',
        text: 'Play nice — we have a new handle watching. Let them read before you two decide what counts.',
      },
    ],
  },
  {
    id: 'irc-jduck-leaves',
    when: (state) => docsRead(state) >= 1,
    events: [
      {
        kind: 'message',
        who: 'Vulgar',
        text: 'jduck, take it to the boards. The channel is not your argument.',
      },
      {
        kind: 'message',
        who: 'jduck',
        text: 'Fine. The boards will still be here when this place is a ghost town.',
      },
      { kind: 'mode', who: 'jduck', mode: 'op', giving: false, by: 'Vulgar' },
      { kind: 'part', who: 'jduck', text: 'take it to the boards then' },
    ],
  },
  {
    id: 'irc-jduck-returns-voiced',
    when: (state) => docsRead(state) >= 2,
    events: [
      { kind: 'join', who: 'jduck' },
      // SPEC §2.6: the rejoin is followed immediately by the voice grant. No
      // deop loop and no message in between.
      { kind: 'mode', who: 'jduck', mode: 'voice', giving: true, by: 'Overfien' },
      {
        kind: 'message',
        who: 'Overfien',
        text: "He's been vouched for. Anyone who has a problem can take it up with me.",
      },
      {
        kind: 'message',
        who: 'jduck',
        text: 'I read the boards. Both of them. You were right about the citation, elf.',
      },
      {
        kind: 'message',
        who: 'elfmaster',
        text: 'Told you. The archive does not care who wrote it down.',
      },
      {
        kind: 'message',
        who: 'Vulgar',
        text: 'Noted. Next time you derail, you can stay gone.',
      },
    ],
  },
  {
    id: 'irc-jduck-op',
    when: (state) => state.lore.flags.firstNua === true,
    events: [
      {
        kind: 'message',
        who: 'Overfien',
        text: 'elfmaster has been carrying the binary questions since the channel opened. About time the prefix matched.',
      },
      { kind: 'mode', who: 'elfmaster', mode: 'op', giving: true, by: 'Overfien' },
      {
        kind: 'message',
        who: 'Vulgar',
        text: 'jduck. You are insufferable. You are also right more often than the rest of us. Do not make me regret this.',
      },
      { kind: 'mode', who: 'jduck', mode: 'op', giving: true, by: 'Vulgar' },
      {
        kind: 'message',
        who: 'Overfien',
        text: 'Four ops. The channel is officially too big to govern.',
      },
    ],
  },
  {
    id: 'irc-gov-quiet',
    when: (state) => state.lore.flags.firstGovProbe === true,
    events: [
      {
        kind: 'message',
        who: 'Overfien',
        text: 'Channel check. Who else felt the line go cold?',
      },
      {
        kind: 'message',
        who: 'Vulgar',
        text: 'That was not a probe. That was somebody reading the backbone.',
      },
      {
        kind: 'message',
        who: 'jduck',
        text: 'The new handle? player, you dialed the wrong switch.',
      },
      {
        kind: 'message',
        who: 'elfmaster',
        text: 'Or the right one. Depends what we do next.',
      },
      {
        kind: 'message',
        who: 'Vulgar',
        text: "they're on the backbone now. Make your choice before they finish the handshake.",
      },
      {
        kind: 'message',
        text: 'The channel goes quiet. Nobody answers for a long moment, and the topic holds its breath.',
      },
    ],
  },
  {
    id: 'irc-player-op',
    when: (state) => state.lore.flags.mainGameComplete === true,
    events: [
      // Permission-valid order: the frozen messages keep their relative order,
      // while Overfien grants +o and changes the topic before self-de-opping.
      {
        kind: 'message',
        who: 'Vulgar',
        text: 'That is the last time I deop myself on a Tuesday.',
      },
      {
        kind: 'message',
        who: 'Overfien',
        text: "The keys were never ours. They were the network's. Now they're yours.",
      },
      { kind: 'mode', who: 'player', mode: 'op', giving: true, by: 'Overfien' },
      { kind: 'topic', by: 'Overfien', text: 'The old network remembers.' },
      { kind: 'mode', who: 'Overfien', mode: 'op', giving: false, by: 'Overfien' },
      { kind: 'mode', who: 'Vulgar', mode: 'op', giving: false, by: 'Vulgar' },
      {
        kind: 'message',
        who: 'Vulgar',
        text: 'About time. Try not to ban anyone on your first day.',
      },
      {
        kind: 'message',
        who: 'jduck',
        text: '@player First rule: the channel is not the hint system. Second rule: ask anyway.',
      },
      {
        kind: 'message',
        who: 'elfmaster',
        text: 'We kept the lights on. You keep the archive honest.',
      },
    ],
  },
];

/**
 * The first unseen beat whose trigger is live, or null when the arc is done.
 * Earlier beats whose triggers are still false do not block later beats: the
 * government beat and the endgame beat can each stand on their own.
 */
export function nextIrcBeat(state: GameState): IrcTimelineBeat | null {
  const seen = state.lore.irc.seenBeatIds;
  return (
    IRC_TIMELINE_BEATS.find(
      (beat) => !seen.includes(beat.id) && beat.when(state),
    ) ?? null
  );
}

const PLAYER_MENTION = /@player\b/g;
const PLAYER_WORD = /\bplayer\b/g;

/**
 * Resolves the `player` sentinel in a timeline event for display
 * (production-gaps item 6). The chosen handle is used for the nick, mode
 * targets and text mentions; the source data keeps the sentinel so the
 * reducer's `who === 'player'` checks and the modes map stay stable. The
 * returned event is a shallow copy — the input is never mutated.
 */
export function resolveIrcTimelineEvent(
  event: IrcTimelineEvent,
  handle: string | null,
): IrcTimelineEvent {
  const nick = handle || 'player';
  return {
    ...event,
    ...(event.who === 'player' ? { who: nick } : {}),
    ...(event.text
      ? {
          text: event.text
            .replace(PLAYER_MENTION, `@${nick}`)
            .replace(PLAYER_WORD, nick),
        }
      : {}),
  };
}

/**
 * Records a beat as seen and funnels the player's own mode changes through
 * `applyLoreEvent` (`irc:ops-change`), so `playerIsOp`/`playerIsVoiced` keep
 * one source of truth in the reducer. Any other nick's mode change is
 * presentation only. The function is idempotent and never mutates its input.
 */
export function applyIrcBeat(state: GameState, beat: IrcTimelineBeat): GameState {
  if (state.lore.irc.seenBeatIds.includes(beat.id)) return state;

  let next: GameState = {
    ...state,
    lore: {
      ...state.lore,
      irc: {
        ...state.lore.irc,
        beatId: beat.id,
        seenBeatIds: [...state.lore.irc.seenBeatIds, beat.id],
      },
    },
  };

  for (const event of beat.events) {
    if (event.kind !== 'mode' || event.who !== 'player' || !event.mode) continue;
    next = applyLoreEvent(next, {
      type: 'irc:ops-change',
      who: 'player',
      mode: event.mode,
      giving: event.giving === true,
      by: event.by ?? 'Overfien',
    });
  }

  return next;
}
