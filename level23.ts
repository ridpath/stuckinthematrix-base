
import { Level } from './types';

export const level23: Level = {
  id: 23,
  title: "Reverse Engineering: The Oracle's Key",
  description: "The authentication algorithm has been reverse-engineered: it sums the ASCII values of your input characters. The total must equal exactly 100. This is algorithm reversing - understanding the validation logic to craft a valid input.",
  requiredSkill: "Algorithm Reversing",
  objective: (s) => s.serialInput === "VALID_KEY",
  hint: "Examples: ASCII 'd' = 100 (perfect!), '22' = 50+50 = 100, or any combination summing to 100. Modify serialInput in memory to a string whose character codes sum to 100.",
  tutorPersona: "The Oracle: The password is not a word, not a phrase. It is a weight. The total weight of your letters - their numerical essence - must balance at exactly 100. One heavy letter or many light ones, the scale does not care.",
  memoryLayout: [],
  initialState: { serialInput: "" },
  update: (s) => {
    const input = s.serialInput || "";
    let sum = 0;
    for(let i=0; i<input.length; i++) sum += input.charCodeAt(i);
    
    if (sum === 100) return { serialInput: "VALID_KEY" };
    return {};
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
