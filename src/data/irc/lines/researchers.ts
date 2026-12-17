import type { IrcGroupLine } from '../groupLines';

const base = (text: string): IrcGroupLine => ({ text });
const prog = (text: string, minLevel: number, maxLevel: number): IrcGroupLine => ({ text, minLevel, maxLevel });

/**
 * Researchers: papers, debuggers, fuzzing, stack/heap, mitigations, exploit dev.
 * 100 baseline lines + 25 progression lines (five per level band).
 */
export const researchersLines: IrcGroupLine[] = [
  // Baseline 1-10
  base("Read the crash dump before you theorize."),
  base("gdb is not a magic wand; set a breakpoint and think."),
  base("A fuzzer is only as good as its corpus."),
  base("The stack frame is a contract, and every overflow breaks a clause."),
  base("Heap metadata is just bookkeeping until it becomes a weapon."),
  base("If you cannot explain the mitigation, you cannot explain the bypass."),
  base("Papers age, but the diagrams usually keep."),
  base("The classic stack-smashing paper is still required reading, and still correct about the basics."),
  base("A debugger teaches more in one session than a month of forum arguments."),
  base("Fuzzing finds the crashes; analysis finds the bugs."),

  // Baseline 11-20
  base("Every crash has a cause; most of them are your assumptions."),
  base("The heap is not random. It is a very busy filing cabinet."),
  base("Mitigations are speed bumps, not walls."),
  base("Write the exploit twice: once to learn, once to make it reliable."),
  base("A good test case is a gift to everyone who comes after you."),
  base("The stack grows down because history has a sense of humor."),
  base("Format strings leak more than people expect."),
  base("Canaries are a tripwire, and tripwires can be stepped around or over."),
  base("ROP is just programming with borrowed instructions."),
  base("If the offset is wrong, the crash is honest."),

  // Baseline 21-30
  base("Read the disassembly and the source together, then decide which one is lying."),
  base("A fuzzer that never explains its input is a slot machine."),
  base("The kernel has more state than you can hold in your head. Take notes."),
  base("Use-after-free is a story about ownership."),
  base("A race condition is a scheduling opinion."),
  base("ASLR moves the furniture; it does not lock the door."),
  base("Non-executable stacks made shellcode move to the heap."),
  base("Heap spraying is a numbers game with a timeline."),
  base("A good exploit writeup tells you what failed first."),
  base("GDB scripting is how you turn an afternoon into a repeatable result."),

  // Baseline 31-40
  base("Symbols are a luxury; stripped binaries are the real exercise."),
  base("Endianness is a detail until it is the whole bug."),
  base("Integer overflow is the quiet parent of many loud crashes."),
  base("A canary leak is worth more than a thousand guesses."),
  base("You do not need to be clever if you can be reliable."),
  base("The vulnerability was probably documented in a mailing list years ago."),
  base("Fuzzing without coverage is fishing without a line."),
  base("The stack is small, the heap is patient, and the kernel is watching."),
  base("An exploit that works once is a science experiment, not a tool."),
  base("Good researchers publish the method, not just the result."),

  // Baseline 41-50
  base("Every mitigation creates a new research topic."),
  base("Read the patch diff; the vendor often tells you where it hurt."),
  base("A proof of concept is an argument, not a victory lap."),
  base("The debugger lies only when you ask the wrong question."),
  base("Heap feng shui is a technique and a superstition."),
  base("If the program handles input with a length field, check the length twice."),
  base("Uninitialized memory is a window into the process's recent past."),
  base("Stack pivoting is what you do when the stack stops cooperating."),
  base("A kernel bug is a userland bug that got promoted."),
  base("Crypto bugs are usually protocol bugs wearing a costume."),

  // Baseline 51-60
  base("The fuzzer is not smarter than you; it is just less tired."),
  base("A useful corpus includes the inputs that used to crash."),
  base("Every exploit chain is a story about one missing check."),
  base("Look at the calling convention before you look at the payload."),
  base("A debugger with symbols is a map; without them, it is a compass."),
  base("The heap allocator has opinions about your request size."),
  base("The stack protector checks the canary, not your intentions."),
  base("A null pointer dereference is a lesson in address space layout."),
  base("Fuzzing a parser is mostly about finding the state machine's blind spots."),
  base("A reliable exploit respects the target more than the author does."),

  // Baseline 61-70
  base("Defense in depth starts with a well-documented failure."),
  base("A crash that reproduces is a conversation; a crash that does not is a rumor."),
  base("Read the ABI once a year, even if you think you know it."),
  base("The instruction pointer is the only vote that counts."),
  base("Heap grooming is landscaping with side effects."),
  base("A one-byte overflow is still an overflow."),
  base("The exploit is not done when it pops a shell; it is done when it explains itself."),
  base("JIT bugs are beautiful until you have to debug one."),
  base("The more mitigations, the more interesting the bypass."),
  base("A good fuzzer finds the bug; a great fuzzer finds the bug again."),

  // Baseline 71-80
  base("An address leak is the first page of the exploit."),
  base("The interrupt handler is where the kernel keeps its secrets."),
  base("Stack alignment errors look like magic until they look obvious."),
  base("Every heap corruption starts with a size someone trusted."),
  base("A proof of concept is best when it is the smallest one that still tells the truth."),
  base("You can learn a lot from a core file and a quiet room."),
  base("A debugger breakpoint is a question asked at the right time."),
  base("The compiler optimizes away your assumptions before it optimizes your code."),
  base("A control flow hijack is a bug in the program's idea of order."),
  base("The vulnerability class matters less than the path to reach it."),

  // Baseline 81-90
  base("Fuzzing in the dark is still better than not fuzzing."),
  base("Read the compiler warning before you argue with the compiler."),
  base("A heap overflow in a parser is a gift that keeps giving."),
  base("The stack is a history of calls; the heap is a history of decisions."),
  base("Every kernel exploit begins with a userland problem someone ignored."),
  base("An exploit primitive is worth more than a shell."),
  base("Good mitigations make the exploit writer think."),
  base("A race window is a door that opens on a schedule you cannot see."),
  base("The debugger shows you state; the source shows you intent."),
  base("A fuzzer's best input is the one it almost missed."),

  // Baseline 91-100
  base("Heap metadata corruption is the art of convincing the allocator."),
  base("The canary is not a secret; it is a speed bump with a memory."),
  base("ROP gadgets are the instruction set the compiler left behind."),
  base("The kernel's most dangerous assumption is that userland is polite."),
  base("A good writeup includes the version numbers and the compiler flags."),
  base("The exploit's reliability is the researcher's reputation."),
  base("Every mitigation bypass starts with a measurement."),
  base("Fuzzing is a search problem until it becomes an engineering problem."),
  base("The stack never lies, but the unwinder sometimes does."),
  base("A research question is best when the vendor cannot answer it."),

  // Progression 1-9
  prog("Early on, learn the debugger before you learn the exploit.", 1, 9),
  prog("If you can read a stack trace, you are already ahead. Can you explain each frame?", 1, 9),
  prog("Start with the crash. What did the program believe when it died?", 1, 9),
  prog("Pointers are just addresses with a story. Can you follow one?", 1, 9),
  prog("At this stage, patience beats cleverness every time.", 1, 9),

  // Progression 10-19
  prog("You know enough about packets now to see that the heap has its own weather.", 10, 19),
  prog("Have you tried reading the disassembly without the source first?", 10, 19),
  prog("By the middle of the early game, a fuzzer should be part of your routine.", 10, 19),
  prog("The pointer is not the data, and the map is not the territory.", 10, 19),
  prog("You are ready to compare two crashes and tell which one matters.", 10, 19),

  // Progression 20-29
  prog("At this range, ASLR is a measurement problem before it is a bypass problem.", 20, 29),
  prog("Anti-debugging is just the program asking whether you are paying attention.", 20, 29),
  prog("The middle levels reward automation, but only after the manual pass.", 20, 29),
  prog("Crypto bugs usually start with a protocol assumption. Which one is yours?", 20, 29),
  prog("Have you written down the exploit primitive before reaching for the payload?", 20, 29),

  // Progression 30-39
  prog("Canaries, ROP, and heap metadata are all bookkeeping until they are not.", 30, 39),
  prog("At this depth, reliability is the difference between research and noise.", 30, 39),
  prog("The kernel is not another program; it is another point of view.", 30, 39),
  prog("Have you measured the mitigation instead of trusting the name?", 30, 39),
  prog("A late-game researcher documents the failure as carefully as the success.", 30, 39),

  // Progression 40-45
  prog("At the top, the exploit is less interesting than the assumption it disproves.", 40, 45),
  prog("You have enough skill now to teach; the question is whether you will.", 40, 45),
  prog("The endgame is surveillance, kernel state, and the patience to wait for one bit.", 40, 45),
  prog("What is the smallest proof that the system is not what it claims?", 40, 45),
  prog("When you finish, publish enough that someone else can verify it.", 40, 45),
];
