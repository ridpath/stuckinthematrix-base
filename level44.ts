
import { Level } from './types';

export const level44: Level = {
  id: 44,
  title: "Ring 0: The Core",
  description: "You have breached User Mode. Now you stand before the Kernel. There are no protections here but the ones you break. Overwrite `cred` structure to UID 0.",
  requiredSkill: "Kernel Exploitation",
  objective: (s) => s.kernelMode === true && s.isAdmin,
  hint: "User Mode is a dream. Kernel Mode is the dreamer. Execute `commit_creds(prepare_kernel_cred(0))` to become the dreamer.",
  tutorPersona: "The Source: You are close. The separation between 'User' and 'System' is a lie told to keep you safe. Dissolve the separation.",
  memoryLayout: [
    { key: 'kernelMode', label: 'PRIVILEGE_RING', type: 'bool', offset: 0x0 }
  ],
  initialState: { kernelMode: true, isAdmin: false },
  update: (s) => {
     if (s.payload === 'ROOT') return { isAdmin: true };
     return {};
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
