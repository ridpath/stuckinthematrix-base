import type { GameState } from '../../types';
import type { LastCall, LoreState } from '../types/lore';
import { DEFAULT_LORE_STATE } from '../state/defaults';
import { STANDING_DELTAS, awardStanding, standingAwardIds } from '../telecom/bbs/standing';
import { addAttention, attentionTier } from '../telecom/gov/attention';
import { ARCHIVE_MANIFEST } from '../data/archive/manifest';
import { X25_DIRECTORY } from '../data/telecom/x25Directory';
import type { LoreEvent } from './loreEventBus';

const HANDLE_PATTERN = /^[A-Za-z0-9_]{2,16}$/;

/**
 * A fresh lore state with no nested reference shared with DEFAULT_LORE_STATE
 * or with any other call. Callers may mutate the returned object safely.
 */
export function createInitialLoreState(): LoreState {
  return {
    ...DEFAULT_LORE_STATE,
    completedBeatIds: [...DEFAULT_LORE_STATE.completedBeatIds],
    flags: { ...DEFAULT_LORE_STATE.flags },
    counters: { ...DEFAULT_LORE_STATE.counters },
    readDocIds: [...DEFAULT_LORE_STATE.readDocIds],
    unlockedDocIds: [...DEFAULT_LORE_STATE.unlockedDocIds],
    awardedDocIds: [...DEFAULT_LORE_STATE.awardedDocIds],
    discoveredHostIds: [...DEFAULT_LORE_STATE.discoveredHostIds],
    irc: { ...DEFAULT_LORE_STATE.irc, seenBeatIds: [...DEFAULT_LORE_STATE.irc.seenBeatIds] },
    postGame: {
      ...DEFAULT_LORE_STATE.postGame,
      signals: DEFAULT_LORE_STATE.postGame.signals.map((signal) => ({ ...signal })),
    },
  };
}

type LoreListKey = 'readDocIds' | 'unlockedDocIds' | 'awardedDocIds' | 'discoveredHostIds';

/** Appends only when absent; returns the original state when the value is already present. */
function withLoreList(state: GameState, key: LoreListKey, value: string): GameState {
  const current = state.lore[key];
  if (current.includes(value)) return state;
  return { ...state, lore: { ...state.lore, [key]: [...current, value] } };
}

/**
 * Adds a discovered host/number to the canonical lore list and to the legacy
 * `discoveredBBS` alias consumed by the Phreaking Lab's X.25/intel log.
 */
function withDiscovery(state: GameState, hostId: string): GameState {
  const next = withLoreList(state, 'discoveredHostIds', hostId);
  const discovered = next.discoveredBBS ?? [];
  if (discovered.includes(hostId)) return next;
  return { ...next, discoveredBBS: [...discovered, hostId] };
}

function withFlag(state: GameState, flag: string): GameState {
  if (state.lore.flags[flag]) return state;
  return {
    ...state,
    lore: { ...state.lore, flags: { ...state.lore.flags, [flag]: true } },
  };
}

function withCounter(state: GameState, key: string, value: number): GameState {
  return {
    ...state,
    lore: { ...state.lore, counters: { ...state.lore.counters, [key]: value } },
  };
}

function incrementCounter(state: GameState, key: string): GameState {
  return withCounter(state, key, (state.lore.counters[key] ?? 0) + 1);
}

function withLastCall(state: GameState, lastCall: LastCall): GameState {
  return { ...state, lore: { ...state.lore, lastCall } };
}

/**
 * SPEC §4.3 completion writers. Both directories import only types, so the
 * reducer can read them without a cycle. The id sets are module constants and
 * are never mutated.
 */

const MANIFEST_DOC_IDS = new Set(ARCHIVE_MANIFEST.map((doc) => doc.id));

/** True once every manifest document id has been read. */
function archiveReadComplete(readDocIds: readonly string[]): boolean {
  if (MANIFEST_DOC_IDS.size === 0) return false;
  const read = new Set(readDocIds);
  for (const id of MANIFEST_DOC_IDS) {
    if (!read.has(id)) return false;
  }
  return true;
}

/** True once every PAD number and every host id in the directory is discovered. */
function networkDiscoveryComplete(discovered: readonly string[]): boolean {
  const known = new Set(discovered);
  for (const pad of Object.values(X25_DIRECTORY)) {
    if (!known.has(pad.number)) return false;
    if (!pad.targets.every((target) => known.has(target.id))) return false;
  }
  return true;
}

/**
 * Marks one manifest document as read from any path (Archive reader, a BBS
 * article/issue read, or an X.25 host article read). The parent issue enters
 * `readDocIds` and `unlockedDocIds`; counters, flags and `archiveComplete`
 * dedupe on the same id, so reading the same issue through several network
 * surfaces never double-counts.
 */
function markDocRead(
  state: GameState,
  docId: string,
  collection?: string,
  issue?: number,
): GameState {
  void collection;
  void issue;
  const isNew = !state.lore.readDocIds.includes(docId);
  let next = state;
  if (isNew) {
    next = {
      ...state,
      lore: { ...state.lore, readDocIds: [...state.lore.readDocIds, docId] },
    };
    next = incrementCounter(next, 'docsRead');
  }
  next = withLoreList(next, 'unlockedDocIds', docId);
  next = withFlag(next, 'firstArchiveRead');
  return archiveReadComplete(next.lore.readDocIds)
    ? withFlag(next, 'archiveComplete')
    : next;
}

/**
 * The single pure reducer for lore, attention and faction state. It never
 * mutates `state` or any array/object reachable from it, and returns the same
 * object for an unknown event or a transition that changes nothing.
 */
export function applyLoreEvent(state: GameState, event: LoreEvent): GameState {
  switch (event.type) {
    case 'archive:doc-unlocked':
      return withLoreList(state, 'unlockedDocIds', event.docId);

    case 'archive:doc-read':
      return markDocRead(state, event.docId, event.collection, event.issue);

    case 'archive:quest-complete': {
      const completedIds = state.completedSideQuestIds ?? [];
      if (completedIds.includes(event.questId)) return state;
      let next: GameState = {
        ...state,
        completedSideQuestIds: [...completedIds, event.questId],
      };
      next = incrementCounter(next, 'questsCompleted');
      if (event.docId) {
        next = withLoreList(next, 'awardedDocIds', event.docId);
        next = withLoreList(next, 'unlockedDocIds', event.docId);
      }
      return next;
    }

    case 'bbs:first-call':
      return withDiscovery(withFlag(state, 'firstBbsCall'), event.boardId);

    case 'bbs:handle-chosen': {
      if (!HANDLE_PATTERN.test(event.handle)) return state;
      if (state.lore.handle === event.handle) return state;
      return { ...state, lore: { ...state.lore, handle: event.handle } };
    }

    case 'bbs:login': {
      const next = withDiscovery(state, event.boardId);
      return withLastCall(next, {
        number: event.boardId,
        hostId: event.boardId,
        at: Date.now(),
      });
    }

    case 'bbs:file-read': {
      let next = incrementCounter(state, 'bbsFilesRead');
      if (event.docId) next = markDocRead(next, event.docId, event.collection, event.issue);
      // First read of a readable LOD journal/dossier on an LOD board is the
      // archivists' standing path. Other collections (Phrack mirrors) and
      // other boards stay neutral; repeat reads are deduped by award id.
      if (event.faction === 'LOD' && event.collection === 'LOD') {
        const docKey = event.docId ?? event.path;
        next = awardStanding(
          next,
          'LOD',
          STANDING_DELTAS.read,
          standingAwardIds.read(docKey),
        ).state;
      }
      return next;
    }

    case 'bbs:file-downloaded': {
      const faction = event.faction ?? 'neutral';
      let next = incrementCounter(state, 'bbsDownloads');
      if (faction === 'LOD' || faction === 'MOD') {
        // Stash counters track every completed transfer on that side so the
        // five-download threshold reflects real activity. Standing itself is
        // awarded once per unique (board, file) so repeat downloads cannot
        // farm a faction; `applyFactionDelta` remains the only math.
        if (faction === 'LOD') {
          next = { ...next, lodDownloadCount: (next.lodDownloadCount ?? 0) + 1 };
        } else {
          next = { ...next, modDownloadCount: (next.modDownloadCount ?? 0) + 1 };
        }
        next = awardStanding(
          next,
          faction,
          STANDING_DELTAS.download,
          standingAwardIds.download(event.boardId, event.fileName),
        ).state;
      }
      return next;
    }

    case 'bbs:file-uploaded': {
      const faction = event.faction ?? 'neutral';
      if (faction !== 'LOD' && faction !== 'MOD') return state;
      // Contribution award: once per faction board per save.
      return awardStanding(
        state,
        faction,
        STANDING_DELTAS.upload,
        standingAwardIds.upload(event.boardId),
      ).state;
    }

    case 'bbs:who-answered': {
      const faction = event.faction ?? 'neutral';
      if (faction !== 'LOD' && faction !== 'MOD') return state;
      if (event.outcome === 'lie') return state;
      const delta =
        event.outcome === 'truth' ? STANDING_DELTAS.whoTruth : STANDING_DELTAS.whoSilence;
      // Once per faction board per save, routed through the shared helper so
      // the opposite side takes the cross-penalty and values clamp.
      return awardStanding(state, faction, delta, standingAwardIds.who(event.boardId)).state;
    }

    case 'bbs:bridge-side-read': {
      const flag = event.side === 'LOD' ? 'bridgeLodRead' : 'bridgeModRead';
      return withFlag(state, flag);
    }

    case 'bbs:bridge-sign': {
      const flags = state.lore.flags;
      if (!flags.bridgeLodRead || !flags.bridgeModRead) return state;
      if (
        flags.bridgeCharterSigned &&
        (state.achievements ?? []).includes('WAR_NEUTRAL')
      ) {
        return state;
      }
      let next = withFlag(state, 'bridgeCharterSigned');
      if (!(next.achievements ?? []).includes('WAR_NEUTRAL')) {
        next = {
          ...next,
          achievements: [...(next.achievements ?? []), 'WAR_NEUTRAL'],
        };
      }
      return next;
    }

    case 'bbs:sysop-chat':
      return incrementCounter(state, 'sysopChats');

    case 'x25:pad-connected': {
      let next = withDiscovery(state, event.padNumber);
      next = withLastCall(next, { number: event.padNumber, at: Date.now() });
      return networkDiscoveryComplete(next.lore.discoveredHostIds)
        ? withFlag(next, 'networkComplete')
        : next;
    }

    case 'x25:nua-connected': {
      let next = withLoreList(state, 'discoveredHostIds', event.hostId);
      next = withLoreList(next, 'discoveredHostIds', event.nua);
      next = withFlag(next, 'firstNua');
      next = withLastCall(next, {
        number: event.padNumber,
        hostId: event.hostId,
        at: Date.now(),
      });
      return networkDiscoveryComplete(next.lore.discoveredHostIds)
        ? withFlag(next, 'networkComplete')
        : next;
    }

    case 'x25:host-file-read': {
      let next = incrementCounter(state, 'nuaFilesRead');
      if (event.docId) next = markDocRead(next, event.docId, event.collection, event.issue);
      return next;
    }

    case 'gov:probe': {
      // One source of truth for the attention scale and its burned boundary.
      // The probe also stamps the decay clock: SPEC §2.8 decays attention
      // relative to the last probe, never on a wall-clock schedule.
      const attention = addAttention(state.attention ?? 0, event.severity === 'hard' ? 8 : 2);
      let next: GameState = { ...state, attention };
      next = withCounter(next, 'lastProbeAt', Date.now());
      next = withFlag(next, 'firstGovProbe');
      if (attentionTier(attention) === 'burned') next = withFlag(next, 'networkBurned');
      return next;
    }

    case 'gov:disclosure': {
      // Disclosure is the SPEC §2.8 trade: intel in, attention up. A
      // restricted government file is a hard disclosure (+8, the same weight
      // as a hard probe); a repeated read still costs full attention, so the
      // elevated -> hunted -> burned ladder is reachable through normal play
      // without the circular "probe only fires once you are already elevated"
      // dependency (lore F-05).
      const next: GameState = state.intel.includes(event.intelId)
        ? state
        : { ...state, intel: [...state.intel, event.intelId] };
      const attention = addAttention(next.attention ?? 0, 8);
      let result: GameState = incrementCounter({ ...next, attention }, 'disclosures');
      if (attentionTier(attention) === 'burned') result = withFlag(result, 'networkBurned');
      return result;
    }

    case 'gov:deal': {
      // The 75+ choice is the way back down from burned: a secret NUA route
      // or a hiding board sheds attention as a pure transition.
      const relief = event.deal === 'secret-nua' ? 30 : 15;
      return { ...state, attention: addAttention(state.attention ?? 0, -relief) };
    }

    case 'phreak:escape': {
      const next = withFlag(state, 'firstPhreakLine');
      return incrementCounter(next, 'phreakEscapes');
    }

    case 'phreak:line-identified':
      if (!event.correct) return state;
      return incrementCounter(state, 'linesIdentified');

    case 'level:complete': {
      const next = incrementCounter(state, 'levelsCompleted');
      return event.levelId === 45 ? withFlag(next, 'mainGameComplete') : next;
    }

    case 'interdiction:stage':
      if (state.lore.counters.interdictionStage === event.stage) return state;
      return withCounter(state, 'interdictionStage', event.stage);

    case 'interdiction:complete':
      return withFlag(state, 'interdictionComplete');

    case 'interdiction:outcome': {
      // The durable record of how the interdiction ended (production-gaps
      // item 13): complied via the correction protocol, or escaped through
      // the exchange. Same-value re-emission returns the same state.
      if (state.lore.flags.interdictionOutcome === event.outcome) return state;
      return {
        ...state,
        lore: {
          ...state.lore,
          flags: { ...state.lore.flags, interdictionOutcome: event.outcome },
        },
      };
    }

    case 'irc:ops-change': {
      if (event.who !== 'player') return state;
      const key = event.mode === 'op' ? 'playerIsOp' : 'playerIsVoiced';
      if (state.lore.irc[key] === event.giving) return state;
      return {
        ...state,
        lore: { ...state.lore, irc: { ...state.lore.irc, [key]: event.giving } },
      };
    }

    default:
      return state;
  }
}
