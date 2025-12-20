
import { Level } from './types';

export const level32: Level = {
  id: 32,
  title: "EIP Hijacking: The Observer",
  description: "The CPU follows the Instruction Pointer (EIP) like a mesmerizing light. It goes where it is told. Overwrite the Return Address (Offset 72) to force the machine to look at `0x080491A2` (The Win Function).",
  requiredSkill: "Control Flow Hijacking",
  objective: (s) => s.eip === '0x080491A2',
  hint: "The stack is a history of where the mind has been. The Return Address is where it plans to go next. Change the plan.",
  tutorPersona: "Nisargadatta: You believe you are the thinker. You are not. You are the one watching the thoughts. Hijack the watcher.",
  memoryLayout: [
    { key: 'payload', label: 'BUFFER_INPUT', type: 'string', offset: 0x0 },
    { key: 'eip', label: 'SAVED_RET_ADDR', type: 'pointer', offset: 0x48 } // 72 decimal
  ],
  initialState: { payload: "", eip: "0x00400500" },
  update: (s) => {
    // Simulate RET overwrite logic
    if (s.payload.length >= 72) {
       // If the last 4 bytes match the target address bytes (simulated string check for '91A2')
       if (s.payload.endsWith("91A2")) return { eip: "0x080491A2" };
       return { eip: "0x41414141" }; // Crash
    }
    return { eip: "0x00400500" };
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
