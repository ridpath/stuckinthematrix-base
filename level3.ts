
import { Level } from './types';

export const level3: Level = {
  id: 3,
  title: "Pointers: The Witness",
  description: "Your ammunition lives in dynamic memory, so its address moves between runs, but the static pointer THE_WITNESS (baseAddress) always points to it. Find the ammo value, then use the pointer to confirm the location and raise the pointed-to ammo above the exit threshold. Symbols: THE_WITNESS (pointer, static), TRANSIENT_DATA (ammo, int).",
  requiredSkill: "Pointer Scanning & Multi-Level Dereferencing",
  objective: (s) => s.ammo > 900,
  hint: "Do not chase the moving address. The static witness knows where it is; follow the pointer and change the value it points to.",
  tutorPersona: "NisargDaemon: Do not look at the object; it is fleeting. Look at the finger pointing to the object. That is the Pointer. The ammo lives at address 0x1C (offset 28), but this address can move. The Witness at 0x0 always knows where the ammo went. Find the Witness, follow its gaze, change what it sees.",
  memoryLayout: [
    { key: 'baseAddress', label: 'THE_WITNESS (Static)', type: 'pointer', offset: 0x0, isStatic: true },
    { key: 'ammo', label: 'TRANSIENT_DATA', type: 'int', offset: 28 } // 0x1C is 28
  ],
  initialState: { ammo: 50, baseAddress: '0x00400000' },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
