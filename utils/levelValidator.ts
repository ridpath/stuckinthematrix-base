import { Level, GameState, Platform } from '../types';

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
    const baseState: GameState = {
      level: level.id,
      playerX: 50,
      playerY: 200,
      health: 100,
      ammo: 30,
      score: 0,
      isAdmin: false,
      isNopEnabled: false,
      inventory: [],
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
    };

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
