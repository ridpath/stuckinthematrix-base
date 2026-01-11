import { GameState } from '../types';

export interface FeedbackMessage {
  type: 'success' | 'error' | 'hint' | 'warning' | 'info';
  message: string;
  duration?: number;
  sound?: boolean;
}

export interface ValidationResult {
  success: boolean;
  feedback: string;
  isLuckyGuess?: boolean;
  correctApproach?: boolean;
}

export class FeedbackSystem {
  private static messageQueue: FeedbackMessage[] = [];

  static addMessage(msg: FeedbackMessage): void {
    this.messageQueue.push({
      ...msg,
      duration: msg.duration || 3000,
      sound: msg.sound !== false
    });
  }

  static getMessages(): FeedbackMessage[] {
    return [...this.messageQueue];
  }

  static clearMessages(): void {
    this.messageQueue = [];
  }

  static validateModification(
    key: string,
    oldValue: any,
    newValue: any,
    level: number,
    state: GameState
  ): ValidationResult {
    const levelValidators: Record<number, (k: string, o: any, n: any, s: GameState) => ValidationResult> = {
      1: (k, o, n, s) => {
        if (k === 'health' && n >= 1000) {
          if (o === 10) {
            return {
              success: false,
              feedback: 'Take damage first, then scan for the new value.',
              isLuckyGuess: true,
              correctApproach: false
            };
          }
          return { success: true, feedback: 'Signal integrity restored!', correctApproach: true };
        }
        return { success: false, feedback: 'Modify the correct memory address.', correctApproach: false };
      },
      2: (k, o, n, s) => {
        if (k === 'playerX' && n > 600) {
          return { success: true, feedback: 'Phase shift successful!', correctApproach: true };
        }
        return { success: false, feedback: 'Scan for your X position (Float type).', correctApproach: false };
      },
      3: (k, o, n, s) => {
        if (k === 'ammo' && n > 900) {
          return { success: true, feedback: 'Ammunition cache unlocked!', correctApproach: true };
        }
        if (k === 'baseAddress') {
          return { success: false, feedback: 'Do not modify the pointer - modify what it points to (ammo).', correctApproach: false };
        }
        return { success: false, feedback: 'Find and modify the TRANSIENT_DATA (ammo) value.', correctApproach: false };
      },
      4: (k, o, n, s) => {
        if (k === 'isAdmin' && n === true) {
          return { success: true, feedback: 'Access granted - Privilege escalation successful!', correctApproach: true };
        }
        return { success: false, feedback: 'Toggle the ACCESS_FLAG (isAdmin) to true.', correctApproach: false };
      },
      5: (k, o, n, s) => {
        if (k === 'inventory' && Array.isArray(n) && n[0] === 'TRINITY') {
          return { success: true, feedback: 'Identity spoofed - System recognizes you as TRINITY!', correctApproach: true };
        }
        return { success: false, feedback: 'Overwrite USER_ID_STR bytes to spell TRINITY (54 52 49 4E 49 54 59).', correctApproach: false };
      },
      6: (k, o, n, s) => {
        if (k === 'isNopEnabled' && n === true) {
          return { success: true, feedback: 'NOP patch applied - Security check bypassed!', correctApproach: true };
        }
        return { success: false, feedback: 'Enable OPCODE_OVERWRITE (NOP patch flag).', correctApproach: false };
      },
      7: (k, o, n, s) => {
        if (k === 'doorLocked' && n === false) {
          return { success: true, feedback: 'Lock state flipped - Door opened!', correctApproach: true };
        }
        if (k === 'inventory') {
          return { success: false, feedback: 'You could find a key... or just flip the lock bit directly.', correctApproach: false };
        }
        return { success: false, feedback: 'Change LOCK_STATE (doorLocked) from true to false.', correctApproach: false };
      },
      8: (k, o, n, s) => {
        if (k === 'score') {
          if (n <= 0) {
            return { success: true, feedback: 'Belt velocity modified - Physics engine compromised!', correctApproach: true };
          }
          return { success: false, feedback: 'Set BELT_VELOCITY to 0 or negative to stop/reverse the belt.', correctApproach: false };
        }
        return { success: false, feedback: 'Modify BELT_VELOCITY (score) to control conveyor direction.', correctApproach: false };
      },
      9: (k, o, n, s) => {
        if (k === 'esp' && n === '0x00000400') {
          return { success: true, feedback: 'Stack pointer reset - History erased!', correctApproach: true };
        }
        if (k === 'stack') {
          return { success: false, feedback: 'Do not modify stack contents - modify the ESP pointer itself.', correctApproach: false };
        }
        return { success: false, feedback: 'Change ATTENTION_POINTER (ESP) to 0x00000400.', correctApproach: false };
      },
      10: (k, o, n, s) => {
        if (k === 'heap' && Array.isArray(n) && n.length === 0) {
          return { success: true, feedback: 'Memory freed - Heap cleared!', correctApproach: true };
        }
        if (k === 'baseAddress') {
          return { success: false, feedback: 'Do not modify the pointer - clear the heap array itself.', correctApproach: false };
        }
        return { success: false, feedback: 'Clear the heap array - set it to an empty array [].', correctApproach: false };
      },
      11: (k, o, n, s) => {
        if (k === 'isAdmin' && n === true) {
          return { success: true, feedback: 'Firewall activated - Connection terminated!', correctApproach: true };
        }
        if (k === 'packets') {
          return { success: false, feedback: 'Do not modify packets - toggle the firewall flag instead.', correctApproach: false };
        }
        return { success: false, feedback: 'Enable FIREWALL_STATUS (isAdmin) to block malicious traffic.', correctApproach: false };
      },
      12: (k, o, n, s) => {
        if (k === 'score' && n === 0) {
          return { success: true, feedback: 'XOR key nullified - Encryption bypassed!', correctApproach: true };
        }
        return { success: false, feedback: 'Set XOR_KEY_VAL (score) to 0 to bypass encryption.', correctApproach: false };
      },
      13: (k, o, n, s) => {
        if (k === 'mutexLocked' && n === false) {
          return { success: true, feedback: 'Mutex seized - Lock broken!', correctApproach: true };
        }
        return { success: false, feedback: 'Change SYS_MUTEX_0 (mutexLocked) from true to false.', correctApproach: false };
      },
      14: (k, o, n, s) => {
        if (k === 'score' && n === s.health) {
          return { success: true, feedback: 'Checksum synchronized - Integrity validation passed!', correctApproach: true };
        }
        if (k === 'health') {
          return { success: false, feedback: 'Wrong approach - modify CHECKSUM_EXPECT to match health, not vice versa.', correctApproach: false };
        }
        return { success: false, feedback: 'Set CHECKSUM_EXPECT (score) to match HEALTH_VAL (100).', correctApproach: false };
      },
      15: (k, o, n, s) => {
        if (k === 'score' && n === 1) {
          return { success: true, feedback: 'Data structure linked - Path restored!', correctApproach: true };
        }
        if (k === 'baseAddress') {
          return { success: false, feedback: 'Do not modify the root pointer - link the right child node.', correctApproach: false };
        }
        return { success: false, feedback: 'Set NODE_LINKED (score) to 1 to connect the tree path.', correctApproach: false };
      },
      16: (k, o, n, s) => {
        if (k === 'isNopEnabled' && n === true) {
          return { success: true, feedback: 'NOP patch applied - Jump eliminated, execution flows through!', correctApproach: true };
        }
        if (k === 'doorLocked') {
          return { success: false, feedback: 'Patching ASM is the lesson - enable isNopEnabled flag, not direct doorLocked.', correctApproach: false };
        }
        return { success: false, feedback: 'Enable NOP_PATCH (isNopEnabled) to replace the JZ instruction.', correctApproach: false };
      },
      17: (k, o, n, s) => {
        if (k === 'scriptRunning' && n === true) {
          return { success: true, feedback: 'Script hook active - All validation stages bypassed!', correctApproach: true };
        }
        if (k === 'multiStageStatus') {
          return { success: false, feedback: 'Manual modification detected - use ScriptTerminal to hook the function.', correctApproach: false };
        }
        return { success: false, feedback: 'Activate SCRIPT_HOOK (scriptRunning) to override validation checks.', correctApproach: false };
      },
      18: (k, o, n, s) => {
        if (k === 'isAdmin' && n === true) {
          return { success: true, feedback: 'Trampoline executed - Payload injected into heap space!', correctApproach: true };
        }
        return { success: false, feedback: 'Set AUTH_CHECK (isAdmin) to true via trampoline hook.', correctApproach: false };
      },
      19: (k, o, n, s) => {
        if (k === 'score' && n === 0x401000) {
          return { success: true, feedback: 'Jump table repaired - Case 2 now points to valid handler!', correctApproach: true };
        }
        if (k === 'jumpTableCorrupted') {
          return { success: false, feedback: 'Repair the jump table by setting score to correct address (0x401000).', correctApproach: false };
        }
        return { success: false, feedback: 'Patch JUMP_TABLE_ENTRY (score) to 0x401000 (4198400 decimal).', correctApproach: false };
      },
      20: (k, o, n, s) => {
        if (k === 'doorLocked' && n === false) {
          return { success: true, feedback: 'Opaque predicate bypassed - Impossible condition forced!', correctApproach: true };
        }
        return { success: false, feedback: 'Change OBSCURE_LOCK (doorLocked) from true to false.', correctApproach: false };
      },
      21: (k, o, n, s) => {
        if (k === 'xorKey' && n === 0x52) {
          return { success: true, feedback: 'XOR constraint solved - Key unlocked! (0x52 ^ 0x41 = 0x13)', correctApproach: true };
        }
        if (k === 'xorKey' && n !== 0x52) {
          return { success: false, feedback: `Wrong key: ${n} ^ 0x41 = ${(n ^ 0x41).toString(16)}. Need result to be 0x13.`, correctApproach: false };
        }
        return { success: false, feedback: 'Calculate INPUT_KEY: What value XORed with 0x41 gives 0x13?', correctApproach: false };
      },
      22: (k, o, n, s) => {
        const allStagesComplete = s.multiStageStatus[0] && s.multiStageStatus[1] && s.multiStageStatus[2];
        if (allStagesComplete) {
          return { success: true, feedback: 'All validation stages satisfied - Cerberus defeated!', correctApproach: true };
        }
        return { success: false, feedback: 'Check System Monitor > C_Solver to see stage requirements.', correctApproach: false };
      },
      23: (k, o, n, s) => {
        if (k === 'serialInput' && n === 'VALID_KEY') {
          return { success: true, feedback: 'Algorithm reversed - ASCII sum equals 100!', correctApproach: true };
        }
        const input = String(n || '');
        let sum = 0;
        for (let i = 0; i < input.length; i++) sum += input.charCodeAt(i);
        if (sum !== 100) {
          return { success: false, feedback: `Current string ASCII sum: ${sum}. Need exactly 100. Try single char 'd' (ASCII 100).`, correctApproach: false };
        }
        return { success: false, feedback: 'Input string whose character ASCII values sum to 100.', correctApproach: false };
      },
      24: (k, o, n, s) => {
        if (k === 'health' && n > 100 && s.isNopEnabled) {
          return { success: true, feedback: 'Checksum check disabled - Health modified without triggering alarm!', correctApproach: true };
        }
        if (k === 'health' && n > 100 && !s.isNopEnabled) {
          return { success: false, feedback: 'Alarm triggered! NOP the checksum comparison first (isNopEnabled).', correctApproach: false };
        }
        if (k === 'isNopEnabled' && n === true) {
          return { success: false, feedback: 'Good - NOP enabled. Now modify health > 100 to complete objective.', correctApproach: false };
        }
        return { success: false, feedback: 'First NOP the checksum, then increase health above 100.', correctApproach: false };
      },
      25: (k, o, n, s) => {
        if (k === 'health' && n > 1000) {
          if (s.scriptRunning) {
            return { success: true, feedback: 'Script automation successful - Outpacing the watchdog!', correctApproach: true };
          }
          return { success: false, feedback: 'Manual modification detected - watchdog will reset this. Use ScriptTerminal automation.', correctApproach: false };
        }
        if (k === 'scriptRunning' && n === true) {
          return { success: false, feedback: 'Script running - now ensure it writes health > 1000 faster than watchdog resets.', correctApproach: false };
        }
        return { success: false, feedback: 'Activate scriptRunning with a loop that writes health to 9999 continuously.', correctApproach: false };
      },
      26: (k, o, n, s) => {
        if (k === 'debugDetected' && n === false && s.isAdmin) {
          return { success: true, feedback: 'Anti-debug bypass complete - RDTSC timing check defeated!', correctApproach: true };
        }
        if (k === 'debugDetected' && n === false && !s.isAdmin) {
          return { success: false, feedback: 'Debug flag patched, but ADMIN_ACCESS still required.', correctApproach: false };
        }
        if (k === 'isAdmin' && n === true && s.debugDetected) {
          return { success: false, feedback: 'Admin set, but debugDetected must be false. Patch the DEBUG_FLAG.', correctApproach: false };
        }
        return { success: false, feedback: 'Set debugDetected to false AND isAdmin to true to bypass timing checks.', correctApproach: false };
      },
      27: (k, o, n, s) => {
        if (k === 'health' && n > 9000 && !s.debugDetected) {
          if (s.scriptRunning) {
            return { success: true, feedback: 'Multi-vector attack successful - Integrity + Debug both bypassed!', correctApproach: true };
          }
          return { success: false, feedback: 'Health high but watchdog will reset without script. Enable scriptRunning.', correctApproach: false };
        }
        if (k === 'scriptRunning' && n === true) {
          return { success: false, feedback: 'Script active - now patch debugDetected to false and ensure health > 9000.', correctApproach: false };
        }
        if (k === 'debugDetected' && n === false) {
          return { success: false, feedback: 'Debug bypassed - now use script to freeze health > 9000.', correctApproach: false };
        }
        return { success: false, feedback: 'Combine scripting (health freeze) + debug bypass (debugDetected = false).', correctApproach: false };
      },
      28: (k, o, n, s) => {
        if (k === 'pointerChainBase' && n !== '000000' && n !== '123456') {
          return { success: true, feedback: 'ASLR concepts understood - Base address located via offset calculation!', correctApproach: true };
        }
        if (k === 'baseAddress') {
          return { success: false, feedback: 'Do not chase the shifting base - use pointer offsets to calculate relative positions.', correctApproach: false };
        }
        return { success: false, feedback: 'Modify pointerChainBase to show understanding of relative addressing (any value except defaults).', correctApproach: false };
      },
      29: (k, o, n, s) => {
        if (k === 'health' && n === 9999 && s.scriptRunning) {
          return { success: true, feedback: 'Lua automation successful - Script scan + write executed perfectly!', correctApproach: true };
        }
        if (k === 'health' && n === 9999 && !s.scriptRunning) {
          return { success: false, feedback: 'Manual modification detected - use ScriptTerminal automation instead.', correctApproach: false };
        }
        if (k === 'scriptRunning' && n === true) {
          return { success: false, feedback: 'Script running - ensure it scans for 100 and writes 9999.', correctApproach: false };
        }
        return { success: false, feedback: 'Write a Lua script: scan(100), then write(addr, 9999). Enable scriptRunning.', correctApproach: false };
      },
      30: (k, o, n, s) => {
        const allComplete = s.health > 9000 && !s.debugDetected && s.isAdmin;
        if (allComplete) {
          return { success: true, feedback: 'MASTERY ACHIEVED - All systems compromised, welcome to The Source!', correctApproach: true };
        }
        if (k === 'health' && n > 9000) {
          if (!s.scriptRunning) {
            return { success: false, feedback: 'Health modified but integrity checks will revert without script automation.', correctApproach: false };
          }
          if (s.debugDetected) {
            return { success: false, feedback: 'Health frozen but anti-debug still active. Patch debugDetected.', correctApproach: false };
          }
          if (!s.isAdmin) {
            return { success: false, feedback: 'Health frozen, debug bypassed, but missing ADMIN access.', correctApproach: false };
          }
        }
        if (k === 'scriptRunning' && n === true) {
          return { success: false, feedback: 'Script active - now patch debugDetected = false, isAdmin = true, health > 9000.', correctApproach: false };
        }
        return { success: false, feedback: 'Combine all skills: Script (health), Debug bypass, Admin patch. Check each requirement.', correctApproach: false };
      }
    };

    const validator = levelValidators[level];
    if (validator) {
      return validator(key, oldValue, newValue, state);
    }

    return { success: true, feedback: '', correctApproach: true };
  }

  static getProgressiveHint(level: number, timeStuck: number, state: GameState): string | null {
    const levelHints: Record<number, string[]> = {
      1: [
        'Try scanning for the current health value (10).',
        'Take damage by walking into the void hazard, then scan again.',
        'Find the changed value and modify it to 1000.'
      ],
      2: [
        'Your X position is stored as a Float, not an Integer.',
        'Scan for your current X position, move slightly, then scan again.',
        'Once found, change your X coordinate to a value greater than 600.'
      ],
      3: [
        'Look for the ammo counter in memory (starts at 50).',
        'Find THE_WITNESS pointer (static address) that points to ammo location.',
        'Modify the TRANSIENT_DATA (ammo) value to exceed 900.'
      ],
      4: [
        'Look for the ACCESS_FLAG boolean in memory.',
        'Scan for value 0 (false) or use Boolean type scan.',
        'Change the value from 0 (false) to 1 (true) to unlock the gate.'
      ],
      5: [
        'Open the Hex Editor to see raw bytes.',
        'Find USER_ID_STR at offset 100 - currently contains GUEST.',
        'Overwrite bytes to spell TRINITY: 54 52 49 4E 49 54 59 in hex.'
      ],
      6: [
        'Find the OPCODE_OVERWRITE flag at offset 0x08.',
        'This flag controls whether NOP patch is enabled.',
        'Change the value from 0 (disabled) to 1 (enabled) to bypass the security check.'
      ],
      7: [
        'Look for LOCK_STATE boolean controlling the door.',
        'Current value: 1 (true/locked). Required: 0 (false/unlocked).',
        'Flip the bit to open the door without finding a key.'
      ],
      8: [
        'The conveyor belt velocity is controlled by BELT_VELOCITY at 0x90.',
        'Current value: 12.0 (pushing you backwards/left).',
        'Set to 0 to stop, or negative value (e.g., -20) to reverse direction.'
      ],
      9: [
        'The stack pointer (ESP) marks the boundary of active stack memory.',
        'Find ATTENTION_POINTER (ESP) in memory - currently at 0xBFFF0000.',
        'Change ESP to 0x00000400 (hex: 400) to reset the stack and clear history.'
      ],
      10: [
        'The heap contains unreferenced memory allocations.',
        'Find the heap array in memory - it contains 3 objects.',
        'Clear the heap by setting it to an empty array [] to free all memory.'
      ],
      11: [
        'Check System Monitor > Net_Sniff to see the malicious packet from 192.168.1.50.',
        'Find FIREWALL_STATUS boolean at offset 0x300.',
        'Set FIREWALL_STATUS to true (1) to block the connection.'
      ],
      12: [
        'The XOR cipher encrypts coordinates: Real_Pos = Encrypted_Pos XOR Key.',
        'Current key is 65 (0x41). If key is 0, XOR returns the original value.',
        'Set XOR_KEY_VAL (score) to 0 to bypass encryption.'
      ],
      13: [
        'A mutex lock is blocking access - another thread won\'t release it.',
        'Find SYS_MUTEX_0 at offset 0x450 - currently locked (true).',
        'Force the mutex to false (0) to break the deadlock.'
      ],
      14: [
        'The system validates data integrity: HEALTH must equal CHECKSUM.',
        'HEALTH_VAL is 100, but CHECKSUM_EXPECT is 999 - they don\'t match.',
        'Set CHECKSUM_EXPECT (score) to 100 to match health.'
      ],
      15: [
        'The binary tree path is broken - Root->Right pointer is null.',
        'Find NODE_LINKED flag at offset 0x600 - currently 0 (disconnected).',
        'Set NODE_LINKED to 1 to establish the tree connection.'
      ],
      16: [
        'Open ExploitWorkshop > Debugger to see disassembly at 0x0040100E.',
        'The instruction JZ (0x74) creates a conditional jump to "Access Denied".',
        'Enable isNopEnabled flag to replace JZ with NOP - execution flows through instead of jumping.'
      ],
      17: [
        'Three validation functions must all return true - that\'s tedious.',
        'Open ScriptTerminal tab - write a script to hook the function return.',
        'Set scriptRunning to true to force all multiStageStatus entries to true.'
      ],
      18: [
        'The function at 0x00401000 is only 5 bytes - not enough for your payload.',
        'Concept: Write a JMP to heap space, execute payload there, JMP back.',
        'Set isAdmin to true to simulate successful trampoline hook execution.'
      ],
      19: [
        'A switch statement uses a Jump Table - array of addresses for each case.',
        'Case 2 points to invalid address (crash). You need to repair it.',
        'Set score to 0x401000 (decimal: 4198400) to patch the corrupted table entry.'
      ],
      20: [
        'The code checks: if (EAX ^ EAX != 0) { lock_door(); } - This is always false.',
        'Obfuscation trick: condition never true, but confuses analysis tools.',
        'Force doorLocked to false to bypass this "opaque predicate" check.'
      ],
      21: [
        'The gate requires: KEY ^ 0x41 == 0x13.',
        'XOR is reversible: If A ^ B = C, then C ^ B = A.',
        'Calculate 0x13 ^ 0x41 = 0x52 (decimal: 82). Set xorKey to 0x52.'
      ],
      22: [
        'Cerberus has three heads (validation stages) - all must be satisfied.',
        'Check System Monitor > C_Solver tab to see each stage requirement.',
        'Modify memory to satisfy Length Check, Prefix Check, and Value Check simultaneously.'
      ],
      23: [
        'The algorithm sums ASCII values of input characters - total must be 100.',
        'Example: \'d\' has ASCII value 100. That works!',
        'Modify serialInput to any string whose character codes sum to 100 (e.g., "d").'
      ],
      24: [
        'System validates: HEALTH must match CHECKSUM. If you change health, alarm triggers.',
        'First NOP the checksum comparison instruction (set isNopEnabled to true).',
        'Then increase health above 100 to complete the objective without triggering alarm.'
      ],
      25: [
        'A watchdog resets PROTECTED_VAL every 40 ticks. Manual edits cannot outpace it.',
        'Open ScriptTerminal. Write a loop: while true do write(health_addr, 9999) end',
        'Your script writes faster than the watchdog resets. Enable scriptRunning to execute the loop.'
      ],
      26: [
        'Anti-debug uses RDTSC (CPU timestamp counter). Pausing with debugger creates timing gaps.',
        'The system checks: if (Time_End - Time_Start > threshold) then DEBUG_DETECTED.',
        'Patch DEBUG_FLAG (debugDetected) to false AND set ADMIN_ACCESS (isAdmin) to true to bypass.'
      ],
      27: [
        'Three defenses: Integrity checks (reset health), Anti-Debug (detects tools), Multi-layer.',
        'First: Write script in ScriptTerminal to continuously freeze health > 9000.',
        'Second: Patch IS_DEBUGGED (debugDetected) to false. Both must succeed simultaneously.'
      ],
      28: [
        'ASLR randomizes base addresses each run. Absolute addresses (0x100) become invalid.',
        'Only relative offsets remain constant: Target = Base + Offset.',
        'Modify SOURCE_BASE (pointerChainBase) to demonstrate understanding of base-relative addressing.'
      ],
      29: [
        'Manual memory edits are inefficient. Automation via Lua scripting is required.',
        'Open ScriptTerminal. Use: addr = scan(100); write(addr, 9999);',
        'Enable scriptRunning to execute the automated scan-and-write sequence.'
      ],
      30: [
        'Boss level: ASLR active, Integrity checks active, Anti-Debug active. All systems hostile.',
        'Strategy 1: ScriptTerminal - write loop to freeze health > 9000 (beats integrity).',
        'Strategy 2: Patch debugDetected = false (beats anti-debug). Strategy 3: Set isAdmin = true (access).'
      ]
    };

    const hints = levelHints[level];
    if (!hints) return null;

    if (timeStuck < 60000) return null;
    if (timeStuck < 120000) return hints[0];
    if (timeStuck < 180000) return hints[1];
    return hints[2];
  }

  static trackAttempt(state: GameState, key: string, isCorrect: boolean): void {
    if (!state.attemptHistory) {
      state.attemptHistory = {
        scannedAddresses: [],
        modifiedKeys: [],
        incorrectAttempts: 0,
        hintsUsed: 0
      };
    }

    if (!state.attemptHistory.modifiedKeys.includes(key)) {
      state.attemptHistory.modifiedKeys.push(key);
    }

    if (!isCorrect) {
      state.attemptHistory.incorrectAttempts++;
    }
  }

  static getSuccessFeedback(level: number, attempts: number, timeMs: number): FeedbackMessage {
    const isPerfect = attempts === 0;
    const isFast = timeMs < 30000;

    let message = 'Objective complete.';
    if (isPerfect && isFast) {
      message = 'FLAWLESS EXECUTION - First try, efficient solve.';
    } else if (isPerfect) {
      message = 'CLEAN SOLVE - No incorrect modifications.';
    } else if (isFast) {
      message = 'SPEED RUN - Quick completion.';
    }

    return {
      type: 'success',
      message,
      duration: 4000,
      sound: true
    };
  }

  static getFailureFeedback(key: string, level: number): FeedbackMessage {
    const levelSpecific: Record<number, Record<string, string>> = {
      1: {
        'ammo': 'Wrong target - you need to modify HEALTH, not ammo.',
        'score': 'Wrong target - focus on SIGNAL_INTEGRITY (health).',
        'playerX': 'Wrong target - this level is about health scanning.'
      },
      2: {
        'health': 'Wrong target - you need to modify your X POSITION, not health.',
        'ammo': 'Wrong target - this is about float coordinates, not ammo.',
        'playerY': 'Wrong axis - modify X coordinate, not Y.'
      },
      3: {
        'health': 'Wrong target - focus on AMMO, not health.',
        'playerX': 'Wrong target - this level teaches pointer scanning for ammo.',
        'baseAddress': 'Do not modify the pointer itself - modify what it points to (ammo).'
      },
      4: {
        'health': 'Wrong target - you need to flip the ACCESS_FLAG (isAdmin).',
        'ammo': 'Wrong target - find and toggle the isAdmin boolean.',
        'playerX': 'Wrong target - this is about privilege escalation via boolean flip.'
      },
      5: {
        'health': 'Wrong target - you need to modify the USER_ID_STR string.',
        'ammo': 'Wrong target - this level is about string/hex editing.',
        'isAdmin': 'Wrong approach - overwrite the identity STRING, not admin flag.'
      },
      6: {
        'health': 'Wrong target - enable the OPCODE_OVERWRITE (NOP patch) flag.',
        'ammo': 'Wrong target - this is about ASM patching, not ammo.',
        'isAdmin': 'Wrong target - you need NOP patch, not admin rights.'
      },
      7: {
        'health': 'Wrong target - flip the LOCK_STATE (doorLocked) boolean.',
        'ammo': 'Wrong target - this is about state manipulation, not combat.',
        'isAdmin': 'Wrong target - focus on the door lock, not admin flag.'
      },
      8: {
        'health': 'Wrong target - modify BELT_VELOCITY (score), not health.',
        'ammo': 'Wrong target - this is about physics/velocity manipulation.',
        'isAdmin': 'Wrong target - control the conveyor belt velocity.'
      },
      9: {
        'stack': 'Wrong target - do not modify stack contents, modify the ESP pointer.',
        'health': 'Wrong target - this level teaches stack pointer manipulation.',
        'ammo': 'Wrong target - find and modify ATTENTION_POINTER (ESP).',
        'maxStackSize': 'Wrong target - modify ESP, not the stack size limit.'
      },
      10: {
        'baseAddress': 'Wrong target - do not modify the pointer, clear the heap array.',
        'health': 'Wrong target - this level is about heap memory management.',
        'ammo': 'Wrong target - clear the heap array to free memory.',
        'esp': 'Wrong target - this is heap, not stack.'
      },
      11: {
        'packets': 'Wrong target - do not modify packets, toggle the firewall.',
        'health': 'Wrong target - activate FIREWALL_STATUS (isAdmin).',
        'ammo': 'Wrong target - this is about network filtering.',
        'score': 'Wrong target - toggle the firewall boolean.'
      },
      12: {
        'health': 'Wrong target - modify XOR_KEY_VAL (score), not health.',
        'ammo': 'Wrong target - this is about cryptographic bypass.',
        'isAdmin': 'Wrong target - nullify the XOR key to bypass encryption.'
      },
      13: {
        'health': 'Wrong target - unlock SYS_MUTEX_0 (mutexLocked).',
        'ammo': 'Wrong target - this is about concurrency/synchronization.',
        'isAdmin': 'Wrong target - break the mutex deadlock.'
      },
      14: {
        'health': 'Wrong approach - modify the checksum to match health, not vice versa.',
        'ammo': 'Wrong target - synchronize CHECKSUM_EXPECT with HEALTH_VAL.',
        'isAdmin': 'Wrong target - this is about data integrity validation.'
      },
      15: {
        'baseAddress': 'Wrong target - do not modify the root pointer, link the child node.',
        'health': 'Wrong target - this is about data structure patching.',
        'ammo': 'Wrong target - set NODE_LINKED flag to connect the tree.',
        'esp': 'Wrong target - this is about tree structures, not stack.'
      },
      16: {
        'doorLocked': 'Wrong approach - the lesson is ASM patching, not direct memory modification.',
        'health': 'Wrong target - this level teaches NOP instruction patching.',
        'ammo': 'Wrong target - enable the NOP_PATCH flag (isNopEnabled).',
        'score': 'Wrong target - patch the JZ instruction via isNopEnabled.'
      },
      17: {
        'multiStageStatus': 'Wrong approach - use ScriptTerminal to hook the function, not manual array edit.',
        'health': 'Wrong target - this is about function hooking via scripting.',
        'ammo': 'Wrong target - activate scriptRunning to bypass validations.',
        'score': 'Wrong target - hook the validation function using ScriptTerminal.'
      },
      18: {
        'health': 'Wrong target - this level teaches trampoline hooking concepts.',
        'ammo': 'Wrong target - modify AUTH_CHECK (isAdmin) via trampoline.',
        'score': 'Wrong target - the objective requires setting isAdmin to true.',
        'doorLocked': 'Wrong target - focus on privilege escalation (isAdmin).'
      },
      19: {
        'jumpTableCorrupted': 'Wrong approach - repair by patching the address value (score), not the flag.',
        'health': 'Wrong target - this is about jump table repair in switch statements.',
        'ammo': 'Wrong target - patch the corrupted jump table entry (score to 0x401000).',
        'doorLocked': 'Wrong target - fix the switch-case jump table pointer.'
      },
      20: {
        'health': 'Wrong target - this level is about deobfuscation and opaque predicates.',
        'ammo': 'Wrong target - bypass the OBSCURE_LOCK (doorLocked).',
        'score': 'Wrong target - flip the doorLocked boolean to bypass the trick condition.',
        'isAdmin': 'Wrong target - focus on the obfuscated lock mechanism.'
      },
      21: {
        'health': 'Wrong target - this is a cryptography constraint puzzle.',
        'ammo': 'Wrong target - solve the XOR equation: KEY ^ 0x41 = 0x13.',
        'score': 'Wrong target - modify INPUT_KEY (xorKey) to 0x52.',
        'doorLocked': 'Wrong target - satisfy the XOR constraint with correct key value.'
      },
      22: {
        'health': 'Wrong target - check System Monitor > C_Solver for stage requirements.',
        'ammo': 'Wrong target - satisfy all three Cerberus validation stages.',
        'score': 'Wrong target - this is about multi-stage pipeline validation.',
        'doorLocked': 'Wrong target - complete all stages shown in C_Solver tab.'
      },
      23: {
        'health': 'Wrong target - this level is about algorithm reversing.',
        'ammo': 'Wrong target - modify serialInput with string whose ASCII sum = 100.',
        'score': 'Wrong target - the password is based on character ASCII values.',
        'doorLocked': 'Wrong target - reverse the authentication algorithm.'
      },
      24: {
        'score': 'Wrong target - first disable checksum (isNopEnabled), then modify health.',
        'ammo': 'Wrong target - this is about checksum evasion via NOP patching.',
        'doorLocked': 'Wrong target - NOP the integrity check, then increase health.',
        'isAdmin': 'Wrong target - complete objective: NOP check + health > 100.'
      },
      25: {
        'ammo': 'Wrong target - this level teaches automated scripting to outpace watchdog resets.',
        'score': 'Wrong target - use ScriptTerminal to continuously write health > 1000.',
        'isAdmin': 'Wrong target - the objective is persistence via script automation.',
        'doorLocked': 'Wrong target - focus on scriptRunning and health modification.'
      },
      26: {
        'health': 'Wrong target - this level is about anti-debug (RDTSC timing) bypass.',
        'ammo': 'Wrong target - patch debugDetected to false and set isAdmin to true.',
        'score': 'Wrong target - the objective requires both debug bypass and admin access.',
        'doorLocked': 'Wrong target - defeat the timing check by patching memory flags.'
      },
      27: {
        'ammo': 'Wrong target - this is multi-layered defense combining script + debug bypass.',
        'score': 'Wrong target - use ScriptTerminal to freeze health AND patch debugDetected.',
        'isAdmin': 'Wrong target - objective is health > 9000 with scriptRunning + no debug.',
        'doorLocked': 'Wrong target - combine automation and anti-debug techniques.'
      },
      28: {
        'health': 'Wrong target - this level teaches ASLR and relative addressing concepts.',
        'ammo': 'Wrong target - understand base-relative offsets, not absolute addresses.',
        'score': 'Wrong target - modify pointerChainBase to show ASLR understanding.',
        'isAdmin': 'Wrong target - the lesson is about pointer arithmetic with randomized bases.'
      },
      29: {
        'ammo': 'Wrong target - this level requires Lua scripting automation.',
        'score': 'Wrong target - write script to scan(100) then write(addr, 9999).',
        'isAdmin': 'Wrong target - objective is automated scan + write via ScriptTerminal.',
        'doorLocked': 'Wrong target - focus on scriptRunning and health = 9999.'
      },
      30: {
        'ammo': 'Wrong target - boss level requires health > 9000 + debug bypass + admin.',
        'score': 'Wrong target - combine script automation, debug patch, and admin access.',
        'doorLocked': 'Wrong target - all three defenses active: integrity, anti-debug, ASLR.'
      }
    };

    const specific = levelSpecific[level]?.[key];
    if (specific) {
      return {
        type: 'error',
        message: specific,
        duration: 3000,
        sound: true
      };
    }

    return {
      type: 'error',
      message: `Modifying ${key} won't help with this objective.`,
      duration: 3000,
      sound: true
    };
  }
}
