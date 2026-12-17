import type { GameState } from '../../types';
import type { LoreState } from '../types/lore';
import { reconcileArchiveRewards } from '../data/archive/questRewards';
import { signalsFor } from '../data/lore/postGameSignals';
import { clampReputation } from '../telecom/bbs/reputation';

export const CURRENT_SCHEMA_VERSION = 2 as const;

export const DEFAULT_LORE_STATE: LoreState = {
  schemaVersion: 2,
  handle: null,
  act: 1,
  beatId: 'act1-wake',
  completedBeatIds: ['act1-wake'],
  flags: {},
  counters: {},
  readDocIds: [],
  unlockedDocIds: [],
  awardedDocIds: [],
  discoveredHostIds: [],
  lastCall: null,
  irc: {
    beatId: null,
    seenBeatIds: [],
    playerIsOp: false,
    playerIsVoiced: false,
    // Explicit by default. Older saves have no key; the deep merge in
    // cloneLoreState fills this in without disturbing their progress.
    filtered: false,
  },
  postGame: {
    unlocked: false,
    cleanAscension: false,
    hubEntered: false,
    hubCompleted: false,
    signals: [],
  },
};

export const DEFAULT_TELECOM_FIELDS: Pick<
  GameState,
  | 'attention'
  | 'activeBuff'
  | 'lodReputation'
  | 'modReputation'
  | 'lodDownloadCount'
  | 'modDownloadCount'
  | 'factionAwardIds'
  | 'heatReductionMultiplier'
  | 'x25HeatFrozen'
  | 'x25FrozenHeatLevel'
> = {
  attention: 0,
  activeBuff: null,
  lodReputation: 0,
  modReputation: 0,
  lodDownloadCount: 0,
  modDownloadCount: 0,
  factionAwardIds: [],
  heatReductionMultiplier: 1,
  x25HeatFrozen: false,
  x25FrozenHeatLevel: 0,
};

/**
 * The static, data-independent half of the initial game state. Data-dependent
 * fields (level geometry, archive memory, base address, phreaking unlocks and
 * the level start time) are supplied by the caller through hydrateGameState.
 */
export const BASE_GAME_STATE: Partial<GameState> = {
  level: 1,
  playerX: 50,
  playerY: 200,
  health: 100,
  ammo: 50,
  score: 0,
  isAdmin: false,
  isNopEnabled: false,
  inventory: ['Empty'],
  sortValue1: 0,
  sortValue2: 0,
  sortValue3: 0,
  enemies: [],
  platforms: [],
  hazards: [],
  packets: [],
  heap: [],
  stack: ['0x400', '0x200'],
  maxStackSize: 10,
  isGameOver: false,
  baseAddress: '400000',
  chatHistory: [{ role: 'model', text: 'The terminal is awake. Something here is waiting for a careful look.', mode: 'Observer' }],
  gameTick: 0,
  activeTool: 'scanner',
  monitorTab: 'overview',
  asmFunctions: [],
  doorLocked: true,
  mutexLocked: true,
  title: 'Stuck in the Matrix',
  githubUrl: 'https://github.com/ridpath/stuckinthematrix-base',
  multiStageStatus: [false, false, false],
  eip: '0x00401000',
  esp: '0xBFFFDC00',
  payload: '',
  activeROPChain: [],
  gadgetDatabase: [],
  pointerChainBase: '00401000',
  luaScript: '-- System Auto-Scan\nfunction main()\n  print("Initializing search...")\nend',
  scriptRunning: false,
  integrityCheckTimer: 0,
  debugDetected: false,
  espEnabled: false,
  showHitboxes: false,
  unlockedCodex: [],
  sideQuestIndex: 0,
  isArchiveOpen: false,
  archiveMemory: {},
  agentInterdictionActive: false,
  interdictionStage: 0,
  cryptoInterdictionStage: 0,
  compliance: 0,
  agentInterdictionCompleted: false,
  phreakingActive: false,
  phreakingStage: 0,
  dialBuffer: '',
  watchdogHeat: 0,
  phreakingUnlocks: {},
  lena151ChallengesCompleted: 0,
  completedSideQuestIds: [],
  basementOpen: false,
  retroMode: false,
  bsodActive: false,
  ghostMode: false,
  damageTakenTotal: 0,
  activeTheme: 'matrix',
  unlockedThemes: ['matrix', 'midnight'],
  mentorChannelUnlocked: false,
  sacBridgeUnlocked: false,
  fuzzer: {
    isRunning: false,
    casesTested: 0,
    crashesFound: 0,
    coverage: 0,
    mutationRate: 0.1,
    strategy: 'bitflip',
    log: ['[FUZZ] Chaos Engine Initialized...'],
  },
  attemptHistory: {
    scannedAddresses: [],
    modifiedKeys: [],
    incorrectAttempts: 0,
    hintsUsed: 0,
  },
  levelStartTime: 0,
  levelSolveTime: 0,
  perfectRun: true,
  completedLevelIds: [],
};

/**
 * Builds the hydrated lore for a save. Every mutable structure is cloned: a
 * hydrated state must never share a flags map, doc-id array, last call, IRC
 * timeline or post-game signal with DEFAULT_LORE_STATE (or with the caller's
 * partial). Otherwise an in-place mutation would poison the module defaults
 * for every later save in the same process.
 */
function cloneLoreState(partialLore?: LoreState): LoreState {
  const irc = { ...DEFAULT_LORE_STATE.irc, ...(partialLore?.irc ?? {}) };
  const postGame = { ...DEFAULT_LORE_STATE.postGame, ...(partialLore?.postGame ?? {}) };
  return {
    ...DEFAULT_LORE_STATE,
    ...(partialLore ?? {}),
    schemaVersion: 2,
    completedBeatIds: [...(partialLore?.completedBeatIds ?? DEFAULT_LORE_STATE.completedBeatIds)],
    flags: { ...(partialLore?.flags ?? DEFAULT_LORE_STATE.flags) },
    counters: { ...(partialLore?.counters ?? DEFAULT_LORE_STATE.counters) },
    readDocIds: [...(partialLore?.readDocIds ?? DEFAULT_LORE_STATE.readDocIds)],
    unlockedDocIds: [...(partialLore?.unlockedDocIds ?? DEFAULT_LORE_STATE.unlockedDocIds)],
    awardedDocIds: [...(partialLore?.awardedDocIds ?? DEFAULT_LORE_STATE.awardedDocIds)],
    discoveredHostIds: [...(partialLore?.discoveredHostIds ?? DEFAULT_LORE_STATE.discoveredHostIds)],
    lastCall: partialLore?.lastCall ? { ...partialLore.lastCall } : null,
    irc: {
      ...irc,
      seenBeatIds: [...(partialLore?.irc?.seenBeatIds ?? DEFAULT_LORE_STATE.irc.seenBeatIds)],
    },
    postGame: {
      ...postGame,
      signals: (partialLore?.postGame?.signals ?? DEFAULT_LORE_STATE.postGame.signals).map(
        (signal) => ({ ...signal }),
      ),
    },
  };
}

/**
 * Completes a saved or partial game state with the schema-v2 defaults.
 * Explicit top-level values win over defaults; `lore` is deep-merged so a
 * partial lore object keeps every default. Unknown keys are preserved.
 */
/**
 * The Sacramento Bridge board moved from its legacy number (which now belongs
 * to the 916 conference bridge line) to a reserved 555 number. Old saves that
 * recorded the BBS discovery under the legacy key are migrated once here so
 * the document unlock and board discovery survive the renumbering.
 */
const LEGACY_SACRAMENTO_BBS = '9166899123';
const SACRAMENTO_BBS = '9165550142';
function remapLegacyBbsIds(ids: string[] | undefined): string[] {
  if (!Array.isArray(ids)) return [];
  return [...new Set(ids.map((id) => (id === LEGACY_SACRAMENTO_BBS ? SACRAMENTO_BBS : id)))];
}

function normalizeCount(value: unknown, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(0, Math.trunc(value));
}

export function hydrateGameState(partial: Partial<GameState>): GameState {
  const merged = { ...BASE_GAME_STATE, ...partial };

  const lore = cloneLoreState(partial.lore);
  lore.discoveredHostIds = remapLegacyBbsIds(lore.discoveredHostIds);

  const hydrated = {
    ...merged,
    ...(Array.isArray(merged.discoveredBBS)
      ? { discoveredBBS: remapLegacyBbsIds(merged.discoveredBBS) }
      : {}),
    schemaVersion: CURRENT_SCHEMA_VERSION,
    attention: merged.attention ?? DEFAULT_TELECOM_FIELDS.attention,
    achievements: merged.achievements ?? [],
    intel: merged.intel ?? [],
    activeBuff: merged.activeBuff ?? DEFAULT_TELECOM_FIELDS.activeBuff,
    lodReputation: clampReputation(merged.lodReputation, DEFAULT_TELECOM_FIELDS.lodReputation),
    modReputation: clampReputation(merged.modReputation, DEFAULT_TELECOM_FIELDS.modReputation),
    lodDownloadCount: normalizeCount(merged.lodDownloadCount, DEFAULT_TELECOM_FIELDS.lodDownloadCount),
    modDownloadCount: normalizeCount(merged.modDownloadCount, DEFAULT_TELECOM_FIELDS.modDownloadCount),
    factionAwardIds: Array.isArray(merged.factionAwardIds)
      ? [...new Set(merged.factionAwardIds.filter((id): id is string => typeof id === 'string'))]
      : [],
    heatReductionMultiplier: merged.heatReductionMultiplier ?? DEFAULT_TELECOM_FIELDS.heatReductionMultiplier,
    x25HeatFrozen: merged.x25HeatFrozen ?? DEFAULT_TELECOM_FIELDS.x25HeatFrozen,
    x25FrozenHeatLevel: merged.x25FrozenHeatLevel ?? DEFAULT_TELECOM_FIELDS.x25FrozenHeatLevel,
    phreakingUnlocks: merged.phreakingUnlocks ?? {},
    // Legacy saves may carry a shared interdiction stage of 3-7 (the old
    // build's single counter). DEFENSE has 3 labs (0-2); a larger value is
    // clamped so a migrated save cannot display "6 / 3" (production-gaps
    // item 13 follow-up). The CRYPTO track restarts at 0 — the old counter
    // cannot be attributed to a track reliably.
    interdictionStage: Math.min(merged.interdictionStage ?? 0, 2),
    cryptoInterdictionStage: merged.cryptoInterdictionStage ?? 0,
    // Debrief history survives reloads. Saves written before Wave 2 have no
    // completedLevelIds; assume every node below the current one was finished
    // so returning players can open the Codex for the levels they passed.
    completedSideQuestIds: Array.isArray(partial.completedSideQuestIds)
      ? [...new Set(
          partial.completedSideQuestIds.filter(
            (id): id is number => Number.isInteger(id) && id >= 1 && id <= 40,
          ),
        )]
      : [],
    completedLevelIds: Array.isArray(partial.completedLevelIds)
      ? [...new Set(partial.completedLevelIds.filter((id) => Number.isInteger(id) && id >= 1 && id <= 45))]
      : (typeof partial.level === 'number' && partial.level > 1
          ? Array.from({ length: Math.min(44, partial.level - 1) }, (_, i) => i + 1)
          : []),
    lore,
  } as GameState;

  // Post-game signals are a derived view of the lore flags; recompute them on
  // load so old saves with overbroad stored ANSWERED flags cannot stay falsely
  // resolved after the target-specific predicates were tightened.
  if (hydrated.lore.postGame.unlocked) {
    const derived = signalsFor(hydrated);
    hydrated.lore = {
      ...hydrated.lore,
      postGame: {
        ...hydrated.lore.postGame,
        signals: derived,
        hubCompleted: derived.length > 0 && derived.every((signal) => signal.resolved),
      },
    };
  }

  return reconcileArchiveRewards(hydrated);
}
