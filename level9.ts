
import { Level } from './types';

export const level9: Level = {
  id: 9,
  title: "The Stack: The Eternal Now",
  description: "The Stack records history. The Stack Pointer (ESP) marks the boundary between 'What Happened' and 'The Void'. The system is crashing because history is too heavy. Reset the ESP to 0x400 to clear the past.",
  requiredSkill: "ESP Manipulation",
  objective: (s) => s.esp === '0x00000400',
  hint: "ESP (Extended Stack Pointer) points to the top of the stack. If you move it up, you 'forget' the function calls below it. Drop the baggage.",
  tutorPersona: "The Oracle: You are carrying too much past. The stack is full. To survive, you must let go. Move the pointer. Erase the history. Be here, now.",
  memoryLayout: [
    { key: 'esp', label: 'ATTENTION_POINTER', type: 'pointer', offset: 0x100, isStatic: true }
  ],
  initialState: { stack: ['0x10', '0x20', '0x30'], maxStackSize: 5, esp: '0xBFFF0000' },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
