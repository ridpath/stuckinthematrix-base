
import { Level } from './types';

export const level31: Level = {
  id: 31,
  title: "Stack Overflow: The Spilled Cup",
  description: "A local buffer of 16 bytes is adjacent to the 'isAdmin' flag on the stack. If you pour more than 16 bytes into the buffer, it spills over.",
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
