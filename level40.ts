
import { Level } from './types';

export const level40: Level = {
  id: 40,
  title: "Integer Overflow: The Ouroboros",
  description: "Integer overflow vulnerability bypassing size checks. Many buffer allocation routines calculate size as count * element_size. If this multiplication exceeds MAX_INT (4,294,967,295 for 32-bit unsigned), it wraps around to a small value. Example: count=0x80000000 (2^31), size=4 bytes → total=0x200000000 (overflows to 0). The size check passes (0 < limit), but memcpy copies the full requested data, causing heap overflow. Set score > 4,000,000,000 to trigger the overflow, updating stack[0] to 'OVERFLOW'. Real exploits use this to bypass malloc size limits or length checks. Use MemoryEditor to set large integer values.",
  requiredSkill: "Integer Overflow",
  objective: (s) => s.stack[0] === 'OVERFLOW',
  hint: "The maximum number is the edge of the world. Step off the edge, and you fall back to the beginning (Zero). Calculate `(Max_Int / Size) + 1`.",
  tutorPersona: "The Sage: Infinity is a circle. What appears to be the largest burden, if increased just once more, becomes nothingness.",
  memoryLayout: [
    { key: 'score', label: 'CALC_SIZE', type: 'int', offset: 0x10 }
  ],
  initialState: { score: 100, stack: [] },
  update: (s) => {
    // If score (count) is high enough to wrap logic
    if (s.score > 4000000000) return { stack: ['OVERFLOW'] };
    return {};
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
