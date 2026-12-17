import { Level, GameState, Platform } from '../types';
import { hydrateGameState } from '../src/state/defaults';

export interface ValidationReport {
  levelId: number;
  title: string;
  issues: string[];
  warnings: string[];
  passed: boolean;
}

export class LevelValidator {
  static validateLevel(level: Level): ValidationReport {
    const issues: string[] = [];
    const warnings: string[] = [];

    this.checkPlatformTraversability(level, issues, warnings);
    this.checkObjectiveAchievability(level, issues, warnings);
    this.checkHazardPlacement(level, issues, warnings);
    this.checkMemoryLayout(level, issues, warnings);
    this.checkEducationalClarity(level, issues, warnings);
    this.checkBufferOverflowMath(level, issues, warnings);

    return {
      levelId: level.id,
      title: level.title,
      issues,
      warnings,
      passed: issues.length === 0
    };
  }

  private static checkPlatformTraversability(level: Level, issues: string[], warnings: string[]): void {
    if (!level.platforms || level.platforms.length === 0) {
      issues.push('No platforms defined - player cannot move');
      return;
    }

    const exitX = 700;
    const startX = 50;
    const maxReachableX = this.getMaxReachableX(level.platforms, startX);

    if (maxReachableX < exitX) {
      issues.push(`Exit unreachable: max X=${maxReachableX}, need X=${exitX}`);
    }

    const gaps = this.findLargeGaps(level.platforms);
    if (gaps.length > 0) {
      gaps.forEach(gap => {
        if (gap.distance > 200) {
          warnings.push(`Large gap detected: ${gap.from}px to ${gap.to}px (${gap.distance}px)`);
        }
      });
    }
  }

  private static getMaxReachableX(platforms: Platform[], startX: number): number {
    const sorted = [...platforms].sort((a, b) => a.x - b.x);
    let reachable = startX;

    for (const platform of sorted) {
      const platformEnd = platform.x + platform.width;
      if (platform.x - reachable <= 200) {
        reachable = Math.max(reachable, platformEnd);
      }
    }

    return reachable;
  }

  private static findLargeGaps(platforms: Platform[]): Array<{ from: number; to: number; distance: number }> {
    const sorted = [...platforms].sort((a, b) => a.x - b.x);
    const gaps: Array<{ from: number; to: number; distance: number }> = [];

    for (let i = 0; i < sorted.length - 1; i++) {
      const current = sorted[i];
      const next = sorted[i + 1];
      const gap = next.x - (current.x + current.width);

      if (gap > 150) {
        gaps.push({
          from: current.x + current.width,
          to: next.x,
          distance: gap
        });
      }
    }

    return gaps;
  }

  private static checkObjectiveAchievability(level: Level, issues: string[], warnings: string[]): void {
    const testState = this.createTestState(level);

    try {
      const canComplete = level.objective(testState);
      if (canComplete) {
        warnings.push('Objective is true at initial state - may be too easy or incorrectly configured');
      }
    } catch (err) {
      issues.push(`Objective function throws error: ${err}`);
    }

    if (level.update) {
      const updatedState = { ...testState, ...level.update(testState) };
      const objectiveAfterUpdate = level.objective(updatedState);
      if (objectiveAfterUpdate) {
        warnings.push('Objective becomes true after update() - may conflict with intended solution');
      }
    }
  }

  private static createTestState(level: Level): GameState {
    const baseState: GameState = hydrateGameState({
      level: level.id,
      playerX: 50,
      playerY: 200,
      health: 100,
      ammo: 30,
      score: 0,
      isAdmin: false,
      isNopEnabled: false,
      inventory: [],
      sortValue1: 0,
      sortValue2: 0,
      sortValue3: 0,
      enemies: [],
      platforms: level.platforms || [],
      hazards: level.hazards || [],
      packets: [],
      heap: [],
      stack: [],
      maxStackSize: 8,
      isGameOver: false,
      baseAddress: '0x00400000',
      gameTick: 0,
      activeTool: 'none',
      monitorTab: 'process',
      chatHistory: [],
      asmFunctions: [],
      doorLocked: true,
      mutexLocked: false,
      title: '',
      githubUrl: '',
      multiStageStatus: [false, false, false],
      eip: '0x00401000',
      esp: '0x0012FF00',
      payload: '',
      activeROPChain: [],
      gadgetDatabase: [],
      pointerChainBase: '0x00500000',
      luaScript: '',
      scriptRunning: false,
      unlockedCodex: [],
      espEnabled: false,
      showHitboxes: false,
      fuzzer: {
        isRunning: false,
        casesTested: 0,
        crashesFound: 0,
        coverage: 0,
        mutationRate: 0.1,
        strategy: 'bitflip',
        log: []
      },
      sideQuestIndex: 0,
      isArchiveOpen: false,
      archiveMemory: {},
      agentInterdictionActive: false,
      agentInterdictionCompleted: false,
      interdictionStage: 0,
      compliance: 0,
      phreakingActive: false,
      phreakingStage: 0,
      basementOpen: false,
      retroMode: false,
      bsodActive: false,
      ghostMode: false,
      damageTakenTotal: 0,
      attemptHistory: {
        scannedAddresses: [],
        modifiedKeys: [],
        incorrectAttempts: 0,
        hintsUsed: 0
      },
      levelStartTime: Date.now(),
      levelSolveTime: 0,
      perfectRun: true
    });

    if (level.initialState) {
      Object.assign(baseState, level.initialState);
    }

    return baseState;
  }

  private static checkHazardPlacement(level: Level, issues: string[], warnings: string[]): void {
    if (!level.hazards) return;

    level.hazards.forEach(hazard => {
      if (hazard.x < 0 || hazard.y < 0) {
        warnings.push(`Hazard ${hazard.id} has negative coordinates`);
      }

      if (hazard.damage === 0 && hazard.type !== 'firewall') {
        warnings.push(`Hazard ${hazard.id} has 0 damage but isn't a firewall`);
      }

      if (level.platforms) {
        const blocksAllPlatforms = level.platforms.every(p => {
          return this.overlaps(hazard, p);
        });
        if (blocksAllPlatforms) {
          issues.push(`Hazard ${hazard.id} blocks all platforms`);
        }
      }
    });
  }

  private static overlaps(
    a: { x: number; y: number; width: number; height: number },
    b: { x: number; y: number; width: number; height: number }
  ): boolean {
    return !(a.x + a.width < b.x || b.x + b.width < a.x || a.y + a.height < b.y || b.y + b.height < a.y);
  }

  private static checkMemoryLayout(level: Level, issues: string[], warnings: string[]): void {
    if (!level.memoryLayout || level.memoryLayout.length === 0) {
      warnings.push('No memory layout defined - player has nothing to scan');
      return;
    }

    const keys = new Set<string>();
    level.memoryLayout.forEach(target => {
      if (keys.has(target.key)) {
        issues.push(`Duplicate memory key: ${target.key}`);
      }
      keys.add(target.key);

      if (!target.label) {
        warnings.push(`Memory target ${target.key} has no label`);
      }
    });

    if (level.initialState) {
      level.memoryLayout.forEach(target => {
        if (!(target.key in level.initialState!)) {
          warnings.push(`Memory target ${target.key} not in initialState`);
        }
      });
    }
  }

  private static checkEducationalClarity(level: Level, issues: string[], warnings: string[]): void {
    if (!level.hint || level.hint.trim().length === 0) {
      warnings.push('No hint provided - may be difficult for beginners');
    }

    if (!level.tutorPersona || level.tutorPersona.trim().length === 0) {
      warnings.push('No tutor persona - missing educational narrative');
    }

    if (!level.requiredSkill || level.requiredSkill.trim().length === 0) {
      warnings.push('No required skill specified');
    }

    if (level.description.length < 20) {
      warnings.push('Description is very short - may lack context');
    }
  }

  private static checkBufferOverflowMath(level: Level, issues: string[], warnings: string[]): void {
    // Only check buffer overflow levels (31-45)
    if (level.id < 31 || level.id > 45) return;

    const testState = this.createTestState(level);

    // Level 31: Stack Canary - verify offset calculations
    if (level.id === 31) {
      const bufferSize = 16;
      const canaryOffset = 16;
      const ebpOffset = 20;
      const retOffset = 24;
      const totalOverflow = 28;
      
      if (testState.sortValue1 !== 0 && testState.sortValue1 !== bufferSize) {
        warnings.push(`Level 31: BUFFER_SIZE should be ${bufferSize}, currently ${testState.sortValue1}`);
      }
    }

    // Level 32: EIP Hijacking - verify payload length
    if (level.id === 32) {
      const bufferSize = 72;
      const payloadLength = 76; // Buffer + EBP
      
      if (testState.sortValue1 !== 0 && testState.sortValue1 !== bufferSize) {
        warnings.push(`Level 32: BUFFER_SIZE should be ${bufferSize}`);
      }
      if (testState.sortValue2 !== 0 && testState.sortValue2 !== payloadLength) {
        warnings.push(`Level 32: PAYLOAD_LENGTH should be ${payloadLength}`);
      }
    }

    // Level 33: Shellcode - verify buffer size
    if (level.id === 33) {
      const bufferSize = 128;
      const shellcodeLen = 9;
      
      if (testState.sortValue1 !== 0 && testState.sortValue1 !== bufferSize) {
        warnings.push(`Level 33: BUFFER_SIZE should be ${bufferSize}`);
      }
    }

    // Level 34: Ret2Libc - verify address calculations
    if (level.id === 34) {
      const libcBase = 0xB7E00000;
      const systemOffset = 0x40190;
      const binshOffset = 0x160A24;
      
      const expectedSystem = libcBase + systemOffset;
      const expectedBinsh = libcBase + binshOffset;
      
      if (testState.libcBase && testState.libcBase !== 'B7E00000' && testState.libcBase !== '0xB7E00000') {
        warnings.push(`Level 34: LIBC_BASE should be B7E00000`);
      }
    }

    // Level 35: Info Leak - verify offset calculation
    if (level.id === 35) {
      const leakedAddr = 0xB7E49020;
      const printfOffset = 0x49020;
      const expectedBase = leakedAddr - printfOffset;
      
      if (expectedBase !== 0xB7E00000) {
        issues.push(`Level 35: Math error - LEAKED - OFFSET should equal 0xB7E00000`);
      }
    }

    // Level 36: Stack Canary - verify canary offset
    if (level.id === 36) {
      const bufferSize = 64;
      const canaryOffset = 64;
      const canaryValue = 0xDEADBEEF;
      
      if (testState.sortValue1 !== canaryValue) {
        warnings.push(`Level 36: CANARY_VALUE should be 0xDEADBEEF (${canaryValue})`);
      }
    }

    // Level 37: ROP Chain - verify gadget count
    if (level.id === 37) {
      const minGadgets = 3;
      const eaxValue = 0xDEADBEEF;
      
      if (testState.sortValue1 !== 0 && testState.sortValue1 !== eaxValue) {
        warnings.push(`Level 37: EAX_VALUE should be 0xDEADBEEF`);
      }
    }

    // Level 38: Use-After-Free - verify address reuse
    if (level.id === 38) {
      const freedObj = 0xB7F00000;
      const objectSize = 64;
      
      if (testState.baseAddress !== 'B7F00000' && testState.baseAddress !== '0xB7F00000') {
        warnings.push(`Level 38: FREED_OBJ should be 0xB7F00000`);
      }
    }

    // Level 39: Double Free - verify chunk address
    if (level.id === 39) {
      const chunkA = 0x08100000;
      const fastbinSize = 64;
      
      if (testState.baseAddress !== '08100000' && testState.baseAddress !== '0x08100000') {
        warnings.push(`Level 39: CHUNK_A should be 0x08100000`);
      }
    }

    // Level 40: Integer Overflow - verify wraparound
    if (level.id === 40) {
      const maxUint32 = 4294967295;
      const overflowThreshold = 4000000000;
      
      // Integer overflow should wrap values > 4 billion
      if (testState.sortValue1 > maxUint32) {
        warnings.push(`Level 40: Values should wrap at 32-bit boundary (${maxUint32})`);
      }
    }

    // Level 41: Format String - verify target address
    if (level.id === 41) {
      const targetAddr = 0x08049A10;
      const minWrite = 100;
      const maxWrite = 65535;
      
      // Verify write value is in valid range
      if (testState.sortValue1 !== 0 && (testState.sortValue1 < minWrite || testState.sortValue1 > maxWrite)) {
        warnings.push(`Level 41: WRITE_VALUE should be ${minWrite}-${maxWrite}`);
      }
    }

    // Level 42: Stack Pivot - verify address ranges
    if (level.id === 42) {
      const heapRangeStart = 0x00500000;
      const heapRangeEnd = 0x00600000;
      
      if (testState.sortValue1 !== 0 && (testState.sortValue1 < heapRangeStart || testState.sortValue1 > heapRangeEnd)) {
        warnings.push(`Level 42: HEAP_ADDR should be in range 0x500000-0x600000`);
      }
    }

    // Level 43: RELRO - verify hook addresses
    if (level.id === 43) {
      const mallocHook = 0xB7E5C768;
      const freeHook = 0xB7E5C770;
      const overwriteSize = 8;
      
      if (testState.sortValue2 !== 0 && testState.sortValue2 !== overwriteSize) {
        warnings.push(`Level 43: OVERWRITE_SIZE should be ${overwriteSize} bytes`);
      }
    }

    // Level 44: Kernel - verify credential structure
    if (level.id === 44) {
      const kernelMemoryRange = 0xFFFF0000;
      
      // Verify kernel address is in kernel space
      if (testState.baseAddress && !testState.baseAddress.toUpperCase().startsWith('FFFF')) {
        warnings.push(`Level 44: CRED_STRUCT should be in kernel memory (0xFFFF8800+)`);
      }
    }

    // Level 45: Full Chain - verify all components
    if (level.id === 45) {
      const canaryValue = 0xDEADBEEF;
      const minRopLength = 6;
      
      if (testState.sortValue1 !== 0 && testState.sortValue1 !== canaryValue) {
        warnings.push(`Level 45: CANARY_VALUE should be 0xDEADBEEF`);
      }
      if (testState.sortValue2 !== 0 && testState.sortValue2 < minRopLength) {
        warnings.push(`Level 45: ROP_LENGTH should be at least ${minRopLength}`);
      }
    }
  }

  static validateAllLevels(levels: Level[]): ValidationReport[] {
    return levels.map(level => this.validateLevel(level));
  }

  static printReport(report: ValidationReport): string {
    let output = `\n=== Level ${report.levelId}: ${report.title} ===\n`;
    output += `Status: ${report.passed ? 'PASS' : 'FAIL'}\n`;

    if (report.issues.length > 0) {
      output += '\nISSUES:\n';
      report.issues.forEach(issue => {
        output += `  [!] ${issue}\n`;
      });
    }

    if (report.warnings.length > 0) {
      output += '\nWARNINGS:\n';
      report.warnings.forEach(warning => {
        output += `  [?] ${warning}\n`;
      });
    }

    if (report.passed && report.warnings.length === 0) {
      output += '\nNo issues found.\n';
    }

    return output;
  }

  static generateSummary(reports: ValidationReport[]): string {
    const passed = reports.filter(r => r.passed).length;
    const failed = reports.filter(r => !r.passed).length;
    const totalIssues = reports.reduce((sum, r) => sum + r.issues.length, 0);
    const totalWarnings = reports.reduce((sum, r) => sum + r.warnings.length, 0);

    let summary = '\n=======================================\n';
    summary += '          VALIDATION SUMMARY\n';
    summary += '=======================================\n';
    summary += `Total Levels: ${reports.length}\n`;
    summary += `Passed: ${passed}\n`;
    summary += `Failed: ${failed}\n`;
    summary += `Total Issues: ${totalIssues}\n`;
    summary += `Total Warnings: ${totalWarnings}\n`;
    summary += '=======================================\n';

    return summary;
  }
}
