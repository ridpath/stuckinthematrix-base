
import { Level } from './types';

export const level15: Level = {
  id: 15,
  title: "Binary Tree Navigation",
  description: "GOAL: Reach the leaf node. The current node's 'Right Child' pointer is corrupted. Set it to the base address of the exit node.",
  requiredSkill: "Data Structure Patching",
  objective: (s) => s.score === 1, // Logic flag
  hint: "Use the [Monitor] Ptr_Map to find the nodes. Link Node A to Node B.",
  tutorPersona: "Analyst: Data is structured as a tree. The path is broken. You are the gardener—rewrite the pointers to lead to the exit.",
  memoryLayout: [
    { key: 'baseAddress', label: 'TREE_ROOT', type: 'pointer', offset: 0x0, isStatic: true },
    { key: 'score', label: 'NODE_REACHED', type: 'bool', offset: 0x600 }
  ],
  initialState: { score: 0 },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
