
import { Level } from './types';

export const level9: Level = {
  id: 9,
  title: "Stack Pointer Manipulation: Forgetting the Past",
  description: "Every function call pushes a return address onto the stack. Every return pops it off. The Stack Pointer (ESP/RSP) tracks the boundary between 'active memory' and 'freed space'. Your system's ESP sits at 0xBFFF0000 - deep in a call stack that's overflowing. Buffer overflow exploits work by corrupting this pointer, making the CPU return to attacker-controlled addresses. But you can also reset it directly - erasing function call history, breaking out of recursive loops, or bypassing stack canaries. This is how exploit developers manipulate control flow, how debuggers implement 'return to caller', how stack unwinding works during crashes. Real-world: Return-Oriented Programming (ROP), stack pivoting attacks, exception handling, coroutine context switching. Your task: Move ESP from 0xBFFF0000 to 0x00000400 - effectively rewinding the entire call stack to the program's entry point. Tools: Memory Scanner (STACK_POINTER at 0x100), Hex Editor (offset 0x100).",
  requiredSkill: "Stack Pointer Manipulation & Control Flow Hijacking",
  objective: (s) => s.esp === '0x00000400',
  hint: "The pointer marks the boundary. Everything below it is forgotten. Move the boundary. Rewrite where the program thinks it is. Target: 0x00000400 (1024 in decimal). Memory Scanner accepts decimal input for pointers - enter 1024, system converts to hex automatically.",
  tutorPersona: "The Architect: Time is not linear in the stack - it's a pointer. The past exists only because ESP points below it. Move ESP upward, and function calls vanish. They were never called. The program forgets its own history. This is how exploits hijack execution - by rewriting where 'now' is. Change the pointer. Change causality itself.",
  memoryLayout: [
    { key: 'esp', label: 'STACK_POINTER', type: 'pointer', offset: 0x100, isStatic: true }
  ],
  initialState: { stack: ['0x10', '0x20', '0x30'], maxStackSize: 5, esp: '0xBFFF0000' },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
