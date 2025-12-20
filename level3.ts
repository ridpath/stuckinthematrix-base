
import { Level } from './types';

export const level3: Level = {
  id: 3,
  title: "Pointers: The Witness",
  description: "The memory address of your Ammo changes every time the universe resets (Dynamic Memory). You cannot trust the transient location. You must find the Static Pointer—the silent watcher that always knows where the Ammo is.",
  requiredSkill: "Pointer Scanning",
  objective: (s) => s.ammo > 900,
  hint: "A Pointer is not the data. It is a signpost. 1. Find the Ammo. 2. Ask 'Who is pointing at this?' (Scan for the Ammo's address). 3. The Green address is the Witness.",
  tutorPersona: "Morpheus: Do not look at the object; it is fleeting. Look at the finger pointing to the object. That is the Pointer. Even when the object moves, the Pointer tracks it. Become the Pointer.",
  memoryLayout: [
    { key: 'baseAddress', label: 'THE_WITNESS (Static)', type: 'pointer', offset: 0x0, isStatic: true },
    { key: 'ammo', label: 'TRANSIENT_DATA', type: 'int', offset: 28 } // 0x1C is 28
  ],
  initialState: { ammo: 50 },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
