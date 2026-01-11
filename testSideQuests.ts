import { validateSideQuests, printValidationReport, testSideQuestObjectives } from './utils/sideQuestValidator';

console.log('\n=== SIDE QUEST STRUCTURE VALIDATION ===\n');
const structureReport = validateSideQuests();
console.log(printValidationReport(structureReport));

console.log('\n=== SIDE QUEST OBJECTIVE TESTING ===\n');
const objectiveResults = testSideQuestObjectives();

console.log(`Total Quests Tested: ${objectiveResults.total}`);
console.log(`Passed: ${objectiveResults.passed}`);
console.log(`Failed: ${objectiveResults.failed}`);
console.log('');

if (objectiveResults.failed > 0) {
  console.log('FAILED OBJECTIVES:');
  console.log('-'.repeat(80));
  objectiveResults.details
    .filter(d => !d.passed)
    .forEach(detail => {
      console.log(`✗ Quest ${detail.id}: ${detail.title}`);
      console.log(`  Reason: ${detail.reason}`);
    });
  console.log('');
}

console.log('PASSED OBJECTIVES:');
console.log('-'.repeat(80));
objectiveResults.details
  .filter(d => d.passed)
  .forEach(detail => {
    console.log(`✓ Quest ${detail.id}: ${detail.title}`);
  });

console.log('\n=== SUMMARY ===\n');
console.log(`Structure Validation: ${structureReport.passed}/${structureReport.totalQuests} passed`);
console.log(`Objective Testing: ${objectiveResults.passed}/${objectiveResults.total} passed`);

const allPassed = structureReport.failed === 0 && objectiveResults.failed === 0;
console.log(`\nOverall Status: ${allPassed ? '✓ ALL TESTS PASSED' : '✗ SOME TESTS FAILED'}`);

process.exit(allPassed ? 0 : 1);
