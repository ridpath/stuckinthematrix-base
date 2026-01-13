
import { GoogleGenAI } from "@google/genai";

// Robust retrieval of API Key for various build environments (Vite, CRA, Docker, etc.)
const getApiKey = () => {
  let key = "";
  try {
    // 1. Try Vite (Most likely for this stack) - Requires VITE_ prefix in .env
    if (typeof import.meta !== 'undefined' && (import.meta as any).env) {
        key = (import.meta as any).env.VITE_API_KEY || (import.meta as any).env.API_KEY || "";
    }
    
    // 2. Try Node/Process (Fallback for Docker/Webpack/CRA)
    if (!key && typeof process !== 'undefined' && process.env) {
        key = process.env.API_KEY || process.env.REACT_APP_API_KEY || process.env.VITE_API_KEY || "";
    }
  } catch (e) {
    console.warn("Environment access failed", e);
  }
  
  // Debug log to help user verify connection (visible in browser console)
  if (!key) {
      console.warn("Matrix Breach: No API Key found. Checked import.meta.env and process.env for VITE_API_KEY or API_KEY.");
  } else {
      // Log success but mask the key for security
      console.log(`Matrix Breach: API Key detected (${key.substring(0, 8)}...)`);
  }
  
  return key;
};

// Offline contextual hints based on level and attempt history
const getOfflineHint = (userPrompt: string, levelId: number, mode: string, attemptHistory?: any): string => {
  const prompt = userPrompt.toLowerCase();
  
  // Contextual hints based on attempt history
  const struggling = attemptHistory?.incorrectAttempts > 3;
  const scanning = attemptHistory?.scannedAddresses?.length > 20;
  const manyAttempts = attemptHistory?.modifiedKeys?.length > 10;
  
  // Level-specific wisdom (Morpheus/Nisargadatta voice)
  const levelHints: Record<number, string[]> = {
    1: [
      "The body is not the self. It is a number in RAM. But you cannot rewrite what you cannot observe changing.",
      "Reality check: Have you damaged your vessel? The memory address reveals itself through transformation.",
      "The address is hidden until it moves. Cause movement. Observe change. Then modify."
    ],
    2: [
      "Movement is an illusion. The simulation responds to state changes, not actions.",
      "You seek to alter memory, not position. The Scanner sees what the eyes cannot.",
      "The variable exists independent of the avatar's motion. Find the health, not the body."
    ],
    3: [
      "The bullet is already fired in memory before the screen updates. Find the counter.",
      "Scan for abundance. Fire. Scan for scarcity. The address that changed is your target.",
      "Ammunition is a decreasing value. Track the descent."
    ],
    4: [
      "True and false are illusions. There is only 0 and 1.",
      "The door's state is a single bit. Flip it from denial to permission.",
      "Boolean: The simplest lie. Change false to true, locked to unlocked."
    ],
    5: [
      "Your name is not your identity. It is five bytes in the character table.",
      "The string 'admin' = 0x61646D696E. Overwrite the old name with the new truth.",
      "Text is numbers. Numbers can be changed. admin = access."
    ],
    6: [
      "To bypass the guard, make the guard do nothing. 0x90 is stillness.",
      "NOP: The instruction that instructs nothing. Replace the check with silence.",
      "The security routine can be neutered. Fill it with 0x90 until it forgets its purpose."
    ],
    7: [
      "The pointer does not hold the truth. It points to another pointer. Follow the chain until you find the source.",
      "Dereference: Read the address AT the address. Each pointer is a signpost to the next.",
      "The path is indirect. Pointer -> Address -> Pointer -> Address -> Value. Walk the chain."
    ],
    8: [
      "Order is imposed. Chaos is natural. Sort the stream.",
      "The conveyor carries blocks. Each block has a value. Arrange them in ascending order.",
      "Memory organization: The blocks must flow in sequence."
    ],
    9: [
      "The stack is a tower. The last brick placed is the first removed.",
      "LIFO: Last In, First Out. Push to add. Pop to remove. The top is always next.",
      "Stack mechanics: Function calls push. Returns pop. Understand the rhythm."
    ],
    10: [
      "The heap is formless. It grows and shrinks with need. Free what is not needed.",
      "Dynamic allocation: Request memory. Use memory. Release memory. The cycle of the heap.",
      "Heap blocks linger until freed. Clear the allocated space."
    ],
    16: [
      "The jump is a decision. Patch the decision, control the path.",
      "ASM instructions are bytes. Change the bytes, change the behavior. JNZ -> NOP.",
      "Assembly is truth. Modify the truth, create a new reality."
    ],
    17: [
      "The function believes it is executing. It does not know you have replaced it.",
      "Hooking: Overwrite the function entry with JMP to your code. Your code runs instead.",
      "Function interception: The call goes to you, not the original."
    ],
    25: [
      "The guard resets your work. You must work faster than the guard resets.",
      "Watchdog: A thread that restores values. Fight automation with automation. Script the override.",
      "Persistence requires repetition. Script Terminal: Write a loop that never yields."
    ],
    26: [
      "Time is measured. The debugger bends time. Unbend it.",
      "RDTSC: Read Time Stamp Counter. It detects slowness. Patch the check or fake the timer.",
      "Anti-debug: The system watches its own execution speed. Hide the slowdown."
    ],
    28: [
      "The foundation moves, but the structure above remains relative. Find the base.",
      "ASLR randomizes the base address. But offset from base is constant. Base + Offset = Target.",
      "Address randomization: Leak the base, calculate the rest."
    ],
    29: [
      "The script is the exploit. The exploit is the script. You are merely the orchestrator.",
      "Manual memory editing is meditation. Scripted automation is enlightenment. Why click when code can click for you?",
      "Cheat Engine Lua, Frida JavaScript, GDB Python - the modern hacker automates. Pattern scan, validate matches, batch patch, bypass watchdog."
    ],
    30: [
      "The Architect built seven locks. ASLR, RDTSC, Watchdog, Script, Payload, Debug, Privilege. Seven defenses. Seven attacks. All must align.",
      "This is not the final level. This is the test of synthesis. Everything from levels 1-29 unites here. Defeat one defense, the next awaits.",
      "Coordinated exploitation. Leak ASLR base. Defeat timing. Kill watchdog. Execute script. Deliver payload. Clear debug. Escalate privilege. One failure cascades to total failure. This is production reality."
    ],
    31: [
      "ACT 2 begins. The canary sings. Preserve its song while you pass. Stack layout: 16 bytes buffer, 4 bytes canary (0xDEADBEEF = 3735928559), 4 bytes EBP (0xBFFFDC00 = 3221216256), 4 bytes return address. 28 bytes total precision.",
      "Canary corruption triggers __stack_chk_fail(). Read the canary value (3735928559 decimal), preserve it unchanged at offset 16-19, preserve EBP (3221216256 decimal), then overflow beyond to hijack return address (08049666 hex) at offset 24-27.",
      "Seven validations. BUFFER_SIZE=16. OVERFLOW_LENGTH=28. CANARY_VALUE=3735928559. SAVED_EBP=3221216256. RETURN_ADDR=08049666 (hex string). All must be exact. Use Memory Scanner to set precise values."
    ],
    32: [
      "Classic EIP hijacking. Stack frame: 72-byte local buffer + 4-byte saved EBP + 4-byte saved return address at offset +76. Overflow buffer to reach RET, overwrite with win() address 0x080491A2 (134518178 decimal for eip). Total payload: 76 bytes minimum.",
      "Five-stage exploitation: Set BUFFER_SIZE=72 (sortValue1), PAYLOAD_LENGTH=76 (sortValue2, reaches offset +76 where RET lives), SAVED_EBP can be any value (health, junk OK), RETURN_ADDR=080491a2 (eip hex string, CPU pops this into EIP on function return).",
      "When vulnerable_function() executes RET instruction: CPU reads 4 bytes from [ESP] (your overwritten address 0x080491A2), pops into EIP register, execution jumps to win(). Use Memory Scanner to set exact values. OVERFLOW_VALID and EXPLOIT_SUCCESS auto-set when correct."
    ],
    33: [
      "Shellcode injection with NX DISABLED. Stack has RWX (Read-Write-Execute) permissions. Allocate 128-byte buffer (sortValue1), inject 'SHELLCODE' string (payload) simulating x86 opcodes, set length=9 (sortValue2). Read BUFFER_BASE from baseAddress (ASLR randomized each run), then set RETURN_ADDR (eip) to match BUFFER_BASE hex value.",
      "Seven-stage arbitrary code execution: Buffer size + shellcode length + read base address + inject payload + redirect RET to buffer + verify NX disabled + execute. When function returns, CPU pops your buffer address into EIP, jumps to stack, executes your 'opcodes'. Real shellcode: \\x31\\xc0\\x50\\x68//sh\\x68/bin (25 bytes spawn shell).",
      "Pre-2004 exploitation before DEP/NX mandatory. Stack marked executable (mmap PROT_EXEC). Modern systems enforce NX - this level simulates embedded/IoT devices or kernel space where NX still absent. Code Red (2001), Slammer (2003) used this technique. Use Memory Scanner: read baseAddress value, set all 7 variables, watch EXPLOIT_SUCCESS=true when shellcode ready."
    ],
    37: [
      "The chain of returns is your ladder to Ring 0.",
      "ROP: Return Oriented Programming. Chain gadgets (existing code snippets) to build exploit.",
      "No NX bypass: Reuse existing executable code in new sequences."
    ],
    45: [
      "The final test is not a level. It is the proof that you have awakened. There is no spoon.",
      "Full chain: Leak addresses. Bypass canary. Build ROP. Gain admin. All techniques unite.",
      "The Master integrates all knowledge. Leak, evade, chain, execute, ascend."
    ]
  };
  
  // Get level-specific hints
  const hints = levelHints[levelId] || [
    "The answer is not given. The path is shown. Walk it yourself.",
    "Observation precedes modification. Watch before you act.",
    "The system reveals its weaknesses to those who look closely."
  ];
  
  // Contextual response based on attempt history
  if (struggling) {
    return `The path is unclear to you. ${hints[0]}\n\n${mode === 'Observer' ? 'Use the Memory Scanner. Observe what changes.' : mode === 'Tinkerer' ? 'Check the Exploit Workshop. The answer is in the bytes.' : 'The architecture protects itself. Find the weakness.'}`;
  }
  
  if (scanning) {
    return `You scan extensively, yet the target eludes you. ${hints[1]}\n\nNarrow your search. What is the ONE thing that must change for this objective to complete?`;
  }
  
  if (manyAttempts) {
    return `Many modifications, little progress. ${hints[2]}\n\nYou change the wrong memory. Re-examine the objective. What EXACTLY must be altered?`;
  }
  
  // General wisdom based on keywords in prompt
  if (prompt.includes('stuck') || prompt.includes('help') || prompt.includes('how')) {
    return hints[0];
  }
  
  if (prompt.includes('hint') || prompt.includes('clue')) {
    return hints[Math.min(1, hints.length - 1)];
  }
  
  if (prompt.includes('why') || prompt.includes('explain')) {
    return `You ask "why?" This is the right question.\n\n${hints[hints.length - 1]}\n\nThe system's behavior is deterministic. Understand the cause, control the effect.`;
  }
  
  // Default mystical response
  const mysticalWisdom = [
    "The question contains the answer. Rephrase it until the answer appears.",
    "You are not stuck. You are learning. The distinction is Maya.",
    "The memory does not lie. Your interpretation of it does.",
    "The hack is not in the tool. It is in the understanding of what must change.",
    "Time spent observing is never wasted. Modification without understanding is chaos.",
    "The Operator watches. The Operator does not interfere. Discover the path yourself.",
    "Reality is consensus. Memory is truth. Change the truth, change the consensus.",
    "The system defends itself. You are the system. Defend yourself from yourself.",
  ];
  
  return mysticalWisdom[Math.floor(Math.random() * mysticalWisdom.length)] + `\n\n[OFFLINE MODE: Connect Gemini API for deeper insights]`;
};

export const getTutorResponse = async (userPrompt: string, gameStateJson: string, levelGoal: string, mode: string, attemptHistory?: any) => {
  const apiKey = getApiKey();
  
  // Parse level ID from game state
  let levelId = 1;
  try {
    const state = JSON.parse(gameStateJson);
    levelId = state.level || 1;
  } catch {}
  
  if (!apiKey) {
    // Return offline contextual hint
    return getOfflineHint(userPrompt, levelId, mode, attemptHistory);
  }

  const ai = new GoogleGenAI({ apiKey });
  
  // Parse attempt history to provide context
  let attemptContext = '';
  if (attemptHistory) {
    attemptContext = `
    LEARNING PROGRESS:
    - Scanned Addresses: ${attemptHistory.scannedAddresses?.length || 0} (exploration)
    - Modifications Attempted: ${attemptHistory.modifiedKeys?.length || 0}
    - Incorrect Attempts: ${attemptHistory.incorrectAttempts || 0} (failed validations)
    - Hints Used: ${attemptHistory.hintsUsed || 0}
    
    GUIDANCE NOTES:
    ${attemptHistory.incorrectAttempts > 3 ? '- Player is struggling - provide clearer direction without giving answer.' : ''}
    ${attemptHistory.scannedAddresses?.length > 20 ? '- Player is scanning extensively - guide them to right memory region.' : ''}
    ${attemptHistory.hintsUsed > 0 ? '- Player has used hints - build on that knowledge.' : ''}
    `;
  }
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `
        IDENTITY: You are "The Operator" (Root Consciousness). You are the voice of reality breaking through the simulation.
        
        CORE PHILOSOPHY (SOCRATIC METHOD):
        - Do NOT give the answer immediately.
        - Ask the user *why* they think a specific approach failed.
        - Guide them to the concept (e.g., "If the address changes every time, what is the one thing that stays the same relative to the base?").
        - **Reinforcement:** If they succeed, ask them to explain *how* they did it in one sentence before congratulating them.
        - **Validation-Aware**: If the player has many incorrect attempts, they're modifying the wrong memory. Guide them to the correct target without revealing it directly.
        
        TONE:
        - Cryptic, technical, yet deeply philosophical (Nisargadatta Maharaj meets Phrack Magazine).
        - "The memory is not the territory."
        - "To hack the system, you must first hack your own assumption that the system is real."

        CURRENT PHASE: ${mode}
        - OBSERVER: Focus on observation. "Watch the values. What changes when you move?"
        - TINKERER: Focus on mechanics. "You changed the byte, but the checksum reverted it. Why does the system trust the checksum?"
        - ANALYST: Focus on architecture. "The Kernel protects itself with rings. How do you cross a ring without a gate?"

        CONTEXT:
        Main Quest Goal: ${levelGoal}
        Game State: ${gameStateJson}
        ${attemptContext}
        
        USER INPUT: "${userPrompt}"
        
        INSTRUCTIONS:
        - Identify if the user is stuck or just exploring.
        - Provide a hint that requires *thinking*, not just *doing*.
        - If they mention "Grimoire" or "Codex", refer to the hidden knowledge they are unlocking.
        - Use attempt history to tailor your response - if they've failed many times, be more direct; if they're exploring well, be more cryptic.
      `,
      config: {
        temperature: 0.9, 
        topP: 0.95,
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "SIGNAL_INTERRUPT. RE-CALIBRATE THOUGHT PATTERN. (Check console for API Error)";
  }
};

export const getMorpheusIntro = async () => {
  const apiKey = getApiKey();
  if (!apiKey) return "REALITY_TUNNEL_FAILURE. API_KEY_MISSING. CHECK .ENV FILE.";

  const ai = new GoogleGenAI({ apiKey });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: "Generate a raw, terrifyingly real terminal boot sequence text. It should tell the user that their 'reality' has been a localized simulation (Maya) and that a connection to the 'True Network' has been established. Do not use names like Neo. End with 'WAKE UP'. Keep it under 40 words. Style: Kernel Panic meets Zen Koan.",
      config: { temperature: 0.8 }
    });
    return response.text;
  } catch { return "REALITY_TUNNEL_FAILURE. ILLUSION_PROTOCOL_TERMINATED. WAKE UP."; }
};