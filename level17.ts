
import { Level } from './types';

export const level17: Level = {
  id: 17,
  title: "API Hooking: The Tri-Gate",
  description: "Three separate validation functions guard this sector. Rather than satisfying each one, hook the `ValidateUser()` return value to always return `TRUE` (1).",
  requiredSkill: "Function Hooking",
  objective: (s) => s.multiStageStatus[0] && s.multiStageStatus[1] && s.multiStageStatus[2],
  hint: "Use the [Scripting] tab. Write a loop that forces 'multiStageStatus' array indices to true.",
  tutorPersona: "Tinkerer: Why pick three locks when you can just kick down the door? Override the master check.",
  memoryLayout: [
    { key: 'score', label: 'FUNC_RET_VAL', type: 'int', offset: 0x50 }
  ],
  initialState: { multiStageStatus: [false, false, false] },
  update: (s) => {
    // Simulate function calls checking validation status
    if (s.scriptRunning) return { multiStageStatus: [true, true, true] };
    return {};
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
