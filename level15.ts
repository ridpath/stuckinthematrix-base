
import { Level } from './types';

export const level15: Level = {
  id: 15,
  title: "Data Structures: Navigation Mesh",
  description: "The binary tree defining the path is broken. The 'Right Child' pointer of the Root Node is Null. Patch it to point to the Exit Node.",
  requiredSkill: "Data Structure Patching",
  objective: (s) => s.score === 1, // Logic flag
  hint: "Open Monitor > Ptr_Map. Find the 'Exit Node' address. Write that address into the 'Root->Right' pointer.",
  tutorPersona: "Keymaker: There are many paths, but only one leads to the Source. The path is broken. You must build the bridge.",
  memoryLayout: [
    { key: 'baseAddress', label: 'TREE_ROOT', type: 'pointer', offset: 0x0, isStatic: true },
    { key: 'score', label: 'NODE_LINKED', type: 'bool', offset: 0x600 }
  ],
  initialState: { score: 0 },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
