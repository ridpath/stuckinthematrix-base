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
          phreakingStage: 0,
          espEnabled: false,
          ghostMode: false,
          activeTool: 'scanner',
          monitorTab: 'memory',
          basementOpen: false,
          fuzzer: { isRunning: false, casesTested: 0, crashesFound: 0, coverage: 0, mutationRate: 0.3, strategy: 'havoc' as const, log: [] }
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
        phreakingStage: 0,
        espEnabled: false,
        ghostMode: false,
        activeTool: 'scanner',
        monitorTab: 'memory',
        basementOpen: false,
        fuzzer: { isRunning: false, casesTested: 0, crashesFound: 0, coverage: 0, mutationRate: 0.3, strategy: 'havoc' as const, log: [] }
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
        // Quest 1: Nag Screen - Disable nag
        1: { showNag: false },
        // Quest 2: Key Check - Set registered
        2: { isRegistered: true, userInput: 'CRACKED' },
        // Quest 3: Time Trial - Extend timer or freeze
        3: { timer: 9999 },
        // Quest 4: Disabled Menus - Enable features
        4: { enableSave: true, enablePrint: true },
        // Quest 5: CD-ROM Check - Fake CD presence
        5: { cdFound: true },
        // Quest 6: Splash Screen - Skip splash
        6: { splashTimer: 0 },
        // Quest 7: Hardcoded Password - Unlock
        7: { isUnlocked: true, inputAttempt: 'SECRET' },
        // Quest 8: Shareware Counter - Set unlimited runs
        8: { runsLeft: 9999 },
        // Quest 9: VB Logic - Set winning value
        9: { result: 100 },
        // Quest 10: Hidden Controls - Show admin button
        10: { showAdminBtn: true },
        // Quest 11: Packer - Unpack
        11: { isPacked: false },
        // Quest 12: Random Nag - Disable probability
        12: { nagProbability: 0 },
        // Quest 13: Inline String - Build correct password
        13: { builtPassword: 'CRACKED' },
        // Quest 14: SMC - Decrypt code
        14: { isDecrypted: true },
        // Quest 15: Checksum - Validate checksum (increase balance)
        15: { balance: 9999, checksumValid: true },
        // Quest 16: Registry - Reset trial days
        16: { daysLeft: 9999 },
        // Quest 17: Dongle - Fake dongle
        17: { donglePresent: true },
        // Quest 18: Polymorphic - Complete all layers
        18: { layer: 5 },
        // Quest 19: Code Cave - Inject code (requires >= 1000)
        19: { counter: 1000 },
        // Quest 20: Anti-Debug - Hide debugger
        20: { isDebuggerDetected: false },
        // Quest 21: IAT Reconstruction
        21: {
          kernel32_MessageBoxA: 0x77D50120,
          kernel32_ExitProcess: 0x77D50340,
          iatValid: true
        },
        // Quest 22: API Redirection
        22: {
          messageBoxTarget: 0x00410000,
          isRedirected: true
        },
        // Quest 23: Stolen Bytes
        23: {
          entryPointBytes: '55 8B EC 83 EC 40',
          bytesRestored: true
        },
        // Quest 24: Runtime Patcher
        24: {
          loaderActive: true,
          patchApplied: true,
          targetPID: 1234
        },
        // Quest 25: Armadillo Unpacker
        25: {
          isPacked: false,
          oepFound: 0x00401000,
          iatRebuilt: true,
          isUnpacked: true
        },
        // Quest 26: SEH Exploitation
        26: { handlerPatched: true },
        // Quest 27: Encrypted RAM - XOR decrypt to increase value
        27: { storedGold: (9999 ^ 0xDEAD), displayGold: 9999 },
        // Quest 28: Nanomites
        28: { nanomitesResolved: true },
        // Quest 29: TLS Callback
        29: { tlsBypassed: true },
        // Quest 30: Process Injection
        30: { isInjected: true },
        // Quest 31: Overlay Data
        31: { overlayKey: 'EXTRACTED' },
        // Quest 32: Environment Variables
        32: { envValue: '1337' },
        // Quest 33: Hardware Breakpoints
        33: { dr7Detected: false },
        // Quest 34: Driver Check
        34: { driverFound: false },
        // Quest 35: NTP Time
        35: { serverTime: '2023-12-31' },
        // Quest 36: VM Logic
        36: { vmReg: 15, vEip: 3 },
        // Quest 37: Stack Strings
        37: { inputAttempt: 'Pass' },
        // Quest 38: Code Signing
        38: { isSigned: true },
        // Quest 39: Control Flow Obfuscation
        39: { flowRestored: true },
        // Quest 40: The Architect - All stages
        40: { stage1: true, stage2: true, stage3: true, stage4: true }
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
