
import { Level } from './types';

export const level17: Level = {
  id: 17,
  title: "Function Hooking: The Detour Master",
  description: "Three validation functions must be intercepted. The function table on the canvas maps CheckLicense() to 0x1000, VerifyHardware() to 0x2000 and ValidateCloud() to 0x3000. For each hook, write its target address from the table, set the payload to 1 (TRUE) so the stage enables itself, then reach the exit portal. Symbols: HOOK_TARGET_1, HOOK_PAYLOAD_1, HOOK_TARGET_2, HOOK_PAYLOAD_2, HOOK_TARGET_3, HOOK_PAYLOAD_3.",
  requiredSkill: "Multi-Function API Hooking & Return Value Spoofing",
  objective: (s) => {
    // Hook 1: CheckLicense
    const hook1Target = s.sortValue1 === 0x1000;  // Target address
    const hook1Payload = s.health === 1;          // Return value (TRUE)
    const hook1Enabled = s.multiStageStatus[0];   // Hook active
    
    // Hook 2: VerifyHardware
    const hook2Target = s.sortValue2 === 0x2000;
    const hook2Payload = s.ammo === 1;
    const hook2Enabled = s.multiStageStatus[1];
    
    // Hook 3: ValidateCloud
    const hook3Target = s.sortValue3 === 0x3000;
    const hook3Payload = s.score === 1;
    const hook3Enabled = s.multiStageStatus[2];
    
    return hook1Target && hook1Payload && hook1Enabled &&
           hook2Target && hook2Payload && hook2Enabled &&
           hook3Target && hook3Payload && hook3Enabled;
  },
  hint: "Use the function table on the canvas. Write each function's target address, give it return value 1, and complete every hook pair.",
  tutorPersona: "The Hooker: Function hooking is execution redirection. When program calls CheckLicense(), CPU jumps to that address (0x1000). With hook installed, CPU jumps to YOUR code instead. Your code returns fake value (1 = TRUE), validation passes, original function never executes. This is Microsoft Detours model: specify target address (what to hook), payload (what to return), enable flag (activate hook). Three validation functions require three hooks. HOOK_TARGET_1: set to 0x1000 (CheckLicense address). HOOK_PAYLOAD_1: set to 1 (TRUE return). HOOK_ENABLED_1: set to true (activate). Repeat for HOOK_TARGET_2 (0x2000, VerifyHardware), HOOK_TARGET_3 (0x3000, ValidateCloud). Each hook is independent - configure all three. In real Detours: DetourAttach(&pOriginalFunc, MyFakeFunc). In Frida: Interceptor.attach(address, {onEnter, onLeave}). In PolyHook: hook.hook(target, detour). You are building hook configuration table. All six hook fields must be correct: three targets (0x1000, 0x2000, 0x3000) and three payloads (1, 1, 1); each enable flag latches automatically once its target and payload match. This is how cheats bypass anti-cheat. How cracks bypass DRM. Configure the hooks.",
  memoryLayout: [
    { key: 'sortValue1', label: 'HOOK_TARGET_1', type: 'int', offset: 0xA0 },
    { key: 'health', label: 'HOOK_PAYLOAD_1', type: 'int', offset: 0x10 },
    { key: 'sortValue2', label: 'HOOK_TARGET_2', type: 'int', offset: 0xA4 },
    { key: 'ammo', label: 'HOOK_PAYLOAD_2', type: 'int', offset: 0x1C },
    { key: 'sortValue3', label: 'HOOK_TARGET_3', type: 'int', offset: 0xA8 },
    { key: 'score', label: 'HOOK_PAYLOAD_3', type: 'int', offset: 0x50 }
  ],
  initialState: {
    health: 100,      // Repurposed as HOOK_PAYLOAD_1 but needs >0 to prevent BSOD (should be 1)
    sortValue1: 0,    // HOOK_TARGET_1 (should be 0x1000)
    sortValue2: 0,    // HOOK_TARGET_2 (should be 0x2000)
    ammo: 0,          // HOOK_PAYLOAD_2 (should be 1)
    sortValue3: 0,    // HOOK_TARGET_3 (should be 0x3000)
    score: 0,         // HOOK_PAYLOAD_3 (should be 1)
    multiStageStatus: [false, false, false]
  },
  update: (s) => {
    // Auto-enable hooks when target and payload are correct
    const newStatus = [...s.multiStageStatus];
    if (s.sortValue1 === 0x1000 && s.health === 1) newStatus[0] = true;
    if (s.sortValue2 === 0x2000 && s.ammo === 1) newStatus[1] = true;
    if (s.sortValue3 === 0x3000 && s.score === 1) newStatus[2] = true;
    return { multiStageStatus: newStatus };
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
