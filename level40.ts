
import { Level } from './types';

export const level40: Level = {
  id: 40,
  title: "Integer Overflow: The Ouroboros",
  description: "The buffer size check `count * size` is flawed. If the result exceeds 4,294,967,295, it wraps around to 0. A massive allocation becomes a tiny one.",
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
