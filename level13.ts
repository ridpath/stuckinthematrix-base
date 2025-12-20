
import { Level } from './types';

export const level13: Level = {
  id: 13,
  title: "Concurrency: The Deadlock",
  description: "An Agent thread holds the `Mutex` (Mutual Exclusion) lock on the door. It will never release it. Manually force the lock state to `FALSE` (0) to seize control.",
  requiredSkill: "Synchronization Hijacking",
  objective: (s) => s.mutexLocked === false,
  hint: "A Mutex is a 'Occupied' sign. Even if the room is empty, the sign stops you. Tear down the sign.",
  tutorPersona: "Analyst: Two timelines are fighting for this memory space. The Agent blocked it. Force the boolean to 0.",
  memoryLayout: [
    { key: 'mutexLocked', label: 'SYS_MUTEX_0', type: 'bool', offset: 0x450 }
  ],
  initialState: { mutexLocked: true },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
