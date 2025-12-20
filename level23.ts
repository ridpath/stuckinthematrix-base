
import { Level } from './types';

export const level23: Level = {
  id: 23,
  title: "Reverse Engineering: The Oracle's Key",
  description: "The authentication algorithm sums the ASCII values of your input characters. The total must equal exactly 100.",
  requiredSkill: "Algorithm Reversing",
  objective: (s) => s.serialInput === "VALID_KEY",
  hint: "ASCII 'd' is 100. '2' is 50. '22' is 100. Find any string whose characters add up to 100. (Try 'd')",
  tutorPersona: "The Oracle: The password is not a word. It is a weight. The total weight of your letters must be 100.",
  memoryLayout: [],
  initialState: { serialInput: "" },
  update: (s) => {
    // Real logic: Calculate sum of chars
    const input = s.serialInput || "";
    let sum = 0;
    for(let i=0; i<input.length; i++) sum += input.charCodeAt(i);
    
    if (sum === 100) return { serialInput: "VALID_KEY" };
    return {};
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
