# Technical Specification: Matrix Breach Enhancement

## 1. Technical Context

### 1.1 Current Stack
- **Framework**: React 19.2.3
- **Language**: TypeScript 5.8.2
- **Build Tool**: Vite 6.2.0
- **Runtime**: Browser (Chrome 100+, Firefox 100+)
- **Dependencies**: 
  - `@google/genai` (^1.34.0) - AI tutor integration
  - `openai` (^6.15.0) - Alternative AI provider
  - `react` (^19.2.3) + `react-dom` (^19.2.3)

### 1.2 Existing Architecture

#### Component Structure
```
components/
├── GameCanvas.tsx          # Main game rendering (311KB - core gameplay)
├── MemoryScanner.tsx       # Memory search tool
├── HexEditor.tsx           # Memory modification interface
├── SystemMonitor.tsx       # Resource monitoring (182KB)
├── ExploitWorkshop.tsx     # Exploit construction
├── Fuzzer.tsx              # Automated testing tool
├── ScriptTerminal.tsx      # Lua scripting interface
├── IRCClient.tsx           # Communication hub (48KB - bot framework exists)
├── PhreakingLab.tsx        # Phone phreaking easter egg
├── AITutor.tsx             # Educational AI assistant
├── ArchiveWindow.tsx       # Side quest container
├── AgentInterdiction.tsx   # Malware analysis scenario (22KB)
├── MissionBriefing.tsx     # Level instructions
└── ContextualSidebar.tsx   # Dynamic help system
```

#### State Management
- **Global State**: Single `GameState` object in `App.tsx` (1000+ lines)
- **Persistence**: `localStorage` (key: `matrixBreachSave`)
- **State Structure**: Defined in `types.ts` (214 lines)

#### Game Content
- **Main Levels**: 45 levels in `level1.ts` through `level45.ts`
- **Side Quests**: 40 Lena151-inspired tutorials in `sideQuests.tsx` (982 lines)
- **Curriculum**: Aggregated in `levels.ts`

#### Validation Infrastructure
- **Basic Validator**: `automated-playthrough-test.ts` (468 lines)
  - Validates structure and data integrity
  - No E2E testing capability
  - Runs in Node.js environment
- **Side Quest Validator**: `utils/sideQuestValidator.ts` (341 lines)
  - Mock state testing
  - No browser automation

### 1.3 Technical Debt & Constraints

**Identified Issues**:
1. No window management - HUDs rendered absolutely without z-index coordination
2. No E2E testing infrastructure - cannot verify exploits work end-to-end
3. localStorage limitations - no undo/redo support, no complex state snapshots
4. IRC bots partially implemented - personalities defined, no training content delivery
5. Agent UI scroll issue - crypto code windows lack proper overflow handling
6. Math verification gaps - buffer overflow levels need audit for correctness

**Performance Characteristics**:
- `GameCanvas.tsx` is 311KB (performance-critical)
- `SystemMonitor.tsx` is 182KB (heavy computation)
- Current frame rate: 60fps target (no measurement in place)

## 2. Implementation Approach

### 2.1 Architecture Changes

#### 2.1.1 New Context Providers

**WindowManagerContext**
```typescript
// File: src/contexts/WindowManagerContext.tsx
interface WindowState {
  id: WindowID;
  position: { x: number; y: number };
  size: { width: number; height: number };
  isMinimized: boolean;
  isVisible: boolean;
  zIndex: number;
}

type WindowID = 
  | 'memory-scanner' 
  | 'hex-editor' 
  | 'system-monitor' 
  | 'exploit-workshop'
  | 'fuzzer'
  | 'irc-client'
  | 'phreaking-lab'
  | 'ai-tutor'
  | 'archive-window'
  | 'script-terminal';

interface WindowManagerState {
  windows: Record<WindowID, WindowState>;
  focusedWindow: WindowID | null;
  taskbar: WindowID[];
}

interface WindowManagerActions {
  focus(id: WindowID): void;
  minimize(id: WindowID): void;
  restore(id: WindowID): void;
  updatePosition(id: WindowID, position: { x: number; y: number }): void;
  updateSize(id: WindowID, size: { width: number; height: number }): void;
  toggleVisibility(id: WindowID): void;
}
```

**PersistenceContext**
```typescript
// File: src/contexts/PersistenceContext.tsx
interface PersistenceService {
  save(snapshot: GameStateSnapshot): Promise<void>;
  load(): Promise<GameStateSnapshot | null>;
  clear(): Promise<void>;
  migrateFromLocalStorage(): Promise<void>;
}

interface GameStateSnapshot {
  id: 'current' | string;
  version: string; // e.g., '1.0.0'
  timestamp: number;
  gameState: GameState;
  windowStates: Record<WindowID, WindowState>;
  hexEditorHistory: {
    levelId: number;
    edits: Array<{ address: string; oldValue: number; newValue: number; timestamp: number }>;
    undoStack: any[];
    redoStack: any[];
  }[];
}
```

#### 2.1.2 Component Wrapper Pattern

**DraggableWindow Component**
```typescript
// File: src/components/common/DraggableWindow.tsx
interface DraggableWindowProps {
  id: WindowID;
  title: string;
  children: React.ReactNode;
  defaultPosition?: { x: number; y: number };
  defaultSize?: { width: number; height: number };
  minSize?: { width: number; height: number };
  maxSize?: { width: number; height: number };
  onClose?: () => void;
  showMinimize?: boolean;
  showResize?: boolean;
}

// Implementation Strategy:
// - Use react-rnd for drag/resize (library to be added)
// - Integrate with WindowManagerContext for state persistence
// - Handle focus on click (bring to front)
// - Support keyboard shortcuts (Alt+1-9 for quick access)
```

**TaskbarIcon Component**
```typescript
// File: src/components/common/TaskbarIcon.tsx
interface TaskbarIconProps {
  id: WindowID;
  title: string;
  visualization: 'sparkline' | 'badge' | 'signal' | 'address';
  data: any; // Real-time data for mini-visualization
  onClick: () => void;
}

// Visualization Types:
// - sparkline: CPU% for SystemMonitor
// - badge: Result count for MemoryScanner
// - signal: Strength for PhreakingLab
// - address: Current hex address for HexEditor
```

### 2.2 Data Model Extensions

#### 2.2.1 GameState Additions
```typescript
// File: types.ts (modifications)
export interface GameState {
  // ... existing fields ...
  
  // NEW: Window Management State
  windowStates?: Record<WindowID, WindowState>;
  
  // NEW: Codex Discovery Tracking
  discoveredEasterEggs?: string[];
  unlockedThemes?: ThemeID[];
  
  // NEW: IRC Bot State
  ircBotMessagesRead?: Record<string, number>; // channel -> last message index
  
  // NEW: Heat System Extension
  watchdogHeat?: number; // 0-100, triggers agent response
  lastHeatReduction?: number; // timestamp of last panic dial
}

type ThemeID = 'matrix-green' | 'phosphor-green' | 'kernel-gold' | 'midnight-blue';
```

#### 2.2.2 IRC Bot Schema
```typescript
// File: src/data/ircBots.ts
interface IRCBot {
  name: string;
  channel: string;
  personality: 'educational' | 'aggressive' | 'sarcastic' | 'historical';
  avatar?: string;
  lessons: Lesson[];
  triggerRules: TriggerRule[];
}

interface Lesson {
  id: string;
  topic: string;
  content: string;
  requiredLevel?: number;
  requiredPhase?: string;
  tags: string[];
}

interface TriggerRule {
  type: 'time' | 'keyword' | 'level' | 'event';
  condition: any; // time: milliseconds, keyword: string, level: number, event: string
  lessonId: string;
}

// Pre-populated Bots:
const IRC_BOTS: IRCBot[] = [
  {
    name: 'elfmaster',
    channel: '#binary',
    personality: 'educational',
    lessons: [ /* 100+ ELF lessons */ ],
    triggerRules: [ /* time-based, keyword: 'GOT', 'PLT', 'ELF' */ ]
  },
  {
    name: 'AlephOne',
    channel: '#exploit',
    personality: 'educational',
    lessons: [ /* 100+ stack overflow lessons */ ],
    triggerRules: [ /* level-based: Phase V, keyword: 'buffer', 'overflow' */ ]
  },
  {
    name: 'Schneier',
    channel: '#crypto',
    personality: 'educational',
    lessons: [ /* 50+ cryptography lessons */ ],
    triggerRules: [ /* keyword: 'AES', 'XOR', 'ECB' */ ]
  },
  {
    name: 'Joybubbles',
    channel: '#phreaking',
    personality: 'historical',
    lessons: [ /* 30+ phone phreaking history */ ],
    triggerRules: [ /* event: phreakingActive */ ]
  }
];
```

### 2.3 Source Code Structure Changes

#### 2.3.1 New Directories
```
src/
├── contexts/               # NEW: React Context providers
│   ├── WindowManagerContext.tsx
│   ├── PersistenceContext.tsx
│   └── ThemeContext.tsx
├── components/
│   ├── common/            # NEW: Reusable UI primitives
│   │   ├── DraggableWindow.tsx
│   │   ├── TaskbarIcon.tsx
│   │   ├── Taskbar.tsx
│   │   └── CustomScrollbar.tsx
│   └── ... (existing)
├── data/                  # NEW: Static game content
│   ├── ircBots.ts         # Bot definitions & lessons
│   ├── easterEggs.ts      # Secret sequences & rewards
│   ├── codexEntries.ts    # Flavor text database
│   └── themes.ts          # UI theme configurations
├── services/              # NEW: Business logic services
│   ├── persistenceService.ts   # IndexedDB operations
│   ├── ircBotService.ts        # Bot message delivery
│   └── validationService.ts    # Exploit verification
├── hooks/                 # NEW: Custom React hooks
│   ├── useWindowManager.ts
│   ├── usePersistence.ts
│   └── useIRCBot.ts
└── tests/                 # NEW: Playwright E2E tests
    ├── exploits/
    │   ├── phase1/
    │   ├── phase2/
    │   ├── phase3/
    │   ├── phase4/
    │   └── phase5/
    ├── side-quests/
    ├── helpers/
    │   ├── memoryScanner.helper.ts
    │   ├── hexEditor.helper.ts
    │   └── navigation.helper.ts
    └── playwright.config.ts
```

#### 2.3.2 File Modifications

**App.tsx Changes**
- Wrap with `WindowManagerContext.Provider`
- Wrap with `PersistenceContext.Provider`
- Add `<Taskbar />` component at bottom
- Replace `localStorage` save/load with `PersistenceContext` hooks
- Add global keyboard shortcuts handler (Alt+1-9)

**HexEditor.tsx Changes**
- Wrap in `<DraggableWindow>` instead of absolute positioning
- Add undo/redo stack state
- Persist edit history to IndexedDB on every change
- Add `<CustomScrollbar>` wrapper

**AgentInterdiction.tsx Changes**
- Line ~450: Wrap crypto code windows in `<CustomScrollbar>`
- Add `overflow-y: auto` to container
- Adjust font-size for responsive scaling (calc(0.8vw) instead of fixed)
- Test on 1080p, 1440p, 2160p resolutions

**IRCClient.tsx Changes**
- Import `ircBotService` for automated messages
- Add bot message polling (every 60 seconds)
- Implement `@mention` handler for bot interaction
- Add Gemini API integration for contextual bot responses
- Display Overfien & Vulgar as special NPCs with 0-day hint logic

**sideQuests.tsx Changes**
- No structural changes
- Prepare for enhanced validation in Playwright tests

**sideQuestValidator.ts Enhancements**
- Add `solveLevel(questId: number)` function per quest
- Implement logic validation (not just data validation)
- Ensure quest can ONLY be solved via intended memory patch
- Detect "lucky guess" scenarios

### 2.4 External Dependencies

#### 2.4.1 New Dependencies to Add
```json
{
  "dependencies": {
    "react-rnd": "^10.4.2",
    "idb": "^8.0.0",
    "lz-string": "^1.5.0"
  },
  "devDependencies": {
    "@playwright/test": "^1.40.1",
    "csv-writer": "^1.6.0"
  }
}
```

**Rationale**:
- `react-rnd`: Industry-standard drag/resize library (30k+ weekly downloads)
- `idb`: Minimal IndexedDB wrapper from Google (Jake Archibald)
- `lz-string`: Fast compression for large state objects
- `@playwright/test`: E2E testing framework (chosen over Cypress for speed)
- `csv-writer`: Generate validation reports

**Alternatives Considered**:
- `framer-motion` for drag/resize (rejected - too heavy, 200KB bundle)
- `dexie` for IndexedDB (rejected - larger bundle than idb)

## 3. Implementation Phases

### Phase 1: UI/UX - Window Management System
**Duration**: 3-4 days  
**Dependencies**: None  
**Risk**: Medium (performance concerns with heavy components)

#### 3.1 Milestone 1.1: Context & Wrapper Components
**Files to Create**:
- `src/contexts/WindowManagerContext.tsx`
- `src/components/common/DraggableWindow.tsx`
- `src/components/common/Taskbar.tsx`
- `src/components/common/TaskbarIcon.tsx`
- `src/hooks/useWindowManager.ts`

**Implementation Steps**:
1. Install `react-rnd`: `npm install react-rnd@10.4.2`
2. Create `WindowManagerContext` with default window positions
3. Implement `DraggableWindow` wrapper using `react-rnd`
4. Build `Taskbar` component with mini-visualizations
5. Add keyboard shortcuts (Alt+1-9) handler in App.tsx

**Verification**:
```typescript
// Manual test checklist:
// [ ] Drag MemoryScanner across screen - 60fps maintained
// [ ] Minimize SystemMonitor - icon appears in taskbar with CPU sparkline
// [ ] Click taskbar icon - window restores to previous position
// [ ] Open 5 HUDs - click each, verify zIndex updates (focused on top)
// [ ] Press Alt+1 - MemoryScanner toggles visibility
```

#### 3.2 Milestone 1.2: Wrap Existing Components
**Files to Modify**:
- `components/MemoryScanner.tsx`
- `components/HexEditor.tsx`
- `components/SystemMonitor.tsx`
- `components/ExploitWorkshop.tsx`
- `components/Fuzzer.tsx`
- `components/IRCClient.tsx`
- `components/PhreakingLab.tsx`
- `components/AITutor.tsx`
- `components/ArchiveWindow.tsx`
- `components/ScriptTerminal.tsx`

**Implementation Steps**:
1. For each component, replace outer `<div>` with `<DraggableWindow>`
2. Define default positions (grid layout: 200px offset)
3. Define min/max size constraints
4. Connect to `WindowManagerContext`
5. Remove manual z-index styling

**Verification**:
```typescript
// Playwright test:
test('all HUDs are draggable', async ({ page }) => {
  await page.goto('http://localhost:3000');
  await page.click('[data-tool="scanner"]'); // Open MemoryScanner
  
  const window = page.locator('[data-window-id="memory-scanner"]');
  const initialPos = await window.boundingBox();
  
  await window.dragTo(page.locator('body'), { 
    targetPosition: { x: 500, y: 300 } 
  });
  
  const finalPos = await window.boundingBox();
  expect(finalPos.x).toBeGreaterThan(initialPos.x);
});
```

#### 3.3 Milestone 1.3: Agent UI Correction
**Files to Modify**:
- `components/AgentInterdiction.tsx`
- `src/components/common/CustomScrollbar.tsx` (create)

**Implementation Steps**:
1. Create `CustomScrollbar` wrapper component with custom styling
2. In `AgentInterdiction.tsx`, locate crypto code windows (search for "Being Track")
3. Wrap in `<CustomScrollbar>` with `overflow-y: auto`
4. Change font-size from fixed to `calc(0.7rem + 0.1vw)` for responsive scaling
5. Test on 1080p, 1440p, 2160p resolutions

**Verification**:
```typescript
// Visual test on multiple resolutions:
// [ ] 1920x1080 - all cipher text visible, scrollbar present
// [ ] 2560x1440 - text scales proportionally
// [ ] 3840x2160 - no overflow, readable font
```

### Phase 2: Lena151 Audit & Math Verification
**Duration**: 2-3 days  
**Dependencies**: Phase 1 (window management for proper testing)  
**Risk**: High (may discover fundamental exploit logic errors)

#### 2.1 Milestone 2.1: PE Factory Audit (Levels 21-25)
**Files to Review**:
- `sideQuests.tsx` (Quests 21-25)
- `lena151/Lena151/[SnD] [lena151] Reversing With Lena (Tutorials)/` (reference PDFs)

**Implementation Steps**:
1. Create `docs/lena151-audit.csv` for tracking
2. For each of quests 21-25:
   - Read original Lena151 tutorial PDF
   - Compare simulated PE memory with tutorial's expected opcodes
   - Verify memory layout matches (IAT, OEP, stolen bytes, TLS, etc.)
   - Document discrepancies in CSV
3. Fix discrepancies in `sideQuests.tsx`

**Verification**:
```csv
QuestID,Title,PDFReference,MemoryOffset,ExpectedOpcode,ActualOpcode,Status,Notes
21,Import Rebuilding,Tutorial 21 pg 3,0x401000,FF 15 00 20 40 00,FF 15 00 20 40 00,PASS,IAT correctly corrupted
22,OEP Finding,Tutorial 22 pg 5,0x401100,60 E8 00 00 00 00,60 E8 00 00 00 00,PASS,UPX signature intact
23,Stolen Bytes,Tutorial 23 pg 7,0x4010A0,55 8B EC 83 EC 40,55 8B EC 83 EC 40,PASS,Prologue stolen correctly
24,TLS Callbacks,Tutorial 24 pg 9,0x403000,8B 0D 00 30 40 00,8B 0D 00 30 40 00,PASS,TLS directory present
25,Code Virtualization,Tutorial 25 pg 11,0x404000,VM_ENTER opcode,VM_ENTER opcode,PASS,Virtualization stub correct
```

#### 2.2 Milestone 2.2: Buffer Overflow Math Verification (Levels 31-45)
**Files to Review**:
- `level31.ts` through `level45.ts`
- `utils/levelValidator.ts`
- `components/Fuzzer.tsx`

**Implementation Steps**:
1. Create `docs/buffer-overflow-audit.md`
2. For each buffer overflow level:
   - Extract buffer size from level code
   - Calculate correct EIP offset
   - Verify bad character list
   - Check return address alignment (4-byte on x86)
   - Ensure canary bypass math is correct
3. Cross-reference with Corelan tutorials (industry standard)
4. Update `levelValidator.ts` to enforce correct calculations
5. Update `Fuzzer.tsx` to output matching data

**Verification**:
```typescript
// Unit test example:
test('Level 31: Buffer overflow offset is correct', () => {
  const bufferSize = 256; // from level31.ts
  const savedEbpSize = 4;
  const expectedEIPOffset = bufferSize + savedEbpSize;
  
  const level = CURRICULUM.find(l => l.id === 31);
  const fuzzerOutput = simulateFuzzer(level);
  
  expect(fuzzerOutput.eipOffset).toBe(expectedEIPOffset);
  expect(fuzzerOutput.badChars).toContain(0x00); // null byte
  expect(fuzzerOutput.badChars).toContain(0x0A); // newline
});
```

#### 2.3 Milestone 2.3: Logic Validation Enhancement
**Files to Modify**:
- `utils/sideQuestValidator.ts`

**Implementation Steps**:
1. Add `solveLevel(questId: number): boolean` function
2. For each quest, implement specific validation:
   ```typescript
   function solveQuest1(state: GameState): boolean {
     // Quest 1: Nag Screen - must set showNag = false
     const mem = state.archiveMemory;
     
     // Reject if other flags suspiciously changed
     if (mem.isRegistered === true && mem.showNag === false) {
       return false; // Lucky guess - changed multiple flags
     }
     
     return mem.showNag === false;
   }
   ```
3. Detect multi-step quests (e.g., Quest 11: unpacking requires isPacked=false AND entryPoint correct)
4. Add warning for "lucky guess" scenarios

**Verification**:
```bash
npm run test:side-quest-validation
# Expected output:
# ✓ 40/40 quests solvable via intended method
# ✗ 0 quests solvable via lucky guess
```

### Phase 3: Playwright E2E Testing Framework
**Duration**: 4-5 days  
**Dependencies**: Phase 1, Phase 2  
**Risk**: Medium (test reliability depends on deterministic game state)

#### 3.1 Milestone 3.1: Framework Setup
**Files to Create**:
- `tests/playwright.config.ts`
- `tests/helpers/navigation.helper.ts`
- `tests/helpers/memoryScanner.helper.ts`
- `tests/helpers/hexEditor.helper.ts`
- `tests/helpers/exploitWorkshop.helper.ts`

**Implementation Steps**:
1. Install Playwright: `npm install --save-dev @playwright/test@1.40.1`
2. Initialize config:
   ```typescript
   // tests/playwright.config.ts
   export default defineConfig({
     testDir: './tests',
     fullyParallel: true,
     workers: 4,
     use: {
       baseURL: 'http://localhost:3000',
       screenshot: 'only-on-failure',
       video: 'retain-on-failure'
     },
     projects: [
       { name: 'phase1', testMatch: /phase1\/.*.spec.ts/ },
       { name: 'phase2', testMatch: /phase2\/.*.spec.ts/ },
       { name: 'phase3', testMatch: /phase3\/.*.spec.ts/ },
       { name: 'phase4', testMatch: /phase4\/.*.spec.ts/ },
       { name: 'phase5', testMatch: /phase5\/.*.spec.ts/ },
       { name: 'side-quests', testMatch: /side-quests\/.*.spec.ts/ }
     ]
   });
   ```
3. Create Page Object Model helpers:
   ```typescript
   // tests/helpers/memoryScanner.helper.ts
   export class MemoryScannerHelper {
     constructor(private page: Page) {}
     
     async open() {
       await this.page.click('[data-tool="scanner"]');
       await this.page.waitForSelector('[data-window-id="memory-scanner"]');
     }
     
     async scan(value: number, dataType: 'int' | 'float' | 'bool') {
       await this.page.fill('#scanner-value', value.toString());
       await this.page.selectOption('#scanner-type', dataType);
       await this.page.click('#scanner-scan-btn');
       await this.page.waitForSelector('.scanner-result');
     }
     
     async getResults(): Promise<string[]> {
       return this.page.locator('.scanner-result').allTextContents();
     }
   }
   ```

#### 3.2 Milestone 3.2: Automated Exploit Scripts (Phase 1-5)
**Files to Create**: 45 test files (one per level)
- `tests/exploits/phase1/level01.spec.ts` through `level08.spec.ts`
- `tests/exploits/phase2/level09.spec.ts` through `level15.spec.ts`
- `tests/exploits/phase3/level16.spec.ts` through `level24.spec.ts`
- `tests/exploits/phase4/level25.spec.ts` through `level30.spec.ts`
- `tests/exploits/phase5/level31.spec.ts` through `level45.spec.ts`

**Implementation Strategy**:
```typescript
// Example: tests/exploits/phase1/level01.spec.ts
import { test, expect } from '@playwright/test';
import { MemoryScannerHelper } from '../../helpers/memoryScanner.helper';
import { HexEditorHelper } from '../../helpers/hexEditor.helper';

test('Level 1: Unlock the Admin Flag', async ({ page }) => {
  await page.goto('/');
  
  // Wait for game load
  await page.waitForSelector('[data-level="1"]');
  
  // Open Memory Scanner
  const scanner = new MemoryScannerHelper(page);
  await scanner.open();
  
  // Scan for isAdmin = false (0)
  await scanner.scan(0, 'bool');
  const results = await scanner.getResults();
  
  // Find isAdmin address
  const adminAddress = results.find(r => r.includes('isAdmin'));
  expect(adminAddress).toBeDefined();
  
  // Open Hex Editor
  const hexEditor = new HexEditorHelper(page);
  await hexEditor.open();
  
  // Modify isAdmin to true (1)
  const address = adminAddress.split(':')[0];
  await hexEditor.gotoAddress(address);
  await hexEditor.setValue(1);
  
  // Verify objective complete
  await page.waitForSelector('.objective-complete', { timeout: 5000 });
  const objectiveText = await page.locator('.objective-complete').textContent();
  expect(objectiveText).toContain('Level 1 Complete');
});
```

**Verification**:
```bash
npm run test:speedrun
# Expected output:
# Phase 1: 8/8 passed
# Phase 2: 7/7 passed
# Phase 3: 9/9 passed
# Phase 4: 6/6 passed
# Phase 5: 15/15 passed
# Total: 45/45 levels PASS
```

#### 3.3 Milestone 3.3: Side Quest Automation
**Files to Create**: 40 test files
- `tests/side-quests/quest01.spec.ts` through `quest40.spec.ts`

**Implementation Strategy**:
```typescript
// Example: tests/side-quests/quest01.spec.ts (Nag Screen)
test('Side Quest 1: Bypass Nag Screen', async ({ page }) => {
  await page.goto('/');
  
  // Enter Archives
  await page.click('[data-navigation="archives"]');
  await page.waitForSelector('[data-archive-open="true"]');
  
  // Select Quest 1
  await page.selectOption('#quest-selector', '0'); // 0-indexed
  
  // Open Memory Scanner
  const scanner = new MemoryScannerHelper(page);
  await scanner.open();
  
  // Scan for showNag = true (1)
  await scanner.scan(1, 'bool');
  const results = await scanner.getResults();
  
  // Modify showNag to false (0)
  const nagAddress = results.find(r => r.includes('showNag'));
  const hexEditor = new HexEditorHelper(page);
  await hexEditor.open();
  await hexEditor.gotoAddress(nagAddress.split(':')[0]);
  await hexEditor.setValue(0);
  
  // Verify objective complete
  await page.waitForSelector('.quest-complete');
});
```

#### 3.4 Milestone 3.4: Chaos Mode & Easter Egg Testing
**Files to Create**:
- `tests/easter-eggs/phreaking-panic.spec.ts`
- `tests/easter-eggs/mentor-npc.spec.ts`
- `tests/easter-eggs/sacramento-bridge.spec.ts`

**Implementation Strategy**:
```typescript
// tests/easter-eggs/phreaking-panic.spec.ts
test('Phreaking Panic: Mike Jones Heat Reset', async ({ page }) => {
  await page.goto('/');
  
  // Artificially set watchdog heat to 95%
  await page.evaluate(() => {
    const gameState = JSON.parse(localStorage.getItem('matrixBreachSave'));
    gameState.watchdogHeat = 95;
    localStorage.setItem('matrixBreachSave', JSON.stringify(gameState));
  });
  
  // Enter Archives
  await page.click('[data-navigation="archives"]');
  
  // Open Phreaking Lab
  await page.click('[data-tool="phreaking"]');
  
  // Dial Mike Jones: 281-330-8004
  await page.click('[data-key="2"]');
  await page.click('[data-key="8"]');
  await page.click('[data-key="1"]');
  // ... (full sequence)
  await page.click('[data-key="ST"]');
  
  // Verify heat reset and glitch animation
  await page.waitForSelector('.glitch-animation', { timeout: 1000 });
  
  const newHeat = await page.evaluate(() => {
    return JSON.parse(localStorage.getItem('matrixBreachSave')).watchdogHeat;
  });
  
  expect(newHeat).toBeLessThan(20);
});
```

**Verification**:
```bash
npm run test:chaos
# Expected output:
# ✓ Secret Service dial triggers agent custody (500ms)
# ✓ Mike Jones dial resets heat with glitch effect
# ✓ Mentor NPC unlocks #the_underground channel
# ✓ Sacramento Bridge reveals phreaking lore
```

### Phase 4: SRE Stability - IndexedDB Migration
**Duration**: 2-3 days  
**Dependencies**: None (can run parallel to Phase 1-3)  
**Risk**: Low (idb library is well-tested)

#### 4.1 Milestone 4.1: Persistence Service Implementation
**Files to Create**:
- `src/services/persistenceService.ts`
- `src/contexts/PersistenceContext.tsx`
- `src/hooks/usePersistence.ts`

**Implementation Steps**:
1. Install idb: `npm install idb@8.0.0`
2. Install lz-string: `npm install lz-string@1.5.0`
3. Create IndexedDB schema:
   ```typescript
   // src/services/persistenceService.ts
   import { openDB, DBSchema, IDBPDatabase } from 'idb';
   import LZString from 'lz-string';
   
   interface MatrixBreachDB extends DBSchema {
     gameStates: {
       key: string; // 'current' or timestamp
       value: GameStateSnapshot;
       indexes: { 'by-timestamp': number };
     };
   }
   
   class PersistenceService {
     private db: IDBPDatabase<MatrixBreachDB> | null = null;
     
     async init() {
       this.db = await openDB<MatrixBreachDB>('matrix-breach', 1, {
         upgrade(db) {
           const store = db.createObjectStore('gameStates', { keyPath: 'id' });
           store.createIndex('by-timestamp', 'timestamp');
         }
       });
     }
     
     async save(snapshot: GameStateSnapshot): Promise<void> {
       const compressed = {
         ...snapshot,
         gameState: LZString.compress(JSON.stringify(snapshot.gameState))
       };
       
       await this.db.put('gameStates', compressed);
     }
     
     async load(): Promise<GameStateSnapshot | null> {
       const snapshot = await this.db.get('gameStates', 'current');
       if (!snapshot) return null;
       
       return {
         ...snapshot,
         gameState: JSON.parse(LZString.decompress(snapshot.gameState))
       };
     }
     
     async migrateFromLocalStorage(): Promise<void> {
       const oldSave = localStorage.getItem('matrixBreachSave');
       if (!oldSave) return;
       
       const gameState = JSON.parse(oldSave);
       await this.save({
         id: 'current',
         version: '1.0.0',
         timestamp: Date.now(),
         gameState,
         windowStates: {}, // Default window states
         hexEditorHistory: []
       });
       
       localStorage.removeItem('matrixBreachSave');
       console.log('[MIGRATION] Successfully migrated from localStorage to IndexedDB');
     }
   }
   
   export const persistenceService = new PersistenceService();
   ```

#### 4.2 Milestone 4.2: Deep Snapshotting
**Files to Modify**:
- `components/HexEditor.tsx` (add undo/redo tracking)
- `App.tsx` (replace localStorage with persistenceService)

**Implementation Steps**:
1. In `HexEditor.tsx`, add undo/redo state:
   ```typescript
   const [editHistory, setEditHistory] = useState<HexEdit[]>([]);
   const [undoStack, setUndoStack] = useState<any[]>([]);
   const [redoStack, setRedoStack] = useState<any[]>([]);
   
   useEffect(() => {
     // Persist history to IndexedDB on every edit
     persistenceService.saveHexHistory(gameState.level, {
       edits: editHistory,
       undoStack,
       redoStack
     });
   }, [editHistory, undoStack, redoStack]);
   ```

2. In `App.tsx`, replace localStorage logic:
   ```typescript
   useEffect(() => {
     persistenceService.init().then(async () => {
       await persistenceService.migrateFromLocalStorage();
       const snapshot = await persistenceService.load();
       
       if (snapshot) {
         setGameState(snapshot.gameState);
         // Restore window states...
       }
     });
   }, []);
   
   useEffect(() => {
     // Auto-save every 30 seconds
     const interval = setInterval(() => {
       persistenceService.save({
         id: 'current',
         version: '1.0.0',
         timestamp: Date.now(),
         gameState,
         windowStates: windowManager.windows,
         hexEditorHistory: [] // TODO: aggregate from HexEditor
       });
     }, 30000);
     
     return () => clearInterval(interval);
   }, [gameState]);
   ```

**Verification**:
```typescript
// Manual test:
// [ ] Make 3 hex edits in Level 5
// [ ] Close browser tab
// [ ] Reopen application
// [ ] Verify 3 edits are still present
// [ ] Press Ctrl+Z (undo)
// [ ] Verify edit reverts correctly
```

### Phase 5: Easter Eggs & Fun Factor
**Duration**: 1-2 days  
**Dependencies**: Phase 1, Phase 3  
**Risk**: Low (purely additive features)

#### 5.1 Milestone 5.1: The Mentor NPC
**Files to Create**:
- `src/data/easterEggs.ts`

**Files to Modify**:
- `components/PhreakingLab.tsx`
- `components/IRCClient.tsx`

**Implementation Steps**:
1. In `PhreakingLab.tsx`, add secret sequence detection:
   ```typescript
   const [dialedSequence, setDialedSequence] = useState<string[]>([]);
   const MENTOR_SEQUENCE = ['KP', '9', '1', '6', '6', '8', '9', '9', '1', '2', '3', 'ST'];
   
   const handleKeyPress = (key: string) => {
     const newSequence = [...dialedSequence, key];
     
     if (newSequence.length > MENTOR_SEQUENCE.length) {
       newSequence.shift();
     }
     
     setDialedSequence(newSequence);
     
     if (JSON.stringify(newSequence) === JSON.stringify(MENTOR_SEQUENCE)) {
       unlockMentor();
     }
   };
   
   const unlockMentor = () => {
     updateGameState(prev => ({
       ...prev,
       discoveredEasterEggs: [...(prev.discoveredEasterEggs || []), 'mentor-npc']
     }));
     
     toast.success('Encrypted channel unlocked: #the_underground');
   };
   ```

2. In `IRCClient.tsx`, add conditional channel:
   ```typescript
   const channels = [
     '#lobby',
     '#binary',
     '#exploit',
     '#crypto',
     '#phreaking',
     ...(gameState.discoveredEasterEggs?.includes('mentor-npc') ? ['#the_underground'] : [])
   ];
   ```

#### 5.2 Milestone 5.2: Memory Loot (Codex Entries)
**Files to Create**:
- `src/data/codexEntries.ts`

**Files to Modify**:
- `level1.ts` through `level45.ts` (inject flavor text in unused memory)
- `components/HexEditor.tsx` (detect when player reads flavor text)

**Implementation Steps**:
1. Create codex database:
   ```typescript
   // src/data/codexEntries.ts
   export const CODEX_ENTRIES = [
     {
       id: 'phrack-1',
       title: 'Phrack Magazine #1',
       category: 'History',
       content: 'Published November 17, 1985, Phrack was the underground hacker zine...',
       hiddenInLevel: 5,
       memoryAddress: '0x401FF0'
     },
     // ... 9 more entries
   ];
   ```

2. In `level5.ts`, add flavor text to unused memory:
   ```typescript
   memoryLayout: [
     // ... existing targets ...
     {
       key: '_codex_phrack1',
       label: 'Hidden Data',
       type: 'string',
       offset: 0x1FF0,
       isStatic: true
     }
   ],
   initialState: {
     // ... existing state ...
     _codex_phrack1: 'PHRACK_MAGAZINE_VOL1_DISCOVERED'
   }
   ```

3. In `HexEditor.tsx`, detect codex reads:
   ```typescript
   useEffect(() => {
     if (currentAddress.includes('1FF0')) {
       const codex = CODEX_ENTRIES.find(c => c.memoryAddress === currentAddress);
       if (codex && !gameState.unlockedCodex.includes(codex.id)) {
         unlockCodex(codex.id);
       }
     }
   }, [currentAddress]);
   ```

#### 5.3 Milestone 5.3: Unlockable UI Themes
**Files to Create**:
- `src/data/themes.ts`
- `src/contexts/ThemeContext.tsx`

**Files to Modify**:
- `App.tsx` (wrap in ThemeContext)
- `index.html` (add theme CSS variables)

**Implementation Steps**:
1. Define themes:
   ```typescript
   // src/data/themes.ts
   export const THEMES = {
     'matrix-green': {
       primary: '#00FF41',
       background: '#000000',
       text: '#00FF41'
     },
     'phosphor-green': {
       primary: '#33FF00',
       background: '#001100',
       text: '#AAFFAA'
     },
     'kernel-gold': {
       primary: '#FFD700',
       background: '#1A0A00',
       text: '#FFF4CC'
     },
     'midnight-blue': {
       primary: '#1E90FF',
       background: '#000033',
       text: '#CCDDFF'
     }
   };
   
   export const THEME_UNLOCK_CONDITIONS = {
     'phosphor-green': (state: GameState) => state.level >= 20,
     'kernel-gold': (state: GameState) => state.level >= 45,
     'midnight-blue': (state: GameState) => state.sideQuestIndex === 40
   };
   ```

2. Apply theme dynamically:
   ```typescript
   useEffect(() => {
     const theme = THEMES[currentTheme];
     document.documentElement.style.setProperty('--color-primary', theme.primary);
     document.documentElement.style.setProperty('--color-bg', theme.background);
     document.documentElement.style.setProperty('--color-text', theme.text);
   }, [currentTheme]);
   ```

### Phase 6: IRC Enhancements - AI Tutor + Training Bots
**Duration**: 3-4 days  
**Dependencies**: Phase 1 (window management for IRC client testing)  
**Risk**: Medium (AI API rate limits)

#### 6.1 Milestone 6.1: Bot Framework & Lesson Database
**Files to Create**:
- `src/data/ircBots.ts`
- `src/services/ircBotService.ts`

**Implementation Steps**:
1. Expand lesson database (1000+ messages):
   ```typescript
   // src/data/ircBots.ts
   const ELFMASTER_LESSONS: Lesson[] = [
     {
       id: 'elf-1',
       topic: 'ELF Header Structure',
       content: 'The ELF header starts with the magic number 0x7F 0x45 0x4C 0x46. This identifies the file as an ELF binary.',
       tags: ['elf', 'header', 'basics']
     },
     // ... 99 more ELF lessons
   ];
   
   const ALEPHONE_LESSONS: Lesson[] = [
     {
       id: 'stack-1',
       topic: 'Stack Growth Direction',
       content: 'On x86, the stack grows downwards (from high addresses to low). Push decreases ESP, pop increases it.',
       tags: ['stack', 'x86', 'basics'],
       requiredLevel: 31
     },
     // ... 99 more stack overflow lessons
   ];
   ```

2. Implement bot message delivery:
   ```typescript
   // src/services/ircBotService.ts
   class IRCBotService {
     private messageQueue: Map<string, Lesson[]> = new Map();
     private lastMessageTime: Map<string, number> = new Map();
     
     getNextMessage(channel: string, gameState: GameState): string | null {
       const bot = IRC_BOTS.find(b => b.channel === channel);
       if (!bot) return null;
       
       // Rate limit: 1 message per 60 seconds
       const lastTime = this.lastMessageTime.get(channel) || 0;
       if (Date.now() - lastTime < 60000) return null;
       
       // Filter lessons by game state
       const availableLessons = bot.lessons.filter(lesson => {
         if (lesson.requiredLevel && gameState.level < lesson.requiredLevel) {
           return false;
         }
         return true;
       });
       
       // Pick random lesson
       const lesson = availableLessons[Math.floor(Math.random() * availableLessons.length)];
       
       this.lastMessageTime.set(channel, Date.now());
       return `[${bot.name}]: ${lesson.content}`;
     }
   }
   
   export const ircBotService = new IRCBotService();
   ```

#### 6.2 Milestone 6.2: AI Tutor Integration (Overfien & Vulgar)
**Files to Modify**:
- `components/IRCClient.tsx`
- `services/geminiService.ts`

**Implementation Steps**:
1. Add @mention handler in IRC:
   ```typescript
   const handleMessage = async (message: string) => {
     if (message.startsWith('@Overfien') || message.startsWith('@Vulgar')) {
       const query = message.split(' ').slice(1).join(' ');
       const response = await getAIHint(query, gameState);
       
       addIRCMessage({
         user: message.startsWith('@Overfien') ? 'Overfien' : 'Vulgar',
         text: response,
         timestamp: Date.now()
       });
     }
   };
   ```

2. Implement progressive hinting in `geminiService.ts`:
   ```typescript
   async function getAIHint(query: string, gameState: GameState): Promise<string> {
     const context = {
       level: gameState.level,
       attempts: gameState.attemptHistory.incorrectAttempts,
       timeStuck: Date.now() - gameState.levelStartTime,
       scannedAddresses: gameState.attemptHistory.scannedAddresses
     };
     
     let hintLevel = 'vague';
     if (context.timeStuck > 600000) hintLevel = 'specific'; // 10 minutes
     if (context.attempts > 5) hintLevel = 'explicit';
     
     const systemPrompt = `You are ${query.includes('Overfien') ? 'Overfien, an aggressive 90s hacker' : 'Vulgar, a sarcastic but helpful security expert'}. 
     The user is stuck on Level ${context.level}. 
     They've tried ${context.attempts} incorrect solutions.
     Provide a ${hintLevel} hint. Never auto-solve. Be in character.`;
     
     const response = await gemini.generateText({
       systemInstruction: systemPrompt,
       prompt: query
     });
     
     return response;
   }
   ```

**Verification**:
```typescript
// Manual test:
// [ ] Join #exploit channel
// [ ] Wait 60 seconds, verify AlephOne posts a stack lesson
// [ ] Type "@Overfien how do I find the buffer offset?"
// [ ] Verify response is aggressive but helpful (no auto-solve)
// [ ] Spend 10 minutes on level, ask again
// [ ] Verify hint is more specific
```

## 4. Verification Approach

### 4.1 Automated Testing Strategy

**Unit Tests** (Not in scope - existing validation scripts sufficient)

**E2E Tests** (Playwright - Primary verification)
```bash
# package.json scripts
{
  "scripts": {
    "test:speedrun": "playwright test --project=phase1 --project=phase2 --project=phase3 --project=phase4 --project=phase5",
    "test:side-quests": "playwright test --project=side-quests",
    "test:chaos": "playwright test tests/easter-eggs/",
    "test:all": "npm run test:speedrun && npm run test:side-quests && npm run test:chaos"
  }
}
```

**Success Criteria**:
- All 45 main levels: 45/45 PASS
- All 40 side quests: 40/40 PASS
- All easter eggs: 100% discoverable

### 4.2 Manual Testing Checklist

**UI/UX (Phase 1)**:
- [ ] Open 5 HUDs simultaneously
- [ ] Drag each across screen (verify 60fps with Chrome DevTools Performance)
- [ ] Minimize 3 windows (verify taskbar icons appear)
- [ ] Click taskbar icon (verify window restores to correct position)
- [ ] Press Alt+1 through Alt+9 (verify keyboard shortcuts work)
- [ ] Trigger Agent Interdiction (verify zIndex: 10000 overrides all)
- [ ] Open crypto code window in Agent screen (verify scrollbar and full visibility)

**Lena151 Audit (Phase 2)**:
- [ ] Manually solve Quest 21 (Import Rebuilding) - verify IAT corruption
- [ ] Manually solve Quest 22 (OEP Finding) - verify unpacking simulation
- [ ] Manually solve Quest 25 (Code Virtualization) - verify VM detection
- [ ] Manually solve Level 31 (first buffer overflow) - verify EIP offset math
- [ ] Run `npm run test:side-quest-validation` - verify 40/40 PASS

**Playwright (Phase 3)**:
- [ ] Run `npm run test:speedrun` - verify 45/45 PASS
- [ ] Run `npm run test:side-quests` - verify 40/40 PASS
- [ ] Review HTML report for any flaky tests (target: 0 flakes)

**IndexedDB (Phase 4)**:
- [ ] Make 3 hex edits
- [ ] Close browser
- [ ] Reopen browser
- [ ] Verify edits persist
- [ ] Press Ctrl+Z (undo) - verify edit reverts

**Easter Eggs (Phase 5)**:
- [ ] Dial Mentor sequence in Phreaking Lab - verify #the_underground unlocks
- [ ] Read hidden codex in Level 5 - verify Phrack entry unlocks
- [ ] Complete Level 20 - verify Phosphor Green theme unlocks
- [ ] Dial Mike Jones at 95% heat - verify heat reset + glitch animation

**IRC Bots (Phase 6)**:
- [ ] Join #binary - verify elfmaster posts ELF lesson within 60s
- [ ] Type "@Overfien help" - verify aggressive hint response
- [ ] Spend 10 minutes stuck - re-ask - verify more specific hint

### 4.3 Lint & Typecheck Commands

**TypeScript Check**:
```bash
npx tsc --noEmit
```

**Linting** (to be added):
```bash
npm install --save-dev eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin
npx eslint . --ext .ts,.tsx
```

## 5. Risk Mitigation

### 5.1 Performance Risks

**Risk**: Dragging heavy components (GameCanvas, SystemMonitor) causes frame drops

**Mitigation**:
- Use `transform: translate3d()` instead of `left/top` for GPU acceleration
- Throttle drag events to 16ms (60fps)
- Profile with Chrome DevTools Performance tab before/after implementation
- If <60fps, consider virtualizing off-screen HUDs

**Contingency**:
- Disable drag for GameCanvas (keep static)
- Reduce SystemMonitor update frequency while dragging

### 5.2 Test Reliability Risks

**Risk**: Playwright tests are flaky due to timing issues

**Mitigation**:
- Use explicit `waitForSelector` instead of `sleep()`
- Set deterministic game seed for reproducibility
- Disable animations during tests (`prefers-reduced-motion: reduce`)
- Retry failed tests 2x before marking as fail

**Contingency**:
- Reduce parallelism from 4 workers to 2
- Increase timeout from 30s to 60s for complex levels

### 5.3 Math Verification Risks

**Risk**: Discovering fundamental exploit logic errors in Levels 31-45

**Mitigation**:
- Cross-reference with Corelan tutorials (industry standard)
- Consult with security expert (if available)
- Document all changes in `docs/buffer-overflow-audit.md`

**Contingency**:
- If major refactor needed, mark affected levels as "WIP" in UI
- Provide "Skip Level" cheat for testing later levels

### 5.4 IndexedDB Risks

**Risk**: Quota exceeded errors on low-storage devices

**Mitigation**:
- Compress state with lz-string (reduces size by ~70%)
- Implement quota check before save:
  ```typescript
  const estimate = await navigator.storage.estimate();
  if (estimate.usage / estimate.quota > 0.9) {
    warn('Storage almost full. Consider clearing old saves.');
  }
  ```

**Contingency**:
- Fall back to localStorage if IndexedDB fails
- Provide "Clear Old Saves" button in settings

## 6. Delivery Milestones

### Batch 21-25 Priority (Immediate Focus)

**Milestone**: Lena151 Levels 21-25 Verified + Window Management Functional

**Deliverables**:
1. ✅ Window management system (Phase 1.1, 1.2, 1.3)
2. ✅ PE Factory audit for Quests 21-25 (Phase 2.1)
3. ✅ Playwright tests for Levels 1-20 (Phase 3.1, 3.2 partial)
4. ✅ System Status Report (see template below)

**System Status Report Template**:
```markdown
# System Status Report: Batch 21-25

## Window Management
- [x] DraggableWindow component implemented
- [x] All 10 HUDs wrapped and draggable
- [x] Taskbar with mini-visualizations functional
- [x] Agent UI scroll issue fixed
- Performance: 60fps maintained during drag (measured with Chrome DevTools)

## Lena151 Audit (Quests 21-25)
- [x] Quest 21 (Import Rebuilding): PASS - IAT correctly corrupted
- [x] Quest 22 (OEP Finding): PASS - UPX signature intact
- [x] Quest 23 (Stolen Bytes): PASS - Prologue stolen correctly
- [x] Quest 24 (TLS Callbacks): PASS - TLS directory present
- [x] Quest 25 (Code Virtualization): PASS - VM stub correct

## Playwright Tests (Levels 1-20)
- Phase 1 (Levels 1-8): 8/8 PASS
- Phase 2 (Levels 9-15): 7/7 PASS
- Phase 3 (Levels 16-20): 5/5 PASS
- Total: 20/20 PASS (100%)

## Blockers
None.

## Ready for Next Phase
YES - Proceed to Batch 26-30
```

**STOP Condition**: Wait for user approval before proceeding to Batch 26-30

### Full Feature Delivery Timeline

| Phase | Duration | Deliverables | Dependencies |
|-------|----------|--------------|--------------|
| **Phase 1**: UI/UX | 3-4 days | Window management, taskbar, Agent UI fix | None |
| **Phase 2**: Lena151 Audit | 2-3 days | PE audit, math verification, logic validation | Phase 1 |
| **Phase 3**: Playwright | 4-5 days | 85 E2E tests (45 main + 40 side) | Phase 1, 2 |
| **Phase 4**: IndexedDB | 2-3 days | Persistence service, migration, undo/redo | None (parallel) |
| **Phase 5**: Easter Eggs | 1-2 days | Mentor NPC, codex, themes | Phase 1, 3 |
| **Phase 6**: IRC Bots | 3-4 days | Lesson database, AI tutor, bot framework | Phase 1 |

**Total Estimate**: 15-21 days (aggressive for experienced React/TypeScript developer)

## 7. Post-Delivery Verification

**Final Acceptance Test**:
```bash
# Run full test suite
npm run test:all

# Expected output:
# ✓ Main Levels: 45/45 PASS
# ✓ Side Quests: 40/40 PASS
# ✓ Easter Eggs: 5/5 PASS
# Total: 90/90 PASS (100%)
```

**Code Quality Check**:
```bash
# TypeScript check
npx tsc --noEmit
# Expected: 0 errors

# Lint check (if configured)
npx eslint . --ext .ts,.tsx
# Expected: 0 errors, <10 warnings
```

**Performance Benchmark**:
- Open all 10 HUDs + GameCanvas running
- Measure frame rate with Chrome DevTools
- Target: ≥55fps (allow 5fps margin below 60fps)

## 8. Future Enhancements (Out of Scope)

These features are explicitly **not included** in this specification but may be considered for future iterations:

1. **Cloud Save Sync** (Firebase/Supabase integration)
2. **Multiplayer Leaderboard** (global high scores)
3. **VR/AR Mode** (WebXR support)
4. **Mobile Port** (React Native conversion)
5. **Localization** (i18n for non-English languages)
6. **Modding API** (custom level creation)
7. **Voice Acting** (audio for NPC dialogues)
8. **Achievements System** (badge collection)

## 9. Appendix

### 9.1 Reference Materials
- **Lena151 Tutorials**: Original PDF documentation (in `lena151/Lena151/` directory)
- **Corelan Exploit Writing**: https://www.corelan.be/index.php/articles/
- **Cryptopals Challenges**: https://cryptopals.com/
- **Phrack Magazine**: http://phrack.org/
- **OSCP PWK**: Offensive Security's Penetration Testing with Kali Linux

### 9.2 Key Assumptions
1. User has access to original Lena151 documentation
2. Developer is proficient in React 19, TypeScript 5, Playwright
3. Google Gemini API key available for AI tutor (GEMINI_API_KEY env var)
4. Target resolution: 1920x1080 minimum
5. Modern browser: Chrome 100+, Firefox 100+

### 9.3 Glossary
- **PE Factory**: Simulated Portable Executable (Windows binary) in memory
- **IAT**: Import Address Table (Windows PE structure)
- **OEP**: Original Entry Point (unpacked executable start)
- **GOT/PLT**: Global Offset Table / Procedure Linkage Table (ELF dynamic linking)
- **ROP**: Return-Oriented Programming (exploit technique)
- **EIP**: Extended Instruction Pointer (x86 register)
- **ESP**: Extended Stack Pointer (x86 register)
- **Canary**: Stack protection value
- **ASLR**: Address Space Layout Randomization
- **NX**: Non-Executable memory protection
