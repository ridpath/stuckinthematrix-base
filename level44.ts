
import { Level } from './types';

export const level44: Level = {
  id: 44,
  title: "Ring 0: The Core",
  description: "Kernel exploitation and privilege escalation to root. Ring 0 (kernel mode) has full system privileges, bypassing all userland protections (ASLR, NX, etc.). Kernel vulnerabilities allow privilege escalation by manipulating the cred (credentials) structure. Each process has a cred struct containing UID, GID, and capabilities. By calling commit_creds(prepare_kernel_cred(0)), you allocate root credentials (UID 0) and assign them to the current process. Set payload='ROOT' AND isAdmin=true to demonstrate kernel privilege escalation. Real kernel exploits use use-after-free, stack overflows, or race conditions in syscalls. Requires understanding of kernel memory layout and syscall conventions.",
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
