import { CURRICULUM } from '../levels';
import { LevelValidator } from '../utils/levelValidator';
import { testSideQuestObjectives, validateSideQuests, printValidationReport } from '../utils/sideQuestValidator';
import { ARCHIVE_UNLOCKS } from '../src/data/archive/unlocks';
import { QUEST_DOC_REWARDS } from '../src/data/archive/questRewards';
import { validatePhrackIndex } from './validate-phrack-index';

const reports = LevelValidator.validateAllLevels(CURRICULUM);
const failedLevels = reports.filter((r) => !r.passed);

console.log('=== LEVEL VALIDATOR ===');
console.log(`levels: ${reports.length} | passed: ${reports.length - failedLevels.length} | failed: ${failedLevels.length}`);
for (const r of failedLevels) {
  console.log(`FAIL level ${r.levelId} "${r.title}"`);
  r.issues.forEach((i) => console.log(`   ISSUE: ${i}`));
  r.warnings.forEach((w) => console.log(`   WARN : ${w}`));
}
const warnOnly = reports.filter((r) => r.passed && r.warnings.length > 0);
for (const r of warnOnly) {
  console.log(`WARN level ${r.levelId} "${r.title}"`);
  r.warnings.forEach((w) => console.log(`   WARN : ${w}`));
}

console.log('');
console.log('=== SIDE QUEST VALIDATOR ===');
const sqReport = validateSideQuests();
console.log(printValidationReport(sqReport));

console.log('');
console.log('=== SIDE QUEST OBJECTIVES (initial state must NOT already pass) ===');
const t = testSideQuestObjectives();
console.log(`total: ${t.total} | passed: ${t.passed} | failed: ${t.failed}`);
for (const d of t.details) {
  if (!d.passed) console.log(`FAIL sq ${d.questId} ${d.title || ''} :: ${d.error || d.message || JSON.stringify(d)}`);
}

console.log('');
console.log('=== ARCHIVE REWARD GRAPH ===');
const questUnlocks = ARCHIVE_UNLOCKS.filter((unlock) => unlock.kind === 'quest');
const missingRewards = questUnlocks.filter(
  (unlock) => QUEST_DOC_REWARDS[Number(unlock.sourceId)]?.docId !== unlock.docId,
);
console.log(
  `quest unlock entries: ${questUnlocks.length} | reward entries: ${Object.keys(QUEST_DOC_REWARDS).length} | mismatched: ${missingRewards.length}`,
);
for (const unlock of missingRewards) {
  console.log(`FAIL quest ${unlock.sourceId} advertises ${unlock.docId} but has no matching reward`);
}
if (missingRewards.length > 0) process.exitCode = 1;

console.log('');
console.log('=== PHRACK ARTICLE NETWORK ===');
const phrackErrors = validatePhrackIndex();
if (phrackErrors.length === 0) {
  console.log('phrack index, placements and level reading links: OK');
} else {
  for (const error of phrackErrors) console.log(`FAIL ${error}`);
  process.exitCode = 1;
}
