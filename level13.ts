
import { Level } from './types';

export const level13: Level = {
  id: 13,
  title: "Mutex Race Condition",
  description: "GOAL: A background thread has locked the exit mutex. Force the mutexLocked boolean to 0.",
  requiredSkill: "Synchronization Hijacking",
  objective: (s) => s.mutexLocked === false,
  hint: "Find the mutex boolean at offset 0x450. It's set to 1 by a rogue thread. Force it to 0 and freeze it.",
  tutorPersona: "Analyst: Two threads are fighting for control. One has a lock. Break the lock manually to proceed.",
  memoryLayout: [
    { key: 'mutexLocked', label: 'SYS_MUTEX_0', type: 'bool', offset: 0x450 }
  ],
  initialState: { mutexLocked: true },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
