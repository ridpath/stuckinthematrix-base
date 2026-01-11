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
