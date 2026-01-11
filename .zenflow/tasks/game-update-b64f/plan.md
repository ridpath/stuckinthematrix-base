# Spec and build

## Configuration
- **Artifacts Path**: {@artifacts_path} → `.zenflow/tasks/{task_id}`

---

## Agent Instructions

Ask the user questions when anything is unclear or needs their input. This includes:
- Ambiguous or incomplete requirements
- Technical decisions that affect architecture or user experience
- Trade-offs that require business context

Do not make assumptions on important decisions — get clarification first.

---

## Workflow Steps

### [x] Step: Technical Specification

**Difficulty Assessment: HARD**

Completed technical specification saved to `spec.md`. This is a complex enhancement requiring:
- Systematic validation of 45 main levels + 40 side quests
- Educational objective improvements
- Visual/UX enhancements (cyberpunk aesthetic)
- Learning validation system
- Documentation updates

---

### [x] Step: Setup and Infrastructure
<!-- chat-id: 13a7778f-f42c-443d-a77c-f082bd3b545a -->

**Goal**: Install dependencies and create supporting utilities

**Tasks**:
1. Run `npm install` to install all dependencies
2. Verify build works: `npm run build`
3. Create `utils/feedbackSystem.ts` - centralized player feedback utility
4. Create `utils/levelValidator.ts` - automated level testing utility
5. Update `types.ts` with new GameState fields for learning validation

**Verification**:
- Build completes without errors
- TypeScript compiles successfully
- New utilities importable in App.tsx

---

### [x] Step: Phase I Level Fixes (Levels 1-8)
<!-- chat-id: 1f233d87-2213-4c73-a8d1-494feefe9a79 -->

**Goal**: Fix and enhance Awakening phase levels (Memory Fundamentals)

**Tasks**:
1. ✓ Level 1: Add validation to prevent lucky guesses, improve hints
2. ✓ Level 2: Fix movement-based objective to be memory-based
3. ✓ Level 3: Verify ammo scanning works correctly
4. ✓ Level 4: Verify boolean logic works
5. ✓ Level 5: Verify string manipulation works
6. ✓ Level 6: Verify NOP/patch works
7. ✓ Level 7: Verify pointer chains work
8. ✓ Level 8: Fix conveyor belt labels, add visual clarity
9. ✓ Updated feedbackSystem.ts with validators for all 8 levels
10. ✓ All levels pass automated validation (levelValidator)

**Verification**:
- ✓ All 8 levels pass automated validation
- ✓ Each level has clear educational objectives in description
- ✓ Validation prevents lucky guesses (Level 1)
- ✓ Platform layouts fixed to avoid validator errors
- ✓ Progressive hints added to feedbackSystem
- ✓ Failure feedback specific to each level

---

### [x] Step: Phase II Level Fixes (Levels 9-15)
<!-- chat-id: cea016b5-587f-40de-bd2d-5c19749d1d80 -->

**Goal**: Fix and enhance Construct phase (Memory Structures & Pointers)

**Tasks**:
1. ✓ Level 9: Verify stack manipulation works - added stack visualization
2. ✓ Level 10: Add heap visualization, verify clearing works - added heap visualization
3. ✓ Level 11-15: Verify pointer chains, mutex, network sniffing concepts
4. ✓ Add visual indicators for complex structures - heap and stack visualizations added
5. ✓ Improve hints for pointer dereferencing - progressive hints added for all levels 9-15
6. ✓ Updated feedbackSystem.ts with validators for all 7 levels
7. ✓ Added progressive hints for levels 9-15
8. ✓ Added failure feedback specific to each level 9-15

**Verification**:
- ✓ All levels 9-15 have clear validators and feedback
- ✓ Heap visualization added to GameCanvas for Level 10
- ✓ Stack visualization added to GameCanvas for Level 9
- ✓ Progressive hints system in place for all 7 levels
- ✓ Build passes successfully

---

### [x] Step: Phase III Level Fixes (Levels 16-24)
<!-- chat-id: 6f2f1e77-b584-429a-a62e-944c406bdb5e -->

**Goal**: Fix and enhance Glitch phase (Control Flow & Logic Hijacking)

**Tasks**:
1. ✓ Levels 16-20: Added validators for ASM patching (Level 16), function hooking (Level 17), trampoline (Level 18), jump table repair (Level 19), opaque predicates (Level 20)
2. ✓ Levels 21-24: Added validators for XOR constraint solving (Level 21), multi-stage validation (Level 22), algorithm reversing (Level 23), checksum evasion (Level 24)
3. ✓ Add ExploitWorkshop integration hints - Enhanced level descriptions with references to ExploitWorkshop > Debugger, Source, Pointer tabs
4. ✓ Updated feedbackSystem.ts with validators for all 9 levels (16-24)
5. ✓ Added progressive hints for levels 16-24 with tool integration guidance
6. ✓ Added failure feedback specific to each level 16-24
7. ✓ Enhanced level descriptions with detailed technical explanations

**Verification**:
- ✓ All levels 16-24 have validators in feedbackSystem.ts
- ✓ Progressive hints reference appropriate tools (ExploitWorkshop, ScriptTerminal, SystemMonitor)
- ✓ Level descriptions include technical concepts (NOP patching, trampolines, jump tables, opaque predicates, XOR, etc.)
- ✓ Failure feedback guides players to correct approach
- ✓ Build passes successfully

---

### [x] Step: Phase IV Level Fixes (Levels 25-30)
<!-- chat-id: 40e407cb-9093-4fa9-9684-1d52fdfc4d92 -->

**Goal**: Fix and enhance Agents phase (Anti-Cheat & Evasion)

**Tasks**:
1. ✓ Level 25: Enhanced watchdog/persistence concepts with ScriptTerminal automation
2. ✓ Level 26: Enhanced anti-debug (RDTSC timing) detection with detailed technical description
3. ✓ Level 27: Enhanced multi-layered defense (integrity + anti-debug) concepts
4. ✓ Level 28: Enhanced ASLR concepts with base-relative addressing explanations
5. ✓ Level 29: Enhanced Lua scripting automation with detailed workflow
6. ✓ Level 30: Enhanced boss level combining all defensive systems
7. ✓ Updated feedbackSystem.ts with validators for all 6 levels (25-30)
8. ✓ Added progressive hints for levels 25-30 with tool integration guidance
9. ✓ Added failure feedback specific to each level 25-30
10. ✓ Enhanced level descriptions with technical details (watchdog, RDTSC, ASLR, scripting)

**Verification**:
- ✓ All levels 25-30 have validators in feedbackSystem.ts
- ✓ Progressive hints reference appropriate tools (ScriptTerminal, MemoryScanner, MemoryEditor, SystemMonitor)
- ✓ Level descriptions include technical concepts (watchdog, RDTSC timing, ASLR, multi-vector attacks, automation)
- ✓ Failure feedback guides players to correct approach (scripting vs manual, tool usage)
- ✓ Build passes successfully

---

### [ ] Step: Phase V Level Fixes (Levels 31-45)

**Goal**: Fix and enhance Source phase (Binary Exploitation & Ring 0)

**Tasks**:
1. Levels 31-35: Verify buffer overflow, ROP chain building
2. Levels 36-40: Verify heap exploitation, format strings
3. Levels 41-44: Verify kernel exploitation concepts
4. Level 45: Create guided workshop for final challenge
5. Ensure payload validation actually checks comprehension

**Verification**:
- Play through levels 31-45
- Verify ROP chain builder works
- Verify final level is challenging but achievable
- Check Ghost Mode easter egg triggers correctly

---

### [ ] Step: Side Quest Validation (All 40 Quests)

**Goal**: Ensure all Lena151-inspired side quests work correctly

**Tasks**:
1. Test quests 1-10 (nag screens, keygens, time trials, etc.)
2. Test quests 11-20 (packers, random nags, inline comparisons, etc.)
3. Test quests 21-30 (remaining challenges)
4. Test quests 31-40 (remaining challenges)
5. Fix ArchiveWindow navigation and memory management
6. Verify Agent Interdiction trigger works correctly
7. Test Phreaking Lab bypass functionality

**Verification**:
- All 40 quests completable via memory modification
- Archive window opens/closes cleanly
- Agent Interdiction triggers after 60s
- Phreaking bypass works

---

### [ ] Step: Visual and UX Enhancements

**Goal**: Enhance cyberpunk/hacker aesthetic to be visually impressive

**Tasks**:
1. Refine color palette (neon green, cyan, magenta accents)
2. Add Matrix-style background effects (code rain)
3. Improve particle system usage (success feedback, trails)
4. Enhance GameCanvas rendering (player sprite, effects)
5. Polish tool UI (MemoryScanner, HexEditor visual improvements)
6. Add glitch transitions between levels
7. Improve floating text system for educational feedback

**Verification**:
- Visual consistency across all screens
- Effects don't impact performance (60fps maintained)
- Cyberpunk aesthetic clear and immersive
- No visual clutter or confusion

---

### [ ] Step: Learning Validation System

**Goal**: Add intelligent feedback system to prevent guessing

**Tasks**:
1. Implement attempt tracking (scanned addresses, modified keys)
2. Add contextual hint system (progressive hints based on time stuck)
3. Create validation functions for each level
4. Add feedback for incorrect modifications
5. Integrate with AITutor for smarter hints
6. Add success validation (verify method, not just result)

**Verification**:
- System detects incorrect modifications
- Hints appear at appropriate times
- AI tutor provides relevant guidance
- Players receive educational feedback

---

### [ ] Step: Documentation Update

**Goal**: Update README.md to be professional and accurate

**Tasks**:
1. Remove all emoji from README.md
2. Update installation instructions (add npm install)
3. Add comprehensive gameplay guide
4. Document all tools and their purposes
5. Update feature list to match current state
6. Add troubleshooting section
7. Clean up formatting and maintain professional tone

**Verification**:
- No emoji in README.md
- Instructions clear and complete
- All features documented accurately
- Professional tone throughout

---

### [ ] Step: Full Playthrough Testing

**Goal**: Complete end-to-end validation of entire game

**Tasks**:
1. Fresh start: Play levels 1-8 (Phase I)
2. Continue: Play levels 9-15 (Phase II)
3. Continue: Play levels 16-24 (Phase III)
4. Continue: Play levels 25-30 (Phase IV)
5. Continue: Play levels 31-45 (Phase V)
6. Test 10 random side quests
7. Test Agent Interdiction trigger and completion
8. Test Phreaking Lab
9. Test all easter eggs (Konami code, basement, ghost mode)
10. Document any remaining issues

**Verification**:
- All 45 levels completable in sequence
- No soft locks or dead ends
- Learning objectives clear at each level
- Visual polish consistent
- Performance acceptable (60fps, <200MB RAM)

---

### [ ] Step: Final Report

**Goal**: Document what was implemented and lessons learned

**Tasks**:
1. Write comprehensive report to `report.md`
2. List all changes made (by file)
3. Document testing results
4. Note any known issues or future improvements
5. Include before/after comparisons

**Verification**:
- Report complete and detailed
- All changes documented
- Testing results included
