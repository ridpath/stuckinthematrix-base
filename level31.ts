
import { Level } from './types';

export const level31: Level = {
  id: 31,
  title: "Stack Overflow: The Spilled Cup",
  description: "Classic buffer overflow exploitation. A local buffer BUFFER[16] is allocated on the stack adjacent to the isAdmin boolean flag. The stack grows downward in memory, so sequential variables are laid out contiguously. When you write more than 16 bytes into the buffer, the overflow corrupts adjacent stack memory, overwriting the isAdmin flag. This is the foundation of stack-based memory corruption exploits. Use MemoryEditor or HexEditor to write a payload exceeding the buffer boundary.",
  requiredSkill: "Stack Smashing",
  objective: (s) => s.isAdmin === true,
  hint: "The cup holds 16 drops. Pour 17. The 17th drop hits the Admin switch.",
  tutorPersona: "The Spiller: Memory is just buckets standing in a line. If you overfill your bucket, you get your neighbor wet.",
  memoryLayout: [
    { key: 'payload', label: 'BUFFER[16]', type: 'string', offset: 0x0 },
    { key: 'isAdmin', label: 'IS_ADMIN', type: 'bool', offset: 0x10 }
  ],
  initialState: { payload: "", isAdmin: false },
  update: (s) => {
    // Simulate overflow: if payload > 16 chars, it overwrites isAdmin
    if (s.payload.length > 16) {
      return { isAdmin: true };
    }
    return { isAdmin: false };
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
