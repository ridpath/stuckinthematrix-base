
import { Level } from './types';

export const level33: Level = {
  id: 33,
  title: "Shellcode: The Implanted Thought",
  description: "The stack is executable (NX Disabled). The mind is open. Inject raw machine code ('SHELLCODE') into the buffer and point the EIP to the start of the buffer.",
  requiredSkill: "Shellcode Execution",
  objective: (s) => s.payload.includes("SHELLCODE") && s.eip === s.baseAddress,
  hint: "Don't just redirect the train; build a new station. Write your opcodes, then jump to them.",
  tutorPersona: "The Voice: Why listen to the system's music? Play your own note. A single vibration can shatter the illusion.",
  memoryLayout: [
    { key: 'baseAddress', label: 'BUFFER_START', type: 'pointer', offset: 0x0 },
    { key: 'eip', label: 'RET_ADDR', type: 'pointer', offset: 0x50 }
  ],
  initialState: { payload: "", eip: "0x00000000" },
  update: (s) => {
     // Check if payload contains "SHELLCODE" (simulated hex bytes) and EIP points to buffer
     if (s.payload.includes("SHELLCODE") && s.eip === s.baseAddress) {
       return { score: 9999 }; // Success indicator
     }
     return {};
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
