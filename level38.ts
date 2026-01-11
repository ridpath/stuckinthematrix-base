
import { Level } from './types';

export const level38: Level = {
  id: 38,
  title: "Use-After-Free: Reincarnation",
  description: "Use-after-free exploitation technique. When an object is freed (deallocated), its memory is returned to the heap allocator, but pointers to it may still exist (dangling pointers). If you allocate a new object in that same memory location, the old pointer now points to your controlled data. This can hijack virtual function tables (vtables), function pointers, or critical data structures. Here, the player_obj was freed but a pointer remains. Allocate a new object with id 'fake_vtable' in the heap to exploit the dangling pointer. Real exploits use this to control program flow via vtable overwrites. Use SystemMonitor > Heap_View to visualize allocations.",
  requiredSkill: "Heap Exploitation",
  objective: (s) => s.heap.some(h => h.id === 'fake_vtable'),
  hint: "The body is gone. The address remains. If you put a demon (Fake Vtable) where the angel (Original Object) used to be, the system will call upon the demon.",
  tutorPersona: "The Medium: The dead do not leave. They leave a space. Fill that space with your own intent.",
  memoryLayout: [],
  initialState: { heap: [{ id: 'player_obj', size: 64, active: false }] },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
