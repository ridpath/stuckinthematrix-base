
import React from 'react';
import type { LenaExecutable } from './utils/lenaExecutableLoader';
import type { LoreState } from './src/types/lore';
import type { ActiveBuff } from './src/types/telecom';

export type DataType = 'int' | 'float' | 'bool' | 'pointer' | 'byte' | 'string' | 'vector3' | 'array';

export type SchemaVersion = 2;

export interface MemoryTarget {
  key: string;
  label: string;
  type: DataType;
  offset: number;
  isStatic?: boolean;
}

export interface SideQuest {
  id: number;
  title: string;
  filename: string;
  description: string;
  objective: (state: GameState) => boolean;
  memoryLayout: MemoryTarget[];
  initialState: Record<string, any>;
  component: React.FC<{ state: any; onUpdate?: (patch: Record<string, any>) => void }>; // The visual "Target App"
  // Archive side quests that load a real Lena151 executable instead of a flat key-value memory. Optional: a quest
  // without them keeps working exactly as before, which is why the game never needed them until now.
  usePELoader?: boolean;
  peExecutableFactory?: () => LenaExecutable;
}

export interface Level {
  id: number;
  title: string;
  description: string;
  requiredSkill: string;
  objective: (state: GameState) => boolean;
  update?: (state: GameState) => Partial<GameState>;
  hint: string;
  tutorPersona: string; 
  memoryLayout: MemoryTarget[];
  initialState?: Partial<GameState>;
  platforms?: Platform[];
  hazards?: Hazard[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  mode?: 'Observer' | 'Tinkerer' | 'Analyst';
}

export interface Enemy {
  id: string;
  x: number;
  y: number;
  active: boolean;
  type: 'agent' | 'sentinel' | 'packet' | 'debugger_target' | 'checker';
}

export interface Platform {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'static' | 'moving_h' | 'moving_v' | 'vanishing' | 'conveyor' | 'function' | 'table' | 'index' | 'branch' | 'pointer_node' | 'stack_block' | 'heap_block' | 'jump_pad' | 'trampoline';
}

export interface Hazard {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  damage: number;
  type: 'spike' | 'laser' | 'void' | 'firewall' | 'conflict' | 'integrity_field' | 'canary_trip';
}

export interface Packet {
  id: string;
  type: 'TCP' | 'UDP' | 'HTTP';
  source: string;
  destination: string;
  isMalicious: boolean;
  progress: number;
  lane: number;
  payload?: string; // Added for packet editing
}

export interface ASMInstruction {
  address: string;
  instruction: string;
  bytes: string;
  opcodes?: string;
  explanation?: string; // Educational reinforcement
}

export interface ASMFunction {
  id: string;
  code: ASMInstruction[];
}

export interface Gadget {
  address: string;
  instruction: string;
  type: 'pop' | 'mov' | 'arithmetic' | 'syscall' | 'pivot';
}

export interface CodexEntry {
  id: string;
  title: string;
  category: 'MEM' | 'ASM' | 'NET' | 'KER';
  content: string;
  requiredLevel: number;
}

export interface FuzzerState {
  isRunning: boolean;
  casesTested: number;
  crashesFound: number;
  coverage: number; // 0-100%
  mutationRate: number; // 0-1.0
  strategy: 'bitflip' | 'havoc' | 'format';
  log: string[];
}

export interface GameState {
  // --- MAIN QUEST STATE ---
  level: number;
  playerX: number;
  playerY: number;
  health: number;
  ammo: number;
  score: number;
  isAdmin: boolean;
  isNopEnabled: boolean;
  inventory: string[];
  sortValue1: number;
  sortValue2: number;
  sortValue3: number;
  enemies: Enemy[];
  platforms: Platform[];
  hazards: Hazard[];
  packets: Packet[];
  heap: any[];
  stack: string[];
  maxStackSize: number;
  isGameOver: boolean;
  baseAddress: string; 
  gameTick: number;
  activeTool: string;
  monitorTab: string;
  chatHistory: ChatMessage[];
  asmFunctions: ASMFunction[];
  doorLocked: boolean;
  mutexLocked: boolean;
  title: string;
  githubUrl: string;
  multiStageStatus: boolean[];
  eip: string;
  esp: string;
  payload: string;
  activeROPChain: string[];
  gadgetDatabase: Gadget[];
  pointerChainBase: string;
  luaScript: string;
  scriptRunning: boolean;
  
  // Advanced fields
  integrityCheckTimer?: number;
  debugDetected?: boolean;
  jumpTableCorrupted?: boolean;
  serialInput?: string;
  xorKey?: number;
  canaryValue?: number;
  libcBase?: string;
  kernelMode?: boolean;
  relroLevel?: 'NONE' | 'PARTIAL' | 'FULL';
  
  // Knowledge Reinforcement
  unlockedCodex: string[]; // IDs of unlocked entries

  // Visual Debugging
  espEnabled: boolean;
  showHitboxes: boolean;

  // --- NEW TOOL STATE ---
  fuzzer: FuzzerState;

  // --- SIDE QUEST STATE (The Archives) ---
  sideQuestIndex: number; // Current Side Quest (0-40)
  isArchiveOpen: boolean; // Is the window visible?
  archiveMemory: Record<string, any>; // Separate memory space for side quests
  // The loaded executable behind a PE-based archive quest, with a snapshot for undo. Absent while a quest uses the
  // flat memory above, so every existing code path stays as it was.
  archivePEState?: { executable: LenaExecutable; snapshot: null };

  // --- AGENT INTERDICTION (MalwareTech Scenario) ---
  agentInterdictionActive: boolean; // Has the player been traced?
  interdictionStage: number; // 0-2 (3 Defense labs)
  // The CRYPTO track keeps its own stage so switching modes can never skip
  // labs (production-gaps item 13); compliance derives from this counter.
  cryptoInterdictionStage: number; // 0-7 (8 Crypto labs)
  compliance: number; // 0.0 to 1.0 (How much are you working for the Agents?)
  agentInterdictionCompleted: boolean; // Has player beaten it once? (prevents forced reruns)

  // --- PHREAKING (Easter Egg / Bypass) ---
  phreakingActive: boolean;
  phreakingStage: number; // 0: BlueBox, 1: RedBox, 2: WarDial
  dialBuffer?: string; // Phone number buffer for phreaking
  watchdogHeat?: number; // Heat level (0-100) for phreaking surveillance
  phreakingUnlocks?: Record<string, boolean>; // Widened from the six known keys
  lena151ChallengesCompleted?: number; // Number of Lena151 challenges completed
  /** Distinct archive puzzle ids (1-40) solved, so repeats cannot farm rewards. */
  completedSideQuestIds?: number[];
  archiveTutorial39Completed?: boolean; // 'Reverse Me #39: Obfuscation' (FLATTEN.EXE) cracked
  discoveredBBS?: string[]; // BBS / modem numbers uncovered in the Lena151 Archives, shared with PhreakingLab

  // --- SCHEMA V2 / LORE / TELECOM ---
  schemaVersion: SchemaVersion;
  lore: LoreState;
  attention: number; // 0..100, network attention
  achievements: string[];
  intel: string[];
  activeBuff: ActiveBuff | null;
  lodReputation: number;
  modReputation: number;
  lodDownloadCount: number;
  modDownloadCount: number;
  /** Persisted ids of one-time faction standing awards (see standing.ts). */
  factionAwardIds: string[];
  heatReductionMultiplier: number;
  x25HeatFrozen: boolean;
  x25FrozenHeatLevel: number;

  // --- EASTER EGGS / EXTRAS ---
  basementOpen: boolean; // The '31337' secret room
  retroMode: boolean; // "1999" Konami Code Mode
  bsodActive: boolean; // Blue Screen Prank
  ghostMode: boolean; // Fourth wall break
  damageTakenTotal: number; // To track 0 damage runs
  /**
   * Last hazard-hit timestamp per `${level}:${hazardId}`.
   * Kept in state (not a ref mutated inside updaters) so React StrictMode's
   * double-invoked updaters compute the same transition and cannot consume a
   * cooldown without applying its damage.
   */
  hazardHitAt?: Record<string, number>;
  activeTheme?: 'matrix' | 'phosphor' | 'kernel_gold' | 'midnight'; // UI Theme
  unlockedThemes?: string[]; // Array of unlocked theme IDs
  mentorChannelUnlocked?: boolean; // Secret IRC channel
  sacBridgeUnlocked?: boolean; // Sacramento Bridge IRC

  // --- LEARNING VALIDATION ---
  attemptHistory: {
    scannedAddresses: string[];
    modifiedKeys: string[];
    incorrectAttempts: number;
    hintsUsed: number;
  };
  levelStartTime: number;
  levelSolveTime: number;
  perfectRun: boolean;
  /** Levels whose objective has been completed at least once (debrief / Codex). */
  completedLevelIds?: number[];
}
