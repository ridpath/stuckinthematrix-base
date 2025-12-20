
import { Level } from './types';

export const level38: Level = {
  id: 38,
  title: "Use-After-Free: Reincarnation",
  description: "An object died (Freed), but the pointer (Soul) remembers where it lived. Allocate a new object in that same space to possess the old pointer.",
  requiredSkill: "Heap Exploitation",
  objective: (s) => s.heap.some(h => h.id === 'fake_vtable'),
  hint: "The body is gone. The address remains. If you put a demon (Fake Vtable) where the angel (Original Object) used to be, the system will call upon the demon.",
  tutorPersona: "The Medium: The dead do not leave. They leave a space. Fill that space with your own intent.",
  memoryLayout: [],
  initialState: { heap: [{ id: 'player_obj', size: 64, active: false }] },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
