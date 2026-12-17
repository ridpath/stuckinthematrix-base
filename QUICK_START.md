# Quick Start Guide

## How to Play - The Basics

**Game URL**: http://localhost:3000/

**First time here?** The game offers a short guided tour; press **?** (Field Manual) at any time for controls, tools and terminology.

### Your Mission
Learn real memory hacking and binary exploitation concepts by solving 45 progressively challenging levels, plus 40 Archive side quests and the old-network BBS/X.25 layer.

---

## Tools at Your Disposal

| Tool | Toolbar label | Use For |
|------|---------------|---------|
| **Memory Scanner** | `scanner` | Find addresses by scanning values (exact, increased, decreased, changed) |
| **Hex Editor** | `hex` | View/edit raw memory bytes and fields |
| **System Monitor** | `monitor` | Live memory fields, level constraints, heap tools and objective feedback |
| **Exploit Workshop (DEBUG/ASM)** | `asm` | Assembly view, registers, ROP builder, payload/flag writes |
| **Script Terminal** | `scripting` | Batch memory edits with `set`/`write`/`freeze`/`nop`/`scan`/`aobscan`/`print` |
| **Fuzzer** | `fuzzer` | Crash-offset discovery for overflow levels |
| **AI Tutor (NisargDaemon)** | `tutor` | Dialogue, three-nudge Hints ladder, History/Why and completion-gated Debrief |
| **Archive Window** | Header `ARCHIVES` | The zine library, 40 binary puzzles and the 3 read-only lore files |
| **Phreaking Lab** | Header `PAYPHONE / ANALOG LINE` | Blue/Red boxes, tone lines, wardialer, BBS and X.25/PAD sessions |

---

## The Learning Path

### Phase I: Awakening (Levels 1-8)
**You learn**: Memory fundamentals — scanning, floats, pointers, flags, strings, NOP patching, data structures.
**Tools**: Memory Scanner, Hex Editor, System Monitor.
**Key concept**: See memory as data you can observe and change.

### Phase II: The Construct (Levels 9-15)
**You learn**: Stack and heap organisation, packet filtering, XOR, concurrency, integrity checks and graph reconstruction.
**Tools**: Memory Scanner, Hex Editor, System Monitor, Exploit Workshop.

### Phase III: Glitch in the Matrix (Levels 16-24)
**You learn**: Assembly patching, function hooking, trampolines, jump tables, anti-analysis, XOR/serial validation and CRC32.
**Tools**: Exploit Workshop, Hex Editor, Script Terminal, System Monitor.

### Phase IV: The Agents (Levels 25-30)
**You learn**: Stack buffer overflow, anti-debug timing, layered defence, ASLR leaks, automated patterns and multi-vector synthesis.
**Tools**: Fuzzer, Exploit Workshop, Script Terminal, all memory tools.

### Phase V: The Source (Levels 31-45)
**You learn**: Canary evasion, EIP hijacking, shellcode, ret2libc, info leaks, ROP, use-after-free, double free, integer overflow, format-string writes, stack pivots, RELRO bypass, kernel concepts and final synthesis.
**Tools**: All tools.

Each level has a short briefing, a spoiler-free three-step nudge ladder, and a Debrief panel whose exact working unlocks **after you reach the exit portal**.

---

## Side Quests (Lena151 Archive)

**Access**: Click `ARCHIVES` in the header.

**What they are**: 40 interactive reverse-engineering puzzles inspired by Lena151 tutorials, plus 3 read-only lore files.
- Nag screens, key checks, packers, anti-debug tricks and validation puzzles
- Each puzzle runs in its own simulated application window

**How to complete**:
1. Open the Archive Window and pick a binary or use **Load Next Binary**
2. Read the objective in the quest window
3. Use the Memory Scanner / Hex Editor on the active quest window
4. Complete the objective; each binary can be completed once for its document/reward

### Agent Interdiction
- Spending 60+ seconds inside the Archive (cumulative dwell) triggers the Agent Interdiction overlay.
- The overlay has two tracks:
  - **Defense Protocols**: three malware-analysis labs (strings, C2 beacon, API hash)
  - **CRYPTO_ANALYSIS (Project: THE_BEING)**: eight cryptography labs (XOR, Vigenère, ECB, CBC bit-flipping, padding, oracle, mirror)
- Complete a track to comply (the Act II "complied" outcome), or use the emergency payphone to open the Phreaking Lab and escape through the analog exchange ("escaped" outcome).
- Completing a track advances the story and permanently dismisses that interdiction.

---

## AI Tutor - Your Guide

**Voice**: NisargDaemon — calm, dry and warm; a fictional terminal companion for thinking, not a guru or movie-quote dispenser.
- Answers the surface question first, in one or two short sentences
- Turns your attention back toward what you observed on level topics
- Never hands over the winning value before completion
- Post-completion Debrief shows working values, invariants and alternates

**How to use**:
1. Open the AI Tutor tool
2. Ask explicitly for hints: "Give me a hint", "hint", "clue", "nudge", or "I'm stuck on level 3"
3. Ask level-meta questions: "What is this level asking?", "Which tool should I use?", "Why did my modification fail?"
4. Ask concepts: "What is ASLR?", "What is a stack canary?", "What is a BBS?"
5. Just talk: "Who are you?", "How are you?", "I'm having a rough day"
6. Use the **Hints** tab for the three-rung nudge ladder (the same rung state the tutor uses)

**Hint rule**: Only explicit hint requests and the Hints tab advance the hint counter. Typed "I am stuck" gets a supportive conversation reply; the quick "I am stuck" button still asks for a hint directly. Dialogue chatter never moves the hint counter.

**Local-first Mode**:
- Works without any API key or internet connection
- Answers from authored local libraries for general conversation, security/game-general concepts and kind responses to hostility
- Swearing and insults always receive a kind reply and never trigger a hint or a model call
- Optional local Ollama/LM Studio or Gemini configuration enables a live model only for unmatched open questions, with a general prompt that receives no current-level state or goals

**Persona Modes** (auto-switch by level):
- **Observer** (1-10): Focus on watching memory change
- **Tinkerer** (11-25): Focus on mechanics and tools
- **Analyst** (26-45): Focus on architecture and exploitation

---

## First 3 Levels - Walkthrough

### Level 1: First Contact — The Heartbeat
1. **Read the objective**: raise your health field above the stabilization threshold and reach the exit portal
2. **Open Memory Scanner**
3. **Scan** for the current health value (100) as an integer
4. **Walk into the VOID hazard** and let it hit you once, then step out promptly (health drops from 100 to 90 and keeps draining while you stand in it)
5. **Rescan** for the changed value
6. **Edit** the observed health field to 1000
7. Walk through the exit portal
8. ✓ Level complete

**Why**: Observation comes before modification. Editing health to 1000 before taking damage is rejected because the system has not seen the value change.

### Level 2: Ghost Walk — Floating Points
1. **Read the objective**: your horizontal coordinate is a float and must move past the exit threshold (`playerX > 700`)
2. **Open Memory Scanner** and scan for float values
3. Move left/right or scan the current coordinate, then narrow by changed value
4. **Edit** `playerX` to a value past the exit threshold
5. The portal condition is met; ✓ Level complete

**Why**: Some objectives are rewritten in memory, not walked through.

### Level 3: Pointers — The Witness
1. **Read the objective**: ammunition lives in dynamic memory; the static pointer `THE_WITNESS` points to it
2. **Open Memory Scanner** and locate the ammo value (50)
3. Use the static pointer `THE_WITNESS` to confirm the location of the pointed-to ammo field
4. **Edit** the ammo value above 900 (for example 999)
5. ✓ Level complete

**Why**: Pointer chains separate the reference (address) from the value it points to.

---

## Pro Tips

### When Stuck
1. **Read the level description and Symbols panel** — they name the fields the validator reads
2. **Ask the AI Tutor** — use "hint" or open the **Hints** tab
3. **Check History / Why** — each level explains the concept and mechanics
4. **Use System Monitor** — see live field values and level constraints
5. **Try the intended tool** — each level's mission card names its intended tool
6. **Check the IRC channel** — mention Overfien or Vulgar with a hint request for a level-appropriate nudge

### Common Mistakes
- **Not taking damage on Level 1** — you must let the VOID hit you before rewriting health
- **Editing before observing** — several levels require a rescan after the value changes
- **Editing the pointer instead of the pointed-to value** — check whether the field is a pointer or data
- **Forgetting the exit portal** — the Debrief and next level unlock when you reach the exit portal, not merely when the objective turns true

---

## Controls

| Action | Key/Click |
|--------|-----------|
| Move player | Arrow keys or WASD |
| Fire plasma bolt | Space (costs one ammo) |
| Open/switch tool | Click a toolbar tool button or floating window |
| Close modal (Lab, Archive, menus) | Escape, X button, or visible close control |
| Request nudge | Type "hint" / click **Give me a hint** in AI Tutor, or open the Hints tab |
| Save | Automatic in-browser persistence |
| Reset save | Header `RESET SAVE` (press twice) or intro "Reset saved game" |

---

## The Old Network & Endings

- **Archive**: open `ARCHIVES` to read the zine library (73 Phrack issues with 1,057 indexed articles, LOD journals, Private Line, textfiles) and solve the 40 binary puzzles.
- **Phreaking Lab**: once the story reaches Act II/III, use `PAYPHONE / ANALOG LINE` to dial boards and X.25 PADs, decode tone lines, run the blue box/red box, or sweep the wardialer. Several historical line recordings come from Evan Doorbell's Phone Tapes (credited to Evan Doorbell); the 916-689-9123 bridge plays a held Evan Doorbell conference recording.
- **Endings**: completing Level 45 selects an ending based on what you actually touched — clean ascension, escape, remember, switchboard or next-call. After the ending, the **old-network hub** lets you revisit boards, NUAs and the archive; New Game+ restarts the curriculum while keeping your lore and discoveries.

---

## Saving & Starting Over

Progress saves automatically in this browser (IndexedDB), so a player can close the tab and resume where they left off. To clear the save for the next player, use **RESET SAVE** in the header (two clicks) or **Reset saved game** on the intro screen. Both reload the game at Level 1. No API key or internet connection is needed; NisargDaemon answers from the local conversation, concept, kindness and hint corpora by default.

---

**Remember**:
> "The hack is not in the tool. It is in the understanding of what must change." — NisargDaemon
