# Full Playthrough Testing Checklist

**Server running at**: http://localhost:3000/

## Pre-Testing Setup
- [ ] Clear browser cache and localStorage
- [ ] Open browser DevTools (F12) to monitor console for errors
- [ ] Verify game loads without errors
- [ ] Verify Matrix background effects are visible
- [ ] Verify cyberpunk color scheme (cyan/magenta/yellow accents)

---

## Phase I: Awakening (Levels 1-8) - Memory Fundamentals

### Level 1: First Byte
- [ ] Read level description and objective
- [ ] Try scanning without reading (should fail or give hint)
- [ ] Scan memory address 0x401000
- [ ] Verify value is visible in Memory Scanner
- [ ] Try incorrect value modification (should reject with feedback)
- [ ] Modify to correct value (42)
- [ ] Verify level completion with success animation
- [ ] Check progressive hints appear after 60s if stuck
- [ ] Confirm can't just guess without understanding

**Educational Objective**: Understanding memory addresses and values

---

### Level 2: Variable Hunt
- [ ] Read level description (memory-based, not movement)
- [ ] Use Memory Scanner to find player's health variable
- [ ] Scan for initial health value
- [ ] Modify health to required value
- [ ] Verify level completion
- [ ] Confirm movement alone doesn't complete level

**Educational Objective**: Finding and modifying variables in memory

---

### Level 3: Ammo Scan
- [ ] Read level description
- [ ] Fire weapon to reduce ammo
- [ ] Use Memory Scanner to find ammo address
- [ ] Scan for decreased value
- [ ] Set ammo to 999
- [ ] Verify level completion

**Educational Objective**: Using scan-and-rescan to isolate variables

---

### Level 4: Boolean Flip
- [ ] Read level description
- [ ] Locate door lock boolean in memory
- [ ] Understand true/false representation (0/1)
- [ ] Flip boolean to unlock door
- [ ] Verify level completion

**Educational Objective**: Understanding boolean values in memory

---

### Level 5: String Patch
- [ ] Read level description
- [ ] Find username string in memory
- [ ] Use Hex Editor to view/modify string bytes
- [ ] Change username to "admin"
- [ ] Verify level completion

**Educational Objective**: String representation in memory (ASCII/UTF-8)

---

### Level 6: NOP Sled
- [ ] Read level description
- [ ] Locate security check in memory
- [ ] Understand NOP instruction (0x90)
- [ ] Replace check instructions with NOPs
- [ ] Verify level completion

**Educational Objective**: Assembly instruction patching

---

### Level 7: Pointer Chain
- [ ] Read level description
- [ ] Follow pointer chain through multiple levels
- [ ] Dereference each pointer to find next address
- [ ] Reach final value
- [ ] Verify level completion

**Educational Objective**: Understanding pointers and dereferencing

---

### Level 8: Conveyor Sort
- [ ] Read level description
- [ ] Observe conveyor belt labels and routing
- [ ] Verify visual clarity (fixed labels)
- [ ] Sort memory blocks correctly
- [ ] Verify level completion

**Educational Objective**: Memory organization and sorting

---

## Phase II: Construct (Levels 9-15) - Memory Structures & Pointers

### Level 9: Stack Push/Pop
- [ ] Verify stack visualization appears in UI
- [ ] Push values onto stack
- [ ] Pop values from stack
- [ ] Observe LIFO (Last In First Out) behavior
- [ ] Complete stack manipulation challenge
- [ ] Verify level completion

**Educational Objective**: Stack data structure mechanics

---

### Level 10: Heap Clear
- [ ] Verify heap visualization appears in UI
- [ ] Observe heap memory blocks
- [ ] Use heap clearing mechanics
- [ ] Complete heap management challenge
- [ ] Verify level completion

**Educational Objective**: Heap memory management

---

### Levels 11-15: Pointer Chains & Advanced Structures
- [ ] Level 11: Multi-level pointer dereferencing
- [ ] Level 12: Mutex/lock manipulation
- [ ] Level 13: Network packet sniffing concepts
- [ ] Level 14: Complex data structures
- [ ] Level 15: Advanced pointer challenges
- [ ] Verify progressive hints work for each level
- [ ] Verify failure feedback is specific and educational

---

## Phase III: Glitch (Levels 16-24) - Control Flow & Logic Hijacking

### Level 16: ASM Patching
- [ ] Open ExploitWorkshop > Debugger tab
- [ ] Locate target instruction
- [ ] Patch with NOP or JMP
- [ ] Verify control flow changes
- [ ] Complete level

**Educational Objective**: Assembly instruction modification

---

### Level 17: Function Hooking
- [ ] Use ExploitWorkshop > Source tab
- [ ] Identify function to hook
- [ ] Create hook to redirect execution
- [ ] Verify hook works
- [ ] Complete level

**Educational Objective**: Function interception techniques

---

### Level 18: Trampoline
- [ ] Read trampoline concept description
- [ ] Create trampoline to preserve original function
- [ ] Add custom code before/after original
- [ ] Verify trampoline works
- [ ] Complete level

**Educational Objective**: Advanced hooking with trampolines

---

### Level 19: Jump Table Repair
- [ ] Locate corrupted jump table
- [ ] Understand jump table structure
- [ ] Repair entries to correct addresses
- [ ] Verify control flow restored
- [ ] Complete level

**Educational Objective**: Jump table structures

---

### Level 20: Opaque Predicates
- [ ] Identify opaque predicates (always true/false)
- [ ] Simplify control flow
- [ ] Remove redundant checks
- [ ] Complete level

**Educational Objective**: Code obfuscation recognition

---

### Levels 21-24: Advanced Logic Challenges
- [ ] Level 21: XOR constraint solving
- [ ] Level 22: Multi-stage validation bypass
- [ ] Level 23: Algorithm reversing
- [ ] Level 24: Checksum evasion
- [ ] Verify ExploitWorkshop integration hints appear
- [ ] Verify tool references in descriptions are accurate

---

## Phase IV: Agents (Levels 25-30) - Anti-Cheat & Evasion

### Level 25: Watchdog/Persistence
- [ ] Use ScriptTerminal for automation
- [ ] Create persistent memory modifications
- [ ] Bypass watchdog that resets values
- [ ] Complete level

**Educational Objective**: Automation and persistence

---

### Level 26: Anti-Debug (RDTSC)
- [ ] Read RDTSC timing description
- [ ] Understand timing-based detection
- [ ] Use techniques to evade timing checks
- [ ] Complete level

**Educational Objective**: Anti-debugging techniques

---

### Level 27: Multi-Layered Defense
- [ ] Bypass integrity checks
- [ ] Bypass anti-debug simultaneously
- [ ] Coordinate multiple attack vectors
- [ ] Complete level

**Educational Objective**: Multi-vector exploitation

---

### Level 28: ASLR Concepts
- [ ] Understand base-relative addressing
- [ ] Calculate addresses with ASLR
- [ ] Use dynamic address resolution
- [ ] Complete level

**Educational Objective**: ASLR and memory randomization

---

### Level 29: Lua Scripting Automation
- [ ] Write Lua script in ScriptTerminal
- [ ] Automate complex memory operations
- [ ] Execute script to complete challenge
- [ ] Complete level

**Educational Objective**: Scripting for automation

---

### Level 30: Boss Level (All Defensive Systems)
- [ ] Combine all techniques from levels 25-29
- [ ] Defeat multi-layered defense system
- [ ] Use automation where appropriate
- [ ] Complete level

**Educational Objective**: Integration of all evasion techniques

---

## Phase V: Source (Levels 31-45) - Binary Exploitation & Ring 0

### Level 31: Buffer Overflow
- [ ] Identify buffer overflow vulnerability
- [ ] Craft input to overflow buffer
- [ ] Observe memory corruption
- [ ] Complete level

**Educational Objective**: Stack buffer overflow basics

---

### Level 32: EIP Hijacking
- [ ] Use buffer overflow to overwrite EIP
- [ ] Control instruction pointer
- [ ] Redirect execution flow
- [ ] Complete level

**Educational Objective**: Return address overwriting

---

### Level 33: Shellcode Execution
- [ ] Inject shellcode into memory
- [ ] Point EIP to shellcode
- [ ] Execute custom code
- [ ] Complete level

**Educational Objective**: Shellcode injection

---

### Level 34: ret2libc
- [ ] Bypass NX/DEP protections
- [ ] Use return-to-libc technique
- [ ] Chain function calls
- [ ] Complete level

**Educational Objective**: Code reuse attacks

---

### Level 35: Information Leak
- [ ] Exploit info leak vulnerability
- [ ] Discover addresses for ASLR bypass
- [ ] Use leaked info in exploitation
- [ ] Complete level

**Educational Objective**: Memory disclosure

---

### Levels 36-40: Advanced Exploitation
- [ ] Level 36: Stack canary bypass
- [ ] Level 37: ROP chain construction
- [ ] Level 38: Use-after-free
- [ ] Level 39: Double free
- [ ] Level 40: Integer overflow
- [ ] Verify progressive hints guide exploitation steps
- [ ] Verify failure feedback explains exploitation mistakes

---

### Levels 41-44: Expert Techniques
- [ ] Level 41: Format string exploitation
- [ ] Level 42: Stack pivot
- [ ] Level 43: FULL RELRO bypass
- [ ] Level 44: Kernel exploitation
- [ ] Verify technical descriptions are accurate
- [ ] Verify tools integration is seamless

---

### Level 45: Final Challenge
- [ ] Combine all exploitation techniques
- [ ] Leak addresses
- [ ] Bypass canary
- [ ] Build ROP chain
- [ ] Gain admin access
- [ ] Complete final level
- [ ] Verify end-game sequence

**Educational Objective**: Full exploitation chain

---

## Side Quests Testing (40 Total - Test 10 Random)

### Opening Archive Window
- [ ] Click on Archive icon in toolbar
- [ ] Verify Archive Window opens
- [ ] Verify UI renders correctly
- [ ] Verify cyberpunk styling

### Navigation Testing
- [ ] Verify current quest displays (should start at 0)
- [ ] Click "Next Quest" button multiple times
- [ ] Verify quest cycles 0-39 correctly
- [ ] Click "Previous Quest" button
- [ ] Verify cycling works in reverse
- [ ] Test wrapping (39 → 0, 0 → 39)

### Random Quest Selection (10 quests)

**Quest #5**: tut5.exe - Easy Ascii Patcher
- [ ] Read quest description
- [ ] Scan archive memory (0x900000+)
- [ ] Modify required memory location
- [ ] Verify objective completion
- [ ] Quest should mark as complete

**Quest #12**: tut12.exe - Peeping Inside
- [ ] Complete quest objective
- [ ] Verify completion tracking

**Quest #18**: tut18.exe - OllyDbg / FPU
- [ ] Complete quest objective
- [ ] Verify completion tracking

**Quest #23**: tut23.exe - API Calls
- [ ] Complete quest objective
- [ ] Verify completion tracking

**Quest #27**: tut27.exe - Misusing Structures
- [ ] Complete quest objective
- [ ] Verify completion tracking

**Quest #31**: tut31.exe - Anti-debuggers #1
- [ ] Complete quest objective
- [ ] Verify completion tracking

**Quest #35**: tut35.exe - Ring3 to Ring0
- [ ] Complete quest objective
- [ ] Verify completion tracking

**Quest #38**: tut38.exe - Crackme #7
- [ ] Complete quest objective
- [ ] Verify completion tracking

**Quest #40**: tut40.exe - Function Pointers #5
- [ ] Complete quest objective
- [ ] Verify completion tracking

**Quest #15**: tut15.exe - Generic Unpacker
- [ ] Complete quest objective
- [ ] Verify completion tracking

---

## Agent Interdiction Testing

### Trigger Interdiction
- [ ] Open Archive Window
- [ ] Stay in Archive for 60+ seconds
- [ ] Verify Agent Interdiction modal appears
- [ ] Verify "SYSTEM TRACE DETECTED" message
- [ ] Verify cyberpunk styling on modal

### Phreaking Lab Testing
- [ ] Click "Phreaking Lab" button in interdiction modal
- [ ] Verify Phreaking Lab window opens
- [ ] Verify three objectives appear:
  - ANI Discovery (scan 0x800000)
  - Operator Redirect (modify 0x800004)
  - Blue Box Signal (set 0x800008)

### Complete Phreaking Lab
- [ ] Complete ANI Discovery objective
- [ ] Complete Operator Redirect objective
- [ ] Complete Blue Box Signal objective
- [ ] Verify all three show as complete
- [ ] Click "Complete Bypass" button
- [ ] Verify Phreaking Lab closes
- [ ] Verify Agent Interdiction modal closes
- [ ] Verify trace timer resets (can use Archive again)

---

## Easter Eggs Testing

### Konami Code
- [ ] On main menu, enter: ↑ ↑ ↓ ↓ ← → ← → B A
- [ ] Verify easter egg activates
- [ ] Verify special message or effect appears

### Basement
- [ ] Navigate to basement area (if accessible)
- [ ] Verify easter egg content
- [ ] Document what's there

### Ghost Mode
- [ ] Trigger ghost mode (method TBD from code)
- [ ] Verify special behavior
- [ ] Document functionality

---

## System Integration Testing

### Memory Scanner
- [ ] Open Memory Scanner from toolbar
- [ ] Scan for various value types (int, float, string)
- [ ] Verify results display correctly
- [ ] Verify highlighting of found addresses
- [ ] Verify filter/search functionality

### Hex Editor
- [ ] Open Hex Editor from toolbar
- [ ] Navigate to specific memory address
- [ ] View hex representation
- [ ] Edit bytes directly
- [ ] Verify changes reflect in memory

### Memory Editor
- [ ] Open Memory Editor from toolbar
- [ ] Edit memory values
- [ ] Verify immediate updates
- [ ] Verify undo/redo if available

### Exploit Workshop
- [ ] Open Exploit Workshop
- [ ] Navigate between tabs: Debugger, Source, Pointer
- [ ] Verify each tab displays relevant information
- [ ] Test debugging features
- [ ] Test source code analysis features

### Script Terminal
- [ ] Open Script Terminal
- [ ] Write simple Lua script
- [ ] Execute script
- [ ] Verify script output
- [ ] Verify memory modifications from script

### System Monitor
- [ ] Open System Monitor
- [ ] Verify real-time stats display
- [ ] Monitor performance during gameplay
- [ ] Check for memory leaks over extended play

### AI Tutor
- [ ] Open AI Tutor
- [ ] Ask for hint on current level
- [ ] Verify contextual response based on attemptHistory
- [ ] Verify tutor references current level's concept
- [ ] Verify educational tone (not just giving answer)

---

## Performance Testing

### Metrics to Monitor
- [ ] FPS: Should maintain ~60fps during gameplay
- [ ] Memory: Should stay under 200MB
- [ ] Load times: Levels should load in <2s
- [ ] No memory leaks over 30+ minute session
- [ ] Smooth animations and transitions

### Browser Console
- [ ] Check for JavaScript errors
- [ ] Check for React warnings
- [ ] Check for performance warnings
- [ ] Document any issues found

---

## Visual Quality Testing

### Cyberpunk Aesthetic
- [ ] Verify neon color palette (cyan, magenta, yellow)
- [ ] Verify Matrix-style background effects
- [ ] Verify particle systems work smoothly
- [ ] Verify glowing effects on UI elements
- [ ] Verify glitch transitions between levels
- [ ] Verify scanline effects
- [ ] Verify chromatic aberration effects

### UI Consistency
- [ ] All windows follow same design language
- [ ] Typography is consistent
- [ ] Button styles are consistent
- [ ] Tool windows have themed colors
- [ ] No visual clutter or broken layouts

### Animations
- [ ] Level completion animations smooth
- [ ] Portal animations smooth
- [ ] Particle effects performant
- [ ] Transitions don't lag
- [ ] No jarring visual jumps

---

## Accessibility & Usability

### Learning Clarity
- [ ] Every level has clear objective
- [ ] Hints are helpful without giving answers
- [ ] Failure feedback is educational
- [ ] Progressive difficulty is apparent
- [ ] No "guess and check" required

### UI/UX
- [ ] All tools are accessible from toolbar
- [ ] Windows can be moved/resized (if applicable)
- [ ] Controls are responsive
- [ ] No softlocks or unwinnable states
- [ ] Can exit any screen cleanly

---

## Issue Documentation

### Critical Issues (Blockers)
1. [Issue description]
2. [Issue description]

### Major Issues (Significant impact)
1. [Issue description]
2. [Issue description]

### Minor Issues (Polish)
1. [Issue description]
2. [Issue description]

### Suggestions
1. [Improvement suggestion]
2. [Improvement suggestion]

---

## Final Verification

- [ ] All 45 main levels are completable
- [ ] All tested side quests work correctly
- [ ] Agent Interdiction triggers and completes
- [ ] Phreaking Lab fully functional
- [ ] Easter eggs work as intended
- [ ] All tools functional and integrated
- [ ] Performance is acceptable
- [ ] Visual quality is consistent
- [ ] No critical bugs found
- [ ] Game is ready for user testing

---

**Testing Completed By**: _________________
**Date**: _________________
**Total Time Spent**: _________________
**Overall Assessment**: _________________
