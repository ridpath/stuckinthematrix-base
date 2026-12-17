
import { Level } from './types';

export const level1: Level = {
  id: 1,
  title: "First Contact: The Heartbeat",
  description: "Your projection is failing and the system only trusts a value it has watched change. Use the Memory Scanner to locate your health field SIGNAL_INTEGRITY (health), let the red VOID hazard damage you, then raise the observed value above the stabilization threshold. Warning: the VOID keeps draining 10 health every 0.3 seconds while you stand in it — step out after the first hit. Symbols: SIGNAL_INTEGRITY.",
  requiredSkill: "Exact Value Search & Changed Value Scanning",
  objective: (s) => s.health >= 1000,
  hint: "Numbers are not addresses. Make the value move, scan the difference, and only then rewrite what you observed. Warning: the red VOID keeps draining health while you stand in it — step out after one hit to stop the loss.",
  tutorPersona: "NisargDaemon: Reality is just data interpretation. Your body is currently defined by a single integer in RAM. But you cannot simply guess where that integer lives. You must OBSERVE it change. Take one hit, then step out of the VOID before it drains you further, watch the memory shift, and rewrite it. This is the way.",
  memoryLayout: [{ key: 'health', label: 'SIGNAL_INTEGRITY', type: 'int', offset: 0x10 }],
  initialState: { health: 100 },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }],
  hazards: [{ id: 'h1', x: 300, y: 150, width: 100, height: 120, damage: 10, type: 'void' }]
};
