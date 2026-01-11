
import { Level } from './types';

export const level17: Level = {
  id: 17,
  title: "API Hooking: The Tri-Gate",
  description: "Three separate validation functions guard this sector. Rather than satisfying each one individually, hook the `ValidateUser()` function to force it to always return `TRUE`. Open [ScriptTerminal] to automate the bypass.",
  requiredSkill: "Function Hooking",
  objective: (s) => s.multiStageStatus[0] && s.multiStageStatus[1] && s.multiStageStatus[2],
  hint: "Use ScriptTerminal to write a hook. Set scriptRunning flag to true to force all validation checks to pass simultaneously.",
  tutorPersona: "Tinkerer: Why pick three locks when you can just kick down the door? Override the master validation function - if it always returns TRUE, all three gates open at once.",
  memoryLayout: [
    { key: 'score', label: 'FUNC_RET_VAL', type: 'int', offset: 0x50 },
    { key: 'scriptRunning', label: 'SCRIPT_HOOK', type: 'bool', offset: 0x80 }
  ],
  initialState: { multiStageStatus: [false, false, false], scriptRunning: false },
  update: (s) => {
    if (s.scriptRunning) return { multiStageStatus: [true, true, true] };
    return {};
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
