import { SIDE_QUESTS } from '../sideQuests';
import { GameState } from '../types';

interface ValidationResult {
  questId: number;
  title: string;
  passed: boolean;
  errors: string[];
  warnings: string[];
}

interface ValidationReport {
  totalQuests: number;
  passed: number;
  failed: number;
  results: ValidationResult[];
}

export function validateSideQuests(): ValidationReport {
  const results: ValidationResult[] = [];
  let passed = 0;
  let failed = 0;

  for (const quest of SIDE_QUESTS) {
    if (quest.id > 40) {
      continue;
    }

    const errors: string[] = [];
    const warnings: string[] = [];

    if (!quest.title || quest.title.trim() === '') {
      errors.push('Missing title');
    }

    if (!quest.filename || quest.filename.trim() === '') {
      errors.push('Missing filename');
    }

    if (!quest.description || quest.description.trim() === '') {
      errors.push('Missing description');
    }

    if (!quest.component) {
      errors.push('Missing component');
    }

    if (!quest.memoryLayout) {
      errors.push('Missing memoryLayout');
    } else if (!Array.isArray(quest.memoryLayout)) {
      errors.push('memoryLayout must be an array');
    } else {
      quest.memoryLayout.forEach((target, idx) => {
        if (!target.key) {
          errors.push(`memoryLayout[${idx}]: Missing key`);
        }
        if (!target.label) {
          errors.push(`memoryLayout[${idx}]: Missing label`);
        }
        if (!target.type) {
          errors.push(`memoryLayout[${idx}]: Missing type`);
        }
        if (target.offset === undefined) {
          errors.push(`memoryLayout[${idx}]: Missing offset`);
        }
      });
    }

    if (!quest.initialState) {
      errors.push('Missing initialState');
    } else if (typeof quest.initialState !== 'object') {
      errors.push('initialState must be an object');
    } else {
      if (quest.memoryLayout) {
        quest.memoryLayout.forEach(target => {
          if (!(target.key in quest.initialState)) {
            errors.push(`initialState missing key: ${target.key}`);
          }
        });
      }
    }

    if (!quest.objective) {
      errors.push('Missing objective function');
    } else if (typeof quest.objective !== 'function') {
      errors.push('objective must be a function');
    } else {
      try {
        const mockGameState: Partial<GameState> = {
          archiveMemory: quest.initialState,
          level: 1,
          health: 100,
          ammo: 50,
          playerX: 0,
          playerY: 0,
          baseAddress: '0x400000',
          isGameOver: false,
          bsodActive: false,
          sideQuestIndex: 0,
          isArchiveOpen: false,
          agentInterdictionActive: false,
          interdictionStage: 0,
          phreakingActive: false,
          phreakingCompleted: false,
          espEnabled: false,
          ghostMode: false,
          activeTool: 'scanner',
          monitorTab: 'memory',
          basementOpen: false,
          konamiProgress: 0,
          notificationQueue: [],
          fuzzer: { isRunning: false, iterations: 0, lastCrash: null }
        };

        const initialResult = quest.objective(mockGameState as GameState);
        if (typeof initialResult !== 'boolean') {
          errors.push('objective function must return boolean');
        }

        if (initialResult === true) {
          warnings.push('Quest objective is already satisfied in initial state');
        }

        const completedState = { ...mockGameState };
        if (quest.memoryLayout && quest.memoryLayout.length > 0) {
          const firstTarget = quest.memoryLayout[0];
          const testState = { ...quest.initialState };
          
          if (firstTarget.type === 'bool') {
            testState[firstTarget.key] = !testState[firstTarget.key];
          } else if (firstTarget.type === 'int') {
            testState[firstTarget.key] = (testState[firstTarget.key] || 0) + 1000;
          } else if (firstTarget.type === 'float') {
            testState[firstTarget.key] = (testState[firstTarget.key] || 0) + 1000;
          } else if (firstTarget.type === 'string') {
            testState[firstTarget.key] = 'MODIFIED';
          }
          
          completedState.archiveMemory = testState;
        }
      } catch (err) {
        errors.push(`objective function threw error: ${err}`);
      }
    }

    const questPassed = errors.length === 0;
    if (questPassed) {
      passed++;
    } else {
      failed++;
    }

    results.push({
      questId: quest.id,
      title: quest.title,
      passed: questPassed,
      errors,
      warnings
    });
  }

  return {
    totalQuests: SIDE_QUESTS.filter(q => q.id <= 40).length,
    passed,
    failed,
    results
  };
}

export function printValidationReport(report: ValidationReport): string {
  const lines: string[] = [];
  
  lines.push('='.repeat(80));
  lines.push('SIDE QUEST VALIDATION REPORT');
  lines.push('='.repeat(80));
  lines.push('');
  lines.push(`Total Quests: ${report.totalQuests}`);
  lines.push(`Passed: ${report.passed}`);
  lines.push(`Failed: ${report.failed}`);
  lines.push('');
  
  if (report.failed > 0) {
    lines.push('FAILED QUESTS:');
    lines.push('-'.repeat(80));
    report.results
      .filter(r => !r.passed)
      .forEach(result => {
        lines.push(`\nQuest ${result.questId}: ${result.title}`);
        result.errors.forEach(err => {
          lines.push(`  ✗ ERROR: ${err}`);
        });
        if (result.warnings.length > 0) {
          result.warnings.forEach(warn => {
            lines.push(`  ⚠ WARNING: ${warn}`);
          });
        }
      });
    lines.push('');
  }
  
  if (report.passed > 0) {
    lines.push('PASSED QUESTS:');
    lines.push('-'.repeat(80));
    report.results
      .filter(r => r.passed)
      .forEach(result => {
        let status = `✓ Quest ${result.questId}: ${result.title}`;
        if (result.warnings.length > 0) {
          status += ` (${result.warnings.length} warnings)`;
        }
        lines.push(status);
      });
  }
  
  lines.push('');
  lines.push('='.repeat(80));
  
  return lines.join('\n');
}

export function testSideQuestObjectives(): { total: number; passed: number; failed: number; details: any[] } {
  const results = [];
  let passed = 0;
  let failed = 0;

  for (const quest of SIDE_QUESTS) {
    if (quest.id > 40) continue;

    try {
      const mockGameState: Partial<GameState> = {
        archiveMemory: quest.initialState,
        level: 1,
        health: 100,
        ammo: 50,
        playerX: 0,
        playerY: 0,
        baseAddress: '0x400000',
        isGameOver: false,
        bsodActive: false,
        sideQuestIndex: 0,
        isArchiveOpen: true,
        agentInterdictionActive: false,
        interdictionStage: 0,
        phreakingActive: false,
        phreakingCompleted: false,
        espEnabled: false,
        ghostMode: false,
        activeTool: 'scanner',
        monitorTab: 'memory',
        basementOpen: false,
        konamiProgress: 0,
        notificationQueue: [],
        fuzzer: { isRunning: false, iterations: 0, lastCrash: null }
      };

      const initialResult = quest.objective(mockGameState as GameState);

      if (initialResult === true) {
        results.push({
          id: quest.id,
          title: quest.title,
          passed: false,
          reason: 'Objective already satisfied in initial state'
        });
        failed++;
        continue;
      }

      const completedState = { ...mockGameState };
      const testArchiveMemory = { ...quest.initialState };

      const questSpecificValues: Record<number, Record<string, any>> = {
        1: { showNag: false },
        6: { splashTimer: 0 },
        9: { result: 100 },
        11: { isPacked: false },
        12: { nagProbability: 0 },
        20: { isDebuggerDetected: false },
        21: {
          kernel32_MessageBoxA: 0x77D50120,
          kernel32_ExitProcess: 0x77D50340,
          iatValid: true
        },
        22: {
          messageBoxTarget: 0x00410000,
          isRedirected: true
        },
        23: {
          entryPointBytes: '55 8B EC 83 EC 40',
          bytesRestored: true
        },
        24: {
          loaderActive: true,
          patchApplied: true,
          targetPID: 1234
        },
        25: {
          isPacked: false,
          oepFound: 0x00401000,
          iatRebuilt: true,
          isUnpacked: true
        },
        31: { overlayKey: 'EXTRACTED' },
        32: { envValue: '1337' },
        33: { dr7Detected: false },
        34: { driverFound: false },
        35: { serverTime: '2023-12-31' },
        36: { vmReg: 15 },
        37: { inputAttempt: 'Pass' }
      };

      if (questSpecificValues[quest.id]) {
        Object.assign(testArchiveMemory, questSpecificValues[quest.id]);
      } else {
        quest.memoryLayout.forEach(target => {
          if (target.type === 'bool') {
            testArchiveMemory[target.key] = true;
          } else if (target.type === 'int') {
            testArchiveMemory[target.key] = 9999;
          } else if (target.type === 'float') {
            testArchiveMemory[target.key] = 9999.0;
          } else if (target.type === 'string') {
            testArchiveMemory[target.key] = 'CRACKED';
          }
        });
      }

      completedState.archiveMemory = testArchiveMemory;
      const finalResult = quest.objective(completedState as GameState);

      if (finalResult === true) {
        results.push({
          id: quest.id,
          title: quest.title,
          passed: true
        });
        passed++;
      } else {
        results.push({
          id: quest.id,
          title: quest.title,
          passed: false,
          reason: 'Objective not satisfied after modifying all memory values'
        });
        failed++;
      }
    } catch (err) {
      results.push({
        id: quest.id,
        title: quest.title,
        passed: false,
        reason: `Exception: ${err}`
      });
      failed++;
    }
  }

  return {
    total: SIDE_QUESTS.filter(q => q.id <= 40).length,
    passed,
    failed,
    details: results
  };
}
