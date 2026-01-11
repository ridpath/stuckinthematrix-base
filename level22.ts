
import { Level } from './types';

export const level22: Level = {
  id: 22,
  title: "Validation: The Cerberus Protocol",
  description: "The security system has three heads (validation stages). You must satisfy the Length Check, Prefix Check, and Value Check simultaneously. Each stage depends on specific memory conditions. Open [System Monitor > C_Solver] to see the requirements for each stage.",
  requiredSkill: "Pipeline Analysis",
  objective: (s) => s.multiStageStatus[0] && s.multiStageStatus[1] && s.multiStageStatus[2],
  hint: "Check System Monitor > C_Solver tab. Each validation stage shows its requirement. Modify memory values to satisfy all three conditions at once.",
  tutorPersona: "Hades: My three-headed guard dog watches the gates of the Underworld. You cannot distract just one head - you must feed all three simultaneously. Each has different tastes.",
  memoryLayout: [],
  initialState: { multiStageStatus: [false, false, false] },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
