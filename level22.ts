
import { Level } from './types';

export const level22: Level = {
  id: 22,
  title: "Validation: The Cerberus Protocol",
  description: "The security system has three heads (Stages). You must satisfy the Length Check, Prefix Check, and Value Check simultaneously.",
  requiredSkill: "Pipeline Analysis",
  objective: (s) => s.multiStageStatus[0] && s.multiStageStatus[1] && s.multiStageStatus[2],
  hint: "Open [System Monitor > C_Solver]. You will see the conditions for each stage. Solve them in order.",
  tutorPersona: "Hades: My guard dog has three heads. You cannot distract just one. You must feed all three.",
  memoryLayout: [],
  initialState: { multiStageStatus: [false, false, false] },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
