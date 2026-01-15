<!--
Matrix Breach gamified game hacking simulator and offensive security training platform,
reverse engineering education lab for memory exploitation and binary analysis,
visual virtual address space simulator for heap stack and pointer dereferencing,
game hacking fundamentals including Cheat Engine and ReClass mental models,
binary exploitation training including ROP chains buffer overflows and shellcode,
malware analysis and anti-cheat evasion simulation environment,
kernel exploitation and ring 0 privilege escalation concepts,
CTF style hacking game for cybersecurity students and educators,
interactive exploit development sandbox built with React,
ethical hacking and offensive security education framework.
-->


# Matrix Breach: Game Hacking & Offensive Security Lab

**Matrix Breach** is an interactive, gamified educational platform designed to teach Game Hacking, Reverse Engineering, Malware Analysis, and Exploit Development. Built on a React based engine, it simulates a vulnerable memory environment where students manipulate the Matrix's code to bypass security protections, modify game logic, and execute advanced exploits.

![Status: Alpha](https://img.shields.io/badge/status-alpha-orange)
![Domain: Offensive Security](https://img.shields.io/badge/domain-Offensive%20Security-red)
![Focus: Game Hacking](https://img.shields.io/badge/focus-Game%20Hacking-black)
![Topics: Reverse Engineering](https://img.shields.io/badge/topics-Reverse%20Engineering-blue)
![Concepts: Memory Exploitation](https://img.shields.io/badge/concepts-Memory%20Exploitation-green)
![Includes: Malware & Crypto](https://img.shields.io/badge/includes-Malware%20%7C%20Crypto-purple)
![License: MIT](https://img.shields.io/badge/license-MIT-lightgrey)

> **Release Status:** Alpha — Core features are still being tested. Bugs are expected, and both gameplay logic and internal architecture are subject to change during development.



## Target Audience & Scope

This platform is a **Conceptual Simulator**, designed to bridge the gap between theoretical computer science (OS Internals, Memory Management) and professional offensive security tooling.

*   **Primary Audience:** Beginners (Originally built to teach my 12-year-old showing them what daddy does for a living, Matrix Breach grew into a full featured platform for anyone curious about the hidden layers of memory, exploits, and reverse engineering.)
*   **Difficulty Level:** Beginners to Intermediate Concepts (Simulated Environment).
*   **Pedagogical Role:**
    *   **Visualizing the Invisible:** While standard debuggers (GDB/x64dbg) show raw hex, Matrix Breach visualizes the **Virtual Address Space** (Text, Data, Heap, Stack) and **Pointer Dereferencing** logic. This builds the mental models required for real-world memory forensics.
    *   **The Bridge to Tooling:** Students learn the *concepts* behind Cheat Engine, ReClass, and Wireshark in a controlled, narrative driven environment before migrating to "sometimes messy" real world drivers and kernels.

## Key Educational Features

*   **The Architect's View (Memory Segmentation):** A real-time visualization of the 4GB Virtual Address Space, teaching students *where* data lives (Static Globals vs. Dynamic Heap vs. Stack Frames) and the boundaries of User/Kernel mode.
*   **The Data Interpreter:** A side-car inspector for the Hex Editor that instantly translates raw bytes into Integers, Floats, and Pointers, reinforcing the concept that *data types are merely lenses* through which we view raw memory.
*   **The Pointer Scope:** A dedicated visualizer that separates the "Reference" (The Address) from the "Value" (The Data), helping students grasp the concept of Dereferencing and Pointer Chains.
*   **Learning Validation System:** Intelligent feedback prevents lucky guesses by tracking attempts, providing progressive hints, and validating that objectives were achieved through understanding rather than trial-and-error.
*   **AI Tutor (Morpheus):** Context-aware guidance powered by Google Gemini API that adapts to player progress, attempt history, and specific challenges.

## Pedagogical Framework

The curriculum is divided into four distinct pillars, taking students from basic memory scanning to kernel-level exploitation and historical signal analysis.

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
    *   **Learning Objectives:** Master real-world exploitation techniques, understand modern exploit mitigations, bypass ASLR/DEP/Canaries, achieve privilege escalation.

### II. The Archives (40 Side Quests - shoutout to Lena151 tuts)
A simulation of the "Golden Age" of software cracking (Windows 95/98 era). Students interact with "broken" shareware applications inside a simulated OS window to learn reverse engineering concepts.

*   **Targets:** Nag Screens, Time Trials, CD-Checks, Dongle Emulation, Registry Checks, Serial Key Validation.
*   **Techniques:** Visual Basic P-Code reversing, Serial Key generation, Inline Patching, Unpacking (UPX), Import Address Table (IAT) repair, Boolean Flag Manipulation.
*   **Access:** Open the Archive window (button in header) to browse and complete Lena151-inspired tutorials.
*   **Progress:** All 40 quests are fully functional and validated with proper objectives.

### III. Agent Interdiction (Boss Rush)
A high-stakes "Boss Rush" mode triggered by spending 60+ seconds in The Archives. This mode features two distinct tracks:

1.  **Defense Protocols (Malware Analysis):** Based on real-world threat hunting.
    *   Techniques: Static Analysis (Strings), C2 Beacon identification, API Hashing resolution.
2.  **Project: THE_BEING (Cryptography):** A narrative driven progression through 8 cryptographic challenges.
    *   **Narrative:** The player works for the Agents to decrypt messages from a rogue entity, utilizing basic principles from the Cryptopals challenges.
    *   **Techniques:** Fixed XOR, Vigenère cipher, Single-byte XOR, ECB pattern detection, CBC bit-flipping, PKCS#7 padding, Oracle attacks, Mirror paradox (self-realization).
    *   **Visual Effects:** As you solve challenges, the `Compliance` meter increases (0-100%), applying a grayscale filter to the entire game that intensifies with each stage. This represents Agent Smith's influence over your perception.
    *   **Final Challenge:** The Mirror - realizing the seeker and the sought are one.
    *   **Answers:** THE IS THE, ICE, X, C, TRUE, \x03\x03\x03, THAT, ME/SELF/I.

### IV. The Phreaking Lab (Analog Signal Analysis)
A dedicated historical simulation of 1970s-80s phone system exploitation. Students must learn to manipulate audio frequencies to traverse the network.

*   **Blue Box:** Synthesizes MF (Multi-Frequency) tones. Requires manual routing sequence: 2600Hz (Trunk Seizure) > KP > Number > ST.
*   **Red Box:** Emulates coin deposit tones. Students must generate the correct sequence of 1700Hz + 2200Hz pulses (Nickel=1, Dime=2, Quarter=5).
*   **Silver/Beige Box:** Implements standard DTMF keys and Lineman test set operations, including ANI (958) readbacks.
*   **Access:** Available during Agent Interdiction to bypass detection systems.

---

## Installation & Deployment

### Prerequisites
*   Node.js (v18+)
*   npm (v9+)
*   Google Gemini API Key (Used to power the in-game AI tutor **Morpheus**, who provides contextual guidance, memory model explanations, and level hints as students progress through the simulation.)


### Local Setup

1.  **Clone:** `git clone https://github.com/ridpath/stuckinthematrix-base.git`
2.  **Navigate:** `cd stuckinthematrix-base`
3.  **Install Dependencies:** `npm install`
4.  **Configure API Key:** Create `.env` file in the project root with `API_KEY=your_key_here` (Get your API key here: https://aistudio.google.com/app/api-keys)
5.  **Start Development Server:** `npm start`
6.  **Open Browser:** Navigate to `http://localhost:3000`

### Docker

```bash
docker-compose up --build
```

### Build for Production

```bash
npm run build
```

The optimized production build will be in the `build/` directory.

---

## Gameplay Guide

### Getting Started

1. **Launch the game** - You'll start at Level 1 in Phase I (Awakening).
2. **Read the level description** - Each level has a clear objective and educational goal.
3. **Use the tools** - Open Memory Scanner, Hex Editor, and Exploit Workshop to interact with the game's memory.
4. **Modify memory** - Find and change values to achieve the level objective.
5. **Complete the objective** - The level will automatically advance when the objective is met.
6. **Ask Morpheus** - If stuck, click "Ask Morpheus" for contextual hints based on your progress.

### Core Gameplay Loop

Each level follows this pattern:

1. **Analyze** - Read the level description and understand what needs to be changed.
2. **Scan** - Use Memory Scanner to find relevant memory addresses.
3. **Modify** - Use Hex Editor or Memory Editor to change values.
4. **Validate** - The game checks if you used the correct approach (not just lucky guesses).
5. **Learn** - Progressive hints and feedback guide you to understanding, not just completion.

### Tools Overview

#### Memory Scanner
*   **Purpose:** Search for values in memory (integers, floats, strings, pointers).
*   **Usage:** 
    *   Enter a value to search for.
    *   Select data type (int32, float, string, pointer).
    *   Click "First Scan" to find all matching addresses.
    *   Change the in-game value, then "Next Scan" to filter results.
    *   Double-click an address to add it to the Memory Editor.
*   **Concepts Taught:** Virtual address space, data types, memory layout, filtering techniques.

#### Hex Editor
*   **Purpose:** View and edit raw bytes at specific memory addresses (Cheat Engine-style scanner).
*   **Usage:**
    *   Enter a memory address (e.g., 0x00401000).
    *   View bytes in hex format with ASCII representation.
    *   Click a byte to edit it directly.
    *   Use "Go to Address" to jump to specific locations.
    *   Scan for "Exact Value" or "Unknown initial value" to find memory addresses.
    *   Watch addresses to monitor value changes in real-time.
*   **Special Offsets:**
    *   `0x08` - isNopEnabled (bool)
    *   `0x10` - Health (int)
    *   `0x30` - isAdmin (bool)
    *   `0x50` - Compliance (float, 0-255 = 0-100%)
*   **Concepts Taught:** Hexadecimal notation, byte order (endianness), raw memory representation, memory scanning techniques.

#### Memory Editor
*   **Purpose:** Track and modify specific memory addresses with named entries.
*   **Usage:**
    *   Add addresses from Memory Scanner or manually.
    *   Assign names/descriptions to addresses for easy reference.
    *   Toggle freeze to lock values during gameplay.
    *   Modify values directly in the list.
    *   View critical game state: Health, Ammo, PosX, isAdmin, **Compliance** (Agent Interdiction progress).
*   **Concepts Taught:** Address bookmarking, value monitoring, persistent modifications.
*   **Note:** `Compliance` field shows Agent Smith influence (0-100%). Set to 0 to remove grayscale filter effect.

#### Exploit Workshop
*   **Purpose:** Advanced analysis and modification toolkit.
*   **Features:**
    *   **Debugger Tab:** View and modify CPU registers (EIP, EAX, EBX, etc.).
    *   **Source Tab:** View and patch assembly code (NOP, JMP, CALL instructions).
    *   **Pointer Tab:** Navigate multi-level pointer chains with visualization.
    *   **Network Tab:** Capture and analyze simulated network packets.
*   **Usage:** Essential for Phases III-V where assembly and control flow manipulation are required.
*   **Concepts Taught:** Assembly language, CPU registers, control flow, pointer dereferencing, network protocols.

#### Script Terminal
*   **Purpose:** Automate repetitive tasks with Lua-style scripting.
*   **Usage:**
    *   Write scripts to read/write memory addresses.
    *   Use loops and conditionals for complex automation.
    *   Execute scripts with "Run Script" button.
*   **Concepts Taught:** Scripting fundamentals, automation, efficient problem-solving.
*   **Example Script:**
    ```lua
    -- Read a value
    local value = readMemory(0x00401000, "int32")
    
    -- Modify it
    writeMemory(0x00401000, value + 100, "int32")
    
    -- Loop through multiple addresses
    for i = 0, 9 do
        writeMemory(0x00401000 + i * 4, 255, "int32")
    end
    ```

#### System Monitor
*   **Purpose:** View system-level information and anti-cheat status.
*   **Features:**
    *   Memory usage and performance metrics.
    *   Active defense mechanisms (integrity checks, anti-debug).
    *   ASLR base addresses.
    *   Watchdog status.
*   **Usage:** Critical for Phase IV (Agents) to understand and evade defensive systems.
*   **Concepts Taught:** System monitoring, defensive mechanisms, evasion techniques.

#### AI Tutor (Morpheus)
*   **Purpose:** Provide context-aware guidance and educational explanations.
*   **Features:**
    *   Tracks your attempt history (scanned addresses, modifications, failures).
    *   Provides progressive hints based on time stuck.
    *   Explains memory concepts and exploitation techniques.
    *   Adapts to your skill level and progress.
*   **Usage:** Click "Ask Morpheus" button and ask questions about the current level.
*   **Example Questions:**
    *   "How do I find the health value?"
    *   "What is a pointer chain?"
    *   "How do I bypass this integrity check?"

#### IRC Client (#underground)
*   **Purpose:** Immersive hacker community chat system with educational bots and social features.
*   **Features:**
    *   **14 Bot Personalities:** 8 educational experts + 6 party/chaos bots.
    *   **Bot-to-Bot Conversations:** 20+ pre-scripted multi-message conversations (technical debates, party planning, drunk philosophy).
    *   **@Mention System:** Tag bots for personality-driven responses (normal, drunk, helpful, sarcastic modes).
    *   **Educational Bots:** Overfien (direct instructor), Vulgar (aggressive teacher), jduck, mudge, elfmaster, AlephOne, Schneier, The_Mentor.
    *   **Party Bots:** DarkTangent (DEF CON organizer), Dual_Core & YTCracker (nerdcore rappers), Phreak_Nic (phreaker), Warez_Dood (scene veteran), Script_Kiddie (enthusiast).
    *   **Dynamic States:** Bots can get drunk, argue, correct each other, and share knowledge.
*   **Usage:**
    *   Type `@BotName your question` to get personalized responses.
    *   Watch bots debate ROP chains, organize parties, and share exploits.
    *   Use slash commands: `/help`, `/hint`, `/party`, `/warez`, `/beef`, `/trivia`, `/dare`, `/roast`, `/shoutout`, `/rep`, `/nick`.
    *   Ask for hints: Keywords like "hint" or "help" trigger educational responses.
*   **Concepts Taught:** Hacker culture, community learning, technical terminology, social engineering.
*   **Easter Eggs:**
    *   Bots reference real hacker history (L0pht, cDc, Phrack, 2600).
    *   Drunk bots have philosophical discussions about buffer overflows.
    *   Script_Kiddie gets rejected from parties but tries to help anyway.
    *   Friday nights trigger DEF CON party planning conversations.

#### Archive Window
*   **Purpose:** Access 40 Lena151-inspired side quests.
*   **Features:**
    *   Browse through historical cracking tutorials.
    *   Each quest has its own simulated application window.
    *   Use Memory Scanner to modify archive memory (0x900000+ range).
    *   Complete quests independently of main story progression.
*   **Warning:** Spending 60+ seconds in the Archives triggers Agent Interdiction.

### Advanced Features

#### Easter Eggs
*   **Konami Code:** Up, Up, Down, Down, Left, Right, Left, Right, B, A (unlock secret content).
*   **Basement:** Hidden area accessible through specific memory modifications.
*   **Ghost Mode:** Stealth visualization mode for advanced players.
*   **IRC Easter Eggs:**
    *   Type `/party` for party messages and chaos.
    *   Type `/warez` for scene references and fake FTP links.
    *   Type `/beef` to start bot arguments and trash talk.
    *   Type `/trivia` for hacking trivia questions.
    *   Type `/dare` for coding challenges.
    *   Type `/roast` for bot insults.
    *   Mention bots with keywords like "stupid" or "easy" for sarcastic responses.
    *   Watch bots get drunk on Friday nights and argue about vim vs emacs.

#### Progressive Hints
*   Hints appear automatically every 60 seconds if you're stuck.
*   Hints become more specific over time without giving away the answer.
*   Incorrect attempts trigger targeted feedback to guide your approach.

#### Learning Validation
*   The game tracks HOW you complete objectives, not just IF you complete them.
*   Lucky guesses are detected and rejected.
*   You must demonstrate understanding to progress.
*   Attempt history is preserved for AI Tutor analysis.

---

## Troubleshooting

### Common Issues

#### Game Won't Start
*   **Solution:** Ensure Node.js v18+ is installed. Run `node --version` to check.
*   **Solution:** Delete `node_modules` and `package-lock.json`, then run `npm install` again.
*   **Solution:** Check console for errors (F12 in browser).

#### API Key Errors (Morpheus Not Working)
*   **Solution:** Verify `.env` file exists in project root.
*   **Solution:** Ensure `.env` contains `API_KEY=your_actual_key_here` (no quotes, no spaces).
*   **Solution:** Restart development server after adding API key.
*   **Solution:** Check API key is valid at https://aistudio.google.com/app/api-keys.

#### Memory Scanner Not Finding Values
*   **Solution:** Ensure you're scanning the correct data type (int32 for whole numbers, float for decimals).
*   **Solution:** Try "First Scan" first, then modify the value in-game, then "Next Scan" to filter.
*   **Solution:** Some values are protected by anti-cheat mechanisms (intentional in later levels).

#### Level Won't Complete
*   **Solution:** Read the level description carefully - you may need to use a specific tool or technique.
*   **Solution:** Check that you modified the correct address, not just any address that happens to work.
*   **Solution:** Some levels require multiple steps (scan, modify, verify).
*   **Solution:** Ask Morpheus for hints if stuck for 60+ seconds.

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
*   **Solution:** Run `docker-compose down` then `docker-compose up --build`.

### Reporting Bugs

If you encounter a bug not listed here:

1. Check the browser console (F12) for error messages.
2. Note the current level and phase.
3. Document steps to reproduce.
4. Open an issue on GitHub with details.

---

## Educational Outcomes

Upon completing Matrix Breach, students will be able to:

*   **Memory Fundamentals:** Understand virtual address space layout, data types, and memory segmentation.
*   **Pointer Mastery:** Navigate multi-level pointer chains and understand dereferencing.
*   **Assembly Basics:** Read and modify x86 assembly code (NOP, JMP, CALL).
*   **Reverse Engineering:** Analyze unknown binaries and identify critical code paths.
*   **Exploitation Techniques:** Implement buffer overflows, ROP chains, and shellcode injection.
*   **Defensive Evasion:** Bypass integrity checks, anti-debug, and ASLR.
*   **Tool Proficiency:** Use debuggers, hex editors, and memory scanners effectively.
*   **Historical Context:** Understand the evolution of software protection and exploitation.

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

---

## License

MIT License

Copyright (c) 2025 Matrix Breach

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
