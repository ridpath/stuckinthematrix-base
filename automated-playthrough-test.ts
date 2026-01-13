/**
 * Automated Playthrough Validation Script
 * 
 * This script validates game structure, data integrity, and mechanics
 * without requiring manual browser interaction.
 */

import { CURRICULUM as levels } from './levels';
import { SIDE_QUESTS as sideQuests } from './sideQuests';
import * as fs from 'fs';
import * as path from 'path';

interface ValidationResult {
  category: string;
  test: string;
  passed: boolean;
  details?: string;
  severity?: 'critical' | 'major' | 'minor';
}

const results: ValidationResult[] = [];

function addResult(category: string, test: string, passed: boolean, details?: string, severity?: 'critical' | 'major' | 'minor') {
  results.push({ category, test, passed, details, severity: severity || 'major' });
}

// ========================================
// PHASE I: Level Structure Validation
// ========================================

console.log('Phase I: Validating Level Structure...\n');

// Test 1: Verify all 45 levels exist
addResult(
  'Level Structure',
  'All 45 levels exist',
  levels.length === 45,
  `Found ${levels.length} levels, expected 45`,
  'critical'
);

// Test 2: Each level has required fields
levels.forEach((level, index) => {
  const requiredFields = ['id', 'title', 'description', 'objective', 'phase', 'memoryLayout', 'initialState'];
  const missingFields = requiredFields.filter(field => !(field in level));
  
  addResult(
    'Level Structure',
    `Level ${index + 1} has all required fields`,
    missingFields.length === 0,
    missingFields.length > 0 ? `Missing fields: ${missingFields.join(', ')}` : undefined,
    'critical'
  );
});

// Test 3: Level IDs are sequential
const levelIdsSequential = levels.every((level, index) => level.id === index + 1);
addResult(
  'Level Structure',
  'Level IDs are sequential 1-45',
  levelIdsSequential,
  undefined,
  'major'
);

// Test 4: Phases are correctly assigned
const phaseMapping = {
  'I: Awakening': [1, 8],
  'II: Construct': [9, 15],
  'III: Glitch': [16, 24],
  'IV: Agents': [25, 30],
  'V: Source': [31, 45]
};

Object.entries(phaseMapping).forEach(([phaseName, [start, end]]) => {
  const levelsInPhase = levels.filter(l => l.id >= start && l.id <= end);
  const allCorrectPhase = levelsInPhase.every(l => l.phase === phaseName);
  
  addResult(
    'Phase Assignment',
    `Levels ${start}-${end} are in ${phaseName}`,
    allCorrectPhase,
    undefined,
    'major'
  );
});

// Test 5: Each level has non-empty description
levels.forEach((level) => {
  addResult(
    'Level Content',
    `Level ${level.id} has description`,
    level.description.trim().length > 0,
    level.description.trim().length === 0 ? 'Empty description' : undefined,
    'major'
  );
});

// Test 6: Each level has clear objective (function)
levels.forEach((level) => {
  addResult(
    'Level Content',
    `Level ${level.id} has objective`,
    typeof level.objective === 'function',
    typeof level.objective !== 'function' ? 'Objective is not a function' : undefined,
    'critical'
  );
});

// Test 7: Memory layouts are valid
levels.forEach((level) => {
  const hasMemoryLayout = level.memoryLayout && level.memoryLayout.length > 0;
  addResult(
    'Memory Layout',
    `Level ${level.id} has memory layout`,
    hasMemoryLayout,
    !hasMemoryLayout ? 'No memory layout defined' : undefined,
    'major'
  );
});

// ========================================
// PHASE II: Side Quest Validation
// ========================================

console.log('Phase II: Validating Side Quests...\n');

// Test 1: All 40 side quests exist
addResult(
  'Side Quest Structure',
  'All 40 side quests exist',
  sideQuests.length === 40,
  `Found ${sideQuests.length} quests, expected 40`,
  'critical'
);

// Test 2: Each quest has required fields
sideQuests.forEach((quest, index) => {
  const requiredFields = ['title', 'filename', 'description', 'component', 'memoryLayout', 'initialState', 'objective'];
  const missingFields = requiredFields.filter(field => !(field in quest));
  
  addResult(
    'Side Quest Structure',
    `Quest ${index + 1} (${quest.title}) has all required fields`,
    missingFields.length === 0,
    missingFields.length > 0 ? `Missing fields: ${missingFields.join(', ')}` : undefined,
    'critical'
  );
});

// Test 3: Quest filenames follow pattern tutX.exe
sideQuests.forEach((quest, index) => {
  const expectedFilename = `tut${index + 1}.exe`;
  const filenameCorrect = quest.filename === expectedFilename;
  
  addResult(
    'Side Quest Naming',
    `Quest ${index + 1} has correct filename`,
    filenameCorrect,
    !filenameCorrect ? `Expected ${expectedFilename}, got ${quest.filename}` : undefined,
    'minor'
  );
});

// Test 4: Each quest has non-empty description
sideQuests.forEach((quest, index) => {
  addResult(
    'Side Quest Content',
    `Quest ${index + 1} has description`,
    quest.description.trim().length > 0,
    quest.description.trim().length === 0 ? 'Empty description' : undefined,
    'major'
  );
});

// Test 5: Each quest has memory layout
sideQuests.forEach((quest, index) => {
  const hasMemoryLayout = quest.memoryLayout && quest.memoryLayout.length > 0;
  addResult(
    'Side Quest Memory',
    `Quest ${index + 1} has memory layout`,
    hasMemoryLayout,
    !hasMemoryLayout ? 'No memory layout defined' : undefined,
    'major'
  );
});

// ========================================
// PHASE III: Component Validation
// ========================================

console.log('Phase III: Validating Component Files...\n');

const componentPaths = [
  './App.tsx',
  './components/GameCanvas.tsx',
  './components/MemoryScanner.tsx',
  './components/HexEditor.tsx',
  './components/MemoryEditor.tsx',
  './components/ExploitWorkshop.tsx',
  './components/ScriptTerminal.tsx',
  './components/SystemMonitor.tsx',
  './components/AITutor.tsx',
  './components/ArchiveWindow.tsx',
  './components/PhreakingLab.tsx',
  './utils/feedbackSystem.ts',
  './utils/levelValidator.ts',
  './levels.ts',
  './sideQuests.tsx',
  './types.ts'
];

componentPaths.forEach((componentPath) => {
  const fullPath = path.join(process.cwd(), componentPath);
  const exists = fs.existsSync(fullPath);
  
  addResult(
    'Component Files',
    `${componentPath} exists`,
    exists,
    !exists ? 'File not found' : undefined,
    'critical'
  );
});

// ========================================
// PHASE IV: Educational Content Validation
// ========================================

console.log('Phase IV: Validating Educational Content...\n');

// Test 1: Each phase has progression in difficulty
const phaseKeywords = {
  'I: Awakening': ['memory', 'address', 'value', 'variable', 'scan'],
  'II: Construct': ['pointer', 'stack', 'heap', 'structure', 'dereference'],
  'III: Glitch': ['assembly', 'patch', 'hook', 'control flow', 'jump'],
  'IV: Agents': ['anti-cheat', 'watchdog', 'RDTSC', 'ASLR', 'automation'],
  'V: Source': ['buffer', 'overflow', 'ROP', 'exploit', 'shellcode', 'kernel']
};

Object.entries(phaseKeywords).forEach(([phaseName, keywords]) => {
  const [start, end] = phaseMapping[phaseName];
  const levelsInPhase = levels.filter(l => l.id >= start && l.id <= end);
  
  // Check if at least one level mentions each keyword in description or title
  keywords.forEach(keyword => {
    const keywordUsed = levelsInPhase.some(level => 
      level.description.toLowerCase().includes(keyword.toLowerCase()) ||
      level.title.toLowerCase().includes(keyword.toLowerCase()) ||
      (level.hint && level.hint.toLowerCase().includes(keyword.toLowerCase()))
    );
    
    addResult(
      'Educational Content',
      `${phaseName} covers "${keyword}"`,
      keywordUsed,
      !keywordUsed ? `Keyword "${keyword}" not found in phase descriptions` : undefined,
      'minor'
    );
  });
});

// Test 2: Verify progressive learning (each level builds on previous)
const learningProgression = [
  { level: 1, concept: 'memory address' },
  { level: 2, concept: 'scanning' },
  { level: 3, concept: 'rescan' },
  { level: 7, concept: 'pointer' },
  { level: 9, concept: 'stack' },
  { level: 10, concept: 'heap' },
  { level: 16, concept: 'assembly' },
  { level: 31, concept: 'buffer overflow' },
  { level: 37, concept: 'ROP' },
  { level: 45, concept: 'full exploit chain' }
];

learningProgression.forEach(({ level: levelNum, concept }) => {
  const level = levels.find(l => l.id === levelNum);
  if (level) {
    const mentionsConcept = 
      level.description.toLowerCase().includes(concept.toLowerCase()) ||
      level.title.toLowerCase().includes(concept.toLowerCase()) ||
      (level.hint && level.hint.toLowerCase().includes(concept.toLowerCase()));
    
    addResult(
      'Learning Progression',
      `Level ${levelNum} introduces "${concept}"`,
      mentionsConcept,
      !mentionsConcept ? `Concept "${concept}" not mentioned in level ${levelNum}` : undefined,
      'minor'
    );
  }
});

// ========================================
// PHASE V: Feedback System Validation
// ========================================

console.log('Phase V: Validating Feedback System...\n');

// This would require importing feedbackSystem, but we'll check structure
const feedbackSystemPath = path.join(process.cwd(), './utils/feedbackSystem.ts');
if (fs.existsSync(feedbackSystemPath)) {
  const feedbackContent = fs.readFileSync(feedbackSystemPath, 'utf-8');
  
  // Check for validators for all 45 levels
  for (let i = 1; i <= 45; i++) {
    const hasValidator = feedbackContent.includes(`case ${i}:`) || feedbackContent.includes(`level === ${i}`);
    addResult(
      'Feedback System',
      `Level ${i} has validator`,
      hasValidator,
      !hasValidator ? `No validator found for level ${i}` : undefined,
      'major'
    );
  }
  
  // Check for progressive hints
  const hasProgressiveHints = feedbackContent.includes('getProgressiveHint') || feedbackContent.includes('progressive');
  addResult(
    'Feedback System',
    'Progressive hints implemented',
    hasProgressiveHints,
    !hasProgressiveHints ? 'Progressive hint system not found' : undefined,
    'major'
  );
  
  // Check for validation function
  const hasValidation = feedbackContent.includes('validateModification') || feedbackContent.includes('validate');
  addResult(
    'Feedback System',
    'Validation function exists',
    hasValidation,
    !hasValidation ? 'Validation function not found' : undefined,
    'critical'
  );
}

// ========================================
// PHASE VI: Integration Validation
// ========================================

console.log('Phase VI: Validating Component Integration...\n');

// Check App.tsx for component imports
const appPath = path.join(process.cwd(), './App.tsx');
if (fs.existsSync(appPath)) {
  const appContent = fs.readFileSync(appPath, 'utf-8');
  
  const requiredComponents = [
    'MemoryScanner',
    'HexEditor',
    'MemoryEditor',
    'ExploitWorkshop',
    'ScriptTerminal',
    'SystemMonitor',
    'AITutor',
    'ArchiveWindow',
    'GameCanvas'
  ];
  
  requiredComponents.forEach(component => {
    const imported = appContent.includes(`import`) && appContent.includes(component);
    const used = appContent.includes(`<${component}`);
    
    addResult(
      'Component Integration',
      `${component} imported in App.tsx`,
      imported,
      !imported ? `${component} not imported` : undefined,
      'critical'
    );
    
    addResult(
      'Component Integration',
      `${component} used in App.tsx`,
      used,
      !used ? `${component} not rendered` : undefined,
      'critical'
    );
  });
  
  // Check for Agent Interdiction logic
  const hasInterdiction = appContent.includes('interdiction') || appContent.includes('traceTimer');
  addResult(
    'Feature Integration',
    'Agent Interdiction implemented',
    hasInterdiction,
    !hasInterdiction ? 'Agent Interdiction logic not found' : undefined,
    'major'
  );
  
  // Check for Phreaking Lab integration
  const hasPhreakingLab = appContent.includes('PhreakingLab') || appContent.includes('phreaking');
  addResult(
    'Feature Integration',
    'Phreaking Lab integrated',
    hasPhreakingLab,
    !hasPhreakingLab ? 'Phreaking Lab not integrated' : undefined,
    'major'
  );
}

// ========================================
// RESULTS SUMMARY
// ========================================

console.log('\n' + '='.repeat(80));
console.log('AUTOMATED VALIDATION RESULTS');
console.log('='.repeat(80) + '\n');

const categories = [...new Set(results.map(r => r.category))];

categories.forEach(category => {
  const categoryResults = results.filter(r => r.category === category);
  const passed = categoryResults.filter(r => r.passed).length;
  const total = categoryResults.length;
  const percentage = ((passed / total) * 100).toFixed(1);
  
  console.log(`\n${category}: ${passed}/${total} (${percentage}%)`);
  console.log('-'.repeat(80));
  
  categoryResults.forEach(result => {
    const status = result.passed ? '✓' : '✗';
    const severity = result.severity ? `[${result.severity.toUpperCase()}]` : '';
    console.log(`  ${status} ${result.test} ${severity}`);
    if (!result.passed && result.details) {
      console.log(`      → ${result.details}`);
    }
  });
});

// Overall statistics
const totalTests = results.length;
const passedTests = results.filter(r => r.passed).length;
const failedTests = totalTests - passedTests;
const overallPercentage = ((passedTests / totalTests) * 100).toFixed(1);

const criticalFailures = results.filter(r => !r.passed && r.severity === 'critical').length;
const majorFailures = results.filter(r => !r.passed && r.severity === 'major').length;
const minorFailures = results.filter(r => !r.passed && r.severity === 'minor').length;

console.log('\n' + '='.repeat(80));
console.log('OVERALL STATISTICS');
console.log('='.repeat(80));
console.log(`Total Tests: ${totalTests}`);
console.log(`Passed: ${passedTests} (${overallPercentage}%)`);
console.log(`Failed: ${failedTests}`);
console.log(`  - Critical: ${criticalFailures}`);
console.log(`  - Major: ${majorFailures}`);
console.log(`  - Minor: ${minorFailures}`);
console.log('='.repeat(80) + '\n');

// Determine overall status
if (criticalFailures > 0) {
  console.log('❌ STATUS: CRITICAL FAILURES DETECTED - Game not ready for testing');
  process.exit(1);
} else if (majorFailures > 5) {
  console.log('⚠️  STATUS: MAJOR ISSUES DETECTED - Significant work needed');
  process.exit(1);
} else if (failedTests > 0) {
  console.log('⚠️  STATUS: MINOR ISSUES DETECTED - Game mostly ready, polish needed');
  process.exit(0);
} else {
  console.log('✅ STATUS: ALL TESTS PASSED - Game ready for manual testing');
  process.exit(0);
}
