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
        'Look for the ammo counter in memory.',
        'Scan for current ammo (30), fire a shot, scan again.',
        'Modify the ammo value to exceed 50.'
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
