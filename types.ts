
export type DataType = 'int' | 'float' | 'bool' | 'pointer' | 'byte' | 'string';

export interface MemoryTarget {
  key: string;
  label: string;
  type: DataType;
  offset: number;
  isStatic?: boolean;
}

export interface Level {
  id: number;
  title: string;
  description: string;
  requiredSkill: string;
  objective: (state: GameState) => boolean;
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
  type: 'static' | 'moving_h' | 'moving_v' | 'vanishing' | 'conveyor' | 'function' | 'table' | 'index' | 'branch' | 'pointer_node' | 'stack_block' | 'heap_block';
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
}

export interface ASMInstruction {
  address: string;
  instruction: string;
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

export interface GameState {
  level: number;
  playerX: number;
  playerY: number;
  health: number;
  ammo: number;
  score: number;
  isAdmin: boolean;
  isNopEnabled: boolean;
  inventory: string[];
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
  eip: string;
  esp: string;
  payload: string;
  activeROPChain: string[];
  gadgetDatabase: Gadget[];
  multiStageStatus: boolean[];
  pointerChainBase: string;
  luaScript: string;
  scriptRunning: boolean;
}
