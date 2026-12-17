# Matrix Breach: Game Hacking & Offensive Security Lab

**Matrix Breach** is an interactive, gamified educational platform designed to teach Game Hacking, Reverse Engineering, Malware Analysis, and Exploit Development. Built on a React-based engine, it simulates a vulnerable memory environment where students manipulate the Matrix's code to bypass security protections, modify game logic, and execute advanced exploits.

![Status: Alpha](https://img.shields.io/badge/status-alpha-orange)
![Domain: Offensive Security](https://img.shields.io/badge/domain-Offensive%20Security-red)
![Focus: Game Hacking](https://img.shields.io/badge/focus-Game%20Hacking-black)
![Topics: Reverse Engineering](https://img.shields.io/badge/topics-Reverse%20Engineering-blue)
![Concepts: Memory Exploitation](https://img.shields.io/badge/concepts-Memory%20Exploitation-green)
![Includes: Malware & Crypto](https://img.shields.io/badge/includes-Malware%20%7C%20Crypto-purple)
![License: MIT](https://img.shields.io/badge/license-MIT-lightgrey)

> **Release Status:** Alpha — Playable end to end, but bugs are still possible and both gameplay logic and internal architecture may change during development.



## Target Audience & Scope

This platform is a **Conceptual Simulator** and pre-tooling lab: it builds the memory-model foundations behind professional offensive security tooling — address spaces, data types, pointers, the stack and heap, control flow and mitigations — by making them visible and manipulable in a simulated terminal, rather than teaching the tools themselves. The goal is to prepare learners to approach real debuggers, drivers and kernels with a working mental model.

*   **Primary Audience:** Beginners first — originally built to teach computer memory to young learners, Matrix Breach has grown into a full-featured learning lab for hackers of all levels.
*   **Difficulty Level:** Beginners to Intermediate Concepts (Simulated Environment).
*   **Pedagogical Role:**
    *   **Visualizing the Invisible:** While standard debuggers (GDB/x64dbg) show raw hex, Matrix Breach visualizes the **Virtual Address Space** (Text, Data, Heap, Stack) and **Pointer Dereferencing** logic. This builds the mental models required for real-world memory forensics.
    *   **The Bridge to Tooling:** Students learn the *concepts* behind Cheat Engine, ReClass, GDB/x64dbg and Wireshark in a controlled, narrative-driven environment before moving on to real debuggers, drivers and kernels.

## Key Educational Features

*   **The Architect's View (Memory Segmentation):** A real-time visualization of the 4GB Virtual Address Space, teaching students *where* data lives (Static Globals vs. Dynamic Heap vs. Stack Frames) and the boundaries of User/Kernel mode.
*   **The Data Interpreter:** A side-car inspector for the Hex Editor that instantly translates raw bytes into Integers, Floats, and Pointers, reinforcing the concept that *data types are merely lenses* through which we view raw memory.
*   **The Pointer Scope:** A dedicated visualizer that separates the "Reference" (The Address) from the "Value" (The Data), helping students grasp the concept of Dereferencing and Pointer Chains.
*   **Learning Validation System:** Feedback and attempt tracking guide your approach, and many levels check how you reached the objective as well as the final value.
*   **Onboarding & Field Manual:** A skippable guided tour introduces the terminal, tools and controls, first-use tips explain systems the first time you meet them, and the **?** Field Manual collects controls, tools and terminology. You can replay the tour from the manual at any time.
*   **Themes & reduced motion:** Four terminal palettes (Matrix Green, Midnight Blue, Phosphor Green and Kernel Gold) unlock as you progress, and the interface honours reduced-motion preferences.
*   **AI Tutor (NisargDaemon):** A local-first terminal companion with authored conversation, security and game concepts, and kind responses to hostility. Explicit hint requests advance the three-rung nudge ladder; ordinary chat never counts as a hint. A local Ollama/LM Studio model or Google Gemini key is optional for unmatched open questions and is never required to play.

## Pedagogical Framework

The curriculum is organized into five distinct pillars, taking students from basic memory scanning to basic kernel level exploitation and historical signal analysis.

### I. The Main Sequence (45 Levels)
A linear progression teaching modern binary exploitation and memory semantics.

*   **Phase I: Awakening (Levels 1-8)**
    *   **Focus:** Memory Fundamentals & Type Coercion.
    *   **Skills:** Exact Value Scanning, Floating Point Precision, Boolean Logic, String Manipulation, NOP Patching, Pointer Chains.
    *   **Learning Objectives:** Understand memory addresses, data types, basic pointer dereferencing, and simple code modification.
*   **Phase II: The Construct (Levels 9-15)**
    *   **Focus:** Memory Structures & Pointers.
    *   **Skills:** Multi-Level Pointer Chains, Stack Frames vs Heap Allocations, Mutex Synchronization, Network Packet Sniffing.
    *   **Learning Objectives:** Master complex pointer relationships, understand stack and heap differences, manipulate synchronization primitives.
*   **Phase III: Glitch in the Matrix (Levels 16-24)**
    *   **Focus:** Control Flow & Logic Hijacking.
    *   **Skills:** ASM Patching (JZ/NOP), Function Hooking (Trampolines), Jump Table Repair, Constraint Solving (XOR/CRC Checksums), Algorithm Reversing.
    *   **Learning Objectives:** Modify program control flow, understand assembly instructions, bypass validation checks, reverse engineer algorithms.
*   **Phase IV: The Agents (Levels 25-30)**
    *   **Focus:** Anti-Cheat & Evasion.
    *   **Skills:** Integrity Checks, Anti-Debug (RDTSC/Timing Attacks), Obfuscation, ASLR (Address Space Layout Randomization), Scripting Automation.
    *   **Learning Objectives:** Identify defensive mechanisms, evade detection systems, automate repetitive tasks with scripts.
*   **Phase V: The Source (Levels 31-45)**
    *   **Focus:** Binary Exploitation & Ring 0.
    *   **Skills:** Buffer Overflows, EIP Hijacking, Shellcode Injection, ROP Chains (Return Oriented Programming), Stack Canary Bypass, Heap Use-After-Free, Double Free, Format String Exploits, Kernel Privilege Escalation.
    *   **Learning Objectives:** Practice simulated exploitation techniques and understand modern mitigations (ASLR, DEP, canaries, RELRO) step by step, through to kernel concepts.

### II. The Archives (40 Side Quests + 3 read-only lore files - shoutout to Lena151 tuts)
A simulation of the "Golden Age" of software cracking (Windows 95/98 era). Students interact with "broken" shareware applications inside a simulated OS window to learn reverse engineering concepts.

*   **Targets:** Nag Screens, Time Trials, CD-Checks, Dongle Emulation, Registry Checks, Serial Key Validation.
*   **Techniques:** Visual Basic P-Code reversing, Serial Key generation, Inline Patching, Unpacking (UPX), Import Address Table (IAT) repair, Boolean Flag Manipulation.
*   **Access:** Open the Archive window (button in header) to browse and complete Lena151-inspired tutorials.
*   **Progress:** All 40 quests are fully functional and validated with proper objectives.

### III. Agent Interdiction (Boss Rush)
A high-stakes "Boss Rush" mode triggered by spending 60+ seconds in The Archives. This mode features two distinct tracks:

1.  **Defense Protocols (Malware Analysis):** Inspired by real-world threat hunting.
    *   Techniques: Static Analysis (Strings), C2 Beacon identification, API Hashing resolution.
2.  **Project: THE_BEING (Cryptography):** A narrative driven progression through 8 cryptographic challenges.
    *   **Narrative:** The player works for the Agents to decrypt messages from a rogue entity, utilizing basic principles from the Cryptopals challenges.
    *   **Techniques:** Fixed XOR, Vigenère cipher, Single-byte XOR, ECB pattern detection, CBC bit-flipping, PKCS#7 padding, Oracle attacks, Mirror paradox (self-realization).
    *   **Visual Effects:** As you solve challenges, the `Compliance` meter increases (0-100%), applying a grayscale filter to the entire game that intensifies with each stage. This represents Agent Smith's influence over your perception.

### IV. The Phreaking Lab (Analog Signal Analysis)
A stylized, multi-era simulation of phone phreaking from the 1970s through the 1990s. It mixes documented history, simplified signaling models and explicitly fictional in-game lines; it is not a literal reconstruction of any single year or switch.

*   **Blue Box:** Synthesizes MF (Multi-Frequency) tones. Simplified break-and-route flow: 2600 Hz break/reset > simulated far-end wink > KP > NPA-NXX-XXXX > ST. The access-call stage, multi-stage international routing and KP2/ST2 are omitted; a leading 1 is accepted in the UI as a convenience, while canonical MF routing is 10 digits.
*   **Red Box:** Emulates ACTS coin-control pulses (1700 + 2200 Hz): Nickel = 1 pulse (66 ms), Dime = 2 pulses (66 ms), Quarter = 5 pulses (33 ms).
*   **Silver Box:** 16-key DTMF keypad with the A-D AUTOVON precedence tones (A Flash Override, B Flash, C Immediate, D Priority). It is not a wardialer.
*   **Beige Box:** Basic DTMF handset/butt-set abstraction. It does not implement full lineman test-set operations; 958 is modeled as an ANAC/line-ID test, not ANI.
*   **Wardialer:** Separate Lab tool used to sweep area codes for boards and modem pools.
*   **Operator / Op-Divert:** Dial 0 (free) to reach the operator. Op-divert has the operator dial a fictional relay in the destination area; a local reserved `555-01XX` calling-from number lets the relay place a listed directory line (BBS, bridge, HVT, jukebox) as a local call with no caller coin charge. Relay/callback are 555 fiction; destinations resolve from the normal directory and unknown numbers are refused. Toll-free 800 lines (including the X.25 PADs) are already free when dialed directly and are not eligible for op-divert. It does not satisfy the Blue Box long-distance objective.
*   **Tariff model:** The payphone's flat 25¢ local-call rate is a simulation tariff based on mid-1980s urban US coin phones. 1970s local rates varied (commonly 10¢), and toll calls were metered. 888/877 are later codes and are not treated as 1980s toll-free routes.
*   **Provenance:** HVT numbers are mostly real public listings with fictional reactions. Historical bridges, party-line chatter, God numbers and several operator scripts are game fiction or pastiche; the lab labels them where possible and never expects you to dial a real number.
*   **Recorded audio:** Several historical line and conference recordings come from **Evan Doorbell's Phone Tapes** (`evan-doorbell.com`), credited to Evan Doorbell under his free-redistribution statement. Where no cleared historical recording exists, the lab synthesizes the tones instead.
*   **Access:** Available during Agent Interdiction, from the **PAYPHONE / ANALOG LINE** header control once Act II/III begins, and from the post-game hub.
*   **X.25:** Dial PAD numbers to reach X.25 hosts and their files.


### V. The Old Network, Narrative & Endings
Alongside the main curriculum, the game models the 1980s-90s phone/computer underground as a playable network layer:

*   **The Archive:** 73 Phrack issues (1,057 indexed articles), LOD journals, Private Line issues and BBS textfiles. Articles are shelved on the BBS and X.25 hosts; reading an article through any network surface marks its issue read and unlocks the parent document.
*   **BBS & X.25 Network:** Period-style boards across several command families (PCBoard, WWIV, Renegade/Telegard, Wildcat!, 8-bit, UNIX) with downloads, door games, rewards and factions; X.25 PADs reach host systems by NUA, with an attention/trap ladder that reacts to government contact and restricted-file disclosure.
*   **Three-Act Story & Endings:** NisargDaemon's three-act arc reacts to real play — archive dwell time can trigger Agent Interdiction (comply through the correction labs or escape through the analog exchange), and the ending reflects what the player actually touched. Endings include clean ascension, escape, remember, switchboard and next-call; completing the main game unlocks the post-game **old-network hub** and the New Game+ option.
*   **Historical Timeline:** The 45-level curriculum traces exploitation history from 1988 through 2026, with per-level briefings, spoiler-free nudge ladders, post-completion Debrief panels and source notes in the AI Tutor.

---

## Installation & Deployment

### Prerequisites
*   Node.js (v18+)
*   npm (v9+)
*   **No API key is required.** The game is client-side and fully offline-capable. A Google Gemini API key or a local Ollama/LM Studio model is optional and only enables live replies to unmatched open questions; without one, NisargDaemon answers locally from its authored conversation, concept and kindness libraries and the level hint ladder.


### Local Setup

1.  **Clone:** `git clone https://github.com/ridpath/stuckinthematrix-base.git`
2.  **Navigate:** `cd stuckinthematrix-base`
3.  **Install Dependencies:** `npm ci` (reproducible) or `npm install`
4.  **Start Development Server:** `npm run dev` (regenerates the Tailwind CSS first)
5.  **Open Browser:** Navigate to `http://127.0.0.1:3000` (or `http://localhost:3000`)

No `.env` file is needed. **The live model is optional and never required**; NisargDaemon answers locally from its authored libraries and hint ladder. To enable live replies to unmatched open questions, set `VITE_API_KEY=your_key_here` in `.env` before `npm run dev` or `npm run build` (or run Ollama on port 11434 / LM Studio on port 1234). A Gemini key is compiled into the client bundle, so use a throwaway key and never ship a production key. General open-question prompts receive no current-level state or goals.

### Saving and reset

Progress saves automatically in this browser (IndexedDB — level, unlocks, lore and post-game state) and restores on reload. For a shared machine, use **RESET SAVE** in the header, or **Reset saved game** on the intro screen, to clear the save and start over.

### Docker

```bash
docker compose up --build
```

### Build for Production

```bash
npm run build
```

The optimized production build is written to `dist/` (Vite), not `build/`. `npm run build` regenerates the Tailwind CSS first. Serve `dist/` from any static file host, or run `npm run preview`.

### Developer notes

*   **Dev toolbar / level tester:** open `http://127.0.0.1:3000/?dev=1`. The **Dev Hooks** panel jumps to any of the 45 levels with its level selector and **Go to level** button, plus a few QA shortcuts for act/attention and opening the Archive or Phreaking Lab. Dev hooks are not enabled for normal players.
*   **Deep links:** `/?dev=1&level=12` loads level 12 directly; add `&reset=1` to wipe the save first (`/?dev=1&reset=1&level=12`).
*   **Build check:** `npm run validate` type-checks, runs the level and manifest validators, builds `dist/`, and checks the bundle budget.

### Offline and persistence

*   **Offline by design:** the game is client-side with no backend. Archive documents (`public/docs`) and audio (`public/audio`) are vendored and same-origin; normal play and all local Tutor routes make no network requests. The optional live model is the only feature that sends a model request, and only for unmatched open questions while online.
*   **AI degradation:** general conversation, concepts, kindness replies, boundaries and level-meta replies are always local; when offline or without a provider, unmatched open questions fall back to the authored fallback lines.
*   **Save migration:** saves live in the browser's IndexedDB (`matrix-breach-db`); older save formats are migrated on load.

---

## Gameplay Guide

### Getting Started

1. **First time?** The game offers a short guided tour; press **?** (Field Manual) at any time for controls, tools and terminology.
2. **Launch the game** - You'll start at Level 1 in Phase I (Awakening).
3. **Read the level description** - Each level has a clear objective and educational goal.
4. **Use the tools** - Open Memory Scanner, Hex Editor, and Exploit Workshop to interact with the game's memory.
5. **Modify memory** - Find and change values to achieve the level objective.
6. **Complete the objective** - Satisfy the level's objective, then reach the exit portal to complete the level and unlock its Debrief.
7. **Tutor** - If stuck, open the Tutor and ask for a hint explicitly or use the **Hints** tab.
8. **IRC** - Review IRC chat for hints; it draws on real Efnet-style logs with added game fiction and culture from the 1980s to early 2000s.

### Core Gameplay Loop

Each level follows this pattern:

1. **Analyze** - Read the level description and understand what needs to be changed.
2. **Scan** - Use Memory Scanner to find relevant memory addresses.
3. **Modify** - Use the Hex Editor, System Monitor, or Script Terminal to change values.
4. **Validate** - The game checks the objective and, on many levels, the path you used to reach it.
5. **Learn** - Progressive hints and feedback guide you to understanding, not just completion.

### Tools Overview

#### Memory Scanner
*   **Purpose:** Search for values in memory (integers, floats, booleans and exposed fields).
*   **Usage:**
    *   Enter a value to search for.
    *   Select a value type: **4-Byte Integer**, **Float (Decimal)**, or **Boolean**.
    *   Choose a scan type: **Exact Value**, **Increased Value**, **Decreased Value**, or **Changed Value**.
    *   Click **First Scan** to find matching addresses, change the in-game value, then **Next Scan** to narrow the results.
    *   Watch an address to freeze or edit its value, or note the address for the Hex Editor or System Monitor.
*   **Concepts Taught:** Virtual address space, data types, memory layout, filtering techniques.

#### Hex Editor
*   **Purpose:** View and edit raw bytes in the current memory bank.
*   **Usage:**
    *   Page through the bank; each page shows raw bytes in hex with their ASCII representation.
    *   Click a byte to inspect it, then double-click or press **EDIT SELECTED BYTE** to patch it.
    *   Field bytes are labelled from the level's Symbols panel, which names the fields and offsets that level exposes.
*   **Concepts Taught:** Hexadecimal notation, byte order (endianness), raw memory representation, field offsets.

#### Exploit Workshop
*   **Purpose:** Advanced analysis and modification toolkit.
*   **Features:**
    *   **Debugger (DBG):** View CPU registers (EIP, ESP, EAX, etc.) and step through the level's assembly.
    *   **Source Mapping (SRC):** Connect assembly behavior to the level's source concepts and check logic.
    *   **Pointer Scope (PTR):** Follow multi-level pointer chains and see the address as distinct from the value.
    *   **ROP Chain Builder (ROP):** Assemble available gadgets into a return-oriented programming chain.
    *   **Payload Builder (EXP):** Build overflow payloads, inspect offsets and write controlled values.
*   **Usage:** Essential for Phases III-V where assembly, control flow and payload construction are required.
*   **Concepts Taught:** Assembly language, CPU registers, control flow, pointer dereferencing, ROP chains and payload construction.

#### Script Terminal
*   **Purpose:** Apply small batches of memory edits with a safe, non-eval command list.
*   **Supported commands:** `write("key", value)`, `set("key", value)`, `freeze("key", value)`, `nop()`, `scan(value)`, `aobscan("hex bytes")`, `print("message")`. Comments start with `--`. There are no loops, variables or arbitrary JavaScript calls.
*   **Usage:** Write one command per line, then click **Deploy** to run the batch. Invalid or protected keys are rejected and reported in the log.
*   **Example Script:**
    ```text
    -- Print a note, inspect a value, then patch a field
    print("checking the projection")
    scan(100)
    nop()
    set("health", 1000)
    freeze("ammo", 999)
    ```
*   **Concepts Taught:** Scripted patching, observable state changes, automation hygiene.

#### System Monitor
*   **Purpose:** View system-level information and anti-cheat status.
*   **Features:**
    *   Memory usage and performance metrics.
    *   Active defense mechanisms (integrity checks, anti-debug).
    *   ASLR base addresses.
    *   Watchdog status.
*   **Usage:** Critical for Phase IV (Agents) to understand and evade defensive systems.
*   **Concepts Taught:** System monitoring, defensive mechanisms, evasion techniques.

#### AI Tutor (NisargDaemon)
*   **Purpose:** Provide local-first guidance, concept explanations and ordinary conversation in the NisargDaemon voice.
*   **Features:**
    *   Answers conversation, security/game-general concepts and hostile messages from authored local libraries — no API key or network required.
    *   Explicit hint requests ("Give me a hint", "hint", "clue", "nudge", the Hints tab, or an explicit level-stuck request) advance the three-rung hint ladder; ordinary chatter never counts as a hint.
    *   Swearing, insults and self-directed shame get steady, kind replies without echoing profanity or slurs, and never trigger a hint or a model call.
    *   A local Ollama/LM Studio model or Gemini key is optional only for unmatched open questions, using a general prompt with no current-level state.
    *   Tracks your attempt history (scanned addresses, modifications, failures) for level-scoped Debrief and hint context.
*   **Usage:** Click the **Tutor** button and ask a question, request a hint explicitly, or just talk.
*   **Example Questions:**
    *   "What is ASLR?"
    *   "What is a pointer chain?"
    *   "What is a stack canary?"
    *   "Who are you?"
    *   "I am stuck on level 3" (explicit hint) or "Give me a hint"

#### IRC Client
*   **Purpose:** Immersive hacker community chat system with educational bots and social features. (pulled a lot from Efnet chat logs)
*   **Features:**
    *   **14 Bot Personalities:** 8 educational experts + 6 party/chaos bots.
    *   **Bot-to-Bot Conversations:** 20+ pre-scripted multi-message conversations (technical debates, party planning, drunk philosophy).
    *   **@Mention System:** Tag bots for personality-driven responses (normal, drunk, helpful, sarcastic modes).
    *   **Dynamic States:** Bots can get drunk, argue, correct each other, and share knowledge.
*   **Usage:**
    *   Type `@BotName your question` to get personalized responses.
    *   Watch bots debate ROP chains, organize parties, and share exploits.
    *   Use `/help` for the full command list, including client commands and game commands such as `/hint`, `/trivia`, `/party`, `/further` and `/report`.
    *   Ask for hints: keywords like "hint" or "help" trigger educational responses.
*   **Concepts Taught:** Hacker culture, community learning, technical terminology, social engineering.
*   **Easter Eggs:**
    *   Bots reference real hacker history (L0pht, cDc, Phrack, 2600).
    *   Drunk bots have philosophical discussions about buffer overflows.
    *   Script_Kiddie gets rejected from parties but tries to help anyway.
    *   Friday nights trigger DEF CON party planning conversations.

#### Archive Window
*   **Purpose:** Access the zine library and 40 Lena151-inspired side quests.
*   **Features:**
    *   Browse through historical cracking tutorials and the archive documents.
    *   Each quest has its own simulated application window.
    *   Use Memory Scanner to modify archive memory (0x900000+ range).
    *   Complete quests independently of main story progression.
*   **Warning:** Spending 60+ seconds in the Archives triggers Agent Interdiction.

### Additional Features

#### Progressive Hints
*   Contextual hints can surface after about a minute on a level, then progress at two and three minutes; the Tutor's **Hints** tab and explicit hint requests reveal the same three per-level nudges on demand.
*   Hints become more specific without giving away the hidden answer.
*   Incorrect attempts can trigger targeted feedback to guide your approach.

#### Learning Validation
*   Many levels check how you got there as well as the final value — some require observing a value change before it can be edited, or modifying the specific field the objective reads.
*   Attempt history (scans, modifications, failures) is preserved for Tutor and Debrief context.

---

## Troubleshooting

### Common Issues

#### Game Won't Start
*   **Solution:** Ensure Node.js v18+ is installed. Run `node --version` to check.
*   **Solution:** Delete `node_modules` and `package-lock.json`, then run `npm install` again.
*   **Solution:** Check console for errors (F12 in browser).


#### Memory Scanner Not Finding Values
*   **Solution:** Ensure you're scanning the correct value type (4-Byte Integer for whole numbers, Float for decimals, Boolean for flags).
*   **Solution:** Try "First Scan" first, then change the value in-game, then "Next Scan" to filter.
*   **Solution:** Some values are protected by anti-cheat mechanisms (intentional in later levels).

#### Level Won't Complete
*   **Solution:** Read the level description carefully - you may need to use a specific tool or technique.
*   **Solution:** Check that you modified the correct address, not just any address that happens to work.
*   **Solution:** Some levels require multiple steps (scan, modify, verify), and you must reach the exit portal after satisfying the objective.
*   **Solution:** Ask NisargDaemon for hints in the Tutor (type "hint", click **Give me a hint**, or open the **Hints** tab); contextual hints also appear after about a minute on a level.

#### Performance Issues
*   **Solution:** Close unnecessary browser tabs.
*   **Solution:** Disable browser extensions that may interfere.
*   **Solution:** Reduce particle effects in settings (if available).
*   **Solution:** Use production build (`npm run build`) instead of development server.

#### Build Errors
*   **Solution:** Ensure all dependencies are installed: `npm install`.
*   **Solution:** Clear TypeScript cache: `rm -rf node_modules/.cache`.
*   **Solution:** Check for TypeScript errors: `npm run build`.

#### Docker Issues
*   **Solution:** Ensure Docker and Docker Compose are installed.
*   **Solution:** Check that port 3000 is not already in use.
*   **Solution:** Run `docker compose down` then `docker compose up --build`.

### Reporting Bugs

If you encounter a bug not listed here:

1. Check the browser console (F12) for error messages.
2. Note the current level and phase.
3. Document steps to reproduce.
4. Open an issue on GitHub with details.

---

## Contributing

Contributions are welcome! Areas of interest:

*   Additional levels and challenges.
*   Improved visualizations and effects.
*   Bug fixes and performance improvements.
*   Documentation and tutorials.
*   Translations and accessibility features.

Please open an issue before starting major work to discuss your proposal.

---

## Acknowledgments

*   **Lena151:** For the legendary reversing tutorials that inspired The Archives.
*   **Cryptopals:** For the cryptography challenges adapted in Agent Interdiction.
*   **Cheat Engine:** For the memory scanning mental models.
*   **Phone Phreaks:** For the analog signal exploitation history.
*   **Evan Doorbell:** For the historical phone-tape recordings heard in the Phreaking Lab. Copyright Evan Doorbell; free to redistribute with credit, not for sale.

---

## License

MIT License

Copyright (c) 2025 Matrix Breach

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
