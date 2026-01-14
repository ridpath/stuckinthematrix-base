# Product Requirements Document: Matrix Breach Enhancement - World-Class CTF Experience

## Executive Summary

Transform Matrix Breach from a functional educational platform into a world-class, immersive CTF challenge environment. Focus on five core pillars: (1) Professional UI/UX with non-obstructive HUD management, (2) Mathematical accuracy in all exploits, (3) Automated QA infrastructure, (4) Enhanced immersion through IRC AI integration, and (5) Robust persistence.

## Current State Assessment

### Existing Architecture
- **Framework**: React 19.2.3 + TypeScript + Vite
- **Main Quest**: 45 levels across 5 phases (complete)
- **Side Quests**: 40 Lena151-inspired tutorials (functional)
- **Tools**: MemoryScanner, HexEditor, ExploitWorkshop, SystemMonitor, Fuzzer, ScriptTerminal
- **Special Features**: AgentInterdiction (malware analysis + cryptography), PhreakingLab, IRCClient, AITutor
- **Persistence**: localStorage
- **Testing**: Basic validation script (automated-playthrough-test.ts)
- **Dependencies**: React, react-dom, @google/genai, openai

### Gap Analysis
- **No window management**: HUDs are static, can obstruct gameplay
- **No E2E testing**: Cannot verify exploits work end-to-end
- **Limited persistence**: localStorage doesn't support complex state snapshots
- **IRC AI integration incomplete**: Tutor not embedded in IRC, no training bots
- **Agent UI issues**: Crypto code window has visibility/scrolling problems
- **Math verification needed**: Buffer overflow levels require audit for accuracy

## Target User Profile

**Primary**: Security enthusiasts, CTF competitors, reverse engineering students  
**Skill Level**: Beginner to Advanced  
**Goals**: Master binary exploitation, malware analysis, cryptography, phreaking in an immersive environment  
**Pain Points**: Tool windows block gameplay, unclear if solutions are "correct", lack of offline training resources

## Feature Requirements

### 1. UI/UX - Floating Desk HUD Management System

**Priority**: CRITICAL  
**User Story**: As a player, I need to manage multiple tool windows without blocking gameplay visibility.

#### Functional Requirements

**FR-1.1**: Draggable Windows
- All major HUDs (SystemMonitor, MemoryScanner, HexEditor, IRCClient, PhreakingLab, ExploitWorkshop, Fuzzer, AITutor, ArchiveWindow) must be draggable
- Implement using react-rnd or framer-motion
- Save/restore window positions in persistence layer
- Snap-to-grid functionality (optional enhancement)

**FR-1.2**: Minimization Protocol
- Add "Minimize" button to each HUD window
- Minimized windows collapse to 150px taskbar icon at screen bottom
- Taskbar icon displays real-time mini-visualization:
  - SystemMonitor: CPU % sparkline
  - MemoryScanner: Result count badge
  - PhreakingLab: Signal strength indicator
  - HexEditor: Current address
- Click taskbar icon to restore window

**FR-1.3**: Z-Index Layering
- Implement WindowManager context/service
- Focused window gets zIndex: 2000
- Clicking any window brings it to focus
- ESP Overlay hard-coded to zIndex: 9999 with pointer-events: none
- Agent Interdiction screen uses zIndex: 10000 for absolute foreground

**FR-1.4**: Agent UI Correction
- Wrap Being Track (Crypto) code windows in CustomScrollbar component
- Set overflow-y: auto with visible scrollbar
- Ensure monospace font scales for 100% cipher/code visibility on 1080p displays
- Test on 1920x1080, 2560x1440, 3840x2160 resolutions

**FR-1.5**: Resizable Windows
- All HUDs should support resize handles
- Minimum size constraints prevent UI break
- Maximum size constraints prevent screen overflow

#### Non-Functional Requirements

**NFR-1.1**: Performance
- Window drag must maintain 60fps
- No stuttering during simultaneous operations (drag + game update)

**NFR-1.2**: Accessibility
- Keyboard shortcuts for minimize/restore (Alt+1 through Alt+9)
- Focus indicators for screen readers
- High-contrast mode support

**NFR-1.3**: Visual Design
- Windows have consistent header styling
- Taskbar follows Matrix aesthetic (green/black)
- Minimize/restore animations (200ms duration)

### 2. Lena151 Audit - 100% Working Exploit Verification

**Priority**: CRITICAL  
**User Story**: As a developer, I need to verify all 40 side quests are mathematically correct and solvable.

#### Functional Requirements

**FR-2.1**: PE Factory Audit
- Cross-reference tutorials 1-40 with original Lena151 documentation
- Verify simulated PE memory contains exact opcodes for tutorials 21-35
- Tutorial 21 (Import Rebuilding) must have corrupted IAT requiring manual pointer correction
- Tutorial 23 (OEP Finding) must match unpacking scenarios

**FR-2.2**: Logic Validation
- Implement solveLevel() helper in sideQuestValidator.ts for each quest
- Verify quest objectives can ONLY be achieved via intended memory patch
- Detect "lucky guess" scenarios (e.g., toggling single boolean)
- Ensure multi-step quests require all steps

**FR-2.3**: Instruction Parity
- Compare "Voice of the Archivist" descriptions with Lena151 PDF documentation
- Ensure jargon is authentic to 90s-era scene (e.g., "OEP", "IAT", "stolen bytes")
- Verify memory offsets align with typical PE structure (0x400000 base)

**FR-2.4**: Manual Verification Protocol
- Developer must manually solve one quest from each tier:
  - Tier 1 (Quests 1-10): Basic cracking
  - Tier 2 (Quests 11-20): Unpacking/OEP
  - Tier 3 (Quests 21-30): IAT reconstruction
  - Tier 4 (Quests 31-40): Advanced anti-debug

**FR-2.5**: Math Accuracy for Buffer Overflows
- Audit levels 31-45 (Phase V: Source)
- Verify buffer overflow calculations:
  - EIP offset calculations
  - Bad character identification
  - Return address alignment
  - Stack canary bypass math
- Ensure Fuzzer outputs (EIP offset, BadChars) match levelValidator.ts requirements
- Cross-reference with real-world exploit techniques (Corelan tutorials, OSCP standards)

#### Non-Functional Requirements

**NFR-2.1**: Documentation
- Create validation report (CSV format) with pass/fail for each quest
- Document expected vs actual behavior for failed quests

### 3. QA Automation - Playwright God-Mode Speedrun Framework

**Priority**: HIGH  
**User Story**: As a developer, I need automated E2E tests to verify all levels are solvable.

#### Functional Requirements

**FR-3.1**: Framework Setup
- Add @playwright/test as devDependency
- Create /tests/exploits/ directory structure:
  ```
  /tests/
    /exploits/
      /phase1/ (levels 1-8)
      /phase2/ (levels 9-15)
      /phase3/ (levels 16-24)
      /phase4/ (levels 25-30)
      /phase5/ (levels 31-45)
    /side-quests/ (quests 1-40)
    /helpers/
      memory-scanner.helper.ts
      hex-editor.helper.ts
      exploit-workshop.helper.ts
  ```

**FR-3.2**: Automated Exploit Scripts
- Each level gets dedicated .spec.ts file:
  - Navigate to level (wait for load)
  - Automate Memory Scanner (page.fill('#scanner-input', '100'))
  - Patch memory address found
  - Assert Objective_Complete event triggers
- Use Page Object Model for reusable tool interactions

**FR-3.3**: Math Accuracy Audit
- For buffer overflow levels (31-45):
  - Verify Fuzzer output (EIP offset, BadChars)
  - Assert levelValidator.ts accepts solution
  - Compare against known exploit patterns
- Log all calculations for manual review

**FR-3.4**: Chaos Mode Testing
- Test PhreakingLab secret: Dial 800-424-9090 (Secret Service)
- Assert game transitions to Agent custody within 500ms
- Verify fbiopenup.mp3 plays
- Ensure no crashes or state corruption

**FR-3.5**: Side Quest Automation
- All 40 quests automated
- Each test starts with clean archiveMemory state
- Verify objective() function returns true after modification

**FR-3.6**: Test Execution & Reporting
- npm run test:speedrun runs all tests
- Generate HTML report with screenshots of failures
- CI/CD integration ready (GitHub Actions compatible)
- Target: 45/45 main levels + 40/40 side quests = 85/85 PASS

#### Non-Functional Requirements

**NFR-3.1**: Test Reliability
- Tests must be deterministic (no flaky tests)
- Use explicit waits (not implicit timeouts)
- Retry failed tests 2x before marking as fail

**NFR-3.2**: Performance
- Full test suite completes in <30 minutes
- Parallel execution for phases (max 4 parallel workers)

### 4. The Fun Factor - Easter Eggs & SIGINT Secrets

**Priority**: MEDIUM  
**User Story**: As a player, I want to discover hidden secrets that reward exploration and skill.

#### Functional Requirements

**FR-4.1**: The "Mentor" NPC
- PhreakingLab secret sequence: KP + 916 + 689 + 9123 + ST
- Unlocks private IRC channel #the_underground
- NPC "The_Mentor" gives 0-day hint string
- Hint provides significant advantage but doesn't auto-solve

**FR-4.2**: Memory Loot
- Inject "Flavor Text" strings in unused memory addresses (per level)
- Reading via HexEditor unlocks Codex Entries
- Topics: Phrack Magazine, The Cuckoo's Egg, Mitnick, Stoll, etc.
- 10 codex entries total (distributed across levels)

**FR-4.3**: Unlockable UI Themes
- Default: Matrix Green
- "Phosphor Green" theme: Unlock after completing Batch 2 (Levels 11-20)
- "Kernel Gold" theme: Unlock after completing Batch 5 (Levels 37-45)
- "Midnight Blue" theme: Complete all 40 side quests
- Theme switcher in settings menu

**FR-4.4**: Phreaking "Panic" Mechanic
- When in Archives + Watchdog Heat ≥95%
- Dial Mike Jones (281-330-8004) triggers Heat Reset
- Unique visual "glitch" animation (CRT distortion effect)
- Player feels like they "cheated" the system

**FR-4.5**: Sacramento Bridge Easter Egg
- Dial specific number in PhreakingLab
- Triggers IRC channel #the_underground visibility
- Contains historical phreaking lore

#### Non-Functional Requirements

**NFR-4.1**: Discoverability
- Secrets hinted at subtly (not obvious)
- Community-driven discovery encouraged
- Track discovery metrics (localStorage flag)

### 5. SRE Stability - Infinite State Persistence (IndexedDB)

**Priority**: HIGH  
**User Story**: As a player, I need my progress saved reliably, even for complex state like hex edits.

#### Functional Requirements

**FR-5.1**: Storage Migration
- Migrate from localStorage to IndexedDB
- Use 'idb' or 'dexie' library for abstraction
- Database schema:
  ```typescript
  interface GameStateDB {
    id: 'current';
    gameState: GameState;
    timestamp: number;
    version: string; // For future migrations
  }
  
  interface HexEditorHistory {
    levelId: number;
    edits: Array<{ address: string; oldValue: number; newValue: number }>;
    undoStack: any[];
    redoStack: any[];
  }
  ```

**FR-5.2**: Deep Snapshotting
- Capture undo/redo buffer for HexEditor
- Snapshot archiveMemory for side quests
- Save window positions (if FR-1.1 implemented)
- Compress large state objects (LZ4 algorithm)

**FR-5.3**: Cross-Session Persistence
- Agent Interdiction permanent unlocks persist across sessions
- Codex entries persist
- Theme selections persist
- Window layouts persist

**FR-5.4**: State Snapshot Management
- Auto-save every 30 seconds
- Manual save button (Ctrl+S)
- Cloud sync optional (future enhancement)

**FR-5.5**: Migration from localStorage
- On first load with IndexedDB, check for localStorage data
- Migrate existing progress automatically
- Display migration success notification

#### Non-Functional Requirements

**NFR-5.1**: Performance
- IndexedDB operations must not block UI (use web workers if needed)
- State save <100ms
- State load <200ms

**NFR-5.2**: Reliability
- Handle quota exceeded errors gracefully
- Implement state versioning for future schema changes
- Transaction-based writes (atomic updates)

### 6. IRC Enhancements - AI Tutor + Training Bots

**Priority**: MEDIUM  
**User Story**: As a player, I want offline training resources and AI guidance integrated into IRC for immersive learning.

#### Functional Requirements

**FR-6.1**: AI Tutor Integration (Overfien & Vulgar)
- Embed AI tutor NPCs in IRC channels: Overfien, Vulgar
- AI provides 0-day hints for current level based on:
  - Attempt history (scannedAddresses, modifiedKeys)
  - Time stuck on level
  - Incorrect attempts
- Hints escalate in specificity (progressive hinting)
- Never auto-solve; always educational

**FR-6.2**: Channel Bot Framework
- Create bot system for IRC channels
- Bots post training content (not hints) periodically
- Bot personas match channel theme:
  - #binary: elfmaster (ELF format lessons)
  - #exploit: AlephOne (stack smashing theory)
  - #crypto: Schneier (cryptography fundamentals)
  - #phreaking: Joybubbles (phone system history)

**FR-6.3**: Offline Training Mode
- Bots have pre-scripted lessons (1000+ messages total)
- Lessons triggered by:
  - Time-based (every 5 minutes)
  - Keyword-based (user types "help buffer overflow")
  - Level-based (entering Phase V triggers ROP lessons)

**FR-6.4**: Bot Content Categories
- **#binary**: ELF structures, PE format, Mach-O
- **#exploit**: Stack/heap overflows, ROP, shellcode
- **#crypto**: XOR, AES, padding oracles, ECB detection
- **#phreaking**: Blue box, red box, DTMF, SS7
- **#forensics**: Memory forensics, NTFS artifacts, timeline analysis

**FR-6.5**: AI Tutor Personality
- Overfien: Aggressive, vulgar, 90s hacker culture
- Vulgar: Sarcastic but helpful, mocks mistakes
- Both provide accurate technical info wrapped in character

**FR-6.6**: Bot Interaction
- User can @ mention bots: "@elfmaster explain GOT"
- Bots respond with educational content (not just pre-canned)
- Use AI to generate contextual responses (Gemini API)

#### Non-Functional Requirements

**NFR-6.1**: Content Quality
- All bot lessons technically accurate
- Cross-reference with authoritative sources (Phrack, Corelan, Cryptopals)
- No misleading information

**NFR-6.2**: Performance
- Bot messages don't spam (rate limit: 1 message per 60 seconds per bot)
- AI responses <3 seconds latency

### 7. Batch 21-25 Priority (Lena151 Focus)

**Priority**: IMMEDIATE  
**User Story**: As a developer, I need Lena151 levels 21-25 verified and enhanced FIRST before proceeding.

#### Functional Requirements

**FR-7.1**: Levels 21-25 Specific Audit
- Level 21: Import Rebuilding - verify IAT corruption mechanics
- Level 22: OEP Finding - verify unpacking simulation
- Level 23: Stolen Bytes - verify code reconstruction logic
- Level 24: TLS Callbacks - verify anti-debug simulation
- Level 25: Code Virtualization - verify VM detection

**FR-7.2**: WindowManager Dependency
- FR-7.1 cannot be fully tested until FR-1.1-1.5 complete
- HUD occlusion may hide critical UI elements

**FR-7.3**: Iterative Gatekeeping
- Complete Batch 21-25
- Generate System Status Report
- Verify Playwright tests for Levels 1-20 (FR-3.5) are 100% successful
- STOP and wait for approval before Batch 26-30

## Technical Specifications (High-Level)

### New Dependencies
- **react-rnd** (^10.4.1) OR **framer-motion** (^11.0.0): Window dragging
- **@playwright/test** (^1.40.0): E2E testing
- **idb** (^8.0.0) OR **dexie** (^3.2.0): IndexedDB wrapper

### Architecture Changes
- New Context: WindowManagerContext (window positions, z-index, focus)
- New Service: PersistenceService (IndexedDB operations)
- New Directory: /tests/exploits/ (Playwright tests)
- Enhanced: sideQuestValidator.ts (solveLevel() per quest)
- Enhanced: IRCClient.tsx (bot framework, AI integration)

### Data Model Changes
```typescript
// WindowManager state
interface WindowState {
  id: string; // 'memory-scanner', 'hex-editor', etc.
  position: { x: number; y: number };
  size: { width: number; height: number };
  isMinimized: boolean;
  zIndex: number;
  isVisible: boolean;
}

// IndexedDB schema
interface GameStateSnapshot {
  id: 'current' | string; // Support multiple saves
  gameState: GameState;
  windowStates: WindowState[];
  hexEditorHistory: HexEditHistory;
  timestamp: number;
  version: string;
}

// IRC Bot schema
interface IRCBot {
  name: string;
  channel: string;
  personality: string;
  lessons: Lesson[];
  triggerRules: TriggerRule[];
}

interface Lesson {
  id: string;
  topic: string;
  content: string;
  requiredLevel?: number;
}
```

## Acceptance Criteria

### For Each Feature
1. **UI/UX (FR-1.x)**: Open 5 HUDs, drag across screen, minimize 3, restore 1, verify Agent screen override
2. **Lena151 Audit (FR-2.x)**: Manually solve 1 quest per tier, automated validator passes all 40
3. **Playwright (FR-3.x)**: npm run test:speedrun shows 85/85 PASS
4. **Easter Eggs (FR-4.x)**: Discover Mentor NPC, unlock #the_underground, unlock all themes
5. **IndexedDB (FR-5.x)**: Make 3 hex edits, close browser, reopen, verify edits persist
6. **IRC Bots (FR-6.x)**: Join #binary, see elfmaster post lesson, @mention works

## Out of Scope (Future Enhancements)
- Cloud save sync
- Multiplayer/leaderboard
- VR/AR mode
- Mobile port
- Localization (non-English)
- Modding API

## Success Metrics
- **Completability**: 100% of levels solvable via automation (Playwright)
- **Usability**: <2 user complaints about HUD occlusion per 100 sessions
- **Engagement**: 50% of players discover at least 1 easter egg
- **Reliability**: 0 critical bugs in persistence (no lost progress)
- **Educational**: 80% of IRC bot lessons rated "helpful" by players

## Risk Assessment

| Risk | Impact | Likelihood | Mitigation |
|------|--------|------------|------------|
| Playwright tests are flaky | High | Medium | Use explicit waits, deterministic state |
| IndexedDB quota exceeded | Medium | Low | Implement compression, warn user |
| Window dragging causes lag | High | Low | Use RAF throttling, GPU acceleration |
| IRC bots spam/annoy players | Medium | Medium | Rate limiting, toggle on/off |
| Lena151 math errors not caught | Critical | Medium | Manual + automated verification |

## Timeline Estimate (Not Binding)
- **Phase 1**: UI/UX (FR-1.x) - 3-5 days
- **Phase 2**: Lena151 Audit (FR-2.x) - 2-3 days
- **Phase 3**: Playwright (FR-3.x) - 4-6 days
- **Phase 4**: Easter Eggs (FR-4.x) - 1-2 days
- **Phase 5**: IndexedDB (FR-5.x) - 2-3 days
- **Phase 6**: IRC Enhancements (FR-6.x) - 3-4 days

**Total**: 15-23 days (aggressive estimate for experienced developer)

## Appendix A: Reference Materials
- Lena151 Tutorials: Original PDF documentation
- Corelan Exploit Writing: Buffer overflow math
- Cryptopals Challenges: Crypto lab verification
- Phrack Magazine: IRC bot content source
- OSCP PWK: Exploitation techniques

## Appendix B: Key Assumptions
1. User has access to Lena151 original documentation
2. Developer is familiar with React, TypeScript, Playwright
3. Google Gemini API key available for AI tutor
4. Target resolution is 1920x1080 minimum
5. Modern browser (Chrome 100+, Firefox 100+)
