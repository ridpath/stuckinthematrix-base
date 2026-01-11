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
