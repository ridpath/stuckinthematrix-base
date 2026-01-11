# Quick Start Guide

## How to Play - The Basics

**Game URL**: http://localhost:3000/

### Your Mission
Learn real memory hacking and binary exploitation by solving 45 progressively challenging levels + 40 side quests.

---

## Tools at Your Disposal

| Tool | Hotkey | Use For | When to Use |
|------|--------|---------|-------------|
| **Memory Scanner** | Toolbar | Find addresses by scanning values | Levels 1-10, side quests |
| **Hex Editor** | Toolbar | View/edit raw memory bytes | Strings, ASM patching |
| **Memory Editor** | Toolbar | Direct value modification | Quick changes |
| **Exploit Workshop** | Toolbar | ASM debug, source analysis, pointers | Levels 16-45 |
| **Script Terminal** | Toolbar | Lua automation | Levels 25-30, complex tasks |
| **System Monitor** | Toolbar | Track memory/CPU/events | Performance analysis |
| **AI Tutor** | Toolbar | Contextual hints | When stuck |
| **Archive Window** | Toolbar | Access side quests | Lena151 challenges |

---

## The Learning Path

### Phase I: Awakening (Levels 1-8)
**You learn**: Memory fundamentals
**Tools**: Memory Scanner, Memory Editor
**Key concept**: See memory as data you can change

**Quick wins**:
- Level 1: Scan health, take damage, rescan, modify
- Level 4: Flip boolean (0→1)
- Level 5: Change string to "admin"

---

### Phase II: Construct (Levels 9-15)
**You learn**: Data structures
**Tools**: Memory Editor, System Monitor
**Key concept**: Memory is organized (stack, heap, pointers)

**Quick wins**:
- Level 9: Watch stack visualization (LIFO)
- Level 10: Observe heap visualization

---

### Phase III: Glitch (Levels 16-24)
**You learn**: Control flow hacking
**Tools**: Exploit Workshop, Hex Editor
**Key concept**: Change instructions = change behavior

**Quick wins**:
- Level 16: Patch ASM with NOP (0x90)
- Level 17: Hook function entry

---

### Phase IV: Agents (Levels 25-30)
**You learn**: Anti-cheat evasion
**Tools**: Script Terminal, all tools
**Key concept**: Fight automation with automation

**Quick wins**:
- Level 25: Script a watchdog bypass
- Level 29: Automate with Lua

---

### Phase V: Source (Levels 31-45)
**You learn**: Real exploitation
**Tools**: All tools, deep knowledge
**Key concept**: Chain techniques for full exploits

**Quick wins**:
- Level 31: Overflow a buffer
- Level 32: Hijack EIP (return address)
- Level 45: Full exploit chain

---

## Side Quests (Lena151 Archive)

**Access**: Click Archive icon in toolbar

**What they are**: 40 reverse engineering challenges inspired by Lena151 tutorials
- Nag screen removers
- Keygens
- Packers/unpackers
- Anti-debug bypasses
- Real crackme challenges

**How to complete**:
1. Open Archive Window
2. Navigate to quest (Next/Previous buttons)
3. Read objective
4. Use Memory Scanner/Editor on archive memory (0x900000+ range)
5. Complete objective

**Agent Interdiction**:
- Stay in Archive 60+ seconds → Trace detected
- Access Phreaking Lab to bypass
- Complete 3 challenges: ANI Discovery, Operator Redirect, Blue Box Signal
- Trace resets, continue

---

## AI Tutor - Your Guide

**Voice**: Morpheus meets Nisargadatta Maharaj
- Cryptic yet insightful
- Questions your assumptions
- Guides without giving answers

**How to use**:
1. Click AI Tutor in toolbar
2. Ask for hints: "I'm stuck on level 3"
3. Ask questions: "Why did my modification fail?"
4. Explain concepts: "What is ASLR?"

**Offline Mode**:
- Works WITHOUT Gemini API
- Provides contextual hints based on:
  - Current level
  - Your attempt history
  - Keywords in your question
- Adapts to your struggle level

**Example hints**:
- Level 1: "The body is not the self. It is a number in RAM. But you cannot rewrite what you cannot observe changing."
- Level 16: "The jump is a decision. Patch the decision, control the path."
- Level 31: "The cup overflows. The overflow becomes the exploit."

**Persona Modes** (auto-switches by level):
- **Observer** (1-10): Focus on watching memory change
- **Tinkerer** (11-25): Focus on mechanics and tools
- **Analyst** (26-45): Focus on architecture and exploitation

---

## First 3 Levels - Walkthrough

### Level 1: First Contact
1. **Read objective**: Set health to 1000
2. **Open Memory Scanner** (toolbar)
3. **Scan** for current health (10) - Integer type
4. **CRITICAL**: Walk into VOID hazard (dark area)
5. Health drops to 0
6. **Rescan** for Changed Value
7. **Modify** found address to 1000
8. ✓ Level complete

**Why**: You learn scan-rescan technique. No guessing allowed.

---

### Level 2: Variable Hunt
1. **Read objective**: Modify health via memory (NOT movement)
2. **Open Memory Scanner**
3. **Scan** for current health
4. **Modify** to required value
5. ✓ Level complete (moving won't work)

**Why**: Some objectives require memory hacking, not gameplay.

---

### Level 3: Ammo Scan
1. **Read objective**: Set ammo to 999
2. **Fire weapon** to reduce ammo
3. **Open Memory Scanner**
4. **Scan** for current ammo value
5. **Fire again** to reduce ammo
6. **Rescan** for Changed Value
7. **Modify** found address to 999
8. ✓ Level complete

**Why**: Practice scan-rescan on a dynamic value.

---

## Pro Tips

### When Stuck
1. **Read the level description** - It contains clues
2. **Ask AI Tutor** - Type "hint" or "I'm stuck"
3. **Check LEVEL_GUIDE.md** - Full walkthrough for all 45 levels
4. **Use System Monitor** - See what's changing
5. **Try different tools** - Some levels need specific tools

### Common Mistakes
- **Not taking damage on Level 1** - You must damage yourself to learn scanning
- **Moving instead of memory hacking** - Some levels ignore movement
- **Scanning too broadly** - Narrow your search with Changed Value scans
- **Modifying wrong addresses** - Check attempt history, AI Tutor will guide you

### Learning Approach
- **Don't guess** - Understand WHY before WHAT
- **Use AI Tutor actively** - It tracks your attempts and adapts
- **Read level descriptions** - They teach concepts
- **Experiment** - Failing is learning

---

## Controls

| Action | Key/Click |
|--------|-----------|
| Move player | Arrow keys or WASD |
| Jump | Space |
| Fire weapon | Mouse click (some levels) |
| Open tool | Click toolbar icon |
| Close tool | X button on tool window |
| Next level | Complete objective |
| AI Tutor chat | Type and press Enter |
| Archive navigate | Previous/Next buttons |

---

## Performance

**Expected**:
- FPS: 60fps
- Memory: <200MB
- Load time: <2s per level

**If slow**:
- Close unused tool windows
- Check browser DevTools console for errors
- Restart browser

---

## Easter Eggs

- **Konami Code**: ↑↑↓↓←→←→BA on main menu
- **Basement**: Explore to find
- **Ghost Mode**: Activate for creepy AI messages
- **Retro Mode**: 1337 speak overlay

---

## Need More Help?

- **Full Walkthrough**: `LEVEL_GUIDE.md` (all 45 levels)
- **Testing Checklist**: `testing-checklist.md` (QA guide)
- **README**: `README.md` (install, features, docs)
- **AI Tutor**: Ask anything in-game

---

## Your First Session

**Recommended path**:
1. Start game: http://localhost:3000/
2. Complete Levels 1-3 (follow walkthroughs above)
3. Ask AI Tutor for hints on Level 4
4. Complete Phase I (Levels 1-8)
5. Try a side quest from Archive
6. Continue to Phase II

**Time estimate**: 30-60 min for Phase I

---

**Remember**: 
> "The hack is not in the tool. It is in the understanding of what must change." - The Operator

**Good luck, hacker.**
