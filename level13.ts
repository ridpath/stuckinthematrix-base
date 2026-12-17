
import { Level } from './types';

export const level13: Level = {
  id: 13,
  title: "Concurrency Control: Breaking the Deadlock",
  description: "A non-responsive thread holds SYS_MUTEX_0 (mutexLocked, boolean, offset 0x450) and never releases it. You have memory access even though you do not own the lock. Clear the mutex flag so the scheduler grants your thread access, then reach the exit portal. Symbols: SYS_MUTEX_0 (mutexLocked, bool).",
  requiredSkill: "Concurrency Exploitation & Thread Synchronization",
  objective: (s) => s.mutexLocked === false,
  hint: "Waiting will not free a lock whose holder is stuck. The mutex is only a flag in memory; find it and release it yourself.",
  tutorPersona: "The Synchronizer: Concurrency is illusion - multiple timelines sharing one reality. Mutexes create order from chaos: one thread enters the critical section while others wait. The waiting is voluntary - threads check the flag, see TRUE, and yield their execution slice. But what if the flag lies? The Agent thread holds SYS_MUTEX_0. It acquired the lock and entered an infinite loop. The lock will never be released through proper channels. The thread scheduler respects mutex ownership - it cannot forcibly take the lock. This is the contract of cooperative multithreading. But you are not bound by contracts. The mutex is not a physical lock - it is a bit in memory. TRUE means occupied. FALSE means available. The scheduler reads this bit and makes decisions. Change the bit from outside the synchronization system. Set SYS_MUTEX_0 to FALSE. The scheduler will see 'available' and grant you access. The deadlock... dissolved. This is not concurrency - this is memory manipulation. The primitives exist to coordinate. When coordination fails, bypass the primitives. Change the state. Change the timeline.",
  memoryLayout: [
    { key: 'mutexLocked', label: 'SYS_MUTEX_0', type: 'bool', offset: 0x450 }
  ],
  initialState: { 
    mutexLocked: true
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
